import {modelSlots} from './appearance-data.mjs';
import {importModel} from './model-import.mjs';
import {button,element,field,input,number,options,row} from './dom.mjs';
export function modelImports(person,set,announce){
  const contents=modelSlots.map(([slot,label])=>{
    const descriptor=person.models?.[slot];
    const patch=value=>set({models:{...person.models,[slot]:{...descriptor,...value}}});
    const picker=element('input',{type:'file',accept:'.glb,.gltf,.obj,.stl','aria-label':'Import '+label.toLowerCase()+' model',onChange:async e=>{
      const file=e.target.files[0];if(!file)return;picker.disabled=true;announce('Importing '+file.name+'…');
      try{const model=await importModel(file);set({models:{...person.models,[slot]:model}});announce(file.name+' imported. Adjust the fit below.');}
      catch(error){announce(error.message);picker.disabled=false;}
    }});
    const adjustment=(label,key,index,min,max,step)=>field(label,number(descriptor?.[key]?.[index]??0,value=>{const list=[...descriptor[key]];list[index]=value;patch({[key]:list});},min,max,step));
    return element('section',{className:'dm-section'},element('h4',{},label+' model'),field('Choose model',picker),descriptor?[
      element('p',{className:'dm-muted'},descriptor.name),
      row(field('Scale',number(descriptor.scale,value=>patch({scale:value}),.02,10,.02)),
        ...(slot==='weapon'?[field('Grip type',options([['sword','One-handed blade'],['two','Two-handed'],['long','Rifle / carbine'],['sidearm','Sidearm'],['staff','Staff / spear'],['bow','Bow'],['shoulder','Shoulder mount']],descriptor.hold,value=>patch({hold:value})))]:[])),
      element('details',{},element('summary',{},'Fit, alignment and animation'),
        row(...['X','Y','Z'].map((axis,i)=>adjustment('Offset '+axis,'position',i,-3,3,.01))),
        row(...['X','Y','Z'].map((axis,i)=>adjustment('Rotate '+axis+' (°)','rotation',i,-180,180,1))),
        ...(slot==='character'?[
          field('Animation pose',options([['','Built-in pose / rest pose'],...(descriptor.clips??[]).map(name=>[name,name])],descriptor.clip,value=>patch({clip:value}))),
          field('Right hand attachment bone',input(descriptor.hand,value=>patch({hand:value}),{placeholder:'Auto-detect right hand'})),
        ]:[])),
      button('Use built-in '+label.toLowerCase(),()=>set({models:{...person.models,[slot]:null}})),
    ]:null);
  });
  return element('details',{className:'dm-section'},element('summary',{},'Import character, weapon or armor models'),
    element('p',{className:'dm-muted'},'GLB with embedded PBR textures is recommended. Embedded glTF, OBJ and STL are also supported, up to 24 MB each. Imported rigs can use their animation clips; use fit controls for other models. Models travel with saved characters and exported games.'),contents);
}
