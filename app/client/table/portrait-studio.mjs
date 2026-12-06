import {button,check,element,field,input,options,row,showDialog} from './dom.mjs';
export async function portraitFromFile(file){
  if(!file||file.size>12*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type))throw new Error('Choose a PNG, JPEG, or WebP portrait under 12 MB.');
  const bitmap=await createImageBitmap(file);return bitmap;
}
export function openPortraitStudio({person,viewer,onSave}){
  const canvas=element('canvas',{width:768,height:768,className:'dm-portrait-canvas','aria-label':'Character portrait preview'});
  const status=element('p',{className:'dm-muted',role:'status'});
  let background='#182831',framing='bust',zoom=1,angle=.15,nameplate=false,uploaded=null,offsetX=0,offsetY=0,closed=false,sequence=0,saveButton;
  const form=element('div',{className:'dm-form'}),preview=element('div',{className:'dm-portrait-layout'},canvas,form);
  const opened=showDialog('Character portrait studio',preview,{wide:true,onClose(){closed=true;uploaded?.close();}});
  const slider=(label,value,min,max,step,fn)=>field(label,input(value,()=>{},{type:'range',min,max,step,onInput:e=>{fn(e.target.valueAsNumber);void render();}}));
  async function render(){
    const tag=++sequence,ctx=canvas.getContext('2d');if(saveButton)saveButton.disabled=true;
    try{
      ctx.fillStyle=background;ctx.fillRect(0,0,768,768);
      if(uploaded){
        const size=Math.max(768/uploaded.width,768/uploaded.height)*zoom,w=uploaded.width*size,h=uploaded.height*size;
        ctx.drawImage(uploaded,(768-w)/2+offsetX*384,(768-h)/2+offsetY*384,w,h);
      }else{
        if(!viewer)throw new Error("Upload a portrait, or use a display with 3D support to create one from the model.");
        await viewer.ready();if(closed||tag!==sequence)return;
        const image=new Image();image.src=viewer.capture({view:'portrait',background,framing,zoom,angle});await image.decode();if(closed||tag!==sequence)return;ctx.drawImage(image,0,0,768,768);
      }
      if(nameplate){
        const gradient=ctx.createLinearGradient(0,600,0,768);gradient.addColorStop(0,'#09141b00');gradient.addColorStop(1,'#09141bf5');ctx.fillStyle=gradient;ctx.fillRect(0,600,768,168);
        ctx.textAlign='center';ctx.fillStyle='#f5f8f9';ctx.font='bold 36px Open Sans, sans-serif';ctx.fillText(person.name,384,712,712);
        ctx.fillStyle='#a9d9d8';ctx.font='22px Open Sans, sans-serif';ctx.fillText(person.species+' · '+person.className,384,748,712);
      }
      if(saveButton)saveButton.disabled=false;
      status.textContent=uploaded?'Adjust the crop, then save this portrait.':'Portrait uses this character’s current appearance and stance.';
    }catch(error){status.textContent=error.message;}
  }
  const upload=element('input',{type:'file',accept:'image/png,image/jpeg,image/webp','aria-label':'Upload character portrait',onChange:async event=>{
    try{const image=await portraitFromFile(event.target.files[0]);uploaded?.close();uploaded=image;zoom=1;offsetX=offsetY=0;controls();void render();}catch(error){status.textContent=error.message;}
  }});
  function controls(){
    saveButton=button('Save portrait',()=>{onSave(canvas.toDataURL('image/png'));opened.close();},{className:'dm-primary',disabled:true});
    form.replaceChildren(element('h3',{},person.name),
      field('Framing',options([['face','Face'],['bust','Head and shoulders'],['full','Full character']],framing,value=>{framing=value;void render();})),
      field('Background',input(background,value=>{background=value;void render();},{type:'color'})),
      slider('Zoom',zoom,.5,2.5,.02,value=>{zoom=value;}),
      ...(uploaded?[slider('Crop left / right',offsetX,-1,1,.01,value=>{offsetX=value;}),slider('Crop up / down',offsetY,-1,1,.01,value=>{offsetY=value;})]:
        [slider('Camera angle',angle,-Math.PI,Math.PI,.02,value=>{angle=value;})]),
      check('Include name and class',nameplate,value=>{nameplate=value;void render();}),
      field('Upload your own portrait',upload),
      row(button('Use 3D character',()=>{uploaded?.close();uploaded=null;zoom=1;controls();void render();}),
        saveButton),status);
  }
  controls();void render();return opened;
}
