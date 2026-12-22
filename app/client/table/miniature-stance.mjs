import * as THREE from './vendor/three.module.js';
const smooth=THREE.MathUtils.smoothstep;
const point=new THREE.Vector3();
export const stanceYaw = stance=>stance==='attack'?-.20:stance==='guard'?.08:0;
export function stanceTransform(p,stance='ready'){
  const {x,y,z}=p;
  if(stance==='crouch'||stance==='kneel'){
    const bend=stance==='kneel'?.40:.29;
    const side=stance==='kneel'?(x>0?1:.58):1;
    const knee=Math.sin(Math.PI*Math.min(1,Math.max(0,y/.92)))*side;
    p.z+=knee*(stance==='kneel'?.25:.15);
    p.y-=bend*smooth(y,.05,.99);
    p.z+=.06*smooth(y,.87,1.01);
  }else if(stance==='walk'){
    const lower=1-smooth(y,.85,1.08),side=x<0?-1:1;
    p.z+=Math.sin(Math.min(1,y/.92)*Math.PI)*.15*lower*side;
    p.z+=(1-Math.min(1,y/.9))*.17*lower*side;
    p.y+=Math.max(0,-side)*.055*(1-smooth(y,.2,.75));
  }else if(stance==='guard'||stance==='attack'){
    p.x+=Math.sign(x)*.07*(1-smooth(y,.7,1.06));
    p.z+=(x<0?-.10:.10)*(1-smooth(y,.7,1.06));
    const turn=stanceYaw(stance);
    point.set(x,y,z);p.x=point.x*Math.cos(turn)+point.z*Math.sin(turn);p.z=point.z*Math.cos(turn)-point.x*Math.sin(turn);
  }
  return p;
}
