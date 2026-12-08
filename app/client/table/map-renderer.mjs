import {materialImage} from "./materials.mjs";
import {lookupPreset} from "./catalog.mjs";
import {colorFilter,fixtureTypes,mediaRef,pct} from "./model.mjs";

import {referenceBlob} from "./references.mjs";
import {paintWeather} from "./weather.mjs";
import {fixturePulse,hasFixtureArt,paintFixture} from "./fixture-art.mjs";

const TAU=Math.PI*2;
const rasterCache=new Map(),variantCache=new Map(),referenceImages=new Map();
let variantBytes=0;
let imageRevision=0;
const length=(value,width)=>width*value/100;
const at=(point,w,h)=>[length(point.x,w),length(point.y,h)];
const rgb=color=>[1,3,5].map(start=>parseInt(color.slice(start,start+2),16)).join(",");
const rgba=(color,alpha)=>"rgba("+rgb(color)+","+alpha+")";
const hash=(seed,index)=>{const n=Math.sin((seed+1)*112.173+(index+1)*59.649)*43758.5453;return n-Math.floor(n);};
const canv=(w,h)=>Object.assign(document.createElement("canvas"),{width:w,height:h});

function raster(kind,index) {
  const key=kind+"-"+index;
  if(!rasterCache.has(key)){
    if(kind==="terrain"){
      const asset=materialImage(key);
      void asset.ready.then(()=>imageRevision++);
      rasterCache.set(key,asset.image);
    }else{
      const image=new Image();
      image.onload=()=>imageRevision++;
      image.src="/table/art/"+key+".webp";
      rasterCache.set(key,image);
    }
  }
  const image=rasterCache.get(key);
  return image.complete&&image.naturalWidth?image:null;
}
function texture(preset,kind,color) {
  if(!preset)return null;
  const key=preset.id+"-"+color;
  if(variantCache.has(key)){
    const item=variantCache.get(key);
    variantCache.delete(key);variantCache.set(key,item);
    return item;
  }
  const image=raster(kind,preset.index);
  if(!image)return null;
  if(color==="#ffffff"&&preset.hue===0&&preset.tone===1)return image;
  const scale=Math.min(1,(kind==="prop"?768:1536)/Math.max(image.naturalWidth,image.naturalHeight));
  const canvas=canv(Math.round(image.naturalWidth*scale),Math.round(image.naturalHeight*scale));
  const ctx=canvas.getContext("2d");
  ctx.filter="hue-rotate("+preset.hue+"deg) brightness("+preset.tone+")";
  ctx.drawImage(image,0,0,canvas.width,canvas.height);
  ctx.filter="none";
  if(color!=="#ffffff"){
    // Preserve the texture's shading and transparent silhouette.
    ctx.globalCompositeOperation="source-atop";
    ctx.fillStyle=rgba(color,.44);ctx.fillRect(0,0,canvas.width,canvas.height);
  }
  const bytes=canvas.width*canvas.height*4;
  while(variantBytes+bytes>84*1024*1024&&variantCache.size){
    const [oldKey,old]=variantCache.entries().next().value;
    variantBytes-=old.width*old.height*4;variantCache.delete(oldKey);
  }
  variantCache.set(key,canvas);variantBytes+=bytes;
  return canvas;
}

function strokePath(ctx,points,w,h,smooth=false) {
  if(!points.length)return;
  ctx.beginPath();ctx.moveTo(length(points[0][0],w),length(points[0][1],h));
  if(points.length===1){ctx.lineTo(length(points[0][0],w)+.01,length(points[0][1],h));return;}
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i], next=points[i+1];
    if(smooth&&next)ctx.quadraticCurveTo(length(x,w),length(y,h),length((x+next[0])/2,w),length((y+next[1])/2,h));
    else ctx.lineTo(length(x,w),length(y,h));
  }
}
function fogMask(layer,w,h) {
  const mask=canv(w,h),ctx=mask.getContext("2d");
  if(layer.covered){ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h);}
  for(const stroke of layer.strokes) {
    ctx.globalCompositeOperation=stroke.erase?"destination-out":"source-over";
    ctx.globalAlpha=stroke.opacity;ctx.strokeStyle="#fff";ctx.lineJoin="round";ctx.lineCap="round";
    ctx.lineWidth=length(stroke.size,w);ctx.filter="blur("+length(stroke.size*stroke.softness*.12,w)+"px)";
    strokePath(ctx,stroke.points,w,h,true);ctx.stroke();
  }
  return mask;
}
function fogPaint(ctx,layer,w,h,t,mask) {
  ctx.fillStyle=layer.color;ctx.fillRect(0,0,w,h);
  const span=Math.max(w,h),phase=layer.animate?t*.16:0;
  ctx.save();ctx.translate(w/2,h/2);ctx.rotate(phase);
  for(let i=0;i<34;i++){
    const x=(hash(7,i)-.5)*span*1.8,y=(hash(9,i)-.5)*span*1.8,r=span*(.09+hash(4,i)*.22);
    const gradient=ctx.createRadialGradient(x,y,1,x,y,r);
    gradient.addColorStop(0,"rgba(199,224,237,.32)");gradient.addColorStop(1,"rgba(139,166,190,0)");
    ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  ctx.restore();ctx.globalCompositeOperation="destination-in";ctx.drawImage(mask,0,0);ctx.globalCompositeOperation="source-over";
}
function patternForMap(ctx,image,width){
  const pattern=ctx.createPattern(image,"repeat");
  if(pattern)pattern.setTransform(new DOMMatrix().scale(width*.40/image.width,width*.40/image.height));
  return pattern;
}

function terrainPaint(ctx,layer,w,h) {
  ctx.lineCap="round";ctx.lineJoin="round";
  for(const stroke of layer.strokes){
    const preset=lookupPreset("terrain",stroke.preset)||lookupPreset("terrain","forest-soil-natural");
    const tile=texture(preset,"terrain",stroke.color);
    ctx.globalCompositeOperation=stroke.erase?"destination-out":"source-over";
    ctx.globalAlpha=stroke.opacity;
    ctx.strokeStyle=stroke.erase?"#fff":tile?patternForMap(ctx,tile,w):preset.color;
    ctx.lineWidth=length(stroke.size,w);ctx.filter="blur("+length(stroke.size*stroke.softness*.105,w)+"px)";
    strokePath(ctx,stroke.points,w,h,true);ctx.stroke();
  }
  ctx.filter="none";ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;
}

function wallsPaint(ctx,layer,w,h) {
  for(const item of layer.items){
    if(!item.enabled)continue;
    const preset=lookupPreset("wall",item.preset)||lookupPreset("wall","wall-0-0");
    const tile=texture(preset,"terrain",item.color);
    ctx.save();ctx.globalAlpha=item.opacity;ctx.lineCap="round";ctx.lineJoin="round";
    const width=length(item.size,w);
    strokePath(ctx,item.points,w,h,true);
    ctx.lineWidth=width+Math.max(2,width*.22);ctx.strokeStyle="#121518";
    ctx.shadowColor="#0009";ctx.shadowBlur=width*.42;ctx.shadowOffsetY=width*.32;ctx.stroke();
    ctx.shadowColor="transparent";ctx.lineWidth=width;ctx.strokeStyle=tile?patternForMap(ctx,tile,w):preset.color;ctx.stroke();
    ctx.strokeStyle=preset.group==="Sci-fi"?"#c9edf94b":"#fff3";
    ctx.setLineDash(preset.group==="Cave"?[width*2.8,width*.7]:[width*(1.25+preset.profile*.55),width*.3]);
    ctx.lineWidth=Math.max(1,width*.14);ctx.stroke();
    ctx.restore();
  }
}
function objectPaint(ctx,layer,w,h,scene,sourceFor) {
  for(const item of layer.items){
    if(!item.enabled||scene.disabled?.includes(item.id)||item.binding&&!scene.activated.includes(item.id))continue;
    const preset=lookupPreset("objects",item.preset)||lookupPreset("objects","prop-12-0");
    let tile;
    const src=sourceFor(item.media);
    if(src){
      if(!referenceImages.has(src)){
        if(referenceImages.size>40)referenceImages.delete(referenceImages.keys().next().value);
        const image=new Image();image.onload=()=>imageRevision++;image.src=src;referenceImages.set(src,image);
      }
      const image=referenceImages.get(src);
      if(image.complete&&image.naturalWidth)tile=image;
    }else if(!item.media)tile=texture(preset,"prop",item.color);
    const size=length(item.size,w)*preset.scale;
    const [x,y]=at(scene.positions[item.characterId]??item,w,h);
    ctx.save();ctx.translate(x,y);ctx.rotate(item.rotation*TAU/360);
    ctx.globalAlpha=item.opacity;ctx.shadowColor="#000b";ctx.shadowOffsetY=size*.065;ctx.shadowBlur=size*.12;
    if(tile) {
      if(item.media&&item.color!=="#ffffff")ctx.filter=colorFilter(item.color);
      const aspect=tile.width/tile.height;
      const tw=aspect>=1?size:size*aspect,th=aspect>=1?size/aspect:size;
      ctx.drawImage(tile,-tw/2,-th/2,tw,th);
    }
    else {ctx.fillStyle="#849181";ctx.beginPath();ctx.roundRect(-size/3,-size/3,size*2/3,size*2/3,4);ctx.fill();}
    ctx.restore();
  }
}
function radial(ctx,x,y,r,color,alpha,softness=.6) {
  const spread=ctx.createRadialGradient(x,y,r*Math.max(0,.55-softness*.5),x,y,r);
  spread.addColorStop(0,rgba(color,alpha));spread.addColorStop(.36,rgba(color,alpha*.54));spread.addColorStop(1,rgba(color,0));
  ctx.fillStyle=spread;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function lightsPaint(ctx,layer,w,h,t,scene) {
  ctx.globalCompositeOperation="screen";
  for(const mark of layer.strokes){
    const radius=length(mark.size,w),frequency=Math.max(1,Math.floor(mark.points.length/65));
    for(let i=0;i<mark.points.length;i+=frequency) {
      const [x,y]=mark.points[i];
      radial(ctx,length(x,w),length(y,h),radius,mark.color,mark.opacity*.23,mark.softness);
    }
  }
  for(const item of layer.items){
    if(!item.enabled||scene.disabled?.includes(item.id)||item.binding&&!scene.activated.includes(item.id))continue;
    const [x,y]=at(item,w,h),radius=length(item.size,w);
    const pulsing=fixturePulse(item,t);
    const alpha=item.opacity*pulsing;
    if(item.preset==="headlight"){
      ctx.save();ctx.translate(x,y);ctx.rotate(item.rotation*TAU/360);
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-radius*.47,-radius);ctx.lineTo(radius*.47,-radius);ctx.closePath();ctx.clip();
      radial(ctx,0,0,radius,item.color,alpha,item.softness);ctx.restore();
    }else radial(ctx,x,y,radius,item.color,alpha,item.softness);
    if(!hasFixtureArt(item.preset)){
      ctx.fillStyle=rgba(item.color,alpha*.9);ctx.beginPath();ctx.arc(x,y,Math.max(2,radius*.039),0,TAU);ctx.fill();
    }
  }
  ctx.globalCompositeOperation="source-over";
  for(const item of layer.items){
    if(!hasFixtureArt(item.preset))continue;
    const active=item.enabled&&!scene.disabled?.includes(item.id)&&(!item.binding||scene.activated.includes(item.id));
    const [x,y]=at(item,w,h);paintFixture(ctx,item,x,y,w,t,fixturePulse(item,t),active);
  }
}

function particle(ctx,x,y,r,color,alpha) {
  ctx.fillStyle=rgba(color,alpha);ctx.beginPath();ctx.arc(x,y,Math.max(.65,r),0,TAU);ctx.fill();
}
function animationPaint(ctx,item,preset,w,h,t) {
  const family=preset.family,[x,y]=at(item,w,h),r=length(item.size,w)/2;
  const time=t*item.speed;
  const color=item.color,alpha=item.opacity;
  ctx.save();ctx.translate(x,y);ctx.rotate(item.rotation*TAU/360);ctx.globalCompositeOperation="screen";
  if(["portal","ripple","shock","shield","rune","scan","swirl","beacon"].includes(family)){
    const count=family==="ripple"||family==="shock"?5:3;
    for(let i=0;i<count;i++){
      const step=(time*.55+i/count)%1;
      const radius=r*(family==="portal"||family==="rune"?.7+i*.14:.14+step*.86);
      ctx.strokeStyle=rgba(color,alpha*(family==="portal"?.6:.74*(1-step)));
      ctx.lineWidth=Math.max(1,r*.025);ctx.beginPath();
      const angle=time*(i%2?-.9:.68)+i;
      ctx.arc(0,0,radius,angle,angle+(family==="ripple"||family==="shock"?TAU:TAU*(.62+i*.08)));ctx.stroke();
    }
    if(family==="portal"||family==="beacon"||family==="swirl")radial(ctx,0,0,r*.91,color,alpha*(.25+.2*Math.sin(time*4)));
    if(family==="scan"){
      ctx.strokeStyle=rgba(color,.8*alpha);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(time)*r,Math.sin(time)*r);ctx.stroke();
    }
  } else if(family==="arc"||family==="laser"){
    const phase=Math.floor(time*12);
    ctx.strokeStyle=rgba(color,alpha*(.6+hash(phase,3)*.4));ctx.lineWidth=Math.max(1,r*.035);ctx.beginPath();
    for(let step=0;step<=12;step++){
      const xx=-r+2*r*step/12,yy=family==="arc"?(hash(phase,step)-.5)*r*.78:Math.sin(time)*r*.2;
      if(step===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);
    }
    ctx.stroke();
  }else if(family==="hologram"){
    ctx.strokeStyle=rgba(color,alpha*.45);ctx.lineWidth=1.5;
    for(let line=-6;line<=6;line++){
      const y2=line*r/7+Math.sin(time+line)*r*.06;
      ctx.beginPath();ctx.ellipse(0,y2,r*Math.sqrt(1-(line/7)**2),r*.07,0,0,TAU);ctx.stroke();
    }
  }
  const cloud=["smoke","gas","dust"].includes(family);
  if(family==="flame")radial(ctx,0,r*.15,r,color,.35*alpha);
  for(let i=0;i<preset.count;i++){
    const seed=preset.variant+1;
    const phase=(time*(.2+hash(seed,i)*.32)+hash(8,i))%1;
    const angle=hash(14,i)*TAU+time*.52;
    const distance=r*(.17+.8*hash(6,i));
    const spread=["snow","rain","stars","petals"].includes(family);
    let xx=Math.cos(angle)*distance,yy=Math.sin(angle)*distance;
    if(spread){xx=(hash(11,i)-.5)*r*2;yy=(phase-.5)*r*2;}
    if(family==="flame"||family==="embers"){xx=(hash(11,i)-.5)*r*(1.5-phase);yy=r*(.55-phase*1.7);}
    const strength=alpha*(.15+.65*Math.sin(phase*Math.PI))*hash(3,i);
    if(cloud)radial(ctx,xx,yy,r*(.23+.24*hash(18,i)),color,strength*.26);
    else if(family==="rain"){ctx.strokeStyle=rgba(color,strength);ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx-r*.05,yy+r*.14);ctx.stroke();}
    else particle(ctx,xx,yy,r*(.014+hash(20,i)*.039),color,strength);
  }
  ctx.restore();
}

function triggerPaint(ctx,layer,w,h,scene) {
  for(const zone of layer.items){
    if(!zone.enabled)continue;
    const [x,y]=at(zone,w,h),rw=length(zone.width,w),rh=length(zone.height,h);
    ctx.strokeStyle=scene.inside.includes(zone.id)?"#64ffd6":"#e9bd78";
    ctx.fillStyle=scene.inside.includes(zone.id)?"#5affbc29":"#efc98724";
    ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.fillRect(x,y,rw,rh);ctx.strokeRect(x,y,rw,rh);
    ctx.setLineDash([]);ctx.font=Math.max(12,w/65)+"px sans-serif";ctx.fillStyle="#fbebc6";
    ctx.fillText(zone.name||"Trigger area",x+6,y+19,Math.max(5,rw-12));
  }
}

const emptyScene={positions:{},activated:[],inside:[]};

function mediaNode(container,item,src) {
  const movie=/^(?:data:|dm-media:)video\//.test(item.media);
  const tag=movie?"video":"img";
  let node=container.querySelector('[data-media-id="'+item.id+'"]');
  if(node&&node.localName!==tag){node.remove();node=null;}
  if(!node){
    node=document.createElement(tag);node.dataset.mediaId=item.id;
    if(movie){node.muted=true;node.playsInline=true;node.autoplay=true;node.preload="metadata";}
    else node.alt="";
    container.append(node);
  }
  if(node.getAttribute("src")!==src)node.src=src;
  if(movie)node.loop=item.loop;
  Object.assign(node.style,{position:"absolute",left:item.x+"%",top:item.y+"%",width:item.width+"%",height:item.height+"%",
    objectFit:"contain",opacity:item.opacity,transform:"translate(-50%,-50%) rotate("+item.rotation+"deg)",
    mixBlendMode:item.keyBlack?"screen":"normal"});
  return node;
}

export function createLayerRenderer(host) {
  const cache=new Map(),sources=new Map();
  const sourceFor=value=>mediaRef(value)?sources.get(value)?.src??"":value;
  let disposed=false;
  function release(record){
    if(record.src){URL.revokeObjectURL(record.src);referenceImages.delete(record.src);}
  }
  let layers=[],scene=emptyScene,view="player",frame=0,last=0,w=0,h=0;
  function update(next,{scene:nextScene=emptyScene,view:nextView="player"}={}) {
    layers=next;scene=nextScene;view=nextView;
    const visible=new Set(),usedSources=new Set();
    for(const layer of layers){
      if(!layer.visible||view==="player"&&!layer.playerVisible)continue;
      for(const item of layer.items){
        const ref=mediaRef(item.media);
        if(!ref)continue;
        usedSources.add(item.media);
        if(sources.has(item.media))continue;
        const record={src:""};
        sources.set(item.media,record);
        void referenceBlob(ref[2]).then(blob=>{
          if(!blob||disposed||sources.get(item.media)!==record)return;
          record.src=URL.createObjectURL(blob);
          imageRevision++;
          update(layers,{scene,view});
        }).catch(()=>{});
      }
    }
    for(const [value,record] of sources)if(!usedSources.has(value)){release(record);sources.delete(value);}
    for(const layer of layers){
      if(!layer.visible||(view==="player"&&!layer.playerVisible)||view!=="editor"&&layer.type==="triggers")continue;
      visible.add(layer.id);
      let slot=cache.get(layer.id);
      if(slot&&slot.type!==layer.type){slot.node.remove();cache.delete(layer.id);slot=null;}
      if(!slot){
        const node=document.createElement(layer.type==="media"?"div":"canvas");
        node.className="dm-layer-surface";
        slot={node,type:layer.type,source:null,mask:null,starts:new Map()};
        cache.set(layer.id,slot);
      }
      if(slot.source!==layer){slot.source=layer;slot.mask=null;}
      const blend=layer.type==="media"&&layer.items.some(item=>item.keyBlack);
      slot.node.style.opacity=blend?"1":String(layer.opacity);
      host.append(slot.node);
      if(layer.type==="media"){
        const used=new Set();
        for(const item of layer.items){
          if(!item.enabled||!item.media||scene.disabled?.includes(item.id)&&view!=="editor"||item.binding&&!scene.activated.includes(item.id)&&view!=="editor")continue;
          const src=sourceFor(item.media);
          if(!src)continue;
          used.add(item.id);
          const node=mediaNode(slot.node,blend?{...item,opacity:item.opacity*layer.opacity}:item,src);
          if(node.localName==="video"&&node.paused&&!node.ended)void node.play().catch(()=>{});
        }
        for(const node of slot.node.children)if(!used.has(node.dataset.mediaId))node.remove();
      }
    }
    for(const [id,slot] of cache)if(!visible.has(id)){slot.node.remove();cache.delete(id);}
    if(!frame&&cache.size)frame=requestAnimationFrame(paint);
  }
  function paint(now) {
    frame=0;
    if(!cache.size)return;
    if(now-last<35){frame=requestAnimationFrame(paint);return;}
    last=now;
    const rect=host.getBoundingClientRect();
    const scale=Math.min(Math.max(1.6,globalThis.devicePixelRatio||1),3072/Math.max(1,rect.width,rect.height));
    w=Math.round(rect.width*scale);h=Math.round(rect.height*scale);
    if(w>0&&h>0){
      const time=now/1000;
      for(const layer of layers){
        const slot=cache.get(layer.id);
        if(!slot||layer.type==="media")continue;
        const {node}=slot;
        const animated=layer.type==="weather"||layer.type==="animation"||layer.type==="fog"&&layer.animate||
          layer.type==="lights"&&layer.items.some(item=>item.style!=="steady"||hasFixtureArt(item.preset));
        const density=animated?Math.min(1,1600/Math.max(w,h)):1;
        const targetW=Math.max(1,Math.round(w*density)),targetH=Math.max(1,Math.round(h*density));
        if(node.width!==targetW||node.height!==targetH){node.width=targetW;node.height=targetH;slot.mask=null;slot.painted=null;}
        const signature=slot.painted;
        if(!animated&&signature?.layer===layer&&signature.scene===scene&&signature.view===view&&signature.images===imageRevision)continue;
        slot.painted={layer,scene,view,images:imageRevision};
        const ctx=node.getContext("2d");
        ctx.setTransform(1,0,0,1,0,0);
        ctx.clearRect(0,0,node.width,node.height);
        ctx.setTransform(node.width/w,0,0,node.height/h,0,0);
        if(layer.type==="grid"){
          const spacing=Math.max(4,w*layer.size/100);ctx.strokeStyle=layer.color;ctx.lineWidth=Math.max(1,w/1800);ctx.beginPath();
          for(let x=0;x<=w;x+=spacing){ctx.moveTo(x,0);ctx.lineTo(x,h);}
          for(let y=0;y<=h;y+=spacing){ctx.moveTo(0,y);ctx.lineTo(w,y);}
          ctx.stroke();
        }
        if(layer.type==="terrain")terrainPaint(ctx,layer,w,h);
        if(layer.type==="weather"){
          if(layer.material==="lightning"&&globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)
            paintWeather(ctx,{...layer,material:"rain"},w,h,time);
          else paintWeather(ctx,layer,w,h,time);
        }
        if(layer.type==="wall")wallsPaint(ctx,layer,w,h);
        if(layer.type==="objects")objectPaint(ctx,layer,w,h,view==="editor"?{...scene,activated:layer.items.map(item=>item.id),disabled:[]}:scene,sourceFor);
        if(layer.type==="fog"){
          slot.mask??=fogMask(layer,w,h);
          fogPaint(ctx,layer,w,h,time,slot.mask);
        }
        if(layer.type==="lights")lightsPaint(ctx,layer,w,h,time,view==="editor"?{...scene,activated:layer.items.map(item=>item.id),disabled:[]}:scene);
        if(layer.type==="triggers")triggerPaint(ctx,layer,w,h,scene);
        if(layer.type==="animation")for(const item of layer.items){
          if(!item.enabled||(view!=="editor"&&(scene.disabled?.includes(item.id)||item.binding&&!scene.activated.includes(item.id)))){slot.starts.delete(item.id);continue;}
          const preset=lookupPreset("animation",item.preset);
          if(!preset)continue;
          if(!slot.starts.has(item.id))slot.starts.set(item.id,time);
          const elapsed=time-slot.starts.get(item.id);
          if(item.loop||elapsed<3.4/item.speed)animationPaint(ctx,item,preset,w,h,item.loop?time:elapsed);
        }
      }
    }
    frame=requestAnimationFrame(paint);
  }
  return {update,dispose(){disposed=true;cancelAnimationFrame(frame);host.replaceChildren();cache.clear();for(const record of sources.values())release(record);sources.clear();}};
}
