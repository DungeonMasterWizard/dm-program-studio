import {createPackage} from "@electron/asar";
import {mkdir,mkdtemp,rename,rm} from "node:fs/promises";
import {dirname,join} from "node:path";
import {fileURLToPath} from "node:url";

const root=fileURLToPath(new URL("../",import.meta.url));
const destination=join(root,"app","templates","universal.asar");
await mkdir(dirname(destination),{recursive:true});
const stage=await mkdtemp(join(dirname(destination),".template-"));
try{
  const archive=join(stage,"universal.asar");
  await createPackage(join(root,"runtime-template"),archive);
  await rename(archive,destination);
  console.log("Built the universal runtime template.");
}finally{
  await rm(stage,{recursive:true,force:true});
}
