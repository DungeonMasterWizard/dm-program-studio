import {animationFromPrompt,lookupPreset,presetsFor} from "./catalog.mjs";
import {array,cleanMedia,defaultScene,fixtureTypes,layerTypes,newId,newLayer,pct,promptAppearance,triggerBinding,triggerObjects,triggerZones} from "./model.mjs";
import {bound,boxForCenter,cornerScale,corners,resizeCenteredBox} from "./map-transform.mjs";
import {createLayerRenderer} from "./map-renderer.mjs";
import {addReferences,onReferences,readDataURL,referenceBlob,referenceList} from "./references.mjs";
import {button,check,element,field,input,number,options,row,selectEntries,textarea} from "./dom.mjs";
import {iconButton,iconNode,layerIcons} from "./icons.mjs";
import {weatherPresets} from "./weather.mjs";
import {hasFixtureArt} from "./fixture-art.mjs";

const fantasyPresets={terrain:"forest-soil-natural",wall:"wall-0-0",objects:"prop-12-0",lights:"campfire",animation:"flame-3",weather:"rain"};
const sciFiPresets={terrain:"ship-deck-natural",wall:"wall-8-0",objects:"prop-13-0",lights:"walllamp",animation:"portal-3",weather:"rain"};
const layerDefaults=system=>["stargate","sw5e","starcraft","warhammer40k"].includes(system)?sciFiPresets:fantasyPresets;
const categoryFor={terrain:"Terrain",wall:"Walls",objects:"Objects",media:"Custom media"};
const fromMedia=media=>/^(?:data:|dm-media:)video\//.test(media)?"Video":media.startsWith("data:image/gif;")?"GIF":"Image";
const transformable=new Set(["lights","objects","media","animation"]);
const pointDistance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const defaultNames={terrain:"Terrain brush",wall:"Wall spline",objects:"Object",lights:"Light",triggers:"Trigger area",media:"Media",animation:"Animation"};

function readVideoMetadata(file){
  if(file.size>43*1024*1024)throw new Error("Video layers support clips under 43 MB.");
  const video=document.createElement("video");
  const url=URL.createObjectURL(file);
  return new Promise((resolve,reject)=>{
    const finish=error=>{
      clearTimeout(timer);
      video.onloadedmetadata=video.onerror=null;
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(url);
      if(error)reject(new Error(error));else resolve();
    };
    const unsupported="This clip could not be decoded. Try H.264 MP4 or VP8/VP9 WebM.";
    const timer=setTimeout(()=>finish(unsupported),10000);
    video.preload="metadata";
    video.onloadedmetadata=()=>finish(video.videoWidth>0&&video.videoHeight>0?"":unsupported);
    video.onerror=()=>finish(unsupported);
    video.src=url;
  });
}

export function referenceImporter(system="",onImported) {
  let category="Objects";
  const status=element("p",{role:"status",className:"dm-muted"});
  const upload=element("input",{type:"file",accept:"image/png,image/jpeg,image/webp,image/gif",multiple:true});
  upload.setAttribute("webkitdirectory","");
  upload.setAttribute("aria-label","Select an image folder");
  upload.addEventListener("change",async()=>{
    if(!upload.files.length)return;
    status.textContent="Importing images…";
    try{
      const count=await addReferences(upload.files,{category,system});
      status.textContent=count+" images imported into "+category+".";
      onImported?.();
    }catch(error){status.textContent=error.message;}
    upload.value="";
  });
  const categories=["Objects","Tokens","Terrain","Walls","Buildings","Vehicles","Lighting","Effects","Custom media"];
  const custom=input("",value=>{category=value.trim()||"Unsorted";},{maxLength:80,placeholder:"Category name",
    onInput:event=>{category=event.target.value.trim()||"Unsorted";}});
  const customRow=field("Custom category",custom);
  customRow.hidden=true;
  const select=options([...categories.map(name=>[name,name]),["","Custom category…"]],category,value=>{
    customRow.hidden=Boolean(value);category=value||custom.value.trim()||"Unsorted";
  });
  return element("div",{className:"dm-form"},field("Asset category",select),customRow,field("Choose folder",upload),status);
}

export function mountBuilder(host,initial) {
  let {board,background,ratio=1.6,onChange,onSelection=()=>{},onStatus=()=>{},system="",characters=[],tracks=[],storeMedia=readDataURL,useReferenceIds=false,ai=false}=initial;
  let selectedId=array(board.layers).find(layer=>layer.type===initial.layerType)?.id??(initial.layerType?"":array(board.layers).at(-1)?.id??""),itemId="",tool="place",
    preset=array(board.layers).find(layer=>layer.id===selectedId)?.material||layerDefaults(system)[array(board.layers).find(layer=>layer.id===selectedId)?.type]||"",
    filter="",group="",media="",reference="",library=[],draft=null,spline=[];
  let drag=null,previewBoard=null,pendingAnimation=null,draggedLayer="",zoom=100;
  const announce=value=>{status.textContent=value;onStatus(value);};
  const pane=element("div",{className:"dm-builder"});
  const layerPanel=element("aside",{className:"dm-layer-panel","aria-label":"Map layers"});
  const scenePane=element("section",{className:"dm-builder-center","aria-label":"Editable map"});
  const inspector=element("aside",{className:"dm-builder-inspector","aria-label":"Layer properties"});
  const stage=element("div",{className:"dm-map-stage",tabIndex:0,"aria-label":"Draw or place an item on the map",style:{aspectRatio:ratio}});
  const bg=element("img",{className:"dm-builder-base",src:background||undefined,alt:""});
  if(!background)bg.hidden=true;
  const layersHost=element("div",{className:"dm-layer-host"});
  const handles=element("div",{className:"dm-builder-handles"});
  const status=element("p",{className:"dm-muted",role:"status"});
  const tools=element("div",{className:"dm-controls dm-builder-tools","aria-label":"Selected layer tools"});
  const viewport=element("div",{className:"dm-builder-viewport",tabIndex:0,"aria-label":"Map canvas viewport"},stage);
  const zoomText=element("output",{className:"dm-map-zoom-readout"},"100%");
  function setZoom(value){
    zoom=bound(value,75,250);
    stage.style.width=zoom+"%";
    zoomText.textContent=zoom+"%";
  }
  const camera=row(button("−",()=>setZoom(zoom-25),{"aria-label":"Zoom out"}),zoomText,
    button("+",()=>setZoom(zoom+25),{"aria-label":"Zoom in"}),button("Fit",()=>{setZoom(100);viewport.scrollTop=viewport.scrollLeft=0;}));
  camera.classList.add("dm-builder-camera");
  stage.style.backgroundImage="none";stage.append(bg,layersHost,handles);
  scenePane.append(element("div",{className:"dm-builder-workbar"},tools,camera),viewport,status);
  pane.append(layerPanel,scenePane,inspector);host.replaceChildren(pane);
  const renderer=createLayerRenderer(layersHost);
  const layers=()=>array(board.layers);
  const layer=()=>layers().find(item=>item.id===selectedId);
  const chosen=()=>layer()?.items.find(item=>item.id===itemId);
  const selection=()=>{
    const current=layer(),item=chosen();
    if(item)onSelection({kind:"item",id:item.id,layerId:current.id,layerType:current.type});
    else if(current)onSelection({kind:"layer",id:current.id});
  };
  function setBoard(next,commit=true,redraw=true) {
    board=next;
    previewBoard=null;
    if(commit)onChange(next);
    if(redraw)render();
    else paint();
  }
  function patchLayer(patch) {setBoard({...board,layers:layers().map(item=>item.id===selectedId?{...item,...patch}:item)});}
  function patchItem(patch) {
    const current=layer();
    if(!current||!chosen())return;
    patchLayer({items:current.items.map(item=>item.id===itemId?{...item,...patch}:item)});
  }
  function selectLayer(id) {
    selectedId=id;itemId="";tool="place";draft=null;pendingAnimation=null;spline=[];group="";filter="";media="";reference="";
    preset=layer()?.material||layerDefaults(system)[layer()?.type]||"";
    render();selection();
  }
  function addLayer(type) {
    const next=newLayer(type);
    next.material=layerDefaults(system)[type]??"";
    const result={...board,grid:type==="grid"?false:board.grid,layers:[...layers(),next]};
    selectedId=next.id;itemId="";preset=next.material;tool="place";group="";filter="";
    setBoard(result);selection();
  }
  function moveLayer(delta) {
    const copy=layers().slice(),index=copy.findIndex(item=>item.id===selectedId);
    if(index<0||index+delta<0||index+delta>=copy.length)return;
    [copy[index],copy[index+delta]]=[copy[index+delta],copy[index]];
    setBoard({...board,layers:copy});selection();
  }
  function removeLayer() {
    const remaining=layers().filter(item=>item.id!==selectedId);
    selectedId=remaining.at(-1)?.id??"";itemId="";
    setBoard({...board,layers:remaining});selection();
  }
  function patchPreview(layerValue,change) {
    previewBoard={...board,layers:layers().map(item=>item.id===layerValue.id?{...item,...change}:item)};
    paint();
  }
  function itemBox(item,kind) {
    if(kind==="media")return boxForCenter(item.x,item.y,item.width,item.height);
    const scale=kind==="objects"?(lookupPreset("objects",item.preset)?.scale??1):kind==="lights"?2:1;
    const width=kind==="lights"&&hasFixtureArt(item.preset)?item.fixtureSize??5:item.size*scale;
    return boxForCenter(item.x,item.y,width,width*ratio);
  }
  function itemAt(current,point) {
    let best=null;
    for(const item of current.items){
      const anchor=current.type==="triggers"?{x:item.x+item.width/2,y:item.y+item.height/2}:item;
      const distance=pointDistance(anchor,point);
      const box=transformable.has(current.type)?itemBox(item,current.type):null;
      const hit=box?point.x>=box.x&&point.x<=box.x+box.width&&point.y>=box.y&&point.y<=box.y+box.height:
        distance<=Math.max(3,item.size*.5);
      if(hit&&(!best||distance<best.distance))best={item,distance};
    }
    return best?.item;
  }
  function addItem(item) {
    const current=layer();
    if(!current)return;
    if(current.type==="animation"&&pendingAnimation?.preset===item.preset)item={...item,...pendingAnimation};
    itemId=item.id;
    if(transformable.has(current.type))tool="select";
    patchLayer({items:[...current.items,item]});selection();
    announce(item.name+" placed.");
  }
  const loc=event=>{
    const box=stage.getBoundingClientRect();
    return {x:pct(100*(event.clientX-box.left)/box.width),y:pct(100*(event.clientY-box.top)/box.height)};
  };
  function newItem(current,point) {
    const kind=current.type;
    const selected=lookupPreset(kind,preset);
    const fixture=fixtureTypes[preset];
    const name=selected?.name??fixture?.name??defaultNames[kind];
    return {id:newId(),name,x:point.x,y:point.y,width:24,height:22,size:fixture?.fixtureSize?fixture.radius:current.size,color:fixture?.color??current.color,
      preset:fixture?preset:selected?.id??"",opacity:1,rotation:0,speed:selected?.speed??1,
      style:fixture?.style??(fixture&&["candle","torch"].includes(preset)?"pulse":"steady"),fixtureSize:fixture?.fixtureSize,
      enabled:true,loop:true,keyBlack:false,binding:null,points:[],softness:.6,
      ...(kind==="triggers"?{once:true,playerText:"",dmText:"",hint:"",key:"",activate:[],soundEnabled:false,sound:"",startEncounter:false}:{}),
      ...(kind==="media"?{media,name:media?fromMedia(media):"Media"}:{})};
  }
  function finishSpline() {
    const current=layer();
    if(current?.type!=="wall"||spline.length<2){announce("Choose at least two points for the wall.");return;}
    const anchor={x:spline[0][0],y:spline[0][1]};
    const points=spline;spline=[];draft=null;previewBoard=null;
    addItem({...newItem(current,anchor),points});
  }
  const selectItem=item=>{
    itemId=item?.id??"";tool="select";render();selection();
  };
  stage.addEventListener("pointerdown",event=>{
    if(event.button!==0||drag)return;
    const current=layer();
    if(!current)return;
    stage.focus();selection();
    const point=loc(event),kind=current.type;
    if(tool==="select"){
      const corner=event.target.closest("[data-resize-corner]")?.dataset.resizeCorner;
      const item=corner||event.target.closest(".dm-transform-box")?chosen():itemAt(current,point);
      if(!item){selectItem(null);return;}
      itemId=item.id;selection();renderInspector();
      drag={type:corner?"resize":"move",item,point,id:event.pointerId,corner,
        box:corner?itemBox(item,current.type):null};
      stage.setPointerCapture(event.pointerId);
      paint();
      event.preventDefault();
      return;
    }
    if(kind==="grid"||kind==="weather")return;
    if(kind==="wall"){
      spline.push([point.x,point.y]);
      draft={...newItem(current,point),id:"spline-preview",points:spline};
      patchPreview(current,{items:[...current.items,draft]});renderTools();
      return;
    }
    if(kind==="terrain"||kind==="fog"||kind==="lights"&&tool==="brush"){
      drag={type:"brush",id:event.pointerId,mark:{id:newId(),points:[[point.x,point.y]],size:current.size,
        opacity:current.brushOpacity??1,color:current.color,preset,erase:tool==="erase",softness:current.brushSoftness??.6}};
      patchPreview(current,{strokes:[...current.strokes,drag.mark]});
      stage.setPointerCapture(event.pointerId);
      return;
    }
    if(kind==="triggers"){
      drag={type:"zone",point,id:event.pointerId,item:{...newItem(current,point),width:1,height:1}};
      patchPreview(current,{items:[...current.items,drag.item]});
      stage.setPointerCapture(event.pointerId);
      return;
    }
    if(kind==="media"&&!media){announce("Choose a photo, GIF, MP4, or WebM to place.");return;}
    const next=newItem(current,point);
    if(kind==="objects"&&media)Object.assign(next,{media,preset:"",name:library.find(item=>item.id===reference)?.name??"Reference object"});
    addItem(next);
  });
  stage.addEventListener("pointermove",event=>{
    const current=layer();
    if(!drag||drag.id!==event.pointerId||!current)return;
    const point=loc(event);
    if(drag.type==="brush"){
      const last=drag.mark.points.at(-1);
      if(pointDistance({x:last[0],y:last[1]},point)<.15)return;
      drag.mark={...drag.mark,points:[...drag.mark.points,[point.x,point.y]]};
      patchPreview(current,{strokes:[...current.strokes,drag.mark]});
    }else if(drag.type==="zone"){
      const x=Math.min(point.x,drag.point.x),y=Math.min(point.y,drag.point.y);
      drag.item={...drag.item,x,y,width:Math.max(1,Math.abs(point.x-drag.point.x)),height:Math.max(1,Math.abs(point.y-drag.point.y))};
      patchPreview(current,{items:[...current.items,drag.item]});
    }else if(drag.type==="resize"){
      const dx=point.x-drag.point.x,dy=point.y-drag.point.y,item=drag.item;
      const factor=cornerScale(drag.box,drag.corner,dx,dy,ratio);
      const patch=current.type==="media"?resizeCenteredBox(drag.box,drag.corner,dx,dy):
        current.type==="lights"&&hasFixtureArt(item.preset)?{fixtureSize:bound((item.fixtureSize??5)*factor,1,25)}:
        {size:bound(item.size*factor,1,100)};
      drag.moved={...item,...patch};
      patchPreview(current,{items:current.items.map(previous=>previous.id===item.id?drag.moved:previous)});
    }else{
      const dx=point.x-drag.point.x,dy=point.y-drag.point.y,item=drag.item;
      const value={...item,x:pct(item.x+dx),y:pct(item.y+dy),points:item.points?.map(([x,y])=>[pct(x+dx),pct(y+dy)])??[]};
      drag.moved=value;
      patchPreview(current,{items:current.items.map(previous=>previous.id===item.id?value:previous)});
    }
  });
  stage.addEventListener("pointerup",event=>{
    if(!drag||drag.id!==event.pointerId)return;
    const current=layer(),last=drag;drag=null;
    if(!current||current.id!==selectedId){previewBoard=null;paint();return;}
    if(last.type==="brush")patchLayer({strokes:[...current.strokes,last.mark]});
    else if(last.type==="zone"){
      const zone=last.item;
      if(zone.width===1&&zone.height===1){zone.width=Math.min(20,100-zone.x)||1;zone.height=Math.min(18,100-zone.y)||1;}
      addItem(zone);
    }else if(last.moved)patchItem(last.moved);
    else {previewBoard=null;paint();}
  });
  function cancelDrag(event){
    if(drag?.id!==event.pointerId)return;
    drag=null;previewBoard=null;paint();
  }
  stage.addEventListener("pointercancel",cancelDrag);
  stage.addEventListener("lostpointercapture",cancelDrag);
  stage.addEventListener("keydown",event=>{
    if(event.key==="Enter"&&spline.length){event.preventDefault();finishSpline();}
    if(event.key==="Escape"){spline=[];drag=null;previewBoard=null;renderTools();paint();}
  });
  stage.addEventListener("contextmenu",()=>{
    if(!layer())return;
    selection();
  });
  function paint() {
    const active=previewBoard??board;
    renderer.update(array(active.layers),{view:"editor",scene:defaultScene()});
    handles.replaceChildren();
    const current=layer();
    const item=drag?.moved??chosen();
    if(!item||tool!=="select")return;
    if(transformable.has(current.type)){
      const box=itemBox(item,current.type);
      const frame=element("div",{className:"dm-transform-box",title:"Drag inside to move",
        style:{left:box.x+"%",top:box.y+"%",width:box.width+"%",height:box.height+"%"}});
      for(const corner of Object.keys(corners))frame.append(element("span",{className:"dm-resize-handle "+corner,
        "data-resize-corner":corner,title:"Drag to resize","aria-hidden":"true"}));
      handles.append(frame);
    }else handles.append(element("span",{className:"dm-map-pin",style:{left:item.x+"%",top:item.y+"%"}},item.name));
  }

  function renderTools() {
    const type=layer()?.type;
    const labels={terrain:"Paint",fog:"Add fog",wall:"Draw spline",lights:"Place light",triggers:"Draw area",media:"Place media",objects:"Place object",animation:"Place animation"};
    const selectMode=(value)=>{tool=value;spline=[];previewBoard=null;renderTools();paint();};
    tools.replaceChildren();
    tools.hidden=!type||["grid","weather"].includes(type);
    if(tools.hidden)return;
    tools.append(iconButton(layerIcons[type],labels[type],()=>selectMode("place"),{"aria-pressed":tool==="place"}),
      type==="terrain"||type==="fog"?iconButton("erase","Erase",()=>selectMode("erase"),{"aria-pressed":tool==="erase"}):
      iconButton("cursor","Select / move",()=>selectMode("select"),{"aria-pressed":tool==="select"}));
    if(type==="lights")tools.append(iconButton("brush","Ambient brush",()=>selectMode("brush"),{"aria-pressed":tool==="brush"}));
    if(type==="wall")tools.append(button("Finish spline",finishSpline,{disabled:spline.length<2}),button("Cancel spline",()=>selectMode("place"),{disabled:!spline.length}));
  }
  function renderLayers() {
    const addType=options(Object.entries(layerTypes),layer()?.type??initial.layerType??"terrain",()=>{},{"aria-label":"New layer type"});
    const list=element("div",{className:"dm-layer-list"});
    for(const layer of [...layers()].reverse()){
      const line=element("div",{className:"dm-layer-row"+(!layer.visible?" dm-layer-hidden":""),draggable:true,
        onDragStart:event=>{
          draggedLayer=layer.id;event.dataTransfer.effectAllowed="move";event.dataTransfer.setData("text/plain",layer.id);
        },
        onDragOver:event=>{
          if(!draggedLayer||draggedLayer===layer.id)return;
          event.preventDefault();event.dataTransfer.dropEffect="move";line.classList.add("dm-layer-drop");
        },
        onDragLeave:()=>line.classList.remove("dm-layer-drop"),
        onDragEnd:()=>{draggedLayer="";list.querySelectorAll(".dm-layer-drop").forEach(node=>node.classList.remove("dm-layer-drop"));},
        onDrop:event=>{
          event.preventDefault();
          const copy=layers().slice(),from=copy.findIndex(item=>item.id===draggedLayer),to=copy.findIndex(item=>item.id===layer.id);
          draggedLayer="";
          if(from<0||to<0||from===to)return;
          const [moving]=copy.splice(from,1);copy.splice(to,0,moving);
          setBoard({...board,layers:copy},true,false);
          selectLayer(moving.id);
        }},
        iconButton(layerIcons[layer.type],layer.name,()=>selectLayer(layer.id),{"aria-pressed":layer.id===selectedId,className:"dm-layer-name"}),
        iconButton(layer.visible?"eye":"eyeOff",(layer.visible?"Hide ":"Show ")+layer.name,()=>{
          setBoard({...board,layers:layers().map(item=>item.id===layer.id?{...item,visible:!layer.visible}:item)});
        },{compact:true,className:"dm-icon-button","aria-pressed":layer.visible}));
      list.append(line);
    }
    const index=layers().findIndex(item=>item.id===selectedId);
    layerPanel.replaceChildren(element("h3",{},iconNode("layers","Layers")),
      element("div",{className:"dm-layer-add"},addType,iconButton("add","Add layer",()=>addLayer(addType.value),{compact:true,className:"dm-icon-button"})),list,
      row(iconButton("up","Raise layer",()=>moveLayer(1),{compact:true,disabled:index<0||index>=layers().length-1}),
        iconButton("down","Lower layer",()=>moveLayer(-1),{compact:true,disabled:index<=0}),
        iconButton("trash","Remove layer",removeLayer,{compact:true,disabled:!layer()})));
  }

  function renderInspector() {
    const current=layer();
    if(!current){
      const type=initial.layerType||"terrain";
      inspector.replaceChildren(element("h3",{},layerTypes[type]),button("Add "+layerTypes[type].toLowerCase()+" layer",()=>addLayer(type),{className:"dm-primary"}));
      return;
    }
    const type=current.type,item=chosen();
    if(type==="weather"){
      inspector.replaceChildren(element("h3",{},iconNode("rain","Weather")),field("Weather effect",
        options(Object.entries(weatherPresets).map(([key,value])=>[key,value.label]),current.material,value=>patchLayer({material:value}))),
        field("Wind angle",number(current.rotation,value=>patchLayer({rotation:value}),-60,60,1)),
        field("Opacity (%)",number(Math.round(current.opacity*100),value=>patchLayer({opacity:value/100}))),
        check("Show to players",current.playerVisible,value=>patchLayer({playerVisible:value})));return;
    }
    if(type==="grid"){
      const readout=element("output",{},current.size+"% of map width");
      const slider=input(current.size,()=>{},{type:"range",min:1,max:20,step:.25,"aria-label":"Grid size",onInput:e=>{readout.textContent=e.target.value+"% of map width";patchPreview(current,{size:e.target.valueAsNumber});},onChange:e=>patchLayer({size:e.target.valueAsNumber})});
      inspector.replaceChildren(field("Layer name",input(current.name,value=>patchLayer({name:value}))),field("Grid size",slider),readout,field("Line color",input(current.color,value=>patchLayer({color:value}),{type:"color"})),field("Opacity (%)",number(Math.round(current.opacity*100),value=>patchLayer({opacity:value/100}))),check("Show to players",current.playerVisible,value=>patchLayer({playerVisible:value})),element("p",{className:"dm-muted"},"Drag the slider to change square size. This changes the overlay without stretching the map or tokens."));return;
    }
    const set=(key,value)=>patchLayer({[key]:value});
    const put=(key,value)=>patchItem({[key]:value});
    const controls=[
      field("Layer name",input(current.name,value=>set("name",value),{maxLength:100})),
      check("Show to players",current.playerVisible,value=>set("playerVisible",value)),
      field("Layer opacity (%)",number(Math.round(current.opacity*100),value=>set("opacity",value/100))),
      field("Brush / placement size (%)",number(current.size,value=>set("size",value),.5,60,.5)),
      field("Color",input(current.color,value=>set("color",value),{type:"color"})),
    ];
    if(["fog","terrain","lights"].includes(type))controls.push(row(
      field("Brush opacity (%)",number(Math.round((current.brushOpacity??1)*100),value=>set("brushOpacity",value/100),5,100)),
      field("Brush softness (%)",number(Math.round((current.brushSoftness??.6)*100),value=>set("brushSoftness",value/100)))));
    if(type==="fog")controls.push(check("Cover whole map",current.covered,value=>set("covered",value)),check("Rotate fog",current.animate,value=>set("animate",value)));
    const available=presetsFor[type];
    if(available){
      const groups=[...new Set(available.map(item=>item.group))];
      const selectGroup=options([["","All categories"],...groups.map(group=>[group,group])],group,value=>{group=value;renderInspector();});
      const search=input(filter,()=>{},{type:"search",placeholder:"Search presets"});
      const slot=element("div");
      const refresh=()=>{
        const subset=available.filter(item=>(!group||item.group===group)&&item.name.toLowerCase().includes(filter.toLowerCase()));
        if(subset.length&&!subset.some(item=>item.id===preset))preset=subset[0].id;
        function choosePreset(value){
          preset=value;media="";reference="";set("material",value);
        }
        const palette=element("div",{className:"dm-preset-palette","aria-label":"Preset previews"});
        for(const item of subset.slice(0,9)){
          const texture=type==="objects"?"prop-"+item.index:type==="terrain"||type==="wall"?"terrain-"+item.index:"";
          palette.append(element("button",{type:"button",title:item.name,"aria-label":item.name,"aria-pressed":item.id===preset,
            onClick:()=>choosePreset(item.id)},
            texture?element("img",{alt:"",src:"/table/art/"+texture+".webp",loading:"lazy",
              style:{filter:`hue-rotate(${item.hue??0}deg) brightness(${item.tone??1})`}}):
              element("span",{className:"dm-preset-symbol",style:{color:item.color}},iconNode("spark")),
            element("span",{},item.name.split(" · ")[0])));
        }
        slot.replaceChildren(field("Preset",options(selectEntries(subset),preset,choosePreset)),palette);
      };
      search.addEventListener("input",()=>{filter=search.value;refresh();});
      refresh();
      controls.push(field("Category",selectGroup),field("Find preset",search),slot);
    }
    if(type==="lights")controls.push(field("Fixture to place",options(Object.entries(fixtureTypes).map(([id,value])=>[id,value.name]),preset,value=>{
      preset=value;set("material",value);
    })));
    if(type==="media"){
      const picker=element("input",{type:"file",accept:"image/png,image/jpeg,image/gif,image/webp,video/mp4,video/webm",
        onChange:async event=>{
          try{
            const file=event.target.files[0];
            if(!file)return;
            const format=file.name.toLowerCase().match(/\.(mp4|webm)$/)?.[1];
            const input=format&&!file.type?new File([file],file.name,{type:"video/"+format}):file;
            if(input.type.startsWith("video/"))await readVideoMetadata(input);
            const value=cleanMedia(await storeMedia(input));
            if(!value)throw new Error("Choose PNG, JPEG, WebP, GIF, MP4, or WebM.");
            media=value;
            tool="place";
            renderTools();
            announce(fromMedia(value)+" ready. Click the map to place it.");
          }catch(error){announce(error.message);}
        }});
      controls.push(field("Photo, GIF, MP4, or WebM",picker));
    }
    if(["objects","media"].includes(type)){
      const ref=library.filter(item=>item.kind==="image"&&(!item.system||item.system===system));
      controls.push(field("Imported reference image",options([["","Choose image"],...ref.map(item=>[item.id,item.category+" · "+item.path])],reference,async value=>{
        reference=value;
        if(!value){media="";return;}
        try{media=useReferenceIds?"dm-media:image/"+value:cleanMedia(await readDataURL(await referenceBlob(value)));announce("Click the map to place the reference image.");}
        catch(error){announce(error.message);}
      })));
    }
    if(type==="animation"&&ai){
      const prompt=element("textarea",{rows:2,placeholder:"Slow red portal, size 24, 60% opacity","aria-label":"Animation prompt"});
      controls.push(field("Generate animation from a prompt",prompt),button("Apply animation prompt",()=>{
        const animation=animationFromPrompt(prompt.value,item??{preset});
        if(!animation){announce("Name an effect such as fire, fog, portal, sparks, or lightning.");return;}
        if(item)patchItem(animation);
        else {
          preset=animation.preset;patchLayer({material:preset,color:animation.color});
          pendingAnimation=animation;
          announce(animation.name+" ready. Click the map to place it.");
        }
      }));
    }
    controls.push(field("Placed item",options([["","Choose item"],...current.items.map(item=>[item.id,item.name])],itemId,value=>{
      itemId=value;tool=value?"select":"place";render();selection();
    })));
    if(item){
      const prompt=element("input",{type:"text",placeholder:"Blue, size 12, opacity 60%","aria-label":"Token appearance prompt"});
      controls.push(field("Item name",input(item.name,value=>put("name",value))),row(
        field("X (%)",number(item.x,value=>put("x",value))),field("Y (%)",number(item.y,value=>put("y",value)))),
        row(field("Size (%)",number(item.size,value=>put("size",value),1,100,.5)),
          field("Opacity (%)",number(Math.round(item.opacity*100),value=>put("opacity",value/100)))),
        row(field("Color",input(item.color,value=>put("color",value),{type:"color"})),
          field("Rotation",number(item.rotation,value=>put("rotation",value),-360,360))),
        check("Active",item.enabled,value=>put("enabled",value)));
      if(ai)controls.push(field("Appearance prompt",prompt),button("Apply appearance",()=>patchItem(promptAppearance(prompt.value,item))));
      if(type==="lights")controls.push(field("Light motion",options([["steady","Steady"],["pulse","Pulse"],["blink","Blink"],["flicker","Flicker"]],item.style,value=>put("style",value))),
        hasFixtureArt(item.preset)?field("Fixture size (%)",number(item.fixtureSize??5,value=>put("fixtureSize",value),1,25,.5)):null,
        field("Light softness (%)",number(item.softness*100,value=>put("softness",value/100))));
      if(type==="animation"||type==="media")controls.push(check("Loop",item.loop,value=>put("loop",value)));
      if(type==="animation")controls.push(field("Speed",number(item.speed,value=>put("speed",value),.05,8,.05)));
      if(type==="media"||type==="triggers")controls.push(row(
        field("Width (%)",number(item.width,value=>put("width",value),1,100)),field("Height (%)",number(item.height,value=>put("height",value),1,100))));
      if(type==="media")controls.push(check("Remove black background",item.keyBlack,value=>put("keyBlack",value)));
      if(type==="objects")controls.push(field("Linked player / ally",options([["","Map object"],...selectEntries(characters)],item.characterId??"",value=>put("characterId",value))));
      if(["lights","objects","animation","media"].includes(type)){
        controls.push(field("Activation",options([["","Always"],["area","Entering an area"],["alert","Alert level"],["manual","DM control"],["light","A light turns on"],["object","An object activates"]],
          item.binding?.type??"",value=>put("binding",value?triggerBinding({type:value,encounter:false}):null))));
        if(item.binding?.type==="area")controls.push(field("Trigger area",options([["","Choose an area"],...selectEntries(triggerZones(board))],item.binding.ref,
          value=>put("binding",{...item.binding,ref:value}))));
        if(item.binding?.type==="alert")controls.push(field("Minimum alert",number(item.binding.level,value=>put("binding",{...item.binding,level:value}),0,4)));
        if(["light","object"].includes(item.binding?.type))controls.push(field("Source",options([["","Choose a source"],...selectEntries(triggerObjects(board,item.binding.type==="light"?["lights"]:["objects","animation"]).filter(value=>value.id!==item.id))],item.binding.ref,
          value=>put("binding",{...item.binding,ref:value}))));
      }
      if(type==="triggers"){
        controls.push(check("Fire once per session",item.once,value=>put("once",value)),
          check("Start encounter",item.startEncounter,value=>put("startEncounter",value)),
          field("Player popup",textarea(item.playerText,value=>put("playerText",value))),
          field("Read aloud / DM notes",textarea(item.dmText,value=>put("dmText",value))),
          field("Hint",textarea(item.hint,value=>put("hint",value),2)),
          field("Key or clue",textarea(item.key,value=>put("key",value),2)),
          check("Play sound",item.soundEnabled,value=>put("soundEnabled",value)),
          ...(item.soundEnabled?[field("Trigger sound",options([["","Choose sound"],...selectEntries(tracks)],item.sound,value=>put("sound",value)))]:[]));
        const list=triggerObjects(board);
        controls.push(element("details",{},element("summary",{},"Activate lights, objects, and animations"),
          list.map(target=>check(target.name||target.type,item.activate.includes(target.id),on=>put("activate",on?[...item.activate,target.id]:item.activate.filter(id=>id!==target.id))))));
      }
      controls.push(button("Remove item",()=>{const selected=itemId;itemId="";patchLayer({items:current.items.filter(value=>value.id!==selected)});selection();}));
    }
    inspector.replaceChildren(element("h3",{},current.name),element("div",{className:"dm-form"},controls));
  }
  function render() {renderLayers();renderTools();renderInspector();paint();}
  function refreshReferences(){void referenceList().then(items=>{library=items;renderInspector();}).catch(error=>announce(error.message));}
  const off=onReferences(refreshReferences);
  refreshReferences();
  selectLayer(selectedId);
  if(initial.layerType&&!layers().some(item=>item.type===initial.layerType)&&Object.hasOwn(layerTypes,initial.layerType))addLayer(initial.layerType);
  return {
    update(next){
      const previous=board;
      ({board,background,ratio=1.6,onChange,onSelection=()=>{},onStatus=()=>{},system="",characters=[],tracks=[],storeMedia=readDataURL,useReferenceIds=false,ai=false}=next);
      if(bg.getAttribute("src")!==background){
        if(background)bg.src=background;else bg.removeAttribute("src");
        bg.hidden=!background;
      }
      stage.style.aspectRatio=ratio;
      if(previous!==board){
        if(!layer())selectedId=array(board.layers).at(-1)?.id??"";
        if(!chosen())itemId="";
        previewBoard=null;
        render();
      }
    },
    dispose(){off();renderer.dispose();host.replaceChildren();},
  };
}
