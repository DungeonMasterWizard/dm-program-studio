import * as THREE from './vendor/three.module.js';
import {GLTFExporter} from './vendor/GLTFExporter.js';

// Bake only the visible pose. In particular, do not export concealed outfits,
// alternate heads, editor lights, model-import metadata, or the display stand.
export async function characterGLB(avatar) {
  const scene = new THREE.Scene();
  const point = new THREE.Vector3();
  // Share opaque texture encodings across repeated materials. Retain PNG
  // transparency for hair cards, eyebrows, cutouts and imported models.
  const surfaces=new Map(),opaque=new Map(),packed=new Map();
  function packedRoughness(texture){
    if(packed.has(texture))return packed.get(texture);
    const canvas=document.createElement('canvas');
    canvas.width=Math.min(texture.image.width,1024);
    canvas.height=Math.min(texture.image.height,1024);
    const ctx=canvas.getContext('2d');
    ctx.drawImage(texture.image,0,0,canvas.width,canvas.height);
    const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
    // glTF stores roughness in green and the metalness multiplier in blue.
    for(let i=0;i<pixels.data.length;i+=4){
      pixels.data[i]=255;
      pixels.data[i+2]=255;
    }
    ctx.putImageData(pixels,0,0);
    const output=new THREE.CanvasTexture(canvas);
    output.flipY=texture.flipY;
    output.wrapS=texture.wrapS;
    output.wrapT=texture.wrapT;
    output.repeat.copy(texture.repeat);
    output.offset.copy(texture.offset);
    output.userData.mimeType='image/jpeg';
    packed.set(texture,output);
    return output;
  }
  function prepareMaterial(source){
    if(surfaces.has(source))return surfaces.get(source);
    const surface=source.clone();
    surface.userData={};
    for(const slot of ['normalMap','map','emissiveMap']){
      const original=source[slot];
      if(!original||slot==='map'&&(source.transparent||source.alphaTest>0||/Hair|Brows/.test(source.name)))continue;
      if(!opaque.has(original)){
        const texture=original.clone();
        texture.userData={mimeType:'image/jpeg'};
        opaque.set(original,texture);
      }
      surface[slot]=opaque.get(original);
    }
    if(source.bumpMap&&source.bumpMap===source.map)surface.bumpMap=surface.map;
    if(source.roughnessMap&&!source.metalnessMap){
      surface.metalnessMap=surface.roughnessMap=packedRoughness(source.roughnessMap);
    }
    surfaces.set(source,surface);
    return surface;
  }
  avatar.updateMatrixWorld(true);
  avatar.traverseVisible(object=>{
    if (!object.isMesh) return;
    const geometry = object.geometry.clone();
    if (object.isSkinnedMesh || object.morphTargetInfluences?.length) {
      const position = geometry.attributes.position;
      for (let i=0; i<position.count; i++) {
        object.getVertexPosition(i,point);
        position.setXYZ(i,point.x,point.y,point.z);
      }
      geometry.morphAttributes = {};
      geometry.deleteAttribute('skinIndex');
      geometry.deleteAttribute('skinWeight');
      geometry.computeVertexNormals();
    }
    geometry.userData = {};
    geometry.applyMatrix4(object.matrixWorld);
    const material=Array.isArray(object.material)?object.material.map(prepareMaterial):prepareMaterial(object.material);
    const mesh = new THREE.Mesh(geometry,material);
    mesh.name = object.name || object.parent?.name || 'Equipment';
    scene.add(mesh);
  });
  if (!scene.children.length) throw new Error('The character has no visible surfaces to render.');
  try {
    return await new GLTFExporter().parseAsync(scene,{binary:true,maxTextureSize:2048});
  } finally {
    for (const mesh of scene.children) mesh.geometry.dispose();
    for (const surface of surfaces.values()) surface.dispose();
    for (const texture of opaque.values()) texture.dispose();
    for (const texture of packed.values()) texture.dispose();
  }
}
