import * as THREE from "./vendor/three.module.js";
const v=(...xyz)=>new THREE.Vector3(...xyz);
const clamp=THREE.MathUtils.smoothstep;

const frames={
  neutral:[[.180,1.425,-.088],[.335,1.260,-.079],[.441,1.107,.047]],
  masculine:[[.194,1.473,-.091],[.359,1.315,-.077],[.467,1.157,.065]],
  feminine:[[.162,1.393,-.099],[.310,1.218,-.087],[.417,1.067,.021]],
};
const heights={neutral:1.76,masculine:1.81,feminine:1.72};
const normalized=1.76;
export function bodyFrame(id){
  const scale=normalized/heights[id];
  return {height:heights[id],scale,frame:frames[id].map(point=>point.map(x=>x*scale))};
}
export function makeArmPose(frame,side,grip,hand){
  const [shoulder,elbow,wrist]=frame.map(([x,y,z])=>v(x*side,y,z));
  const upperLength=shoulder.distanceTo(elbow),foreLength=elbow.distanceTo(wrist);
  const direction=grip.clone().sub(shoulder);
  const distance=THREE.MathUtils.clamp(direction.length(),.09,upperLength+foreLength-.004);
  direction.normalize();
  const target=shoulder.clone().addScaledVector(direction,distance);
  const along=(upperLength**2-foreLength**2+distance**2)/(2*distance);
  const down=v(side*.9,-1,-.40);
  down.addScaledVector(direction,-down.dot(direction)).normalize();
  const bend=shoulder.clone().addScaledVector(direction,along)
    .addScaledVector(down,Math.sqrt(Math.max(0,upperLength**2-along**2)));
  const oldUpper=elbow.clone().sub(shoulder).normalize(),oldLower=wrist.clone().sub(elbow).normalize();
  const upper=new THREE.Quaternion().setFromUnitVectors(oldUpper,bend.clone().sub(shoulder).normalize());
  const lower=new THREE.Quaternion().setFromUnitVectors(oldLower,target.clone().sub(bend).normalize());
  const palm=hand?.rotation??lower;
  const input=v(),a=v(),b=v(),c=v(),nearest=v();
  function segmentDistance(point,start,axis,length){
    const along=THREE.MathUtils.clamp(nearest.copy(point).sub(start).dot(axis),0,length);
    return nearest.copy(start).addScaledVector(axis,along).distanceTo(point);
  }
  return {shoulder,bend,target,handRotation:palm, transform(point){
    input.copy(point);
    const lateral=input.x*side, shoulderEdge=Math.abs(shoulder.x);
    if(lateral<shoulderEdge-.027||input.y>shoulder.y+.045||input.y<.78)return point;
    const upperDistance=segmentDistance(input,shoulder,oldUpper,upperLength);
    const lowerDistance=segmentDistance(input,elbow,oldLower,foreLength+.17);
    const reach=1-clamp(Math.min(upperDistance,lowerDistance),.084,.141);
    const outerArm=clamp(lateral,Math.abs(elbow.x)+.038,Math.abs(elbow.x)+.072);
    const upperMix=Math.max(outerArm,reach)*clamp(lateral,shoulderEdge-.018,shoulderEdge+.062);
    if(upperMix===0)return point;
    const elbowMix=clamp(lateral,Math.abs(elbow.x)-.033,Math.abs(elbow.x)+.041);
    const wristDistance=b.copy(input).sub(wrist).dot(oldLower);
    const wristMix=clamp(wristDistance,-.012,.027);
    a.copy(input).sub(shoulder).applyQuaternion(upper).add(shoulder);
    b.copy(input).sub(elbow).applyQuaternion(lower).add(bend);
    c.copy(input).sub(wrist);
    if(hand?.curl){
      const along=c.dot(hand.originalAxis);
      if(along>.053){
        const curlAngle=Math.min(2.65,(along-.053)/hand.radius);
        c.addScaledVector(hand.originalAxis,.053+hand.radius*Math.sin(curlAngle)-along);
        c.addScaledVector(hand.originalNormal,hand.radius*(1-Math.cos(curlAngle)));
      }
    }
    c.applyQuaternion(palm).add(target);
    point.lerp(a.lerp(b,elbowMix).lerp(c,wristMix),upperMix);
    return point;
  }};
}
function handGrip(side,at,direction,normal,radius,curl=true){
  const originalAxis=v(side*.457,-.595,.661).normalize();
  const originalNormal=v(side*.722,.682,.114).addScaledVector(originalAxis,-v(side*.722,.682,.114).dot(originalAxis)).normalize();
  direction.normalize();
  normal.addScaledVector(direction,-normal.dot(direction)).normalize();
  const original=new THREE.Matrix4().makeBasis(originalAxis,originalNormal,originalAxis.clone().cross(originalNormal)).transpose();
  const turned=new THREE.Matrix4().makeBasis(direction,normal,direction.clone().cross(normal)).multiply(original);
  const rotation=new THREE.Quaternion().setFromRotationMatrix(turned);
  const wrist=at.clone().addScaledVector(direction,-.067).addScaledVector(normal,-.017);
  return {at,rotation,wrist,originalAxis,originalNormal,radius,curl};
}

const settings={
  long:[[-.083,1.264,.209],0,-.31,-.26],
  shoulder:[[-.152,1.361,.155],0,-.53,.033],
  crossbow:[[-.113,1.268,.204],0,-.32,-.24],
  sidearm:[[-.237,1.148,.156],.06,-.58,-.19],
  sword:[[-.285,1.129,.107],0,.03,.14],
  two:[[-.155,1.139,.182],0,0,.33],
  staff:[[-.291,1.16,.105],0,.04,.01],
  bow:[[-.239,1.154,.138],0,-.12,-.08],
};
export function equipPose(kind,frame,stance="ready",motion){
  if(!kind)return {arms:motion?[makeArmPose(frame,-1,v(...motion.position)),makeArmPose(frame,1,v(...motion.support))]:poseEmpty(frame,stance)};
  const [position,rx,ry,rz]=settings[kind.hold];
  const item=v(...position),rotation=new THREE.Euler(rx,ry,rz);
  const ranged=["long","shoulder","crossbow","sidearm"].includes(kind.hold);
  if(stance==="relaxed"){item.y-=.18;rotation.z+=ranged?-.48:.20;}
  if(stance==="aiming"){
    item.set(ranged?-.10:-.23,ranged?1.40:1.30,ranged?.29:.20);
    rotation.y=ranged?-1.22:-.22;rotation.z=ranged?0:-.4;
  }
  if(stance==="guard"){item.y+=.12;rotation.z+=ranged?.10:-.60;}
  if(stance==="attack"){item.y+=ranged?.03:.27;item.z+=.13;rotation.z+=ranged?0:-.9;rotation.y-=.36;}
  if(stance==="victory"){item.y+=.47;rotation.z+=ranged?.72:-.15;}
  const drawingBow=kind.hold==="bow" && ["aiming","attack"].includes(stance);
  if(drawingBow){
    item.set(-.315,1.505,.184);
    rotation.set(0,.18,-.035);
  }
  // Seat the rear of a long gun at the near shoulder and raise its muzzle as
  // one rigid body. Its support grip slides along the handguard within reach.
  if(kind.stock && stance==="aiming" && !motion){
    rotation.set(0,-1.04,0);
    item.set(-frame[0][0]+.034,frame[0][1]-.024,frame[0][2]+.106);
    item.sub(v(...kind.stock).applyEuler(rotation));
  }
  if(motion){
    item.add(v(...motion.position));
    rotation.x+=motion.rotation[0];rotation.y+=motion.rotation[1];rotation.z+=motion.rotation[2];
  }
  const q=new THREE.Quaternion().setFromEuler(rotation),at=coords=>v(...coords).applyQuaternion(q).add(item);
  const [main,ordinarySupport]=kind.grips;
  const draw=motion?.draw??(drawingBow?.30:0);
  let other=kind.hold==="bow"&&(motion||drawingBow)?[.013+draw,0,0]:ordinarySupport;
  if(kind.stock && stance==="aiming" && !motion){
    // Keep the forward wrist inside the arm span even on compact bullpups.
    const foregrip=kind.stock[0]<-.31?.059:.117;
    other=[Math.min(other[0],foregrip),other[1],0];
  }
  let right,support;
  function grips(){
    right=handGrip(-1,at(main),(ranged?v(.78,-.32,.47):v(.97,.02,.18)).applyQuaternion(q),v(.04,.04,-1).applyQuaternion(q),ranged?.034:.027);
    const supportAxis=ranged?v(.91,.27,-.10):v(-.88,.07,.38);
    const supportNormal=ranged?v(0,1,0):v(0,.30,-1);
    support=other?handGrip(1,at(other),supportAxis.applyQuaternion(q),supportNormal.applyQuaternion(q),.033):null;
  }
  // Move the prop and both grips together until each wrist is reachable.
  for(let n=0;n<24;n++){
    grips();let moved=false;
    for(const [side,hand] of [[-1,right],[1,support]]){
      if(!hand)continue;
      const [s,e,w]=frame.map(([x,y,z])=>v(x*side,y,z));
      const reach=s.distanceTo(e)+e.distanceTo(w)-.007,dir=hand.wrist.clone().sub(s),length=dir.length();
      if(length>reach){item.addScaledVector(dir,Math.max(-.35,(reach-length)/length));moved=true;}
    }
    if(!moved)break;
  }
  grips();
  const look=drawingBow?-.78:stance==="aiming"&&ranged?.36:0;
  return {item,rotation,look,grips:[right,support],draw,arms:[makeArmPose(frame,-1,right.wrist,right),support?makeArmPose(frame,1,support.wrist,support):makeArmPose(frame,1,v(.253,1.023,.06))]};
}
export const poseEmpty=(frame,stance="ready")=>{
  if(stance==="victory")return [makeArmPose(frame,-1,v(-.25,1.82,.10)),makeArmPose(frame,1,v(.25,1.82,.10))];
  if(stance==="guard"||stance==="aiming")return [makeArmPose(frame,-1,v(-.17,1.42,.25)),makeArmPose(frame,1,v(.17,1.42,.25))];
  return [makeArmPose(frame,-1,v(-.252,1.009,.012)),makeArmPose(frame,1,v(.253,1.023,.06))];
};
