import * as THREE from './vendor/three.module.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {clone} from './vendor/SkeletonUtils.js';
import {equipmentAppearance,equippedId} from './miniature-loadout.mjs';
import {bodyFrame,equipPose} from './miniature-pose.mjs';
import {makeArmor,makeClothes,wardrobeMaterials} from './miniature-wardrobe.mjs';
import {makeWeapon,weaponMaterials} from './miniature-weapons.mjs';
import {attachGloves,trimGrippedHands} from './grip-gloves.mjs';
import {fitArmor,fittedSets} from './fitted-armor.mjs';
import {stanceTransform,stanceYaw} from './miniature-stance.mjs';
import {fitImported,loadImported} from './model-import.mjs';
import {itemEnchantments} from './characters.mjs';
import {motionPoses,motionWeights} from './attack-motion.mjs';
import {bundledFigure,figurePlayback} from './figure-models.mjs';
import {makeHumanoidRig} from './humanoid-rig.mjs';
const originals=new Map(),textures=new Map(),loader=new GLTFLoader(),textureLoader=new THREE.TextureLoader();
const sizes={Slender:[.90,1.025,.91],Average:[1,1,1],Athletic:[1.06,1.025,1.03],Broad:[1.14,1.04,1.09],Stocky:[1.13,.94,1.13]};
const heights={Dwarf:.78,Halfling:.66,Gnome:.65,Elf:1.025,Orc:1.07,Dragonborn:1.10};
const fileFor=p=>p.sex==='Female'?'feminine':p.sex==='Male'?'masculine':'neutral';
function texture(name,repeat=2,color=true){
  const key=name+':'+repeat;
  if(!textures.has(key))textures.set(key,new Promise(resolve=>{
    const tex=textureLoader.load(new URL('./art/materials/'+name+'.webp',import.meta.url).href,()=>resolve(tex),undefined,()=>resolve(null));
    tex.colorSpace=color?THREE.SRGBColorSpace:THREE.NoColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.flipY=false;tex.repeat.set(repeat,repeat);tex.anisotropy=8;
  }));
  return textures.get(key);
}
async function baseModel(id,map){
  const path=(map?'map/':'')+id;
  if(!originals.has(path))originals.set(path,loader.loadAsync(new URL('./art/characters/'+path+'.glb',import.meta.url).href).then(g=>g.scene)
    .catch(error=>{originals.delete(path);throw error;}));
  return originals.get(path);
}
function fresh(scene){
  const group=clone(scene);
  group.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();o.castShadow=true;o.receiveShadow=true;}});
  return group;
}
function deform(mesh,frame,arms,stance,species='',body=false,look=0){
  const g=mesh.geometry,p=g.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).multiplyScalar(frame.scale);
    if(body&&['Elf','Orc','Tiefling','Reptilian','Dragonborn'].includes(species)){
      const top=1.76-.092,x=Math.abs(v.x),mask=smooth(x,.066,.091)*(1-smooth(v.z,-.042,.019))*smooth(v.y,top-.102,top-.046)*(1-smooth(v.y,top+.021,top+.061));
      const peak=Math.exp(-(((v.y-top)/.026)**2));v.x+=Math.sign(v.x)*.045*mask*(.38+.62*peak);v.y+=.038*mask*peak;
    }
    if(body&&look&&v.y>1.45&&Math.abs(v.x)<.15){
      const angle=look*smooth(v.y,1.45,1.55);
      const x=v.x,z=v.z+.07;
      v.x=x*Math.cos(angle)+z*Math.sin(angle);
      v.z=z*Math.cos(angle)-x*Math.sin(angle)-.07;
    }
    arms?.[v.x<0?0:1]?.transform(v);
    stanceTransform(v,stance);v.multiplyScalar(1/frame.scale);p.setXYZ(i,v.x,v.y,v.z);
  }
  p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
}
function flattenStatic(root){
  root.updateMatrixWorld(true);const meshes=[];
  root.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh)meshes.push(o);});
  const output=new THREE.Group();
  for(const o of meshes){o.geometry.applyMatrix4(o.matrixWorld);o.removeFromParent();o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);output.add(o);}
  return output;
}
function poseSurface(mesh,frame,pose,stance,species,body,motions){
  const geometry=mesh.geometry;
  const original=motions.length?geometry.clone():null;
  deform(mesh,frame,pose.arms,stance,species,body,pose.look);
  if(!original)return;
  const g=geometry.attributes,positions=[],normals=[];
  for(const motion of motions){
    const copy=original.clone();
    deform({geometry:copy},frame,motion.arms,stance,species,body,pose.look);
    for(const [key,list] of [['position',positions],['normal',normals]]){
      const d=copy.attributes[key].array.slice(),base=g[key].array;
      for(let i=0;i<d.length;i++)d[i]-=base[i];
      list.push(new THREE.BufferAttribute(d,3));
    }
    copy.dispose();
  }
  original.dispose();
  geometry.morphTargetsRelative=true;geometry.morphAttributes.position=positions;geometry.morphAttributes.normal=normals;
  mesh.updateMorphTargets();
}
function addDressed(avatar,group,frame,pose,stance,motions){
  group.scale.setScalar(1/frame.scale);
  group.traverse(o=>{if(o.isMesh){o.updateMatrix();o.geometry.applyMatrix4(o.matrix);o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);poseSurface(o,{scale:1},pose,stance,"",false,motions);}});
  avatar.add(group);
}
export function appearanceKey(p){
  const custom=Object.entries(p.models??{}).map(([slot,m])=>[slot,m&&[m.id,m.scale,m.position,m.rotation,m.hold,m.clip,m.hand]]);
  return JSON.stringify([p.sex,p.species,p.build,p.skin,p.hair,p.clothing,p.clothingColor,p.armor,p.armorColor,p.weapons,p.throwable,p.previewSlot,p.stance,p.enchantments,p.miniatureBase,p.figure,custom]);
}
export async function buildCharacterMiniature(p,{map=false}={}){
  const modelId=fileFor(p),frame=bodyFrame(modelId),custom=p.models?.character;
  const clothing=wardrobeMaterials(),props=weaponMaterials();
  const [leather,weave,metal,normal,roughness,skinNormal]=await Promise.all([texture('leather'),texture('weave'),texture('alloy-detail'),
    texture('alloy-normal',2,false),texture('alloy-roughness',2,false),texture('skin-micro-normal',1,false)]);
  const technical=/combat|powered|composite|battle|recon|assault|eva/i.test(p.armor),polished=/plate/i.test(p.armor);
  for(const key of ['cloth','accent','binding']){
    const m=clothing[key];m.color.set(p.clothingColor).multiplyScalar(key==='binding'?.52:key==='accent'?1.12:1);
    m.map=p.clothing==='Leather coat'?leather:weave;m.bumpMap=m.map;m.bumpScale=.003;
  }
  clothing.armor.color.set(p.armorColor);clothing.edge.color.set(p.armorColor).lerp(new THREE.Color('#b3bdc1'),.34);
  clothing.armor.metalness=technical?.58:polished?.78:.08;clothing.armor.roughness=technical?.45:polished?.31:.86;
  for(const key of ['armor','edge']){
    const m=clothing[key];m.map=technical||polished?metal:leather;m.normalMap=technical||polished?normal:null;m.normalScale=new THREE.Vector2(.36,.36);m.roughnessMap=technical||polished?roughness:null;
  }
  clothing.under.map=weave;clothing.dark.map=leather;clothing.hide.map=leather;clothing.mail.map=await texture('mail');
  for(const m of Object.values(props).flat())if(m.isMaterial&&m.metalness>.2){m.map=metal;m.normalMap=normal;m.normalScale=new THREE.Vector2(.20,.20);m.roughnessMap=roughness;}
  let avatar,clips=[],imported=false,rig=null,animatedRoot;
  if(custom){const loaded=await loadImported(custom);avatar=fitImported(loaded.scene,custom);clips=loaded.animations;imported=true;}
  else if(p.figure){
    const loaded=await bundledFigure(p.figure);
    avatar=fitImported(loaded.scene,{scale:1,position:[0,0,0],rotation:[0,0,0]});
    clips=loaded.animations;imported=true;
  }else avatar=fresh(await baseModel(modelId,map));
  const loadout=equippedId(p,p.previewSlot),weaponId=equipmentAppearance(loadout),customWeapon=p.models?.weapon;
  let held=makeWeapon(weaponId,props,itemEnchantments(p,'weapon',loadout).length>0);
  if(customWeapon){
    disposeCharacter(held.group);
    const loaded=await loadImported(customWeapon),length=['long','shoulder'].includes(customWeapon.hold)?.76:customWeapon.hold==='sidearm'?.25:.85;
    held={group:fitImported(loaded.scene,customWeapon,length,false),kind:{hold:customWeapon.hold,grips:[[0,0,0],...(['long','two','shoulder'].includes(customWeapon.hold)?[[.18,.02,0]]:[])]}};
  }
  held.group.name=customWeapon?.name||weaponId||"Equipment";
  const pose=equipPose(held.kind,frame.frame,p.stance);
  const gloves=!imported&&held.kind&&!customWeapon;
  if(gloves)attachGloves(held,pose,clothing,/plate|powered|battle|composite/i.test(p.armor));
  const turn=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),imported?0:stanceYaw(p.stance));
  function bowDraw(draw){
    const {bowString,arrow}=held.group.userData;
    if(!bowString)return;
    bowString.morphTargetInfluences[0]=draw/.20;
    arrow.visible=draw>.005;
    arrow.position.x=.013+draw;
    if(held.group.userData.stringGlove)held.group.userData.stringGlove.position.x=arrow.position.x;
  }
  bowDraw(pose.draw??0);
  const motions=map?motionPoses(held.kind?.hold).map(value=>equipPose(held.kind,frame.frame,p.stance,value)):[];
  function placeHeld(current,scale=1){
    if(!held.kind)return;
    held.group.position.copy(current.item);
    if(!imported)stanceTransform(held.group.position,p.stance);
    held.group.position.multiplyScalar(scale);held.group.rotation.copy(current.rotation);held.group.quaternion.premultiply(turn);held.group.scale.setScalar(scale);
  }
  if(imported){
    let skeleton=false;avatar.traverse(o=>{if(o.isSkinnedMesh)skeleton=true;});
    if(clips.length&&custom?.clip){
      const clip=clips.find(c=>c.name===custom.clip);
      if(clip){const mixer=new THREE.AnimationMixer(avatar);mixer.clipAction(clip).play();mixer.setTime(Math.min(.45,clip.duration*.25));avatar.updateMatrixWorld(true);}
    }else if(!skeleton){
      // Fit the unrigged surface before anatomical posing; keep all imported materials.
      avatar=flattenStatic(avatar);
    }
    if(skeleton&&!custom?.clip&&!custom?.hand)rig=makeHumanoidRig(avatar,avatar);
    if(rig){
      if(held.kind){avatar.add(held.group);placeHeld(pose);}
      rig(pose.arms.map(arm=>arm.target),p.stance);
    }else if(held.kind){
      let hand;avatar.traverse(o=>{if(o.isBone&&(custom?.hand?o.name===custom.hand:/right.?hand|hand[._-]?r$|mixamorigRightHand/i.test(o.name)))hand=o;});
      if(hand){
        avatar.updateMatrixWorld(true);const handScale=hand.getWorldScale(new THREE.Vector3()).x;
        held.group.scale.setScalar(1/Math.max(.0001,handScale));hand.add(held.group);held.group.position.set(0,0,0);
      }else{held.group.position.copy(pose.item);held.group.rotation.copy(pose.rotation);avatar.add(held.group);}
    }
    if(!rig&&skeleton&&map)animatedRoot=avatar;
  }else{
    const fitted=p.models?.armor?null:fittedSets.get(p.armor);
    const formal=p.clothing==='Formal tunic'||modelId==='feminine'&&p.clothing!=='Robes';
    for(const o of [...avatar.children]){
      if(/^(Armor|EarTips|Gear)/.test(o.name)){disposeCharacter(o);continue;}
      if(!o.isMesh)continue;
      if(o.name.startsWith('Formal'))o.visible=formal;if(o.name.startsWith('Travel'))o.visible=!formal;
      if(o.name.startsWith('Cloak'))o.visible=p.clothing==='Cloak';
      if(o.name.startsWith('Horns'))o.visible=['Tiefling','Horned humanoid','Dragonborn'].includes(p.species);
      if(o.name.startsWith('Visor'))o.visible=['Droid','Android','Cyborg'].includes(p.species);
      if(fitted==='sentinel'&&/Hair|Brows|Eyes|Visor|Horns/.test(o.name))o.visible=false;
      const m=o.material,kind=m.name?.split('.')[0];
      if(kind==='Skin'){
        if(gloves)trimGrippedHands(o.geometry,frame,pose.grips);
        const baseline=new THREE.Color('#e7b693'),c=new THREE.Color(p.skin);
        m.color.setRGB(Math.min(1.35,c.r/baseline.r),Math.min(1.35,c.g/baseline.g),Math.min(1.35,c.b/baseline.b));m.roughness=.55;
        m.normalMap=skinNormal;m.normalScale.set(.32,.32);
      }else if(kind==='Hair'||kind==='Brows')m.color.set(p.hair);
      else if(kind==='Fabric'){m.color.set(p.clothingColor);m.map=weave;m.bumpMap=weave;m.bumpScale=.003;m.side=THREE.DoubleSide;}
      else if(kind==='Boots'){m.map=leather;m.bumpMap=leather;m.bumpScale=.007;}
      if(!/Hair|Brows|Eye|Horn|Visor/.test(o.name))poseSurface(o,frame,pose,p.stance,p.species,o.name==='Body',o.visible?motions:[]);
      else {
        // Head accessories may carry a local transform. Move their parent frame
        // with the head so eye, brow and hair meshes stay seated when turning.
        if(pose.look){
          const neck=new THREE.Vector3(0,0,-.07/frame.scale);
          const aim=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),pose.look);
          o.position.sub(neck).applyQuaternion(aim).add(neck);
          o.quaternion.premultiply(aim);
        }
        const pivot=new THREE.Vector3(0,1.64,0);
        const offset=stanceTransform(pivot.clone(),p.stance).sub(pivot).divideScalar(frame.scale);
        o.position.applyQuaternion(turn).add(offset);
        o.quaternion.premultiply(turn);
      }
    }
    addDressed(avatar,makeClothes(p.clothing,frame.frame,modelId==='feminine'&&!formal,clothing,!!fitted),frame,pose,p.stance,motions);
    if(fitted){
      const parts=await baseModel(fitted,false);
      avatar.add(fitArmor(parts,frame,pose,motions,p.stance,clothing.armor));
    }else if(!p.models?.armor)addDressed(avatar,makeArmor(p.armor,frame.frame,clothing,p.clothing),frame,pose,p.stance,motions);
    if(held.kind){placeHeld(pose,1/frame.scale);avatar.add(held.group);}
  }
  if(p.models?.armor){
    const loaded=await loadImported(p.models.armor);let fitted=fitImported(loaded.scene,p.models.armor);
    if(!custom){
      fitted=flattenStatic(fitted);fitted.traverse(o=>{if(o.isMesh)poseSurface(o,{scale:1},pose,p.stance,"",false,motions);});fitted.scale.setScalar(1/frame.scale);
    }
    avatar.add(fitted);
  }
  const group=new THREE.Group();group.add(avatar);const [x,y,z]=sizes[p.build]??sizes.Average,height=heights[p.species]??1;
  avatar.scale.multiply(new THREE.Vector3(x*height,y*height,z*height));
  if(animatedRoot)figurePlayback(group,animatedRoot,clips);
  if(map&&(!imported||rig)){
    const surfaces=[];
    avatar.traverse(mesh=>{if(mesh.morphTargetInfluences?.length===3)surfaces.push(mesh);});
    const position=new THREE.Vector3(),rotation=new THREE.Quaternion(),delta=new THREE.Quaternion();
    const heldPoints=motions.map(sample=>({point:sample.item,rotation:sample.rotation&&new THREE.Quaternion().setFromEuler(sample.rotation)}));
    const rest=pose.rotation?new THREE.Quaternion().setFromEuler(pose.rotation):null;
    const wrists=pose.arms.map(arm=>arm.target.clone());
    group.userData.playMotion=(event,phase)=>{
      const weights=event?motionWeights(event.kind,phase):[0,0,0];
      for(const mesh of surfaces)weights.forEach((amount,i)=>{mesh.morphTargetInfluences[i]=amount;});
      if(held.kind){
        position.copy(pose.item);rotation.copy(rest);
        weights.forEach((amount,i)=>{
          if(!amount)return;
          position.addScaledVector(heldPoints[i].point,amount).addScaledVector(pose.item,-amount);
          delta.copy(heldPoints[i].rotation);rotation.slerp(delta,amount);
        });
        if(!imported)stanceTransform(position,p.stance);
        held.group.position.copy(position).multiplyScalar(imported?1:1/frame.scale);held.group.quaternion.copy(rotation).premultiply(turn);
        bowDraw(motions.reduce((n,m,i)=>n+((m.draw??0)-(pose.draw??0))*weights[i],pose.draw??0));
      }
      if(rig){
        wrists.forEach((w,i)=>{
          w.copy(pose.arms[i].target);
          weights.forEach((amount,j)=>w.addScaledVector(motions[j].arms[i].target,amount).addScaledVector(pose.arms[i].target,-amount));
        });
        rig(wrists,p.stance);
      }
    };
  }
  group.userData.clips=clips.map(c=>c.name);group.userData.hands=[];avatar.traverse(o=>{if(o.isBone)group.userData.hands.push(o.name);});
  group.userData.height=(imported?1.76:frame.height)*height*y;
  if(!imported&&['kneel','crouch'].includes(p.stance))group.userData.height-=(p.stance==='kneel'?.40:.29)*height*y/frame.scale;group.userData.imported=imported;
  return group;
}
const smooth=THREE.MathUtils.smoothstep;
export function disposeCharacter(group){
  group?.userData.releaseMotion?.();
  const geometries=new Set(),materials=new Set();group?.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});
  for(const g of geometries)g.dispose();for(const m of materials)m.dispose();group?.removeFromParent();
}
