export function patchTableConsole(source,base,{change,section}) {
  const imports=[
    'import {createTableFeatures,tableSounds} from "../table/runtime.mjs";',
    'import {conditionRingImage} from "../table/conditions.mjs";',
    'import {tokenPointerDown,tokenClick} from "../table/token-pointer.mjs";',
    'import {actorConditions} from "../table/party-state.mjs";',
    'import {activeAttacks} from "../table/attack-motion.mjs";',
    'import {figureOptions,figureForToken,figureThumbnail} from "../table/figures.mjs";',
    'import {makeEncounterUI} from "../table/encounter-ui.mjs";',
    'import {applyAttack,canAct,firstRoundActor,initCombatant} from "../table/combat.mjs";',
    'import {creatureCatalog,mergeCatalogs} from "../table/library.mjs";',
    'import {defaultTable,defaultScene,tableSaveKey,validateTable,normalizeLayers,makeEnemyToken,normalizeToken,sceneKey,tokenShown,triggerBinding,triggerTypes,triggerZones,triggerObjects,promptAppearance,colorFilter} from "../table/model.mjs";',
    'import {defaultSystem,normalizeTheme} from "../table/systems.mjs";',
    'import {findWeapon,weaponLibrary} from "../table/weapons.mjs";',
  ];
  source=imports.join("\n")+"\n"+source;
  source=change(source,'    if(!creatureDraft||tokens.length>=100)return;\n    const token={id:crypto.randomUUID(),creatureId:creatureDraft.id,label:creatureDraft.name,x,y,size:7,asset:""};',
    '    if(!creatureDraft)return;\n    const token=makeEnemyToken(creatureDraft,x,y);');
  source=change(source,'StudioCreatureTools,{tokens,selection:selected,choose:select,place:setCreatureDraft,draft:creatureDraft,update:updateToken,',
    'StudioCreatureTools,{board,tokens,selection:selected,choose:select,place:setCreatureDraft,draft:creatureDraft,update:updateToken,');
  source=section(source,'function Hi({','function erasePaint',chunk=>{
    chunk=change(chunk,'  studioTokensActive=false,','  studioTokensActive=false,tableScene,defeatedTokens,');
    return change(chunk,'      z.jsx(StudioCreatureLayer,{tokens:o.board?.monsterTokens,visible:!r||studioTokensActive}),',
      '      z.jsx(TableFeatures.Layers,{board:o.board??{id:e.id},player:r,scene:tableScene,legacyVisible:studioTokensActive,renderCreatures:ready=>z.jsx(StudioCreatureLayer,{tokens:o.board?.monsterTokens,visible:!r||studioTokensActive,player:r,scene:tableScene,defeated:defeatedTokens,ready})}),');
  });
  source=section(source,'function Li({board','const penTextures',chunk=>{
    chunk=change(chunk,'studioTokensActive=false})','studioTokensActive=false,tableScene,defeatedTokens})');
    chunk=change(chunk,'z.jsx("div",{className:"studio-map-empty",children:"Choose a map image in Map Editor."})',
      'z.jsx("div",{className:"studio-map-empty","aria-hidden":true})');
    return change(chunk,'      z.jsx(StudioCreatureLayer,{tokens:board.monsterTokens,visible:!player||studioTokensActive}),',
      '      z.jsx(TableFeatures.Layers,{board,player,scene:tableScene,legacyVisible:studioTokensActive,renderCreatures:ready=>z.jsx(StudioCreatureLayer,{tokens:board.monsterTokens,visible:!player||studioTokensActive,player,scene:tableScene,defeated:defeatedTokens,ready})}),');
  });
  source=section(source,'function packBoard','function rasterBytesMatch',chunk=>
    change(chunk,'    encounters:packEncounters(value.encounters),','    encounters:packEncounters(value.encounters),\n    layers:normalizeLayers(value.layers),\n    partyStart:Number.isFinite(value.partyStart?.x)&&Number.isFinite(value.partyStart?.y)?{x:packNumber(value.partyStart.x,0,100,50),y:packNumber(value.partyStart.y,0,100,60)}:undefined,'));
  source=section(source,'function getMonsterLibrary()','function packEncounters',()=>`function getMonsterLibrary() {
  return creatureCatalog(activeTableSystem,activeTableMonsters);
}
function useMonsterLibrary() {
  const table=h.useContext(TableFeatures.Context);
  const system=table?.system??activeTableSystem;
  const custom=table?.data?.monsters;
  const [state,setState]=h.useState({creatures:[],error:false});
  h.useEffect(()=>{
    let mounted=true;
    creatureCatalog(system,custom).then(creatures=>{if(mounted)setState({creatures,error:false});},
      ()=>{if(mounted)setState({creatures:[],error:true});});
    return ()=>{mounted=false;};
  },[system,custom]);
  return state;
}

`);
  source=section(source,'function CustomMapTools','function MapWorkshop',chunk=>
    change(chunk,'canDraw:!!art','canDraw:true'));
  source=section(source,'function MapWorkshop','const soundCueEvent=',chunk=>{
    chunk=change(chunk,'  function newMission() {','  const table=h.useContext(TableFeatures.Context);\n  function newMission() {\n    if(table){table.actions.newGame();return;}');
    return chunk;
  });
  source=section(source,'const cueTriggers=','const cueModes=',chunk=>change(chunk,'  "encounter-start":"Encounter starts",',
    '  "encounter-start":"Encounter starts",\n  "party-damage":"Player takes damage","party-death":"Player dies",\n  "ally-damage":"Ally takes damage","ally-death":"Ally dies",\n  "monster-damage":"Monster takes damage","monster-death":"Monster dies",'));
  source=section(source,'function audioSaved()','async function storeWorkspaceBlobs',chunk=>{
    chunk=change(chunk,'const missing=audioDefaults.filter','const missing=[...audioDefaults,...tableSounds].filter');
    return change(chunk,'return {tracks:audioDefaults,','return {tracks:[...audioDefaults,...tableSounds],');
  });
  source=section(source,'function Soundboard','const EncounterContext',chunk=>{
    chunk=change(chunk,'function Soundboard({visible,close}) {\n  const [library,setLibrary]=h.useState(audioSaved);',`function Soundboard({visible,close,tableAudio,saveTableAudio}) {
  const [originalAudio,setOriginalAudio]=h.useState(audioSaved);
  const library=tableAudio??originalAudio;
  const setLibrary=saveTableAudio?update=>saveTableAudio(current=>update(current??originalAudio)):setOriginalAudio;`);
    chunk=change(chunk,'    function fire({detail}) {',`    function fire({detail}) {
      if(detail.track){
        const track=library.tracks.find(item=>item.id===detail.track);
        if(track)tryCue(track,"once");
        return;
      }`);
    // Keep imported audio bytes reachable while a deletion can be undone.
    chunk=chunk.replace(/\s*await removeWorkspaceBlob\(track\.id\);/g,"");
    return chunk;
  });
  source=section(source,'function makeCombatant(','function makeMonsterGroup',chunk=>{
    chunk=change(chunk,'  return {id:crypto.randomUUID(),name,side,initiative:','  return initCombatant({id:crypto.randomUUID(),name,side,initiative:');
    return change(chunk,'  };\n}', '  },creature);\n}');
  });
  source=change(source,'function eligibleCombatant(row,state) {return !state.skip||!row.out;}',
    'function eligibleCombatant(row,state) {return canAct(row,state.skip);}');
  source=section(source,'function DesktopApp({player})','const StudioBrandLogo=',chunk=>{
    chunk=change(chunk,'  const [ui,setUI]=h.useState(loadUI);',
      '  const tableStore=useProtectedState(tableSaveKey,validateStudioTable,initialStudioTable,{readOnly:player,legacy:false});\n  const [ui,setUI]=h.useState(loadUI);');
    chunk=change(chunk,'const ready=[workshop,campaign,display,...(player?[]:[combatStore])]','const ready=[workshop,campaign,display,combatStore,tableStore]');
    chunk=change(chunk,'const board=stock?workshop.data?.originals[stockMap]:','const board=stock?(workshop.data?.originals[stockMap]??Zi[stockMap]):');
    chunk=change(chunk,'      const next=combatReducer(previous,action);','      const next=reduceTableCombat(previous,action);');
    chunk=change(chunk,'  const encounterTracker=ready&&!player?{',`  const mapChoices=stock?He.map(map=>workshop.data?.originals[map.id]??Zi[map.id]):mission?.boards??[];
  const editorBoard=mode==="edit"?mapChoices.find(item=>item?.id===ui.editorMap?.[selected])??board:board;
  const actualEditorImage=Mi(editorBoard?.asset??"");
  const editorImage=actualEditorImage??(stock&&editorBoard?"/mission/"+He.find(map=>map.id===editorBoard.id)?.file+".webp":undefined);
  const editorAsset=workshop.data?.assets.find(item=>item.id===editorBoard?.asset);
  const editorRatio=editorAsset?editorAsset.width/editorAsset.height:1.6;
  function createGame(setup) {
    const next={id:crypto.randomUUID(),title:setup.name,brief:"",alert:0,boards:[Oi("Map 1")],gameSystem:setup.system,gameSetting:setup.setting,tableTheme:setup.theme};
    workshop.setData(current=>({...current,campaigns:[...current.campaigns,next]}));
    selectMission(next.id);setMode("edit");setResume(false);
  }
  function patchGame(setup) {
    if(stock){
      tableStore.setData(old=>({...old,games:{...old.games,[selected]:setup}}));
    }else updateMission(workshop.setData,selected,current=>({...current,title:setup.name,gameSystem:setup.system,gameSetting:setup.setting,tableTheme:setup.theme}));
  }
  const table=TableFeatures.useTableRuntime({
    base:${JSON.stringify(base)},player,ready,workshop,campaign,display,combatStore,tableStore,ui,setUI,
    selected,mission,stock,board,editorBoard,editorImage,editorRatio,mode,run,combat,openEncounter,dispatchFor,makeCombatant,
    projectSystem:studioProject.system,projectSetting:studioProject.setting,projectTheme:studioProject.tableTheme,
    water:run?stock?or(run,stockMap):customWaterLevel(run,board?.id):0,
    updateBoard:(id,apply)=>changeBoard(workshop.setData,selected,id,apply),createGame,patchGame,
    installObsidian:(missions,assets)=>{
      if(!missions.length)return;
      workshop.setData(current=>({...current,assets:[...current.assets,...assets],campaigns:[...current.campaigns,...missions]}));
      selectMission(missions[0].id);setMode("edit");setResume(false);
    },
    installGenerated:async (file,purpose)=>{
      const {mission:next,assets}=await readMissionPack(file);
      if(purpose==="map"&&!stock&&mission){
        if(mission.boards.length>=40)throw new Error("This game already has 40 maps.");
        const map=next.boards[0];
        workshop.setData(current=>({...current,assets:[...current.assets,...assets],
          campaigns:current.campaigns.map(item=>item.id===selected?{...item,boards:[...item.boards,map]}:item)}));
        setUI(current=>({...current,editorMap:{...current.editorMap,[selected]:map.id}}));
      }else{
        workshop.setData(current=>({...current,assets:[...current.assets,...assets],campaigns:[...current.campaigns,next]}));
        selectMission(next.id);
      }
      setMode("edit");setResume(false);
    },
    addMap:(packed,source)=> {
      if(stock){
        const map={...packed,id:source.id};
        const next={id:crypto.randomUUID(),title:source.title||"Imported map",brief:"",alert:0,boards:[map],gameSystem:table.system,tableTheme:table.theme};
        workshop.setData(current=>({...current,campaigns:[...current.campaigns,next]}));
        selectMission(next.id);setMode("edit");return;
      }
      const map={...packed,id:source.id};
      updateMission(workshop.setData,selected,current=>({...current,boards:[...current.boards,map]}));
      setUI(current=>({...current,editorMap:{...current.editorMap,[selected]:map.id}}));setMode("edit");
    },
    removeMap:id=>{
      if(stock||!mission||mission.boards.length<2)return false;
      updateMission(workshop.setData,selected,current=>({...current,boards:current.boards.filter(item=>item.id!==id)}));
      return true;
    },
    readBlob:ji,writeBlobs:storeWorkspaceBlobs,packBoard,audioSaved,
    validate:{workshop:validateWorkshop,campaign:ir,display:validateDisplayState,combat:validateCombatStore},
    playSound:(track,trigger)=>window.dispatchEvent(new CustomEvent(soundCueEvent,{detail:{track,trigger}})),
    suppressRunEvents,
  });
  activeTableSystem=table.system;
  activeTableMonsters=table.data?.monsters;
  const encounterTracker=ready&&!player?{`);
    chunk=change(chunk,'      if(!combat.alertStart)return;\n      openEncounter();',
      '      if(!combat.alertStart)return;\n      openEncounter();\n      if(board?.monsterTokens?.length){if(!combat.round)table.startCombat();return;}');
    chunk=change(chunk,'display:display.data,workshop:workshop.data,campaign:campaign.data,combat:combatStore.data,',
      'display:display.data,workshop:workshop.data,campaign:campaign.data,combat:combatStore.data,tableData:tableStore.data,');
    chunk=change(chunk,'snapshot:studioSnapshot(display.data.source,workshop.data,campaign.data,combatStore.data),follow',
      'snapshot:studioSnapshot(display.data.source,workshop.data,campaign.data,combatStore.data,tableStore.data),follow');
    chunk=change(chunk,'["Encounter saves",combatStore]]','["Encounter saves",combatStore],["Characters and triggers",tableStore]]');
    chunk=change(chunk,'[workshop,campaign,display,combatStore].some','[workshop,campaign,display,combatStore,tableStore].some');
    chunk=change(chunk,'    return z.jsx(Ni.Provider,{value:workshop.data,children:z.jsx(PlayerDisplay,{\n      display:display.data,workshop:workshop.data,campaign:campaign.data,combat:combatStore.data,tableData:tableStore.data,\n    })});',
      '    return z.jsx(TableFeatures.Context.Provider,{value:table,children:z.jsx(Ni.Provider,{value:workshop.data,children:z.jsx(PlayerDisplay,{\n      display:display.data,workshop:workshop.data,campaign:campaign.data,combat:combatStore.data,tableData:tableStore.data,\n    })})});');
    chunk=change(chunk,'  return z.jsx(Ni.Provider,{value:workshop.data,children:\n    z.jsx(AndromedaDispatch.Provider',
      '  return z.jsx(TableFeatures.Context.Provider,{value:table,children:z.jsx(Ni.Provider,{value:workshop.data,children:\n    z.jsx(AndromedaDispatch.Provider');
    chunk=change(chunk,'        z.jsxs("header",{className:"and-command",children:[','        z.jsxs("header",{className:"and-command",children:[\n          z.jsx(TableFeatures.MenuBar,{table}),');
    chunk=change(chunk,'            z.jsx(B,{small:true,"aria-pressed":mode==="run",onClick:()=>onSwitch("run"),children:"Run mission"}),',
      '            z.jsx(B,{small:true,"aria-pressed":mode==="run",onClick:()=>onSwitch("run"),children:z.jsx(TableFeatures.IconLabel,{icon:"map",label:"Run"})}),');
    chunk=change(chunk,'            z.jsx(B,{small:true,"aria-pressed":mode==="edit",onClick:()=>onSwitch("edit"),children:"Map Editor"}),',
      '            z.jsx(B,{small:true,"aria-pressed":mode==="edit",onClick:()=>onSwitch("edit"),children:z.jsx(TableFeatures.IconLabel,{icon:"layers",label:"Map editor"})}),');
    chunk=change(chunk,'children:combat.round?"Encounter · R"+combat.round:"Encounters"',
      'children:z.jsx(TableFeatures.IconLabel,{icon:"sword",label:combat.round?"Encounter · R"+combat.round:"Encounters"})');
    chunk=change(chunk,'onClick:()=>setSoundboard(value=>!value),children:"Soundboard"',
      'onClick:()=>setSoundboard(value=>!value),children:z.jsx(TableFeatures.IconLabel,{icon:"sound",label:"Soundboard"})');
    chunk=change(chunk,'            z.jsxs("details",{className:"and-more",children:[','            z.jsx(B,{small:true,onClick:table.openCharacters,children:z.jsx(TableFeatures.IconLabel,{icon:"party",label:"Characters"})}),\n            z.jsxs("details",{className:"and-more",children:[');
    chunk=change(chunk,'          z.jsx(DisplayControls,','          stock&&mode==="run"&&z.jsx(TableFeatures.SceneCue,{table}),\n          z.jsx(DisplayControls,');
    chunk=change(chunk,'        resume&&sceneTitle','        table.status&&z.jsxs("div",{className:"dm-status",role:"status",children:[table.status,z.jsx(B,{small:true,onClick:table.clearStatus,children:"Dismiss"})]}),\n        resume&&sceneTitle');
    chunk=change(chunk,'        z.jsx(Soundboard,{visible:soundboard,close:()=>setSoundboard(false)}),',
      '        z.jsx(Soundboard,{visible:soundboard,close:()=>setSoundboard(false),tableAudio:tableStore.data.audio,saveTableAudio:update=>tableStore.setData(old=>({...old,audio:update(old.audio)}))}),');
    chunk=change(chunk,'        z.jsx(EncounterTracker,{visible:encounter,state:combat,dispatch:action=>dispatchFor(selected,action),close:()=>setEncounter(false)},selected+"/"+restored),',
      '        z.jsx(TableEncounter,{visible:encounter,state:combat,dispatch:action=>dispatchFor(selected,action),close:()=>setEncounter(false),table,loadPlaced:table.loadPlaced,startCombat:table.startCombat,readAloud:attackReadAloud},selected+"/"+restored),\n        z.jsx("footer",{className:"dm-maker-credit",children:"Made by Eric Landrum"}),');
    const originalLogo=base==="starwars"?"EmpirePatch":"AndromedaLogo";
    chunk=chunk.replaceAll('z.jsx('+originalLogo+',{})','z.jsx(StudioBrandLogo,{logo:table.theme?.logo})');
    const tail='    })}),\n  });\n}\n\n';
    return change(chunk,tail,'    })}),\n  })});\n}\n\n');
  });
  source=section(source,'function CustomRunConsole','function RouteEditor',chunk=>{
    chunk=change(chunk,'  const run=customRunState(mission);','  const table=h.useContext(TableFeatures.Context);\n  const run=customRunState(mission);');
    return change(chunk,'        z.jsx(CustomMapTools,{board,updateBoard,alert:run.alert,water:{',
      '        z.jsx(TableFeatures.SceneCue,{table}),\n        z.jsx(CustomMapTools,{board,updateBoard,alert:run.alert,water:{');
  });
  source=section(source,'function MapWorkshop','const soundCueEvent=',chunk=>change(chunk,
    '        z.jsx(CustomMapTools,{board,','        z.jsx(TableFeatures.SceneCue,{table}),\n        z.jsx(CustomMapTools,{board,'));
  source=change(source,'const StudioBrandLogo=AndromedaLogo;',
    'const DefaultStudioBrandLogo=AndromedaLogo;\nfunction StudioBrandLogo({logo}={}) {return logo?z.jsx("img",{className:"dm-custom-logo",src:logo,alt:""}):z.jsx(DefaultStudioBrandLogo,{});}');
  return change(source,'const playerWindowRequested=',`const initialStudioTable=()=>{
  const table=defaultTable();
  const characters=new Map(table.characters.map(person=>[person.id,person]));
  for(const person of studioProject.characters??[])characters.set(person.id,person);
  return {...table,...studioProject.catalogs,characters:[...characters.values()]};
};
function validateStudioTable(raw) {
  const value=validateTable(raw);
  return value?{...value,...mergeCatalogs(studioProject.catalogs,value)}:null;
}
const TableFeatures=createTableFeatures(h,z.jsx,z.jsxs,B);
const TableEncounter=makeEncounterUI(h,z.jsx,z.jsxs,B);
let activeTableSystem=defaultSystem(${JSON.stringify(base)}),activeTableMonsters;
function reduceTableCombat(state,action) {
  if(action.type==="table-trigger"){
    const known=new Set(state.lineup.map(row=>row.tokenId).filter(Boolean));
    const rows=action.rows.filter(row=>{
      if(row.tokenId&&known.has(row.tokenId))return false;
      if(row.tokenId)known.add(row.tokenId);
      return true;
    });
    const next=combatReducer(state,{type:"add",rows,title:action.title});
    if(!action.start||state.round)return next;
    return nextCombatTurn({...next,lineup:sortedInitiative(next.lineup)});
  }
  if(action.type==="table-attack"){
    if(action.entry!==state.entry)return state;
    const next=applyAttack(state,action.result);
    if(!action.advanceOnMiss)return next;
    return state.missRule==="turn"?nextCombatTurn(next):{...next,roundEnded:true,turn:null};
  }
  if(action.type==="table-round")return firstRoundActor(state);
  if(action.type==="end")return {...combatReducer(state,action),lineup:state.lineup.filter(row=>row.side!=="monster"),roundEnded:false,resolvedEntry:null};
  return combatReducer(state,action);
}
const playerWindowRequested=`);
}
