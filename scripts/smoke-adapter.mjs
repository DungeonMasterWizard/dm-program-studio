import {newProject} from "../app/client/project.mjs";
import {integrateRuntime} from "../app/runtime/adapter.mjs";
import {extractAll} from "@electron/asar";
import {readFile,rm,mkdir} from "node:fs/promises";
import {join,resolve} from "node:path";
const scratch=resolve(process.argv[2]??"output/qa");
for(const [base,system] of [["universal","dnd5e"],["universal","sw5e"],["andromeda","stargate"],["starwars","sw5e"]]){
  const project=newProject(base,"QA "+system,{system});
  const mission=structuredClone(project.missions[0]);
  const bytes=await readFile("app/icon.png");
  mission.boards[0].asset="test-map";
  mission.boards[0].monsterTokens=[{id:"one",creatureId:system==="sw5e"?"space-patrol":"aboleth",label:"Creature",x:50,y:50,size:7,asset:""}];
  const dir=join(scratch,base+"-"+system);
  await rm(dir,{recursive:true,force:true});await mkdir(dir,{recursive:true});
  extractAll("app/templates/universal.asar",dir);
  const result=await integrateRuntime(dir,"app/templates",{project,built:[{mission,assets:[{id:"test-map",name:"Map.png",mime:"image/png",
    width:256,height:256,data:bytes.toString("base64")}]}]});
  console.log(base,system,result.version);
}
