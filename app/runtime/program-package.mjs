import {randomUUID} from "node:crypto";
import {cp, mkdir, mkdtemp, readFile, readdir, rename, rm, stat, writeFile} from "node:fs/promises";
import {basename, dirname, join} from "node:path";
import {createPackage, extractAll, extractFile} from "@electron/asar";
import {integrateRuntime} from "./adapter.mjs";
import {copyMacRuntime,configureMacBundle,signMacBundle} from "./mac-bundle.mjs";
import {copyLinuxRuntime} from "./linux-package.mjs";
import {MAPS,MAX_FILE_BYTES,normalizeProject,newProject,windowsName,imageMime,uid} from "../client/project.mjs";

import {copyWindowsRuntime,writeWindowsExe} from "./windows-exe.mjs";
export const PROJECT_NAME="DM Studio Project.json";
async function exists(path) {
  try{await stat(path);return true;}catch(error){if(error.code==="ENOENT")return false;throw error;}
}

export async function readStudioProject(file) {
  if((await stat(file)).size>MAX_FILE_BYTES)throw new Error("This Studio project exceeds 360 MB.");
  let project;
  try{project=JSON.parse(await readFile(file,"utf8"));}
  catch(error){if(error instanceof SyntaxError)throw new Error("Choose a valid DM Studio project JSON file.");throw error;}
  return normalizeProject(project);
}

function readArchiveJSON(archive,entry) {
  return JSON.parse(extractFile(archive,entry).toString("utf8"));
}
function artworkFromExport(archive,project) {
  let manifest;
  try {
    const module=extractFile(archive,"client/assets/studio-project.mjs").toString("utf8");
    manifest=JSON.parse(module.replace(/^export default /,"").trim().replace(/;$/,""));
  } catch {}
  const byScene=new Map(manifest?.missions?.flatMap(mission=>mission.boards.map(board=>[board.id,board]))??[]);
  const legacyFile={dock:"01_Rustwater_Dock.webp",processional:"02_Broken_Processional.webp","human-door":"03_Last_Human_Door.webp",
    "builtin-mos-eisley":"mos-eisley.webp","builtin-star-destroyer":"star-destroyer.webp","builtin-endor":"endor.webp"};
  const known=new Map();
  for(const board of project.missions.flatMap(mission=>mission.boards)) {
    if(board.map.kind!=="builtin")continue;
    const builtin=board.map.id;
    let asset=known.get(builtin);
    if(!asset){
      const descriptor=manifest?.assets?.find(item=>item.id===byScene.get(board.id)?.asset);
      const exported=typeof descriptor?.url==="string"&&/^\/studio-assets\/[a-zA-Z0-9_.-]+$/.test(descriptor.url)?"client"+descriptor.url:"";
      const file=legacyFile[builtin];
      const candidates=[exported,file?"client/mission/"+file:"",file?"client/maps/"+file:""].filter(Boolean);
      for(const candidate of candidates){
        let bytes;
        try{bytes=extractFile(archive,candidate);}catch{continue;}
        const mime=imageMime(bytes);
        if(!mime)continue;
        const name=MAPS.find(map=>map.id===builtin)?.file??"Imported map.webp";
        asset={id:uid(),mime,name,data:bytes.toString("base64"),width:descriptor?.width??1586,height:descriptor?.height??992};
        project.assets.push(asset);known.set(builtin,asset);break;
      }
    }
    if(asset)board.map={kind:"image",asset:asset.id};
  }
  return normalizeProject(project);
}
const macArchive=bundle=>join(bundle,"Contents","Resources","app.asar");

export async function importDMFolder(selection) {
  if(!(await stat(selection)).isDirectory())throw new Error("Choose a DM app or its export folder.");
  const isBundle=selection.toLowerCase().endsWith(".app")&&await exists(macArchive(selection));
  const folder=isBundle?dirname(selection):selection;
  const projectFile=join(folder,PROJECT_NAME);
  let archive=isBundle?macArchive(selection):join(folder,"resources","app.asar");
  if(!isBundle&&!await exists(archive)){
    const entries=await readdir(folder,{withFileTypes:true});
    const bundles=entries.filter(entry=>entry.isDirectory()&&entry.name.toLowerCase().endsWith(".app"));
    const archives=(await Promise.all(bundles.map(async entry=>{
      const candidate=macArchive(join(folder,entry.name));
      return await exists(candidate)?candidate:null;
    }))).filter(Boolean);
    if(archives.length===1)[archive]=archives;
    if(archives.length>1)throw new Error("Select the specific DM app inside this folder.");
  }
  if(await exists(projectFile))return artworkFromExport(archive,await readStudioProject(projectFile));
  if(isBundle)throw new Error("Open the export folder containing DM Studio Project.json and this app.");
  let manifest;
  try{manifest=readArchiveJSON(archive,"package.json");}
  catch{throw new Error("Choose a Studio export or the folder containing a supported DM program.");}
  if(manifest.name==="stargate-andromeda-dm"&&/^1\./.test(manifest.version))return newProject("andromeda",manifest.productName);
  if(manifest.name==="star-wars-dm"&&/^1\./.test(manifest.version))return newProject("starwars",manifest.productName);
  throw new Error("Choose a Studio export with a DM Studio Project.json file.");
}

export async function atomicJSON(file,value) {
  const raw=JSON.stringify(value);
  if(Buffer.byteLength(raw)>MAX_FILE_BYTES)throw new Error("This file exceeds 360 MB. Reduce the number or size of the images.");
  const temp=join(dirname(file),".dm-studio-"+randomUUID()+".tmp");
  try{await writeFile(temp,raw+"\n",{flag:"wx"});await rename(temp,file);}
  finally{await rm(temp,{force:true}).catch(()=>{});}
}

async function nextFolder(parent,name) {
  let folder=join(parent,name);
  for(let index=2;await exists(folder);index++)folder=join(parent,name+" ("+index+")");
  return folder;
}

export async function exportPortable({payload,templates,media,runtime,exe,targetParent,platform="win32",iconOverride,iconPng,sign=signMacBundle}) {
  const project=normalizeProject(payload?.project);
  const work=await mkdtemp(join(targetParent,".dm-studio-build-"));
  const appDir=join(work,"game"),stage=join(work,"program");
  try {
    await mkdir(appDir);
    extractAll(join(templates,"universal.asar"),appDir);
    const {version}=await integrateRuntime(appDir,templates,{project,built:payload.built});
    const art=join(appDir,"client","creature-art");
    await mkdir(art,{recursive:true});
    await cp(join(media,"creatures","fantasy"),join(art,"fantasy"),{recursive:true});
    await cp(join(media,"creatures","fantasy","default.png"),join(art,"default.png"));
    let filename,opening,saves;
    if(platform==="darwin"){
      filename=windowsName(project.product)+".app";
      const bundle=join(stage,filename);
      const resources=await copyMacRuntime(runtime,bundle);
      await createPackage(appDir,join(resources,"app.asar"));
      await configureMacBundle({bundle,name:project.product,version,identifier:"com.ericlandrum.dm-program."+project.id.toLowerCase().replaceAll("_","-"),iconPng});
      await sign(bundle);
      opening="Open "+filename+" in Finder. Keep this folder to edit or share the source project.";
      saves="Live saves for this project are in ~/Library/Application Support/DM Studio Campaigns/"+project.id+".";
    }else if(platform==="win32"){
      await copyWindowsRuntime(runtime,stage);
      await createPackage(appDir,join(stage,"resources","app.asar"));
      filename=await writeWindowsExe({source:exe,output:stage,name:project.product,version,icon:iconOverride??join(templates,"universal.ico")});
      opening="Open "+filename+" from this folder. Keep the EXE, resources, and DLLs together.";
      saves="Your live changes save alongside the EXE in "+(project.base==="starwars"?"Star Wars Data.":project.base==="andromeda"?"Campaign Data.":"Game Data.");
    }else if(platform==="linux"){
      filename="dm-console";
      const resources=await copyLinuxRuntime(runtime,exe,stage,filename);
      if(iconPng)await writeFile(join(appDir,"icon.png"),iconPng);
      await createPackage(appDir,join(resources,"app.asar"));
      opening="Run ./dm-console from this folder on a Linux x64 desktop.";
      saves="Live changes save alongside the executable. Keep the folder writable.";
    }else{
      throw new Error("App export requires macOS, Windows x64 or Linux x64.");
    }
    await Promise.all([
      atomicJSON(join(stage,PROJECT_NAME),project),
      cp(join(templates,"universal-reference"),join(stage,"Reference"),{recursive:true}),
      writeFile(join(stage,"START_HERE.txt"),[
        project.product,"Made by Eric Landrum","",opening,saves,
        "The source project for this build is "+PROJECT_NAME+". Open it in DM Program Studio to change the layout, maps, and effects.",
        "", "In Map Workshop, select Creatures and place a PNG on the map. Start an encounter on that map to reveal its creatures.",
        "Player Display opens separately. Use the mouse wheel or pinch to zoom, drag to pan, and Fit to see the full map.",
      ].join("\r\n")+"\r\n"),
    ]);
    const folder=await nextFolder(targetParent,windowsName(project.product));
    await rename(stage,folder);
    return {folder,application:join(folder,filename),name:basename(folder)};
  } finally {await rm(work,{recursive:true,force:true});}
}
