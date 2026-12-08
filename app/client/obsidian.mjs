import {parseDocument} from "./table/vendor/yaml.mjs";
import {newBoard,newMission,normalizeProject,uid} from "./project.mjs";
import {dataURL,loadImage} from "./map-art.mjs";
import {normalizeCharacter} from "./table/characters.mjs";
import {cleanMonster} from "./table/library.mjs";

const maximumNotes=240;
const roleNames={
  pc:"player",character:"player",player:"player",playercharacter:"player",
  npc:"npc",ally:"npc",monster:"monster",creature:"monster",statblock:"monster",
  campaign:"campaign",mission:"campaign",adventure:"campaign",
  map:"scene",location:"scene",scene:"scene",session:"scene",note:"scene",
};
const images=/\.(?:png|jpe?g|gif|webp)$/i;
const keys=Object.keys(roleNames);
const plain=value=>typeof value==="string"?value.trim():typeof value==="number"?String(value):"";
const strings=value=>(Array.isArray(value)?value:[value]).map(plain).filter(Boolean);
const number=value=>{
  const match=plain(value).match(/^[-+]?\d+/);
  return match?Number(match[0]):undefined;
};
const properties=object=>Object.fromEntries(Object.entries(object??{}).map(([name,value])=>[name.toLowerCase().replace(/[^a-z0-9]/g,""),value]));
const baseName=path=>path.split("/").at(-1);

function readYAML(source){
  const document=parseDocument(source,{schema:"core",uniqueKeys:true});
  if(document.errors.length)throw new Error("Invalid YAML");
  const value=document.toJS({maxAliasCount:0});
  return value&&typeof value==="object"&&!Array.isArray(value)?properties(value):{};
}

export function parseObsidianNote(markdown,path){
  const source=markdown.replace(/^\uFEFF/,"").replace(/\r\n?/g,"\n");
  const header=source.match(/^---[^\S\n]*\n([\s\S]*?)^---[^\S\n]*(?:\n|$)/m);
  const front=header?.index===0?readYAML(header[1]):{};
  const body=source.slice(header?.index===0?header[0].length:0);
  const block=body.match(/^```statblock[^\S\n]*\n([\s\S]*?)\n```[^\S\n]*$/im);
  const stats=block?readYAML(block[1]):{};
  const fields={...stats,...front};
  const markers=[fields.kind,fields.role,fields.type,...strings(fields.tags)].map(value=>plain(value).split(/[\/#]/).at(-1).toLowerCase().replace(/[^a-z]/g,""));
  const folder=path.split("/").slice(0,-1).reverse().find(name=>/^(players?|characters?|npcs?|monsters?|creatures?)$/i.test(name));
  const kind=roleNames[markers.find(marker=>keys.includes(marker))]??(block?"monster":roleNames[folder?.toLowerCase().replace(/s$/,"")]??"scene");
  const title=plain(fields.title||fields.name)||body.match(/^#\s+(.+?)\s*#*$/m)?.[1]||baseName(path).replace(/\.md$/i,"");
  return {path,title,kind,fields,body};
}

function resolvedPath(value){
  let path=value.replace(/\\/g,"/").trim();
  if(/^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(path))return "";
  try{path=decodeURIComponent(path);}catch{return "";}
  const parts=[];
  for(const part of path.split("/")){
    if(!part||part===".")continue;
    if(part===".."){if(!parts.length)return "";parts.pop();}
    else parts.push(part);
  }
  return parts.join("/").toLowerCase();
}
const linkTarget=value=>value.trim().replace(/^!?(?:\[\[|<)/,"").replace(/(?:\]\]|>)$/,"").split(/[|#]/)[0].trim();
const links=markdown=>[...markdown.matchAll(/\[\[([^\]\n]+)\]\]|!?\[[^\]\n]*\]\(<?([^\n)]+?)>?\)/g)]
  .map(match=>linkTarget(match[1]??match[2]));
function findFile(index,source,target,ext=""){
  const name=linkTarget(target);
  if(!name||/^(?:[a-z][a-z0-9+.-]*:|\/|\\)/i.test(name))return undefined;
  const candidate=ext&&!name.toLowerCase().endsWith(ext)?name+ext:name;
  const folder=source.split("/").slice(0,-1).join("/");
  return index.paths.get(resolvedPath(folder?folder+"/"+candidate:candidate))??
    index.paths.get(resolvedPath(candidate))??index.names.get(baseName(resolvedPath(candidate)));
}
function indexFiles(items,pathOf){
  const paths=new Map(),names=new Map();
  for(const item of items){
    const key=resolvedPath(pathOf(item));
    if(!key||key.split("/").some(part=>part.startsWith(".")))continue;
    paths.set(key,paths.has(key)?null:item);
    const name=baseName(key);
    names.set(name,names.has(name)?null:item);
  }
  return {paths,names};
}
function noteAttack(action){
  const fields=properties(action),text=plain(fields.desc??fields.description);
  const dice=plain(fields.damage).match(/\d+d\d+(?:\s*[+-]\s*\d+)?/i)??text.match(/\d+d\d+(?:\s*[+-]\s*\d+)?/i);
  return {name:plain(fields.name),bonus:number(fields.bonus??fields.attackbonus)??number(text.match(/[+-]\d+\s+to hit/i)?.[0]),
    damage:dice?.[0],damageType:plain(fields.damagetype)||text.match(/\b(acid|cold|fire|force|lightning|necrotic|piercing|poison|psychic|radiant|slashing|thunder|bludgeoning) damage/i)?.[1],
    range:plain(fields.range),ranged:/ranged/i.test(text)};
}
const abilityNames=[["str","strength"],["dex","dexterity"],["con","constitution"],["int","intelligence"],["wis","wisdom"],["cha","charisma"]];
const abilityScores=fields=>Object.fromEntries(abilityNames.map(([key,name],index)=>[key,
  number(fields.abilities?.[key]??fields.abilities?.[name]??fields.stats?.[index]??fields[key]??fields[name])]));

export async function importObsidian(files,project,{readImage=loadImage}={}){
  const entries=Array.from(files);
  const pathOf=file=>file.webkitRelativePath?.split("/").slice(1).join("/")||file.name;
  const index=indexFiles(entries,pathOf);
  const candidates=[...index.paths.values()].filter(file=>file&&/\.md$/i.test(file.name));
  if(!candidates.length)throw new Error("Choose at least one Obsidian Markdown note.");
  if(candidates.length>maximumNotes)throw new Error("Choose a campaign folder with no more than 240 Markdown notes.");
  const warnings=[];
  const notes=[];
  for(const file of candidates){
    if(file.size>512*1024){warnings.push(file.name+" is over 512 KB.");continue;}
    try{notes.push(parseObsidianNote(await file.text(),pathOf(file)));}
    catch{warnings.push(file.name+" could not be read or contains invalid YAML.");}
  }
  if(!notes.length)throw new Error("No Markdown notes could be imported.");
  const noteIndex=indexFiles(notes,note=>note.path);
  const assets=[],characters=[],monsters=[],missions=[];
  const cachedImages=new Map();
  let imageBytes=project.assets.reduce((total,asset)=>total+asset.data.length*.75,0);
  async function artwork(note,targets){
    for(const target of targets.filter(Boolean)){
      const file=findFile(index,note.path,target);
      if(!file||!images.test(file.name)){warnings.push(note.title+" could not resolve "+target+".");continue;}
      if(!cachedImages.has(file)){
        try{
          if(imageBytes+file.size>240*1024*1024)throw new Error("Import limit reached");
          const asset=await readImage(file);
          imageBytes+=asset.data.length*.75;
          cachedImages.set(file,asset);
        }
        catch{warnings.push("Could not load "+file.name+".");cachedImages.set(file,null);}
      }
      const asset=cachedImages.get(file);
      if(asset)return asset;
    }
    return null;
  }
  for(const note of notes){
    const f=note.fields;
    if(note.kind==="monster"){
      monsters.push({...cleanMonster({id:uid(),name:note.title,system:project.gameSystem,monsterType:plain(f.monstertype??f.type),
        hp:number(f.hp??f.hitpoints),ac:number(f.ac??f.armorclass),cr:plain(f.cr??f.challenge),attacks:(Array.isArray(f.actions)?f.actions:[]).filter(item=>item&&typeof item==="object").map(noteAttack)}),
        notes:note.body.trim().slice(0,16000)});
    }
    if(["player","npc"].includes(note.kind)){
      const portrait=await artwork(note,strings(f.portrait??f.token??f.image));
      characters.push(normalizeCharacter({name:note.title,role:note.kind,level:number(f.level),className:plain(f.class??f.classname),
        species:plain(f.race??f.ancestry??f.species),playerName:plain(f.player??f.playername),alignment:plain(f.alignment),
        hp:number(f.maxhp??f.hp??f.hitpoints),ac:number(f.ac??f.armorclass),speed:number(f.speed),
        abilities:abilityScores(f),notes:note.body.trim(),tokenDisplay:portrait?"portrait":"model",portrait:portrait?dataURL(portrait):""}));
    }
  }
  const scenes=notes.filter(note=>note.kind==="scene");
  const boards=new Map();
  for(const note of scenes){
    const leaflet=note.body.match(/^```leaflet[^\S\n]*\n([\s\S]*?)\n```[^\S\n]*$/im);
    const embedded=[...note.body.matchAll(/!\[\[([^\]\n]+)\]\]|!\[[^\]\n]*\]\(<?([^\n)]+?)>?\)/g)]
      .map(match=>match[1]??match[2]).filter(value=>images.test(linkTarget(value)));
    const asset=await artwork(note,[...strings(note.fields.map??note.fields.mapimage??note.fields.image),
      ...links(leaflet?.[1]??"").filter(value=>images.test(value)),...embedded]);
    if(asset&&!assets.some(item=>item.id===asset.id))assets.push(asset);
    const board=newBoard(note.title,asset?{kind:"image",asset:asset.id}:undefined);
    board.notes=note.body.trim();
    board.readAloud=plain(note.fields.readaloud);
    board.handout=plain(note.fields.handout);
    boards.set(note,board);
  }
  const assigned=new Set();
  function addMission(title,brief,notesForMission){
    const selected=[...new Set(notesForMission)];
    for(const note of selected)assigned.add(note);
    if(!selected.length){
      const board=newBoard(title);board.notes=brief;
      missions.push({...newMission(title,[board]),brief});
      return;
    }
    for(let offset=0;offset<selected.length;offset+=20){
      const group=selected.slice(offset,offset+20);
      const groupSet=new Set(group);
      const mapped=group.map(note=>{
        const board=structuredClone(boards.get(note));
        board.id=uid();
        return [note,board];
      });
      const local=new Map(mapped);
      for(const [note,board] of mapped){
        board.routes=[...new Set(links(note.body).map(link=>findFile(noteIndex,note.path,link,".md")))]
          .filter(target=>target!==note&&groupSet.has(target)).map(target=>({to:local.get(target).id,label:target.title}));
      }
      missions.push({...newMission(offset?title+" ("+(1+offset/20)+")":title,mapped.map(([,board])=>board)),brief});
    }
  }
  for(const campaign of notes.filter(note=>note.kind==="campaign")){
    const references=[...strings(campaign.fields.maps),...strings(campaign.fields.scenes),...links(campaign.body)];
    const picked=references.map(ref=>findFile(noteIndex,campaign.path,ref,".md")).filter(note=>boards.has(note));
    const matching=scenes.filter(note=>strings(note.fields.campaign).some(ref=>linkTarget(ref).toLowerCase()===campaign.title.toLowerCase()||
      findFile(noteIndex,note.path,ref,".md")===campaign));
    addMission(campaign.title,campaign.body.trim(),[...picked,...matching]);
  }
  const remaining=scenes.filter(note=>!assigned.has(note));
  if(remaining.length)addMission("Obsidian notes","Imported from Obsidian Markdown.",remaining);
  const next=normalizeProject({...project,missions:[...project.missions,...missions],assets:[...project.assets,...assets],
    characters:[...project.characters,...characters],catalogs:{...project.catalogs,monsters:[...project.catalogs.monsters,...monsters]}});
  return {project:next,missions:missions.length,scenes:scenes.length,images:assets.length,characters:characters.length,monsters:monsters.length,warnings};
}
