import * as THREE from "./vendor/three.module.js";

const v=()=>new THREE.Vector3();
function findBone(root, names) {
  const list=names.map(name=>name.toLowerCase());
  let bone;
  root.traverse(item=>{if(!bone&&item.isBone&&list.includes(item.name.toLowerCase().replace(/^mixamorig[:_]?/,"")))bone=item;});
  return bone;
}
function findArm(root,side) {
  const short=side==="Right"?"r":"l";
  const upper=findBone(root,[side+"Arm","upper_arm."+short,"UpperArm_"+short]);
  const lower=findBone(root,[side+"ForeArm","forearm."+short,"LowerArm_"+short]);
  const hand=findBone(root,[side+"Hand","hand."+short,"Hand_"+short]);
  if(!upper||!lower||!hand)return null;
  return {upper,lower,hand,rest:[upper.quaternion.clone(),lower.quaternion.clone(),hand.quaternion.clone()]};
}
function orientJoint(bone,child,goal) {
  const world=bone.getWorldQuaternion(new THREE.Quaternion()),parent=bone.parent.getWorldQuaternion(new THREE.Quaternion());
  const p=bone.getWorldPosition(v()),here=child.getWorldPosition(v()).sub(p).normalize(),toward=goal.clone().sub(p).normalize();
  const delta=new THREE.Quaternion().setFromUnitVectors(here,toward);
  bone.quaternion.copy(parent.invert().multiply(delta.multiply(world)));
  bone.updateMatrixWorld(true);
}
function solve(arm, target, side, frame) {
  if(!arm||!target)return;
  const {upper,lower,hand}=arm;
  const a=upper.getWorldPosition(v()),b=lower.getWorldPosition(v()),c=hand.getWorldPosition(v());
  const length=a.distanceTo(b),fore=b.distanceTo(c);
  const aim=frame.localToWorld(target.clone()).sub(a);
  const reach=THREE.MathUtils.clamp(aim.length(),Math.abs(length-fore)+.002,length+fore-.002);
  if(!aim.lengthSq())aim.set(side,-.4,.1);
  aim.normalize();
  const worldDir=frame.getWorldQuaternion(new THREE.Quaternion());
  const away=new THREE.Vector3(side*.58,-1,-.28).applyQuaternion(worldDir);
  away.addScaledVector(aim,-away.dot(aim)).normalize();
  const forward=(length*length-fore*fore+reach*reach)/(2*reach);
  const elbow=a.clone().addScaledVector(aim,forward).addScaledVector(away,Math.sqrt(Math.max(0,length*length-forward*forward)));
  const wrist=a.clone().addScaledVector(aim,reach);
  orientJoint(upper,lower,elbow);orientJoint(lower,hand,wrist);
}
export function makeHumanoidRig(root,frame) {
  const arms=[findArm(root,"Right"),findArm(root,"Left")];
  if(!arms.every(Boolean))return null;
  const hips=findBone(root,["hips","pelvis"]),hipRest=hips?.position.clone();
  return (targets,stance)=>{
    for(const arm of arms)[arm.upper,arm.lower,arm.hand].forEach((bone,index)=>bone.quaternion.copy(arm.rest[index]));
    if(hipRest&&hips){
      hips.position.copy(hipRest);
      const bank=stance==="crouch"?.14:stance==="kneel"?.24:0;
      if(bank){const scale=hips.parent.getWorldScale(v()).y;hips.position.y-=bank/Math.max(.0001,scale);}
    }
    frame.updateWorldMatrix(true,true);
    arms.forEach((arm,index)=>solve(arm,targets[index],index===0?-1:1,frame));
  };
}
