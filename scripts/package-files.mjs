import {cp} from "node:fs/promises";
import {join} from "node:path";

export function copyDependencies(source,target) {
  const excluded=["electron","three",".bin",".package-lock.json","@electron/get","@types","undici-types"];
  return cp(source,target,{recursive:true,filter:path=>!excluded.some(name=>path===join(source,name))});
}
