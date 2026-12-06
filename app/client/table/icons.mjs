import {element} from "./dom.mjs";

const shapes={
  map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  grid:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18m6-18v18M3 9h18M3 15h18"/>',
  sword:'<path d="m14 13 6-9-9 6-6 7 2 2 7-6ZM4 16l4 4m-4 0 2-2"/>',
  person:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  party:'<circle cx="9" cy="7" r="3"/><path d="M2 21v-2a7 7 0 0 1 14 0v2m1-17a3 3 0 0 1 0 6m1 4a6 6 0 0 1 4 5v2"/>',
  monster:'<path d="m4 13-2-9 6 4h8l6-4-2 9a8 8 0 0 1-16 0Z"/><path d="M8.5 13h.01m7 0h.01M10 17l2 1 2-1"/>',
  spark:'<path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2Z"/>',
  rain:'<path d="M5.5 14a4.5 4.5 0 1 1 .68-8.95 6 6 0 0 1 11.41 2.04A3.5 3.5 0 1 1 19 14h-2m-9 1-2 4m7-4-2 4m7-4-2 4"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  brush:'<path d="M10 14 18 4a2 2 0 0 1 3 3L11 15m0 0a4 4 0 0 1-4 5H3l2-3a3 3 0 0 1 5-3z"/>',
  cursor:'<path d="m4 3 15 9-7 1-3 7z"/>',
  erase:'<path d="m7 19-4-4 9-10a2 2 0 0 1 3 0l4 4a2 2 0 0 1 0 3l-7 7H7Zm0-9 8 8m-5 1h11"/>',
  move:'<path d="M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3"/>',
  eye:'<path d="M2 12a11 11 0 0 1 20 0 11 11 0 0 1-20 0Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff:'<path d="m3 3 18 18M10.6 5.1A11 11 0 0 1 22 12a11 11 0 0 1-4.6 4.8M6.2 6.2A11 11 0 0 0 2 12a11 11 0 0 0 14 6.1"/>',
  add:'<path d="M12 5v14M5 12h14"/>',up:'<path d="m6 14 6-6 6 6"/>',down:'<path d="m6 10 6 6 6-6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v6m4-6v6"/>',
  undo:'<path d="M8 5 3 10l5 5m-5-5h11a6 6 0 0 1 6 6v2"/>',
  redo:'<path d="m16 5 5 5-5 5m5-5H10a6 6 0 0 0-6 6v2"/>',
  save:'<path d="M4 4h13l3 3v13H4zM8 4v6h8V4m-8 16v-6h8v6"/>',
  folder:'<path d="M3 6h7l2 2h9v11H3z"/>',
  upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  export:'<path d="M12 3v13m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  book:'<path d="M12 6v15M3 4h5a4 4 0 0 1 4 2 4 4 0 0 1 4-2h5v15h-5a4 4 0 0 0-4 2 4 4 0 0 0-4-2H3z"/>',
  dice:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h.01M16 8h.01M8 16h.01m8 0h.01M12 12h.01"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m3 18 6-6 3 3 3-4 6 7"/>',
  cube:'<path d="m12 3 9 5v8l-9 5-9-5V8l9-5Zm0 9 9-4m-9 4L3 8m9 4v9"/>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3zm13 0a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
  display:'<path d="M3 4h18v13H3zM8 21h8m-4-4v4"/>',
  settings:'<path d="M5 3v18m7-18v18m7-18v18M3 8h4m3 7h4m3-7h4"/>',
  trigger:'<path d="m13 2-9 12h7l-1 8 10-12h-8z"/>',
  file:'<path d="M5 3h10l4 4v14H5zM14 3v5h5"/>',
};
export function iconMarkup(name){
  return shapes[name]?'<svg class="dm-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+shapes[name]+"</svg>":"";
}
export function iconNode(name,label=""){
  const span=element("span",{className:"dm-icon-label"});
  span.innerHTML=iconMarkup(name);
  if(label)span.append(document.createTextNode(label));
  return span;
}
export function iconButton(name,label,handler,{compact=false,...props}={}){
  return element("button",{type:"button",title:label,"aria-label":label,onClick:handler,...props},iconNode(name,compact?"":label));
}
export const layerIcons={terrain:"brush",wall:"map",objects:"cube",lights:"sun",fog:"eyeOff",media:"image",triggers:"trigger",animation:"spark",grid:"grid",weather:"rain"};
