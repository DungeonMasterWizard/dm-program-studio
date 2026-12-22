import {readFile,writeFile,mkdir,cp} from "node:fs/promises";
import {join,dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {extractFile} from "@electron/asar";
import {patchTableConsole} from "./table-patch.mjs";
import {patchEffectTransform} from "./effect-transform.mjs";
import {patchPlayerShell} from "./player-shell-patch.mjs";
import {IMAGE_EXTENSIONS,MAX_ASSET_BYTES,normalizeProject,safeId,validateAsset} from "../client/project.mjs";

const here=dirname(fileURLToPath(import.meta.url));
export const runtimeVersion="2.7.0";
function change(source,old,replacement,label=old) {
  if(typeof old==="string"){
    const at=source.indexOf(old);
    if(at<0||source.indexOf(old,at+old.length)>=0)throw new Error("Template patch could not locate "+label.slice(0,100)+".");
    return source.slice(0,at)+replacement+source.slice(at+old.length);
  }
  if(!old.test(source))throw new Error("Template patch could not locate "+label+".");
  return source.replace(old,replacement);
}
function section(source,start,end,transform) {
  const a=source.indexOf(start),b=source.indexOf(end,a+1);
  if(a<0||b<0)throw new Error("Template is missing "+start+".");
  return source.slice(0,a)+transform(source.slice(a,b))+source.slice(b);
}

function patchToolbar(text) {
  const start='    z.jsxs("nav",{className:"workbench-tabs and-map-toolbar"';
  const a=text.indexOf(start);
  const b=text.indexOf('    mode==="stage"&&stageControls,',a);
  if(a<0||b<0)throw new Error("Template is missing the map toolbar.");
  let toolbar=text.slice(a,b).trim().replace(/,$/,"");
  for(const [id,label] of [["stage","Map controls"],["fog","Fog of war"],["erase","Erase pen"],["lights","Lights"],["objects","Place effects"],["grid","Grid"]]) {
    toolbar=change(toolbar,'children:"'+label+'"','"data-studio-tool":"'+id+'",children:studioToolLabel("'+id+'","'+label+'")',label);
  }
  toolbar=change(toolbar,'      extra,',
    '      z.jsx(B,{small:true,"data-studio-tool":"creatures","aria-pressed":mode==="creatures",disabled:!canDraw,onClick:()=>choose("creatures"),children:studioToolLabel("creatures","Creatures")}),\n      extra,');
  text=text.slice(0,a)+'    studioProject.layout.toolbar==="top"&&studioToolbar,\n'+text.slice(b);
  text=change(text,'  const [mode,setMode]=h.useState(null);',`  const [mode,setMode]=h.useState(null);\n  const [creatureDraft,setCreatureDraft]=h.useState(null);`);
  text=change(text,'    const nextMode=mode===next?null:next;','    const nextMode=mode===next?null:next;\n    setCreatureDraft(null);');
  text=change(text,'  const overlay=paint||objectPaint||pins||',`  const tokens=board.monsterTokens??[];
  function updateToken(id,patch) {
    updateBoard(current=>({...current,monsterTokens:(current.monsterTokens??[]).map(token=>token.id===id?{...token,...patch}:token)}));
  }
  function addToken(x,y) {
    if(!creatureDraft||tokens.length>=100)return;
    const token={id:crypto.randomUUID(),creatureId:creatureDraft.id,label:creatureDraft.name,x,y,size:7,asset:""};
    updateBoard(current=>({...current,monsterTokens:[...(current.monsterTokens??[]),token]}));
    select(token.id);
    setCreatureDraft(null);
  }
  const creaturePins=mode==="creatures"&&canDraw?z.jsx(MapEffectPins,{
    effects:tokens.map(token=>({...token,kind:"light",lighting:{},name:token.label,color:"#efd48a"})),
    selection:selected,choose:select,place:creatureDraft?addToken:null,
    move:(id,x,y)=>updateToken(id,{x:packNumber(x,0,100,50),y:packNumber(y,0,100,50)}),
  }):null;
  const overlay=creaturePins||paint||objectPaint||pins||`);
  text=change(text,'  return z.jsxs(z.Fragment,{children:[\n    studioProject.layout.toolbar==="top"',
    '  const studioToolbar='+toolbar+';\n  return z.jsxs(z.Fragment,{children:[\n    studioProject.layout.toolbar==="top"');
  text=change(text,'    renderMap({',
    `    mode==="creatures"&&z.jsx(StudioCreatureTools,{tokens,selection:selected,choose:select,place:setCreatureDraft,draft:creatureDraft,update:updateToken,
      remove:id=>{updateBoard(current=>({...current,monsterTokens:(current.monsterTokens??[]).filter(token=>token.id!==id)}));select("");},
    }),
    renderMap({`);
  const tail='    }),\n  ]});\n}\n\n';
  const t=text.lastIndexOf(tail);
  if(t<0)throw new Error("Template is missing the map render function.");
  return text.slice(0,t)+tail.replace('    }),','    }),\n    studioProject.layout.toolbar==="bottom"&&studioToolbar,')+text.slice(t+tail.length);
}

async function patchConsole(source,base) {
  const logo="AndromedaLogo";
  source='import studioProject from "./studio-project.mjs";\nimport {makePlayerViewport} from "./studio-player-zoom.mjs";\nimport {studioCleanTokens} from "./studio-creature-data.mjs";\nimport {makePlayerWindowUI} from "./player-window-ui.mjs";\n'+source;
  source=change(source,'    campaigns: [],','    campaigns: [...studioMissions],');
  source=section(source,'  Ei = () =>','function Oi(',chunk=>change(chunk,'    assets: [],','    assets: [...studioProject.assets],'));
  source=section(source,'function Mi(e)','var Ni =',chunk=>change(chunk,
    'let t = Ci.find((t) => t.id === e),',
    'let t = studioProject.assets.find(asset=>asset.id===e)??Ci.find(asset=>asset.id===e),'));
  source=section(source,'function '+logo+'(','function LiveBrushTabs',chunk=>
    change(chunk,'src:"/andromeda-logo.jpg",','src:studioProject.logo||"/studio-mark.svg",').replace("Stargate Andromeda emblem","DM program emblem"));
  source=section(source,'function LiveBrushTabs','function useEffectOutline',chunk=>
    change(change(chunk,'"data-brush":kind,','"data-brush":kind,"data-studio-tool":kind,'),'true}),name]','true}),studioToolLabel(kind,name)]'));
  source=patchEffectTransform(source,{change,section});
  source=section(source,'function MapWorkbench','function Ui(',patchToolbar);
  source=section(source,'function Hi({','function erasePaint',chunk=>{
    chunk=change(chunk,'  boardOverride,','  boardOverride,\n  studioTokensActive=false,');
    return change(chunk,'      u?.enabled &&','      z.jsx(StudioCreatureLayer,{tokens:o.board?.monsterTokens,visible:!r||studioTokensActive}),\n      u?.enabled &&');
  });
  source=section(source,'function Li({board','const penTextures',chunk=>{
    chunk=change(chunk,'effects=true,floodPreview,previewEffectId})','effects=true,floodPreview,previewEffectId,studioTokensActive=false})');
    return change(chunk,'      board.fog.enabled&&','      z.jsx(StudioCreatureLayer,{tokens:board.monsterTokens,visible:!player||studioTokensActive}),\n      board.fog.enabled&&');
  });
  source=section(source,'function packBoard','function rasterBytesMatch',chunk=>
    change(chunk,'    encounters:packEncounters(value.encounters),',
      '    encounters:packEncounters(value.encounters),\n    hints:Array.isArray(value.hints)?value.hints.slice(0,3).map(hint=>packText(hint,1000)):[],\n    monsterTokens:studioCleanTokens(value.monsterTokens).map(token=>({...token,asset:resolveAsset(token.asset)})),'));
  source=section(source,'function CustomRunConsole','function RouteEditor',chunk=>change(chunk,
    '        exits.length>0&&','        z.jsx(StudioHints,{hints:board.hints},board.id),\n        exits.length>0&&'));
  source=section(source,'async function saveMissionPack','function MissionPackTools',chunk=>{
    chunk=change(chunk,'[board.asset,...board.effects.map(effect=>effect.asset)]','[board.asset,...board.effects.map(effect=>effect.asset),...(board.monsterTokens??[]).map(token=>token.asset)]');
    return change(chunk,'    const blob=await ji(asset.id);','    const baked=studioProject.assets.find(item=>item.id===asset.id);\n    const blob=baked?await fetch(baked.url).then(response=>response.ok?response.blob():null):await ji(asset.id);');
  });
  source=section(source,'const defaultDisplay=','function validateDisplayState',chunk=>
    change(chunk,'mission:originalMissionId','mission:studioDefaultMission'));
  const player=await readFile(join(here,"player-display.js"),"utf8");
  source=section(source,'function PlayerDisplay({','function DisplayControls',()=>player+"\n");
  source=section(source,'function DesktopApp({player})','const playerWindowRequested=',chunk=>{
    chunk=change(chunk,'useProtectedState(bi,validateWorkshop,Ei','useProtectedState(bi,validateStudioWorkshop,Ei');
    chunk=change(chunk,/  const selected=workshop\.data\?\.campaigns\.some[^\n]+;/,
      '  const selected=workshop.data?.campaigns.some(mission=>mission.id===ui.mission)?ui.mission:studioDefaultMission;','mission selection');
      chunk=change(chunk,'  const run=stock?campaign.data?.run:customRunState(mission);','  const run=stock?campaign.data?.run:mission?customRunState(mission):null;');
      chunk=change(chunk,'item.id===run.scene);','item.id===run?.scene);');
      chunk=change(chunk,'workshop.data?.party:mission.party);','workshop.data?.party:mission?.party);');
      chunk=change(chunk,':mission.title||"Untitled mission";',':mission?.title||"Untitled mission";');
      chunk=change(chunk,'                z.jsx("option",{value:originalMissionId,children:"The Last Human Door"}),',
        '');
    chunk=change(chunk,'    combatStore.setData(current=>({...current,[id]:combatReducer(current[id]??emptyCombat,action)}));',
      `    combatStore.setData(current=>{
      const previous=current[id]??emptyCombat;
      const next=combatReducer(previous,action);
      return {...current,[id]:{...next,studioMap:next.round?(previous.round?previous.studioMap:stockMap??board?.id):null}};
    });`);
    chunk=change(chunk,'display:display.data,workshop:workshop.data,campaign:campaign.data,',
      'display:display.data,workshop:workshop.data,campaign:campaign.data,combat:combatStore.data,');
    chunk=change(chunk,'snapshot:snapshotDisplay(display.data.source,workshop.data,campaign.data),follow',
      'snapshot:studioSnapshot(display.data.source,workshop.data,campaign.data,combatStore.data),follow');
    chunk=chunk.replaceAll('children:"Stargate: Andromeda DM"','children:studioProject.product');
    chunk=change(chunk,'onClick:openEncounter,children:combat.round','"data-studio-action":"encounters",onClick:openEncounter,children:combat.round');
    chunk=change(chunk,'onClick:()=>setSoundboard(value=>!value),children:"Soundboard"',
      '"data-studio-action":"sound",onClick:()=>setSoundboard(value=>!value),children:"Soundboard"');
    return chunk;
  });
  const extra=await readFile(join(here,"console-additions.js"),"utf8");
  source=change(source,'const playerWindowRequested=','const StudioBrandLogo='+logo+';\n'+extra+'\nconst playerWindowRequested=');
  source=section(source,'const missionPackFormat=','function MissionPackTools',chunk=>chunk
    .replace('const missionPackFormat="stargate-andromeda-mission";','const missionPackFormat="dm-studio-mission";')
    .replace('data?.format!==missionPackFormat','![missionPackFormat,"stargate-andromeda-mission","star-wars-dm-mission"].includes(data?.format)')
    .replaceAll('Andromeda Mission Pack','DM Studio Mission Pack').replaceAll('.andromeda-mission.json','.dmstudio-mission.json')
    .replace('alert:integerLevel(input.alert),party:partySettings(input.party),boards','alert:integerLevel(input.alert),party:partySettings(input.party),gameSystem:input.gameSystem,gameSetting:input.gameSetting,tableTheme:input.tableTheme,boards'));
  return patchTableConsole(source.replaceAll('name:"Andromeda pulse"','name:"Relay pulse"').replaceAll('name:"Ether City tension"','name:"Exploration tension"'),base,{change,section});
}

function themeCss(project) {
  const {palette:p,layout:l}=project;
  const grid=l.sidebar==="left"?'"side map" "detail detail"':l.sidebar==="below"?'"map" "side" "detail"':'"map side" "detail detail"';
  const cols=l.sidebar==="left"?l.sidebarWidth+'px minmax(0,1fr)':l.sidebar==="below"?'minmax(0,1fr)':'minmax(0,1fr) '+l.sidebarWidth+'px';
  const stockAreas=l.sidebar==="left"?'"route route" "controls center"':l.sidebar==="below"?'"route" "center" "controls"':'"route route" "center controls"';
  const tools=l.tools.map((tool,index)=>'.and-map-toolbar [data-studio-tool="'+tool.id+'"]{order:'+index+';'+(tool.visible?'':'display:none!important;')+'}').join("\n");
  const actions=Object.entries(l.show).filter(([,visible])=>!visible).map(([id])=>'.and-command-row [data-studio-action="'+id+'"]{display:none}').join("\n");
  return [
    ':root{--background:'+p.background+';--panel:'+p.panel+';--text:'+p.text+';--gold:'+p.accent+
      ';--teal:'+p.accent+';--border:'+p.line+';--border-strong:'+p.line+';--radius:'+l.corners+'px}',
    'body,.player-surface{background:'+p.background+';color:'+p.text+';font-size:'+(14*l.font/100).toFixed(2)+'px}',
    '.and-command,.desktop-switcher,.and-display-strip,.player-head,.map-head,.workbench-tabs,.workbench-controls,.and-live-deck,.and-more>div{background:'+p.panel+';border-color:'+p.line+';color:'+p.text+'}',
    '.panel,.studio-panel,.and-advanced,.and-encounter,.and-live-encounters,.and-custom-alert,.modal,.read-aloud{background:'+p.panel+';border-color:'+p.line+';color:'+p.text+';border-radius:'+l.corners+'px}',
    '.and-run-heading h1,.desktop-brand,.and-mission-select select,.player-head strong,.and-display-status strong,.read-aloud blockquote{color:'+p.text+'}',
    '.eyebrow,.map-head .eyebrow,.and-run-heading .eyebrow,.and-advanced>summary{color:'+p.accent+'}',
    'input:not([type=checkbox]),select,textarea{background:'+p.background+';border-color:'+p.line+';color:'+p.text+'}',
    '.btn-secondary,.btn-ghost{background:'+p.panel+';border-color:'+p.line+';color:'+p.text+';box-shadow:none}',
    '.btn-secondary:hover:not(:disabled),.btn[aria-pressed=true]{background:color-mix(in srgb,'+p.accent+' 19%,'+p.panel+');border-color:'+p.accent+';color:'+p.text+'}',
    '.btn-primary,.btn-primary:hover:not(:disabled){background:'+p.accent+';border-color:'+p.accent+';color:#0a1017}',
    ':focus-visible{outline-color:'+p.accent+'}',
    '.and-map-toolbar{display:flex;flex-wrap:wrap;gap:'+(l.density==="compact"?"3px":"6px")+'}',
    l.density==="compact"?'.and-command-row .btn,.and-map-toolbar .btn{min-height:25px;padding:3px 6px}.and-run-grid{gap:7px}':'',
    project.logo?'.andromeda-logo,.empire-patch{clip-path:none}':'',
    '@media(min-width:851px){.and-run-grid{grid-template-columns:'+cols+';grid-template-areas:'+grid+'}.and-run-grid>.map-panel{grid-area:map}.and-run-grid>.and-run-sidebar{grid-area:side}.and-run-grid>.and-run-detail{grid-area:detail}'+
      '.and-run-shell .workspace-grid{grid-template-columns:'+cols+';grid-template-areas:'+stockAreas+'}.and-run-shell .workspace-grid .route-column{position:static;display:flex;flex-wrap:wrap;align-items:center;gap:6px}.and-run-shell .route-column .route-card{flex:1 0 150px}}',
    tools,actions,
  ].join("\n");
}

function prepareShell(source,base) {
  source=change(source,"app.setName('Stargate: Andromeda DM');","const {productName:product,studioProjectId} = require('./package.json');\napp.setName(product);");
  source=change(source,"title:player ? 'Stargate: Andromeda DM · Player View' : 'Stargate: Andromeda DM',","title:player ? product+' · Player View' : product,");
  source=source.replaceAll("dialog.showErrorBox('Stargate: Andromeda DM',","dialog.showErrorBox(product,");
  source=change(source,"open Stargate Andromeda DM.exe from that folder.","open the executable from that folder.");
  if(base==="starwars") {
    source=source.replaceAll("ether-app","starwars-app").replace("const host = 'ether';","const host = 'starwars';").replace("//ether/","//starwars/");
    source=source.replace("'Campaign Data'","'Star Wars Data'");
    source=change(source,"protocol, screen, session}","protocol, screen, session, shell}");
    source=change(source,"let mainWindow;",`const allowedReferences = new Set([
  "https://sw5e.com/rules/phb","https://sw5e.com/rules/snv","https://sw5e.com/rules/wh","https://sw5e.com/rules/sotg","https://sw5e.com/assets",
]);
let mainWindow;`);
    source=change(source,"      playerWindow.focus();\n    }","      playerWindow.focus();\n    } else if (allowedReferences.has(url)) void shell.openExternal(url).catch(()=>{});");
  }
  if(base==="universal")source=source.replaceAll("ether-app","dm-tabletop-app").replace("const host = 'ether';","const host = 'table';")
    .replace("//ether/","//table/").replace("'Campaign Data'","'Game Data'");
  source=change(source,"const profile = path.join(path.dirname(app.getPath('exe')),",`const profile = process.platform === 'darwin'
      ? path.join(app.getPath('appData'), 'DM Studio Campaigns', studioProjectId)
      : path.join(path.dirname(app.getPath('exe')),`);
  source=change(source,"'Extract the entire app folder to a writable location and open the executable from that folder.'",`process.platform === 'darwin'
      ? 'Could not open live saves in Library/Application Support/DM Studio Campaigns.'
      : 'Extract the entire app folder to a writable location and open the executable from that folder.'`);
  source=change(source,"  win.removeMenu();","  if (process.platform !== 'darwin') win.removeMenu();");
  source=change(source,"    mainWindow=createWindow();",`    if (process.platform === 'darwin') Menu.setApplicationMenu(Menu.buildFromTemplate([
      {role:'appMenu'},{role:'editMenu'},{role:'windowMenu'},
    ]));
    mainWindow=createWindow();`);
  const patched=change(patchPlayerShell(source),"dialog, ipcMain, net,","dialog, ipcMain, Menu, net,");
  return change(change(change(patched,
    "const {installPlayerWindowControls,registerPlayerWindowIPC} = require('./player-window.cjs');",
    "const {installPlayerWindowControls,registerPlayerWindowIPC} = require('./player-window.cjs');\nconst {registerTableIPC} = require('./table-ipc.cjs');"),
    "...(player?{preload:path.join(__dirname,'player-preload.cjs')}:{})",
    "preload:path.join(__dirname,player?'player-preload.cjs':'table-preload.cjs')"),
    "    registerPlayerWindowIPC(ipcMain);","    registerPlayerWindowIPC(ipcMain);\n    registerTableIPC(()=>mainWindow,home);");
}

export async function integrateRuntime(appDir,templatesDir,payload) {
  const project=normalizeProject(payload?.project);
  if(!Array.isArray(payload.built)||payload.built.length!==project.missions.length)throw new Error("The project maps are incomplete.");
  const assets=new Map(),missions=[];
  for(const [i,bundle] of payload.built.entries()){
    const expected=project.missions[i];
    if(bundle?.mission?.id!==expected.id||!Array.isArray(bundle.mission.boards)||bundle.mission.boards.length!==expected.boards.length
      ||bundle.mission.boards.some((board,j)=>board?.id!==expected.boards[j].id)||!Array.isArray(bundle.assets)||bundle.assets.length>120)
      throw new Error("The exported maps did not match the project.");
    for(const raw of bundle.assets){
      const asset=validateAsset(raw);
      const previous=assets.get(asset.id);
      if(previous&&previous.data!==asset.data)throw new Error("Two images share the same asset ID.");
      assets.set(asset.id,asset);
    }
    missions.push(bundle.mission);
  }
  if(assets.size>130||[...assets.values()].reduce((n,a)=>n+a.data.length*.75,0)>MAX_ASSET_BYTES)
    throw new Error("The compiled artwork exceeds 240 MB. Reduce the map images.");
  if(project.logo)assets.set(project.logo,project.assets.find(item=>item.id===project.logo));
  const client=join(appDir,"client"),studioDir=join(client,"studio-assets");
  await mkdir(studioDir,{recursive:true});
  const descriptors=[];
  for(const asset of assets.values()) {
    const filename=asset.id+"."+IMAGE_EXTENSIONS[asset.mime];
    await writeFile(join(studioDir,filename),Buffer.from(asset.data,"base64"));
    descriptors.push({id:asset.id,name:asset.name.replace(/\.[^.]+$/,"")+"."+IMAGE_EXTENSIONS[asset.mime],
      width:asset.width,height:asset.height,url:"/studio-assets/"+filename});
  }
  for(const mission of missions)for(const board of mission.boards)
    if(!safeId(board.asset)||!assets.has(board.asset))throw new Error("An exported scene has no map image.");
  const module={product:project.product,logo:descriptors.find(a=>a.id===project.logo)?.url??"",
    layout:project.layout,system:project.gameSystem,setting:project.gameSetting,tableTheme:project.tableTheme,catalogs:project.catalogs,characters:project.characters,missions,assets:descriptors};
  const target=join(client,"assets");
  await writeFile(join(target,"studio-project.mjs"),"export default "+JSON.stringify(module)+";\n");
  await cp(join(here,"player-zoom.mjs"),join(target,"studio-player-zoom.mjs"));
  await cp(join(here,"creature-data.mjs"),join(target,"studio-creature-data.mjs"));
  for(const name of ["player-window.cjs","player-preload.cjs","table-ipc.cjs","table-preload.cjs","character-render.cjs","character-cycles.py"])await cp(join(here,name),join(appDir,name));
  for(const name of ["player-window-ui.mjs","player-window.css"])await cp(join(here,name),join(target,name));
  await cp(join(here,"..","client","table"),join(client,"table"),{recursive:true});
  for(const name of ["adventure.mjs","adventure-data.mjs","mission-packs.mjs","map-art.mjs","project.mjs","windows-name.mjs","obsidian.mjs","obsidian-dialog.mjs"])
    await cp(join(here,"..","client",name),join(client,name));
  const editor=join(target,"andromeda-console.js");
  await writeFile(editor,await patchConsole(await readFile(editor,"utf8"),project.base));
  const css=join(target,"studio-theme.css");
  await writeFile(css,(await readFile(join(here,"additions.css"),"utf8"))+"\n"+themeCss(project));
  const index=join(client,"index.html");
  const escaped=project.product.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
  let html=await readFile(index,"utf8");
  html=html.replace("media-src 'self' blob:","media-src 'self' blob: data:");
  html=html.replace("connect-src 'self' ws:", "connect-src 'self' ws: blob: data:");
  html=change(html,/<title>[^<]+<\/title>/,"<title>"+escaped+"</title>","title");
  html=change(html,"  </head>",'    <link rel="stylesheet" href="/assets/studio-theme.css">\n    <link rel="stylesheet" href="/assets/player-window.css">\n    <link rel="stylesheet" href="/table/table.css">\n  </head>');
  await writeFile(index,html);
  const shell=extractFile(join(templatesDir,"universal.asar"),"main.cjs").toString("utf8");
  await writeFile(join(appDir,"main.cjs"),prepareShell(shell,project.base));
  const manifestPath=join(appDir,"package.json");
  const manifest=JSON.parse(await readFile(manifestPath,"utf8"));
  const version=runtimeVersion;
  await writeFile(manifestPath,JSON.stringify({...manifest,version,productName:project.product,studioProjectId:project.id},null,2)+"\n");
  return {project,version};
}
