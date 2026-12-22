import {normalizeAppearance} from './appearance-data.mjs';
import {abilityKeys,abilityModifier,findWeapon,proficiency,randomDie,weaponId} from "./weapons.mjs";

export const genres=["Fantasy","Sci-fi","Modern","Space opera"];
export const classGroups={
  Fantasy:["Barbarian","Bard","Cleric","Druid","Fighter","Monk","Paladin","Ranger","Rogue","Sorcerer","Warlock","Wizard"],
  "Sci-fi":["Field medic","Marine","Engineer","Pilot","Scientist","Scout","Technician"],
  Modern:["Operator","Detective","Medic","Scout","Engineer","Negotiator"],
  "Space opera":["Guardian","Consular","Sentinel","Fighter","Scout","Operative","Engineer","Monk","Scholar","Berserker"],
};
export const speciesGroups={
  Fantasy:["Human","Elf","Dwarf","Halfling","Dragonborn","Gnome","Orc","Tiefling","Reptilian"],
  "Sci-fi":["Human","Reptilian","Android","Cyborg","Insectoid","Aquatic"],
  Modern:["Human","Android"],
  "Space opera":["Human","Android","Reptilian","Cyborg","Aquatic","Horned humanoid","Furred humanoid","Droid"],
};
export const builds=["Slender","Average","Athletic","Broad","Stocky"];
export const sexes=["Female","Male","Nonbinary","Unspecified"];
export const clothingPresets=["Travel clothes","Cloak","Robes","Leather coat","Flight suit","Field uniform","Expedition suit","Formal tunic"];
export const armorPresets={
  "Dawnwatch plate":{ac:18,dex:0},"Sentinel powered armor":{ac:18,dex:0},
  None:{ac:10,dex:10}, Leather:{ac:11,dex:10},"Studded leather":{ac:12,dex:10},Hide:{ac:12,dex:2},
  "Chain shirt":{ac:13,dex:2},Scale:{ac:14,dex:2},"Half plate":{ac:15,dex:2},"Chain mail":{ac:16,dex:0},
  Plate:{ac:18,dex:0},"Light tactical vest":{ac:13,dex:2},"Combat plating":{ac:16,dex:1},"Powered armor":{ac:18,dex:0},
  "Recon powered armor":{ac:17,dex:1},"Assault powered armor":{ac:19,dex:0},"EVA powered armor":{ac:18,dex:0},
  "Fiber armor":{ac:12,dex:10},"Composite armor":{ac:15,dex:2},"Battle armor":{ac:17,dex:0},
};
export const miniatureBaseOptions=["Auto","Brushed steel","Cobblestone","Moss and stone","Black display"];
export const enchantTargets=["character","armor","weapon"];
export const enchantStats=["ac","hp","attack","damage","speed",...abilityKeys];
export const skills={
  Athletics:"str",Acrobatics:"dex","Sleight of Hand":"dex",Stealth:"dex",Arcana:"int",History:"int",Investigation:"int",
  Nature:"int",Religion:"int","Animal Handling":"wis",Insight:"wis",Medicine:"wis",Perception:"wis",Survival:"wis",
  Deception:"cha",Intimidation:"cha",Performance:"cha",Persuasion:"cha",
};
export const skinPresets=["#ecd0ae","#b98464","#7b503e","#472e2b","#748c61","#4d86a9","#926a9d","#b7b8b8"];
export const characterDefaults={
  genre:"Fantasy",className:"Fighter",species:"Human",sex:"Unspecified",build:"Average",skin:"#b98464",
  clothing:"Travel clothes",clothingColor:"#457273",armor:"None",armorColor:"#778b96",hair:"#493527",level:1,
  hp:10,ac:null,speed:30,initiative:null,xp:0,role:"player",weapons:["dnd5esrd-longsword",""],throwable:"",
  abilities:Object.fromEntries(abilityKeys.map(key=>[key,10])),skillProficiency:[],saveProficiency:[],enchantments:[],
  miniatureBase:"Auto",previewSlot:"primary",background:"",alignment:"",playerName:"",inventory:"",features:"",spells:"",personality:"",ideals:"",bonds:"",flaws:"",
  proficiencies:"",languages:"",notes:"",hitDice:"1d10",temporaryHP:0,
};

const cleanText=(value,length=120)=>typeof value==="string"?value.slice(0,length):"";
const finite=(value,min,max,fallback)=>typeof value==="number"&&Number.isFinite(value)?Math.max(min,Math.min(max,Math.trunc(value))):fallback;
const color=(value,fallback)=>/^#[0-9a-f]{6}$/i.test(value??"")?value:fallback;
const array=value=>Array.isArray(value)?value:[];
export const validId=value=>typeof value==="string"&&/^[a-zA-Z0-9_-]{1,110}$/.test(value);

export function normalizeCharacter(value={}) {
  const fallback=characterDefaults;
  const appearance=Object.fromEntries(["genre","className","species","sex","build","clothing","armor"].map(key=>[key,cleanText(value[key],45)||fallback[key]]));
  const longFields=Object.fromEntries(["background","alignment","playerName","inventory","features","spells","personality","ideals","bonds","flaws","proficiencies","languages","notes","hitDice"].map(key=>[key,cleanText(value[key]??fallback[key],12000)]));
  return {
    id:validId(value.id)?value.id:crypto.randomUUID(),name:cleanText(value.name).trim()||"New character",
    ...appearance,...normalizeAppearance(value),genre:appearance.genre==="Star Wars"?"Space opera":appearance.genre,...longFields,
    role:value.role==="npc"?"npc":"player",level:finite(value.level,1,20,1),xp:finite(value.xp,0,10000000,0),
    hp:finite(value.hp,1,9999,10),temporaryHP:finite(value.temporaryHP,0,9999,0),ac:finite(value.ac,0,99,null),
    initiative:finite(value.initiative,-20,99,null),speed:finite(value.speed,0,999,30),
    defence:finite(value.defence,1,30,null),resilience:finite(value.resilience,0,99,null),dicePool:finite(value.dicePool,1,30,null),
    ...Object.fromEntries(["skin","clothingColor","armorColor","hair"].map(key=>[key,color(value[key],fallback[key])])),
    abilities:Object.fromEntries(abilityKeys.map(key=>[key,finite(value.abilities?.[key],1,30,10)])),
    skillProficiency:array(value.skillProficiency).filter(key=>Object.hasOwn(skills,key)),
    saveProficiency:array(value.saveProficiency).filter(key=>abilityKeys.includes(key)),
    weapons:[0,1].map(index=>validId(value.weapons?.[index])?weaponId(value.weapons[index]):""),
    throwable:validId(value.throwable)?weaponId(value.throwable):"",
    miniatureBase:miniatureBaseOptions.includes(value.miniatureBase)?value.miniatureBase:"Auto",
    previewSlot:["primary","secondary","throwable"].includes(value.previewSlot)?value.previewSlot:"primary",
    enchantments:array(value.enchantments).slice(0,100).filter(buff=>buff&&enchantStats.includes(buff.stat)).map(buff=>{
      const target=enchantTargets.includes(buff.target)?buff.target:"character";
      return {id:validId(buff.id)?buff.id:crypto.randomUUID(),name:cleanText(buff.name,100)||"Enhancement",
        target,item:target==="weapon"&&validId(buff.item)?weaponId(buff.item):target==="armor"&&Object.hasOwn(armorPresets,buff.item)?buff.item:"",
        stat:buff.stat,value:finite(buff.value,-20,20,1)};
    }),
  };
}
export const newCharacter=(role="player")=>normalizeCharacter({...characterDefaults,role});
export const nativeAlly=normalizeCharacter({...characterDefaults,id:"reptilian-native",name:"Reptilian native",role:"npc",
  genre:"Sci-fi",species:"Reptilian",className:"Scout",skin:"#718658",clothing:"Cloak",armor:"Leather",
  hp:18,weapons:["dnd5esrd-spear","dnd5esrd-dagger"],throwable:"dnd5esrd-javelin",abilities:{str:13,dex:15,con:12,int:10,wis:14,cha:10},
  notes:"Local guide. Knows the terrain and can join the party, fight alongside it, or enter a marked area to fire a mission trigger."});
export const advancedSoldier={id:"reptilian-advanced-soldier",name:"Reptilian advanced soldier",type:"Humanoid",cr:"3",xp:700,ac:16,hp:45,
  initiative:"+2",speed:"30 ft.",strikes:1,attacks:[{name:"Pulse carbine",bonus:5,ranged:true,damage:"2d6+2",damageType:"Energy"}]};

export function totals(character) {
  const bonuses=Object.fromEntries(enchantStats.map(key=>[key,0]));
  for(const buff of character.enchantments??[]){
    if(buff.target==="weapon"||buff.target==="armor"&&buff.item!==character.armor)continue;
    if(Object.hasOwn(bonuses,buff.stat))bonuses[buff.stat]+=buff.value;
  }
  const abilities=Object.fromEntries(abilityKeys.map(key=>[key,Math.max(1,Math.min(30,character.abilities[key]+bonuses[key]))]));
  const armor=armorPresets[character.armor]??armorPresets.None;
  const ac=character.ac??(armor.ac+(armor.dex===0?0:Math.min(armor.dex,abilityModifier(abilities.dex))));
  return {bonuses,abilities,hp:Math.max(1,character.hp+bonuses.hp),ac:Math.max(0,ac+bonuses.ac),
    speed:Math.max(0,character.speed+bonuses.speed),initiative:character.initiative??abilityModifier(abilities.dex)};
}
export const itemEnchantments=(character,target,item)=>
  (character.enchantments??[]).filter(buff=>buff.target===target&&buff.item===item);

export function weaponModifier(row,weapon) {
  if(!weapon)return {attack:row.bonus??0,damage:0};
  if(!row.character)return {attack:row.bonus??0,damage:row.damageBonus??0};
  const {bonuses,abilities}=totals(row.character);
  const stat=weapon.ability==="finesse"?Math.max(abilities.str,abilities.dex):abilities[weapon.ability]??abilities.str;
  const modifier=abilityModifier(stat);
  const boost=stat=>itemEnchantments(row.character,"weapon",weapon.id)
    .filter(buff=>buff.stat===stat).reduce((total,buff)=>total+buff.value,0);
  return {attack:modifier+proficiency(row.character.level)+bonuses.attack+boost("attack"),
    damage:modifier+bonuses.damage+boost("damage")};
}

export function rollStats(random=Math.random) {
  const rolls=Array.from({length:6},()=>Array.from({length:4},()=>randomDie(6,random)).sort((a,b)=>b-a).slice(0,3).reduce((a,b)=>a+b));
  return Object.fromEntries(abilityKeys.map((key,index)=>[key,rolls[index]]));
}

const firstNames=["Kael","Mira","Riven","Asha","Torren","Vera","Sable","Neri","Ilyan","Rowan","Tala","Ciro","Sera","Voss","Juno","Bren","Orin","Nell","Eris","Kessa","Kira","Davin","Arlo","Nox"];
const lastNames={
  Fantasy:["Ashmantle","Stonebrook","Dawnreed","Mossvale","Wilder","Thornfell","Moonmere","Ironbraid"],
  "Sci-fi":["Vale","Kepler","Sato","Quinn","Vega","Silvers","Deckard","Corin"],
  Modern:["Ward","Hayes","Carter","Moreno","Park","Vega","Rhodes","Jensen"],
  "Space opera":["Vesh","Tovan","Rinn","Vorr","Kaal","Drax","Dane","Kett"],
};
const starterGear={
  Fantasy:["dnd5esrd-longsword","dnd5esrd-shortbow","dnd5esrd-dagger"],
  "Sci-fi":["scifihouserules-ion-carbine","scifihouserules-pulse-pistol","scifihouserules-ion-grenade"],
  Modern:["modernmilitaryhouserules-patrol-carbine","modernmilitaryhouserules-service-pistol","modernmilitaryhouserules-smoke"],
  "Space opera":["space-carbine","space-sidearm","space-charge"],
};
const systemGear={
  pathfinder2e:["pf2-longsword","pf2-longbow","pf2-dagger"],
  starcraft:["sc-gauss","sc-psionic","sc-charge"],
  warhammer40k:["wg-boltgun","wg-laspistol","wg-frag"],
};
export function characterGear(genre,system) {
  const [primary,secondary,throwable]=systemGear[system]??starterGear[genre]??starterGear.Fantasy;
  return {weapons:[findWeapon(primary)?primary:"unarmed",findWeapon(secondary)?secondary:""],throwable};
}
export function randomCharacter({genre="Fantasy",className,role="player",id,system,random=Math.random}={}) {
  genre=genres.includes(genre)?genre:"Fantasy";
  const pick=list=>list[Math.floor(random()*list.length)];
  className=classGroups[genre].includes(className)?className:pick(classGroups[genre]);
  const abilities=rollStats(random);
  const hp=Math.max(4,(/wizard|sorcerer|consular/i.test(className)?6:/barbarian|berserker/i.test(className)?12:10)+abilityModifier(abilities.con));
  return normalizeCharacter({...characterDefaults,id,genre,className,role,abilities,hp,
    name:pick(firstNames)+" "+pick(lastNames[genre]),species:pick(speciesGroups[genre]),sex:pick(sexes.slice(0,3)),build:pick(builds),
    skin:pick(skinPresets),clothing:pick(clothingPresets),armor:pick(genre==="Fantasy"?["Leather","Chain shirt","None"]:["Light tactical vest","Composite armor","None"]),
    clothingColor:pick(["#395671","#486951","#762f49","#62445d","#665939"]),...characterGear(genre,system),
    background:pick(["Courier","Scholar","Veteran","Wanderer","Archivist","Expedition guide"]),
  });
}
