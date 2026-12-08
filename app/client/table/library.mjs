import {array,id,newId,tableEnemyLibrary,text} from "./model.mjs";
import {installSystemWeapons,rollDice} from "./weapons.mjs";
import {systemCreatures,systems,systemWeapons} from "./systems.mjs";

const requests=new Map();
function json(name) {
  if(!requests.has(name))requests.set(name,fetch("/table/data/"+name+".json").then(response=>{
    if(!response.ok)throw new Error("Could not load the bundled "+name+" catalog.");
    return response.json();
  }).catch(error=>{requests.delete(name);throw error;}));
  return requests.get(name);
}
export async function installWeapons(custom=[]) {
  installSystemWeapons([...systemWeapons,...custom]);
}
export function cleanMonster(row) {
  const strikes=array(row.attacks).slice(0,16);
  const actions=strikes.length?strikes:[{}];
  const attacks=actions.map((attack,index)=>{
    const damage=text(attack.damage??(index===0?row.dice:""),70).replace(/\s/g,"");
    return {name:text(attack.name,120)||"Attack",bonus:Math.max(-20,Math.min(30,Number(attack.bonus??row.bonus)||0)),
      damage:rollDice(damage,()=>0)?damage:"1d6",damageType:text(attack.damageType??row.type,45)||"Physical",
      range:text(attack.range??row.range,80),ranged:!!attack.ranged};
  });
  const bonus=attacks[0].bonus;
  const ac=Math.max(0,Math.min(99,Number(row.ac)||0));
  const hp=Math.max(1,Math.min(9999,Number(row.hp)||12));
  return {id:row.id,system:row.system,name:text(row.name,100)||"Custom creature",type:text(row.monsterType??(strikes.length?row.type:""),70)||"Humanoid",cr:text(row.cr,14)||"1",xp:0,hp,ac,
    ...(row.system==="warhammer40k"?{defence:Math.max(1,ac),resilience:4,dicePool:Math.max(1,bonus)}:{}),
    initiative:"+0",strikes:1,attacks,...(row.notes?{notes:text(row.notes,16000)}:{}),
  };
}
export function cleanWeapon(row) {
  const dice=text(row.dice,70).replace(/\s/g,"");
  const expression=rollDice(dice,()=>0)?dice:"";
  return {id:row.id,system:row.system,name:text(row.name,100)||"Custom weapon",group:"Custom equipment",dice:expression,
    type:text(row.type,35),range:text(row.range,80),throwable:!!row.throwable,ability:["str","dex","finesse"].includes(row.ability)?row.ability:"finesse",
    utility:!expression,properties:text(row.properties,160)};
}
export async function creatureCatalog(system,custom=[]) {
  const native=["dnd5e","custom"].includes(system)?await json("dnd-monsters"):[];
  const homebrew=systemCreatures.filter(row=>row.system===system);
  return tableEnemyLibrary([...homebrew,...native,...array(custom).filter(row=>!row.system||row.system===system)]);
}

export function cleanCatalog(value,system="custom") {
  const clean=(rows,normalize)=>[...new Map(array(rows).slice(0,1200).filter(item=>item&&typeof item.name==="string"&&item.name.trim())
    .map(item=>{
      const row=normalize({...item,id:id(item.id)||newId(),system:Object.hasOwn(systems,item.system)?item.system:system});
      return [row.id,row];
    })).values()];
  return {monsters:clean(value?.monsters,cleanMonster),weapons:clean(value?.weapons,cleanWeapon)};
}
export function mergeCatalogs(previous,next){
  const merge=key=>[...new Map([...array(previous?.[key]),...array(next?.[key])].map(item=>[item.id,item])).values()];
  return {monsters:merge("monsters"),weapons:merge("weapons")};
}
export async function readCatalogFile(file,system){
  if(!file||file.size>3*1024*1024)throw new Error("Choose a catalog JSON under 3 MB.");
  let raw;
  try{raw=JSON.parse(await file.text());}catch{throw new Error("Choose a valid catalog JSON file.");}
  if(raw?.format!=="dm-studio-catalog"||raw.version!==1)throw new Error("Choose a DM Studio catalog version 1.");
  const data=cleanCatalog(raw,system);
  if(!data.monsters.length&&!data.weapons.length)throw new Error("Add monsters or weapons to the catalog first.");
  return data;
}
