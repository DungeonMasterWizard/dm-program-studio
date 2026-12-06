const diceTerms=/[+-]?(?:(\d{0,2})d(100|20|12|10|8|6|4|3|2)|(\d{1,3}))/gi;
export const abilityKeys=["str","dex","con","int","wis","cha"];
export const abilityLabels=["Strength","Dexterity","Constitution","Intelligence","Wisdom","Charisma"];
export const abilityModifier=value=>Math.floor((value-10)/2);
export const proficiency=level=>2+Math.floor((Math.max(1,Math.min(20,level))-1)/4);
export const randomDie=(sides,random=Math.random)=>Math.floor(random()*sides)+1;

export function rollDice(expression,random=Math.random) {
  const compact=String(expression??"").replace(/\s/g,"");
  if(!compact||compact.length>70||compact.startsWith("-"))return null;
  const dice=[];
  let offset=0,modifier=0;
  for(const match of compact.matchAll(diceTerms)){
    const [term,diceCount,faces]=match;
    if(match.index!==offset||offset>0&&!/^[+-]/.test(term))return null;
    offset+=term.length;
    if(faces){
      const count=Number(diceCount||1);
      if(!count||dice.length+count>30||term.startsWith("-"))return null;
      for(let die=0;die<count;die++)dice.push(randomDie(Number(faces),random));
    }else modifier+=Number(term);
  }
  if(offset!==compact.length)return null;
  return {expression:compact,dice,modifier,total:dice.reduce((sum,value)=>sum+value,modifier)};
}

function weaponRows(group,lines) {
  return lines.trim().split("\n").map(line=>{
    const [id,name,dice,type,range,ability,properties=""]=line.split("|");
    return {id:(group==="D&D 5e SRD"?"dnd5esrd":group.toLowerCase().replace(/[^a-z0-9]/g,""))+"-"+id,name,dice,type,range,ability,group,properties,
      throwable:properties.includes("Thrown"),utility:!dice};
  });
}

const dnd=weaponRows("D&D 5e SRD",`
club|Club|1d4|Bludgeoning|5 ft.|str|Light
dagger|Dagger|1d4|Piercing|20/60 ft.|finesse|Finesse, light, thrown
greatclub|Greatclub|1d8|Bludgeoning|5 ft.|str|Two-handed
handaxe|Handaxe|1d6|Slashing|20/60 ft.|str|Light, thrown
javelin|Javelin|1d6|Piercing|30/120 ft.|str|Thrown
light-hammer|Light hammer|1d4|Bludgeoning|20/60 ft.|str|Light, Thrown
mace|Mace|1d6|Bludgeoning|5 ft.|str|
quarterstaff|Quarterstaff|1d6|Bludgeoning|5 ft.|str|Versatile (1d8)
sickle|Sickle|1d4|Slashing|5 ft.|str|Light
spear|Spear|1d6|Piercing|20/60 ft.|str|Thrown, versatile (1d8)
dart|Dart|1d4|Piercing|20/60 ft.|finesse|Finesse, Thrown
light-crossbow|Light crossbow|1d8|Piercing|80/320 ft.|dex|Loading, two-handed
shortbow|Shortbow|1d6|Piercing|80/320 ft.|dex|Two-handed
sling|Sling|1d4|Bludgeoning|30/120 ft.|dex|
battleaxe|Battleaxe|1d8|Slashing|5 ft.|str|Versatile (1d10)
flail|Flail|1d8|Bludgeoning|5 ft.|str|
glaive|Glaive|1d10|Slashing|10 ft.|str|Heavy, reach, two-handed
greataxe|Greataxe|1d12|Slashing|5 ft.|str|Heavy, two-handed
greatsword|Greatsword|2d6|Slashing|5 ft.|str|Heavy, two-handed
halberd|Halberd|1d10|Slashing|10 ft.|str|Heavy, reach, two-handed
lance|Lance|1d10|Piercing|10 ft.|str|Heavy, reach
longsword|Longsword|1d8|Slashing|5 ft.|str|Versatile (1d10)
maul|Maul|2d6|Bludgeoning|5 ft.|str|Heavy, two-handed
morningstar|Morningstar|1d8|Piercing|5 ft.|str|
pike|Pike|1d10|Piercing|10 ft.|str|Heavy, reach, two-handed
rapier|Rapier|1d8|Piercing|5 ft.|finesse|Finesse
scimitar|Scimitar|1d6|Slashing|5 ft.|finesse|Finesse, light
shortsword|Shortsword|1d6|Piercing|5 ft.|finesse|Finesse, light
trident|Trident|1d8|Piercing|20/60 ft.|str|Thrown, versatile (1d10)
warhammer|Warhammer|1d8|Bludgeoning|5 ft.|str|Versatile (1d10)
war-pick|War pick|1d8|Piercing|5 ft.|str|Versatile (1d10)
whip|Whip|1d4|Slashing|10 ft.|finesse|Finesse, reach
blowgun|Blowgun|1d2-1|Piercing|25/100 ft.|dex|Fixed 1 damage, loading
hand-crossbow|Hand crossbow|1d6|Piercing|30/120 ft.|dex|Light, loading
heavy-crossbow|Heavy crossbow|1d10|Piercing|100/400 ft.|dex|Heavy, loading, two-handed
longbow|Longbow|1d8|Piercing|150/600 ft.|dex|Heavy, two-handed
pistol|Pistol|1d10|Piercing|30/90 ft.|dex|Loading
musket|Musket|1d12|Piercing|40/120 ft.|dex|Loading, two-handed
`).map(item=>item.id.endsWith("-blowgun")?{...item,dice:"1"}:item)
  .map(item=>({...item,throwable:/\bthrown\b/i.test(item.properties)}));

const scifi=weaponRows("Sci-fi house rules",`
pulse-pistol|Pulse pistol|1d8|Energy|60/180 ft.|dex|Sidearm
ion-carbine|Ion carbine|2d4|Ion|90/300 ft.|dex|Two-handed
plasma-rifle|Plasma rifle|2d6|Heat|90/270 ft.|dex|Two-handed
arc-launcher|Arc launcher|2d8|Electric|40/120 ft.|dex|Heavy
rail-rifle|Rail rifle|2d10|Piercing|150/600 ft.|dex|Heavy, two-handed
stun-baton|Stun baton|1d6|Electric|5 ft.|str|
vibroblade|Vibroblade|1d8|Slashing|5 ft.|finesse|Finesse
energy-lance|Energy lance|1d10|Energy|10 ft.|str|Reach
cryo-carbine|Cryo carbine|2d4|Cold|60/180 ft.|dex|Two-handed
gauss-pistol|Gauss pistol|1d10|Piercing|50/150 ft.|dex|Sidearm
sonic-projector|Sonic projector|2d6|Sonic|30/90 ft.|dex|Two-handed
beam-cutter|Beam cutter|2d6|Heat|20/60 ft.|dex|
ion-grenade|Ion grenade|2d6|Ion|30/60 ft.|dex|Thrown, area adjudicated by DM
plasma-grenade|Plasma grenade|2d8|Heat|30/60 ft.|dex|Thrown, area adjudicated by DM
holo-decoy|Holo decoy||Utility|30/60 ft.|dex|Thrown, creates a decoy
`);

const modern=weaponRows("Modern / military house rules",`
service-pistol|Service pistol|1d8|Piercing|50/150 ft.|dex|Sidearm
heavy-pistol|Heavy pistol|1d10|Piercing|50/150 ft.|dex|Sidearm
revolver|Service revolver|1d10|Piercing|60/180 ft.|dex|Sidearm
smg|Submachine gun|2d4|Piercing|60/180 ft.|dex|Two-handed
m4|M4 carbine|2d6|Piercing|90/300 ft.|dex|Two-handed
p90|P90 compact bullpup|2d4|Piercing|60/180 ft.|dex|Two-handed
rocket-launcher|Rocket launcher|4d6|Explosive|90/300 ft.|dex|Heavy, two-handed, area adjudicated by DM
patrol-carbine|Patrol carbine|2d6|Piercing|90/300 ft.|dex|Two-handed
assault-rifle|Assault rifle|2d6|Piercing|120/400 ft.|dex|Two-handed
battle-rifle|Battle rifle|2d8|Piercing|140/500 ft.|dex|Heavy, two-handed
marksman|Marksman rifle|2d8|Piercing|160/600 ft.|dex|Two-handed
sniper|Precision rifle|2d10|Piercing|200/800 ft.|dex|Heavy, two-handed
light-support|Squad support weapon|2d8|Piercing|140/500 ft.|dex|Heavy
shotgun|Shotgun|2d6|Piercing|30/90 ft.|dex|Two-handed
tactical-knife|Tactical knife|1d4|Piercing|20/60 ft.|finesse|Thrown, finesse
flash|Flash grenade||Utility|30/60 ft.|dex|Thrown, disorients at DM discretion
frag|Fragmentation grenade|3d6|Explosive|30/60 ft.|dex|Thrown, area adjudicated by DM
smoke|Smoke grenade||Utility|30/60 ft.|dex|Thrown, creates concealment
`);

let sw5e=[], additional=[];
export function installSystemWeapons(records){additional=records;}
export const unarmed={id:"unarmed",name:"Unarmed strike",dice:"1",type:"Bludgeoning",range:"5 ft.",ability:"str",group:"Basic",properties:""};
export function installSw5e(records) {
  sw5e=records.filter(item=>item?.id&&item.name&&item.category==="Weapon"&&/^(?:\d{1,2}d\d{1,3}|1)\b/i.test(item.damage)).map(item=>{
    const [dice,...type]=item.damage.split(/\s+/);
    const properties=(item.properties??[]).join(", ");
    const ability=/finesse/i.test(properties)?"finesse":/blaster|ranged/i.test(item.classification)?"dex":"str";
    return {id:"sw5e-"+item.id,name:item.name,dice,type:type.join(" "),range:/range ([\d/]+)/i.exec(properties)?.[1]?.concat(" ft.")??"5 ft.",
      ability,properties,group:"SW5e",throwable:/\bthrown\b/i.test(properties)};
  });
}

export const weaponLibrary=()=>[unarmed,...dnd,...sw5e,...scifi,...modern,...additional];
export const weaponId=id=>typeof id==="string"?id.replace(/^dd5esrd-/,"dnd5esrd-"):id;
export const findWeapon=id=>weaponLibrary().find(weapon=>weapon.id===weaponId(id));
export function attackHits(natural,bonus,ac) {
  return natural===20||(natural!==1&&natural+bonus>=ac);
}
export function rollDamage(expression,bonus=0,critical=false,random=Math.random) {
  const roll=rollDice(expression,random);
  if(!roll)return 0;
  return Math.max(0,roll.total+bonus+(critical?rollDice(expression,random).total-roll.modifier:0));
}
