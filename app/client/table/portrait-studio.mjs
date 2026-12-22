import {button,check,element,field,input,options,row,showDialog} from './dom.mjs';
import {worldOptions,worldFor} from './character-worlds.mjs';

export async function portraitFromFile(file){
  if(!file||file.size>12*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type))
    throw new Error('Choose a PNG, JPEG, or WebP portrait under 12 MB.');
  return createImageBitmap(file);
}

export function openPortraitStudio({person,viewer,onSave,full=false}){
  const desktop=window.dmTableDesktop;
  const canvas=element('canvas',{width:768,height:768,className:'dm-portrait-canvas','aria-label':'Character portrait preview'});
  const status=element('p',{className:'dm-muted',role:'status'});
  const outcome=element('p',{className:'dm-render-destination',role:'status'});
  const form=element('div',{className:'dm-form'});
  const preview=element('div',{className:'dm-portrait-layout'},element('div',{},canvas,status,outcome),form);
  let background='#182831',framing=full?'full':'bust',world=worldFor(person.world).id;
  let zoom=1,angle=.15,nameplate=false,uploaded=null,offsetX=0,offsetY=0;
  let closed=false,saved=false,sequence=0,saveButton,cyclesImage=null,quality='final',busy=false,job=0;
  const opened=showDialog('Character portrait studio',preview,{wide:true,onClose(){
    closed=true;
    if(busy)cancel();
    uploaded?.close();
    if(!saved && world!==person.world)void viewer?.set(person);
  }});
  const slider=(label,value,min,max,step,fn)=>field(label,input(value,()=>{},{type:'range',min,max,step,
    onInput:e=>{fn(e.target.valueAsNumber);refresh();}}));

  function refresh(){
    cyclesImage=null;
    void render();
  }
  async function render(){
    const tag=++sequence,ctx=canvas.getContext('2d');
    saveButton.disabled=true;
    try{
      ctx.fillStyle=background;
      ctx.fillRect(0,0,768,768);
      if(uploaded){
        const size=Math.max(768/uploaded.width,768/uploaded.height)*zoom;
        const w=uploaded.width*size,h=uploaded.height*size;
        ctx.drawImage(uploaded,(768-w)/2+offsetX*384,(768-h)/2+offsetY*384,w,h);
      }else if(cyclesImage){
        ctx.drawImage(cyclesImage,0,0,768,768);
      }else{
        if(!viewer)throw new Error('Upload a portrait, or use a display with 3D support.');
        await viewer.ready();
        if(closed||tag!==sequence)return;
        const image=new Image();
        image.src=viewer.capture({view:'portrait',background,framing,zoom,angle});
        await image.decode();
        if(closed||tag!==sequence)return;
        ctx.drawImage(image,0,0,768,768);
      }
      if(nameplate){
        const gradient=ctx.createLinearGradient(0,600,0,768);
        gradient.addColorStop(0,'#09141b00');
        gradient.addColorStop(1,'#09141bf5');
        ctx.fillStyle=gradient;
        ctx.fillRect(0,600,768,168);
        ctx.textAlign='center';
        ctx.fillStyle='#f5f8f9';
        ctx.font='bold 36px Open Sans, sans-serif';
        ctx.fillText(person.name,384,712,712);
        ctx.fillStyle='#a9d9d8';
        ctx.font='22px Open Sans, sans-serif';
        ctx.fillText(person.species+' · '+person.className,384,748,712);
      }
      saveButton.disabled=busy;
      if(!busy)status.textContent=uploaded?'Adjust the crop, then save this portrait.':
        cyclesImage?'Cycles render · Ready to save to the roster.':'Live preview · Drag the camera angle to rotate.';
    }catch(error){status.textContent=error.message;}
  }

  function cancel(){
    job++;
    busy=false;
    void desktop?.cancelCharacterRender?.();
    if(!closed){controls();void render();outcome.textContent='Render cancelled.';}
  }
  async function runCycles(){
    if(busy||!viewer)return;
    const ticket=++job;
    busy=true;
    sequence++;
    controls();
    outcome.textContent='';
    status.textContent='Preparing the posed character and textures…';
    try{
      const {model,height}=await viewer.model();
      if(closed||ticket!==job)return;
      status.textContent='Choose an output folder. Blender will render in the background.';
      const result=await desktop.renderCharacter({model,options:{world,framing,zoom,angle,height,color:background,quality}});
      if(closed||ticket!==job)return;
      if(!result){outcome.textContent='Render cancelled.';return;}
      if(result.error)throw new Error(result.error);
      const image=new Image();
      image.src=result.image;
      await image.decode();
      if(closed||ticket!==job)return;
      cyclesImage=image;
      outcome.textContent='Saved the Blender scene, GLB and PNG in '+result.path;
    }catch(error){
      if(!closed&&ticket===job)outcome.textContent=error.message;
    }finally{
      if(!closed&&ticket===job){busy=false;controls();void render();}
    }
  }
  const upload=element('input',{type:'file',accept:'image/png,image/jpeg,image/webp','aria-label':'Upload character portrait',onChange:async event=>{
    try{
      const image=await portraitFromFile(event.target.files[0]);
      if(closed){image.close();return;}
      uploaded?.close();
      uploaded=image;
      zoom=1;
      offsetX=offsetY=0;
      controls();
      refresh();
    }catch(error){status.textContent=error.message;}
  }});
  function controls(){
    if(busy){
      form.replaceChildren(element('h3',{},person.name),element('progress',{'aria-label':'Rendering character'}),
        element('p',{},'Blender Cycles · '+(quality==='final'?'1536 × 1536':'640 × 640')),
        button('Cancel render',cancel));
      return;
    }
    saveButton=button('Save portrait',()=>{
      saved=true;
      onSave(canvas.toDataURL('image/png'),world);
      opened.close();
    },{className:'dm-primary',disabled:true});
    form.replaceChildren(...[element('h3',{},person.name),
      !uploaded?field('Framing',options([['face','Face'],['bust','Head and shoulders'],['full','Full character']],framing,value=>{framing=value;refresh();})):null,
      !uploaded?field('Environment',options(worldOptions,world,value=>{
        world=value;
        void viewer?.set({...person,world});
        controls();
        refresh();
      })):null,
      uploaded||world==='studio'?field('Background',input(background,value=>{background=value;refresh();},{type:'color'})):null,
      slider('Zoom',zoom,.5,2.5,.02,value=>{zoom=value;}),
      ...(uploaded?[slider('Crop left / right',offsetX,-1,1,.01,value=>{offsetX=value;}),slider('Crop up / down',offsetY,-1,1,.01,value=>{offsetY=value;})]:
        [slider('Camera angle',angle,-Math.PI,Math.PI,.02,value=>{angle=value;})]),
      check('Include name and class on roster portrait',nameplate,value=>{nameplate=value;void render();}),
      !uploaded&&viewer&&desktop?.renderCharacter?element('section',{className:'dm-render-panel'},
        field('Blender Cycles',options([['proof','Proof · 640 px'],['final','Final · 1536 px']],quality,value=>{quality=value;})),
        button('Render and save files',runCycles,{className:'dm-primary'}),
        element('small',{className:'dm-muted'},'Requires local Blender 4.3+. Saves a .blend scene, posed GLB and PNG.')):null,
      field('Upload your own portrait',upload),
      row(uploaded?button('Use 3D character',()=>{uploaded.close();uploaded=null;zoom=1;controls();refresh();}):null,saveButton)].filter(Boolean));
  }
  controls();
  void render();
  return opened;
}
