import {createPackage} from "@electron/asar";
import {cp,mkdir,mkdtemp,readFile,readdir,rename,rm,stat,writeFile} from "node:fs/promises";
import {createRequire} from "node:module";
import {dirname,join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {copyWindowsRuntime,writeWindowsExe} from "../app/runtime/windows-exe.mjs";
import {buildTemplate} from "./build-template.mjs";
import {copyDependencies} from "./package-files.mjs";

const require=createRequire(import.meta.url);
const root=dirname(dirname(fileURLToPath(import.meta.url)));
const appDir=join(root,"app");
const version=JSON.parse(await readFile(join(appDir,"package.json"),"utf8")).version;
const name="DM Program Studio Owner";
const runtimeArg=process.argv[2];
if(!runtimeArg&&(process.platform!=="win32"||process.arch!=="x64"))
  throw new Error("Supply an extracted Electron Windows x64 runtime folder, or run this build on Windows x64.");
const runtime=runtimeArg?resolve(runtimeArg):dirname(require("electron"));
const executables=(await readdir(runtime)).filter(name=>name.endsWith(".exe"));
const exe=join(runtime,executables.includes("electron.exe")?"electron.exe":executables[0]??"electron.exe");
const output=join(root,"dist"),target=join(output,name);
await mkdir(output,{recursive:true});
if(await stat(target).then(()=>true,error=>{if(error.code==="ENOENT")return false;throw error;}))
  throw new Error("Move the previous "+name+" folder before rebuilding.");
const work=await mkdtemp(join(output,".build-"));
try{
  const stage=join(work,"release"),source=join(work,"app"),resources=join(stage,"resources");
  await copyWindowsRuntime(runtime,stage);
  await mkdir(source);
  for(const folder of ["owner","launcher","desktop"])
    await cp(join(appDir,folder),join(source,folder),{recursive:true});
  await mkdir(join(source,"runtime"));await mkdir(join(source,"client"));
  await cp(join(appDir,"runtime","windows-exe.mjs"),join(source,"runtime","windows-exe.mjs"));
  await cp(join(appDir,"client","windows-name.mjs"),join(source,"client","windows-name.mjs"));
  await copyDependencies(join(root,"node_modules"),join(source,"node_modules"));
  await writeFile(join(source,"package.json"),JSON.stringify({name:"dm-program-studio-owner",productName:name,version,main:"owner/main.cjs"}));
  await cp(join(root,"studio.ico"),join(source,"studio.ico"));
  await cp(join(root,"CUSTOMER_START_HERE.txt"),join(source,"CUSTOMER_START_HERE.txt"));
  await createPackage(source,join(resources,"app.asar"));
  await buildTemplate(join(resources,"Release Template"),version);
  await writeWindowsExe({source:exe,output:stage,name,version,icon:join(root,"studio.ico"),harden:true});
  await cp(join(root,"START_HERE.txt"),join(stage,"START_HERE.txt"));
  await cp(join(root,"AUTOMATIC_UPDATES.md"),join(stage,"AUTOMATIC_UPDATES.md"));
  await rename(stage,target);
  console.log("Portable Owner Kit built at "+target);
}finally{await rm(work,{recursive:true,force:true});}
