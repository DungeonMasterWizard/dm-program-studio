import {createRequire} from "node:module";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {join} from "node:path";

// Sprite sheets are generated separately. This script slices the supplied RGBA sheets,
// then selects and styles silhouettes using the actual catalog names and creature types.
const require=createRequire(import.meta.url);
const sharp=require(process.env.DM_STUDIO_SHARP??"sharp");
const paths=JSON.parse(await readFile(process.argv[2],"utf8"));
const media="app/client/media";
const art={
  fantasyPeople:"knight archer mage cultist goblin bugbear gnoll kobold skeleton zombie mummy ghost ogre troll vampire lich",
  fantasyBeasts:"dragon wyvern silver-dragon hydra dragon-turtle griffin manticore pegasus owlbear basilisk tarrasque spider mimic cube aboleth kraken",
  animals:"wolf bear lion tiger boar goat deer horse snake crocodile shark octopus eagle rat frog elephant",
  fantasyExotic:"fire-elemental water-elemental earth-elemental air-elemental treant fungi iron-golem clay-golem jelly devil angel salamander crab scorpion bat centipede",
  starPeople:"trooper scout-trooper death-trooper officer royal-guard inquisitor tusken jawa wookiee trandoshan gamorrean r2 bb gonk protocol kx",
  starBeasts:"bantha rancor dewback wampa acklay nexu kaadu varactyl krayt rathtar dianoga mynock tauntaun sarlacc hutt lylek",
  starMachines:"at-at at-st tank aat speeder vulture b1 b2 bx droideka tactical probe seeker turret spider-droid ig",
  fantasyDistinct:"ankheg bulette ankylosaurus tyrannosaurus triceratops pteranodon purple-worm remorhaz sphinx chimera couatl gorgon minotaur lamia medusa drider",
  fantasyStrange:"mouther otyugh roper xorn rust-monster gargoyle pudding chain-devil sword rug mound hand werewolf hag ape death-dog",
  starDistinct:"aiwha blurrg bor-gullet knobby-spider reek gundark terentatek porg opee sando exogorth hssiss vulptex monkey-lizard gizka fathier",
  starSupport:"at-te at-rt persuader hailfire hk c1 t3 pit medical interrogation junk flame-trooper purge-trooper shore-trooper senate-guard pilot",
};

async function split(file,sheet,roles) {
  const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const sprites=[];
  for(const [index,role] of roles.entries()){
    const x=Math.round((index%4)*info.width/4), y=Math.round(Math.floor(index/4)*info.height/4);
    const width=Math.round((index%4+1)*info.width/4)-x,height=Math.round((Math.floor(index/4)+1)*info.height/4)-y;
    const bytes=Buffer.alloc(width*height*4);
    const threshold=sheet==="starDistinct"?171:11;
    let left=width,top=height,right=-1,bottom=-1;
    for(let row=0;row<height;row++)for(let col=0;col<width;col++){
      const src=((y+row)*info.width+x+col)*4,dst=(row*width+col)*4;
      const alpha=Math.max(0,Math.min(255,Math.round((data[src+3]-threshold)*255/(244-threshold))));
      if(alpha===0)continue;
      bytes[dst]=data[src];bytes[dst+1]=data[src+1];bytes[dst+2]=data[src+2];bytes[dst+3]=alpha;
      left=Math.min(left,col);top=Math.min(top,row);right=Math.max(right,col);bottom=Math.max(bottom,row);
    }
    if(right-left<25||bottom-top<25)throw new Error("Missing sprite "+role);
    sprites.push([role,await sharp(bytes,{raw:{width,height,channels:4}}).extract({left,top,width:right-left+1,height:bottom-top+1}).png().toBuffer()]);
  }
  return sprites;
}

function rules(pairs) {
  return pairs.trim().split("\n").map(line=>{
    const [key,pattern]=line.trim().split(" = ");
    return [key,new RegExp(pattern,"i")];
  });
}
const dnd=rules(String.raw`
dragon-turtle = dragon turtle|archelon
wyvern = wyvern|pseudodragon
sword = flying sword
rug = animated rug
ankheg = ankheg|giant wasp|fire beetle|swarm of insects
bulette = bulette
ankylosaurus = ankylosaurus
tyrannosaurus = tyrannosaurus|allosaurus
triceratops = triceratops
pteranodon = pteranodon
purple-worm = purple worm
remorhaz = remorhaz
sphinx = sphinx
chimera = chimera
couatl = couatl|flying snake
gorgon = ^gorgon$
minotaur = minotaur of
lamia = lamia
medusa = medusa
drider = drider|ettercap
mouther = gibbering
otyugh = otyugh
roper = roper
xorn = xorn
rust-monster = rust monster
gargoyle = gargoyle
pudding = black pudding|gray ooze
chain-devil = chain devil
mound = shambling mound
hand = crawling claws
werewolf = werewolf|werebear|weretiger|wererat|wereboar
hag = hag
ape = ^ape$|giant ape|baboon
death-dog = death dog
owlbear = owlbear
basilisk = basilisk|behir|giant lizard
tarrasque = tarrasque
hydra = hydra
mimic = mimic
cube = gelatinous cube
aboleth = aboleth
kraken = kraken
griffin = griffon|hippogriff
manticore = manticore
pegasus = pegasus
gnoll = gnoll
bugbear = bugbear
goblin = goblin
kobold = kobold
skeleton = skeleton
zombie = zombie|ghast|ghoul|wight|grimlock
mummy = mummy
lich = lich
vampire = vampire
ogre = ogre|ettin|giant$|cyclops
troll = troll|oni
archer = scout|centaur|spy|assassin
mage = mage|druid|incubus|succubus|rakshasa|dryad|satyr|priest
cultist = cultist|bandit|noble|commoner|pirate|berserker
knight = armor|guard captain|\bguard\b|veteran|infantry|gladiator|tough|warrior
iron-golem = iron golem|shield guardian|animated armor
clay-golem = golem
fire-elemental = fire elemental|efreeti|magmin|azer|magma mephit
water-elemental = water elemental|steam mephit
earth-elemental = earth elemental
air-elemental = air elemental|dust mephit|djinni|invisible stalker
treant = treant|awakened
fungi = fungus
jelly = jelly|lemure
devil = devil|\bbalor\b|pit fiend|\bdretch\b|hezrou|glabrezu|quasit|imp$|vrock|nalfeshnee
angel = deva|planetar|solar|sprite|harpy|erinyes
ghost = ghost|specter|shadow|wraith|wisp
salamander = salamander|sahuagin|merfolk|merrow|marilith
crab = crab|chuul
scorpion = scorpion
centipede = centipede
spider = spider
bat = bat|cloaker|darkmantle|stirge
eagle = eagle|owl$|hawk|raven|vulture|roc$|axe beak|cockatrice
octopus = octopus|grick
snake = snake|naga
crocodile = crocodile|lizard|plesiosaurus
shark = shark|piranha|whale|seahorse
elephant = elephant|mammoth|hippopotamus|rhinoceros
frog = frog|toad
boar = boar
bear = bear
wolf = wolf|dog|mastiff|jackal|hyena|worg|hell hound
rat = rat|weasel|badger
horse = horse|pony|mule|camel|unicorn|nightmare
deer = deer|elk
goat = goat
lion = lion
tiger = tiger|panther|\bcat\b
`);
const star=rules(String.raw`
flame-trooper = trooper, flame
purge-trooper = purge trooper
shore-trooper = trooper, shore
scout-trooper = trooper, scout|trooper, sniper
death-trooper = death trooper|shadow guard
senate-guard = senate guard
pilot = navy pilot
trooper = trooper|infantry
royal-guard = imperial.*guard
inquisitor = inquisitor|emperor.s hand
officer = officer|admiral|navy|isb|mistryl|cantina|brawl|mob|riot|uprising
tusken = tusken
jawa = jawa|b.omarr monk
wookiee = wookiee|gorax|veermok
trandoshan = trandoshan|flesh raider|kolkpravis|khagan
gamorrean = gamorrean
r2 = r2 series|astromech.*r
c1 = c1 series
t3 = t3.series
bb = bb series
gonk = gonk
protocol = 000 series|3p0|l0m
kx = kx.series|jk.13|z.58
hk = hk series
pit = pit droid
medical = gh.7
interrogation = it.o interrog
junk = junk|pistoeka
at-at = ^at-at$
at-rt = ^at-rt$
at-st = ^at-st$
at-te = ^at-te$
tank = tx.225
aat = ^aat$
hailfire = hailfire
persuader = persuader
speeder = speeder bike
vulture = vulture.class|hyena.class
b1 = ^b1 series
b2 = ^b2 series
bx = ^bx series
droideka = destroyer droid
tactical = tactical droid
spider-droid = dwarf spider droid|brain walker
probe = probe droid|tracker droid
seeker = seeker droid|marksman.h
ig = ^ig|^sd.k4
turret = turret|sentry gun|sonic cannon
aiwha = aiwha
blurrg = blurrg
bor-gullet = bor gullet
knobby-spider = knobby white spider
reek = reek|mott
gundark = gundark
terentatek = terentatek
porg = porg
opee = opee
sando = sando
exogorth = exogorth
hssiss = hssiss
vulptex = vulptex
monkey-lizard = monkey.lizard
gizka = gizka
fathier = fathier
bantha = bantha|nerf|ronto|shaak|eopie|hrumph|moof
rancor = rancor
dewback = dewback|fambaa|zalaaca|wraid
wampa = wampa
acklay = acklay
nexu = nexu|narglatch|tusk cat|stintaril
kaadu = kaadu|nuna|aryx
varactyl = varactyl
krayt = krayt|condor dragon|war wyrm
rathtar = rathtar
dianoga = dianoga
mynock = mynock|shyrack
tauntaun = tauntaun
sarlacc = sarlacc
hutt = hutt
lylek = lylek|gutkurr|pelko bug|orbalisk
ghost = force storm|starweird|abeloth|spirit
hydra = battle hydra
centipede = skullborer
frog = worrt|giant worrt|greysor
purple-worm = mole serpent|brain worm|swamp slug|k.lor.slug
crocodile = dragonsnake|mucous salamander
basilisk = ysalamir|katarn|clodhopper
scorpion = rock wart
spider = energy spider|wyyyschokk
boar = boar.wolf
goat = jakrab
horse = pony|steep
wolf = anooba|kath hound|tuk.ata|vornskr|sibian hound|massiff|voxyn|maalraas
rat = rat\b|scrange|scurrier
werewolf = rakghoul|fyrnock
bat = hawk.bat|sketto
eagle = jubba bird|geeja|woodoo|whisper bird|flutterplume|bogwing|steelpecker|twirrl
ape = sloth
treant = plant|tree|shrub|vine
`);

const dragonColors={
  black:{art:"dragon",brightness:.64,saturation:.4,hue:235},
  blue:{art:"dragon",brightness:1.04,saturation:.99,hue:204},
  brass:{art:"dragon",brightness:1.19,saturation:.71,hue:40},
  bronze:{art:"dragon",brightness:.89,saturation:.65,hue:23},
  copper:{art:"dragon",brightness:1.06,saturation:1.12,hue:21},
  gold:{art:"dragon",brightness:1.35,saturation:1.03,hue:47},
  green:{art:"dragon",brightness:1.02,saturation:.83,hue:102},
  red:{art:"dragon",brightness:1,saturation:1.15,hue:0},
  silver:{art:"silver-dragon",brightness:1.06,saturation:.93,hue:0},
  white:{art:"silver-dragon",brightness:1.3,saturation:.24,hue:0},
};
function keyed(row,base){
  const name=row.name.toLowerCase();
  const dragon=name.match(/\b(black|blue|brass|bronze|copper|gold|green|red|silver|white) dragon\b/);
  if(dragon&&base==="andromeda")return dragonColors[dragon[1]];
  const pairs=base==="andromeda"?dnd:star;
  const lookup=base==="andromeda"?{
    Aberration:"aboleth",Beast:"wolf",Celestial:"angel",Construct:"iron-golem",Dragon:"wyvern",Elemental:"air-elemental",
    Fey:"mage",Fiend:"devil",Giant:"ogre",Humanoid:"knight",Monstrosity:"manticore",Ooze:"jelly",Plant:"treant",Undead:"ghost",
  }:{Beast:"dewback",Droid:"kx",Humanoid:"officer",Construct:"kx",Plant:"treant",Aberration:"rathtar",Swarm:"rat",Undead:"ghost",Monstrosity:"varactyl",Vehicle:"tank"};
  const matched=pairs.find(([,pattern])=>pattern.test(name))?.[0];
  const category=row.type?.split(" ")[0];
  const special={
    "polar bear":{art:"bear",saturation:.25,brightness:1.55},"black bear":{art:"bear",saturation:.4,brightness:.74},
    "swamp wampa":{art:"wampa",saturation:.7,brightness:.75,hue:50},"winter wolf":{art:"wolf",saturation:.4,brightness:1.5},
    "000 series protocol droid":{art:"protocol",saturation:.18,brightness:.54},
    "imperial shadow guard":{art:"royal-guard",saturation:.12,brightness:.58},
    "trooper, captain":{art:"trooper",hue:322,saturation:1.35},"trooper, mounted":{art:"speeder"},
    "nightmare":{art:"horse",brightness:.58,saturation:1.5},
    "ice devil":{art:"devil",brightness:1.2,hue:200,saturation:.46},
    "aboleth":{art:"aboleth",saturation:1.15,brightness:1.15},
    "roc":{art:"eagle",brightness:.83,saturation:1.14},
    "owl":{art:"eagle",brightness:1.23,saturation:.45},
    "wereboar":{art:"minotaur",brightness:1.06,hue:337,saturation:.81},
    "werebear":{art:"werewolf",brightness:.83,hue:18,saturation:1.23},
    "worg":{art:"wolf",brightness:.75,saturation:.94},
    "b1 series, b1-x":{art:"b1",brightness:.84,hue:341,saturation:.75},
    "ig series, model 86":{art:"ig",brightness:.87,saturation:.61},
    "half-dragon":{art:"kobold",brightness:.77,saturation:1.65},
    "ice mephit":{art:"air-elemental",brightness:1.25,hue:5,saturation:1.63},
    "homunculus":{art:"manticore",brightness:.89,saturation:.52},
    "doppelganger":{art:"ghost",brightness:.94,hue:330,saturation:.43},
    "knight":{art:"knight",brightness:1.06,saturation:.89},
    "ghest":{art:"crocodile",brightness:.82,saturation:1.26,hue:6},
    "probe killer swarm":{art:"seeker",brightness:.82},
    "saber-toothed tiger":{art:"tiger",saturation:.74},
    "animated armor":{art:"knight",saturation:.15},
    "archelon":{art:"dragon-turtle",saturation:.65},
    "mummy lord":{art:"mummy",hue:9,brightness:1.13},
    "varactyl, adolescent":{art:"varactyl",hue:20,saturation:1.24},
  };
  return special[name]??{art:matched??lookup[category]??(base==="starwars"?"officer":"knight"),fallback:!matched};
}
function variation(row){
  let value=0;
  for(const char of row.id)value=(Math.imul(value,31)+char.codePointAt(0))>>>0;
  return value/4294967296;
}

const sprites=new Map((await Promise.all(Object.entries(art).map(([sheet,roles])=>split(paths[sheet],sheet,roles.split(" "))))).flat());
const format={compressionLevel:9,palette:true,quality:92,colours:230,effort:6,dither:.65};
const box=256,transparent={r:0,g:0,b:0,alpha:0};

async function makeToken(row,base,dir){
  const look=keyed(row,base);
  const shade=variation(row);
  const n=row.name.toLowerCase();
  const small=/wyrmling|juvenile|adolescent|spiderling|\bminor\b|dwarf/.test(n);
  const ancient=/ancient|greater|alpha|matriarch/.test(n);
  const swarm=/\bswarm\b|\bsquad\b/.test(n);
  const size=small?181:n.startsWith("young ")?202:ancient||n==="roc"?238:221;
  const tint={brightness:(look.brightness??1)*(0.95+.15*shade),saturation:(look.saturation??1)*(.92+.17*shade),
    hue:Math.round((look.hue??0)+(shade-.5)*13)};
  const body=sharp(sprites.get(look.art)).modulate(tint);
  if(swarm){
    const piece=await body.resize(114,114,{fit:"contain",background:transparent}).png().toBuffer();
    await sharp({create:{width:box,height:box,channels:4,background:transparent}}).composite([
      {input:piece,left:73,top:8},{input:piece,left:10,top:105},{input:piece,left:130,top:106},
    ]).png(format).toFile(join(dir,row.id+".png"));
  } else {
    const piece=await body.resize(size,size,{fit:"contain",background:transparent}).png().toBuffer();
    await sharp({create:{width:box,height:box,channels:4,background:transparent}}).composite([
      {input:piece,gravity:"centre"},
    ]).png(format).toFile(join(dir,row.id+".png"));
  }
  return {id:row.id,name:row.name,family:look.art,classification:look.fallback?"type-based variant":"named variant"};
}

for(const base of ["andromeda","starwars"]){
  const rows=JSON.parse(await readFile(join(media,base+"-creatures.json"),"utf8"));
  const dir=join(media,"creatures",base);
  await mkdir(dir,{recursive:true});
  const list=[];
  for(let i=0;i<rows.length;i+=10)list.push(...await Promise.all(rows.slice(i,i+10).map(row=>makeToken(row,base,dir))));
  await sharp(sprites.get(base==="andromeda"?"knight":"trooper")).resize(192,192,{fit:"contain",background:transparent}).png(format).toFile(join(dir,"default.png"));
  await writeFile(join(dir,"creature-index.json"),JSON.stringify(list,null,2)+"\n");
  console.log(base,list.length,"catalog PNGs,",list.filter(item=>item.classification==="type-based variant").length,"type-based");
}
