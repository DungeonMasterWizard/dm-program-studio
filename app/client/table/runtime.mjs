import {conditions,conditionRingImage,cleanConditions} from './conditions.mjs';
import {displayOptions} from './appearance-data.mjs';
import {actorPosition,moveParty,actorConditions,actorSetting,combatForActor,sceneWithStart} from './party-state.mjs';
import {tokenPointerDown,tokenClick} from './token-pointer.mjs';
import {check,field,input,number,options} from './dom.mjs';
import {mountBuilder} from "./builder.mjs";
import {mountCharacterSheet} from "./character-sheet.mjs";
import {advancedSoldier,newCharacter,normalizeCharacter,validId} from "./characters.mjs";
import {choiceDialog,folderDialog,legalDialog,mountMenus,newGameDialog,pickFile,rulesDialog,shortcutDialog,suggestDialog} from "./chrome.mjs";
import {fromCharacter,initCombatant} from "./combat.mjs";
import {button,element,row,showDialog} from "./dom.mjs";
import {cloneForPaste,copyElement,makeHistory,pasteElement} from "./editing.mjs";
import {boardAssetIds,checkGamePayload,collectAssets,downloadFile,filename,gameEnvelope,layerAssetIds,readEnvelope,unpackAssets} from "./game-data.mjs";
import {cleanMonster,cleanWeapon,creatureCatalog,installWeapons,mergeCatalogs} from "./library.mjs";
import {createLayerRenderer} from "./map-renderer.mjs";
import {array,defaultScene,mediaRef,newId,normalizeLayers,normalizeToken,record,resolveSceneEvent,sceneKey,text,triggerObjects,triggerZones,tokenShown} from "./model.mjs";
import {referenceBlob,storeLayerBlobs,storeLayerMedia} from "./references.mjs";
import {defaultSystem,normalizeTheme,systemId,systems} from "./systems.mjs";
import {activeAttacks} from "./attack-motion.mjs";
import {showAttackEffects} from "./attack-effects.mjs";
import {iconMarkup} from "./icons.mjs";
import {chooseWeather} from "./map-tools.mjs";
import {figureThumbnail} from "./figures.mjs";
import {aiPreference,openWelcome} from "./welcome.mjs";

export const tableSounds=[
  ["damage-hit","Damage impact"],["death-cue","Death cue"],["blade-contact","Blade contact"],["blaster-impact","Blaster impact"],
  ["armor-impact","Armor impact"],["beast-fall","Creature collapse"],["fallen-ally","Fallen ally"],["blast-door","Blast door cycle"],
  ["arc-surge","Electrical surge"],["stone-collapse","Stone collapse"],
].map(([id,name])=>({id,name,kind:"SFX",volume:67,loop:false,url:"/table/audio/"+id+".ogg"}));
const empty=defaultScene(),noLayers=[];
const editKey=(board)=>board?.id??"";

export function createTableFeatures(react,jsx,jsxs,Button) {
  const Context=react.createContext(null);
  const useHistory=makeHistory(react);
  const b=(children,onClick,props={})=>jsx(Button,{small:true,children,onClick,...props});
  function IconLabel({icon,label}) {
    return jsxs("span",{className:"dm-icon-label",children:[
      jsx("span",{className:"dm-icon-wrap","aria-hidden":true,dangerouslySetInnerHTML:{__html:iconMarkup(icon)}}),label,
    ]});
  }
  const tool=(icon,label,onClick,props={})=>b(jsx(IconLabel,{icon,label}),onClick,{title:label,"aria-label":label,...props});
  const controls=(...children)=>jsxs("div",{className:"dm-controls",children});

  function MenuBar({table}) {
    const host=react.useRef(null),latest=react.useRef(table);
    latest.current=table;
    react.useEffect(()=>mountMenus(host.current,()=>latest.current.actions),[]);
    return jsxs("div",{className:"dm-menu-bar","aria-label":"Application menus",children:[
      jsx("nav",{ref:host,"aria-label":"File Edit Help"}),
      controls(tool("undo","Undo",table.undo,{disabled:!table.canUndo,title:"Undo (Ctrl+Z)"}),tool("redo","Redo",table.redo,{disabled:!table.canRedo,title:"Redo (Ctrl+Y)"}),
        tool("book","Quick start",table.openGuide)),
    ]});
  }

  function Miniatures({tokens,attacks,onStatus}) {
    const canvas=react.useRef(null),engine=react.useRef(null),latest=react.useRef({tokens,attacks});latest.current={tokens,attacks};
    react.useEffect(()=>{
      let closed=false;
      void import('./map-miniatures.mjs').then(({createMapMiniatures})=>{
        if(closed)return;
        try{engine.current=createMapMiniatures(canvas.current,onStatus);engine.current.update(latest.current.tokens,latest.current.attacks);}
        catch{for(const token of latest.current.tokens)onStatus(token.id,false);}
      });
      return ()=>{closed=true;engine.current?.dispose();engine.current=null;};
    },[]);
    react.useEffect(()=>engine.current?.update(tokens,attacks),[tokens,attacks]);
    return jsx('canvas',{ref:canvas,className:'dm-map-miniatures','aria-label':'Top-down 3D characters and creatures'});
  }
  function AttackEffects({attacks}){
    const canvas=react.useRef(null),engine=react.useRef(null);
    react.useEffect(()=>{engine.current=showAttackEffects(canvas.current);return ()=>engine.current?.dispose();},[]);
    react.useEffect(()=>engine.current?.update(attacks),[attacks]);
    return jsx("canvas",{ref:canvas,className:"dm-attack-effects","aria-hidden":true});
  }
  function ActorToken({person,index,active,ctx,player,modelReady}){
    const point=actorPosition(active,person,index),settings=active.actorSettings?.[person.id]??{},size=settings.size??6;
    const display=settings.display??person.tokenDisplay??'model',rings=actorConditions(active,person.id,ctx?.lineup);
    const portrait=display==='portrait'?person.portrait:person.miniature;
    const overhead=person.miniature||(!person.models?.character?figureThumbnail(person.figure):"");
    return jsxs('button',{type:'button',className:'dm-actor-token',title:person.name+(player?'':' · Display and conditions'),
      'aria-label':person.name+' map token'+(rings.length?' · '+rings.join(', '):''),
      style:{left:point.x+'%',top:point.y+'%',width:size+'%',aspectRatio:'1',rotate:(settings.rotation??0)+'deg'},
      onPointerDown:player?undefined:event=>tokenPointerDown(event,ctx,person.id),onClick:player?undefined:event=>tokenClick(event,ctx,person.id),
      children:[
        display==='portrait'&&portrait?jsx('img',{src:portrait,alt:person.name,draggable:false,className:'dm-token-portrait'}):
          display==='icon'||display==='portrait'&&!portrait?jsx('span',{className:'dm-token-initials',children:person.name.split(/\s+/).map(s=>s[0]).slice(0,2).join('')}):
          jsx('span',{className:'dm-model-hit',children:modelReady?null:overhead?jsx('img',{src:overhead,alt:'',className:'dm-miniature-fallback',draggable:false}):jsx('span',{className:'dm-token-initials dm-fallback-initials',children:person.name.slice(0,2)})}),
        rings.length?jsx('img',{src:conditionRingImage(rings),alt:rings.join(', '),draggable:false,className:'dm-condition-rings',
          style:{width:((59+rings.length*15)/36*100)+'%'}}):null,
        jsx('span',{className:'dm-token-name',children:person.name}),
      ]},person.id);
  }
  function Layers({board,player=false,scene,renderCreatures,legacyVisible=false}) {
    const ctx=react.useContext(Context),host=react.useRef(null),engine=react.useRef(null);
    const source=scene??ctx?.sceneFor(board?.id)??empty;
    const active=react.useMemo(()=>sceneWithStart(source,board),[source,board?.partyStart]);
    const layers=board?.layers??noLayers,hasLayers=layers.length>0;
    const [ready,setReady]=react.useState(()=>new Set());
    const setModelReady=react.useCallback((id,loaded)=>setReady(current=>{
      if(current.has(id)===loaded)return current;
      const next=new Set(current);if(loaded)next.add(id);else next.delete(id);return next;
    }),[]);
    react.useEffect(()=>{
      if(!host.current)return;engine.current=createLayerRenderer(host.current);
      return ()=>{engine.current?.dispose();engine.current=null;};
    },[hasLayers]);
    react.useEffect(()=>engine.current?.update(layers,{view:player?'player':'dm',scene:active}),[layers,active,player]);
    const live=ctx?.activeBoardId===board?.id&&ctx?.mode==='run';
    const lineup=active.combatants??ctx?.lineup;
    const people=(ctx?.characters??[]).filter(p=>p.role==='player'||active.positions[p.id]);
    for(const row of lineup??[])if(!row.characterId&&!row.tokenId&&active.positions[row.id])
      people.push({id:row.id,name:row.name,role:"npc",tokenDisplay:"icon",miniature:""});
    const seenMonsters=array(board?.monsterTokens).filter(token=>!player||tokenShown(token,active)||(!token.bindings&&legacyVisible));
    const seen=new Set([...people.map(p=>p.id),...seenMonsters.map(t=>t.id)]);
    const attacks=(player?active.attackEvents??[]:live?activeAttacks(ctx?.combatLog,board.id):[])
      .filter(event=>!player||seen.has(event.actorId)&&seen.has(event.targetId));
    const models=people.filter(p=>(active.actorSettings?.[p.id]?.display??p.tokenDisplay??'model')==='model').map(p=>{
      const combatant=combatForActor(lineup,p.id);
      const person=combatant&&["primary","secondary","throwable"].includes(combatant.activeSlot)?
        {...p,weapons:combatant.weapons??p.weapons,throwable:combatant.throwable??p.throwable,previewSlot:combatant.activeSlot}:p;
      return {id:p.id,person,...actorPosition(active,p,people.indexOf(p)),size:active.actorSettings?.[p.id]?.size??6,
        rotation:active.actorSettings?.[p.id]?.rotation??0,defeated:combatant?.hp===0};
    });
    for(const creature of seenMonsters){
      const setting=active.actorSettings?.[creature.id]??{};
      if((setting.display??creature.display)!=="model")continue;
      models.push({id:creature.id,creature,...(active.positions[creature.id]??creature),
        size:setting.size??creature.size,rotation:setting.rotation??creature.rotation,defeated:combatForActor(lineup,creature.id)?.hp===0});
    }
    function mark(event){const box=event.currentTarget.getBoundingClientRect();ctx.moveActor(100*(event.clientX-box.left)/box.width,100*(event.clientY-box.top)/box.height);}
    if(!hasLayers&&!live&&!player&&!seenMonsters.length)return null;
    const anchor=active.positions.party??{x:50,y:60};
    return jsxs('div',{className:'dm-layer-container',children:[
      hasLayers&&jsx('div',{className:'dm-layer-host',ref:host,'aria-hidden':'true'}),
      live&&!player&&ctx.moveMode&&jsx('button',{type:'button',className:'dm-party-hitlayer','aria-label':'Move '+ctx.moveName,title:'Click the map to move '+ctx.moveName,onClick:mark}),
      (live||player||seenMonsters.length>0)&&jsxs('div',{className:'dm-party-layer',children:[
        models.length?jsx(Miniatures,{tokens:live||player?models:models.filter(model=>model.creature),attacks,onStatus:setModelReady}):null,
        (live||player)?people.map((person,index)=>jsx(ActorToken,{person,index,active,ctx,player,modelReady:ready.has(person.id)},person.id)):null,
        renderCreatures?.(ready),
        attacks.length?jsx(AttackEffects,{attacks}):null,
        live&&!player&&people.length>0&&jsx('button',{type:'button',className:'dm-party-anchor','aria-label':'Move whole party',title:'Drag to move the whole party',
          style:{left:anchor.x+'%',top:anchor.y+'%'},onPointerDown:event=>tokenPointerDown(event,ctx,'party'),onClick:event=>{event.stopPropagation();if(event.currentTarget.dataset.dragged==='true'){event.currentTarget.dataset.dragged='false';return;}ctx.setMove(ctx.moveMode==='party'?'':'party');},children:jsx(IconLabel,{icon:"party",label:"Party"})}),
      ]}),
    ]});
  }
  function SceneCue({table}) {
    const cue=table.scene.cues.at(-1);
    return jsxs("div",{className:"dm-live-cues",children:[
      controls(tool("layers","Layers",()=>table.openBuilder(),{disabled:!table.editorBoard}),
        table.mode==="edit"?tool("image","Video & images",()=>table.openBuilder("media"),{disabled:!table.editorBoard}):null,
        tool("sun","Light sources",()=>table.openBuilder("lights"),{disabled:!table.editorBoard}),
        tool("rain","Weather",table.openWeather,{disabled:!table.editorBoard}),
        table.mode==="edit"?tool("dice","Generate",table.openGenerator):null,
        table.mode==="run"?tool("party","Party",table.openParty,{disabled:!table.activeBoard}):null,
        table.mode==="run"?tool("trigger","Triggers",table.openTriggers,{disabled:!table.activeBoard}):null,
        table.moveMode?tool("close","Stop moving "+table.moveName,()=>table.setMove("")):null),
      table.mode==="run"&&cue&&jsx("button",{type:"button",className:"dm-cue-readout",onClick:table.openTriggers,
        children:cue.name+(cue.dmText?" · "+cue.dmText.slice(0,160):"")}),
    ]});
  }
  function PlayerMessage({message}) {
    return message?jsx("aside",{className:"dm-player-message",role:"status",children:message}):null;
  }

  function useTableRuntime(port) {
    const {player,ready,base,workshop,campaign,display,combatStore,tableStore,ui,setUI,selected,mission,stock,
      board,editorBoard,editorImage,editorRatio,mode,run,combat,openEncounter,dispatchFor,makeCombatant,updateBoard,
      createGame,patchGame,readBlob,writeBlobs,validate,packBoard,audioSaved,playSound,suppressRunEvents}=port;
    const data=tableStore.data;
    const system=systemId(data?.games?.[selected]?.system??mission?.gameSystem??port.projectSystem,base);
    const theme=data?.games?.[selected]?.theme??mission?.tableTheme??port.projectTheme;
    const activeKey=sceneKey(selected,editKey(board));
    const savedScene=data?.scenes[activeKey]??empty;
    const scene=react.useMemo(()=>sceneWithStart(savedScene,board),[savedScene,board?.partyStart]);
    const [creatures,setCreatures]=react.useState([]);
    const [move,setMove]=react.useState("");
    const [status,setStatus]=react.useState("");
    const [ai,setAI]=react.useState(()=>aiPreference()===true);
    const shownGuide=react.useRef(false);
    const openGuide=()=>openWelcome(setAI);
    react.useEffect(()=>{
      if(ready&&!player&&!shownGuide.current&&aiPreference()===null){
        shownGuide.current=true;
        openGuide();
      }
    },[ready,player]);
    const selection=react.useRef(null),builder=react.useRef(null),sheet=react.useRef(null),triggerDialog=react.useRef(null);
    const paused=react.useRef("");
    const silent=react.useRef(false);
    const current=react.useRef(null);
    const live=react.useRef({key:activeKey,scene});
    if(live.current.key!==activeKey||live.current.persisted!==scene)
      live.current={key:activeKey,scene,persisted:scene};

    react.useEffect(()=>{
      if(player)return;
      let alive=true;
      void creatureCatalog(system,data?.monsters).then(rows=>{if(alive)setCreatures(rows);}).catch(error=>{if(alive)setStatus(error.message);});
      void installWeapons(data?.weapons).then(()=>{if(alive)setCreatures(rows=>[...rows]);}).catch(error=>{if(alive)setStatus(error.message);});
      return ()=>{alive=false;};
    },[system,data?.monsters,data?.weapons,player]);
    const tracks=(data?.audio??audioSaved()).tracks;
    const localTheme=theme?normalizeTheme(theme,system):null;
    react.useLayoutEffect(()=>{
      if(player)return;
      const css=document.documentElement.style;
      const keys={background:"--background",panel:"--panel",text:"--text",accent:"--gold",line:"--border"};
      for(const [key,variable] of Object.entries(keys)){
        if(localTheme)css.setProperty(variable,localTheme[key]);
        else css.removeProperty(variable);
      }
      if(localTheme){
        css.setProperty("--sans",'"'+localTheme.font+'", sans-serif');
        css.setProperty("--dm-border-width",localTheme.border+"px");
        css.setProperty("--teal",localTheme.accent);
        css.setProperty("--border-strong",localTheme.line);
      }else for(const name of ["--sans","--dm-border-width","--teal","--border-strong"])css.removeProperty(name);
    },[theme,player]);

    const history=useHistory([workshop.data,campaign.data,display.data,combatStore.data,data,ui],ready&&!player,values=>{
      silent.current=true;suppressRunEvents.current=true;
      paused.current=selected+":"+((values[3]?.[selected]??combat).entry??0);
      [workshop,campaign,display,combatStore,tableStore].forEach((store,index)=>store.setData(values[index]));
      setUI(values[5]);
    });
    const undo=()=>selection.current?.undo?.()||history.undo();
    const redo=()=>selection.current?.redo?.()||history.redo();
    const alert=run?.alert??0;
    function makeRow(creature,token) {
      if(!creature)return null;
      const row=initCombatant(makeCombatant(token?.label||creature.name,"monster",null,creature),creature);
      const weapon=token?.weapon||creature.weapon||"";
      return {...row,tokenId:token?.id??"",maxHP:token?.hp??row.maxHP,hp:token?.hp??row.hp,ac:token?.ac??row.ac,
        weapons:[weapon,""],activeSlot:token?.weapon||system==="warhammer40k"&&weapon?"primary":"natural",hitBonus:creature.attacks?.[0]?.bonus};
    }
    function tokenRows(tokens) {
      return tokens.map(token=>makeRow(creatures.find(row=>row.id===token.creatureId),token)).filter(Boolean);
    }
    function emitEvent(event,options={}) {
      const config=current.current;
      if(!config?.board||!config.ready||player)return {start:false,rows:[]};
      const {scene:next,rows,start,sounds}=resolveSceneEvent(config.board,live.current.scene,event);
      if(next!==live.current.scene){
        live.current.scene=next;
        tableStore.setData(old=>({...old,scenes:{...old.scenes,[activeKey]:next}}));
      }
      for(const track of sounds)playSound(track);
      const linked=tokenRows(rows);
      if(!options.defer&&(linked.length||start)){
        paused.current="";
        dispatchFor(selected,{type:"table-trigger",rows:linked,start,title:"Triggered encounter"});
        if(start)openEncounter();
      }
      return {start,rows:linked};
    }
    const previous=react.useRef(null);
    react.useEffect(()=>{
      if(player||!ready||!board)return;
      const effects=triggerObjects(board).filter(item=>item.legacy);
      const on=effects.filter(item=>{
        const effect=item.legacy;
        const lighting=effect.lighting;
        if(!effect.on)return false;
        if(lighting?.trigger==="alert")return alert>=lighting.threshold;
        if(lighting?.trigger==="water")return port.water>=lighting.threshold;
        return true;
      });
      const before=previous.current;
      previous.current={activeKey,alert,active:on.map(item=>item.id),round:combat.round};
      if(silent.current){silent.current=false;return;}
      if(before?.activeKey!==activeKey||before.alert!==alert)emitEvent({type:"alert",level:alert});
      if(before?.activeKey===activeKey)for(const item of on)if(!before.active.includes(item.id))
        emitEvent({type:item.type==="lights"?"light":"object",ref:item.id});
      if(combat.round&&(!before?.round||before.activeKey!==activeKey))emitEvent({type:"encounter"},{defer:false});
    },[ready,player,activeKey,alert,port.water,board?.effects,combat.round]);

    const select=value=>{selection.current=value;};
    function actorName(id) {return id==="party"?"Party":data?.characters.find(item=>item.id===id)?.name??board?.monsterTokens?.find(token=>token.id===id)?.label??combat.lineup.find(row=>row.id===id)?.name??"Token";}
    function updateCharacter(person) {
      tableStore.setData(old=>({...old,characters:old.characters.some(item=>item.id===person.id)?
        old.characters.map(item=>item.id===person.id?person:item):[...old.characters,person]}));
    }
    const removeCharacter=id=>tableStore.setData(old=>({...old,characters:old.characters.filter(item=>item.id!==id)}));
    function rememberLoadout(row,patch) {
      const person=data.characters.find(item=>item.id===row.characterId);
      if(person)updateCharacter({...person,...(patch.weapons?{weapons:patch.weapons}:{}),...(patch.throwable!==undefined?{throwable:patch.throwable}:{})});
    }
    function openCharacters() {
      const host=element("div");
      const opened=showDialog("Characters",host,{wide:true,onClose:()=>{
        sheet.current?.dispose();sheet.current=null;
        if(selection.current?.kind==="character")selection.current={kind:"character",id:selection.current.id};
      }});
      sheet.current=mountCharacterSheet(host,{
        getCharacters:()=>current.current?.data.characters??[],
        save(person){updateCharacter(person);},
        remove:removeCharacter,system,select:selection.current?.kind==="character"?selection.current.id:"",
        onSelection:select,
        activate(person){opened.close();setMove(person.id);},
        addToEncounter(person){
          dispatchFor(selected,{type:"add",rows:[fromCharacter(person)]});opened.close();openEncounter();
        },
      });
    }
    react.useLayoutEffect(()=>sheet.current?.refresh(),[data?.characters]);
    function placeActor(id,x,y){
      const people=current.current.data.characters.filter(person=>person.role==='player');
      const moves=id==='party'?moveParty(live.current.scene,people,x,y):[{actor:id,x,y}];
      for(const move of moves)emitEvent({type:'move',...move});
    }
    function setActor(id,patch){
      const next=actorSetting(live.current.scene,id,patch);live.current.scene=next;
      tableStore.setData(old=>({...old,scenes:{...old.scenes,[activeKey]:next}}));
      if(patch.conditions){
        const row=combatForActor(combat.lineup,id);
        if(row)dispatchFor(selected,{type:'edit',id:row.id,patch:{conditions:patch.conditions,out:patch.conditions.includes('incapacitated')}});
      }
    }
    function openActor(id){
      const person=data.characters.find(p=>p.id===id),token=board?.monsterTokens?.find(t=>t.id===id);
      const combatant=combatForActor(combat.lineup,id);if(!person&&!token&&!combatant)return;
      const host=element('div',{className:'dm-form'}),name=person?.name??token?.label??combatant.name;
      const opened=showDialog(name+' · Token',host);
      const settings=live.current.scene.actorSettings?.[id]??{},currentConditions=actorConditions(live.current.scene,id,combat.lineup);
      const toggled=new Set(currentConditions);
      host.append(
        ...(person?[field('Shown on map',options(displayOptions,settings.display??person.tokenDisplay??'model',value=>setActor(id,{display:value})))]:
          token?[field("Shown on map",options([["icon","Creature artwork"],["model","Top-down 3D model"]],settings.display??token.display??"icon",value=>setActor(id,{display:value})))]:[]),
        ...(person&&!person.portrait?[element('p',{className:'dm-muted'},'Create or upload a portrait in Characters to use the portrait display.')]:[]),
        row(field('Token size (% of map width)',number(settings.size??token?.size??6,value=>setActor(id,{size:value}),2,20,.5)),
          field('Facing (°)',number(settings.rotation??token?.rotation??0,value=>setActor(id,{rotation:value}),-360,360,15))),
        element('h3',{},'Condition rings'),
        element('div',{className:'dm-condition-options'},conditions.map(([key,label,color])=>{
          const control=check(label,toggled.has(key),on=>{if(on)toggled.add(key);else toggled.delete(key);setActor(id,{conditions:[...toggled]});});
          control.style.setProperty('--condition-color',color);return control;
        })),
        element('p',{className:'dm-muted'},'Incapacitated appears automatically at 0 HP or when marked in the encounter. Each active ring includes its condition name.'),
        row(button('Move this token',()=>{opened.close();setMove(id);}),button('Clear conditions',()=>{setActor(id,{conditions:[]});opened.close();})),
        ...(person?[button('Edit character / portrait',()=>{opened.close();selection.current={kind:'character',id};openCharacters();})]:[]));
    }
    function openParty(){
      const host=element('div',{className:'dm-form'}),opened=showDialog('Party tokens',host);
      host.append(element('p',{className:'dm-muted'},'Drag each token independently, or drag Party to move everyone together. Click a token for its display and condition rings.'),
        ...data.characters.filter(person=>person.role==='player').map((person,index)=>{
          const point=actorPosition(live.current.scene,person,index);
          return row(element('strong',{},person.name),element('span',{},Math.round(point.x)+', '+Math.round(point.y)),button('Display / conditions',()=>{opened.close();openActor(person.id);}),button('Move',()=>{opened.close();setMove(person.id);}));
        }),button('Move whole party',()=>{opened.close();setMove('party');}));
    }
    function builderOptions(layerType) {
      return {board:editorBoard,background:editorImage,ratio:editorRatio,layerType,characters:data?.characters??[],tracks,system,storeMedia:storeLayerMedia,useReferenceIds:true,ai,
        onChange(next){updateBoard(editorBoard.id,()=>next);},onSelection:select};
    }
    function openBuilder(layerType) {
      if(!editorBoard)return;
      const host=element("div");
      const opened=showDialog("Map layers",host,{wide:true,onClose:()=>{
        builder.current?.editor.dispose();builder.current=null;
      }});
      builder.current={editor:mountBuilder(host,builderOptions(layerType)),dialog:opened.dialog};
    }
    react.useLayoutEffect(()=>{
      if(builder.current&&editorBoard)builder.current.editor.update(builderOptions());
    });
    function openWeather(){
      if(editorBoard)chooseWeather({...editorBoard,layers:editorBoard.layers??[]},apply=>updateBoard(editorBoard.id,apply));
    }
    async function openGenerator(){
      try {
        const {openGenerationDialog}=await import("./generation-dialog.mjs");
        openGenerationDialog({system,setting:mission?.gameSetting??port.projectSetting,party:mission?.party,
          creatures:creatures.length?creatures:await creatureCatalog(system,data?.monsters),
          onGenerate:port.installGenerated});
      } catch(error){setStatus(error.message);}
    }
    function attackAnimation(actor,target,result){
      if(!board||result.utility)return undefined;
      const local=live.current.scene;
      const people=data.characters.filter(person=>person.role==="player"||local.positions[person.id]);
      function locate(row) {
        const key=row.tokenId||row.characterId||row.id;
        const token=board.monsterTokens?.find(t=>t.id===key);
        const person=people.find(p=>p.id===key);
        const point=local.positions[key]??(token?token:person?actorPosition(local,person,people.indexOf(person)):null);
        return point?{key,x:point.x,y:point.y,size:local.actorSettings?.[key]?.size??token?.size??6}:null;
      }
      const a=locate(actor),b=locate(target);
      if(!a||!b)return undefined;
      const to=result.hit?b:{...b,x:Math.min(99,Math.max(1,b.x+(b.x>a.x?2.9:-2.9))),y:Math.min(99,Math.max(1,b.y-2.9))};
      return {id:result.id,boardId:board.id,kind:result.animationKind,actorId:a.key,targetId:b.key,
        from:{x:a.x,y:a.y},to:{x:to.x,y:to.y},size:a.size,hit:result.hit,startsAt:Date.now()+175};
    }
    function redrawTriggers() {
      const sheet=triggerDialog.current;
      if(!sheet)return;
      const ctx=current.current;
      const local=live.current.scene,game=ctx.board;
      const zones=triggerZones(game),targets=triggerObjects(game).filter(item=>!item.legacy);
      const tokens=array(game?.monsterTokens);
      sheet.host.replaceChildren(element("div",{className:"dm-form"},
        element("p",{className:"dm-muted"},"Move the party or an ally on the map to fire area triggers."),
        row(button("Move party",()=>{sheet.close();setMove("party");}),
          ...ctx.data.characters.map(item=>button("Move "+item.name,()=>{sheet.close();setMove(item.id);})),
          button("Clear player popup",()=>ctx.emitEvent({type:"clear-text"}),{disabled:!local.message})),
        element("section",{className:"dm-section"},element("h3",{},"Trigger areas"),
          zones.map(item=>button((item.name||"Trigger area")+(local.fired.includes(item.id)?" · Fired":""),()=>ctx.emitEvent({type:"area",ref:item.id})))),
        element("section",{className:"dm-section"},element("h3",{},"Map enemies"),
          tokens.map(item=>row(element("strong",{},item.label),
            button("Reveal",()=>ctx.emitEvent({type:"manual",ref:item.id}),{disabled:local.revealed.includes(item.id)}),
            button("Reveal and activate",()=>ctx.emitEvent({type:"manual",ref:item.id,activate:true})))),
        ),
        element("section",{className:"dm-section"},element("h3",{},"Light, object, and animation controls"),
          targets.map(item=>{
            const active=item.enabled&&!local.disabled.includes(item.id)&&(!item.binding||local.activated.includes(item.id));
            return button((item.name||item.type)+(active?" · On":" · Off"),()=>ctx.emitEvent({type:active?"disable-object":"manual-object",ref:item.id}));
          })),
        element("section",{className:"dm-section"},element("h3",{},"Revealed scene cues"),
          local.cues.map(cue=>element("article",{className:"dm-trigger-cue"},
            element("strong",{},cue.name||"Trigger area"),
            cue.dmText?element("p",{},cue.dmText):null,cue.hint?element("p",{},"Hint · "+cue.hint):null,cue.key?element("p",{},"Key · "+cue.key):null))),
        button("Reset this map’s triggers",()=>{
          if(confirm("Reset reveals, area cues, and trigger activations on this map?"))
            tableStore.setData(old=>({...old,scenes:{...old.scenes,[activeKey]:defaultScene()}}));
        })));
    }
    function openTriggers() {
      if(!board)return;
      const host=element("div");
      const opened=showDialog("Live triggers",host,{wide:true,onClose:()=>{triggerDialog.current=null;}});
      triggerDialog.current={host,close:opened.close};
      redrawTriggers();
    }
    react.useLayoutEffect(()=>redrawTriggers(),[scene,board,data?.characters]);

    function chooseNew(editing=false) {
      newGameDialog({base,initial:editing?{editing:true,name:mission?.title??"Campaign",system,setting:data?.games?.[selected]?.setting??mission?.gameSetting??port.projectSetting,theme:localTheme??undefined}:undefined,onSave:setup=>
        editing?patchGame(setup):createGame(setup)});
    }
    function putLibrary(kind,value) {
      const key=kind==="monster"?"monsters":"weapons";
      const clean=kind==="monster"?cleanMonster:cleanWeapon;
      tableStore.setData(old=>({...old,[key]:[...array(old[key]).filter(item=>item.id!==value.id),clean(value)]}));
    }
    async function readAsset(id) {
      const descriptor=workshop.data.assets.find(item=>item.id===id)??tracks.find(item=>item.id===id);
      return descriptor?.url?fetch(descriptor.url).then(response=>response.ok?response.blob():null):(await readBlob(id))??referenceBlob(id);
    }
    const selectedValue=()=>{
      const choice=selection.current;
      if(choice?.kind==="character")return {kind:"character",value:data.characters.find(item=>item.id===choice.id)};
      if(choice?.kind==="combatant")return {kind:"combatant",value:combat.lineup.find(item=>item.id===choice.id)};
      if(choice?.kind==="layer")return {kind:"layer",value:editorBoard?.layers?.find(item=>item.id===choice.id)};
      if(choice?.kind==="token")return {kind:"token",value:editorBoard?.monsterTokens?.find(item=>item.id===choice.id)};
      if(choice?.kind==="item"){
        const layer=editorBoard?.layers?.find(item=>item.id===choice.layerId);
        return {kind:"item",layerType:layer?.type,value:layer?.items.find(item=>item.id===choice.id)};
      }
      return {kind:"map",value:editorBoard};
    };
    async function exportOne(kind,value,extra={}) {
      const ids=kind==="map"?boardAssetIds(value):kind==="token"?[value.asset]:
        kind==="layer"?layerAssetIds([value]):kind==="item"?[mediaRef(value.media)?.[2]]:[];
      const assets=await collectAssets(ids,readAsset);
      const descriptors=workshop.data.assets.filter(item=>ids.includes(item.id));
      const name=value.name??value.title??value.label??kind;
      downloadFile(filename(name,kind),gameEnvelope(kind,name,{...value,...extra,...(descriptors.length?{assetDescriptors:descriptors}:{})},assets));
    }
    async function writeExportedAssets(assets,references) {
      const ids=new Set(references);
      await storeLayerBlobs(assets.filter(asset=>ids.has(asset.id)));
      await writeBlobs(assets.filter(asset=>!ids.has(asset.id)));
    }
    async function insert(kind,source,layerType) {
      if(!source||typeof source!=="object")throw new Error("There is no item to import.");
      const value=cloneForPaste(source,kind);
      if(kind==="character"){updateCharacter(normalizeCharacter(value));return;}
      if(kind==="monster"||kind==="weapon"){putLibrary(kind,value);return;}
      if(kind==="combatant"){dispatchFor(selected,{type:"add",rows:[initCombatant(value)]});return;}
      if(kind==="sound"){
        tableStore.setData(old=>({...old,sounds:{...old.sounds,...record(source)}}));return;
      }
      if(!editorBoard)throw new Error("Open a map first.");
      if(kind==="map"){
        port.addMap(packBoard(value,id=>id,0),value);
        return;
      }
      const token=kind==="token"?normalizeToken(value):null;
      if(kind==="token"&&!token)throw new Error("The creature token is incomplete.");
      const targetLayer=kind==="item"?(editorBoard.layers?.find(item=>item.id===selection.current?.layerId&&item.type===layerType)
        ??editorBoard.layers?.find(item=>item.type===layerType)):null;
      if(kind==="item"&&!targetLayer)throw new Error("Add a matching layer before pasting the item.");
      updateBoard(editorBoard.id,currentBoard=>{
        if(kind==="token"){
          return {...currentBoard,monsterTokens:[...array(currentBoard.monsterTokens),token]};
        }
        if(kind==="encounter")return {...currentBoard,encounters:[...array(currentBoard.encounters),value]};
        if(kind==="layer")return {...currentBoard,layers:[...array(currentBoard.layers),...normalizeLayers([value])]};
        return {...currentBoard,layers:array(currentBoard.layers).map(item=>item.id===targetLayer.id?
          normalizeLayers([{...item,items:[...item.items,value]}])[0]:item)};
      });
    }
    function cutSelected(kind){
      const choice=selection.current;
      if(kind==="map"){if(!port.removeMap(editorBoard.id))throw new Error("Keep one map in each game.");return;}
      if(kind==="character"){removeCharacter(choice.id);return;}
      if(kind==="combatant"){dispatchFor(selected,{type:"remove",id:choice.id});return;}
      updateBoard(editorBoard.id,board=>{
        if(kind==="token")return {...board,monsterTokens:array(board.monsterTokens).filter(token=>token.id!==choice.id)};
        if(kind==="layer")return {...board,layers:array(board.layers).filter(layer=>layer.id!==choice.id)};
        return {...board,layers:array(board.layers).map(layer=>layer.id===choice.layerId?{...layer,items:layer.items.filter(item=>item.id!==choice.id)}:layer)};
      });
    }
    async function clipboard(cut=false){
      const selected=selectedValue();
      if(!selected?.value)throw new Error("Select a map, layer, character, or token first.");
      await copyElement(selected);
      if(cut)cutSelected(selected.kind);
      setStatus((cut?"Cut ":"Copied ")+(selected.value.name??selected.value.label??selected.value.title??selected.kind)+".");
    }
    function file(kind,callback){
      pickFile(".json,application/json",input=>{void readEnvelope(input,kind).then(callback).catch(error=>setStatus(error.message));});
    }
    const actions={
      undo,redo,cut:()=>clipboard(true),copy:()=>clipboard(false),paste:async()=>{
        const item=await pasteElement();if(!item)throw new Error("The clipboard has no DM Tool item.");
        if(!["map","layer","item","token","character","combatant","monster","weapon","encounter","sound"].includes(item.kind))
          throw new Error("The clipboard item has an unsupported type.");
        await insert(item.kind,item.value,item.layerType);setStatus("Pasted "+item.kind+".");
      },
      newGame:()=>chooseNew(),editGame:()=>chooseNew(true),rules:()=>rulesDialog(system,{addMonster:value=>putLibrary("monster",value),addWeapon:value=>putLibrary("weapon",value),
        importCatalog:incoming=>tableStore.setData(old=>({...old,...mergeCatalogs(old,incoming)})),
        getCatalog:()=>({monsters:data.monsters,weapons:data.weapons})}),
      shortcuts:shortcutDialog,suggest:suggestDialog,legal:legalDialog,referenceFolder:()=>folderDialog(system),
      importObsidian:async()=>{
        const [{openObsidianImport},{newProject},{compileMission}]=await Promise.all([
          import("../obsidian-dialog.mjs"),import("../project.mjs"),import("../mission-packs.mjs"),
        ]);
        openObsidianImport(()=>newProject(base,"Obsidian import",{system,setting:mission?.gameSetting??port.projectSetting}),
          async ({project})=>{
            const bundles=[];
            for(const next of project.missions.slice(1))bundles.push(await compileMission(project,next));
            const assets=[...new Map(bundles.flatMap(bundle=>bundle.assets).map(asset=>[asset.id,asset])).values()];
            await writeBlobs(unpackAssets(assets));
            port.installObsidian(bundles.map(bundle=>bundle.mission),assets.map(({id,name,width,height})=>({id,name,width,height})));
            tableStore.setData(old=>({...old,...mergeCatalogs(old,project.catalogs),characters:[...old.characters,...project.characters]}));
            setStatus("Obsidian data imported.");
          });
      },
      error:setStatus,
      importCharacter:()=>file("character",async packet=>{await insert("character",packet.value);setStatus("Character imported.");}),
      exportCharacter:()=>choiceDialog("Export player / NPC data","Choose character",data.characters.map(item=>[item.id,item.name]),id=>{
        const item=data.characters.find(person=>person.id===id);void exportOne("character",item).catch(error=>setStatus(error.message));
      }),
      exportGame:async()=>{
        const allBoards=[...Object.values(workshop.data.originals),...workshop.data.campaigns.flatMap(item=>item.boards)];
        const ids=[...allBoards.flatMap(boardAssetIds),...tracks.filter(item=>!item.url).map(item=>item.id)];
        const assets=await collectAssets(ids,readAsset);
        const value={workshop:workshop.data,campaign:campaign.data,display:display.data,combat:combatStore.data,table:{...data,audio:data.audio??audioSaved()},ui};
        const name=mission?.title??"Campaign";
        downloadFile(filename(name,"game"),gameEnvelope("game",name,value,assets));
        setStatus("Game data exported.");
      },
      openGame:()=>file("game",async packet=>{
        const value=checkGamePayload(packet.value,validate);
        if(!confirm("Open "+packet.name+"? This replaces the current game data. You can undo the change."))return;
        const blobs=unpackAssets(packet.assets);
        const allBoards=[...Object.values(value.workshop.originals),...value.workshop.campaigns.flatMap(item=>item.boards)];
        await writeExportedAssets(blobs,allBoards.flatMap(item=>layerAssetIds(item.layers)));
        const ids=new Set(blobs.map(item=>item.id));
        const rawWorkshop={...value.workshop,assets:value.workshop.assets.map(item=>ids.has(item.id)?{...item,url:undefined}:item)};
        suppressRunEvents.current=true;silent.current=true;paused.current=selected+":"+combat.entry;
        workshop.setData(rawWorkshop);campaign.setData(value.campaign);display.setData(value.display);
        combatStore.setData(value.combat);tableStore.setData(value.table);setUI(value.ui);
        setStatus("Opened "+packet.name+".");
      }),
      exportElement:()=>{
        const items=[];
        if(editorBoard)items.push({kind:"map",value:editorBoard},
          ...array(editorBoard.layers).map(value=>({kind:"layer",value})),
          ...array(editorBoard.monsterTokens).map(value=>({kind:"token",value})),
          ...array(editorBoard.encounters).map(value=>({kind:"encounter",value})));
        items.push(...array(data.monsters).map(value=>({kind:"monster",value})),...array(data.weapons).map(value=>({kind:"weapon",value})),
          {kind:"sound",value:data.sounds});
        choiceDialog("Export game element","Choose an item",items.map(({kind,value},index)=>[String(index),kind+" · "+(value.name??value.title??value.label??"Sound bindings")]),index=>{
          const item=items[Number(index)];void exportOne(item.kind,item.value).catch(error=>setStatus(error.message));
        });
      },
      importElement:()=>file(null,async packet=>{
        if(packet.kind==="game")throw new Error("Use Open game data for a complete game.");
        const blobs=unpackAssets(packet.assets);
        if(blobs.length){
          const refs=packet.kind==="map"?layerAssetIds(packet.value.layers):packet.kind==="layer"?layerAssetIds([packet.value]):[mediaRef(packet.value.media)?.[2]];
          await writeExportedAssets(blobs,refs);
          const descriptors=array(packet.value.assetDescriptors).filter(item=>validId(item.id)&&blobs.some(blob=>blob.id===item.id))
            .map(item=>({id:item.id,name:text(item.name,120),width:Number(item.width)||1,height:Number(item.height)||1}));
          workshop.setData(old=>({...old,assets:[...old.assets.filter(item=>!descriptors.some(desc=>desc.id===item.id)),...descriptors]}));
        }
        await insert(packet.kind,packet.value,packet.value.layerType);setStatus("Game element imported.");
      }),
    };

    const table={
      actions,base,system,theme:localTheme,systemName:systems[system].name,scene,data,creatures,tracks,mode,activeBoard:board,editorBoard,ai,openGuide,
      activeBoardId:board?.id,missionId:selected,moveMode:move,moveName:actorName(move),actorName,setMove,select,status,clearStatus:()=>setStatus(""),
      undo,redo,canUndo:history.canUndo,canRedo:history.canRedo,
      characters:data?.characters??[],sounds:data?.sounds??{},openCharacters,openBuilder,openTriggers,openWeather,openGenerator,
      openSetup:()=>chooseNew(true),emitEvent,
      sceneFor:boardId=>data?.scenes[sceneKey(selected,boardId)]??empty,
      moveActor(x,y){if(move)placeActor(move,x,y);},placeActor,openActor,openParty,
      lineup:combat.lineup,combatLog:combat.log,attackAnimation,conditionsFor:id=>actorConditions(scene,id,combat.lineup),
      pausedAfterUndo:()=>paused.current===selected+":"+combat.entry,
      setSound(key,value){tableStore.setData(old=>({...old,sounds:{...old.sounds,[key]:value}}));},
      combatAudio(side,damage,dead){
        if(damage>0){const track=data?.sounds[side+"-damage"];if(track)playSound(track);playSound(undefined,side+"-damage");}
        if(dead){const track=data?.sounds[side+"-death"];if(track)playSound(track);playSound(undefined,side+"-death");}
      },
      rememberLoadout,placedCount:array(board?.monsterTokens).length,
      addCreature(id){const row=makeRow(creatures.find(item=>item.id===id));if(row)dispatchFor(selected,{type:"add",rows:[row]});},
      quickActor(name,side,initiative){return initCombatant(makeCombatant(name,side,initiative));},
      startCombat(){
        paused.current="";
        const next=emitEvent({type:"encounter"},{defer:true});
        const automatic=tokenRows(array(board?.monsterTokens).filter(token=>token.visibility==="always"||!token.bindings));
        dispatchFor(selected,{type:"table-trigger",rows:[...next.rows,...automatic],start:true,title:combat.title||"Encounter"});
      },
      loadPlaced(){
        const rows=tokenRows(array(board?.monsterTokens));
        dispatchFor(selected,{type:"table-trigger",rows,start:false,title:"Placed creatures"});
      },
      tokenRows,
    };
    current.current={board,data,ready,emitEvent,table};
    return table;
  }

  return {useTableRuntime,Context,Layers,SceneCue,MenuBar,PlayerMessage,IconLabel};
}
