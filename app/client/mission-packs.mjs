import {decodeBase64,FX,MAPS,TEMPLATES,MAX_FILE_BYTES,cleanEffect,isObject,list,newBoard,newMission,normalizeProject,safeId,slug,str,uid} from "./project.mjs";
import {assetFilename,makeAsset,mapAsset} from "./map-art.mjs";

function areaMark(fx,operation) {
  const cx=(fx.x+fx.width/2)*8,cy=(fx.y+fx.height/2)*5;
  const points=Array.from({length:32},(_,i)=>{
    const angle=i/32*2*Math.PI;
    return [Math.round(cx+Math.cos(angle)*fx.width*4),Math.round(cy+Math.sin(angle)*fx.height*2.5)];
  });
  return {size:60,texture:fx.softness>0?"soft":"solid",points,opacity:fx.opacity,softness:fx.softness,outline:true,
    ...(operation?{operation}:{})};
}
function exportBoard(board,map,assets) {
  const {map:_map,effects,...rest}=board;
  const floodZones=structuredClone(board.floodZones);
  const native=[];
  for(const fx of effects) {
    if(fx.kind==="flood") {
      if(fx.on)(floodZones[fx.level]??=[]).push(areaMark(fx,"paint"));
      continue;
    }
    if(FX[fx.kind].group==="image"&&fx.on&&!fx.asset)throw new Error("Choose an image for "+fx.name+" in "+board.title+".");
    if(fx.asset&&assets.has(fx.asset))assets.get(fx.asset).used=true;
    const {area,softness,opacity,...effect}=fx;
    native.push({...effect,strokes:area?[areaMark(fx)]:effect.strokes});
  }
  for(const token of board.monsterTokens)if(token.asset&&assets.has(token.asset))assets.get(token.asset).used=true;
  const counts=new Map();
  for(const token of board.monsterTokens)counts.set(token.creatureId,(counts.get(token.creatureId)??0)+1);
  const placed={id:"placed-"+board.id,title:"Placed creatures",notes:"Start the encounter to reveal the placed creature art to the players.",
    difficulty:"Moderate",theme:"Any",mode:"manual",roster:[...counts].slice(0,20).map(([id,count])=>({id,count:Math.min(count,30)}))};
  const otherEncounters=board.encounters.filter(item=>!item.id?.startsWith("placed-"));
  const encounters=counts.size?[placed,...otherEncounters.slice(0,29)]:otherEncounters;
  return {...rest,asset:map.id,effects:native,floodZones,encounters};
}

export async function compileMission(project,mission) {
  const available=new Map(project.assets.map(asset=>[asset.id,{asset,used:false}]));
  const boards=[];
  for(const board of mission.boards){
    const art=await mapAsset(board,mission,project);
    available.set(art.id,{asset:art,used:true});
    boards.push(exportBoard(board,art,available));
  }
  return {mission:{...mission,boards},assets:[...available.values()].filter(record=>record.used).map(record=>record.asset)};
}
export async function compileProgram(raw) {
  const project=normalizeProject(raw);
  const built=[];
  for(const mission of project.missions)built.push(await compileMission(project,mission));
  return {project,built};
}
export async function createMissionPack(raw,id) {
  const project=normalizeProject(raw);
  const mission=project.missions.find(item=>item.id===id);
  if(!mission)throw new Error("Select a mission first.");
  const built=await compileMission(project,mission);
  const target=TEMPLATES.universal;
  return {filename:slug(mission.title)+"."+target.suffix,
    pack:{format:target.pack,version:1,mission:built.mission,
      assets:built.assets.map(asset=>({id:asset.id,name:assetFilename(asset),data:asset.data})),
    }};
}

export async function importMissionPack(file,base) {
  if(file.size>MAX_FILE_BYTES)throw new Error("The mission pack is too large.");
  let pack;
  try{pack=JSON.parse(await file.text());}catch{throw new Error("Choose a valid Mission Pack JSON file.");}
  if(!Object.values(TEMPLATES).some(template=>pack?.format===template.pack)||pack.version!==1)throw new Error("Choose a supported Mission Pack version 1.");
  const source=pack.mission;
  if(!isObject(source)||!str(source.title).trim()||!Array.isArray(source.boards)||!source.boards.length||source.boards.length>20)
    throw new Error("A mission pack must contain 1 to 20 scenes.");
  const refs=new Map();
  const assets=[];
  for(const asset of list(pack.assets)){
    if(assets.length>=100||!safeId(asset?.id)||refs.has(asset.id)||typeof asset.data!=="string")throw new Error("An image in the pack is invalid.");
    let bytes;
    try{bytes=decodeBase64(asset.data);}catch{throw new Error("An image in the pack has invalid bytes.");}
    const prepared=await makeAsset(bytes,str(asset.name,140)||"Imported image");
    refs.set(asset.id,prepared.id);assets.push(prepared);
  }
  const boardRefs=new Map(source.boards.map((board,index)=>[board.id??String(index+1),uid()]));
  if(boardRefs.size!==source.boards.length)throw new Error("Scene IDs in the mission pack must be unique.");
  const boards=source.boards.map((board,index)=>{
    const mapped=refs.get(board.asset),builtin=MAPS.find(item=>item.id===board.asset);
    if(board.asset&&!mapped&&!builtin)throw new Error("Missing image for "+(board.title||"scene "+(index+1))+".");
    return {...newBoard(),...board,id:boardRefs.get(board.id??String(index+1)),
      map:mapped?{kind:"image",asset:mapped}:builtin?{kind:"builtin",id:builtin.id}:newBoard().map,
      effects:list(board.effects).filter(fx=>Object.hasOwn(FX,fx?.kind)).map(effect=>cleanEffect({...effect,asset:refs.get(effect.asset)??effect.asset})),
      monsterTokens:list(board.monsterTokens).map(token=>({...token,asset:refs.get(token.asset)??token.asset})),
      routes:list(board.routes).map(route=>({...route,to:boardRefs.get(route.to)})).filter(route=>route.to),
    };
  });
  return {mission:{...newMission(),...source,id:uid(),boards},assets};
}
