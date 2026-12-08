const studioToolLabel = (id,fallback) => studioProject.layout.tools.find(tool=>tool.id===id)?.label || fallback;

function studioResolveAsset(id) {
  if(!id)return "";
  return studioProject.assets.some(asset=>asset.id===id)||Ci.some(asset=>asset.id===id)?id:"";
}
const studioMissions=studioProject.missions.map(mission=>({
  id:mission.id,title:mission.title,brief:mission.brief,gameSystem:mission.gameSystem,gameSetting:mission.gameSetting,tableTheme:mission.tableTheme,party:partySettings(mission.party),alert:integerLevel(mission.alert),
  boards:mission.boards.map((board,index)=>({
    ...packBoard(board,studioResolveAsset,index),id:board.id,routes:board.routes,
  })),
}));
const studioDefaultMission=studioMissions[0].id;

function validateStudioWorkshop(raw) {
  const existing=validateWorkshop(raw);
  if(!existing)return null;
  const known=new Set(existing.campaigns.map(mission=>mission.id));
  const assets=new Map(existing.assets.map(asset=>[asset.id,asset]));
  for(const asset of studioProject.assets)assets.set(asset.id,asset);
  return {...existing,assets:[...assets.values()],campaigns:[...existing.campaigns,...studioMissions.filter(mission=>!known.has(mission.id))]};
}

function studioSnapshot(source,workshop,campaign,combat,tableData) {
  const snapshot=snapshotDisplay(source,workshop,campaign);
  if(!snapshot)return null;
  const missionId=source?.mission??studioDefaultMission;
  const battle=source?.kind==="live"?combat?.[missionId]:null;
  const map=snapshot.map??snapshot.board?.id;
  const mission=workshop.campaigns.find(item=>item.id===missionId);
  const theme=tableData?.games?.[missionId]?.theme??mission?.tableTheme??studioProject.tableTheme;
  return {...snapshot,studioTokensActive:!!battle?.round&&battle.studioMap===map,
    tableScene:{...(source?.kind==="preview"?defaultScene():tableData?.scenes[sceneKey(missionId,map)]??defaultScene()),
      combatants:battle?.lineup??[],attackEvents:activeAttacks(battle?.log,map)},
    defeatedTokens:battle?.lineup.filter(row=>row.hp===0&&row.tokenId).map(row=>row.tokenId)??[],theme};
}

function tokenArt(creatureId,system) {
  if(system==="dnd5e"||system==="custom")return "/creature-art/fantasy/"+creatureId+".png";
  return "/table/art/monsters/"+creatureId+".webp";
}
function fallbackTokenArt(event,creatureId) {
  const element=event.currentTarget,tries=Number(element.dataset.fallback??0);
  const paths=["/table/art/monsters/"+creatureId+".webp","/creature-art/fantasy/"+creatureId+".png","/creature-art/default.png"];
  if(tries>=paths.length)return;
  element.dataset.fallback=String(tries+1);
  element.src=paths[tries];
}
function StudioToken({token,player,dead,scene,modelReady}) {
  const imported=Mi(token.asset??""),table=h.useContext(TableFeatures.Context),active=scene??table?.scene??defaultScene();
  const settings=active.actorSettings?.[token.id]??{},point=active.positions?.[token.id]??token;
  const rings=actorConditions(active,token.id,table?.lineup),size=settings.size??token.size;
  const figure=(settings.display??token.display)==="model"&&!token.model?figureThumbnail(figureForToken(token)):"";
  return z.jsxs("button",{type:"button",className:"dm-actor-token dm-monster-token",title:token.label,"aria-label":token.label+" map token",
    onContextMenu:()=>table?.select({kind:"token",id:token.id}),
    onPointerDown:player?undefined:event=>tokenPointerDown(event,table,token.id),onClick:player?undefined:event=>{if(table?.mode==="run")tokenClick(event,table,token.id);},
    style:{left:point.x+"%",top:point.y+"%",width:size+"%",aspectRatio:"1",rotate:(settings.rotation??token.rotation??0)+"deg"},children:[
      !modelReady&&z.jsx("img",{src:figure||imported||tokenArt(token.creatureId,table?.system??studioProject.system),alt:token.label,draggable:false,
        className:"dm-token-art",onError:event=>fallbackTokenArt(event,token.creatureId),
        style:{width:"100%",height:"100%",objectFit:"contain",opacity:dead?(token.opacity??1)*.5:token.opacity??1,
          filter:dead?"grayscale(100%)":token.color&&token.color!=="#ffffff"?colorFilter(token.color):"drop-shadow(0 2px 3px #000a)"}}),
      rings.length?z.jsx("img",{src:conditionRingImage(rings),alt:rings.join(", "),draggable:false,className:"dm-condition-rings",style:{width:((59+rings.length*15)/36*100)+"%"}}):null,
    ]});
}
function StudioCreatureLayer({tokens,visible,player,scene,defeated=[],ready}) {
  const table=h.useContext(TableFeatures.Context);
  const current=scene??table?.scene??defaultScene();
  const shown=(tokens??[]).filter(token=>!player||tokenShown(token,current)||(!token.bindings&&visible));
  return shown.length?z.jsx("div",{className:"dms-token-layer","aria-label":"Creatures on this map",
    children:shown.map(token=>z.jsx(StudioToken,{token,player,scene:current,dead:defeated.includes(token.id),
      modelReady:(current.actorSettings?.[token.id]?.display??token.display)==="model"&&ready?.has(token.id)},token.id))}):null;
}
function StudioCreatureTools({board,tokens,selection,choose,place,draft,update,remove}) {
  const {creatures,error}=useMonsterLibrary();
  const table=h.useContext(TableFeatures.Context);
  const [query,setQuery]=h.useState("");
  const [creature,setCreature]=h.useState("");
  const [prompt,setPrompt]=h.useState("");
  const [modelNotice,setModelNotice]=h.useState("");
  const matches=creatures.filter(row=>row.name.toLowerCase().includes(query.toLowerCase().trim()));
  const choice=matches.find(row=>row.id===creature)??matches[0];
  const picked=tokens.find(token=>token.id===selection);
  const stats=creatures.find(row=>row.id===picked?.creatureId);
  const bindings=picked?.bindings??[];
  async function uploadModel(event,token){
    const input=event.currentTarget,file=input.files?.[0];input.value="";
    if(!file)return;
    setModelNotice("Loading model…");
    try{
      const {importModel}=await import("../table/model-import.mjs");
      update(token.id,{model:await importModel(file),display:"model"});
      setModelNotice(file.name+" ready.");
    }catch(error){setModelNotice(error.message);}
  }
  const select=(items,value,set)=>z.jsx("select",{value,onChange:event=>set(event.target.value),
    children:items.map(([id,label])=>z.jsx("option",{value:id,children:label},id))});
  const field=(name,input)=>z.jsxs("label",{className:"dm-field",children:[name,input]});
  const check=(label,checked,set)=>z.jsxs("label",{className:"dm-check",children:[
    z.jsx("input",{type:"checkbox",checked,onChange:event=>set(event.target.checked)}),label]});
  function bindingChange(id,patch){update(picked.id,{bindings:bindings.map(item=>item.id===id?{...item,...patch}:item)});}
  const refList=type=>type==="area"?triggerZones(board):triggerObjects(board,type==="light"?["lights"]:["objects","animation"]);
  return z.jsxs("section",{className:"workbench-controls dms-creature-tools","aria-label":"Creature token tools",children:[
    z.jsxs("div",{className:"workbench-row",children:[
      z.jsx(V,{children:"Creature tokens"}),
      z.jsx("input",{type:"search","aria-label":"Search creature tokens",placeholder:"Search creature names",value:query,onChange:event=>setQuery(event.target.value)}),
      z.jsx("select",{"aria-label":"Creature to place",value:choice?.id??"",onChange:event=>setCreature(event.target.value),
        children:matches.length?matches.map(row=>z.jsx("option",{value:row.id,children:row.name+" · HP "+row.hp+" / AC "+row.ac},row.id)):z.jsx("option",{value:"",children:error?"Catalog unavailable":"No creatures found"})}),
      choice&&z.jsx("img",{src:tokenArt(choice.id,table?.system),alt:choice.name,onError:event=>fallbackTokenArt(event,choice.id)}),
      z.jsx(B,{small:true,disabled:!choice,"aria-pressed":!!draft,onClick:()=>place(draft?null:choice),children:draft?"Cancel placement":"Place on map"}),
    ]}),
    z.jsxs("div",{className:"workbench-row",children:[
      tokens.length>0&&field("Placed token",select([["","Choose a token"],...tokens.map(token=>[token.id,token.label])],picked?.id??"",value=>{
        choose(value);if(value)table?.select({kind:"token",id:value});
      })),
      picked&&field("Token size",z.jsx("input",{type:"range",min:2,max:30,step:.5,value:picked.size,
        onChange:event=>update(picked.id,{size:event.target.valueAsNumber})})),
      picked&&z.jsx(B,{small:true,look:"ghost",onClick:()=>remove(picked.id),children:"Remove token"}),
    ]}),
    picked&&z.jsxs("div",{className:"dm-section",children:[
      z.jsx("strong",{children:(stats?.name??picked.label)+" · "+(picked.hp??stats?.hp??"—")+" HP · "+(picked.ac??stats?.ac??"—")+" AC"}),
      z.jsxs("details",{className:"dm-token-model-controls",open:picked.display==="model",children:[
        z.jsx("summary",{children:"Token artwork and 3D model"}),
        z.jsxs("div",{className:"dm-controls",children:[
          field("Map display",select([["icon","Creature artwork"],["model","Top-down 3D model"]],picked.display??"icon",value=>update(picked.id,{display:value}))),
          field("Built-in model",select(figureOptions,picked.figure??"",value=>update(picked.id,{figure:value,display:"model",model:null}))),
          field("Import GLB, glTF, OBJ or STL",z.jsx("input",{type:"file",accept:".glb,.gltf,.obj,.stl",onChange:event=>void uploadModel(event,picked)})),
          picked.model&&z.jsx(B,{small:true,onClick:()=>update(picked.id,{model:null}),children:"Use built-in model"}),
          picked.model?.clips?.length&&field("Attack clip",select([["","Automatic"],...picked.model.clips.map(name=>[name,name])],picked.model.clip,
            value=>update(picked.id,{model:{...picked.model,clip:value}}))),
        ]}),
        modelNotice&&z.jsx("small",{role:"status",children:modelNotice}),
      ]}),
      z.jsxs("div",{className:"dm-controls",children:[
        field("Visibility",select([["triggered","Hidden until triggered"],["always","Always visible"]],picked.visibility??"triggered",value=>update(picked.id,{visibility:value}))),
        field("HP override",z.jsx("input",{type:"number",min:1,max:9999,value:picked.hp??"",placeholder:String(stats?.hp??""),
          onChange:event=>update(picked.id,{hp:event.target.valueAsNumber||null})})),
        field("AC override",z.jsx("input",{type:"number",min:0,max:99,value:picked.ac??"",placeholder:String(stats?.ac??""),
          onChange:event=>update(picked.id,{ac:event.target.value===""?null:event.target.valueAsNumber})})),
        field("Assigned weapon",select([["","Catalog attack"],...weaponLibrary().map(item=>[item.id,item.name+" · "+item.dice])],picked.weapon??"",value=>update(picked.id,{weapon:value}))),
        table?.ai&&field("Appearance prompt",z.jsx("input",{placeholder:"Red, size 12, opacity 50%",value:prompt,onChange:event=>setPrompt(event.target.value)})),
        table?.ai&&z.jsx(B,{small:true,onClick:()=>update(picked.id,promptAppearance(prompt,picked)),children:"Apply appearance"}),
      ]}),
      stats?.notes&&z.jsxs("details",{children:[z.jsx("summary",{children:"Creature notes"}),z.jsx("div",{className:"dm-imported-notes",children:stats.notes})]}),
      ...bindings.map(binding=>z.jsxs("div",{className:"dm-binding dm-controls",children:[
        check("Bind trigger",binding.enabled,value=>bindingChange(binding.id,{enabled:value})),
        field("Reveal when",select(Object.entries(triggerTypes),binding.type,value=>bindingChange(binding.id,{type:value,ref:""}))),
        binding.type==="alert"?field("Minimum alert",select([0,1,2,3,4].map(level=>[String(level),"Alert "+level]),String(binding.level),value=>bindingChange(binding.id,{level:Number(value)}))):
          ["area","light","object"].includes(binding.type)?field("Source",select([["","Choose a source"],...refList(binding.type).map(item=>[item.id,item.name])],binding.ref,value=>bindingChange(binding.id,{ref:value}))):null,
        check("Activate encounter",binding.encounter,value=>bindingChange(binding.id,{encounter:value})),
        check("Play sound",binding.soundEnabled,value=>bindingChange(binding.id,{soundEnabled:value})),
        binding.soundEnabled&&field("Sound effect",select([["","Choose effect"],...(table?.tracks??[]).filter(track=>track.kind==="SFX").map(track=>[track.id,track.name])],binding.sound,value=>bindingChange(binding.id,{sound:value}))),
        z.jsx(B,{small:true,look:"ghost",onClick:()=>update(picked.id,{bindings:bindings.filter(item=>item.id!==binding.id)}),children:"Remove binding"}),
      ]},binding.id)),
      z.jsx(B,{small:true,onClick:()=>update(picked.id,{bindings:[...bindings,triggerBinding({type:"manual"})]}),children:"Add trigger binding"}),
    ]}),
    z.jsx("p",{className:"workbench-help",role:"status",children:draft?"Click the map to place "+draft.name+".":"Place or select an enemy to set its reveal triggers and encounter options."}),
  ]});
}

const StudioPlayerViewport=makePlayerViewport(h,z.jsx,z.jsxs,B);

function StudioHints({hints}) {
  const [shown,setShown]=h.useState(0);
  const entries=Array.isArray(hints)?hints.filter(hint=>typeof hint==="string"&&hint.trim()).slice(0,3):[];
  if(!entries.length)return null;
  return z.jsx(Advanced,{title:"Hint ladder · DM only",children:z.jsxs("section",{className:"dms-hints",children:[
    shown>0&&z.jsx("ol",{children:entries.slice(0,shown).map((hint,index)=>z.jsx("li",{children:hint},index))}),
    z.jsx(B,{small:true,disabled:shown>=entries.length,onClick:()=>setShown(value=>value+1),
      children:shown>=entries.length?"All hints revealed":"Reveal hint "+(shown+1)}),
    shown>0&&z.jsx(B,{small:true,onClick:()=>setShown(0),children:"Hide hints"}),
  ]})});
}
