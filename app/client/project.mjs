import {normalizeCharacter} from "./table/characters.mjs";
import {cleanCatalog} from "./table/library.mjs";
import {normalizeLayers,normalizeToken} from "./table/model.mjs";
import {systemId,normalizeTheme,settingId,settings,setupDefaults} from "./table/systems.mjs";
export const PROJECT_FORMAT = "dm-program-studio";
export const MAX_FILE_BYTES = 360 * 1024 * 1024;
export const MAX_IMAGE_BYTES = 40 * 1024 * 1024;
export const MAX_ASSET_BYTES = 240 * 1024 * 1024;
export const TEMPLATES = {
  universal: {label:"Universal",product:"My Tabletop Game",version:"2.6.0",pack:"dm-studio-mission",suffix:"dmstudio-mission.json",
    palette:{background:"#11161c",panel:"#202731",text:"#f3eee5",accent:"#e7b87c",line:"#55606a"},logo:"/media/studio.svg"},
  andromeda: {label:"Stargate Andromeda", product:"Stargate Andromeda DM", version:"1.3.3", pack:"stargate-andromeda-mission", suffix:"andromeda-mission.json",
    palette:{background:"#070f1c",panel:"#101e30",text:"#e7eff8",accent:"#65d7ed",line:"#2b5269"}, logo:"/media/andromeda.jpg"},
  starwars: {label:"Star Wars",product:"Star Wars DM",version:"1.0.0",pack:"star-wars-dm-mission",suffix:"starwars-mission.json",
    palette:{background:"#0d0d10",panel:"#1b1b1e",text:"#efedf0",accent:"#eb6372",line:"#863744"}, logo:"/media/empire.svg"},
};
export const TOOLS = {
  stage:"Map controls",fog:"Fog of war",fire:"Fire",smoke:"Smoke",water:"Water",
  nanoswarm:"Nanoswarm",gas:"Gas",erase:"Erase pen",lights:"Lights",objects:"Place effects",creatures:"Creatures",grid:"Grid",
};
export const FX = {
  light:{label:"Light",color:"#63dcff",group:"light"},
  fire:{label:"Fire area",color:"#ff8329",group:"brush",asset:"campfire"},
  smoke:{label:"Smoke area",color:"#a8b5c1",group:"brush",asset:"drifting-smoke"},
  gas:{label:"Gas area",color:"#a6e466",group:"brush",asset:"gas-fog"},
  nanoswarm:{label:"Nanoswarm",color:"#ff5d69",group:"brush",asset:"nanoswarm-fog"},
  water:{label:"Water",color:"#54d6ff",group:"object",asset:"calm-current"},
  flood:{label:"Flood zone",color:"#41bfff",group:"flood"},
  valve:{label:"Valve",color:"#e8b676",group:"object"},
  hatch:{label:"Trapdoor",color:"#c5a48a",group:"object"},
  walkway:{label:"Walkway",color:"#afc2d2",group:"object"},
  token:{label:"Image token",color:"#96d4c1",group:"image"},
  rotation:{label:"Rotating image",color:"#f0a5ff",group:"image"},
};
export const STYLES = {ship:"Starship",ruins:"Ruins",cavern:"Cavern",forest:"Forest",harbor:"Tidal harbor",crypt:"Flooded crypt",ice:"Polar station",desert:"Desert outpost"};
export const TILES = {0:"Void",1:"Floor",2:"Wall",3:"Door",4:"Water",5:"Hazard"};
export const BRUSH_ASSETS = [
  ["campfire","Campfire"],["hot-embers","Hot embers"],["campfire-gif","Campfire GIF"],["hot-embers-gif","Embers GIF"],
  ["drifting-smoke","Drifting smoke"],["heavy-smoke","Heavy smoke"],["drifting-smoke-gif","Drifting smoke GIF"],["heavy-smoke-gif","Heavy smoke GIF"],
  ["calm-current","Calm current"],["rushing-water","Rushing water"],["calm-current-gif","Calm current GIF"],["rushing-water-gif","Rushing water GIF"],
  ["nanoswarm-fog","Red fog texture"],["gas-fog","Green fog texture"],
];
export const MAPS = [
  {id:"dock",base:"andromeda",label:"Rustwater Dock",file:"dock.webp"},
  {id:"processional",base:"andromeda",label:"Broken Processional",file:"processional.webp"},
  {id:"human-door",base:"andromeda",label:"The Last Human Door",file:"human-door.webp"},
  {id:"builtin-mos-eisley",base:"starwars",label:"Mos Eisley",file:"mos-eisley.webp"},
  {id:"builtin-star-destroyer",base:"starwars",label:"Star Destroyer",file:"star-destroyer.webp"},
  {id:"builtin-endor",base:"starwars",label:"Endor",file:"endor.webp"},
];
export const PERMISSIONS = {
  universal:["BREATH","MEMORY","WITNESS"],
  andromeda:["BREATH","MEMORY","WITNESS"],starwars:["CODES","ACCESS","ALLY"],
};
export const IMAGE_EXTENSIONS = {"image/png":"png","image/jpeg":"jpg","image/webp":"webp","image/gif":"gif"};

export const uid = () => crypto.randomUUID();
export const isObject = value => value!==null && typeof value==="object" && !Array.isArray(value);
export const list = value => Array.isArray(value) ? value : [];
export const limit = (value,min,max,fallback=min) => typeof value==="number" && Number.isFinite(value) ? Math.min(max,Math.max(min,value)) : fallback;
export const whole = (value,min,max,fallback=min) => Math.round(limit(value,min,max,fallback));
export const str = (value,max=100) => typeof value==="string" ? value.slice(0,max) : "";
export const hex = (value,fallback) => typeof value==="string" && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
export const safeId = (value) => typeof value==="string" && /^[a-zA-Z0-9_-]{1,110}$/.test(value);
const choose = (value,allowed,fallback) => allowed.includes(value)?value:fallback;
const name = (value,fallback,max=100) => str(value,max).trim() || fallback;
const bool = (value,fallback=false) => typeof value==="boolean"?value:fallback;

export function slug(value) {
  const clean = str(value,100).normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  return clean.slice(0,64) || "dm-program";
}
export {windowsName} from "./windows-name.mjs";

export function blankGrid(width=32,height=20,style="ship") {
  return {kind:"grid",width,height,style,tiles:Array(width*height).fill(0)};
}
export function newBoard(title="New scene",map=blankGrid()) {
  return {id:uid(),title,notes:"",readAloud:"",handout:"",hints:["","",""],routes:[],map,effects:[],
    grid:true,encounters:[],monsterTokens:[],layers:[],fog:{enabled:false,strokes:[]},floodZones:{},floodOpacity:{},floodCumulative:true};
}
export function newMission(title="New mission",boards=[newBoard("Entry")]) {
  return {id:uid(),title,brief:"",alert:0,party:{level:3,size:4},boards};
}
export function newEffect(kind) {
  const meta=FX[kind];
  return {id:uid(),kind,name:meta.label,x:48,y:42,width:18,height:16,color:meta.color,seconds:2.8,
    on:!["hatch","valve","walkway"].includes(kind),follow:kind==="water",level:kind==="flood"?2:4,minAlert:0,opacity:.74,softness:.6,
    area:meta.group==="brush",asset:meta.asset??"",strokes:[],
    lighting:{size:1.4,spread:7,softness:.7,mode:"pulse",trigger:"enabled",threshold:0,alertColor:false}};
}
function demoGrid(style) {
  const map=blankGrid(36,24,style);
  function floor(x,y,w,h){for(let row=y;row<y+h;row++)for(let col=x;col<x+w;col++)map.tiles[row*map.width+col]=1;}
  floor(3,9,8,8); floor(14,3,8,8); floor(25,6,8,12); floor(9,12,20,3); floor(17,8,2,6);
  surroundWalls(map);
  for(const [x,y] of [[10,13],[25,13],[18,10]])map.tiles[y*map.width+x]=3;
  for(const [x,y] of [[28,9],[29,9],[30,9],[28,10],[29,10],[30,10]])map.tiles[y*map.width+x]=5;
  return map;
}
export function surroundWalls(map) {
  const {width,height,tiles}=map;
  const walls=[];
  for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
    const i=y*width+x;
    if(tiles[i]===0 && [tiles[i-1],tiles[i+1],tiles[i-width],tiles[i+width]].some(tile=>[1,3,4,5].includes(tile)))walls.push(i);
  }
  for(const i of walls)tiles[i]=2;
  return map;
}

export function defaultLayout() {
  return {sidebar:"right",sidebarWidth:276,toolbar:"top",density:"normal",font:100,corners:9,playerZoom:true,
    show:{sound:true,encounters:true},tools:Object.entries(TOOLS).map(([id,label])=>({id,label,visible:true}))};
}
export function newProject(base="universal",product=TEMPLATES[base].product,setup={}) {
  const system=systemId(setup.system,base),setting=settingId(setup.setting,system);
  const scenes={
    fantasy:["The Broken Seal","Sealed vault","A loose stone shifts in the dark. Beyond the arch, a line of cold blue runes flickers."],
    scifi:["Signal in the Dark","Relay chamber","A relay clicks somewhere in the dark. Emergency lights trace a path across the floor."],
    space:["The Drift Station","Cargo transfer","A landing beacon cuts through the static. The abandoned transfer station answers with a single pulse."],
    modern:["Night Shift","Service tunnel","A steel hatch rattles. Below it, the service lights blink out one by one."],
    custom:["First Expedition","Entry hall","A path opens into three connected chambers. A light flickers at the far end."],
  };
  const [title,scene,readAloud]=scenes[setting];
  const board=newBoard(scene,demoGrid(settings[setting].style));
  board.readAloud=readAloud;
  board.notes="Start in the southwest room. The north chamber holds a control that can silence the alarm. The east room holds the objective. A failed check raises Alert by one.";
  board.hints=["A channel in the floor leads north.","The control has a backup mechanism.","Disable the backup before claiming the objective."];
  board.handout="Field sketch · Entry to the southwest · Service chamber to the north";
  board.effects=[
    {...newEffect("light"),name:"Emergency beacon",x:49,y:27,color:"#ff9a62",lighting:{...newEffect("light").lighting,mode:"blink"}},
    {...newEffect("smoke"),name:"Relay vapor",x:72,y:27,width:20,height:22,minAlert:2},
  ];
  const mission={...newMission(title,[board]),gameSystem:system,gameSetting:setting};
  mission.brief="Reach the east chamber, identify what powers the alarm, and get everyone out before the exit locks.";
  return {format:PROJECT_FORMAT,version:1,id:uid(),base,product,gameSystem:system,gameSetting:setting,includeStarter:false,logo:"",
    palette:setupDefaults(system),layout:defaultLayout(),missions:[mission],assets:[],characters:[],catalogs:{monsters:[],weapons:[]}};
}

function unique(items,label) {
  if(new Set(items.map(x=>x.id)).size!==items.length)throw new Error("Duplicate "+label+" IDs.");
}
export function imageMime(bytes) {
  if(bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71)return "image/png";
  if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return "image/jpeg";
  const header=String.fromCharCode(...bytes.subarray(0,12));
  if(/^GIF8[79]a/.test(header))return "image/gif";
  if(header.startsWith("RIFF")&&header.endsWith("WEBP"))return "image/webp";
  return "";
}
export function decodeBase64(value) {
  if(typeof Uint8Array.fromBase64==="function")return Uint8Array.fromBase64(value);
  const data=atob(value);
  const bytes=new Uint8Array(data.length);
  for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i);
  return bytes;
}
export function encodeBase64(bytes) {
  if(typeof bytes.toBase64==="function")return bytes.toBase64();
  const parts=[];
  for(let i=0;i<bytes.length;i+=16384)parts.push(String.fromCharCode(...bytes.subarray(i,i+16384)));
  return btoa(parts.join(""));
}
export function validateAsset(value) {
  if(!isObject(value)||!safeId(value.id)||!Object.hasOwn(IMAGE_EXTENSIONS,value.mime)||typeof value.data!=="string"
    ||!value.data||value.data.length>MAX_IMAGE_BYTES*4/3+4)throw new Error("An image asset is invalid or too large.");
  let bytes;
  try {bytes=decodeBase64(value.data);} catch {throw new Error("An image asset contains invalid data.");}
  if(bytes.length>MAX_IMAGE_BYTES||imageMime(bytes)!==value.mime)throw new Error("Image format does not match its data.");
  return {id:value.id,name:name(value.name,"Image",140),mime:value.mime,data:value.data,
    width:whole(value.width,1,8192,1024),height:whole(value.height,1,8192,640)};
}

function cleanMap(value) {
  if(value?.kind==="image"&&safeId(value.asset))return {kind:"image",asset:value.asset};
  if(value?.kind==="builtin"&&MAPS.some(item=>item.id===value.id))return {kind:"builtin",id:value.id};
  const width=whole(value?.width,12,52,32),height=whole(value?.height,10,34,20);
  if(!Array.isArray(value?.tiles)||value.tiles.length!==width*height)throw new Error("A grid map has invalid dimensions.");
  return {kind:"grid",width,height,style:choose(value.style,Object.keys(STYLES),"ship"),
    tiles:value.tiles.map(value=>whole(value,0,5,0))};
}

export function cleanMark(stroke) {
  const points=list(stroke?.points).slice(0,1000).filter(point=>Array.isArray(point)&&point.length===2&&point.every(Number.isFinite))
    .map(([x,y])=>[limit(x,0,800),limit(y,0,500)]);
  if(!points.length)return null;
  return {size:limit(stroke.size,1,250,60),points,texture:choose(stroke.texture,["solid","soft","speckled","streaked"],"soft"),
    opacity:limit(stroke.opacity,.1,1,1),softness:limit(stroke.softness,0,1,.6),outline:!!stroke.outline,
    ...(stroke.operation==="paint"||stroke.operation==="erase"?{operation:stroke.operation}:{}),
    ...(typeof stroke.eraseId==="string"?{eraseId:str(stroke.eraseId,100)}:{})};
}

export function cleanEffect(effect) {
  if(!Object.hasOwn(FX,effect?.kind))throw new Error("An effect type is unsupported.");
  const d=newEffect(effect.kind), l=effect.lighting??{};
  const width=limit(effect.width,1,100,d.width),height=limit(effect.height,1,100,d.height);
  return {...d,id:safeId(effect.id)?effect.id:d.id,name:name(effect.name,d.name,100),
    width,height,x:limit(effect.x,0,effect.kind==="light"?100:100-width,Math.min(d.x,100-width)),
    y:limit(effect.y,0,effect.kind==="light"?100:100-height,Math.min(d.y,100-height)),
    color:hex(effect.color,d.color),seconds:limit(effect.seconds,.15,60,d.seconds),on:bool(effect.on,d.on),
    follow:bool(effect.follow,d.follow),level:whole(effect.level,effect.kind==="flood"?1:0,4,d.level),
    minAlert:whole(effect.minAlert,0,4,d.minAlert),opacity:limit(effect.opacity,.1,1,d.opacity),softness:limit(effect.softness,0,1,d.softness),
    area:bool(effect.area,false),asset:safeId(effect.asset)?effect.asset:(effect.asset===""?"":d.asset),
    strokes:list(effect.strokes).slice(0,1000).map(cleanMark).filter(Boolean),
    lighting:{size:limit(l.size,.4,15,1.4),spread:limit(l.spread,0,50,7),softness:limit(l.softness,.05,1,.7),
      mode:choose(l.mode,["steady","pulse","blink"],"pulse"),trigger:choose(l.trigger,["enabled","alert","water"],"enabled"),
      threshold:whole(l.threshold,0,4,0),alertColor:bool(l.alertColor)},
  };
}

export function cleanTokens(value) {
  return list(value).filter(item=>item&&typeof item==="object").map(normalizeToken).filter(Boolean);
}

function cleanEncounters(value) {
  return list(value).slice(0,30).map(item=>({
    id:safeId(item?.id)?item.id:uid(),title:name(item?.title,"Encounter"),notes:str(item?.notes,5000),
    theme:str(item?.theme,60)||"Any",difficulty:choose(item?.difficulty,["Low","Moderate","High"],"Moderate"),
    mode:choose(item?.mode,["auto","scale","manual"],"auto"),scene:"",
    roster:list(item?.roster).slice(0,20).filter(row=>typeof row?.id==="string"&&row.id.trim()).map(row=>({id:str(row.id,100),count:whole(row.count,1,30,1)})),
  }));
}

function cleanBoard(value) {
  if(!isObject(value)||!safeId(value.id))throw new Error("A scene has an invalid ID.");
  if(list(value.effects).length>60)throw new Error("A scene can hold up to 60 placed effects.");
  const effects=list(value.effects).map(cleanEffect);
  unique(effects,"effect");
  const floodZones={},floodOpacity={};
  for(let i=1;i<=4;i++){
    floodZones[i]=list(value.floodZones?.[i]).slice(0,1000).map(mark=>
      Array.isArray(mark)?cleanMark({points:mark})?.points:cleanMark(mark)).filter(Boolean);
    if(Number.isFinite(value.floodOpacity?.[i]))floodOpacity[i]=limit(value.floodOpacity[i],0,1,.7);
  }
  return {id:value.id,title:name(value.title,"Untitled scene"),map:cleanMap(value.map),
    notes:str(value.notes,16000),readAloud:str(value.readAloud,16000),handout:str(value.handout,16000),
    hints:[0,1,2].map(i=>str(value.hints?.[i],1000)),routes:list(value.routes).slice(0,40).map(route=>({
      to:str(route?.to,110),label:str(route?.label,80),maxAlert:whole(route?.maxAlert,0,4,4),
      match:choose(route?.match,["all","any"],"all"),permissions:list(route?.permissions).filter(p=>typeof p==="string").slice(0,3),
    })),
    grid:bool(value.grid,true),effects,layers:normalizeLayers(value.layers),monsterTokens:cleanTokens(value.monsterTokens),encounters:cleanEncounters(value.encounters),floodZones,floodOpacity,
    ...(Number.isFinite(value.partyStart?.x)&&Number.isFinite(value.partyStart?.y)?
      {partyStart:{x:limit(value.partyStart.x,0,100),y:limit(value.partyStart.y,0,100)}}:{}),
    floodCumulative:bool(value.floodCumulative,true),
    fog:{enabled:bool(value.fog?.enabled),strokes:list(value.fog?.strokes).slice(0,1000).map(cleanMark).filter(Boolean)},
  };
}

export function normalizeProject(value) {
  if(!isObject(value)||value.format!==PROJECT_FORMAT||value.version!==1||!Object.hasOwn(TEMPLATES,value.base)||!safeId(value.id))
    throw new Error("Choose a DM Program Studio project version 1.");
  const base=value.base, t=TEMPLATES[base], l=value.layout??{};
  const assets=list(value.assets).map(validateAsset);
  if(assets.length>100||assets.reduce((total,a)=>total+a.data.length*.75,0)>MAX_ASSET_BYTES)throw new Error("Keep project images under 240 MB total and 100 files.");
  unique(assets,"image");
  const assetIds=new Set(assets.map(a=>a.id));
  const ids=new Set([...assetIds,...BRUSH_ASSETS.map(a=>a[0])]);
  if(list(value.missions).length<1||value.missions.length>12)throw new Error("A project needs 1 to 12 missions.");
  const missions=value.missions.map(mission=>{
    if(!safeId(mission?.id)||list(mission.boards).length<1||mission.boards.length>20)throw new Error("Each mission needs 1 to 20 scenes.");
    const boards=mission.boards.map(cleanBoard);
    unique(boards,"scene");
    const boardIds=new Set(boards.map(b=>b.id));
    for(const board of boards) {
      if(board.map.kind==="image"&&!assetIds.has(board.map.asset))throw new Error("Missing map image for "+board.title+".");
      if(board.effects.some(effect=>effect.asset&&!ids.has(effect.asset)))throw new Error("Missing effect image in "+board.title+".");
      if(board.monsterTokens.some(token=>token.asset&&!assetIds.has(token.asset)))throw new Error("Missing creature artwork in "+board.title+".");
      board.routes=board.routes.filter(route=>route.to!==board.id&&boardIds.has(route.to)).map(route=>({...route,
        permissions:route.permissions.map(p=>{
          const all=[...PERMISSIONS.andromeda,...PERMISSIONS.starwars];
          return PERMISSIONS[base][all.indexOf(p)%3];
        }).filter(Boolean),
      }));
    }
    return {id:mission.id,gameSystem:systemId(mission.gameSystem??value.gameSystem,base),gameSetting:settingId(mission.gameSetting??value.gameSetting,systemId(mission.gameSystem??value.gameSystem,base)),tableTheme:mission.tableTheme?normalizeTheme(mission.tableTheme,systemId(mission.gameSystem??value.gameSystem,base)):null,title:name(mission.title,"Untitled mission"),brief:str(mission.brief,16000),alert:whole(mission.alert,0,4,0),
      party:{level:whole(mission.party?.level,1,20,3),size:whole(mission.party?.size,1,8,4)},boards};
  });
  unique(missions,"mission");
  const seen=new Set();
  const tools=[...list(l.tools),...defaultLayout().tools].filter(item=>{
    if(!Object.hasOwn(TOOLS,item?.id)||seen.has(item.id))return false;
    seen.add(item.id); return true;
  }).map(item=>({id:item.id,label:name(item.label,TOOLS[item.id],35),visible:bool(item.visible,true)}));
  return {format:PROJECT_FORMAT,version:1,id:value.id,base,gameSystem:systemId(value.gameSystem,base),gameSetting:settingId(value.gameSetting,systemId(value.gameSystem,base)),
    tableTheme:value.tableTheme?normalizeTheme({...value.tableTheme,...value.palette},systemId(value.gameSystem,base)):null,product:name(value.product,t.product,70),includeStarter:false,
    logo:assetIds.has(value.logo)?value.logo:"",
    palette:Object.fromEntries(Object.entries(t.palette).map(([key,color])=>[key,hex(value.palette?.[key],color)])),
    layout:{sidebar:choose(l.sidebar,["left","right","below"],"right"),sidebarWidth:whole(l.sidebarWidth,210,400,276),
      toolbar:choose(l.toolbar,["top","bottom"],"top"),density:choose(l.density,["normal","compact"],"normal"),
      font:whole(l.font,85,120,100),corners:whole(l.corners,0,22,9),playerZoom:bool(l.playerZoom,true),
      show:{sound:bool(l.show?.sound,true),encounters:bool(l.show?.encounters,true)},tools},
    missions,assets,characters:(Array.isArray(value.characters)?value.characters:[]).filter(isObject).map(normalizeCharacter),
    catalogs:cleanCatalog(value.catalogs,systemId(value.gameSystem,base))};
}
