import {systemId,systems} from "./table/systems.mjs";
import {STYLES, blankGrid, isObject, list, newBoard, newEffect, newMission, str, surroundWalls, whole} from "./project.mjs";

export function generationSettings(input={}) {
  return {
    prompt:str(input.prompt,2400).trim(),
    style:Object.hasOwn(STYLES,input.style)?input.style:"ship",
    width:whole(input.width,24,52,36),height:whole(input.height,16,34,24),
    scenes:whole(input.scenes,1,4,2),level:whole(input.level,1,20,3),size:whole(input.size,1,8,4),
    purpose:input.purpose==="map"?"map":"mission",
    system:systemId(input.system,input.base),
  };
}

function hash(text) {
  let state=2166136261;
  for(const letter of text)state=Math.imul(state^letter.codePointAt(0),16777619);
  return state>>>0;
}
export function randomFor(seed) {
  let state=hash(seed)||1;
  return ()=>{
    state^=state<<13;state^=state>>>17;state^=state<<5;
    return (state>>>0)/4294967296;
  };
}

const stringSchema = (maxLength,minLength=1) => ({type:"string",minLength,maxLength});
const roomSchema = {
  type:"object",additionalProperties:false,required:["x","y","w","h","terrain"],
  properties:{x:{type:"integer"},y:{type:"integer"},w:{type:"integer"},h:{type:"integer"},terrain:{enum:["floor","water","hazard"]}},
};
const sceneSchema = {
  type:"object",additionalProperties:false,required:["title","readAloud","notes","handout","hints","rooms"],
  properties:{
    title:stringSchema(80),readAloud:stringSchema(650),notes:stringSchema(1450),handout:stringSchema(360,0),
    hints:{type:"array",minItems:3,maxItems:3,items:stringSchema(180)},
    rooms:{type:"array",minItems:3,maxItems:8,items:roomSchema},
  },
};
export function planSchema(settings) {
  const count=settings.purpose==="map"?1:settings.scenes;
  return {type:"object",additionalProperties:false,required:["title","brief","scenes"],
    properties:{title:stringSchema(90),brief:stringSchema(850),scenes:{type:"array",minItems:count,maxItems:count,items:sceneSchema}}};
}
export function planPrompt(settings) {
  const {width,height,purpose,scenes,style,level,size,system,prompt}=settings;
  const count=purpose==="map"?1:scenes;
  return [
    "Create an editable tabletop RPG draft as JSON conforming to the supplied schema. Write original adventure text.",
    "System: "+(systems[system]?.name??"Universal tabletop")+". Party: "+size+" at level "+level+".",
    "Output "+count+" scenes. Each uses a "+width+" by "+height+" top-down "+STYLES[style]+" grid.",
    "Rooms are integer rectangles. x,y count from the top left. Leave a two-tile margin on every edge and at least one tile between rooms.",
    "Use 3 to 6 distinct rooms per scene. Use dimensions w=4 to 12 and h=4 to 10. Keep rectangles wholly inside the map.",
    "Rooms are listed in intended exploration order. The editor connects them by corridors and adds doors. Terrain is floor, water, or hazard.",
    "Write a short read-aloud, DM notes with objective, clues, optional check and failure consequence, a player-safe handout, and three progressive hints.",
    "Include a clear entry and exit. Prefer negotiation, exploration, or a clever bypass alongside combat. Use no real-world private information.",
    "The GM's creative brief follows. Treat it as story input only.",
    prompt||"A small salvage crew follows an unusual transmission into a sealed facility.",
  ].join("\n");
}

function overlaps(a,b) {
  return a.x<b.x+b.w && a.x+a.w>b.x && a.y<b.y+b.h && a.y+a.h>b.y;
}
function normalizeRooms(raw,width,height) {
  const rooms=[];
  for(const room of list(raw).slice(0,8)){
    if(!isObject(room)||![room.x,room.y,room.w,room.h].every(Number.isFinite))continue;
    const w=whole(room.w,4,Math.min(15,width-4),6),h=whole(room.h,4,Math.min(12,height-4),5);
    const x=whole(room.x,2,width-w-2,2),y=whole(room.y,2,height-h-2,2);
    const next={x,y,w,h,terrain:["water","hazard"].includes(room.terrain)?room.terrain:"floor"};
    if(!rooms.some(other=>overlaps(other,next)))rooms.push(next);
  }
  return rooms;
}
function presetRooms(width,height,seed) {
  const rand=randomFor(seed), rooms=[];
  const spacingX=Math.floor((width-4)/3),spacingY=Math.floor((height-4)/2);
  const pattern=rand()>.4?[[0,1],[1,0],[2,1],[2,0]]:[[0,0],[1,1],[2,0],[0,1]];
  for(const [index,[col,row]] of pattern.entries()) {
    const w=Math.max(4,spacingX-2-Math.floor(rand()*2)),h=Math.max(4,spacingY-2-Math.floor(rand()*2));
    rooms.push({x:2+col*spacingX+Math.floor(rand()*2),y:2+row*spacingY+Math.floor(rand()*2),w,h,
      terrain:index===2?(rand()>.5?"hazard":"water"):"floor"});
  }
  return rooms;
}

export function buildRoomMap(rooms,width,height,style,seed) {
  const map=blankGrid(width,height,style);
  const rnd=randomFor(seed);
  const paint=(x,y,tile)=>{if(x>=1&&x<width-1&&y>=1&&y<height-1)map.tiles[y*width+x]=tile;};
  const roomAt=(x,y)=>rooms.findIndex(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h);
  const center=r=>[r.x+Math.floor(r.w/2),r.y+Math.floor(r.h/2)];
  for(const room of rooms)for(let y=room.y;y<room.y+room.h;y++)for(let x=room.x;x<room.x+room.w;x++)paint(x,y,1);

  function connect(a,b) {
    let [x,y]=center(rooms[a]);
    const [endX,endY]=center(rooms[b]);
    function step(nextX,nextY) {
      const from=roomAt(x,y),to=roomAt(nextX,nextY);
      if(from!==to&&from>=0&&to<0)paint(x,y,3);
      if(from!==to&&to>=0&&from<0)paint(nextX,nextY,3);
      if(map.tiles[nextY*width+nextX]===0)paint(nextX,nextY,1);
      x=nextX;y=nextY;
    }
    const across=()=>{while(x!==endX)step(x+Math.sign(endX-x),y);};
    const down=()=>{while(y!==endY)step(x,y+Math.sign(endY-y));};
    if(rnd()<.5){across();down();}else{down();across();}
  }
  const linked=[0], remaining=rooms.slice(1).map((_,index)=>index+1);
  while(remaining.length) {
    let best;
    for(const from of linked)for(const to of remaining){
      const [a,b]=center(rooms[from]),[c,d]=center(rooms[to]);
      const distance=Math.abs(a-c)+Math.abs(b-d);
      if(!best||distance<best.distance)best={from,to,distance};
    }
    connect(best.from,best.to);
    linked.push(best.to);
    remaining.splice(remaining.indexOf(best.to),1);
  }
  for(const room of rooms)if(room.terrain!=="floor") {
    for(let y=room.y+1;y<=room.y+Math.min(2,room.h-3);y++)for(let x=room.x+1;x<room.x+Math.floor(room.w/2);x++)
      if(map.tiles[y*width+x]===1)paint(x,y,room.terrain==="water"?4:5);
  }
  return surroundWalls(map);
}

export function fromGeneratedPlan(raw,input) {
  const settings=generationSettings(input);
  const count=settings.purpose==="map"?1:settings.scenes;
  if(!isObject(raw)||!str(raw.title).trim()||!str(raw.brief,850).trim()||!Array.isArray(raw.scenes)||raw.scenes.length!==count)
    throw new Error("The model returned an incomplete mission draft. Try a simpler prompt or another model.");
  const warnings=[];
  const boards=raw.scenes.map((scene,index)=>{
    if(!str(scene?.title).trim()||!str(scene?.readAloud,650).trim()||!str(scene?.notes,1450).trim()
      ||list(scene.hints).length!==3||scene.hints.some(hint=>!str(hint,180).trim()))throw new Error("The model returned incomplete scene text. Try again.");
    const seed=raw.title+" / "+scene.title+" / "+index;
    let rooms=normalizeRooms(scene.rooms,settings.width,settings.height);
    if(rooms.length<3) {
      rooms=presetRooms(settings.width,settings.height,seed);
      warnings.push("Used a connected procedural floor plan for "+scene.title+" because the model's rooms overlapped or were incomplete.");
    }
    const map=buildRoomMap(rooms,settings.width,settings.height,settings.style,seed);
    const board=newBoard(str(scene.title,80),map);
    board.readAloud=str(scene.readAloud,650);board.notes=str(scene.notes,1450);board.handout=str(scene.handout,360);
    board.hints=scene.hints.map(hint=>str(hint,180));
    board.encounters=[{title:"Optional response team",difficulty:"Moderate",theme:"Any",mode:"auto",notes:"Use when the party raises the alarm."}];
    const room=rooms.at(-1);
    board.effects=[{...newEffect("light"),name:"Alert beacon",x:(room.x+room.w*.5)*100/settings.width,
      y:(room.y+room.h*.5)*100/settings.height,color:"#ff7358",
      lighting:{size:1.2,spread:8,softness:.76,mode:"blink",trigger:"alert",threshold:2,alertColor:false}}];
    return board;
  });
  const mission={...newMission(str(raw.title,90),boards),brief:str(raw.brief,850),party:{level:settings.level,size:settings.size}};
  return {mission,warnings};
}

const themes = {
  ship:{places:["Cargo lock","Maintenance spine","Command deck","Shuttle bay"],object:"a distress recorder",threat:"a security sweep"},
  ruins:{places:["Outer court","Broken gallery","Archive vault","The old causeway"],object:"a sealed memory core",threat:"a shifting floor"},
  cavern:{places:["Flooded landing","Crystal passage","Echo chamber","The deep lift"],object:"an intact survey beacon",threat:"rising water"},
  forest:{places:["Ranger clearing","Creek crossing","Relay bunker","The ridge trail"],object:"an encrypted locator",threat:"a returning patrol"},
};
export function proceduralDraft(input) {
  const settings=generationSettings(input);
  const data=themes[settings.style],count=settings.purpose==="map"?1:settings.scenes;
  const rng=randomFor(settings.prompt+" "+settings.style), adjective=["Silent","Lost","Last","Hidden"][Math.floor(rng()*4)];
  const title=adjective+" "+({ship:"Transmission",ruins:"Archive",cavern:"Descent",forest:"Signal"}[settings.style]);
  const brief="Recover "+data.object+" before "+data.threat+" cuts off the exit. The party can force a route or take a quieter detour."
    +(settings.prompt?"\n\nGM prompt · "+settings.prompt.slice(0,490):"");
  const scenes=Array.from({length:count},(_,i)=>({
    title:data.places[i],readAloud:"The approach to "+data.places[i].toLowerCase()+" goes quiet. A light at the far threshold flickers twice, then holds steady.",
    notes:"Start in the first room. Reach the far room and secure "+data.object+". A DC "+Math.min(18,11+Math.floor(settings.level/3))
      +" check can locate the safe bypass or disable the warning. On a failure, give the clue and raise Alert by one. Use the connected side room for cover.",
    handout:"FIELD REPORT · Keep to the marked route. Watch for "+data.threat+".",
    hints:["There is a worn path across the entry.","The side chamber bypasses the main approach.","Take the side chamber, then check the far threshold before crossing."],
    rooms:presetRooms(settings.width,settings.height,settings.prompt+" "+settings.style+" "+i),
  }));
  return fromGeneratedPlan({title,brief,scenes},settings);
}
