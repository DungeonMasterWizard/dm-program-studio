import {cleanConditions} from './conditions.mjs';
import {advancedSoldier,nativeAlly,normalizeCharacter,validId} from "./characters.mjs";
import {normalizeModel} from "./appearance-data.mjs";
import {weatherPresets} from "./weather.mjs";

export const tableSaveKey="dm-program-studio/table/v1";
export const array=value=>Array.isArray(value)?value:[];
export const record=value=>value&&typeof value==="object"&&!Array.isArray(value)?value:{};
export const text=(value,length=16000)=>typeof value==="string"?value.slice(0,length):"";
export const clamp=(value,min,max,fallback)=>Number.isFinite(value)?Math.min(max,Math.max(min,value)):fallback;
export const pct=(value,fallback=50)=>clamp(value,0,100,fallback);
export const hex=(value,fallback)=>/^#[\da-f]{6}$/i.test(value??"")?value:fallback;
export const id=value=>validId(value)?value:"";
export const newId=()=>crypto.randomUUID();
export const layerTypes={terrain:"Terrain",wall:"Walls",objects:"Objects",lights:"Light sources",fog:"Fog of war",media:"Photo / video",triggers:"Triggers",animation:"Animations",grid:"Grid",weather:"Weather"};
export const triggerTypes={encounter:"Encounter start",manual:"DM control",alert:"Alert level",area:"Enter area",light:"Light turns on",object:"Object activates"};
export const roleSounds={party:"Player",ally:"Ally NPC",monster:"Monster"};
export const fixtureTypes={
  candle:{name:"Candles",color:"#ffc782",radius:9}, torch:{name:"Torches",color:"#ff9c49",radius:17},
  lantern:{name:"Lanterns",color:"#f4d394",radius:14},lamp:{name:"Lamps",color:"#ffe9bb",radius:16},
  neon:{name:"Sci-fi lights",color:"#5fe8ff",radius:17},headlight:{name:"Headlights",color:"#eff5ff",radius:20},
  overhead:{name:"Overhead lights",color:"#d5e6ff",radius:24},beacon:{name:"Beacons",color:"#ff5258",radius:18},
  orb:{name:"Magic orbs",color:"#b779ff",radius:18},
  campfire:{name:"Campfire",color:"#ff9049",radius:12,fixtureSize:5.8,style:"flicker"},
  walllamp:{name:"Wall light",color:"#ffd298",radius:10,fixtureSize:4.8,style:"steady"},
  relic:{name:"Magic crystal",color:"#bf88ff",radius:14,fixtureSize:5.2,style:"pulse"},
};

export function newLayer(type) {
  const base={id:newId(),type,name:layerTypes[type],visible:true,playerVisible:type!=="triggers",opacity:1,items:[],strokes:[],
    color:"#ffffff",size:6,material:"",rotation:0,animate:false,covered:false,brushOpacity:1,brushSoftness:.6};
  if(type==="fog")Object.assign(base,{color:"#6b7d89",opacity:.82,size:9,animate:true});
  if(type==="grid")Object.assign(base,{size:5,color:"#c6d4df",opacity:.3});
  if(type==="wall")Object.assign(base,{color:"#a9a597",size:2.2});
  if(type==="lights")Object.assign(base,{color:"#ffc782",size:17});
  if(type==="weather")Object.assign(base,{material:"rain",opacity:.85,rotation:-18,animate:true});
  return base;
}
export function triggerBinding(value={}) {
  const type=Object.hasOwn(triggerTypes,value.type)?value.type:"manual";
  return {id:id(value.id)||newId(),type,enabled:value.enabled!==false,level:Math.round(clamp(value.level,0,4,2)),ref:id(value.ref),
    encounter:value.encounter!==false,soundEnabled:!!value.soundEnabled,sound:id(value.sound)};
}
export function normalizeToken(token={}) {
  const creatureId=id(token.creatureId);
  if(!creatureId)return null;
  const visibility=["always","triggered"].includes(token.visibility)?token.visibility:"triggered";
  return {id:id(token.id)||newId(),creatureId,label:text(token.label,100)||creatureId,
    x:pct(token.x),y:pct(token.y),size:clamp(token.size,1,50,7),asset:id(token.asset),visibility,
    color:hex(token.color,"#ffffff"),opacity:clamp(token.opacity,0,1,1),rotation:clamp(token.rotation,-360,360,0),
    bindings:Array.isArray(token.bindings)?token.bindings.filter(value=>value&&typeof value==="object").map(triggerBinding):
      [triggerBinding({type:"encounter",encounter:true})],weapon:id(token.weapon),ac:clamp(token.ac,0,99,null),
    hp:clamp(token.hp,1,9999,null),
    display:token.display==="model"?"model":"icon",figure:id(token.figure),model:normalizeModel(token.model)};
}
export function makeEnemyToken(creature,x,y) {
  return normalizeToken({creatureId:creature.id,label:creature.name,x,y});
}
const layerMediaPattern=/^dm-media:(image|video)\/([a-zA-Z0-9_-]{1,110})$/;
export const mediaRef=value=>layerMediaPattern.exec(typeof value==="string"?value:"");
export function cleanMedia(value) {
  if(typeof value!=="string"||value.length>58_000_000)return "";
  if(mediaRef(value))return value;
  const header=/^data:(?:image\/(?:png|jpeg|gif|webp)|video\/(?:mp4|webm));base64,/.exec(value);
  return header&&value.length>header[0].length?value:"";
}
function normalizeShape(value,type) {
  const base={id:id(value.id)||newId(),name:text(value.name,100),x:pct(value.x),y:pct(value.y),
    size:clamp(value.size,1,100,10),width:clamp(value.width,1,100,20),height:clamp(value.height,1,100,20),
    color:hex(value.color,"#ffffff"),opacity:clamp(value.opacity,0,1,1),rotation:clamp(value.rotation,-360,360,0),
    preset:id(value.preset),speed:clamp(value.speed,.05,8,1),enabled:value.enabled!==false,loop:value.loop!==false,
    keyBlack:!!value.keyBlack,softness:clamp(value.softness,0,1,.6),style:["steady","pulse","blink","flicker"].includes(value.style)?value.style:"steady",
    binding:value.binding?triggerBinding(value.binding):null,
    points:array(value.points).filter(point=>Array.isArray(point)&&point.length===2&&point.every(Number.isFinite)).map(([x,y])=>[pct(x),pct(y)]),
  };
  if(type==="media")return {...base,media:cleanMedia(value.media),keyBlack:!!value.keyBlack};
  if(type==="triggers")return {...base,once:value.once!==false,playerText:text(value.playerText,2400),dmText:text(value.dmText,7000),
    hint:text(value.hint,2400),key:text(value.key,2400),activate:array(value.activate).map(id).filter(Boolean),
    soundEnabled:!!value.soundEnabled,sound:id(value.sound),startEncounter:!!value.startEncounter};
  if(type==="objects")return {...base,characterId:id(value.characterId),media:cleanMedia(value.media)};
  if(type==="lights")return {...base,fixtureSize:clamp(value.fixtureSize,1,25,fixtureTypes[base.preset]?.fixtureSize??5)};
  return base;
}
export function normalizeLayers(value) {
  return array(value).filter(item=>item&&Object.hasOwn(layerTypes,item.type)).map(layer=>{
    const base=newLayer(layer.type);
    return {...base,id:id(layer.id)||base.id,name:text(layer.name,100)||base.name,visible:layer.visible!==false,
      playerVisible:layer.type!=="triggers"&&layer.playerVisible!==false,opacity:clamp(layer.opacity,0,1,base.opacity),
      color:hex(layer.color,base.color),size:clamp(layer.size,.2,60,base.size),
      material:layer.type==="weather"?(Object.hasOwn(weatherPresets,layer.material)?layer.material:base.material):id(layer.material),
      rotation:layer.type==="weather"?clamp(layer.rotation,-60,60,base.rotation):clamp(layer.rotation,-360,360,0),
      animate:layer.animate??base.animate,covered:!!layer.covered,
      brushOpacity:clamp(layer.brushOpacity,.05,1,1),brushSoftness:clamp(layer.brushSoftness,0,1,.6),
      items:array(layer.items).filter(item=>item&&typeof item==="object").map(item=>normalizeShape(item,layer.type)),
      strokes:array(layer.strokes).filter(stroke=>stroke&&Array.isArray(stroke.points)).map(stroke=>({
        id:id(stroke.id)||newId(),erase:!!stroke.erase,color:hex(stroke.color,base.color),size:clamp(stroke.size,.2,70,base.size),
        opacity:clamp(stroke.opacity,.05,1,1),preset:id(stroke.preset),softness:clamp(stroke.softness,0,1,.6),
        points:stroke.points.filter(point=>Array.isArray(point)&&point.length===2&&point.every(Number.isFinite)).map(([x,y])=>[pct(x),pct(y)]),
      })).filter(stroke=>stroke.points.length),
    };
  });
}
export const defaultScene=()=>({actorSettings:{},positions:{},inside:[],fired:[],bindingFired:[],revealed:[],activated:[],disabled:[],cues:[],message:""});
export function normalizeScene(value) {
  const scene=record(value);
  const list=key=>array(scene[key]).map(id).filter(Boolean);
  return {actorSettings:Object.fromEntries(Object.entries(record(scene.actorSettings)).filter(([key])=>id(key)).map(([key,v])=>[key,{display:["model","portrait","icon"].includes(v?.display)?v.display:undefined,size:Number.isFinite(v?.size)?clamp(v.size,2,20,6):undefined,rotation:Number.isFinite(v?.rotation)?clamp(v.rotation,-360,360,0):undefined,conditions:cleanConditions(v?.conditions)}])),positions:Object.fromEntries(Object.entries(record(scene.positions)).filter(([key])=>id(key)).map(([key,pos])=>[key,{x:pct(pos?.x),y:pct(pos?.y)}])),
    inside:list("inside"),fired:list("fired"),bindingFired:list("bindingFired"),revealed:list("revealed"),activated:list("activated"),disabled:list("disabled"),
    cues:array(scene.cues).filter(cue=>cue&&id(cue.id)).map(cue=>({id:cue.id,name:text(cue.name,100),dmText:text(cue.dmText),hint:text(cue.hint),key:text(cue.key)})),
    message:text(scene.message,2400)};
}
export const defaultTable=()=>({version:1,characters:[nativeAlly],scenes:{},sounds:{},audio:null,monsters:[],weapons:[],games:{}});
export function normalizeTable(value) {
  if(value?.version!==1||!Array.isArray(value.characters))return null;
  const characters=value.characters.filter(item=>item&&typeof item==="object").map(normalizeCharacter);
  if(!characters.some(item=>item.id===nativeAlly.id))characters.unshift(nativeAlly);
  const keys=Object.keys(record(value.scenes)).filter(key=>/^[-\w]{1,110}\/[-\w]{1,110}$/.test(key));
  const audio=record(value.audio);
  const scenes=Object.fromEntries(keys.map(key=>[key,normalizeScene(value.scenes[key])]));
  const sounds=Object.fromEntries(Object.entries(record(value.sounds)).filter(([key,val])=>/^(party|ally|monster)-(damage|death)$/.test(key)&&id(val)));
  const catalog=key=>array(value[key]).filter(item=>item&&id(item.id)&&typeof item.name==="string");
  return {...defaultTable(),characters,scenes,sounds,audio:Array.isArray(audio.tracks)?audio:null,
    monsters:catalog("monsters"),weapons:catalog("weapons"),games:record(value.games)};
}
export function validateTable(raw) {
  try{return normalizeTable(JSON.parse(raw));}catch{return null;}
}

export function tokenShown(token,scene) {
  return token.visibility==="always"||scene.revealed.includes(token.id);
}
export const sceneKey=(mission,board)=>id(mission)+"/"+id(board);
export const triggerZones=board=>array(board?.layers).filter(layer=>layer.type==="triggers"&&layer.visible).flatMap(layer=>layer.items).filter(item=>item.enabled!==false);
export const contained=(zone,x,y)=>x>=zone.x&&x<=zone.x+zone.width&&y>=zone.y&&y<=zone.y+zone.height;
export const triggerObjects=(board,types=["lights","objects","animation","media"])=>[
  ...array(board?.effects).map(fx=>({id:fx.id,name:fx.name,type:fx.kind==="light"?"lights":"objects",legacy:fx})),
  ...array(board?.layers).filter(layer=>types.includes(layer.type)&&layer.visible).flatMap(layer=>layer.items.map(item=>({...item,type:layer.type}))),
].filter(item=>types.includes(item.type));
export const tableEnemyLibrary=rows=>rows.some(row=>row.id===advancedSoldier.id)?rows:[...rows,advancedSoldier];

export function resolveSceneEvent(board,previous,event) {
  const scene={...previous,revealed:[...previous.revealed],activated:[...previous.activated],disabled:[...previous.disabled],fired:[...previous.fired],bindingFired:[...previous.bindingFired],cues:[...previous.cues]};
  const queue=[event],seen=new Set(),rows=[],sounds=new Set();
  let changed=false,start=false;
  if(event.type==="move"){
    scene.positions={...scene.positions,[event.actor]:{x:event.x,y:event.y}};
    const monsterIds=new Set(array(board?.monsterTokens).map(token=>token.id));
    const areas=triggerZones(board).filter(zone=>Object.entries(scene.positions).some(([actor,point])=>!monsterIds.has(actor)&&contained(zone,point.x,point.y)));
    scene.inside=areas.map(zone=>zone.id);
    for(const zone of areas)if(!previous.inside.includes(zone.id))queue.push({type:"area",ref:zone.id});
    changed=true;
  }
  if(event.type==="clear-text"&&scene.message){scene.message="";changed=true;}
  const matches=(binding,next)=>binding.enabled&&binding.type===next.type&&(
    next.type==="alert"?next.level>=binding.level:["area","light","object"].includes(next.type)?!!binding.ref&&binding.ref===next.ref:true);
  const activate=(item,target)=>{
    const disabled=scene.disabled.includes(target);
    if(disabled)scene.disabled=scene.disabled.filter(id=>id!==target);
    if(scene.activated.includes(target)&&!disabled)return;
    if(!scene.activated.includes(target))scene.activated.push(target);
    changed=true;
    queue.push({type:item?.type==="lights"?"light":"object",ref:target});
  };
  const zones=triggerZones(board),objects=triggerObjects(board);
  for(const next of queue){
    const eventKey=next.type+":"+String(next.ref??next.level??"");
    if(seen.has(eventKey))continue;
    seen.add(eventKey);
    if(next.type==="area"){
      const zone=zones.find(item=>item.id===next.ref);
      if(!zone)continue;
      if(zone.once&&scene.fired.includes(zone.id))continue;
      if(zone.once)scene.fired.push(zone.id);
      changed=true;
      scene.cues=[...scene.cues.filter(cue=>cue.id!==zone.id),{id:zone.id,name:zone.name,dmText:zone.dmText,hint:zone.hint,key:zone.key}];
      if(zone.playerText)scene.message=zone.playerText;
      for(const ref of zone.activate)activate(objects.find(item=>item.id===ref),ref);
      if(zone.soundEnabled&&zone.sound)sounds.add(zone.sound);
      start||=zone.startEncounter;
    }
    for(const object of objects)if(object.binding&&matches(object.binding,next))activate(object,object.id);
    for(const token of array(board?.monsterTokens)){
      if(next.type==="manual"&&next.ref&&next.ref!==token.id)continue;
      const bindings=token.bindings??[{type:"encounter",enabled:true,encounter:false}];
      const matched=bindings.filter(binding=>!scene.bindingFired.includes(binding.id)&&matches(binding,next));
      if(!matched.length&&!(next.type==="manual"&&next.ref===token.id))continue;
      if(!scene.revealed.includes(token.id))scene.revealed.push(token.id);
      for(const binding of matched)if(binding.id)scene.bindingFired.push(binding.id);
      changed=true;
      if(next.activate||matched.some(binding=>binding.encounter)){rows.push(token);start=true;}
      for(const binding of matched)if(binding.soundEnabled&&binding.sound)sounds.add(binding.sound);
    }
    if(next.type==="manual-object")activate(objects.find(item=>item.id===next.ref),next.ref);
    if(next.type==="disable-object"){
      if(!scene.disabled.includes(next.ref))scene.disabled.push(next.ref);
      scene.activated=scene.activated.filter(id=>id!==next.ref);
      changed=true;
    }
  }
  return {scene:changed?scene:previous,rows,start,sounds:[...sounds]};
}

const namedColors={
  white:"#ffffff",black:"#161920",red:"#f14a53",crimson:"#db2447",orange:"#ff8c43",yellow:"#ffda69",gold:"#f9c958",
  green:"#5bea81",lime:"#a6ed53",teal:"#47d6c6",cyan:"#51e1ff",blue:"#589bff",navy:"#3c5687",purple:"#b779ff",
  violet:"#975dff",pink:"#f17cb4",silver:"#ccd8e0",gray:"#80919c",grey:"#80919c",brown:"#987452",amber:"#ffc46b",
};
export function promptAppearance(prompt,current={}) {
  const phrase=String(prompt??"").trim().toLowerCase();
  const paint=phrase.match(/#[\da-f]{6}\b/)?.[0]??Object.entries(namedColors).find(([key])=>new RegExp("\\b"+key+"\\b").test(phrase))?.[1];
  const value=(word)=>new RegExp("(?:^|\\b)"+word+"(?:\\s+(?:to|of|at))?\\s+([0-9]+(?:\\.[0-9]+)?)(%?)").exec(phrase);
  const size=value("(?:size|width)"),opacity=value("(?:opacity|alpha)"),rotation=value("(?:rotation|rotate)"),speed=value("speed");
  const transparent=phrase.match(/([0-9]{1,3})%\s+opacity/);
  const grow=/\b(bigger|larger|double)\b/.test(phrase),shrink=/\b(smaller|shrink|half size)\b/.test(phrase);
  return {...(paint?{color:paint}:{}),
    ...(size?{size:clamp(+size[1],1,100,10)}:grow||shrink?{size:clamp((current.size??10)*(grow?1.5:.65),1,100,10)}:{}),
    ...(opacity||transparent?{opacity:clamp(+(opacity?.[1]??transparent[1])/((opacity?.[2]||transparent||+opacity?.[1]>1)?100:1),0,1,1)}:{}),
    ...(rotation?{rotation:clamp(+rotation[1],0,360,0)}:{}),
    ...(speed?{speed:clamp(+speed[1],.05,8,1)}:/\bslow\w*\b/.test(phrase)?{speed:.55}:/\bfast\w*\b/.test(phrase)?{speed:1.9}:{}),
  };
}

export function colorFilter(value) {
  if(!value||value==="#ffffff")return "";
  const [r,g,b]=[1,3,5].map(start=>parseInt(value.slice(start,start+2),16)/255);
  const max=Math.max(r,g,b),min=Math.min(r,g,b),range=max-min;
  if(!range)return "grayscale(1) brightness("+(.5+max)+")";
  const hue=60*(max===r?((g-b)/range+6)%6:max===g?(b-r)/range+2:(r-g)/range+4);
  return "grayscale(1) sepia(1) saturate("+(1.2+range*5)+") hue-rotate("+(hue-38)+"deg) brightness("+(.7+max*.4)+")";
}
