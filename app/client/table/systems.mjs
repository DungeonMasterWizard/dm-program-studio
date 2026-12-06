import {abilityModifier,attackHits,proficiency,randomDie} from "./weapons.mjs";

export const systems={
  custom:{name:"Universal / custom",genre:"Fantasy",type:"d20",className:"Adventurer",
    groups:["D&D 5e SRD","Sci-fi house rules","Modern / military house rules"],
    summary:"Use editable d20 checks, custom monsters and equipment, and your own rulebooks."},
  dnd5e:{name:"D&D 5e",genre:"Fantasy",type:"d20",className:"Fighter",groups:["D&D 5e SRD"],core:"System Reference Document 5.2.1",
    url:"https://www.dndbeyond.com/srd",summary:"Roll d20 plus the attack bonus against Armor Class. A natural 20 doubles damage dice. The included equipment is drawn from the SRD."},
  sw5e:{name:"Star Wars 5e",genre:"Space opera",type:"d20",className:"Fighter",groups:["Space opera presets","Sci-fi house rules"],core:"Star Wars 5e Player’s Handbook",
    url:"https://sw5e.com/rules/phb",summary:"Use d20 attacks against Armor Class with original space-opera gear and your own imported catalog. The rules shelf links the community rulebook."},
  stargate:{name:"Stargate",genre:"Sci-fi",type:"d20",className:"Marine",groups:["Sci-fi house rules","Modern / military house rules"],core:"Stargate SG-1 Roleplaying Game Core Rulebook",
    url:"https://stargatetherpg.com/files/file/74-stargate-sg-1-roleplaying-game-core-rulebook/",summary:"Use d20 attack checks, the built-in science fiction catalog, and the Stargate rulebook for system-specific rules."},
  starcraft:{name:"StarCraft",genre:"Sci-fi",type:"d20",className:"Marine",groups:["StarCraft house rules","Sci-fi house rules"],core:"StarCraft Tabletop Miniatures Game",
    url:"https://archon-studio.com/downloads/starcraft-tabletop-miniatures-game",summary:"Use the d20 house rules and original sci-fi profiles in this tool. Archon’s miniatures game uses its own rules."},
  warhammer40k:{name:"Warhammer 40,000 · Wrath & Glory",genre:"Sci-fi",type:"pool",className:"Operator",groups:["Wrath & Glory table presets","Sci-fi house rules"],
    core:"Wrath & Glory Core Rulebook",url:"https://cubicle7games.com/warhammer-40k-wrath-glory",
    summary:"Roll a d6 pool against Defence. A 4 or 5 counts as one icon and a 6 counts as two. The first die is the Wrath die. The DM adjudicates Wrath effects, shifts, and additional rules."},
  pathfinder2e:{name:"Pathfinder 2e",genre:"Fantasy",type:"degrees",className:"Fighter",groups:["Pathfinder 2e table presets","D&D 5e SRD"],
    core:"Pathfinder 2e Remaster rules",url:"https://2e.aonprd.com/",summary:"Roll d20 plus the attack modifier. Meeting AC succeeds. A difference of 10 sets a critical degree. A natural 20 or 1 adjusts the degree by one step."},
};
export const defaultSystem=base=>base==="starwars"?"sw5e":base==="andromeda"?"stargate":"custom";
export const systemId=(value,base)=>Object.hasOwn(systems,value)?value:defaultSystem(base);

export const settings={
  fantasy:{name:"Fantasy",style:"ruins"},
  scifi:{name:"Science fiction",style:"ship"},
  space:{name:"Space opera",style:"ship"},
  modern:{name:"Modern",style:"ruins"},
  custom:{name:"Custom",style:"cavern"},
};
export function defaultSetting(system){
  if(system==="sw5e")return "space";
  if(systems[system]?.genre==="Sci-fi")return "scifi";
  return system==="custom"?"custom":"fantasy";
}
export const settingId=(value,system)=>Object.hasOwn(settings,value)?value:defaultSetting(system);

export const gameFonts=["Open Sans","Arial","Georgia","Trebuchet MS","Segoe UI","Verdana","Courier New","Impact","Palatino Linotype","Times New Roman"];
const palettes={
  custom:["#11161c","#202731","#f3eee5","#e7b87c","#55606a"],
  dnd5e:["#171817","#252722","#edecd9","#e7bd76","#766044"],pathfinder2e:["#18151b","#292331","#f2e6dc","#e4ba84","#745061"],
  sw5e:["#0e0e11","#1d1c23","#f0eff3","#ed6876","#8f3e48"],stargate:["#07101c","#101e30","#e7eff8","#65d7ed","#2b5269"],
  starcraft:["#0b171e","#152931","#e3f1eb","#66e2bb","#39726e"],warhammer40k:["#171510","#292319","#ede7d8","#dbb77a","#836a48"],
};
export function setupDefaults(id) {
  const [background,panel,text,accent,line]=palettes[id]??palettes.stargate;
  return {background,panel,text,accent,line,font:"Open Sans",border:1,logo:""};
}
export function normalizeTheme(value,id) {
  const fallback=setupDefaults(id);
  const palette=Object.fromEntries(["background","panel","text","accent","line"].map(key=>[
    key,/^#[\da-f]{6}$/i.test(value?.[key]??"")?value[key]:fallback[key],
  ]));
  const logo=typeof value?.logo==="string"&&value.logo.length<3_000_000&&/^data:image\/(png|jpeg|webp|gif);base64,/.test(value.logo)?value.logo:"";
  return {...palette,logo,font:gameFonts.includes(value?.font)?value.font:fallback.font,
    border:Number.isFinite(value?.border)?Math.max(0,Math.min(8,Math.round(value.border))):fallback.border};
}

const coreGear=[
  ["sw5e","space-carbine","Ion carbine","2d6","Energy","80/240 ft.","dex","Space opera presets","Two-handed"],
  ["sw5e","space-sidearm","Pulse sidearm","1d8","Energy","50/150 ft.","dex","Space opera presets","Sidearm"],
  ["sw5e","space-blade","Plasma blade","1d10","Energy","5 ft.","finesse","Space opera presets","Finesse"],
  ["sw5e","space-charge","Ion charge","2d6","Ion","30/60 ft.","dex","Space opera presets","Thrown"],
  ["pathfinder2e","pf2-longsword","Longsword","1d8","Slashing","5 ft.","str","Pathfinder 2e table presets","Versatile piercing"],
  ["pathfinder2e","pf2-greatsword","Greatsword","1d12","Slashing","5 ft.","str","Pathfinder 2e table presets","Versatile piercing"],
  ["pathfinder2e","pf2-dagger","Dagger","1d4","Piercing","10 ft.","finesse","Pathfinder 2e table presets","Agile, finesse, thrown"],
  ["pathfinder2e","pf2-longbow","Longbow","1d8","Piercing","100 ft.","dex","Pathfinder 2e table presets","Deadly d10, volley 30 ft."],
  ["pathfinder2e","pf2-warhammer","Warhammer","1d8","Bludgeoning","5 ft.","str","Pathfinder 2e table presets","Shove"],
  ["pathfinder2e","pf2-rapier","Rapier","1d6","Piercing","5 ft.","finesse","Pathfinder 2e table presets","Deadly d8, disarm"],
  ["starcraft","sc-gauss","Gauss rifle","2d6","Piercing","120/480 ft.","dex","StarCraft house rules","Frontier rifle"],
  ["starcraft","sc-psionic","Psionic blade","1d10","Energy","5 ft.","finesse","StarCraft house rules","Melee weapon"],
  ["starcraft","sc-spines","Needle spines","2d4","Piercing","60/180 ft.","dex","StarCraft house rules","Ranged attack"],
  ["starcraft","sc-flame","Flame projector","2d8","Heat","30 ft.","dex","StarCraft house rules","Area adjudicated by DM"],
  ["starcraft","sc-charge","Demolition charge","3d6","Explosive","30/60 ft.","dex","StarCraft house rules","Thrown, area adjudicated by DM"],
  ["warhammer40k","wg-boltgun","Impact rifle","1d6+9","Impact","24 m","dex","Wrath & Glory table presets","Damage 9 and 1 ED",9,1],
  ["warhammer40k","wg-laspistol","Light pistol","1d6+6","Energy","12 m","dex","Wrath & Glory table presets","Damage 6 and 1 ED",6,1],
  ["warhammer40k","wg-lasgun","Beam rifle","1d6+7","Energy","24 m","dex","Wrath & Glory table presets","Damage 7 and 1 ED",7,1],
  ["warhammer40k","wg-chainsword","Chain blade","2d6+5","Slashing","Melee","str","Wrath & Glory table presets","Damage 5 and 2 ED before bonuses",5,2],
  ["warhammer40k","wg-plasma","Plasma gun","2d6+10","Energy","24 m","dex","Wrath & Glory table presets","Damage 10 and 2 ED",10,2],
  ["warhammer40k","wg-frag","Frag grenade","2d6+7","Explosive","Thrown","dex","Wrath & Glory table presets","Thrown, area adjudicated by DM",7,2],
];
export const systemWeapons=coreGear.map(([system,id,name,dice,type,range,ability,group,properties,damageBase,extraDice])=>({
  system,id,name,dice,type,range,ability,group,properties,throwable:/thrown/i.test(properties),damageBase,extraDice,
}));

const rows=[
  ["sw5e","space-patrol","Station patrol","Humanoid","1",14,22,4,"Pulse sidearm","1d8+2","Energy","space-sidearm"],
  ["sw5e","space-sentry","Cargo security droid","Construct","2",15,36,4,"Ion carbine","2d6","Energy","space-carbine"],
  ["sw5e","space-duelist","Frontier duelist","Humanoid","3",16,46,6,"Plasma blade","1d10+3","Energy","space-blade"],
  ["custom","custom-scout","Outpost scout","Humanoid","1",13,18,4,"Carbine","1d8+2","Energy","scifihouserules-ion-carbine"],
  ["stargate","jaffa-patrol","Rift patrol soldier","Humanoid","2",15,27,4,"Staff weapon","2d8","Energy","scifihouserules-energy-lance"],
  ["stargate","ancient-sentry","Vault defense sentry","Construct","3",16,46,5,"Defense beam","2d8+1","Energy","scifihouserules-pulse-pistol"],
  ["stargate","replicator-scout","Assembler scout","Construct","1",13,19,4,"Metal claws","1d6+2","Slashing",""],
  ["starcraft","zergling","Hive crawler","Beast","1/2",13,12,4,"Raking talons","1d6+2","Slashing",""],
  ["starcraft","hydralisk","Needleback","Beast","3",15,48,5,"Needle spines","2d4+3","Piercing","sc-spines"],
  ["starcraft","terran-marine","Frontier marine","Humanoid","2",16,27,4,"Gauss rifle","2d6","Piercing","sc-gauss"],
  ["starcraft","protoss-zealot","Psionic vanguard","Humanoid","4",17,60,6,"Psionic blade","1d10+4","Energy","sc-psionic"],
  ["starcraft","zerg-roach","Carapace spitter","Beast","3",16,44,5,"Acid spit","2d8","Acid",""],
  ["pathfinder2e","pf2-goblin","Tunnel lookout","Humanoid","−1",15,8,7,"Shortblade","1d6","Slashing",""],
  ["pathfinder2e","pf2-skeleton","Crypt sentinel","Undead","−1",15,6,6,"Scimitar","1d6+2","Slashing",""],
  ["pathfinder2e","pf2-wolf","Woodland hound","Beast","1",15,22,7,"Jaws","1d6+2","Piercing",""],
  ["pathfinder2e","pf2-owlbear","Horned cave bear","Beast","4",20,68,13,"Maul","1d12+6","Piercing",""],
  ["pathfinder2e","pf2-orc-raider","Orc raider","Humanoid","1",16,21,8,"Longsword","1d8+3","Slashing","pf2-longsword"],
  ["warhammer40k","wg-cultist","Rift cultist","Humanoid","1",2,5,4,"Light pistol","1d6+6","Energy","wg-laspistol"],
  ["warhammer40k","wg-ork","Scrap raider","Humanoid","2",3,10,6,"Cleaver","1d6+6","Slashing","wg-chainsword"],
  ["warhammer40k","wg-guardsman","Bastion guard","Humanoid","1",3,7,5,"Beam rifle","1d6+7","Energy","wg-lasgun"],
  ["warhammer40k","wg-stalker","Hive stalker","Beast","3",4,13,7,"Rending claws","2d6+5","Slashing",""],
  ["warhammer40k","wg-armored","Armored renegade","Humanoid","3",4,13,7,"Impact rifle","1d6+9","Impact","wg-boltgun"],
];
export const systemCreatures=rows.map(([system,id,name,type,cr,ac,hp,bonus,attack,damage,damageType,weapon])=>({
  system,id,name,type,cr,xp:0,ac,hp,initiative:"+2",speed:"30 ft.",strikes:1,weapon,
  tabletopPreset:true,
  attacks:[{name:attack,bonus,damage,damageType,ranged:!!weapon}],
  ...(system==="warhammer40k"?{defence:ac,resilience:Math.max(2,Math.floor(hp/2)),dicePool:bonus}:{}),
}));

export function rollCheck(profile,natural,bonus,ac) {
  if(profile?.type!=="degrees")return {hit:attackHits(natural,bonus,ac),critical:natural===20,total:natural+bonus};
  const total=natural+bonus,delta=total-ac;
  let degree=delta>=10?3:delta>=0?2:delta<=-10?0:1;
  degree=Math.max(0,Math.min(3,degree+(natural===20?1:natural===1?-1:0)));
  return {hit:degree>=2,critical:degree===3,total,degree:["Critical failure","Failure","Success","Critical success"][degree]};
}

export function rollIcons(pool,random=Math.random) {
  const dice=Array.from({length:Math.min(30,Math.max(1,pool))},()=>randomDie(6,random));
  return {dice,wrath:dice[0],icons:dice.reduce((sum,die)=>sum+(die===6?2:die>=4?1:0),0)};
}
export function systemProficiency(system,level) {
  return system==="pathfinder2e"?level+2:proficiency(level);
}
export function suggestedPool(character) {
  return 4+Math.max(0,abilityModifier(character.abilities.dex));
}
