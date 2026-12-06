import * as THREE from './vendor/three.module.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {OBJLoader} from './vendor/OBJLoader.js';
import {STLLoader} from './vendor/STLLoader.js';
import {clone} from './vendor/SkeletonUtils.js';
import {modelLimit,normalizeModel} from './appearance-data.mjs';
const cache=new Map();
const bytes=data=>Uint8Array.from(atob(data.slice(data.indexOf(',')+1)),c=>c.charCodeAt(0));
function standalone(json){
  for(const entry of [...(json.buffers??[]),...(json.images??[])])if(entry.uri&&!entry.uri.startsWith('data:'))
    throw new Error('This glTF uses separate files. Export a self-contained GLB with embedded textures, then import it.');
  if(json.extensionsRequired?.some(x=>['KHR_draco_mesh_compression','EXT_meshopt_compression','KHR_texture_basisu'].includes(x)))
    throw new Error('Export this model as an uncompressed GLB with PNG or JPEG textures.');
}
export async function loadImported(descriptor){
  if(!descriptor)return null;
  let pending=cache.get(descriptor.id);
  if(!pending){
    pending=(async()=>{
      const raw=bytes(descriptor.data);let scene,animations=[];
      if(descriptor.format==='glb'||descriptor.format==='gltf'){
        if(descriptor.format==='glb'){
          const view=new DataView(raw.buffer);
          if(raw.length<20||view.getUint32(0,true)!==0x46546c67)throw new Error('This file is not a valid GLB.');
          standalone(JSON.parse(new TextDecoder().decode(raw.subarray(20,20+view.getUint32(12,true)))));
        }else standalone(JSON.parse(new TextDecoder().decode(raw)));
        const gltf=await new GLTFLoader().parseAsync(descriptor.format==='gltf'?new TextDecoder().decode(raw):raw.buffer,'');
        scene=gltf.scene;animations=gltf.animations;
      }else if(descriptor.format==='obj')scene=new OBJLoader().parse(new TextDecoder().decode(raw));
      else{
        const geometry=new STLLoader().parse(raw.buffer);geometry.computeVertexNormals();
        scene=new THREE.Group();scene.add(new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:'#a3acb2',metalness:.3,roughness:.52})));
      }
      let triangles=0;scene.traverse(o=>{if(o.isMesh)triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});
      if(!triangles)throw new Error('No visible mesh was found in this model.');
      if(triangles>2000000)throw new Error('Reduce this model below 2 million triangles before importing.');
      return {scene,animations,triangles};
    })();
    cache.set(descriptor.id,pending);
    while(cache.size>12)cache.delete(cache.keys().next().value);
    pending.catch(()=>cache.delete(descriptor.id));
  }
  const original=await pending,scene=clone(original.scene);
  scene.traverse(o=>{
    if(!o.isMesh)return;
    o.geometry=o.geometry.clone();o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();
    o.castShadow=true;o.receiveShadow=true;
  });
  return {...original,scene};
}
export async function importModel(file){
  if(!file||file.size>modelLimit)throw new Error('Choose a 3D model smaller than 24 MB.');
  const format=file.name.split('.').pop().toLowerCase();
  if(!['glb','gltf','obj','stl'].includes(format))throw new Error('Choose GLB, embedded glTF, OBJ, or STL.');
  const raw=new Uint8Array(await file.arrayBuffer());let str='';
  for(let i=0;i<raw.length;i+=16384)str+=String.fromCharCode(...raw.subarray(i,i+16384));
  const descriptor=normalizeModel({id:crypto.randomUUID(),name:file.name,format,data:'data:application/octet-stream;base64,'+btoa(str)});
  const loaded=await loadImported(descriptor);
  disposeImported(loaded.scene);
  return {...descriptor,clips:loaded.animations.map(clip=>clip.name)};
}
export function fitImported(scene,descriptor,target=1.76,center=true){
  const bounds=new THREE.Box3().setFromObject(scene),size=bounds.getSize(new THREE.Vector3());
  const divisor=center?size.y:Math.max(size.x,size.y,size.z);
  const factor=target/Math.max(.00001,divisor);
  scene.scale.multiplyScalar(factor);
  scene.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(scene),middle=box.getCenter(new THREE.Vector3());
  scene.position.sub(center?new THREE.Vector3(middle.x,box.min.y,middle.z):middle);
  const fitted=new THREE.Group();fitted.add(scene);
  const transform=new THREE.Group();transform.add(fitted);
  fitted.scale.setScalar(descriptor.scale);fitted.rotation.fromArray([...descriptor.rotation.map(v=>v*Math.PI/180),'XYZ']);
  fitted.position.fromArray(descriptor.position);
  return transform;
}
export function disposeImported(scene){
  scene?.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();}});
  scene?.removeFromParent();
}
