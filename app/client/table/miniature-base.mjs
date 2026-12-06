import * as THREE from "./vendor/three.module.js";
import {cylinder,material,mesh,profile} from "./miniature-geometry.mjs";

const heights=[[-.071,.388],[-.062,.395],[-.048,.391],[-.010,.366],[.004,.361],[.011,.355]];
export function makeBase(base,genre,texture){
  const group=new THREE.Group();
  const style=base==="Auto"?(genre==="Fantasy"?"Cobblestone":"Brushed steel"):base;
  const metal=style==="Brushed steel", moss=style==="Moss and stone";
  const materials=[];
  const mat=(...args)=>{const result=material(...args);materials.push(result);return result;};
  const rim=mat(metal?"#899398":"#1c2021",metal?.74:.21,metal?.32:.48);
  mesh(group,new THREE.LatheGeometry(heights.map(([y,r])=>new THREE.Vector2(r,y)),80),rim);
  const top=mat(metal?"#747d83":moss?"#627844":style==="Cobblestone"?"#777568":"#262b2e",metal?.57:.04,metal?.54:.89);
  if(style!=="Black display"){
    top.map=texture(metal?"armor":moss?"terrain-7":"terrain-4");
    top.roughnessMap=top.map;
  }
  cylinder(group,[0,-.004,0],[0,.010,0],.356,.354,top,80);
  if(metal){
    const tread=mat("#637279",.73,.42);
    for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
      const x=i*.076,z=j*.076;
      if(Math.hypot(x,z)>.323||Math.abs(x)>.09&&Math.abs(x)<.254&&Math.abs(z)<.13)continue;
      const plate=profile(group,[[-.022,0],[0,-.008],[.023,0],[0,.008]],.003,tread,[x,.013,z],.002);
      plate.rotation.set(-Math.PI/2,0,((i+j)%2?1:-1)*Math.PI/4);
    }
  }else if(moss||style==="Cobblestone"){
    const stone=mat(moss?"#777b69":"#746e65",0,.96);
    stone.map=texture("terrain-4");
    for(let j=0;j<25;j++){
      const a=j*2.399963,r=.286*Math.sqrt((j+2)/26);
      const x=Math.cos(a)*r,z=Math.sin(a)*r;
      if(Math.abs(x)>.10&&Math.abs(x)<.25&&Math.abs(z)<.14)continue;
      const rock=mesh(group,new THREE.DodecahedronGeometry(.025+(j%4)*.007,0),stone,[x,.013,z]);
      rock.scale.set(1.04,.27,.81);rock.rotation.y=j*1.25;
    }
  }
  return {group,materials};
}
