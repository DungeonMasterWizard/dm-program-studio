import * as THREE from './vendor/three.module.js';
import {cylinder,mesh,seam} from './miniature-geometry.mjs';

// Trim only the hand that will be replaced by a closed glove. The wrist cuff
// overlaps the sleeve, leaving the elbow and upper arm on the original mesh.
export function trimGrippedHands(geometry,frame,grips) {
  const position=geometry.attributes.position;
  const remove=new Uint8Array(position.count);
  const wrist=new THREE.Vector3(...frame.frame[2]);
  const axis=wrist.clone().sub(new THREE.Vector3(...frame.frame[1])).normalize();
  const point=new THREE.Vector3();
  for (let i=0;i<position.count;i++) {
    point.fromBufferAttribute(position,i).multiplyScalar(frame.scale);
    if (!grips[point.x<0?0:1]) continue;
    point.x=Math.abs(point.x);
    if (point.x>wrist.x-.059 && point.sub(wrist).dot(axis)>-.027) remove[i]=1;
  }
  const faces=[];
  const indices=geometry.index;
  for (let i=0;i<(indices?.count??position.count);i+=3) {
    const a=indices?indices.getX(i):i;
    const b=indices?indices.getX(i+1):i+1;
    const c=indices?indices.getX(i+2):i+2;
    if (!(remove[a]||remove[b]||remove[c])) faces.push(a,b,c);
  }
  geometry.setIndex(faces);
}

function pad(group,center,scale,material) {
  const part=mesh(group,new THREE.SphereGeometry(1,20,12),material,center);
  part.scale.fromArray(scale);
  return part;
}

export function attachGloves(held,pose,materials,armored) {
  const shell=armored?materials.armor:materials.dark;
  const leather=materials.dark;
  const gripRotation=new THREE.Quaternion().setFromEuler(pose.rotation).invert();
  pose.grips.forEach((grip,index)=>{
    if (!grip) return;
    const glove=new THREE.Group();
    glove.name=index?'Supporting glove':'Weapon glove';
    held.group.add(glove);
    glove.position.copy(grip.at).sub(pose.item).applyQuaternion(gripRotation);
    const wrist=grip.wrist.clone().sub(grip.at).applyQuaternion(gripRotation);
    const rail=index && ['long','shoulder','crossbow'].includes(held.kind.hold);
    const string=index && held.kind.hold==='bow';
    const radius=rail?.034:string?.010:.021;
    const palm=new THREE.Vector3(index?.032:-.032,0,.012);
    if(rail)palm.set(.012,-.026,.002);
    cylinder(glove,wrist.toArray(),palm.toArray(),.036,.035,leather,24);
    pad(glove,wrist.toArray(),[.038,.039,.038],leather);
    const digits=new THREE.Group();
    glove.add(digits);
    if (rail) digits.rotation.z=Math.PI/2;
    else if (index) digits.rotation.y=Math.PI;
    pad(digits,[-radius-.012,0,.01],[.026,.049,.031],leather);
    pad(digits,[-radius-.028,0,.012],[.014,.044,.03],shell);
    for (let finger=0;finger<4;finger++) {
      const y=.027-finger*.018;
      const r=radius+.007-finger*.0006;
      const path=[[-r-.015,y,.015],[-r*.53,y,r*.95],[r*.50,y,r*.96],
        [r,y,.009],[r*.9,y,-.012],[r*.46,y,-.019]];
      seam(digits,path,.0095-finger*.0004,leather,15);
      pad(digits,[-r*.62,y,r*.9],[.012,.009,.008],shell);
    }
    seam(digits,[[-radius-.019,.015,-.004],[-radius,.033,-.02],
      [.006,.041,-.018],[radius+.001,.026,-.008]],.012,leather,16);
    if(string)held.group.userData.stringGlove=glove;
  });
}
