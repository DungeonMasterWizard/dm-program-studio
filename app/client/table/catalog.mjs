import {promptAppearance} from "./model.mjs";

const landscape=[
  ["forest-soil","Forest soil","Fantasy","#627050"],["dunes","Desert sand","Modern","#bd9b69"],
  ["basalt","Fractured basalt","Fantasy","#625956"],["ship-deck","Ship deck","Sci-fi","#647b89"],
  ["cobble","Old cobblestone","Fantasy","#898477"],["oak-planks","Oak planks","Fantasy","#95754f"],
  ["sandstone","Sandstone","Fantasy","#be9e77"],["meadow","Meadow grass","Fantasy","#57714a"],
  ["asphalt","Asphalt","Modern","#56595a"],["concrete","Concrete","Modern","#848884"],
  ["cave-mud","Cave mud","Fantasy","#6b594f"],["snow","Snow and ice","Fantasy","#b6cad8"],
  ["lava","Volcanic rock","Fantasy","#814b3e"],["rust-metal","Rusted deck","Sci-fi","#895f4a"],
  ["shallows","Shallow water","Fantasy","#4e8291"],["slate","Slate","Fantasy","#52645d"],
];
const terrainStyles=[
  ["natural","Natural",0,1],["pale","Pale",0,1.19],["dark","Dark",0,.71],["dry","Dry",12,1.07],["wet","Wet",-12,.85],
  ["cold","Cold",35,.88],["warm","Warm",-15,1.1],["dusty","Dusty",10,1.12],["luminous","Luminous",52,1.19],
  ["ancient","Ancient",-20,.79],["weathered","Weathered",18,.91],["mossy","Mossy",50,.88],["storm","Storm",-32,.76],
  ["ashen","Ashen",5,.83],["deep","Deep",23,.73],["soft","Soft",0,1.06],
];
export const terrainPresets=landscape.flatMap(([kind,label,group,color],index)=>
  terrainStyles.map(([key,style,hue,tone])=>({id:kind+"-"+key,name:label+" · "+style,group,color,index,hue,tone})));

const walls=[
  ["Ashlar","Manmade",4],["Brickwork","Manmade",4],["Limestone block","Manmade",6],["Timber frame","Manmade",5],
  ["Fortress masonry","Manmade",4],["Concrete barrier","Manmade",9],["Field barricade","Manmade",8],["Plaster","Manmade",9],
  ["Bulkhead","Sci-fi",3],["Armored bulkhead","Sci-fi",3],["Circuit panel","Sci-fi",3],["Station partition","Sci-fi",13],
  ["Cargo ribs","Sci-fi",13],["Energy shield","Sci-fi",14],["Machine housing","Sci-fi",3],["Blast barrier","Sci-fi",9],
  ["Basalt ridge","Rock",2],["Slate shelf","Rock",15],["Sandstone ridge","Rock",6],["Ice cliff","Rock",11],
  ["Cavern edge","Cave",10],["Moss ledge","Cave",0],["Volcanic wall","Cave",12],["Flooded stone","Cave",15],
];
const wallFinishes=[
  ["Natural",0,1],["Pale",0,1.24],["Dark",0,.7],["Weathered",21,.93],["Red",335,1.0],["Blue",168,1.0],
  ["Green",76,.91],["Aged",12,.78],["Bronze",40,.9],["White",3,1.44],["Black",12,.47],["High contrast",320,1.13],
];
export const wallPresets=walls.flatMap(([name,group,index],i)=>wallFinishes.map(([label,hue,tone],j)=>({
  id:"wall-"+i+"-"+j,name:name+" · "+label,group,index,hue,tone,color:landscape[index][3],profile:i%4,
})));

const props=[
  ["Oak tree","Fantasy","Nature"],["Pine tree","Fantasy","Nature"],["Moss rock","Fantasy","Nature"],["Log pile","Fantasy","Nature"],
  ["Thatched cottage","Fantasy","Buildings"],["Stone castle","Fantasy","Buildings"],["Concrete bunker","Modern","Buildings"],["Stone well","Fantasy","Buildings"],
  ["Utility truck","Modern","Vehicles"],["Light spacecraft","Sci-fi","Vehicles"],["Scout rover","Sci-fi","Vehicles"],["Covered wagon","Fantasy","Vehicles"],
  ["Supply crate","Fantasy","Objects"],["Cargo case","Sci-fi","Objects"],["Sarcophagus","Fantasy","Objects"],["Reactor","Sci-fi","Objects"],
  ["Ancient fortress","Fantasy","Buildings",5],["Frontier house","Modern","Buildings",4],["Tower bunker","Sci-fi","Buildings",6],
  ["Patrol vehicle","Modern","Vehicles",8],["Landing craft","Sci-fi","Vehicles",9],["Fuel canister","Modern","Objects",15],
  ["Stone altar","Fantasy","Objects",14],["Metal crates","Modern","Objects",13],
];
const propStyles=[
  ["Standard",0,1,1],["Sunlit",9,1.14,1],["Shadow",0,.73,1],["Mossy",54,.86,1],["Red",324,1.04,1],["Blue",156,.97,1],
  ["Desert",-18,1.17,1],["Arctic",30,1.3,1],["Worn",14,.91,.93],["Small",0,1,.8],["Large",0,1,1.18],["Night",60,.69,1],
];
export const objectPresets=props.flatMap(([name,group,category,atlasIndex],i)=>propStyles.map(([label,hue,tone,scale],j)=>({
  id:"prop-"+i+"-"+j,name:name+" · "+label,group,category,index:atlasIndex??i,hue,tone,scale,
})));

export const animationFamilies=[
  ["portal","Portal","Sci-fi","#5acaff","gate rift wormhole portal"],
  ["flame","Fire","Fantasy","#ff7538","flame fire inferno torch"],
  ["smoke","Smoke","Fantasy","#9cabb6","smoke steam fog mist cloud"],
  ["embers","Embers","Fantasy","#ffaf58","embers ash cinders"],
  ["spark","Sparks","Sci-fi","#ffc577","spark sparks fuse"],
  ["arc","Lightning arc","Sci-fi","#63cfff","arc lightning electric electricity"],
  ["ripple","Water ripple","Fantasy","#62c5de","ripple pond water"],
  ["shock","Shockwave","Sci-fi","#c3dcff","shockwave explosion blast"],
  ["rune","Runes","Fantasy","#bc80ff","runes rune glyph sigil"],
  ["magic","Magic aura","Fantasy","#ce8dff","magic spell aura healing"],
  ["snow","Snow","Fantasy","#e3efff","snow blizzard flakes ice"],
  ["rain","Rain","Fantasy","#84bdd7","rain drizzle downpour"],
  ["scan","Scan sweep","Sci-fi","#7bffb6","scan scanner sensor"],
  ["laser","Laser beams","Sci-fi","#ff435d","beam laser lasers"],
  ["hologram","Hologram","Sci-fi","#50eaff","hologram holographic"],
  ["gas","Gas cloud","Sci-fi","#9af15b","gas poison toxic"],
  ["beacon","Signal beacon","Sci-fi","#ff6e58","beacon light warning"],
  ["dust","Dust","Fantasy","#cdb59b","dust sand dirt debris"],
  ["stars","Star field","Sci-fi","#b9e5ff","stars starfield space"],
  ["swirl","Vortex","Fantasy","#aa98ff","swirl cyclone vortex tornado"],
  ["shield","Shield pulse","Sci-fi","#62e5ff","shield barrier forcefield"],
  ["petals","Floating petals","Fantasy","#ffa2bd","petal petals blossom"],
];
const motionStyles=[
  ["Gentle",.42,.45,12],["Slow",.6,.62,20],["Ambient",.77,.5,28],["Standard",1,.78,28],
  ["Bright",.97,1,36],["Rapid",1.55,.86,32],["Fierce",1.8,.97,50],["Faint",.65,.34,22],
  ["Dense",1.12,.88,64],["Sparse",.82,.7,11],["Surging",1.24,.9,40],["Strobing",1.4,.9,32],
];
export const animationPresets=animationFamilies.flatMap(([family,name,group,color])=>motionStyles.map(([label,speed,opacity,count],index)=>({
  id:family+"-"+index,name:name+" · "+label,family,group,color,speed,opacity,count,variant:index,
})));
const indexes=[terrainPresets,wallPresets,objectPresets,animationPresets].map(items=>new Map(items.map(item=>[item.id,item])));
export const presetsFor={terrain:terrainPresets,wall:wallPresets,objects:objectPresets,animation:animationPresets};
export const lookupPreset=(kind,id)=>indexes[["terrain","wall","objects","animation"].indexOf(kind)]?.get(id);

export function animationFromPrompt(prompt,selected={}) {
  const words=String(prompt??"").toLowerCase().match(/[a-z]+/g)??[];
  const candidate=animationFamilies.find(item=>item[4].split(" ").some(word=>words.includes(word)));
  const previous=lookupPreset("animation",selected.preset);
  if(!candidate&&!previous)return null;
  const label=motionStyles.findIndex(([name])=>words.includes(name.toLowerCase()));
  const preset=lookupPreset("animation",(candidate?.[0]??previous.family)+"-"+(label>=0?label:previous?.variant??3));
  const changes=promptAppearance(prompt,selected);
  return {preset:preset.id,name:preset.name,color:changes.color??preset.color,speed:changes.speed??preset.speed,
    opacity:changes.opacity??preset.opacity,...changes,loop:!words.includes("once")};
}
