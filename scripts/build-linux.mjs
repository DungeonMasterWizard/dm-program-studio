import {createPackage,extractAll} from "@electron/asar";
import {cp,mkdir,mkdtemp,readFile,rename,rm,writeFile} from "node:fs/promises";
import {dirname,join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {copyLinuxRuntime} from "../app/runtime/linux-package.mjs";
import {ELECTRON_VERSION} from "../app/runtime/windows-exe.mjs";
import {buildTemplate} from "./build-template.mjs";

const root=fileURLToPath(new URL("../",import.meta.url));
const [runtimeArg,outputArg]=process.argv.slice(2);
if(!runtimeArg||!outputArg)throw new Error("Pass the extracted Electron Linux x64 runtime folder and a new output folder.");
const runtime=resolve(runtimeArg),output=resolve(outputArg);
const executable=join(runtime,"electron");
const binary=await readFile(executable);
if((await readFile(join(runtime,"version"),"utf8")).trim()!==ELECTRON_VERSION||
  binary.subarray(0,4).toString("hex")!=="7f454c46"||binary[4]!==2||binary[5]!==1||binary.readUInt16LE(18)!==62)
  throw new Error("Expected the official Electron "+ELECTRON_VERSION+" Linux x64 runtime.");

await mkdir(dirname(output),{recursive:true});
const work=await mkdtemp(join(dirname(output),".studio-linux-"));
try{
  const release=join(work,"release"),payload=join(work,"payload"),stage=join(work,"app");
  await buildTemplate(release);
  extractAll(join(release,"studio.asar"),payload);
  await cp(join(root,"app","personal-launch.cjs"),join(payload,"personal-launch.cjs"));
  const manifest=join(payload,"package.json");
  const metadata=JSON.parse(await readFile(manifest,"utf8"));
  metadata.main="personal-launch.cjs";
  await writeFile(manifest,JSON.stringify(metadata,null,2)+"\n");
  const resources=await copyLinuxRuntime(runtime,executable,stage,"dm-program-studio");
  await createPackage(payload,join(resources,"app.asar"));
  await cp(join(release,"templates"),join(resources,"templates"),{recursive:true});
  for(const file of ["LICENSE","THIRD_PARTY_NOTICES.md","START_HERE_Linux.txt","GUIDE_v2.4.0.md","GUIDE_v2.6.0.md","CHARACTER_STUDIO.md","AUTOMATIC_UPDATES.md"])
    await cp(join(root,file),join(stage,file));
  await mkdir(output);
  await rename(stage,output);
  console.log("Built Linux x64 portable Studio "+metadata.version+" at "+output);
}finally{
  await rm(work,{recursive:true,force:true});
}
