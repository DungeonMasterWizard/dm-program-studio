import {button,element,row,showDialog} from "./dom.mjs";
import {iconNode} from "./icons.mjs";

const key="dm-studio/create-preference/v1";
export function aiPreference(){
  try{
    const value=localStorage.getItem(key);
    return value==="ai"?true:value==="manual"?false:null;
  }catch{return null;}
}

const pages=[
  ["map","Build the scene","Start from a battlemap or paint on a grid. Open Layers to arrange terrain, props, lighting, weather, and looping media."],
  ["party","Run the table","Assign characters and monsters, run encounters, and open Player Display on a second screen. Use layer visibility to control what the players see."],
  ["settings","Choose how you create","Use manual editors, brushes, and presets, or enable optional assistance. Studio’s local model mode uses Ollama when you configure it."],
];

export function openWelcome(onChoice,{studio=false}={}){
  let step=0;
  const body=element("div",{className:"dm-welcome"});
  const {close}=showDialog(studio?"Welcome to DM Program Studio":"Welcome to the DM console",body);
  function choose(ai){
    try{localStorage.setItem(key,ai?"ai":"manual");}catch{}
    onChoice(ai);
    close();
  }
  function render(){
    const [icon,title,description]=pages[step];
    body.replaceChildren(
      element("progress",{max:pages.length,value:step+1,"aria-label":"Welcome tour progress"}),
      element("h3",{},iconNode(icon,title)),
      element("p",{},description),
      step===pages.length-1?row(button("Back",()=>{step--;render();}),
        button("Continue without AI",()=>choose(false)),button(studio?"Enable optional AI":"Enable prompt assistance",()=>choose(true),{className:"dm-primary"})):
        row(step?button("Back",()=>{step--;render();}):null,button("Next",()=>{step++;render();},{className:"dm-primary"})),
    );
  }
  render();
}
