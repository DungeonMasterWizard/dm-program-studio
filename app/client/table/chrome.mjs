import {referenceImporter} from "./builder.mjs";
import {button,check,element,field,formSection,input,number,options,row,showDialog,textarea} from "./dom.mjs";
import {editable,editText} from "./editing.mjs";
import {addReferences,readDataURL,referenceBlob,referenceList} from "./references.mjs";
import {downloadFile} from "./game-data.mjs";
import {readCatalogFile} from "./library.mjs";
import {defaultSetting,defaultSystem,gameFonts,normalizeTheme,settingId,settings,setupDefaults,systems} from "./systems.mjs";

const KEYS={z:"undo",y:"redo",x:"cut",c:"copy",v:"paste"};
const editItems=[["undo","Undo","Ctrl+Z"],["redo","Redo","Ctrl+Y"],["cut","Cut","Ctrl+X"],["copy","Copy","Ctrl+C"],["paste","Paste","Ctrl+V"]];
const fileItems=[
  ["newGame","New game"],["editGame","Game setup"],["openGame","Open game data"],["exportGame","Export game data"],
  ["importCharacter","Import player / NPC data"],["exportCharacter","Export player / NPC data"],
  ["importElement","Import game element"],["exportElement","Export game element"],["referenceFolder","Import asset folder"],
  ["importObsidian","Import from Obsidian"],
];
const helpItems=[["rules","Rulebooks and game references"],["shortcuts","Keyboard shortcuts"],["suggest","Suggest a feature"],["legal","Legal and credits"]];

export function mountMenus(host,getActions) {
  let menu=null,lastField=null,current=null;
  const activeField=()=>editable(document.activeElement)||lastField?.isConnected&&lastField||null;
  function close(){menu?.remove();menu=null;current?.setAttribute("aria-expanded","false");current=null;}
  async function perform(key,target) {
    close();
    const actions=getActions();
    try {
      if(Object.values(KEYS).includes(key)&&target){
        if(await editText(target,key))return;
        if(!["undo","redo"].includes(key))return;
      }
      await actions[key]?.();
    }catch(error){actions.error?.(error.message);}
  }
  function open(items,target,{anchor,point,parent}={}) {
    close();
    current=anchor??null;
    current?.setAttribute("aria-expanded","true");
    menu=element("div",{className:"dm-popup-menu",role:"menu"});
    for(const [key,label,shortcut] of items){
      menu.append(button("",()=>void perform(key,target),{role:"menuitem",className:"dm-menu-action"}));
      menu.lastElementChild.append(element("span",{},label),shortcut?element("kbd",{},shortcut):"");
    }
    const origin=point??{x:anchor.getBoundingClientRect().left,y:anchor.getBoundingClientRect().bottom};
    (parent??document.body).append(menu);
    const rect=menu.getBoundingClientRect();
    menu.style.left=Math.max(6,Math.min(innerWidth-rect.width-6,origin.x))+"px";
    menu.style.top=Math.max(6,Math.min(innerHeight-rect.height-6,origin.y))+"px";
    menu.firstElementChild?.focus();
  }
  const entries=[["File",fileItems],["Edit",editItems],["Help",helpItems]];
  for(const [name,items] of entries){
    const trigger=button(name,()=>{if(current===trigger){close();return;}open(items,activeField(),{anchor:trigger});},
      {"aria-haspopup":"menu","aria-expanded":"false"});
    trigger.addEventListener("pointerdown",()=>{lastField=editable(document.activeElement);});
    host.append(trigger);
  }
  function mouse(event) {
    if(menu&&!menu.contains(event.target)&&!host.contains(event.target))close();
  }
  function context(event) {
    if(event.target.closest("[data-native-context]"))return;
    event.preventDefault();
    const field=editable(event.target);
    lastField=field;
    getActions().contextAt?.(event.target);
    open(editItems,field,{point:{x:event.clientX,y:event.clientY},parent:event.target.closest("dialog")??document.body});
  }
  function key(event){
    if(menu&&["Escape","ArrowDown","ArrowUp","Home","End"].includes(event.key)){
      event.preventDefault();
      if(event.key==="Escape"){const saved=current;close();saved?.focus();return;}
      const children=[...menu.children],index=children.indexOf(document.activeElement);
      const wanted=event.key==="Home"?0:event.key==="End"?children.length-1:(index+children.length+(event.key==="ArrowDown"?1:-1))%children.length;
      children[wanted]?.focus();
      return;
    }
    if(!(event.ctrlKey||event.metaKey)||event.altKey||event.defaultPrevented)return;
    const edit=KEYS[event.key.toLowerCase()];
    if(!edit)return;
    if(editable(event.target))return;
    event.preventDefault();
    void perform(edit==="undo"&&event.shiftKey?"redo":edit,null);
  }
  document.addEventListener("pointerdown",mouse,true);
  document.addEventListener("contextmenu",context);
  window.addEventListener("keydown",key,true);
  return ()=>{close();document.removeEventListener("pointerdown",mouse,true);
    document.removeEventListener("contextmenu",context);window.removeEventListener("keydown",key,true);host.replaceChildren();};
}

export function pickFile(accept,callback) {
  const picker=element("input",{type:"file",accept,hidden:true});
  const remove=()=>picker.remove();
  picker.addEventListener("change",()=>{const file=picker.files[0];if(file)callback(file);remove();},{once:true});
  picker.addEventListener("cancel",remove,{once:true});
  document.body.append(picker);picker.click();
}
export function choiceDialog(title,label,items,action) {
  const select=options(items,items[0]?.[0]??"",()=>{});
  const body=element("div",{className:"dm-form"},field(label,select));
  const {close}=showDialog(title,body);
  body.append(button(title,()=>{const value=select.value;if(value){close();action(value);}},{disabled:!items.length,className:"dm-primary"}));
  if(!items.length)body.append(element("p",{className:"dm-muted"},"There are no saved items to select."));
}
export function newGameDialog({base,initial,onSave}) {
  let system=initial?.system??defaultSystem(base),theme=initial?.theme??setupDefaults(system);
  let name=initial?.name??"",setting=settingId(initial?.setting,system);
  const form=element("form",{className:"dm-form"});
  const status=element("p",{role:"status",className:"dm-muted"});
  const {close}=showDialog(initial?.editing?"Game setup":"New game",form);
  function render(){
    const setup=systems[system];
    const update=(key,value)=>{theme={...theme,[key]:value};};
    const logo=element("input",{type:"file",accept:"image/png,image/jpeg,image/webp,image/gif",onChange:async event=>{
      try{
        const logo=await readDataURL(event.target.files[0],2*1024*1024);
        theme=normalizeTheme({...theme,logo},system);
        status.textContent=theme.logo?"Logo loaded.":"Choose a supported image.";
      }catch(error){status.textContent=error.message;}
    }});
    form.replaceChildren(
      field("Game name",input(name,value=>{name=value;},{required:true,maxLength:110,placeholder:"Name your campaign",onInput:event=>{name=event.target.value;}})),
      field("Core game",options(Object.entries(systems).map(([id,value])=>[id,value.name]),system,value=>{
        system=value;theme=setupDefaults(system);setting=defaultSetting(system);render();
      })),
      field("Setting",options(Object.entries(settings).map(([id,value])=>[id,value.name]),setting,value=>{setting=value;})),
      element("p",{className:"dm-muted"},setup.summary),
      formSection("App styling",row(...["background","panel","text","accent","line"].map(key=>field(key[0].toUpperCase()+key.slice(1),
        input(theme[key],value=>update(key,value),{type:"color"})))),
      row(field("Font",options(gameFonts.map(name=>[name,name]),theme.font,value=>update("font",value))),
        field("Border thickness (px)",number(theme.border,value=>update("border",value),0,8))),
      field("Logo image",logo),theme.logo?element("img",{className:"dm-logo-preview",src:theme.logo,alt:"Current logo"}):null),
      status,element("button",{type:"submit",className:"dm-primary"},initial?.editing?"Save game setup":"Create game"));
  }
  form.addEventListener("submit",event=>{
    event.preventDefault();
    if(!name.trim()){status.textContent="Enter a game name.";return;}
    onSave({name:name.trim(),system,theme:normalizeTheme(theme,system),setting});
    close();
  });
  render();
}

const legalText=[
  "Made by Eric Landrum. DM Program Studio is an independent authoring and live play tool for tabletop roleplaying games.",
  "Dungeons & Dragons, D&D, Stargate, Star Wars, StarCraft, Warhammer 40,000, Pathfinder, and other referenced franchises, marks, and materials belong to their respective rights holders. Eric Landrum claims no ownership of those properties. References identify compatible resources. The respective rights holders do not sponsor, endorse, or administer this tool.",
  "Copyrighted material remains subject to its owner’s terms. Users are responsible for having the necessary rights to use, import, or share their own content, including files added to a Studio export.",
  "This software is provided as is. To the fullest extent permitted by applicable law, the creator disclaims warranties and liability arising from its use. This notice does not grant any license or affect rights that cannot lawfully be excluded.",
  "This work includes material from the System Reference Document 5.2.1 (SRD 5.2.1) by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.",
  "Bundled monster and animal figures by vinish.dev, licensed CC BY 4.0. Gothic Knight and Man-at-Arms are CC0 models from Vibe Assets. Model credits and source URLs are included with the figure assets.",
];
export function legalDialog() {showDialog("Legal and credits",element("div",{className:"dm-legal"},legalText.map(value=>element("p",{},value))));}
export function suggestDialog() {
  const message=element("textarea",{rows:6,maxLength:3000,required:true,placeholder:"What would you like the DM Tool to do?"});
  const status=element("p",{className:"dm-muted",role:"status"});
  const form=element("form",{className:"dm-form"},field("Suggested feature",message),status,
    element("button",{type:"submit",className:"dm-primary"},"Copy for GitHub Issues"));
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    const body=message.value.trim();
    if(!body)return;
    try{
      if(window.dmTableDesktop)await window.dmTableDesktop.copy(body);
      else await navigator.clipboard.writeText(body);
      status.textContent="Copied. Paste your suggestion into a new issue in the DM Program Studio repository.";
    }catch{status.textContent="Copy your text manually, then open an issue in the DM Program Studio repository.";}
  });
  showDialog("Suggest a feature",form);
}
export function shortcutDialog() {
  showDialog("Keyboard shortcuts",element("div",{className:"dm-form"},
    [...editItems,["","Fullscreen Player Display","F11"],["","Exit fullscreen","Esc"]].map(([,label,key])=>
      row(element("kbd",{},key),element("span",{},label)))));
}

function openRule(url) {
  if(window.dmTableDesktop)return window.dmTableDesktop.rules(url);
  window.open(url,"_blank","noopener,noreferrer");
}

export function rulesDialog(system,{addMonster,addWeapon,importCatalog,getCatalog}={}) {
  let picked=system;
  const body=element("div",{className:"dm-form"});
  const status=element("p",{role:"status",className:"dm-muted"});
  async function books() {
    try{
      const rows=(await referenceList()).filter(item=>item.kind==="pdf"&&item.system===picked);
      docs.replaceChildren(...rows.map(item=>button("Download "+item.name,async()=>{
        const blob=await referenceBlob(item.id);
        if(blob)downloadFile(item.name,blob);
      })));
    }catch(error){status.textContent=error.message;}
  }
  const docs=element("div",{className:"dm-form"});
  function render() {
    const game=systems[picked]??systems.dnd5e;
    const pdf=element("input",{type:"file",accept:"application/pdf",multiple:true,onChange:async event=>{
      if(!event.target.files.length)return;
      try{const count=await addReferences(event.target.files,{kind:"pdf",system:picked,category:"Rulebooks"});
        status.textContent=count+" rulebook"+(count===1?"":"s")+" added.";await books();}
      catch(error){status.textContent=error.message;}
    }});
    body.replaceChildren(
      field("Game",options(Object.entries(systems).map(([id,record])=>[id,record.name]),picked,value=>{picked=value;render();})),
      formSection(game.name,element("p",{},game.summary),
        game.url?button("Open "+game.core,()=>Promise.resolve(openRule(game.url)).catch(error=>{status.textContent=error.message;})):null,
        picked==="dnd5e"?button("Download included SRD 5.2.1 (PDF)",async()=>{
          try {
            const response=await fetch("/table/books/dnd-srd-5.2.1.pdf");
            if(!response.ok)throw new Error("The bundled rulebook could not be opened.");
            downloadFile("D&D-SRD-5.2.1.pdf",await response.blob());
          }catch(error){status.textContent=error.message;}
        }):null),
      formSection("Your PDF rulebooks",field("Add rulebook files",pdf),docs),
      importCatalog&&formSection("Custom catalogs",
        button("Import catalog JSON",()=>pickFile(".json,application/json",async file=>{
          try{
            const catalog=await readCatalogFile(file,picked);importCatalog(catalog);
            status.textContent=catalog.monsters.length+" monsters and "+catalog.weapons.length+" weapons imported.";
          }catch(error){status.textContent=error.message;}
        })),
        getCatalog&&button("Export custom catalog",()=>downloadFile("DM-Studio.catalog.json",{format:"dm-studio-catalog",version:1,...getCatalog()}))),
      row(...(addMonster?[button("Add custom monster",()=>catalogDialog("monster",picked,addMonster))]:[]),
        ...(addWeapon?[button("Add custom weapon",()=>catalogDialog("weapon",picked,addWeapon))]:[])),
      status);
    void books();
  }
  render();showDialog("Rulebooks and game references",body);
}

function catalogDialog(kind,system,save) {
  const value={name:"",hp:12,ac:12,bonus:2,dice:"1d6+2",type:"Physical",range:"5 ft.",throwable:false};
  const set=(key,next)=>{value[key]=next;};
  const form=element("form",{className:"dm-form"},
    field(kind==="monster"?"Monster name":"Weapon name",input("",name=>set("name",name),{required:true,onInput:event=>set("name",event.target.value)})),
    ...(kind==="monster"?[row(field("HP",number(value.hp,hp=>set("hp",hp),1,9999)),field("AC / Defence",number(value.ac,ac=>set("ac",ac),0,99)),
      field("Attack bonus / pool",number(value.bonus,bonus=>set("bonus",bonus),-20,30)))]:[]),
    row(field("Damage dice",input(value.dice,dice=>set("dice",dice))),field("Damage type",input(value.type,type=>set("type",type)))),
    field("Range",input(value.range,range=>set("range",range))),
    kind==="weapon"?check("Throwable",value.throwable,flag=>set("throwable",flag)):null,
    element("button",{type:"submit",className:"dm-primary"},"Save "+kind));
  const {close}=showDialog("Add custom "+kind,form);
  form.addEventListener("submit",event=>{
    event.preventDefault();
    if(!value.name.trim())return;
    save({...value,id:crypto.randomUUID(),system});
    close();
  });
}
export const folderDialog=system=>showDialog("Import an asset folder",referenceImporter(system));
