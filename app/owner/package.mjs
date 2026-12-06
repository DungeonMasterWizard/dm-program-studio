import {createPackage} from "@electron/asar";
import fs from "node:fs";
import {createRequire} from "node:module";
import {cp,mkdir,mkdtemp,readdir,rename,writeFile} from "node:fs/promises";
import {basename,dirname,join,relative} from "node:path";
import {pipeline} from "node:stream/promises";
import yazl from "yazl";
import {copyWindowsRuntime,writeWindowsExe} from "../runtime/windows-exe.mjs";
import desktop from "../desktop/releases.cjs";
import files from "../desktop/local-files.cjs";

const {httpsURL,makeFeed,readReleaseTemplate,writePatch}=desktop;
const {atomicJSON}=files;
const physicalFS=process.versions.electron?createRequire(import.meta.url)("original-fs"):fs;
const {createReadStream,createWriteStream}=physicalFS;
const {rm,stat}=physicalFS.promises;
const launcherFiles=["signatures.cjs","local-files.cjs","activation.cjs","releases.cjs"];

async function zipFolder(folder,output) {
  const zip=new yazl.ZipFile();
  zip.on("error",error=>zip.outputStream.destroy(error));
  async function add(root){
    for(const entry of (await readdir(root,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){
      const path=join(root,entry.name);
      if(entry.isDirectory())await add(path);
      else if(entry.isFile()){
        const {size,mtime,mode}=await stat(path);
        zip.addReadStreamLazy(basename(folder)+"/"+relative(folder,path).replaceAll("\\","/"),{size,mtime,mode},
          callback=>callback(null,createReadStream(path)));
      }
    }
  }
  await add(folder);
  const written=pipeline(zip.outputStream,createWriteStream(output,{flags:"wx"}));
  zip.end();
  await written;
}
export async function buildCustomerRelease({template,target,feedURL="",issuer,privateKey,runtime,exe,launcher,desktopModules,icon,guide}) {
  const release=await readReleaseTemplate(template),version=release.version;
  const work=await mkdtemp(join(dirname(target),".studio-customer-"));
  try{
    const staging=join(work,"DM Program Studio"),app=join(work,"launcher"),res=join(staging,"resources");
    await copyWindowsRuntime(runtime,staging);
    await cp(launcher,app,{recursive:true});
    const deps=join(dirname(launcher),"node_modules");
    await mkdir(join(app,"node_modules","@electron"),{recursive:true});
    await cp(join(deps,"@electron","asar"),join(app,"node_modules","@electron","asar"),{recursive:true});
    for(const name of ["glob","minimatch","path-scurry","lru-cache","minipass","jackspeak","@isaacs","@pkgjs","foreground-child","signal-exit","package-json-from-dist","brace-expansion","balanced-match"])
      await cp(join(deps,name),join(app,"node_modules",name),{recursive:true}).catch(error=>{if(error.code!=="ENOENT")throw error;});
    await mkdir(join(app,"desktop"),{recursive:true});
    for(const file of launcherFiles)await cp(join(desktopModules,file),join(app,"desktop",file));
    await atomicJSON(join(app,"package.json"),{name:"dm-program-studio",productName:"DM Program Studio",version,main:"main.cjs"});
    await atomicJSON(join(app,"launcher.json"),{issuer,baseVersion:version,feedURL:feedURL?httpsURL(feedURL):""});
    await createPackage(app,join(res,"app.asar"));
    await writePatch({folder:template,output:join(res,"studio-release.dmspatch"),issuer,privateKey});
    await writeWindowsExe({source:exe,output:staging,name:"DM Program Studio",version,icon,harden:true});
    await cp(guide,join(staging,"START_HERE.txt"));
    const zip=join(work,"customer.zip");
    await zipFolder(staging,zip);
    await rename(zip,target);
    return {path:target,version};
  }finally{await rm(work,{recursive:true,force:true});}
}
export async function buildUpdateRelease({template,targetParent,downloadURL="",issuer,privateKey}) {
  const {version}=await readReleaseTemplate(template);
  const work=await mkdtemp(join(targetParent,".studio-patch-"));
  const name="DM_Program_Studio_"+version+".dmspatch";
  const folder=join(targetParent,"Studio "+version+" update");
  try{
    const patch=await writePatch({folder:template,output:join(work,name),issuer,privateKey});
    if(downloadURL)await atomicJSON(join(work,"update.json"),makeFeed({issuer,privateKey,patch,download:downloadURL}));
    await writeFile(join(work,"PUBLISH.txt"),[
      "DM Program Studio "+version,
      "Send "+name+" to customers for Updates > Install patch file.",
      ...(downloadURL?["Upload "+name+" to "+httpsURL(downloadURL)+".","Upload update.json to the HTTPS feed address configured for customers."]:[]),
      "These files contain public release data and a digital signature. Keep your issuer backup private.",
    ].join("\r\n")+"\r\n");
    await rename(work,folder);
    return {folder,patch:join(folder,name),version,feed:downloadURL?join(folder,"update.json"):""};
  }finally{await rm(work,{recursive:true,force:true});}
}
