import {places,objectives,storyTypes,generateAdventure,generateStory,newAdventureSeed} from "../adventure.mjs";
import {compileMission} from "../mission-packs.mjs";
import {assetFilename} from "../map-art.mjs";
import {weatherPresets} from "./weather.mjs";
import {element,field,input,number,options,row,showDialog} from "./dom.mjs";
import {iconButton} from "./icons.mjs";

const labels=catalog=>Object.entries(catalog).map(([key,value])=>[key,value.name??value.label]);

export function openGenerationDialog({system,setting,party,creatures,onGenerate}) {
  const draft={system,setting,style:["scifi","space"].includes(setting)?"ship":"ruins",objective:"rescue",
    storyType:"mystery",weather:"off",mapSeed:newAdventureSeed(),storySeed:newAdventureSeed(),scenes:4,
    level:party?.level??3,size:party?.size??4};
  const report=element("div",{className:"dm-generated-story",hidden:true});
  const notice=element("p",{className:"dm-muted",role:"status"});
  const fieldSelect=(title,key,items)=>field(title,options(items,draft[key],value=>{draft[key]=key==="scenes"?Number(value):value;report.hidden=true;}));
  function seed(title,key){
    const edit=input(draft[key],value=>{draft[key]=value;report.hidden=true;},{maxLength:80});
    return row(field(title,edit),iconButton("dice","Randomize "+title.toLowerCase(),()=>{
      edit.value=draft[key]=newAdventureSeed();report.hidden=true;
    },{compact:true}));
  }
  const host=element("div",{className:"dm-form"},
    row(fieldSelect("Environment","style",labels(places)),fieldSelect("Mission type","objective",labels(objectives))),
    row(fieldSelect("Story type","storyType",labels(storyTypes)),fieldSelect("Weather","weather",[["off","Off"],...labels(weatherPresets)])),
    row(fieldSelect("Scenes","scenes",[1,2,3,4].map(n=>[String(n),String(n)])),
      field("Players",number(draft.size,value=>{draft.size=value;report.hidden=true;},1,8)),
      field("Level",number(draft.level,value=>{draft.level=value;report.hidden=true;},1,20))),
    element("details",{},element("summary",{},"Generation seeds"),seed("Map seed","mapSeed"),seed("Story seed","storySeed")));
  const opened=showDialog("Map and story generator",host,{wide:true});
  const preview=()=> {
    const story=generateStory(draft);report.hidden=false;
    report.replaceChildren(element("h3",{},story.title),element("p",{},story.brief),...story.scenes.map(scene=>
      element("details",{},element("summary",{},scene.title),element("blockquote",{},scene.readAloud),
        scene.notes.map(note=>element("p",{},note)))));
  };
  async function generate(purpose){
    buttons.forEach(button=>{button.disabled=true;});
    notice.textContent="Rendering the map art…";
    try{
      const generated=generateAdventure({...draft,purpose},creatures);
      const {mission,assets}=await compileMission({assets:[]},generated.mission);
      const pack={format:"dm-studio-mission",version:1,mission,assets:assets.map(asset=>({id:asset.id,name:assetFilename(asset),data:asset.data}))};
      await onGenerate(new Blob([JSON.stringify(pack)],{type:"application/json"}),purpose);
      opened.close();
    } catch(error){notice.textContent=error.message;}
    finally{buttons.forEach(button=>{button.disabled=false;});}
  }
  const buttons=[
    iconButton("spark","Add mission",()=>void generate("mission"),{className:"dm-primary"}),
    iconButton("map","Add map",()=>void generate("map")),
    iconButton("book","Preview story",preview),
  ];
  host.append(row(...buttons),notice,report);
}
