import {normalizeCharacter,validId} from "./characters.mjs";
import {array,mediaRef,record,normalizeTable} from "./model.mjs";

const format="dm-tool-game-data";
const importKinds=new Set(["game","character","map","layer","item","token","encounter","monster","weapon","sound"]);
const typedMedia=/^(image\/(png|jpeg|webp|gif)|audio\/(ogg|mpeg|mp3|wav|x-wav|aac|mp4|flac|webm)|video\/(mp4|webm)|application\/pdf)$/i;
const maxBytes=330*1024*1024;
export const gameEnvelope=(kind,name,value,assets=[])=>({format,version:1,kind,name,value,assets});
export function downloadFile(name,value) {
  const blob=value instanceof Blob?value:new Blob([JSON.stringify(value,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);
  const link=document.createElement("a");
  link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),20000);
}
export const filename=(name,kind)=>String(name??"dm-tool").replace(/[^a-zA-Z0-9-]+/g,"-").replace(/^-|-$/g,"").slice(0,70)+"."+kind+".json";
export async function readEnvelope(file,kind) {
  if(!file||file.size>maxBytes)throw new Error("Choose a game-data file under 330 MB.");
  let data;
  try{data=JSON.parse(await file.text());}catch{throw new Error("The file is not valid JSON.");}
  if(data?.format!==format||data.version!==1||!importKinds.has(data.kind)||kind&&data.kind!==kind||!data.value||typeof data.value!=="object")
    throw new Error(kind?"Choose a DM Tool "+kind+" export.":"Choose a DM Tool data export.");
  if(data.kind==="character")data.value=normalizeCharacter(data.value);
  return data;
}
export function encodeBytes(bytes) {
  if(typeof bytes.toBase64==="function")return bytes.toBase64();
  let str="";
  for(let i=0;i<bytes.length;i+=16384)str+=String.fromCharCode(...bytes.subarray(i,i+16384));
  return btoa(str);
}
function decodeBytes(value) {
  if(typeof Uint8Array.fromBase64==="function")return Uint8Array.fromBase64(value);
  return Uint8Array.from(atob(value),char=>char.charCodeAt(0));
}
export async function collectAssets(ids,read) {
  const assets=[];
  for(const id of new Set(ids)){
    if(!validId(id))continue;
    const blob=await read(id);
    if(!blob||!typedMedia.test(blob.type))continue;
    assets.push({id,mime:blob.type,data:encodeBytes(new Uint8Array(await blob.arrayBuffer()))});
  }
  return assets;
}
export function unpackAssets(assets) {
  return array(assets).map(asset=>{
    if(!validId(asset?.id)||!typedMedia.test(asset?.mime)||typeof asset.data!=="string")
      throw new Error("The export contains an unsupported file.");
    return {id:asset.id,blob:new Blob([decodeBytes(asset.data)],{type:asset.mime})};
  });
}
export function layerAssetIds(layers) {
  return array(layers).flatMap(layer=>array(layer?.items)).map(item=>mediaRef(item?.media)?.[2]).filter(Boolean);
}
export function boardAssetIds(board) {
  return [board?.asset,...array(board?.effects).map(effect=>effect.asset),...array(board?.monsterTokens).map(token=>token.asset),...layerAssetIds(board?.layers)].filter(Boolean);
}
export function checkGamePayload(value,validators) {
  const workshop=validators.workshop(JSON.stringify(value.workshop));
  const campaign=validators.campaign(JSON.stringify(value.campaign));
  const display=validators.display(JSON.stringify(value.display));
  const combat=validators.combat(JSON.stringify(value.combat));
  const table=normalizeTable(value.table);
  if(!workshop||!campaign||!display||!combat||!table)throw new Error("This saved game is incomplete or incompatible with this app.");
  return {workshop,campaign,display,combat,table,ui:record(value.ui)};
}
