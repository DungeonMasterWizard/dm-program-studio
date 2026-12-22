import {createPackage,extractAll} from "@electron/asar";
import {cp,mkdir,mkdtemp,readFile,rm,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {dirname,join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {copyWindowsRuntime,writeWindowsExe} from "../app/runtime/windows-exe.mjs";

const [previous,release,output]=process.argv.slice(2).map(path=>resolve(path));
if(!previous||!release||!output)
  throw new Error("Pass the previous personal Studio folder, the new Release Template folder, and a new output folder.");
const root=dirname(dirname(fileURLToPath(import.meta.url)));
const work=await mkdtemp(join(tmpdir(),"dm-studio-personal-"));
try{
  extractAll(join(release,"studio.asar"),work);
  await cp(join(root,"app","personal-launch.cjs"),join(work,"personal-launch.cjs"));
  const metadata=JSON.parse(await readFile(join(work,"package.json"),"utf8"));
  metadata.main="personal-launch.cjs";
  await writeFile(join(work,"package.json"),JSON.stringify(metadata,null,2)+"\n");
  await mkdir(output);
  await copyWindowsRuntime(previous,output);
  await cp(join(release,"templates"),join(output,"resources","templates"),{recursive:true});
  await createPackage(work,join(output,"resources","app.asar"));
  await writeWindowsExe({source:join(previous,"DM Program Studio.exe"),output,name:"DM Program Studio",
    version:metadata.version,icon:join(root,"studio.ico"),harden:true});
  for(const file of ["LICENSE","THIRD_PARTY_NOTICES.md","GUIDE_v2.4.0.md","GUIDE_v2.6.0.md","CHARACTER_STUDIO.md","AUTOMATIC_UPDATES.md"])await cp(join(root,file),join(output,file));
  await writeFile(join(output,"START_HERE.txt"),`DM Program Studio ${metadata.version} · Personal edition
Made by Eric Landrum

Extract the entire ZIP to a writable folder. Open DM Program Studio.exe.

Start in Scene. Open Layers, Lights or Weather above the map. Choose
Generate for maps and stories, or Characters for sheets and 3D appearances.

Live clients: Run and Map editor share contextual map tools. Encounters opens
a panel beside your map. Apply or roll an attack to play the matching effects
for tokens on your map and the Player Display.

Read CHARACTER_STUDIO.md to render with Blender Cycles.
Open GUIDE_v2.4.0.md for generation, model and client export instructions.
Studio checks GitHub for updates by default. See GUIDE_v2.6.0.md for
Obsidian, layers, and the startup tour.
Use Project to open an existing Studio project, then export a new client
into a new folder to bring the features to your table.
`);
}finally{await rm(work,{recursive:true,force:true});}
