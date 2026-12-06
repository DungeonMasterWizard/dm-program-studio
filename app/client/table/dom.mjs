export function element(tag,properties={},...contents) {
  const node=document.createElement(tag);
  for(const [key,value] of Object.entries(properties)){
    if(value===undefined||value===null)continue;
    if(key.startsWith("on")&&typeof value==="function")node.addEventListener(key.slice(2).toLowerCase(),value);
    else if(key==="style"&&typeof value==="object")Object.assign(node.style,value);
    else if(key==="value")continue;
    else if(key==="className")node.className=value;
    else if(key in node&&!key.startsWith("aria")&&key!=="role"&&key!=="list")node[key]=value;
    else node.setAttribute(key,String(value));
  }
  for(const child of contents.flat(Infinity))if(child!==null&&child!==undefined&&child!==false)node.append(child);
  if(Object.hasOwn(properties,"value"))node.value=properties.value;
  return node;
}
export const button=(label,handler,props={})=>element("button",{type:"button",onClick:handler,...props},label);
export const option=(value,label)=>element("option",{value},label);
export const options=(items,value,onChange,props={})=>element("select",{value,onChange:event=>onChange(event.target.value),...props},
  items.map(([id,label])=>option(id,label)));
export const field=(label,control)=>element("label",{className:"dm-field"},element("span",{},label),control);
export const input=(value,onChange,props={})=>element("input",{value,onChange:event=>onChange(event.target.value),...props});
export const number=(value,onChange,min=0,max=100,step=1)=>input(value,raw=>{if(raw!=="")onChange(Math.max(min,Math.min(max,Number(raw))));},{type:"number",min,max,step});
export const check=(label,checked,onChange)=>element("label",{className:"dm-check"},element("input",{type:"checkbox",checked,onChange:event=>onChange(event.target.checked)}),label);
export const textarea=(value,onChange,rows=3)=>element("textarea",{value,rows,onChange:event=>onChange(event.target.value)});
export const selectEntries=items=>items.map(item=>[item.id,item.name]);
export const row=(...contents)=>element("div",{className:"dm-controls"},contents);
export const formSection=(title,...contents)=>element("section",{className:"dm-section"},element("h3",{},title),contents);
export function showDialog(title,body,{wide=false,onClose}={}) {
  const dialog=element("dialog",{className:"dm-dialog"+(wide?" dm-dialog-wide":""),"aria-label":title});
  const close=()=>dialog.close();
  dialog.append(element("header",{className:"dm-dialog-head"},element("h2",{},title),button("Close",close,{"aria-label":"Close "+title})),body);
  dialog.addEventListener("close",()=>{onClose?.();dialog.remove();},{once:true});
  document.body.append(dialog);
  dialog.showModal();
  return {dialog,close};
}
