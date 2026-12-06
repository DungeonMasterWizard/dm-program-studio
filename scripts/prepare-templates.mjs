import {createPackage} from "@electron/asar";
import {cp, mkdir, readFile, writeFile} from "node:fs/promises";
import {join, resolve} from "node:path";
import {MAPS, TEMPLATES} from "../app/client/project.mjs";

const roots=process.argv.slice(2);
if(roots.length!==2)throw new Error("Pass the Andromeda 1.3.3 and Star Wars 1.0.0 source folders.");
const templates=resolve("app/templates");
const media=resolve("app/client/media");
await mkdir(join(media,"maps"),{recursive:true});
await mkdir(join(media,"effects"),{recursive:true});
await mkdir(join(media,"fonts"),{recursive:true});
await mkdir(templates,{recursive:true});

for(const [index,key] of ["andromeda","starwars"].entries()){
  const root=resolve(roots[index]);
  const app=join(root,"app");
  const manifest=JSON.parse(await readFile(join(app,"package.json"),"utf8"));
  if(manifest.version!==TEMPLATES[key].version)throw new Error("Use the supported "+TEMPLATES[key].label+" source version.");
  const client=join(app,"client");
  const sw=key==="starwars";
  const art=sw?["mos-eisley.webp","star-destroyer.webp","endor.webp"]:
    ["01_Rustwater_Dock.webp","02_Broken_Processional.webp","03_Last_Human_Door.webp"];
  await Promise.all([
    createPackage(app,join(templates,key+".asar")),
    cp(join(root,sw?"empire.ico":"andromeda.ico"),join(templates,key+".ico")),
    cp(join(root,"Reference"),join(templates,key+"-reference"),{recursive:true}),
    cp(join(client,sw?"empire-patch.svg":"andromeda-logo.jpg"),join(media,sw?"empire.svg":"andromeda.jpg")),
    cp(join(client,"assets",sw?"sw5e-creatures.json":"srd-monsters.json"),join(media,key+"-creatures.json")),
    ...MAPS.filter(item=>item.base===key).map((item,i)=>cp(join(client,sw?"star-wars":"mission",art[i]),join(media,"maps",item.file))),
  ]);
  if(!sw){
    await cp(join(client,"fonts"),join(media,"fonts"),{recursive:true});
    await cp(join(client,"workshop"),join(media,"effects"),{recursive:true});
  }
  await writeFile(join(templates,key+".json"),JSON.stringify({name:manifest.name,version:manifest.version}));
}
