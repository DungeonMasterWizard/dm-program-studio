import {newId} from "./model.mjs";

export function makeHistory(react) {
  return function useHistory(values,ready,restore) {
    const state=react.useRef({previous:null,undo:[],redo:[],applying:false});
    const [,refresh]=react.useReducer(value=>value+1,0);
    const now=state.current;
    react.useLayoutEffect(()=>{
      if(!ready){now.previous=null;return;}
      if(now.applying){now.applying=false;now.previous=values;refresh();return;}
      if(now.previous&&values.some((value,index)=>value!==now.previous[index])){
        now.undo.push(now.previous);
        if(now.undo.length>80)now.undo.shift();
        now.redo=[];
      }
      const changed=now.previous&&values.some((value,index)=>value!==now.previous[index]);
      now.previous=values;
      if(changed)refresh();
    },[ready,...values]);
    function step(direction){
      const from=now[direction],other=now[direction==="undo"?"redo":"undo"];
      if(!ready||!from.length||now.applying)return false;
      const target=from.pop();
      other.push(now.previous);
      now.applying=true;
      restore(target);
      return true;
    }
    return {undo:()=>step("undo"),redo:()=>step("redo"),canUndo:now.undo.length>0,canRedo:now.redo.length>0};
  };
}

let fallbackClipboard="";
export async function writeClipboard(value) {
  fallbackClipboard=value;
  if(window.dmTableDesktop?.copy)return window.dmTableDesktop.copy(value);
  try{await navigator.clipboard.writeText(value);}catch{}
}
export async function readClipboard() {
  if(window.dmTableDesktop?.paste)return window.dmTableDesktop.paste();
  try{return await navigator.clipboard.readText();}catch{return fallbackClipboard;}
}

export function editable(target) {
  if(!(target instanceof Element))return null;
  return target.closest('textarea:not([readonly]), input:not([readonly]):is([type="text"],[type="search"],[type="email"],[type="url"],[type="tel"],[type="number"],[type="password"],:not([type])), [contenteditable="true"]');
}
export async function editText(target,action) {
  if(!target?.isConnected)return false;
  target.focus();
  if(action==="undo"||action==="redo")return document.execCommand(action);
  if(action==="paste"){
    const value=await readClipboard();
    if(!value)return false;
    if(document.execCommand("insertText",false,value))return true;
    if(typeof target.setRangeText==="function"&&target.selectionStart!==null){
      target.setRangeText(value,target.selectionStart,target.selectionEnd,"end");
      target.dispatchEvent(new InputEvent("input",{bubbles:true,data:value,inputType:"insertFromPaste"}));
      return true;
    }
    return false;
  }
  const selected=typeof target.selectionStart==="number"?target.value.slice(target.selectionStart,target.selectionEnd):window.getSelection()?.toString();
  if(!selected)return false;
  await writeClipboard(selected);
  if(action==="cut")document.execCommand("delete");
  return true;
}

const marker="dm-tool-clipboard/v1";
export async function copyElement(value) {await writeClipboard(JSON.stringify({format:marker,...value}));}
export async function pasteElement() {
  try{const data=JSON.parse(await readClipboard());return data.format===marker?data:null;}catch{return null;}
}

export function cloneForPaste(value,kind) {
  const result=structuredClone(value);
  const replacements=new Map();
  function fresh(item){
    if(!item?.id)return;
    const old=item.id;
    item.id=newId();replacements.set(old,item.id);
  }
  if(kind==="map"){
    fresh(result);
    for(const layer of result.layers??[]){fresh(layer);for(const item of [...layer.items,...layer.strokes])fresh(item);}
    for(const row of result.effects??[])fresh(row);
    for(const row of result.monsterTokens??[])fresh(row);
    for(const row of result.encounters??[])fresh(row);
    result.routes=[];
  }else if(kind==="layer"){
    fresh(result);
    for(const item of [...result.items,...result.strokes])fresh(item);
  }else fresh(result);
  function remap(item) {
    if(item.binding?.ref&&replacements.has(item.binding.ref))item.binding.ref=replacements.get(item.binding.ref);
    for(const binding of item.bindings??[]){
      fresh(binding);
      if(replacements.has(binding.ref))binding.ref=replacements.get(binding.ref);
    }
    if(item.activate)item.activate=item.activate.map(id=>replacements.get(id)??id);
  }
  remap(result);
  for(const layer of kind==="map"?result.layers??[]:kind==="layer"?[result]:[]){
    for(const item of layer.items)remap(item);
  }
  for(const token of result.monsterTokens??[])remap(token);
  if(result.name)result.name+=" copy";
  else if(result.title)result.title+=" copy";
  else if(result.label)result.label+=" copy";
  return result;
}
