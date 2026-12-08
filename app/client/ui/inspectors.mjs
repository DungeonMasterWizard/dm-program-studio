import {BRUSH_ASSETS,FX,MAPS,PERMISSIONS,STYLES,TEMPLATES} from "../project.mjs";
import {esc,action,check,field,text,select,heading,section,pair,rangeOptions} from "./controls.mjs";
import {defaultSystem,systemCreatures,systems} from "../table/systems.mjs";
import {places,objectives,storyTypes} from "../adventure-data.mjs";
import {iconMarkup} from "../table/icons.mjs";
import {weatherPresets} from "../table/weather.mjs";
import {figureOptions} from "../table/figures.mjs";

const labelChoices=values=>values.map(item=>[item,item[0].toUpperCase()+item.slice(1)]);
const levels=rangeOptions(4);
const imageOptions=project=>project.assets.map(asset=>[asset.id,asset.name]);
const data=(name,value)=>`data-${name}="${esc(value)}"`;

export function layoutInspector({project:p}) {
  const l=p.layout;
  return heading("PROGRAM DESIGN","Layout & branding")
    +section("Identity",`<div class="fields">${field("Program name","project.product",p.product,"text",'maxlength="70"')}
</div>
      <div class="file-buttons">${action("logo",p.logo?"Replace logo":"Import logo")}${p.logo?action("logo-reset","Use Studio logo"):""}</div>`)
    +section("Color palette",`<div class="fields">
      ${pair(field("Background","project.palette.background",p.palette.background,"color"),field("Panels","project.palette.panel",p.palette.panel,"color"))}
      ${pair(field("Text","project.palette.text",p.palette.text,"color"),field("Accent","project.palette.accent",p.palette.accent,"color"))}
      ${field("Outlines","project.palette.line",p.palette.line,"color")}</div>`)
    +section("Live console",`<div class="fields">
      ${pair(select("Control panel","project.layout.sidebar",labelChoices(["right","left","below"]),l.sidebar),select("Map toolbar","project.layout.toolbar",[["top","Above map"],["bottom","Below map"]],l.toolbar))}
      ${pair(field("Panel width (px)","project.layout.sidebarWidth",l.sidebarWidth,"number",'min="210" max="400"'),select("Spacing","project.layout.density",[["normal","Comfortable"],["compact","Compact"]],l.density))}
      ${pair(field("Text scale (%)","project.layout.font",l.font,"number",'min="85" max="120"'),field("Corner radius","project.layout.corners",l.corners,"number",'min="0" max="22"'))}
      ${check("Show soundboard button","project.layout.show.sound",l.show.sound)}
      ${check("Show encounter button","project.layout.show.encounters",l.show.encounters)}
      ${check("Enable Player Display pan and zoom","project.layout.playerZoom",l.playerZoom)}
      </div>`)
    +section("Map buttons",`<p class="hint">Rename, hide, or reorder buttons in the live map toolbar.</p>
      ${l.tools.map((tool,i)=>`<div class="tool-row">
        <input type="checkbox" title="Show ${esc(tool.label)}" aria-label="Show ${esc(tool.label)}" data-field="project.layout.tools.${i}.visible" ${tool.visible?"checked":""}>
        <input type="text" aria-label="${esc(tool.id)} button name" data-field="project.layout.tools.${i}.label" maxlength="35" value="${esc(tool.label)}">
        ${action("tool-up","↑",data("index",i)+' aria-label="Move '+esc(tool.label)+' up" '+(!i?"disabled":""))}
        ${action("tool-down","↓",data("index",i)+' aria-label="Move '+esc(tool.label)+' down" '+(i===l.tools.length-1?"disabled":""))}</div>`).join("")}`);
}

export function missionInspector({project,mission,board}) {
  const choices=mission.boards.filter(item=>item.id!==board.id).map(item=>[item.id,item.title]);
  const map=board.map;
  const routeRows=board.routes.map((route,i)=>`<div class="route">
    ${select("Destination","board.routes."+i+".to",choices,route.to)}
    ${field("Route label","board.routes."+i+".label",route.label,"text",'maxlength="80"')}
    ${pair(select("Max Alert","board.routes."+i+".maxAlert",levels,route.maxAlert),select("Require","board.routes."+i+".match",[["all","All selected"],["any","Any selected"]],route.match))}
    ${PERMISSIONS[project.base].map(p=>`<label class="check"><input type="checkbox" data-field="route.${i}.${p}" ${route.permissions.includes(p)?"checked":""}> ${p}</label>`).join("")}
    <div class="file-buttons">${action("remove-route","Remove route",data("index",i))}</div>
  </div>`).join("");
  return heading("LIVE SESSION DATA","Missions & maps")
    +section("Mission",`<div class="fields">${field("Mission name","mission.title",mission.title,"text",'maxlength="100"')}
      ${text("Mission brief","mission.brief",mission.brief,3)}
      ${pair(select("Starting Alert","mission.alert",levels,mission.alert),select("Party level","mission.party.level",rangeOptions(20,1),mission.party.level))}
      ${select("Party size","mission.party.size",rangeOptions(8,1),mission.party.size)}</div>
      <div class="file-buttons">${action("add-scene","Add scene")}${action("remove-mission","Delete mission",'class="danger" '+(project.missions.length<2?"disabled":""))}</div>`)
    +section("Scene & battlemap",`<div class="fields">
      ${field("Scene name","board.title",board.title,"text",'maxlength="100"')}
      ${map.kind==="grid"?select("Terrain style","board.map.style",Object.entries(STYLES),map.style):""}
      ${select("Map artwork","editor.mapPick",[["current",map.kind==="grid"?"Editable tile map":map.kind==="image"?"Imported image":"Current template map"],...MAPS.filter(item=>item.base===project.base).map(item=>[item.id,item.label])],"current")}
      ${check("Show game grid","board.grid",board.grid)}
      ${check("Cover with fog","board.fog.enabled",board.fog.enabled)}</div>
      <div class="file-buttons">${action("map-upload","Import image")}${action("blank-map","New blank grid")}${action("remove-scene","Delete scene",'class="danger" '+(mission.boards.length<2?"disabled":""))}</div>
      ${map.kind==="grid"?'<p class="hint">Choose a tile above the map and draw. Add wall edges automatically when the floor plan is ready.</p>':""}`)
    +section("At the table",`<div class="fields">${text("Read aloud","board.readAloud",board.readAloud,3)}
      ${text("DM notes, checks and hazards","board.notes",board.notes,4)}
      ${text("Player handout","board.handout",board.handout,3)}
      ${board.hints.map((hint,i)=>text("Hint "+(i+1),"board.hints."+i,hint,1,1000)).join("")}</div>`)
    +section("Scene links",`<div class="routelist">${routeRows}</div><p class="hint">Scenes follow list order until you add a route. Link paths can depend on Alert and permissions.</p>
      ${action("add-route","Add route",choices.length?"":"disabled")}`);
}

export function effectInspector({project,board,state,fx}) {
  const meta=FX[fx?.kind];
  let properties="";
  if(fx&&meta){
    const light=meta.group==="light",brush=meta.group==="brush",flood=meta.group==="flood";
    const allImages=[["","Default or none"],...(meta.group==="image"?[]:BRUSH_ASSETS),...imageOptions(project)];
    properties=section("Selected effect",`<div class="fields">
      ${field("Label","fx.name",fx.name,"text",'maxlength="100"')}
      ${check("Enabled at the start","fx.on",fx.on)}
      ${pair(field("X position (%)","fx.x",fx.x.toFixed(1),"number",'min="0" max="100" step=".5"'),field("Y position (%)","fx.y",fx.y.toFixed(1),"number",'min="0" max="100" step=".5"'))}
      ${light?pair(field("Source size","fx.lighting.size",fx.lighting.size,"number",'min=".4" max="15" step=".1"'),field("Spread","fx.lighting.spread",fx.lighting.spread,"number",'min="0" max="50" step=".5"')):
        pair(field("Width (%)","fx.width",fx.width,"number",'min="1" max="100" step=".5"'),field("Height (%)","fx.height",fx.height,"number",'min="1" max="100" step=".5"'))}
      ${!flood?pair(field("Color","fx.color",fx.color,"color"),field("Cycle seconds","fx.seconds",fx.seconds,"number",'min=".15" max="60" step=".1"')):""}
      ${light?`${select("Animation","fx.lighting.mode",labelChoices(["steady","pulse","blink"]),fx.lighting.mode)}
        ${pair(select("Trigger","fx.lighting.trigger",[["enabled","When enabled"],["alert","Alert level"],["water","Water level"]],fx.lighting.trigger),
          select("Minimum level","fx.lighting.threshold",levels,fx.lighting.threshold))}
        ${field("Edge softness","fx.lighting.softness",fx.lighting.softness,"range",'min=".05" max="1" step=".05"')}
        ${check("Use Alert color","fx.lighting.alertColor",fx.lighting.alertColor)}`:""}
      ${brush?select("Minimum Alert","fx.minAlert",levels,fx.minAlert):""}
      ${flood?select("Flood level","fx.level",rangeOptions(4,1),fx.level):""}
      ${flood||brush?pair(field("Opacity","fx.opacity",fx.opacity,"range",'min=".1" max="1" step=".05"'),field("Edge softness","fx.softness",fx.softness,"range",'min="0" max="1" step=".05"')):""}
      ${fx.kind==="water"?check("Follow water level","fx.follow",fx.follow):""}
      ${!light&&!flood?select("Image or animated GIF","fx.asset",allImages,fx.asset):""}
      </div>
      <div class="file-buttons">${!light&&!flood?action("fx-upload","Import texture"):""}${action("delete-fx","Remove effect",'class="danger"')}</div>`);
  }
  return heading("MAP LAYERS","Effects")
    +section("Place an effect",`<div class="fields">${select("Effect type","editor.effectType",Object.entries(FX).map(([key,item])=>[key,item.label]),state.effectType)}
      ${action("place-fx",state.placing==="fx"?"Cancel placement":"Place on map",'class="accent" aria-pressed="'+(state.placing==="fx")+'"')}
      ${board.effects.some(fx=>fx.kind==="flood")?check("Keep lower flood zones visible","board.floodCumulative",board.floodCumulative):""}</div>
      <p class="hint">${state.placing==="fx"?"Click the map to place this effect.":"Place an effect, then drag it to move it. Test triggers with the preview levels."}</p>
      <div class="fx-list">${board.effects.map(item=>action("pick-fx",`<span class="swatch" style="--swatch:${item.color}"></span>${esc(item.name)}`,data("id",item.id)+' aria-pressed="'+(fx?.id===item.id)+'"')).join("")}</div>`)
    +properties;
}

export const creatureURL=(base,id,system=defaultSystem(base))=>{
  if(systemCreatures.some(row=>row.id===id)||id==="reptilian-advanced-soldier")return "/table/art/monsters/"+encodeURIComponent(id)+".webp";
  return "/media/creatures/fantasy/"+encodeURIComponent(id)+".png";
};
const crLabel=item=>"CR "+item.cr+(item.size?" · "+item.size:"");
export function creatureCatalog({project,state,catalog}) {
  const search=state.query.trim().toLowerCase();
  const filtered=catalog?.filter(item=>[item.name,item.type].some(value=>value.toLowerCase().includes(search)))??[];
  const total=Math.max(1,Math.ceil(filtered.length/12));
  const page=Math.min(total-1,state.page);
  return `<div class="creature-cards">${filtered.slice(page*12,page*12+12).map(item=>
    action("pick-creature",`<img src="${creatureURL(project.base,item.id,project.gameSystem)}" alt="" loading="lazy"><strong>${esc(item.name)}</strong><small>${esc(crLabel(item))}</small>`,
      `class="creature-card" ${data("id",item.id)} aria-pressed="${state.creature===item.id}"`)).join("")}</div>
    ${catalog===null?'<p>Loading catalog…</p>':!filtered.length?'<p>No matching creatures.</p>':""}
    <div class="pagination">${action("catalog-prev","‹ Previous",page===0?"disabled":"")}<span>${filtered.length} results · ${page+1}/${total}</span>${action("catalog-next","Next ›",page===total-1?"disabled":"")}</div>`;
}
export function creatureInspector(view) {
  const {project,board,state,catalog,token}=view;
  const chosen=catalog?.find(item=>item.id===state.creature);
  const selection=chosen?section("Selected creature",`<div class="chosen-creature">
    <img src="${creatureURL(project.base,chosen.id,project.gameSystem)}" alt="${esc(chosen.name)} overhead token">
    <div><strong>${esc(chosen.name)}</strong><p>${esc(chosen.type)} · ${esc(crLabel(chosen))}</p></div></div>
    <div class="file-buttons">${action("place-token",state.placing==="token"?"Cancel placement":"Place on map",'class="accent" aria-pressed="'+(state.placing==="token")+'"')}
      <a class="button" href="${creatureURL(project.base,chosen.id,project.gameSystem)}" download>Download token image</a></div>
    ${state.placing==="token"?'<p class="hint">Click the map to place this creature.</p>':""}`):"";
  return heading("ENCOUNTER ART","Creatures")+selection+section("Placed creatures",`<p class="hint">These are DM-only until you start the scene’s encounter. Fog can still obscure them.</p>
    <div class="placed-list">${board.monsterTokens.map(item=>action("pick-token",esc(item.label),data("id",item.id)+' aria-pressed="'+(item.id===token?.id)+'"')).join("")}</div>
    ${token?`<div class="fields">
      ${field("Token label","token.label",token.label,"text",'maxlength="90"')}
      ${field("Size (% of map width)","token.size",token.size,"range",'min="2" max="30" step=".5"')}
      ${select("Map display","token.display",[["icon","Creature artwork"],["model","Top-down 3D model"]],token.display??"icon")}
      ${token.display==="model"?select("Built-in model","token.figure",figureOptions,token.figure??""):""}
      ${token.display==="model"&&token.model?.clips?.length?select("Attack clip","token.model.clip",[["","Automatic"],...token.model.clips.map(name=>[name,name])],token.model.clip):""}
      ${token.model?`<small>${esc(token.model.name)}</small>`:""}
      </div><div class="file-buttons">${action("token-upload","Replace PNG")}${token.asset?action("token-reset","Use catalog art"):""}
      ${action("token-model","Import 3D model")}${token.model?action("token-model-reset","Use built-in 3D"):""}${action("delete-token","Remove token",'class="danger"')}</div>`:""}`)
    +section(systems[project.gameSystem??defaultSystem(project.base)].name+" catalog",`<div class="catalog-controls">
      <input type="search" data-field="editor.query" aria-label="Search creatures" placeholder="Search name or type…" value="${esc(state.query)}">
      <div id="catalog-list">${creatureCatalog(view)}</div></div>`);
}
export function generationInspector({state,mission}) {
  const g=state.gen;
  const labels=data=>Object.entries(data).map(([key,value])=>[key,value.name??value.label]);
  return heading("","Map & Story")
    +section("Generate an adventure",`<div class="fields">
      ${state.ai?select("Mode","gen.mode",[["procedural","Offline generator"],["ollama","Local model · Ollama"]],g.mode):""}
      ${g.mode==="ollama"?`
        ${field("Local port","gen.port",g.port,"number",'min="1024" max="65535"')}
        ${select("Installed model","gen.model",g.models.length?g.models.map(item=>[item,item]):[["","No models loaded"]],g.model)}
        ${action("models","Find local models",state.busy?"disabled":"")}
        <p class="hint">Start Ollama and install a model first. The studio sends your brief only to 127.0.0.1.</p>`:
        `${select("Mission type","gen.objective",labels(objectives),g.objective)}
        ${select("Story type","gen.storyType",labels(storyTypes),g.storyType)}
        ${select("Weather","gen.weather",[["off","Off"],...labels(weatherPresets)],g.weather)}`}
      ${pair(select("Environment","gen.style",g.mode==="ollama"?Object.entries(STYLES).filter(([key])=>["ship","ruins","cavern","forest"].includes(key)):labels(places),g.style),select("Scenes","gen.scenes",rangeOptions(4,1),g.scenes))}
      ${action("generate-mission",iconMarkup("spark")+" Generate mission",'class="accent" '+(state.busy?"disabled":""))}
      ${action("generate-map",iconMarkup("map")+" Replace current map",state.busy?"disabled":"")}
      ${g.mode==="procedural"?action("preview-story",iconMarkup("book")+" Preview story",state.busy?"disabled":""):""}
      <details><summary>Generation settings</summary><div class="fields">
        ${pair(field("Grid columns","gen.width",g.width,"number",'min="24" max="52"'),field("Grid rows","gen.height",g.height,"number",'min="16" max="34"'))}
        ${g.mode==="procedural"?`<div class="seed-field">${field("Map seed","gen.mapSeed",g.mapSeed,"text",'maxlength="80"')}${action("reroll-map",iconMarkup("dice"),'title="Randomize map seed" aria-label="Randomize map seed"')}</div>
          <div class="seed-field">${field("Story seed","gen.storySeed",g.storySeed,"text",'maxlength="80"')}${action("reroll-story",iconMarkup("dice"),'title="Randomize story seed" aria-label="Randomize story seed"')}</div>`:""}
        ${text("DM direction","gen.prompt",g.prompt,4,2400)}
        <p>${mission.party.size} players at level ${mission.party.level}</p></div></details>
      ${state.busy==="generate"&&g.mode==="ollama"?action("cancel-generate","Cancel generation"):""}
      ${g.message?`<p class="message" role="status">${esc(g.message)}</p>`:""}
    </div>`);
}
