import {spawnSync} from "node:child_process";
import {readdir} from "node:fs/promises";
import {join} from "node:path";

async function check(folder){
  for(const entry of await readdir(folder,{withFileTypes:true})){
    const path=join(folder,entry.name);
    if(entry.isDirectory()&&!["media","templates"].includes(entry.name))await check(path);
    if(entry.isFile()&&/\.[cm]?js$/.test(entry.name)){
      const result=spawnSync(process.execPath,["--check",path],{stdio:"inherit"});
      if(result.status!==0)throw new Error("Syntax check failed for "+path);
    }
  }
}
await check("app");
await check("runtime-template");
await check("scripts");
console.log("Studio and runtime modules pass syntax checks.");
