import * as THREE from "./vendor/three.module.js";
import {RoomEnvironment} from "./vendor/RoomEnvironment.js";
import {appearanceKey,buildCharacterMiniature,disposeCharacter} from "./character-assembly.mjs";
import {buildCreatureMiniature} from "./figure-models.mjs";
import {ease,phaseAt} from "./attack-motion.mjs";
import {figureForToken} from "./figures.mjs";

const mapKey=token=>token.creature?JSON.stringify([
  token.creature.creatureId,figureForToken(token.creature),token.creature.model?.id,token.creature.model?.clip,
  token.creature.model?.scale,token.creature.model?.position,token.creature.model?.rotation,
]):appearanceKey(token.person);
const lowMotion=()=>globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches??false;

export function createMapMiniatures(canvas,onStatus=()=>{}){
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(1.75,window.devicePixelRatio||1));
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.setClearColor("#000000",0);
  const scene=new THREE.Scene();scene.add(new THREE.HemisphereLight("#d5eafa","#41494b",1.7));
  const key=new THREE.DirectionalLight("#fff1db",3.05);key.position.set(-2,5,3);scene.add(key);
  const fill=new THREE.DirectionalLight("#91c9e6",1.1);fill.position.set(3,2,-4);scene.add(fill);
  const room=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer);
  const environment=pmrem.fromScene(room,.06);scene.environment=environment.texture;
  scene.environmentIntensity=1.05;room.dispose();pmrem.dispose();
  const camera=new THREE.OrthographicCamera(-.82,.82,.82,-.82,.01,25);
  camera.position.set(0,6,.001);camera.up.set(0,0,-1);camera.lookAt(0,0,0);
  const shadowCanvas=Object.assign(document.createElement("canvas"),{width:96,height:96});
  const shadowInk=shadowCanvas.getContext("2d"),shade=shadowInk.createRadialGradient(48,48,4,48,48,46);
  shade.addColorStop(0,"rgba(4,8,12,.47)");shade.addColorStop(.50,"rgba(4,8,12,.30)");shade.addColorStop(1,"rgba(4,8,12,0)");
  shadowInk.fillStyle=shade;shadowInk.fillRect(0,0,96,96);
  const shadowTexture=new THREE.CanvasTexture(shadowCanvas);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.4),new THREE.MeshBasicMaterial({
    map:shadowTexture,transparent:true,depthWrite:false,toneMapped:false,
  }));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=-.36;scene.add(shadow);
  const slots=new Map();
  let tokens=[],events=[],disposed=false,frame=0,w=0,h=0,last=0;
  function schedule(){if(!frame&&!disposed)frame=requestAnimationFrame(draw);}
  function draw(time){
    frame=0;
    if(disposed||document.hidden)return;
    const now=Date.now(),motion=!lowMotion(),box=canvas.getBoundingClientRect();
    if(!box.width||!box.height)return;
    const attacks=motion?events.filter(event=>phaseAt(event,now)<1&&phaseAt(event,now)>-.1):[];
    const moving=attacks.length>0||motion&&tokens.length<=12&&tokens.some(token=>token.creature&&!token.defeated);
    if(moving&&time-last<28){schedule();return;}
    last=time;
    if(box.width!==w||box.height!==h){w=box.width;h=box.height;renderer.setSize(w,h,false);}
    renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);
    for(const token of tokens){
      const model=slots.get(token.id)?.model;
      if(!model)continue;
      const attack=attacks.find(event=>event.actorId===token.id),phase=attack?phaseAt(attack,now):0;
      const launch=phase>.05&&phase<.78&&attack&&!["shot","bow"].includes(attack.kind);
      const lunge=launch?.26*ease((phase-.06)/.40)*(1-ease((phase-.47)/.29)):0;
      const size=w*token.size/100;
      let x=w*token.x/100,y=h*token.y/100;
      if(attack){
        const dx=(attack.to.x-attack.from.x)*w/100,dy=(attack.to.y-attack.from.y)*h/100,dist=Math.hypot(dx,dy);
        if(dist>0){x+=dx/dist*size*lunge;y+=dy/dist*size*lunge;}
        model.rotation.y=Math.atan2(dx,dy);
      }else model.rotation.y=-(token.rotation??0)*Math.PI/180;
      model.visible=true;
      model.position.y=token.defeated?-.28:0;
      model.userData.playMotion?.(attack,phase,motion&&!token.defeated?time/1000:0);
      const left=x-size/2,bottom=h-y-size/2;
      const viewportLeft=Math.max(0,left),viewportBottom=Math.max(0,bottom);
      const right=Math.min(w,left+size),top=Math.min(h,bottom+size);
      if(right>viewportLeft&&top>viewportBottom){
        renderer.setViewport(left,bottom,size,size);
        renderer.setScissor(viewportLeft,viewportBottom,right-viewportLeft,top-viewportBottom);
        renderer.render(scene,camera);
      }
      model.visible=false;
    }
    renderer.setScissorTest(false);
    if(moving)schedule();
  }
  const resize=new ResizeObserver(schedule);resize.observe(canvas);
  const abort=new AbortController();
  document.addEventListener("visibilitychange",schedule,{signal:abort.signal});
  function update(next,attacks){
    tokens=next;events=attacks??[];
    const ids=new Set(next.map(item=>item.id));
    for(const [id,slot] of slots)if(!ids.has(id)){
      slot.active=false;disposeCharacter(slot.model);slots.delete(id);onStatus(id,false);
    }
    for(const token of next){
      const signature=mapKey(token),previous=slots.get(token.id);
      if(previous?.key===signature)continue;
      if(previous){previous.active=false;disposeCharacter(previous.model);onStatus(token.id,false);}
      const slot={key:signature,active:true,model:null};slots.set(token.id,slot);
      const build=token.creature?buildCreatureMiniature(token.creature):buildCharacterMiniature(token.person,{map:true});
      void build.then(model=>{
        if(disposed||!slot.active){disposeCharacter(model);return;}
        slot.model=model;model.visible=false;scene.add(model);onStatus(token.id,true);schedule();
      }).catch(()=>{if(slot.active&&!disposed)onStatus(token.id,false);});
    }
    schedule();
  }
  return {update,dispose(){
    disposed=true;abort.abort();cancelAnimationFrame(frame);resize.disconnect();
    for(const slot of slots.values()){slot.active=false;disposeCharacter(slot.model);}
    slots.clear();environment.dispose();shadow.geometry.dispose();shadow.material.dispose();shadowTexture.dispose();renderer.dispose();
  }};
}
