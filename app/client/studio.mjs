import {installWeapons} from "./table/library.mjs";
import {bound,boxForCenter,cornerScale,resizeRectangle} from "./table/map-transform.mjs";
import {FX,MAPS,MAX_FILE_BYTES,TEMPLATES,blankGrid,limit,newBoard,newEffect,newMission,newProject,normalizeProject,safeId,surroundWalls,uid} from "./project.mjs";
import {loadImage,mapAsset,dataURL} from "./map-art.mjs";
import {compileProgram,createMissionPack,importMissionPack} from "./mission-packs.mjs";
import {generateAdventure,generateStory,newAdventureSeed} from "./adventure.mjs";
import {esc,action,options} from "./ui/controls.mjs";
import {layoutInspector,missionInspector,effectInspector,creatureInspector,creatureCatalog,generationInspector} from "./ui/inspectors.mjs";
import {stageMarkup,refreshMap,layerMarkup,logoURL} from "./ui/stage.mjs";
import {folderDialog,newGameDialog,rulesDialog} from "./table/chrome.mjs";
import {mountCharacterSheet} from "./table/character-sheet.mjs";
import {mountBuilder} from "./table/builder.mjs";
import {createLayerRenderer} from "./table/map-renderer.mjs";
import {button,element,row,showDialog as openTableDialog} from "./table/dom.mjs";
import {cleanCatalog,creatureCatalog as rulesCatalog,mergeCatalogs} from "./table/library.mjs";
import {defaultSystem,settings,systems} from "./table/systems.mjs";
import {iconMarkup,iconButton} from "./table/icons.mjs";
import {chooseWeather} from "./table/map-tools.mjs";
import {aiPreference,openWelcome} from "./table/welcome.mjs";

const byId=id=>document.getElementById(id);
const stage=byId("stage"), inspector=byId("inspector"), fileInput=byId("file"), dialog=byId("dialog");
const views={
  mission:{label:"Scene",icon:"map",render:missionInspector},
  effects:{label:"Effects",icon:"spark",render:effectInspector},
  creatures:{label:"Creatures",icon:"monster",render:creatureInspector},
  generate:{label:"Generate",icon:"dice",render:generationInspector},
  layout:{label:"Client design",icon:"settings",render:layoutInspector},
};
let project=newProject(), missionId=project.missions[0].id, boardId=project.missions[0].boards[0].id;
const state={view:"mission",preview:"dm",alert:0,water:0,encounter:false,tile:1,effectType:"light",effect:"",token:"",placing:"",
  query:"",page:0,creature:"",busy:"",mapPick:"current",dirty:false,ai:aiPreference()===true,
  gen:{mode:"procedural",port:11434,model:"",models:[],prompt:"",style:"ruins",scenes:4,width:40,height:26,
    objective:"rescue",storyType:"mystery",weather:"off",mapSeed:newAdventureSeed(),storySeed:newAdventureSeed(),message:""}};
const catalogCache=new Map(),tileUndo=new Map();
let pointer,fileAction,layerPreview,modelPreview,previewRequest=0;
const renderedModels=new Set();

function view() {
  const mission=project.missions.find(item=>item.id===missionId)??project.missions[0];
  const board=mission.boards.find(item=>item.id===boardId)??mission.boards[0];
  return {project,mission,board,state,fx:board.effects.find(item=>item.id===state.effect),
    token:board.monsterTokens.find(item=>item.id===state.token),catalog:catalogCache.get(project.gameSystem??defaultSystem(project.base))??null};
}
function message(value,error=false) {
  byId("status").textContent=value;
  byId("status").title=value;
  byId("status").parentElement.classList.toggle("error",error);
}
function modified(){state.dirty=true;}
function renderRail() {
  const active=view();
  byId("workspace-meta").innerHTML=`<img src="${esc(logoURL(project))}" alt=""><div><strong>${esc(project.product)}</strong>
    <span>${esc(systems[project.gameSystem??defaultSystem(project.base)].name)}</span></div>`;
  byId("views").innerHTML=Object.entries(views).map(([id,item])=>
    action("view",`<span class="dm-icon-label">${iconMarkup(item.icon)}${item.label}</span>`,
      `class="nav-btn" data-id="${id}" aria-pressed="${id===state.view}"`)).join("");
  byId("tree").innerHTML=project.missions.map(mission=>{
    const selected=mission.id===active.mission.id;
    return action("mission",`<span aria-hidden="true">${selected?"▾":"▸"}</span> ${esc(mission.title)}`,
      `data-id="${esc(mission.id)}" aria-pressed="${selected}"`)
      +(selected?mission.boards.map(board=>action("scene",`<span class="dm-icon-label">${iconMarkup("map")}${esc(board.title)}</span>`,
        `class="scene" data-id="${esc(board.id)}" aria-pressed="${board.id===active.board.id}"`)).join("")
        +action("add-scene",`<span class="dm-icon-label">${iconMarkup("add")}Add scene</span>`,'class="new-scene"'):"");
  }).join("");
}
const chromeIcons={new:"add",open:"folder",folder:"folder",save:"save",updates:"settings",export:"export",characters:"party",
  "asset-folder":"upload",rulebooks:"book","import-pack":"upload","import-obsidian":"book",welcome:"settings","export-pack":"export","add-mission":"add"};
for(const button of document.querySelectorAll(".app-header button,.rail-footer button,.tree-head button")){
  const glyph=iconMarkup(chromeIcons[button.dataset.action]);
  if(glyph)button.innerHTML=glyph+(button.classList.contains("square")?"":esc(button.textContent.trim()));
}
function renderStage() {
  const active=view();
  layerPreview?.dispose();
  modelPreview?.dispose();modelPreview=null;renderedModels.clear();++previewRequest;
  stage.innerHTML=stageMarkup(active);
  refreshMap(active,stage);
  const overlay=stage.querySelector("#overlay");
  if(overlay&&active.board.layers?.length){
    const layerHost=element("div",{className:"dm-layer-host"});
    overlay.parentElement.insertBefore(layerHost,overlay);
    layerPreview=createLayerRenderer(layerHost);
    layerPreview.update(active.board.layers,{view:state.preview==="player"?"player":"editor"});
  }else layerPreview=null;
  if(overlay)syncModelPreview(active,overlay);
}
function renderLayers() {
  const overlay=stage.querySelector("#overlay");
  if(overlay){const active=view();overlay.innerHTML=layerMarkup(active);syncModelPreview(active,overlay);}
}
function syncModelPreview(active,overlay){
  const tokens=(active.state.preview!=="player"||active.state.encounter?active.board.monsterTokens:[])
    .filter(token=>token.display==="model").map(token=>({...token,creature:token}));
  const mark=()=>overlay.querySelectorAll("img.creature-mark").forEach(image=>image.classList.toggle("rendered-model",renderedModels.has(image.dataset.id)));
  if(modelPreview){modelPreview.update(tokens);mark();return;}
  if(!tokens.length)return;
  const request=++previewRequest;
  void import("./table/map-miniatures.mjs").then(({createMapMiniatures})=>{
    if(request!==previewRequest||!overlay.isConnected)return;
    const canvas=element("canvas",{className:"dm-map-miniatures studio-miniatures","aria-label":"Top-down 3D creature preview"});
    overlay.before(canvas);
    try{
      modelPreview=createMapMiniatures(canvas,(id,ready)=>{if(ready)renderedModels.add(id);else renderedModels.delete(id);mark();});
      modelPreview.update(tokens);
    }catch{canvas.remove();}
  });
}
function renderInspector(reset=false) {
  if(reset)inspector.scrollTop=0;
  inspector.innerHTML=views[state.view].render(view());
}
function render(reset=false) {
  renderRail();
  renderStage();
  renderInspector(reset);
}
function selectScene(mission,board) {
  missionId=mission.id;boardId=board.id;
  state.effect="";state.token="";state.placing="";state.alert=mission.alert;state.water=0;state.encounter=false;
}
function setProject(raw) {
  project=normalizeProject(raw);
  selectScene(project.missions[0],project.missions[0].boards[0]);
  state.preview="dm";state.dirty=false;state.query="";state.page=0;state.creature="";state.view="mission";
  tileUndo.clear();catalogCache.clear();
  render(true);
}
async function call(name,...args) {
  if(!window.studio)throw new Error("Open the desktop Studio to use this command.");
  const result=await window.studio[name](...args);
  if(result?.error)throw new Error(result.error);
  return result?.value;
}
function setBusy(kind) {
  state.busy=kind;
  document.body.classList.toggle("busy",!!kind);
  document.querySelectorAll(".app-header button,.rail-footer button").forEach(button=>{button.disabled=!!kind;});
}
async function work(kind,started,fn) {
  if(state.busy)return;
  setBusy(kind);
  message(started);
  if(state.view==="generate")renderInspector();
  try{await fn();}
  catch(error){message(error?.message??"The action failed.",true);}
  finally {
    setBusy("");
    if(state.view==="generate")renderInspector();
  }
}
function confirmDialog(title,description,label="Continue") {
  return showDialog(`<h2>${esc(title)}</h2><p>${esc(description)}</p><form method="dialog">
    <menu><button value="cancel" autofocus>Cancel</button><button class="accent" value="confirm">${esc(label)}</button></menu></form>`);
}
function showDialog(body) {
  dialog.innerHTML=body;
  dialog.returnValue="cancel";
  dialog.showModal();
  return new Promise(resolve=>dialog.addEventListener("close",()=>resolve(dialog.returnValue==="confirm"),{once:true}));
}
async function discardAllowed() {
  return !state.dirty||confirmDialog("Open a different project?","This project has changes you have not saved yet.","Continue without saving");
}
async function getCatalog() {
  const system=project.gameSystem??defaultSystem(project.base);
  if(catalogCache.has(system))return;
  try{catalogCache.set(system,await rulesCatalog(system,project.catalogs?.monsters));}
  catch(error){message(error.message,true);}
  if(state.view==="creatures"&&system===(project.gameSystem??defaultSystem(project.base)))renderInspector();
}
function download(name,value) {
  const url=URL.createObjectURL(new Blob([JSON.stringify(value)+"\n"],{type:"application/json"}));
  const link=document.createElement("a");
  link.href=url;link.download=name;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function pickFile(type,context) {
  fileAction={type,context};
  fileInput.accept=type==="pack"||type==="project"?".json,application/json":
    type==="model"?".glb,.gltf,.obj,.stl":type==="token"?"image/png":".png,.jpg,.jpeg,.webp,.gif";
  fileInput.value="";
  fileInput.click();
}
function stashTiles(board) {
  const history=tileUndo.get(board.id)??[];
  history.push([...board.map.tiles]);
  if(history.length>25)history.shift();
  tileUndo.set(board.id,history);
}
function eraseTileUndo(board) {tileUndo.delete(board.id);}
function updateStatusAfterMap(note){modified();render();message(note);}

async function openUpdates(){
  const about=await call("about");
  let data=await call("updates"),busy=false;
  const contents=element("div",{className:"dm-form"});
  const notice=element("p",{role:"status",className:"dm-muted"},data.notice);
  const {close}=openTableDialog("Studio updates",contents);
  async function run(name,waiting,success,input){
    if(busy)return;
    busy=true;notice.textContent=waiting;render();
    try{data=await call(name,input);notice.textContent=typeof success==="function"?success(data):success;}
    catch(error){notice.textContent=error.message;}
    finally{busy=false;render();}
  }
  function render(){
    const feed=element("input",{type:"url",value:data.feedURL??"",placeholder:"https://example.com/studio/update.json",
      maxLength:2000,disabled:busy});
    contents.replaceChildren(
      element("p",{},"DM Program Studio "+data.version+" · Made by Eric Landrum"),
      about.licenseLabel?element("p",{className:"dm-muted"},"Licensed to "+about.licenseLabel):null,
      element("p",{className:"dm-muted"},data.pending?"Version "+data.pending+" is ready. Save your project before restarting.":
        data.available?"Version "+data.available+" is available.":data.source==="github"?"Studio checks GitHub Releases and stages verified updates in the background.":data.online?"Studio checks for signed updates in the background.":
        data.canChooseChannel?"Choose the update channel file from the Studio publisher.":"Set an HTTPS address to check online."),
      data.editableFeed!==false?element("details",{},element("summary",{},"Update listing address"),
        element("label",{className:"dm-field"},element("span",{},"HTTPS address from your seller"),feed),
        button("Save address",()=>void run("updateAddress","Saving update address…","Update address saved.",feed.value),{disabled:busy})):null,
      row(
        data.canChooseChannel?button("Choose update channel",()=>void run("chooseUpdateChannel","Opening update channel…",value=>value.notice??""),{disabled:busy}):null,
        data.online?button("Check for updates",()=>void run("checkUpdate","Checking for updates…",value=>value.pending?"Update verified. Restart when ready.":value.available?"Update found.":"Studio is up to date."),{disabled:busy}):null,
        data.source!=="github"&&data.available&&!data.pending?button("Download update",()=>void run("downloadUpdate","Downloading and verifying the signed update…","Update verified and ready."),{disabled:busy}):null,
        data.source!=="github"&&(data.online||!data.canChooseChannel)?button("Install patch file",()=>void run("applyPatch","Choose and verify a signed patch…",value=>value.pending?"Update verified and ready.":""),{disabled:busy}):null),
      row(data.pending||data.channelChanged?button("Restart Studio",async()=>{
        close();
        if(state.dirty&&!await confirmDialog("Restart Studio?","Your project has unsaved changes.","Restart without saving"))return;
        try{await call("restart");}catch(error){message(error.message,true);}
      },{className:"dm-primary",disabled:busy}):null,
      data.previous&&!data.pending?button("Restore version "+data.previous,()=>void run("restoreVersion","Preparing the previous release…","Previous release ready."),{disabled:busy}):null),
      notice);
  }
  render();
}
const commands={
  welcome(){
    openWelcome(ai=>{
      state.ai=ai;
      if(!ai)state.gen.mode="procedural";
      renderInspector();
    },{studio:true});
  },
  async "import-obsidian"(){
    const {openObsidianImport}=await import("./obsidian-dialog.mjs");
    openObsidianImport(()=>project,(result,original)=>{
      if(project!==original)throw new Error("The project changed. Select the files again.");
      const added=result.project.missions[original.missions.length];
      project=result.project;
      if(added)selectScene(added,added.boards[0]);
      state.view="mission";
      catalogCache.clear();modified();render();message("Obsidian import added to the project");
    });
  },
  async characters(){
    await installWeapons(project.catalogs?.weapons);
    const panel=element("div");
    let sheet;
    openTableDialog("Characters",panel,{wide:true,onClose:()=>sheet?.dispose()});
    sheet=mountCharacterSheet(panel,{
      system:project.gameSystem??defaultSystem(project.base),getCharacters:()=>project.characters,
      save(person){
        project.characters=[...project.characters.filter(saved=>saved.id!==person.id),person];
        modified();
      },
      remove(id){project.characters=project.characters.filter(person=>person.id!==id);modified();},
    });
  },
  updates(){return work("updates","Opening updates…",openUpdates);},
  async new(){
    if(!await discardAllowed())return;
    newGameDialog({base:"universal",onSave:setup=>{
      const fresh=newProject("universal",setup.name,setup);
      fresh.tableTheme=setup.theme;
      fresh.palette={...fresh.palette,...Object.fromEntries(["background","panel","text","accent","line"].map(key=>[key,setup.theme[key]]))};
      fresh.missions[0].title=setup.name;
      setProject(fresh);message("New project ready");
    }});
  },
  "asset-folder"(){folderDialog(project.gameSystem??defaultSystem(project.base));},
  "rulebooks"(){
    const system=project.gameSystem??defaultSystem(project.base);
    function merge(next){
      project.catalogs=mergeCatalogs(project.catalogs,next);catalogCache.clear();modified();
      if(state.view==="creatures")void getCatalog();
    }
    rulesDialog(system,{addMonster:item=>merge(cleanCatalog({monsters:[item]},system)),
      addWeapon:item=>merge(cleanCatalog({weapons:[item]},system)),importCatalog:merge,getCatalog:()=>project.catalogs});
  },
  async "layer-builder"(source){
    const active=view(),art=await mapAsset(active.board,active.mission,project);
    const host=element("div");
    let editor;
    openTableDialog("Map layers",host,{wide:true,onClose:()=>editor?.dispose()});
    const history=[],future=[];
    let current=active.board;
    const config=()=>({board:current,background:dataURL(art),ratio:art.width/art.height,system:active.mission.gameSystem??project.gameSystem??defaultSystem(project.base),layerType:source?.dataset.id,ai:state.ai,
      onChange:next=>{history.push(current);future.length=0;commit(next);}});
    function commit(next){
      current=next;
      active.mission.boards=active.mission.boards.map(board=>board.id===next.id?next:board);
      modified();renderStage();editor?.update(config());
    }
    function shift(from,to){if(!from.length)return;to.push(current);commit(from.pop());}
    const container=element("div",{className:"dm-form"});
    host.append(element("div",{className:"dm-controls"},
      iconButton("undo","Undo",()=>shift(history,future),{compact:true}),
      iconButton("redo","Redo",()=>shift(future,history),{compact:true})),container);
    host.addEventListener("keydown",event=>{
      if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="z"&&!event.target.matches("input,textarea,select")){
        event.preventDefault();event.shiftKey?shift(future,history):shift(history,future);
      }
    });
    editor=mountBuilder(container,config());
  },
  "reroll-map"(){state.gen.mapSeed=newAdventureSeed();renderInspector();},
  "reroll-story"(){state.gen.storySeed=newAdventureSeed();renderInspector();},
  "preview-story"(){
    const {mission}=view();
    const draft=generateStory({...state.gen,level:mission.party.level,size:mission.party.size});
    const content=element("div",{className:"dm-form"},element("p",{},draft.brief),
      draft.scenes.map(scene=>element("details",{className:"dm-section"},element("summary",{},scene.title),
        element("blockquote",{},scene.readAloud),scene.notes.map(note=>element("p",{},note)))));
    openTableDialog(draft.title,content,{wide:true});
  },
  weather(){
    const {mission,board}=view();
    chooseWeather(board,apply=>{
      mission.boards=mission.boards.map(item=>item.id===board.id?apply(item):item);
      updateStatusAfterMap("Map weather updated");
    });
  },
  async open(){
    if(!await discardAllowed())return;
    if(!window.studio){pickFile("project");return;}
    await work("open","Opening project…",async()=>{const opened=await call("openProject");if(opened)setProject(opened);message(opened?"Project opened":"Ready");});
  },
  async folder(){
    if(!await discardAllowed())return;
    await work("open","Reading DM program folder…",async()=>{
      const opened=await call("openDMFolder");
      if(opened)setProject(opened);
      message(opened?"Project opened. Export creates a new app folder.":"Ready");
    });
  },
  async save(){
    await work("save","Saving project…",async()=>{
      const prepared=normalizeProject(project);
      const saved=window.studio?await call("saveProject",prepared):download("DM-Studio-Project.json",prepared)??"download";
      if(saved){state.dirty=false;message("Project saved");}else message("Ready");
    });
  },
  async export(){
    await work("export","Preparing scene maps and images…",async()=>{
      const payload=await compileProgram(project);
      message("Choose a folder, then keep the Studio open while it builds.");
      const result=await call("exportProgram",payload);
      if(result){byId("show-output").hidden=false;message("App created · "+result.application);}
      else message("Export cancelled");
    });
  },
  async "show-output"(){await call("showOutput");},
  "import-pack"(){pickFile("pack");},
  async "export-pack"(){
    await work("pack","Preparing Mission Pack…",async()=>{
      const data=await createMissionPack(project,view().mission.id);
      const saved=window.studio?await call("saveMissionPack",data):download(data.filename,data.pack)??"download";
      message(saved?"Mission Pack saved":"Export cancelled");
    });
  },
  view(button){
    state.view=button.dataset.id;state.placing="";
    render(true);
    if(state.view==="creatures")void getCatalog();
  },
  mission(button){
    const next=project.missions.find(item=>item.id===button.dataset.id);
    if(!next)return;
    selectScene(next,next.boards[0]);render();
  },
  scene(button){
    const {mission}=view();
    const next=mission.boards.find(item=>item.id===button.dataset.id);
    if(next){selectScene(mission,next);render();}
  },
  "add-mission"(){
    if(project.missions.length>=12)throw new Error("Each project can hold up to 12 missions.");
    const next=newMission("Mission "+(project.missions.length+1));
    project.missions.push(next);selectScene(next,next.boards[0]);state.view="mission";
    updateStatusAfterMap("Mission added");
  },
  "add-scene"(){
    const {mission}=view();
    if(mission.boards.length>=20)throw new Error("Each mission can hold up to 20 scenes.");
    const next=newBoard("Scene "+(mission.boards.length+1));
    mission.boards.push(next);selectScene(mission,next);state.view="mission";
    updateStatusAfterMap("Scene added");
  },
  async "remove-mission"(){
    if(project.missions.length<2)return;
    const {mission}=view();
    if(!await confirmDialog("Delete "+mission.title+"?","The mission and its scenes will be removed from this project.","Delete mission"))return;
    project.missions=project.missions.filter(item=>item!==mission);
    for(const board of mission.boards)eraseTileUndo(board);
    selectScene(project.missions[0],project.missions[0].boards[0]);updateStatusAfterMap("Mission removed");
  },
  async "remove-scene"(){
    const {mission,board}=view();
    if(mission.boards.length<2||!await confirmDialog("Delete "+board.title+"?","This removes its effects, creature placements, and links to this scene.","Delete scene"))return;
    mission.boards=mission.boards.filter(item=>item!==board);
    for(const item of mission.boards)item.routes=item.routes.filter(route=>route.to!==board.id);
    eraseTileUndo(board);
    selectScene(mission,mission.boards[0]);updateStatusAfterMap("Scene removed");
  },
  preview(button){state.preview=button.dataset.id;state.placing="";renderStage();if(["effects","creatures"].includes(state.view))renderInspector();},
  tile(button){state.tile=Number(button.dataset.id);renderStage();},
  walls(){
    const {board}=view();
    if(board.map.kind!=="grid")return;
    stashTiles(board);surroundWalls(board.map);modified();refreshMap(view(),stage);message("Wall edges added. Ctrl+Z undoes the last tile edit.");
  },
  async "blank-map"(){
    const {board}=view();
    if(!await confirmDialog("Replace the scene’s map?","This replaces the base map with an empty grid. It keeps your notes and placed layers.","Create blank grid"))return;
    board.map=blankGrid();eraseTileUndo(board);updateStatusAfterMap("Blank grid created");
  },
  "add-route"(){
    const {mission,board}=view();
    const target=mission.boards.find(item=>item!==board);
    if(!target)return;
    if(board.routes.length>=40)throw new Error("This scene already has 40 routes.");
    board.routes.push({to:target.id,label:"",match:"all",maxAlert:4,permissions:[]});modified();renderInspector();
  },
  "remove-route"(button){view().board.routes.splice(Number(button.dataset.index),1);modified();renderInspector();},
  "tool-up"(button){shiftTool(Number(button.dataset.index),-1);},
  "tool-down"(button){shiftTool(Number(button.dataset.index),1);},
  logo(){pickFile("logo");},
  "logo-reset"(){project.logo="";updateStatusAfterMap("Template logo restored");},
  "map-upload"(){pickFile("map",view().board);},
  "fx-upload"(){pickFile("fx",view().fx);},
  "token-upload"(){pickFile("token",view().token);},
  "token-model"(){pickFile("model",view().token);},
  "token-model-reset"(){const {token}=view();if(token){token.model=null;updateStatusAfterMap("Built-in model selected");}},
  "token-reset"(){const {token}=view();if(token){token.asset="";updateStatusAfterMap("Catalog PNG restored");}},
  "place-fx"(){beginPlacement("fx");},
  "pick-fx"(button){state.effect=button.dataset.id;state.placing="";renderLayers();renderInspector();},
  "delete-fx"(){
    const {board,fx}=view();
    if(fx){board.effects=board.effects.filter(item=>item!==fx);state.effect="";updateStatusAfterMap("Effect removed");}
  },
  "place-token"(){beginPlacement("token");},
  "pick-creature"(button){state.creature=button.dataset.id;state.placing="";renderInspector();renderStage();},
  "pick-token"(button){state.token=button.dataset.id;state.placing="";renderLayers();renderInspector();},
  "delete-token"(){
    const {board,token}=view();
    if(token){board.monsterTokens=board.monsterTokens.filter(item=>item!==token);state.token="";updateStatusAfterMap("Creature removed");}
  },
  "catalog-prev"(){state.page=Math.max(0,state.page-1);refreshCatalog();},
  "catalog-next"(){state.page++;refreshCatalog();},
  async models(){
    await work("models","Checking Ollama on this PC…",async()=>{
      state.gen.models=await call("listModels",state.gen.port);
      if(!state.gen.models.includes(state.gen.model))state.gen.model=state.gen.models[0]??"";
      state.gen.message=state.gen.models.length?"Choose a model and write a brief.":"Ollama is running. Install a model, then refresh the list.";
      message(state.gen.models.length+" local models found");
    });
  },
  "generate-mission"(){return generate("mission");},
  "generate-map"(){return generate("map");},
  async "cancel-generate"(){await call("cancelGeneration");},
};
function shiftTool(index,offset) {
  const tools=project.layout.tools;
  if(index<0||index+offset<0||index+offset>=tools.length)return;
  [tools[index],tools[index+offset]]=[tools[index+offset],tools[index]];
  modified();renderStage();renderInspector();
}
function beginPlacement(kind) {
  state.placing=state.placing===kind?"":kind;
  state.preview="dm";renderStage();renderInspector();
}
function refreshCatalog() {
  const list=byId("catalog-list");
  if(list)list.innerHTML=creatureCatalog(view());
}
async function generate(purpose) {
  const {mission,board}=view();
  if(purpose==="mission"&&project.missions.length>=12)throw new Error("This project already has 12 missions.");
  if(purpose==="map"&&!await confirmDialog("Replace "+board.title+"’s map?","The scene keeps its story and existing placements. The generator adds furnishings, lights, and encounter tokens.","Generate replacement"))return;
  const request={...state.gen,mode:state.ai?state.gen.mode:"procedural",system:mission.gameSystem??project.gameSystem,setting:mission.gameSetting??project.gameSetting,
    style:state.gen.style||settings[project.gameSetting].style,purpose,level:mission.party.level,size:mission.party.size};
  await work("generate",request.mode==="ollama"?"Generating with a local model…":"Building a connected map…",async()=>{
    state.gen.message="";
    const result=request.mode==="ollama"?await call("generate",request):
      generateAdventure(request,await rulesCatalog(request.system,project.catalogs?.monsters));
    if(purpose==="map"){
      const generated=result.mission.boards[0];
      const singleton=new Set(["grid","weather"]), prior=new Set(board.layers.map(item=>item.type));
      Object.assign(board,{map:generated.map,partyStart:generated.partyStart??board.partyStart,
        grid:generated.layers.some(layer=>layer.type==="grid")?false:board.grid,
        layers:[...board.layers,...generated.layers.filter(layer=>!singleton.has(layer.type)||!prior.has(layer.type))],
        monsterTokens:[...board.monsterTokens,...generated.monsterTokens].slice(0,100)});
      eraseTileUndo(board);
    }
    else {project.missions.push(result.mission);selectScene(result.mission,result.mission.boards[0]);}
    state.gen.message=result.warnings.join(" ")||"Draft ready. Edit scene text and routes under Scene.";
    updateStatusAfterMap(purpose==="map"?"Generated map ready":"Generated mission ready");
  });
}
document.addEventListener("click",event=>{
  const button=event.target.closest("button[data-action]");
  if(!button||button.disabled||(state.busy&&button.dataset.action!=="cancel-generate"))return;
  const fileMenu=button.closest(".studio-file-menu");
  if(fileMenu)fileMenu.open=false;
  Promise.resolve().then(()=>commands[button.dataset.action]?.(button)).catch(error=>message(error.message,true));
});

function editField(input) {
  const path=input.dataset.field;
  if(!path||state.busy)return;
  const [scope,...parts]=path.split(".");
  const active=view();
  if(path==="editor.mapPick"){
    const entry=MAPS.find(item=>item.id===input.value);
    if(!entry)return;
    void confirmDialog("Use "+entry.label+"?","The selected map will replace this scene’s base artwork.","Use template map").then(approved=>{
      if(approved){active.board.map={kind:"builtin",id:entry.id};eraseTileUndo(active.board);updateStatusAfterMap("Template map selected");}
      else input.value="current";
    });
    return;
  }
  if(scope==="route"){
    const route=active.board.routes[parts[0]];
    if(route){
      route.permissions=route.permissions.filter(value=>value!==parts[1]);
      if(input.checked)route.permissions.push(parts[1]);
      modified();
    }
    return;
  }
  const root={project,mission:active.mission,board:active.board,fx:active.fx,token:active.token,editor:state,gen:state.gen}[scope];
  if(!root)return;
  const key=parts.pop();
  const obj=parts.reduce((current,part)=>current?.[part],root);
  if(!obj||!Object.hasOwn(obj,key))return;
  let value=input.type==="checkbox"?input.checked:input.value;
  if(typeof obj[key]==="number"){
    if(value==="")return;
    value=Number(value);
    if(!Number.isFinite(value))return;
    value=limit(value,input.min?Number(input.min):-Infinity,input.max?Number(input.max):Infinity);
  }
  obj[key]=value;
  if(scope!=="editor"&&scope!=="gen")modified();
  if(path==="editor.query"){state.page=0;refreshCatalog();return;}
  if(path==="gen.mode"){renderInspector();return;}
  if(scope==="token"&&(key==="display"||key==="figure")){
    if(key==="figure"){active.token.model=null;active.token.display="model";}
    renderInspector();renderLayers();return;
  }
  if(scope==="fx"||scope==="token"||["editor.water","editor.encounter","editor.alert"].includes(path)){
    if(path==="editor.alert"&&state.view==="layout")renderStage();else renderLayers();
    return;
  }
  if(path==="board.map.style"||path==="board.grid"||path==="board.fog.enabled"||scope==="project"||path.endsWith(".title"))renderStage();
  if(path==="project.product"||path.endsWith(".title"))renderRail();
}
document.addEventListener("input",event=>{if(event.target.matches('input:not([type="checkbox"]),textarea'))editField(event.target);});
document.addEventListener("change",event=>{if(event.target.matches('select,input[type="checkbox"]'))editField(event.target);});

function pruneAssets(draft) {
  const used=new Set([draft.logo]);
  for(const mission of draft.missions)for(const board of mission.boards){
    used.add(board.map.asset);
    for(const item of [...board.effects,...board.monsterTokens])used.add(item.asset);
  }
  draft.assets=draft.assets.filter(asset=>used.has(asset.id));
  return draft;
}
function acceptDraft(draft,notice) {
  project=normalizeProject(pruneAssets(draft));modified();render();message(notice);
}
fileInput.addEventListener("change",()=>{
  const file=fileInput.files[0],task=fileAction;
  if(!file||!task)return;
  void work("file","Reading "+file.name+"…",async()=>{
    if(task.type==="project"){
      if(file.size>MAX_FILE_BYTES)throw new Error("This project file exceeds 360 MB.");
      setProject(JSON.parse(await file.text()));message("Project opened");return;
    }
    const draft=structuredClone(project), active=view();
    if(task.type==="pack"){
      if(project.missions.length>=12)throw new Error("The project already has 12 missions.");
      const added=await importMissionPack(file,project.base);
      draft.missions.push(added.mission);draft.assets.push(...added.assets);
      project=normalizeProject(pruneAssets(draft));
      selectScene(project.missions.at(-1),project.missions.at(-1).boards[0]);state.view="mission";
      updateStatusAfterMap("Mission Pack imported");return;
    }
    if(task.type==="model"){
      const token=active.board.monsterTokens.find(item=>item.id===task.context?.id);
      if(!token)throw new Error("Select the creature again.");
      const {importModel}=await import("./table/model-import.mjs");
      token.model=await importModel(file);token.display="model";updateStatusAfterMap("Creature model imported");return;
    }
    const image=await loadImage(file);
    if(task.type==="token"&&image.mime!=="image/png")throw new Error("Choose a transparent PNG for this creature.");
    if(task.type==="map"&&!await confirmDialog("Use this image as the map?","The base map is replaced. Scene notes and placed layers are kept.","Replace map")){message("Import cancelled");return;}
    const board=draft.missions.find(item=>item.id===active.mission.id)?.boards.find(item=>item.id===active.board.id);
    draft.assets.push(image);
    switch(task.type){
      case "logo":draft.logo=image.id;break;
      case "map":board.map={kind:"image",asset:image.id};break;
      case "fx": {
        const fx=board.effects.find(item=>item.id===task.context?.id);
        if(!fx)throw new Error("Select the effect again.");
        fx.asset=image.id;break;
      }
      case "token": {
        const token=board.monsterTokens.find(item=>item.id===task.context?.id);
        if(!token)throw new Error("Select the creature again.");
        token.asset=image.id;break;
      }
    }
    acceptDraft(draft,"Image imported");
    if(task.type==="map")eraseTileUndo(board);
  });
});

function coordinate(surface,event) {
  const rect=surface.getBoundingClientRect();
  return [limit((event.clientX-rect.left)/rect.width*100,0,100),limit((event.clientY-rect.top)/rect.height*100,0,100)];
}
function position(item,kind,x,y) {
  const centered=kind==="token"||item.kind==="light";
  item.x=limit(x,0,centered?100:100-item.width);
  item.y=limit(y,0,centered?100:100-item.height);
}
function paint(board,x,y,previous) {
  const map=board.map;
  const col=Math.min(map.width-1,Math.floor(x*map.width/100));
  const row=Math.min(map.height-1,Math.floor(y*map.height/100));
  const [fromX,fromY]=previous??[col,row];
  const distance=Math.max(1,Math.abs(col-fromX),Math.abs(row-fromY));
  for(let i=0;i<=distance;i++){
    const nextX=Math.round(fromX+(col-fromX)*i/distance),nextY=Math.round(fromY+(row-fromY)*i/distance);
    map.tiles[nextY*map.width+nextX]=state.tile;
  }
  refreshMap(view(),stage);modified();
  return [col,row];
}
function putOnMap(active,x,y) {
  const {board,catalog}=active;
  if(state.placing==="fx"){
    if(board.effects.length>=60)throw new Error("This scene already has 60 placed effects.");
    const fx=newEffect(state.effectType);
    position(fx,"fx",fx.kind==="light"?x:x-fx.width/2,fx.kind==="light"?y:y-fx.height/2);
    board.effects.push(fx);state.effect=fx.id;
  }else{
    if(board.monsterTokens.length>=100)throw new Error("This scene already has 100 placed creatures.");
    const creature=catalog?.find(item=>item.id===state.creature);
    if(!creature)throw new Error("Choose a creature first.");
    const size={Tiny:3,Small:5,Medium:7,Large:10,Huge:15,Gargantuan:20}[creature.size]??7;
    const token={id:uid(),creatureId:creature.id,label:creature.name,x,y,size,asset:""};
    board.monsterTokens.push(token);state.token=token.id;
  }
  state.placing="";updateStatusAfterMap("Placed on "+board.title);
}
stage.addEventListener("pointerdown",event=>{
  const surface=event.target.closest(".map-surface.interactive");
  if(!surface||state.busy||pointer||event.button!==0)return;
  const active=view(),[x,y]=coordinate(surface,event);
  if(state.placing){
    try{putOnMap(active,x,y);}catch(error){message(error.message,true);}
    return;
  }
  const mark=event.target.closest(".mark");
  if(mark){
    const kind=mark.dataset.layer;
    const item=(kind==="fx"?active.board.effects:active.board.monsterTokens).find(item=>item.id===mark.dataset.id);
    if(!item)return;
    if(kind==="fx")state.effect=item.id;
    else state.token=item.id;
    const corner=event.target.closest("[data-resize-corner]")?.dataset.resizeCorner;
    const rect=surface.getBoundingClientRect();
    const ratio=rect.width/rect.height;
    let box;
    if(corner){
      if(item.kind==="light"||kind==="token"){
        const extent=kind==="token"?item.size:item.lighting.size+2*item.lighting.spread;
        box=boxForCenter(item.x,item.y,extent,extent*ratio);
      }else box={x:item.x,y:item.y,width:item.width,height:item.height};
    }
    pointer={id:event.pointerId,surface,kind,item,dx:item.x-x,dy:item.y-y,x,y,corner,box,ratio,
      original:corner?structuredClone(item):null};
    renderLayers();
  }else if(state.view==="mission"&&active.board.map.kind==="grid"){
    stashTiles(active.board);
    pointer={id:event.pointerId,surface,kind:"tile",board:active.board,previous:paint(active.board,x,y)};
  }else return;
  surface.setPointerCapture(event.pointerId);
  event.preventDefault();
});
stage.addEventListener("pointermove",event=>{
  if(!pointer||event.pointerId!==pointer.id)return;
  const [x,y]=coordinate(pointer.surface,event);
  if(pointer.kind==="tile")pointer.previous=paint(pointer.board,x,y,pointer.previous);
  else {
    const {item,kind,corner,original,box,ratio}=pointer;
    if(!corner)position(item,kind,x+pointer.dx,y+pointer.dy);
    else if(kind==="token"||item.kind==="light"){
      const scale=cornerScale(box,corner,x-pointer.x,y-pointer.y,ratio);
      if(kind==="token")item.size=bound(original.size*scale,2,30);
      else item.lighting={...original.lighting,size:bound(original.lighting.size*scale,.4,15),
        spread:bound(original.lighting.spread*scale,0,50)};
    }else Object.assign(item,resizeRectangle(box,corner,x-pointer.x,y-pointer.y));
    modified();renderLayers();
  }
});
function finishPointer(event) {
  if(pointer?.id!==event.pointerId)return;
  const kind=pointer.kind;
  pointer=null;
  if(kind!=="tile")renderInspector();
}
stage.addEventListener("pointerup",finishPointer);
stage.addEventListener("pointercancel",finishPointer);
stage.addEventListener("lostpointercapture",finishPointer);

document.addEventListener("keydown",event=>{
  if(event.key==="Escape"&&state.placing&&!dialog.open){state.placing="";renderStage();renderInspector();}
  if(!(event.ctrlKey||event.metaKey)||state.busy||dialog.open)return;
  if(event.key.toLowerCase()==="s"){event.preventDefault();void commands.save();}
  if(event.key.toLowerCase()!=="z"||event.target.closest("input,textarea,select")||state.view!=="mission")return;
  const {board}=view(),previous=tileUndo.get(board.id)?.pop();
  if(previous&&board.map.kind==="grid"){
    event.preventDefault();board.map.tiles=previous;modified();refreshMap(view(),stage);message("Last tile edit undone");
  }
});

render();
if(aiPreference()===null)commands.welcome();

if(window.studio){
  const mac=window.studio.platform==="darwin";
  const platformNames={darwin:"Mac",linux:"Linux",win32:"Windows"};
  const platform=platformNames[window.studio.platform];
  document.querySelector('[data-action="export"]').textContent=platform?"Export "+platform+" app":"Export app";
  document.querySelector('[data-action="save"]').title=mac?"Save project (⌘S)":"Save project (Ctrl+S)";
  if(mac){
    const openApp=document.querySelector('[data-action="folder"]');
    openApp.textContent="Open DM app or folder";
    openApp.title="Open a Mac export or DM program folder";
  }
  void call("about").then(info=>{byId("release-version").textContent=" · v"+info.version;}).catch(()=>{});
  window.studio.onUpdateReady?.(version=>{
    const ready=byId("update-ready");
    ready.textContent="Review update "+version;
    ready.hidden=false;
  });
}
