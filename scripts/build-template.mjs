import {createPackage} from "@electron/asar";
import {cp,mkdir,mkdtemp,readFile,readdir,rename,rm,stat,writeFile} from "node:fs/promises";
import {dirname,join,relative,resolve} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import {copyDependencies} from "./package-files.mjs";
import releases from "../app/desktop/releases.cjs";

const root=dirname(dirname(fileURLToPath(import.meta.url)));
async function contents(folder,base=folder) {
  const files=[];
  for(const entry of await readdir(folder,{withFileTypes:true})) {
    const path=join(folder,entry.name);
    if(entry.isDirectory())files.push(...await contents(path,base));
    else if(entry.isFile())files.push(relative(base,path).replaceAll("\\","/"));
  }
  return files;
}
export async function buildTemplate(target,version) {
  const manifest=JSON.parse(await readFile(join(root,"app","package.json"),"utf8"));
  await mkdir(dirname(target),{recursive:true});
  if(await stat(target).then(()=>true,error=>{if(error.code==="ENOENT")return false;throw error;}))
    throw new Error("Move the previous Release Template folder before rebuilding.");
  const work=await mkdtemp(join(dirname(target),".studio-release-"));
  try{
    const input=join(work,"app"),output=join(work,"release");
    await mkdir(input);await mkdir(output);
    for(const name of ["main.cjs","package.json","preload.cjs","icon.png","ollama.mjs","client","runtime","desktop"])
      await cp(join(root,"app",name),join(input,name),{recursive:true});
    if(version)await writeFile(join(input,"package.json"),JSON.stringify({...manifest,version},null,2)+"\n");
    await copyDependencies(join(root,"node_modules"),join(input,"node_modules"));
    await createPackage(input,join(output,"studio.asar"));
    await cp(join(root,"app","templates"),join(output,"templates"),{recursive:true});
    const template=await releases.makeReleaseTemplate(output,version??manifest.version,(await contents(output)).sort());
    await rename(output,target);
    return template;
  }finally{await rm(work,{recursive:true,force:true});}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url) {
  const output=resolve(process.argv[2]??join(root,"dist","Release Template"));
  const release=await buildTemplate(output,process.argv[3]);
  console.log("Studio "+release.version+" release template built at "+output);
}
