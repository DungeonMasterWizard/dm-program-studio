import * as THREE from './vendor/three.module.js';
import {ovalShell} from './miniature-geometry.mjs';
import {stanceTransform} from './miniature-stance.mjs';

export const fittedSets = new Map([
  ['Dawnwatch plate', 'dawnwatch'],
  ['Sentinel powered armor', 'sentinel'],
]);

// Blender parts are in normalized meters. The body and equipment share the same
// parent so species and build scaling applies after the attachment transforms.
const down = new THREE.Vector3(0,-1,0);
const up = new THREE.Vector3(0,1,0);
function jointMatrix(anchor, side, pose, frame) {
  const arm = pose.arms[side < 0 ? 0 : 1];
  const origin = new THREE.Vector3();
  const rotation = new THREE.Quaternion();
  const scale = new THREE.Vector3(1,1,1);
  if (anchor === 'Shoulder') {
    origin.copy(arm.shoulder);
    const direction = arm.bend.clone().sub(origin).normalize();
    // A floating pauldron follows a fraction of the humerus swing.
    rotation.slerp(new THREE.Quaternion().setFromUnitVectors(down,direction), .72);
  } else if (anchor === 'Forearm') {
    origin.copy(arm.bend);
    const direction = arm.target.clone().sub(origin);
    scale.y = direction.length() / .235;
    rotation.setFromUnitVectors(up,direction.normalize());
  } else if (anchor === 'Shin' || anchor === 'Thigh') {
    origin.x = side * (anchor === 'Shin' ? .166 : .126);
  } else if (anchor === 'Helmet' && pose.look) {
    const neck=new THREE.Vector3(0,0,-.07);
    rotation.setFromAxisAngle(up,pose.look);
    origin.copy(neck).applyQuaternion(rotation).negate().add(neck);
  } else if (anchor === 'Torso') {
    scale.x = THREE.MathUtils.clamp(frame[0][0]/.18,.94,1.06);
  }
  return new THREE.Matrix4().compose(origin, rotation, scale);
}

export function fitArmor(source, frame, pose, motions, stance, finish) {
  const group = new THREE.Group();
  group.scale.setScalar(1/frame.scale);
  for (const original of source.children) {
    if (!original.isMesh) continue;
    const [anchor,material] = original.name.split('_');
    const paired = ['Shoulder','Forearm','Shin','Thigh'].includes(anchor);
    for (const side of paired ? [-1,1] : [1]) {
      const geometry = original.geometry.clone();
      const surface = original.material.clone();
      if (material === 'Enamel') {
        surface.color.copy(finish.color);
        surface.normalMap = finish.normalMap;
        surface.normalScale.set(.23,.23);
        surface.roughness = finish.roughness;
        surface.metalness = finish.metalness;
      }
      const mesh = new THREE.Mesh(geometry,surface);
      mesh.name = original.name + (paired ? side < 0 ? '_R' : '_L' : '');
      mesh.castShadow = mesh.receiveShadow = true;
      const positions = geometry.attributes.position;
      const rest = original.geometry.attributes.position;
      const point = new THREE.Vector3();
      function place(sample, output) {
        const matrix = jointMatrix(anchor,side,sample,frame.frame);
        for (let i=0; i<rest.count; i++) {
          point.fromBufferAttribute(rest,i).applyMatrix4(matrix);
          stanceTransform(point,stance);
          output.setXYZ(i,point.x,point.y,point.z);
        }
      }
      place(pose,positions);
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
      if (motions.length && ['Shoulder','Forearm'].includes(anchor)) {
        geometry.morphAttributes.position = motions.map(sample=>{
          const moved = positions.clone();
          place(sample,moved);
          for (let i=0; i<moved.array.length; i++) moved.array[i]-=positions.array[i];
          return moved;
        });
        geometry.morphTargetsRelative = true;
        mesh.updateMorphTargets();
      }
      group.add(mesh);
    }
  }
  const liner=new THREE.MeshStandardMaterial({color:0x252a32,roughness:.74,side:THREE.DoubleSide});
  const collar=ovalShell(group,[[1.434,.119,.119,-.072],[1.49,.104,.112,-.072],
    [1.531,.088,.102,-.071],[1.55,.083,.097,-.07]],liner);
  collar.name='Padded neck seal';
  const point=new THREE.Vector3();
  const positions=collar.geometry.attributes.position;
  for(let i=0;i<positions.count;i++){
    point.fromBufferAttribute(positions,i);
    stanceTransform(point,stance);
    positions.setXYZ(i,point.x,point.y,point.z);
  }
  collar.geometry.computeVertexNormals();
  return group;
}
