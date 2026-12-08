import {FX,MAPS,TEMPLATES,TILES,limit} from "../project.mjs";
import {dataURL,drawGrid,loadGridTextures,mapURL} from "../map-art.mjs";
import {boxForCenter,corners} from "../table/map-transform.mjs";
import {creatureURL} from "./inspectors.mjs";
import {action,check,esc,options,rangeOptions} from "./controls.mjs";
import {iconMarkup} from "../table/icons.mjs";
import {figureForToken,figureThumbnail} from "../table/figures.mjs";

const tileColors=["#87939f","#7f9085","#3d4b62","#dcb469","#70c1dc","#ed8a5d"];
const alertColors=["#67dcd2","#7ebaff","#efd276","#fa955f","#ff6378"];
const stages=rangeOptions(4);

export function logoURL(project){
  if(project.tableTheme?.logo)return project.tableTheme.logo;
  return dataURL(project.assets.find(asset=>asset.id===project.logo))||TEMPLATES.universal.logo;
}

function effectImage(fx,project) {
  const asset=project.assets.find(item=>item.id===fx.asset);
  if(asset)return dataURL(asset);
  if(fx.asset==="gas-fog"||fx.asset==="nanoswarm-fog")return "/media/effects/fog-bank.webp";
  const suffix=fx.asset.endsWith("-gif");
  return fx.asset?"/media/effects/"+(suffix?fx.asset.slice(0,-4)+".gif":fx.asset+".webp"):"";
}

export function layerMarkup({project,mission,board,state,fx,token}) {
  const player=state.preview==="player";
  const editable=state.view==="effects"||state.view==="creatures";
  const water=state.water;
  const art=project.assets.find(asset=>asset.id===board.map.asset);
  const ratio=board.map.kind==="grid"?board.map.width/board.map.height:art?art.width/art.height:1.6;
  const frame=(item,kind,box)=>`<div class="mark dm-transform-box" data-layer="${kind}" data-id="${esc(item.id)}" title="Drag inside to move"
    style="left:${box.x}%;top:${box.y}%;width:${box.width}%;height:${box.height}%">${Object.keys(corners).map(corner=>
      `<span class="dm-resize-handle ${corner}" data-resize-corner="${corner}" title="Drag to resize" aria-hidden="true"></span>`).join("")}</div>`;
  const floodStage=Math.max(0,...board.effects.filter(item=>item.kind==="flood"&&item.on&&item.level<=water).map(item=>item.level));
  const effects=board.effects.map(effect=>{
    const light=effect.kind==="light";
    const lighting=effect.lighting;
    const flood=effect.kind==="flood";
    const active=effect.on&&(
      flood?effect.level<=water&&(board.floodCumulative||effect.level===floodStage):
      light&&lighting.trigger!=="enabled"?(lighting.trigger==="alert"?state.alert:water)>=lighting.threshold:
      FX[effect.kind].group==="brush"?state.alert>=effect.minAlert:true);
    if(player&&!active)return "";
    const anim=light&&active?lighting.mode:"";
    const color=light&&lighting.alertColor?alertColors[state.alert]:effect.color;
    const strength=effect.opacity;
    const art=effectImage(effect,project);
    const positioned=light?"":`width:${effect.width}%;height:${effect.height}%;`;
    return `<div class="mark effect-mark ${effect.kind} ${anim} ${!active?"inactive":""} ${player?"player":""} ${fx?.id===effect.id&&!player&&state.view==="effects"?"picked":""}"
      data-layer="fx" data-id="${esc(effect.id)}" aria-label="${esc(effect.name)}" title="${esc(effect.name)}"
      style="left:${effect.x}%;top:${effect.y}%;${positioned}color:${color};opacity:${strength};--strong:${strength};--seconds:${effect.seconds}s;--glow:${lighting.size+2*lighting.spread}%;--fade:${100-31*lighting.softness}%;">
      ${art?`<img class="fx-image" src="${esc(art)}" alt="" draggable="false">`:""}</div>`;
  }).join("");
  const creatures=(!player||state.encounter)?board.monsterTokens.map(item=>{
    const figure=item.display==="model"&&!item.model?figureThumbnail(figureForToken(item)):"";
    const image=figure||dataURL(project.assets.find(asset=>asset.id===item.asset))||creatureURL(project.base,item.creatureId,mission?.gameSystem??project.gameSystem);
    return `<img class="mark creature-mark ${token?.id===item.id&&!player&&state.view==="creatures"?"picked":""}"
      data-layer="token" data-id="${esc(item.id)}" src="${esc(image)}" alt="${esc(item.label)}" title="${esc(item.label)}"
      draggable="false" style="left:${item.x}%;top:${item.y}%;width:${item.size}%;rotate:${item.rotation??0}deg;">`;
  }).join(""):"";
  let transform="";
  if(!player&&state.view==="effects"&&fx){
    if(fx.kind==="light"){
      const extent=fx.lighting.size+2*fx.lighting.spread;
      transform=frame(fx,"fx",boxForCenter(fx.x,fx.y,extent,extent*ratio));
    }else transform=frame(fx,"fx",fx);
  }
  if(!player&&state.view==="creatures"&&token)transform=frame(token,"token",boxForCenter(token.x,token.y,token.size,token.size*ratio));
  return `<div class="map-layer ${editable&&state.view==="effects"&&!player?"interactive":""}">${effects}</div>
    <div class="map-layer ${editable&&state.view==="creatures"&&!player?"interactive":""}">${creatures}</div>
    ${transform}
    ${board.fog.enabled&&player?'<div class="fog-preview" aria-label="Fog of war preview"></div>':""}`;
}

export function stageMarkup(view) {
  const {project,mission,board,state}=view;
  const map=board.map;
  const l=project.layout,p=project.palette;
  const player=state.preview==="player";
  const showLayout=state.view==="layout"&&!player;
  const grid=map.kind==="grid";
  const builtin=map.kind==="builtin"?MAPS.find(item=>item.id===map.id):null;
  const asset=map.kind==="image"?project.assets.find(item=>item.id===map.asset):null;
  const art=asset?dataURL(asset):builtin?mapURL(builtin):"";
  const ratio=grid?map.width/map.height:asset?asset.width/asset.height:1.6;
  const tools=state.view==="mission"&&grid&&!player?`<div class="tile-legend">${Object.entries(TILES).map(([id,label])=>
    action("tile",`<i style="background:${tileColors[id]}"></i>${label}`,`class="tile-button" data-id="${id}" aria-pressed="${Number(id)===state.tile}"`)).join("")}
    ${action("walls","Add walls",'class="tile-button"')}</div>`:"";
  const mapToolbar=showLayout?`<div class="mock-toolbar">${l.tools.filter(item=>item.visible).map(tool=>`<span class="tool-chip">${esc(tool.label)}</span>`).join("")}</div>`:"";
  const stageMap=`<div class="map-surface ${!player&&(tools||["effects","creatures"].includes(state.view))?"interactive":""}" style="--ratio:${ratio}" aria-label="${esc(board.title)} battlemap">
    ${grid?'<canvas id="canvas" class="base-art" role="img" aria-label="Editable top-down tile map"></canvas>':art?`<img class="base-art" id="map-image" src="${esc(art)}" alt="${esc(board.title)}">`:""}
    ${!grid&&board.grid?'<div class="map-grid"></div>':""}
    <div id="overlay">${layerMarkup(view)}</div></div>`;
  const stageHelp=player?"The player preview shows effects at these levels and only reveals creatures during an encounter.":
    state.placing==="token"?"Click the map to place the selected creature.":
    state.placing==="fx"?"Click the map to place the selected effect.":
    state.view==="mission"&&grid?"Choose a tile and draw on the map. The grid is editable until you export the mission.":
    state.view==="creatures"?"Choose a creature from the catalog. Place it on the map, then drag to reposition it.":
    state.view==="effects"?"Drag an effect to move it, or drag a corner to resize. Use Player preview to test its settings.":
    state.view==="generate"?"Generated scenes are editable. Open Scene to edit tiles, notes, or routes.":
    "This preview shows your live console colors, toolbar labels and panel position.";
  return `<div class="stage-head"><div><p class="kicker">${esc(mission.title)}</p><h1>${esc(board.title)}</h1></div>
    <div class="segment" aria-label="Preview view">${action("preview","DM",'data-id="dm" aria-pressed="'+!player+'"')}${action("preview","Player",'data-id="player" aria-pressed="'+player+'"')}</div></div>
  <div class="map-tools">
    <div class="cluster" aria-label="Map tools">
      ${action("layer-builder",iconMarkup("layers")+" Layers")}
      ${action("layer-builder",iconMarkup("image")+" Video & images",'data-id="media"')}
      ${action("layer-builder",iconMarkup("sun")+" Lights",'data-id="lights"')}
      ${action("weather",iconMarkup("rain")+" Weather",'aria-pressed="'+board.layers?.some(layer=>layer.type==="weather"&&layer.visible)+'"')}
    </div>
    ${tools}
    ${state.view==="effects"||state.view==="creatures"||player?`<div class="cluster">
      <label>Alert <select data-field="editor.alert" aria-label="Preview Alert">${options(stages,state.alert)}</select></label>
      <label>Water <select data-field="editor.water" aria-label="Preview water level">${options(stages,state.water)}</select></label>
      ${check("Encounter","editor.encounter",state.encounter)}
    </div>`:""}
    <span class="stage-fact">${grid?map.width+" × "+map.height+" tiles":"Image map"} ${board.monsterTokens.length?`· <span class="token-count">${board.monsterTokens.length} creatures</span>`:""}</span>
  </div>
  <div class="runtime-preview ${l.density}" style="--rt-background:${p.background};--rt-panel:${p.panel};--rt-text:${p.text};--rt-accent:${p.accent};--rt-line:${p.line};--rt-side:${limit(l.sidebarWidth*.083,17,33)}%;--rt-radius:${l.corners}px;--rt-font:${l.font*.13}px;">
    ${showLayout?`<div class="runtime-head"><div class="runtime-brand"><img src="${esc(logoURL(project))}" alt="">${esc(project.product)}</div><span class="badge">CONSOLE PREVIEW</span></div>`:""}
    <div class="runtime-grid ${showLayout?"side-"+l.sidebar:"board-only"}">
      <div class="map-pane">${l.toolbar==="top"?mapToolbar:""}${stageMap}${l.toolbar==="bottom"?mapToolbar:""}</div>
      ${showLayout?`<div class="mock-side"><strong>CONTROLS</strong><span class="mock-chip">Alert ${state.alert} / 4</span>${l.show.encounters?'<span class="mock-chip">Encounter</span>':""}
        ${l.show.sound?'<span class="mock-chip">Soundboard</span>':""}<small>Player Display</small></div>`:""}
    </div>
  </div>
  <p class="stage-note">${stageHelp}</p>`;
}

export function refreshMap(view,stage) {
  const canvas=stage.querySelector("#canvas");
  if(canvas){
    const map=view.board.map;
    drawGrid(canvas,map,view.board.grid);
    if(canvas.dataset.materialStyle!==map.style){
      canvas.dataset.materialStyle=map.style;
      void loadGridTextures(map).then(()=>{
        if(canvas.isConnected&&canvas.dataset.materialStyle===map.style)drawGrid(canvas,map,view.board.grid);
      });
    }
  }
  const image=stage.querySelector("#map-image");
  if(image&&view.board.map.kind==="builtin")image.addEventListener("load",()=>{
    if(image.isConnected&&image.naturalHeight)image.closest(".map-surface").style.setProperty("--ratio",image.naturalWidth/image.naturalHeight);
  },{once:true});
}
