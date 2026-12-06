import {createPackage,extractAll} from "@electron/asar";
import {cp,mkdir,mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";

const input=process.argv[2];
if(!input)throw new Error("Supply the previous Andromeda runtime app.asar.");
const temp=await mkdtemp(join(tmpdir(),"dms-universal-"));
try{
  const original=join(temp,"original"),core=join(temp,"core"),client=join(core,"client");
  extractAll(resolve(input),original);
  await mkdir(client,{recursive:true});
  await cp(join(original,"main.cjs"),join(core,"main.cjs"));
  await cp(join(original,"package.json"),join(core,"package.json"));
  await cp("app/icon.png",join(core,"icon.png"));
  for(const name of ["assets","audio","fonts","index.html","workshop"])
    await cp(join(original,"client",name),join(client,name),{recursive:true});
  await cp("app/client/media/studio.svg",join(client,"studio-mark.svg"));
  await cp("app/client/media/studio.svg",join(client,"favicon.svg"));
  await createPackage(core,"app/templates/universal.asar");
}finally{await rm(temp,{recursive:true,force:true});}
