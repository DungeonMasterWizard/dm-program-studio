import {worldFor} from './character-worlds.mjs';
export const stanceOptions=[['ready','Ready'],['relaxed','Relaxed'],['aiming','Aim / cast'],['guard','Guard'],['attack','Attack'],['crouch','Crouch'],['kneel','Kneel'],['walk','Walking'],['victory','Victory']];
export const displayOptions=[['model','Top-down 3D miniature'],['portrait','Character portrait'],['icon','Name icon']];
import {humanoidFigures} from "./figures.mjs";
export const modelSlots=[['character','Character'],['weapon','Weapon'],['armor','Armor']];
export const modelLimit=48*1024*1024;
const num=(v,a,b,f)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):f;
const vec=(v,min,max,defaults)=>defaults.map((d,i)=>num(v?.[i],min,max,d));
export function normalizeModel(value){
  if(!value||!['glb','gltf','obj','stl'].includes(value.format)||typeof value.data!=='string'||value.data.length>modelLimit*4/3+128||!/^data:(?:model\/gltf-binary|application\/octet-stream);base64,[A-Za-z0-9+/=]+$/.test(value.data))return null;
  return {id:typeof value.id==='string'?value.id.slice(0,110):crypto.randomUUID(),name:String(value.name??'Imported model').slice(0,120),format:value.format,data:value.data,
    scale:num(value.scale,.02,10,1),position:vec(value.position,-3,3,[0,0,0]),rotation:vec(value.rotation,-180,180,[0,0,0]),
    hold:['long','sidearm','sword','two','staff','bow','shoulder'].includes(value.hold)?value.hold:'sword',
    clips:(Array.isArray(value.clips)?value.clips:[]).filter(v=>typeof v==='string').map(v=>v.slice(0,120)).slice(0,80),clip:String(value.clip??'').slice(0,120),hand:String(value.hand??'').slice(0,120)};
}
export const imageData=value=>typeof value==='string'&&value.length<8*1024*1024&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value)?value:'';
export function normalizeAppearance(value={}){
  return {world:worldFor(value.world).id,stance:stanceOptions.some(([id])=>id===value.stance)?value.stance:'ready',
    figure:humanoidFigures.some(([id])=>id===value.figure)?value.figure:"",
    tokenDisplay:displayOptions.some(([id])=>id===value.tokenDisplay)?value.tokenDisplay:'model',
    portrait:imageData(value.portrait),miniature:imageData(value.miniature),
    models:Object.fromEntries(modelSlots.map(([slot])=>[slot,normalizeModel(value.models?.[slot])]))};
}
