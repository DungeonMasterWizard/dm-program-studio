const ranged=/\b(?:pistol|carbine|blaster|rifle|gun|beam|shotgun|projector|revolver|launcher|p90|m4)\b/i;
const energyBlade=/light[ -]?s(?:aber|abre)|(?:ion|plasma|psionic|laser|energy) blade/i;
const teeth=/\bbite\b|jaws?|\bfangs?\b|maul|devour|gore/i;
const slash=/claw|talon|rake|rend|tentacle|sting/i;
const bow=/bow|arrow/i;
const projectile=/spit|spines|breath|bolt|ray|missile|projectile/i;
const xy=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);

export function attackKind(profile, slot) {
  const name=String(profile?.name??"");
  if(bow.test(name))return "bow";
  if(energyBlade.test(name))return "saber";
  if(ranged.test(name))return "shot";
  if(teeth.test(name))return "bite";
  if(slash.test(name))return "claw";
  if(projectile.test(name)||profile?.ranged)return "shot";
  return slot==="natural"&&(/slam|punch|fist/i.test(name)||!name)?"claw":"sword";
}
export const timings={
  shot:{duration:1000,impact:.34,release:.25},
  bow:{duration:1470,impact:.73,release:.36},
  sword:{duration:1160,impact:.46,release:.38},
  saber:{duration:1260,impact:.43,release:.32},
  claw:{duration:1200,impact:.48,release:.38},
  bite:{duration:1280,impact:.48,release:.35},
};
export const drift=(v,min,max)=>Math.min(max,Math.max(min,v));
export const ease=v=>{v=drift(v,0,1);return v*v*(3-2*v);};
export function phaseAt(event, now=Date.now()) {
  return (now-event.startsAt)/(timings[event.kind]?.duration??1150);
}
export function activeAttacks(log, boardId, now=Date.now()) {
  if(!boardId)return [];
  return (log??[]).slice(0,12).map(row=>row.animation).filter(event=>event?.boardId===boardId&&
    typeof event.id==="string"&&Object.hasOwn(timings,event.kind)&&xy(event.from)&&xy(event.to)&&
    Number.isFinite(event.startsAt)&&event.startsAt-now<500&&phaseAt(event,now)<1.08).slice(0,5);
}
export function aimAngle(event, width,height){
  return Math.atan2((event.to.x-event.from.x)*width,-(event.to.y-event.from.y)*height);
}

export function motionWeights(kind,p) {
  if(p<=0||p>=1)return [0,0,0];
  const impact=kind==="bow"?.45:timings[kind]?.impact??.46;
  const points=[0,kind==="shot"?.23:kind==="bow"?.34:.21,impact,kind==="shot"?.53:.68,1];
  const frames=[[0,0,0],[1,0,0],[0,1,0],[0,0,1],[0,0,0]];
  const idx=points.findIndex((t,i)=>i>0&&p<=t);
  const mix=ease((p-points[idx-1])/(points[idx]-points[idx-1]));
  return frames[idx-1].map((amount,i)=>amount+(frames[idx][i]-amount)*mix);
}

// Offsets describe anticipation, contact, and follow-through in the character's local frame.
export const aimMotion = {
  ranged:[
    {position:[-.014,.068,.09],rotation:[-.035,-.58,-.05]},
    {position:[-.014,.107,.10],rotation:[.028,-.88,-.04]},
    {position:[-.014,.105,.012],rotation:[-.030,-.71,.19]},
  ],
  bow:[
    {position:[.004,.14,.09],rotation:[-.10,-.45,-.21],draw:.18},
    {position:[.015,.16,.17],rotation:[-.05,-.78,-.31],draw:.05},
    {position:[.021,.11,.035],rotation:[.05,-.34,.02],draw:0},
  ],
  blade:[
    {position:[-.09,.22,.025],rotation:[.27,.47,-.86]},
    {position:[.02,.22,.20],rotation:[-.55,-.86,-.48]},
    {position:[.08,.085,.12],rotation:[-.65,-1.3,.41]},
  ],
  unarmed:[
    {position:[-.30,1.36,-.02],support:[.26,1.37,.27]},
    {position:[-.10,1.31,.41],support:[.22,1.40,.18]},
    {position:[.08,1.23,.23],support:[.29,1.30,.13]},
  ],
};
export function motionPoses(hold) {
  return !hold?aimMotion.unarmed:hold==="bow"?aimMotion.bow:
    ["long","sidearm","shoulder","crossbow"].includes(hold)?aimMotion.ranged:aimMotion.blade;
}
