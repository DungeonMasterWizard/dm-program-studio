import {worldOptions} from './character-worlds.mjs';
import {stanceOptions,displayOptions} from './appearance-data.mjs';
import {humanoidFigures} from "./figures.mjs";
import {iconButton} from "./icons.mjs";
import {openPortraitStudio} from './portrait-studio.mjs';
import {modelImports} from './model-import-ui.mjs';
import {armorPresets,builds,characterDefaults,characterGear,classGroups,clothingPresets,enchantStats,genres,miniatureBaseOptions,newCharacter,normalizeCharacter,randomCharacter,
  rollStats,sexes,skills,skinPresets,speciesGroups,totals} from "./characters.mjs";
import {abilityKeys,abilityLabels,abilityModifier,findWeapon,weaponLibrary} from "./weapons.mjs";
import {equippedId,loadoutSlots} from "./miniature-loadout.mjs";
import {systems,suggestedPool,systemProficiency} from "./systems.mjs";
import {button,check,element,field,formSection,input,number,options,row,textarea} from "./dom.mjs";

const signed=value=>value>=0?"+"+value:String(value);
const chooseValues=values=>values.map(value=>[value,value]);
const palette={
  metal:"#a8bfc6",trim:"#bca873",dark:"#161e28",paper:"#cdd6d7",
};
function colorShift(hex,ratio) {
  const value=[1,3,5].map(offset=>Math.min(255,Math.floor(parseInt(hex.slice(offset,offset+2),16)*ratio)));
  return "rgb("+value.join(",")+")";
}
function shape(ctx,color,outline,points) {
  ctx.beginPath();ctx.moveTo(...points[0]);
  for(const point of points.slice(1)){
    if(point.length===4)ctx.quadraticCurveTo(...point);
    else ctx.lineTo(...point);
  }
  ctx.closePath();ctx.fillStyle=color;ctx.fill();
  if(outline){ctx.strokeStyle=outline;ctx.lineWidth=1.45;ctx.stroke();}
}
function ellipse(ctx,x,y,rx,ry,fill) {
  ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();
}
function characterArt(canvas,person) {
  const ctx=canvas.getContext("2d");
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const w=canvas.width,h=canvas.height;
  const light=ctx.createRadialGradient(w*.5,h*.41,10,w*.5,h*.52,w*.7);
  light.addColorStop(0,"#385264");light.addColorStop(1,"#131e29");ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
  ctx.save();ctx.scale(w/300,h/412);
  for(let y=20;y<412;y+=22){
    ctx.strokeStyle="#e1edf00a";ctx.beginPath();ctx.moveTo(8,y);ctx.lineTo(292,y);ctx.stroke();
  }
  for(let x=20;x<300;x+=22){
    ctx.strokeStyle="#e1edf008";ctx.beginPath();ctx.moveTo(x,8);ctx.lineTo(x,404);ctx.stroke();
  }
  ellipse(ctx,150,384,101,15,"#0a121dc4");
  const squat=/Dwarf|Halfling|Gnome/.test(person.species);
  const tall=/Elf|Wookiee|Insectoid/.test(person.species);
  const frame={Slender:.84,Average:1,Athletic:1.07,Broad:1.23,Stocky:1.27}[person.build]??1;
  ctx.translate(150,377);ctx.scale(frame,squat?.83:tall?1.05:1);ctx.translate(-150,-377);
  const cloth=person.clothingColor,armor=person.armorColor,skin=person.skin;
  const darkerSkin=colorShift(skin,.68),shadowCloth=colorShift(cloth,.6),brightCloth=colorShift(cloth,1.32),plate=person.armor!=="None";
  const reptile=/Dragonborn|Reptilian|Trandoshan/.test(person.species);
  const robot=/Droid|Android|Cyborg/.test(person.species);
  const robe=/Cloak|Robes|coat/.test(person.clothing);
  const field=/Flight|Expedition|Field/.test(person.clothing);
  const fantasy=/Fighter|Paladin|Knight|Cleric/.test(person.className);
  const mage=/Wizard|Sorcerer|Warlock|Consular|Druid/.test(person.className);
  const waist=person.sex==="Female"?27:person.sex==="Male"?34:31;
  const shoulders=person.sex==="Male"?48:42;
  if(reptile)shape(ctx,darkerSkin,"#18202a",[[169,220],[211,276,222,319],[246,335,264,301],[272,327,251,350],[214,361,184,316],[152,246]]);
  if(robe)shape(ctx,shadowCloth,"#18202a",[[110,124],[186,124],[218,321],[213,356,176,346],[153,368,84,351],[87,272]]);
  const pants=field?shadowCloth:"#35434d";
  const boots=plate&&/Plate|Battle|Powered|Composite/.test(person.armor)?colorShift(armor,.68):"#27313b";
  shape(ctx,pants,"#171e2a",[[120,218],[152,221],[147,280],[135,353],[113,353],[113,296]]);
  shape(ctx,pants,"#171e2a",[[149,220],[183,219],[188,289],[191,355],[168,354],[156,284]]);
  shape(ctx,boots,"#101a21",[[111,328],[137,327],[133,356],[131,374],[104,376],[91,371,108,360]]);
  shape(ctx,boots,"#101a21",[[166,329],[191,328],[192,356],[208,370],[199,376],[168,374]]);
  shape(ctx,cloth,"#141f28",[[150-shoulders,124],[120,112],[135,111],[167,111],[179,113],[150+shoulders,126],
    [181,170],[150+waist,222],[149,236],[150-waist,224],[121,169]]);
  shape(ctx,brightCloth,null,[[119,122],[134,115],[128,191],[121,219],[119,175]]);
  shape(ctx,shadowCloth,null,[[175,127],[184,134],[179,184],[182,222],[167,220]]);
  for(const side of [-1,1]){
    const shoulder=150+side*shoulders;
    shape(ctx,cloth,"#14212a",[[shoulder,125],[shoulder+side*16,133],[shoulder+side*16,177],
      [shoulder+side*10,203],[shoulder-side*1,197],[shoulder+side*2,173],[shoulder-side*8,149]]);
    shape(ctx,robot?armor:skin,"#151e27",[[shoulder-side*1,195],[shoulder+side*11,198],[shoulder+side*9,220],
      [shoulder+side*2,228],[shoulder-side*7,221],[shoulder-side*5,208]]);
    if(plate)shape(ctx,colorShift(armor,1.04),"#1b2933",[[shoulder-side*10,126],[shoulder+side*6,118],[shoulder+side*20,133],
      [shoulder+side*16,153],[shoulder-side*4,146]]);
  }
  if(plate){
    const leather=/Leather|Hide|Fiber/.test(person.armor);
    const gradient=ctx.createLinearGradient(110,125,183,196);
    gradient.addColorStop(0,colorShift(armor,1.32));gradient.addColorStop(.5,armor);gradient.addColorStop(1,colorShift(armor,.53));
    shape(ctx,gradient,"#15212b",[[119,121],[150,129],[180,122],[179,160],[167,193],[151,200],[130,190],[118,156]]);
    if(!leather){
      ctx.strokeStyle=colorShift(armor,1.55);ctx.lineWidth=2;
      for(const y of [150,162,174]){ctx.beginPath();ctx.moveTo(126,y);ctx.quadraticCurveTo(151,y+9,176,y);ctx.stroke();}
    }
    ellipse(ctx,150,143,5.5,6.5,fantasy?palette.trim:"#d5f6ff");
  }else if(mage||robe){
    shape(ctx,colorShift(cloth,1.27),"#23353f",[[134,115],[165,114],[162,207],[149,224],[134,208]]);
    ellipse(ctx,149,151,5.2,7,palette.trim);
  }
  shape(ctx,"#2c2827","#151d25",[[121,211],[179,211],[182,223],[117,224]]);
  shape(ctx,palette.trim,"#141c27",[[144,210],[157,210],[157,224],[144,224]]);
  shape(ctx,darkerSkin,"#1c2830",[[139,94],[163,94],[167,119],[151,127],[133,117]]);
  if(robot){
    shape(ctx,armor,"#182630",[[124,50],[136,42],[166,42],[179,53],[176,95],[162,110],[139,109],[125,94]]);
    shape(ctx,"#1f303d",null,[[129,66],[172,66],[173,78],[129,79]]);
    ellipse(ctx,142,73,5,2.5,"#83fff1");ellipse(ctx,159,73,5,2.5,"#83fff1");
  }else{
    const ears=/Elf|Orc|Goblin|Gnome|Reptilian|Rodian/.test(person.species);
    if(ears){shape(ctx,darkerSkin,"#23323a",[[127,69],[113,58],[120,86],[129,91]]);shape(ctx,darkerSkin,"#23323a",[[174,69],[188,58],[180,86],[171,91]]);}
    shape(ctx,skin,"#25333b",[[125,56],[150,37,174,53],[178,73],[171,93],[160,107],[141,107],[129,92],[123,75]]);
    shape(ctx,colorShift(skin,1.15),null,[[130,66],[144,57],[143,81],[136,94],[130,83]]);
    if(!reptile)shape(ctx,person.hair,"#171d23",[[122,60],[119,44,137,37],[154,29,172,43],[184,48,179,72],[172,61],[150,52],[128,67]]);
    if(reptile){
      shape(ctx,colorShift(skin,.79),"#3b4f3c",[[130,81],[147,76],[166,81],[169,96],[153,111],[135,104]]);
      for(const x of [134,145,155,166])ellipse(ctx,x,59+(x%3)*3,3.5,2.5,darkerSkin);
    }
    ellipse(ctx,140,74,3.5,1.5,reptile?"#ffe77a":"#212831");ellipse(ctx,162,74,3.5,1.5,reptile?"#ffe77a":"#212831");
    shape(ctx,darkerSkin,null,[[145,95],[157,94],[153,97],[146,98]]);
    if(/Tiefling|Horned/.test(person.species)){
      shape(ctx,palette.trim,"#333842",[[129,52],[124,37],[131,18],[135,37],[140,45]]);
      shape(ctx,palette.trim,"#333842",[[169,51],[174,35],[168,18],[164,38],[160,46]]);
    }
    if(/Aquatic/.test(person.species)){
      shape(ctx,skin,"#27363e",[[132,52],[119,57],[113,104,105,149],[122,142],[134,79]]);
      shape(ctx,skin,"#27363e",[[170,52],[184,58],[189,98,194,139],[176,132],[165,83]]);
    }
  }
  const mainWeapon=findWeapon(person.weapons[0]);
  if(mainWeapon){
    ctx.save();ctx.translate(216,209);ctx.rotate(.28);
    const ranged=/bow|rifle|pistol|carbine|launcher|blaster|cannon|shotgun/i.test(mainWeapon.name);
    if(ranged){
      shape(ctx,"#42555c","#121b22",[[-8,-63],[7,-63],[7,23],[13,46],[-9,43],[-11,10]]);
      shape(ctx,palette.metal,"#22303a",[[-4,-96],[4,-96],[5,-40],[-5,-40]]);
      shape(ctx,"#273642","#171e26",[[4,-14],[20,-8],[15,14],[6,4]]);
    }else if(/staff|spear|lance|bow/i.test(mainWeapon.name)){
      shape(ctx,"#775e45","#272624",[[-3,-114],[4,-111],[3,135],[-4,135]]);
      shape(ctx,palette.metal,"#16222e",[[0,-136],[8,-109],[0,-99],[-8,-109]]);
    }else {
      shape(ctx,palette.metal,"#172935",[[0,-124],[8,-102],[5,-14],[-6,-14],[-9,-103]]);
      shape(ctx,palette.trim,"#231d1a",[[-15,-14],[16,-14],[13,-7],[5,-7],[5,16],[-5,16],[-5,-7],[-14,-7]]);
    }
    ctx.restore();
  }
  if(person.enchantments.length){
    ctx.strokeStyle="#bca7ec";ctx.globalAlpha=.42;ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(150,383,74,11,0,0,Math.PI*2);ctx.stroke();
  }
  ctx.restore();
}

export function weaponSelect(value,onChange,{throwable=false,system,all=true,label="Unequipped"}={}) {
  const profiles=system?systems[system]?.groups:undefined;
  const entries=weaponLibrary().filter(item=>!throwable||item.throwable);
  const rows=entries.filter(item=>all||profiles?.includes(item.group)||item.id===value||item.id==="unarmed");
  return options([["",label],...rows.sort((a,b)=>(profiles?.includes(b.group)?1:0)-(profiles?.includes(a.group)?1:0)).map(item=>
    [item.id,item.name+" · "+(item.dice||"Utility")+" · "+item.group])],value,onChange);
}

export function mountCharacterSheet(host,{getCharacters,save,remove,onSelection=()=>{},select="",system="dnd5e",activate,addToEncounter}={}) {
  let selected=select,draft=selected?structuredClone(getCharacters().find(item=>item.id===selected)??newCharacter()):newCharacter();
  const profile=systems[system]??systems.dnd5e;
  if(!selected)draft=normalizeCharacter({...draft,genre:profile.genre,className:profile.className,...characterGear(profile.genre,system)});
  let tab=draft.role,section="appearance",history=[],future=[];
  const screen=element("div",{className:"dm-character-screen"});
  const list=element("aside",{className:"dm-character-list","aria-label":"Saved characters"});
  const content=element("section",{className:"dm-character-body"});
  const status=element("p",{className:"dm-muted",role:"status"});
  const fallback=element("canvas",{className:"dm-character-art",width:420,height:576,"aria-label":"Full-body character illustration"});
  const avatar=element("canvas",{className:"dm-character-art dm-character-orbit","aria-label":"3D character. Drag or use arrow keys to orbit.",tabIndex:0,hidden:true});
  const caption=element("p",{className:"dm-muted dm-character-help",role:"status"},"Loading character…");
  let viewer=null,disposed=false,renderButton;
  const reset=iconButton("undo","Reset view",()=>viewer?.reset(),{hidden:true,compact:true});
  const preview=element("div",{className:"dm-character-preview"},fallback,avatar,row(caption,reset));
  function failed(error){
    if(disposed)return;
    fallback.hidden=false;avatar.hidden=true;reset.hidden=true;
    caption.textContent="3D preview unavailable: "+(error?.message??"This display does not support WebGL.");
  }
  void import("./character-viewer.mjs").then(({createCharacterViewer})=>{
    if(disposed)return;
    viewer=createCharacterViewer(avatar,{onReady(){
      avatar.hidden=false;fallback.hidden=true;reset.hidden=false;
      if(renderButton)renderButton.disabled=false;
      caption.textContent="Drag to rotate · Arrow keys also work";
    },onError:failed});
    return viewer.set(draft);
  }).catch(failed);
  screen.append(list,content);host.replaceChildren(screen,status);
  function selection(){onSelection({kind:"character",id:selected,undo,redo});}
  function set(patch){
    history.push(draft);if(history.length>80)history.shift();future=[];draft={...draft,...patch};
    render();selection();
  }
  function undo(){if(!history.length)return false;future.push(draft);draft=history.pop();render();selection();return true;}
  function redo(){if(!future.length)return false;history.push(draft);draft=future.pop();render();selection();return true;}
  function choose(character){
    selected=character.id;draft=structuredClone(character);tab=draft.role;history=[];future=[];render();selection();
  }
  function make(role){
    selected="";draft=normalizeCharacter({...newCharacter(role),genre:profile.genre,className:profile.className,...characterGear(profile.genre,system)});
    tab=role;history=[];future=[];render();selection();
  }
  async function commit(){
    status.textContent="Saving character…";
    try{await viewer?.set(draft);if(viewer&&!avatar.hidden)draft={...draft,miniature:viewer.capture({view:"top",background:"transparent"})};}catch(error){status.textContent=error.message;}
    const cleaned=normalizeCharacter(draft);
    save(cleaned);selected=cleaned.id;draft=cleaned;tab=cleaned.role;history=[];future=[];
    render();selection();status.textContent=cleaned.name+" saved.";
  }
  function renderList(){
    const rows=getCharacters().filter(item=>item.role===tab);
    list.replaceChildren(element("h3",{},"Saved roster"),
      row(iconButton("party","Players",()=>{tab="player";renderList();},{"aria-pressed":tab==="player"}),
        iconButton("person","Allies",()=>{tab="npc";renderList();},{"aria-pressed":tab==="npc"})),
      element("div",{className:"dm-character-names"},rows.map(item=>button(item.name,()=>choose(item),{"aria-pressed":item.id===selected,className:"dm-roster-button"}))),
      iconButton("add",tab==="npc"?"New NPC":"New player",()=>make(tab)),
      ...(selected?[
        ...(addToEncounter?[iconButton("sword","Add to encounter",()=>addToEncounter(draft))]:[]),
        ...(activate?[iconButton("move","Place on map",()=>activate(draft))]:[]),
        button("Delete from roster",()=>{if(!confirm("Delete "+draft.name+" from the saved roster?"))return;remove(selected);make(tab);})]:[]));
  }
  function render(){
    renderList();
    if(!fallback.hidden)characterArt(fallback,draft);
    void viewer?.set(draft);
    const setField=(key,value)=>set({[key]:value});
    const total=totals(draft);
    const stats=abilityKeys.map((key,index)=>element("div",{className:"dm-stat"},
      field(abilityLabels[index],number(draft.abilities[key],value=>set({abilities:{...draft.abilities,[key]:value}}),1,30)),
      element("strong",{},signed(abilityModifier(total.abilities[key]))),
      check("Save proficiency",draft.saveProficiency.includes(key),on=>set({saveProficiency:on?[...draft.saveProficiency,key]:draft.saveProficiency.filter(value=>value!==key)}))));
    const gearInfo=id=>{
      const item=findWeapon(id);
      return item?element("small",{className:"dm-muted"},[item.dice||"Utility",item.type,item.range,item.properties].filter(Boolean).join(" · ")):null;
    };
    const loadouts=loadoutSlots.map(([slot,label])=>{
      const id=equippedId(draft,slot);
      function selectWeapon(value){
        const loadout=slot==="throwable"?{throwable:value}:{
          weapons:slot==="primary"?[value,draft.weapons[1]]:[draft.weapons[0],value],
        };
        set({...loadout,previewSlot:slot});
      }
      return [field(label,weaponSelect(id,selectWeapon,{system,throwable:slot==="throwable"})),gearInfo(id)];
    });
    const weaponTargets=[...new Set([...draft.weapons,draft.throwable,...draft.enchantments
      .filter(buff=>buff.target==="weapon").map(buff=>buff.item)])].filter(id=>id&&id!=="unarmed");
    const previewWeapon=equippedId(draft,draft.previewSlot);
    const defaultWeapon=weaponTargets.includes(previewWeapon)?previewWeapon:weaponTargets[0]??"";
    const enchant=(id,patch)=>set({enchantments:draft.enchantments.map(item=>item.id===id?{...item,...patch}:item)});
    const gear=formSection("Equipment and enchantments",loadouts,
      field("Preview held gear",options(loadoutSlots,draft.previewSlot,value=>setField("previewSlot",value))),
      draft.enchantments.map(buff=>{
        const target=buff.target??"character", stats=target==="weapon"?["attack","damage"]:enchantStats;
        return element("div",{className:"dm-enchantment"},
          field("Enhancement name",input(buff.name,value=>enchant(buff.id,{name:value}))),
          row(field("Applies to",options([["character","Character"],["armor","Armor"],["weapon","Specific weapon"]],target,value=>
            enchant(buff.id,{target:value,item:value==="armor"?draft.armor:value==="weapon"?defaultWeapon:"",
              stat:value==="weapon"?"damage":"ac"}))),
          target==="weapon"?field("Weapon",options([["","Choose a weapon"],...weaponTargets.map(id=>[id,findWeapon(id)?.name??id])],
            buff.item,value=>enchant(buff.id,{item:value}))):target==="armor"?field("Armor",options(chooseValues(Object.keys(armorPresets)),
            buff.item,value=>enchant(buff.id,{item:value}))):null),
          row(field("Modifies",options(chooseValues(stats),buff.stat,value=>enchant(buff.id,{stat:value}))),
            field("Bonus",number(buff.value,value=>enchant(buff.id,{value}),-20,20)),
            button("Remove",()=>set({enchantments:draft.enchantments.filter(item=>item.id!==buff.id)}))));
      }),
      button("Add enchantment",()=>set({enchantments:[...draft.enchantments,{id:crypto.randomUUID(),name:"Enhancement",
        target:defaultWeapon&&defaultWeapon!=="unarmed"?"weapon":"character",item:defaultWeapon,
        stat:defaultWeapon&&defaultWeapon!=="unarmed"?"damage":"ac",value:1}]})));
    const appearance=formSection("Identity and appearance",
      field("Character name",input(draft.name,value=>setField("name",value),{maxLength:120})),
      field("Roster",options([["player","Player"],["npc","Ally / NPC"]],draft.role,value=>setField("role",value))),
      field("Genre",options(chooseValues(genres),draft.genre,value=>set({genre:value,className:classGroups[value][0],species:speciesGroups[value][0]}))),
      field("Class",options(chooseValues([...new Set([...(classGroups[draft.genre]??[]),draft.className])]),draft.className,value=>setField("className",value))),
      field("Species",options(chooseValues([...new Set([...(speciesGroups[draft.genre]??[]),draft.species])]),draft.species,value=>set({species:value,...(value==="Orc"&&draft.skin===characterDefaults.skin?{skin:"#748c61"}:{})}))),
      row(field("Sex",options(chooseValues(sexes),draft.sex,value=>setField("sex",value))),
        field("Build",options(chooseValues(builds),draft.build,value=>setField("build",value)))),
      row(field("Skin",input(draft.skin,value=>setField("skin",value),{type:"color"})),
        field("Hair",input(draft.hair,value=>setField("hair",value),{type:"color"}))),
      element("div",{className:"dm-skin-palette"},skinPresets.map(color=>button("",()=>setField("skin",color),
        {title:color,"aria-label":"Skin preset "+color,style:{backgroundColor:color}}))),
      row(field("Clothing",options(chooseValues(clothingPresets),draft.clothing,value=>setField("clothing",value))),
        field("Color",input(draft.clothingColor,value=>setField("clothingColor",value),{type:"color"}))),
      row(field("Armor",options(chooseValues(Object.keys(armorPresets)),draft.armor,value=>setField("armor",value))),
        field("Color",input(draft.armorColor,value=>setField("armorColor",value),{type:"color"}))),
      field("Character model",options(humanoidFigures,draft.figure,value=>set({
        figure:value,models:{...draft.models,character:null},
      }),{disabled:!!draft.models?.character,title:draft.models?.character?"Remove the imported character model to use a preset":""})),
      field("Environment",options(worldOptions,draft.world,value=>setField("world",value))),
      field("Miniature base",options(chooseValues(miniatureBaseOptions),draft.miniatureBase,value=>setField("miniatureBase",value))),
      field("Stance",options(stanceOptions,draft.stance,value=>setField("stance",value))),
      field("Default map display",options(displayOptions,draft.tokenDisplay,value=>setField("tokenDisplay",value))));
    const portraitButton=iconButton("image",draft.portrait?"Edit portrait":"Create portrait",()=>{
      openPortraitStudio({person:draft,viewer,onSave(image,world){set({portrait:image,world});void commit();}});
    },{disabled:!selected,title:!selected?"Save the character first":"Frame or upload a character portrait"});
    renderButton=button("Render in Blender",()=>{
      openPortraitStudio({person:draft,viewer,full:true,onSave(image,world){set({portrait:image,world});void commit();}});
    },{disabled:!viewer||avatar.hidden,hidden:!window.dmTableDesktop?.renderCharacter,title:"Save a posed GLB, Blender scene and PNG"});
    const sheet=formSection("Character sheet",
      field("Character name",input(draft.name,value=>setField("name",value),{maxLength:120})),
        row(field("Player name",input(draft.playerName,value=>setField("playerName",value))),
          field("Level",number(draft.level,value=>setField("level",value),1,20)),
          field("XP",number(draft.xp,value=>setField("xp",value),0,10000000)),
          field("Background",input(draft.background,value=>setField("background",value))),
          field("Alignment",input(draft.alignment,value=>setField("alignment",value)))),
        element("div",{className:"dm-stat-grid"},stats),
        row(field("Base HP",number(draft.hp,value=>setField("hp",value),1,9999)),
          field("Temporary HP",number(draft.temporaryHP,value=>setField("temporaryHP",value),0,9999)),
          field("AC override",input(draft.ac??"",value=>setField("ac",value===""?null:Number(value)),{type:"number",min:0,max:99,placeholder:String(total.ac)})),
          field("Speed (ft.)",number(draft.speed,value=>setField("speed",value),0,999)),
          field("Initiative override",input(draft.initiative??"",value=>setField("initiative",value===""?null:Number(value)),{type:"number",placeholder:signed(total.initiative)})),
          field("Hit dice",input(draft.hitDice,value=>setField("hitDice",value)))),
        profile.type==="pool"?row(
          field("Defence",number(draft.defence??3,value=>setField("defence",value),1,30)),
          field("Resilience",number(draft.resilience??4,value=>setField("resilience",value),0,99)),
          field("Attack pool (d6)",number(draft.dicePool??suggestedPool(draft),value=>setField("dicePool",value),1,30))):null,
        element("p",{className:"dm-summary"},"Max HP "+total.hp+"  ·  AC "+total.ac+"  ·  Speed "+total.speed+" ft.  ·  Initiative "+signed(total.initiative)+"  ·  Proficiency "+signed(systemProficiency(system,draft.level))),
        element("details",{},element("summary",{},"Skill proficiencies"),element("div",{className:"dm-skills"},Object.entries(skills).map(([skill,key])=>{
          const proficient=draft.skillProficiency.includes(skill);
          const bonus=abilityModifier(total.abilities[key])+(proficient?systemProficiency(system,draft.level):0);
          return check(skill+" "+signed(bonus),proficient,on=>set({skillProficiency:on?[...draft.skillProficiency,skill]:draft.skillProficiency.filter(value=>value!==skill)}));
        }))),
        element("div",{className:"dm-sheet-fields"},[["inventory","Inventory"],["features","Features and traits"],["spells","Spells / powers"],
          ["proficiencies","Other proficiencies"],["languages","Languages"],["personality","Personality"],["ideals","Ideals"],["bonds","Bonds"],
          ["flaws","Flaws"],["notes","Notes"]].map(([key,label])=>field(label,textarea(draft[key],value=>setField(key,value))))));
    const pages=[["appearance","Appearance","person"],["sheet","Sheet","file"],["gear","Equipment","sword"]];
    const tabBar=element("nav",{className:"dm-controls dm-character-tabs","aria-label":"Character editor"},
      pages.map(([key,label,icon])=>iconButton(icon,label,()=>{section=key;render();},{"aria-pressed":section===key})));
    const settings=section==="sheet"?sheet:section==="gear"?gear:appearance;
    content.replaceChildren(
      element("div",{className:"dm-character-toolbar"},tabBar,row(
        iconButton("save","Save character",commit,{className:"dm-primary"}),
        iconButton("undo","Undo draft",undo,{compact:true,disabled:!history.length}),
        iconButton("redo","Redo draft",redo,{compact:true,disabled:!future.length}))),
      element("div",{className:"dm-character-workspace"},
        element("div",{className:"dm-character-settings"},settings,
          section==="appearance"?modelImports(draft,set,value=>{status.textContent=value;}):null,
          section==="sheet"?iconButton("dice","Reroll stats",()=>set({abilities:rollStats()})):null,
          section==="appearance"?iconButton("dice","Random character",()=>set(randomCharacter({genre:draft.genre,className:draft.className,role:draft.role,id:draft.id,system}))):null),
        element("figure",{className:"dm-character-figure"},preview,
          element("figcaption",{},draft.name+" · "+draft.species+" · "+draft.className),
          row(portraitButton,renderButton,draft.portrait?iconButton("trash","Remove portrait",()=>set({portrait:""}),{compact:true}):null))));
  }
  render();selection();
  return {refresh(){renderList();},getDraft:()=>draft,dispose(){disposed=true;viewer?.dispose();}};
}
