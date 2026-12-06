import * as THREE from './vendor/three.module.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
import {appearanceKey,buildCharacterMiniature,disposeCharacter} from './character-assembly.mjs';
import {makeBase} from './miniature-base.mjs';
import {disposeGeometry} from './miniature-geometry.mjs';

export function createCharacterViewer(canvas,{onReady=()=>{},onError=()=>{}}={}){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene(),background=new THREE.Color('#192126');scene.background=background;
  const camera=new THREE.PerspectiveCamera(33,1,.02,50);
  const room=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer),env=pmrem.fromScene(room,.04);room.dispose();pmrem.dispose();
  scene.environment=env.texture;scene.environmentIntensity=.9;
  scene.add(new THREE.HemisphereLight('#b9dbf3','#554339',1.25));
  const key=new THREE.DirectionalLight('#fff0dd',3);key.position.set(-3.5,5,4.5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.008;
  Object.assign(key.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:12});scene.add(key);
  const edge=new THREE.DirectionalLight('#a6d9fa',2);edge.position.set(2,3,-3);scene.add(edge);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(12,96),new THREE.MeshStandardMaterial({color:'#242e32',roughness:.94}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-.07;floor.receiveShadow=true;scene.add(floor);
  let avatar,base,baseMaterials=[],person,request=0,frame=0,disposed=false,lastKey='',pending;
  let yaw=.28,pitch=.14,distance=3.9,targetHeight=.9,drag;
  const abort=new AbortController(),listen=(name,fn,options={})=>canvas.addEventListener(name,fn,{...options,signal:abort.signal});
  function render(){
    frame=0;if(disposed)return;
    const box=canvas.getBoundingClientRect();if(box.width<1||box.height<1)return;
    renderer.setSize(box.width,box.height,false);camera.aspect=box.width/box.height;camera.updateProjectionMatrix();
    const h=distance*Math.cos(pitch);camera.position.set(Math.sin(yaw)*h,targetHeight+distance*Math.sin(pitch),Math.cos(yaw)*h);camera.lookAt(0,targetHeight,0);
    renderer.render(scene,camera);canvas.dataset.drawnModel=person?.models?.character?.name??person?.sex??'';canvas.dataset.drawnArmor=person?.armor??'';canvas.dataset.stance=person?.stance??'ready';
  }
  const schedule=()=>{if(!frame&&!disposed)frame=requestAnimationFrame(render);};
  const resize=new ResizeObserver(schedule);resize.observe(canvas);
  const reset=()=>{yaw=.28;pitch=.14;distance=3.9;targetHeight=(avatar?.userData.height??1.76)*.51;schedule();};
  listen('pointerdown',event=>{if(event.button!==0)return;canvas.focus();drag={id:event.pointerId,x:event.clientX,y:event.clientY};canvas.setPointerCapture(event.pointerId);event.preventDefault();});
  listen('pointermove',event=>{if(drag?.id!==event.pointerId)return;yaw-=(event.clientX-drag.x)*.012;pitch=THREE.MathUtils.clamp(pitch+(event.clientY-drag.y)*.008,-.45,1.5);drag.x=event.clientX;drag.y=event.clientY;schedule();});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(name,()=>{drag=null;});
  listen('wheel',event=>{event.preventDefault();distance=THREE.MathUtils.clamp(distance+Math.sign(event.deltaY)*.18,.6,5.5);schedule();},{passive:false});
  listen('keydown',event=>{
    if(event.key==='Home'){event.preventDefault();reset();return;}
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;event.preventDefault();
    if(event.key==='ArrowLeft')yaw-=.18;if(event.key==='ArrowRight')yaw+=.18;if(event.key==='ArrowUp')pitch=Math.min(1.5,pitch+.12);if(event.key==='ArrowDown')pitch=Math.max(-.45,pitch-.12);schedule();
  });
  listen('webglcontextlost',event=>{event.preventDefault();onError(new Error('3D rendering is unavailable.'));});
  async function set(next){
    person=next;const currentKey=appearanceKey(next);
    if(currentKey===lastKey){schedule();return pending;}
    lastKey=currentKey;const tag=++request;
    pending=(async()=>{
      try{
        const model=await buildCharacterMiniature(next);
        if(disposed||tag!==request){disposeCharacter(model);return;}
        disposeCharacter(avatar);avatar=model;scene.add(avatar);
        if(base)disposeGeometry(base);for(const m of baseMaterials)m.dispose();
        const result=makeBase(next.miniatureBase,next.genre,()=>null);base=result.group;baseMaterials=result.materials;scene.add(base);
        targetHeight=model.userData.height*.51;onReady({clips:model.userData.clips,hands:model.userData.hands});schedule();
      }catch(error){if(!disposed&&tag===request){lastKey='';onError(error);}}
    })();return pending;
  }
  function capture({view='portrait',background:color='#192126',zoom=1,angle=.15,framing='bust'}={}){
    if(!avatar)throw new Error('Wait for the 3D character to finish loading.');
    const output=new THREE.WebGLRenderTarget(768,768),previous=renderer.getRenderTarget(),previousBg=scene.background;
    const priorBase=base?.visible,priorFloor=floor.visible;if(base)base.visible=view==='top';floor.visible=false;
    scene.background=color==='transparent'?null:new THREE.Color(color);
    let shot;
    if(view==='top'){
      shot=new THREE.OrthographicCamera(-.85,.85,.85,-.85,.01,20);shot.position.set(0,6,.001);shot.up.set(0,0,-1);shot.lookAt(0,0,0);
    }else{
      shot=new THREE.PerspectiveCamera(33,1,.02,20);const h=avatar.userData.height??1.76;
      const target=framing==='face'?h*.91:framing==='full'?h*.48:h*.77;
      const d=(framing==='face'?.85:framing==='full'?3.9:1.65)/zoom;shot.position.set(Math.sin(angle)*d,target+.04,Math.cos(angle)*d);shot.lookAt(0,target,0);
    }
    try{
      renderer.setRenderTarget(output);renderer.setClearColor(scene.background??'#000000',scene.background?1:0);renderer.clear();renderer.render(scene,shot);
      const pixels=new Uint8Array(768*768*4);renderer.readRenderTargetPixels(output,0,0,768,768,pixels);
      const image=document.createElement('canvas');image.width=image.height=768;const ctx=image.getContext('2d'),data=ctx.createImageData(768,768);
      for(let y=0;y<768;y++)data.data.set(pixels.subarray((767-y)*768*4,(768-y)*768*4),y*768*4);ctx.putImageData(data,0,0);
      return image.toDataURL('image/png');
    }finally{
      renderer.setRenderTarget(previous);output.dispose();scene.background=previousBg;if(base)base.visible=priorBase;floor.visible=priorFloor;schedule();
    }
  }
  return {set,reset,capture,ready:()=>pending,setCamera(value){if(value.yaw!==undefined)yaw=value.yaw;if(value.pitch!==undefined)pitch=value.pitch;if(value.distance!==undefined)distance=value.distance;if(value.targetHeight!==undefined)targetHeight=value.targetHeight;schedule();},
    dispose(){disposed=true;request++;abort.abort();resize.disconnect();cancelAnimationFrame(frame);disposeCharacter(avatar);if(base)disposeGeometry(base);for(const m of baseMaterials)m.dispose();floor.geometry.dispose();floor.material.dispose();env.dispose();renderer.dispose();}};
}
