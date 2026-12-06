import * as THREE from "./vendor/three.module.js";
import {cylinder,seam,mesh} from "./miniature-geometry.mjs";
import {ease} from "./attack-motion.mjs";

const textureLoader=new THREE.TextureLoader();
let armorNormal;
const lacquer=(color,metalness,roughness)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
const glow=color=>new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:1.8,roughness:.26});
function sphere(root,mat,at,scale,w=48,h=30){
  const part=mesh(root,new THREE.SphereGeometry(1,w,h),mat,at);
  part.scale.fromArray(scale);
  return part;
}
function bolt(group,x,y,z,mat){
  cylinder(group,[x,y,z],[x,y+.024,z],.019,.016,mat,12);
}
function carapace(group,at,scale,color) {
  const part=sphere(group,color,at,scale,64,44);
  const field=part.geometry.attributes.position;
  for(let i=0;i<field.count;i++){
    const x=field.getX(i),y=field.getY(i),z=field.getZ(i);
    const d=1+.027*Math.sin(z*29+x*4)*Math.cos(x*34+y*7)+.012*Math.sin(x*89+z*13);
    field.setXYZ(i,x*d,y*d,z*d);
  }
  part.geometry.computeVertexNormals();return part;
}
function spider() {
  const body=new THREE.Group(),root=new THREE.Group();root.add(body);
  const shell=lacquer("#392b27",.13,.47),pattern=lacquer("#815145",.10,.51);
  const second=lacquer("#49332b",.14,.61),joint=lacquer("#2b201e",.08,.62),tip=lacquer("#87624d",.1,.38);
  const eye=new THREE.MeshPhysicalMaterial({color:"#171d26",roughness:.105,clearcoat:1,clearcoatRoughness:.09});
  carapace(body,[0,.156,-.20],[.225,.204,.291],shell);
  carapace(body,[0,.132,.121],[.149,.126,.154],second);
  for(let i=0;i<9;i++){
    const z=-.406+i*.049,length=.075+Math.sin(i*Math.PI/10)*.099;
    seam(body,[[-length,.226,z-.012],[-length*.55,.300,z],[0,.326,z+.011],[length*.55,.300,z],[length,.226,z-.012]],.007,pattern,22);
  }
  const fangs=[];
  for(const side of [-1,1]){
    for(const [x,y,z,r] of [[.031,.218,.209,.021],[.065,.209,.198,.016],[.097,.191,.193,.012],[.111,.172,.186,.009]])
      sphere(body,eye,[side*x,y,z],[r,r*.90,r*1.2],24,18);
    const fang=new THREE.Group();fang.position.set(side*.064,.134,.222);body.add(fang);fangs.push(fang);
    sphere(fang,joint,[0,0,.018],[.044,.052,.074],28,20);
    seam(fang,[[0,-.006,.053],[side*.013,-.020,.094],[side*.012,-.060,.117],[-side*.018,-.088,.107]],.012,tip,30);
  }
  const legs=[];
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const start=new THREE.Group();start.position.set(side*.112,.123,.19-i*.089);body.add(start);
    const f=[side*(.24+.034*Math.sin(i)),.110,.125-i*.082];
    const lower=new THREE.Group();lower.position.fromArray(f);start.add(lower);
    const b=[side*(.193+.028*Math.sin(i)),-.114,.082-i*.063],p=[side*.069,-.091,.039-i*.019];
    sphere(start,joint,[0,0,0],[.049,.047,.057],28,20);
    cylinder(start,[0,0,0],f,.034,.028,shell,24);sphere(start,joint,f,[.036,.034,.037],24,16);
    cylinder(lower,[0,0,0],b,.029,.021,second,24);sphere(lower,joint,b,[.026,.027,.030],22,16);
    cylinder(lower,b,b.map((v,k)=>v+p[k]),.020,.007,tip,24);
    for(let j=0;j<9;j++){
      const t=(j+1)/11,xx=f[0]*t,yy=f[1]*t,zz=f[2]*t;
      cylinder(start,[xx,yy+.024,zz],[xx+side*.007,yy+.055+.008*Math.sin(i+j),zz+.018],.0013,.0006,pattern,5);
    }
    legs.push({start,lower,side,i});
  }
  root.userData.playMotion=(event,p,t)=>{
    const raise=event?.kind==="bite"?ease((p-.09)/.27)*(1-ease((p-.43)/.23)):0;
    const strike=event?ease((p-.27)/.19)*(1-ease((p-.53)/.35)):0;
    body.rotation.x=-.31*raise+.23*strike;body.position.z=.12*strike;
    body.position.y=Math.sin(t*2)*.007+.047*raise;
    fangs[0].rotation.y=-.48*raise+.41*strike;fangs[1].rotation.y=.48*raise-.41*strike;
    for(const {start,lower,side,i} of legs){
      start.rotation.y=side*(strike*.22-.27*raise+i*.025*Math.sin(t*2));
      start.rotation.z=side*(raise*(i<2?.28:.09)-.10*strike);
      lower.rotation.x=.30*raise*Math.cos(i*.43);
    }
  };
  return root;
}
function sentry() {
  const root=new THREE.Group(),body=new THREE.Group();root.add(body);
  const frame=lacquer("#384651",.72,.42), trim=lacquer("#809397",.83,.30), dark=lacquer("#151e23",.25,.65);
  const amber=glow("#ef9d3a"), cyan=glow("#4cdfe5");
  if(!armorNormal){
    armorNormal=textureLoader.load(new URL("./art/materials/alloy-normal.webp",import.meta.url).href);
    armorNormal.colorSpace=THREE.NoColorSpace;armorNormal.wrapS=armorNormal.wrapT=THREE.RepeatWrapping;armorNormal.repeat.set(1.55,1.55);
  }
  frame.normalMap=armorNormal;frame.normalScale.set(.39,.39);
  sphere(body,dark,[0,.13,.014],[.34,.153,.28]);
  const shell=sphere(body,frame,[0,.197,-.032],[.318,.124,.251],64,40);
  shell.rotation.x=-.08;
  for(const side of [-1,1]){
    cylinder(body,[side*.304,.127,-.132],[side*.555,.127,-.158],.068,.058,trim,28);
    cylinder(body,[side*.316,.126,.105],[side*.52,.122,.128],.061,.043,frame,28);
    cylinder(body,[side*.573,.089,-.077],[side*.573,.22,-.077],.117,.132,frame,44);
    cylinder(body,[side*.573,.079,-.077],[side*.573,.095,-.077],.086,.092,cyan,44);
    cylinder(body,[side*.573,.221,-.077],[side*.573,.25,-.077],.104,.080,trim,44);
    bolt(body,side*.573,.25,-.077,dark);
    for(let j=0;j<5;j++)cylinder(body,[side*.176,.253,-.10+j*.022],[side*.252,.253,-.10+j*.022],.0055,.0055,dark,16);
    bolt(body,side*.241,.26,.138,trim);bolt(body,side*.203,.269,-.125,trim);
    seam(body,[[side*.239,.206,-.188],[side*.286,.189,-.035],[side*.245,.205,.16]],.011,trim,26);
  }
  const optics=new THREE.Group();optics.position.set(0,.142,.244);body.add(optics);
  sphere(optics,dark,[0,0,0],[.117,.071,.086],40,26);
  cylinder(optics,[0,0,.057],[0,0,.099],.065,.051,trim,42);
  sphere(optics,amber,[0,0,.100],[.041,.041,.014],40,20);
  for(const side of [-1,1]){
    cylinder(optics,[side*.07,-.017,.024],[side*.075,-.020,.17],.016,.019,frame,24);
    cylinder(optics,[side*.075,-.020,.168],[side*.075,-.020,.178],.009,.009,cyan,22);
  }
  root.userData.playMotion=(event,p,t)=>{
    const kick=event?ease((p-.23)/.11)*(1-ease((p-.35)/.37)):0;
    body.position.y=.013*Math.sin(t*2.3);body.rotation.x=.05*Math.sin(t*1.8)+.22*kick;
    optics.position.z=.244-kick*.064;optics.rotation.y=event?0:.25*Math.sin(t*.75);
    amber.emissiveIntensity=1.35+2.1*kick;
  };
  return root;
}
export const originalCreatures = {spider,sentry};
