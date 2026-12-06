import * as THREE from "./vendor/three.module.js";
import {GLTFLoader} from "./vendor/GLTFLoader.js";
import {clone} from "./vendor/SkeletonUtils.js";
import {fitImported,loadImported} from "./model-import.mjs";
import {figureForToken} from "./figures.mjs";
import {ease} from "./attack-motion.mjs";
import {originalCreatures} from "./creature-meshes.mjs";

const loader=new GLTFLoader(), originals=new Map();
export function bundledFigure(id){
  const url=new URL("./art/figures/"+id+".glb",import.meta.url);
  if(!originals.has(id))originals.set(id,loader.loadAsync(url.href).catch(error=>{originals.delete(id);throw error;}));
  return originals.get(id).then(data=>{
    const scene=clone(data.scene);
    scene.traverse(node=>{
      if(!node.isMesh)return;
      node.geometry=node.geometry.clone();
      node.material=Array.isArray(node.material)?node.material.map(m=>m.clone()):node.material.clone();
      node.castShadow=true;node.receiveShadow=true;
    });
    return {scene,animations:data.animations};
  });
}
export function figurePlayback(model, root, animations, chosen="") {
  const byName=(pattern)=>animations.find(clip=>pattern.test(clip.name));
  const attack=animations.find(clip=>chosen&&clip.name===chosen)??byName(/slash|attack|snap|strike|bite|claw|swing/i);
  const idle=byName(/^idle|breathing/i);
  const specific={
    bite:byName(/bite|snap/i),claw:byName(/claw|slash|rend/i),
    shot:byName(/shoot|gun|rifle|fire/i),bow:byName(/bow|archery/i),
  };
  const mixer=new THREE.AnimationMixer(root),jaw=root.getObjectByName("Jaw")??root.getObjectByName("jaw");
  const jawRest=jaw?.quaternion.clone();
  const head=root.getObjectByName("Head"),headRest=head?.quaternion.clone();
  const axis=new THREE.Vector3(1,0,0),rotate=new THREE.Quaternion();
  let last,current;
  model.userData.playMotion=(event,p,time)=>{
    const clip=event?specific[event.kind]??attack:idle;
    if(clip!==last){mixer.stopAllAction();current=clip?mixer.clipAction(clip).reset().play():null;last=clip;}
    if(current){
      const phase=event?Math.min(.999,Math.max(0,p)):(time*.55/clip.duration)%1;
      mixer.setTime(phase*clip.duration);
    }
    if(jaw){
      if(!clip&&jawRest)jaw.quaternion.copy(jawRest);
      if(event?.kind==="bite"){
        const jawOpen=.44*ease((p-.15)/.20)*(1-ease((p-.39)/.12));
        // Add a readable opening and snap without losing the animation's jaw track.
        jaw.quaternion.multiply(rotate.setFromAxisAngle(axis,jawOpen));
      }
    }
    if(head&&!clip&&headRest){
      const lean=event?.kind==="bite"?-.48*ease((p-.15)/.22)*(1-ease((p-.44)/.30)):0;
      head.quaternion.copy(headRest).multiply(rotate.setFromAxisAngle(axis,lean));
    }
  };
  model.userData.releaseMotion=()=>{mixer.stopAllAction();mixer.uncacheRoot(root);};
  model.userData.modelAnimated=Boolean(attack);
}
const defaultFit={scale:1,position:[0,0,0],rotation:[0,0,0]};

export async function buildCreatureMiniature(token) {
  const figure=figureForToken(token);
  if(!token.model&&originalCreatures[figure])return originalCreatures[figure]();
  const source=token.model?await loadImported(token.model):await bundledFigure(figure);
  // Standardize major visible dimensions so both quadrupeds and tall creatures fill the token.
  const model=fitImported(source.scene,token.model??defaultFit,1.36,false);
  figurePlayback(model,source.scene,source.animations,token.model?.clip);
  return model;
}
