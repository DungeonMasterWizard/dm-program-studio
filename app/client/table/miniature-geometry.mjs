import * as THREE from "./vendor/three.module.js";

const v=xyz=>new THREE.Vector3(...xyz);
export const material=(color,metalness=0,roughness=.64)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
export function mesh(group,geometry,mat,position=[0,0,0]){
  const part=new THREE.Mesh(geometry,mat);
  part.position.fromArray(position);part.castShadow=true;part.receiveShadow=true;group.add(part);
  return part;
}
export function ring(group,center,radius,tube,mat){
  return mesh(group,new THREE.TorusGeometry(radius,tube,12,48),mat,center);
}
export function profile(group,outline,depth,mat,position=[0,0,0],bevel=.004){
  const path=new THREE.Shape(outline.map(([x,y])=>new THREE.Vector2(x,y)));
  const geo=new THREE.ExtrudeGeometry(path,{depth,steps:1,bevelEnabled:bevel>0,
    bevelThickness:bevel,bevelSize:bevel,bevelSegments:5,curveSegments:24});
  geo.translate(0,0,-depth/2);
  return mesh(group,geo,mat,position);
}
export function cylinder(group,a,b,r1,r2,mat,sides=32){
  const from=v(a),to=v(b),dir=to.clone().sub(from);
  const part=mesh(group,new THREE.CylinderGeometry(r2,r1,dir.length(),sides),mat,from.clone().lerp(to,.5).toArray());
  part.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
  return part;
}
export function seam(group,points,width,mat,steps=24){
  const path=new THREE.CatmullRomCurve3(points.map(v));
  return mesh(group,new THREE.TubeGeometry(path,steps,width,7,false),mat);
}
export function surface(group,rows,mat,close=false){
  const columns=rows[0].length,verts=rows.flat().flat(),indices=[],uv=[];
  for(let j=0;j<rows.length;j++)for(let i=0;i<columns;i++){
    uv.push(i/(columns-1),j/(rows.length-1));
    if(j===rows.length-1||(!close&&i===columns-1))continue;
    const a=j*columns+i,b=j*columns+(i+1)%columns;
    indices.push(a,b,b+columns,a,b+columns,a+columns);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));
  g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();
  return mesh(group,g,mat);
}
export function ovalShell(group,levels,mat,{arc=Math.PI*2,turn=0,fold=0}={}){
  const rows=levels.map(([y,rx,rz,z=0],row)=>Array.from({length:53},(_,i)=>{
    const t=turn+(i/52-.5)*arc;
    const pleat=1+fold*Math.cos(t*12+row*.22);
    return [Math.sin(t)*rx*pleat,y,Math.cos(t)*rz*pleat+z];
  }));
  return surface(group,rows,mat);
}
export function armorPanel(group,outline,mat,depth=.022,center=[0,0,.11],curvature=.065){
  const part=profile(group,outline,depth,mat,center,.007);
  const pos=part.geometry.attributes.position;
  const wide=Math.max(.05,...outline.map(([x])=>Math.abs(x)));
  for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getZ(i)-curvature*(pos.getX(i)/wide)**2);
  pos.needsUpdate=true;part.geometry.computeVertexNormals();
  return part;
}
export function disposeGeometry(group){
  group.traverse(obj=>{if(obj.isMesh)obj.geometry.dispose();});
  group.removeFromParent();
}
