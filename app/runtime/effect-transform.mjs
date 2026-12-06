export function patchEffectTransform(source,{change,section}) {
  source='import {bound,boxForCenter,cornerScale,corners,resizeRectangle} from "../table/map-transform.mjs";\n'+source;
  source=section(source,'function MapEffectPins','function LightEditor',chunk=>{
    chunk=change(chunk,'{effects,selection,choose,move,place}','{effects,selection,choose,move,place,resize}');
    chunk=change(chunk,'  const [point,setPoint]=h.useState(null);',`  const [point,setPoint]=h.useState(null);
  const [boxPreview,setBoxPreview]=h.useState(null);
  function resizeFrame(effect) {
    const light=effect.kind==="light";
    const center=lightCenter(effect);
    const lighting=normalizeLighting(effect.lighting);
    const extent=lighting.size+2*lighting.spread;
    const visual=boxPreview??(light?{x:center.x-extent/2,y:center.y,width:extent}:effect);
    function start(event,corner) {
      if(event.button!==0||drag.current)return;
      const stage=event.currentTarget.parentElement.parentElement;
      const rect=stage.getBoundingClientRect(),ratio=rect.width/rect.height;
      const box=light?boxForCenter(center.x,center.y,extent,extent*ratio):effect;
      const [x,y]=position(event,stage);
      drag.current={pointer:event.pointerId,corner,box,x,y,ratio,stage};
      event.currentTarget.setPointerCapture(event.pointerId);
      event.preventDefault();
    }
    function proposal(event) {
      const active=drag.current;
      if(active?.pointer!==event.pointerId||!active.corner)return null;
      const [x,y]=position(event,active.stage),dx=x-active.x,dy=y-active.y;
      if(!light)return resizeRectangle(active.box,active.corner,dx,dy);
      const scale=cornerScale(active.box,active.corner,dx,dy,active.ratio);
      return {lighting:{...lighting,size:bound(lighting.size*scale,.4,15),spread:bound(lighting.spread*scale,0,50)}};
    }
    function preview(event) {
      const patch=proposal(event);
      if(!patch)return;
      if(light){
        const width=patch.lighting.size+2*patch.lighting.spread;
        setBoxPreview({x:center.x-width/2,y:center.y,width});
      }else setBoxPreview(patch);
    }
    function reset(){
      drag.current=null;setBoxPreview(null);
    }
    return z.jsx("div",{className:"dm-transform-box and-effect-transform",
      style:{left:visual.x+"%",top:visual.y+"%",width:visual.width+"%",
        ...(light?{aspectRatio:1,transform:"translateY(-50%)"}:{height:visual.height+"%"})},
      children:Object.keys(corners).map(corner=>z.jsx("span",{className:"dm-resize-handle "+corner,title:"Drag to resize",
        "data-resize-corner":corner,onPointerDown:event=>start(event,corner),onPointerMove:preview,onPointerUp:event=>{
          const patch=proposal(event);if(patch)resize(effect.id,patch);reset();
        },onLostPointerCapture:reset},corner)),
    },effect.id+"-frame");
  }`);
    return change(chunk,'    ...effects.map((effect,index)=>{','    ...(!place&&resize?effects.filter(effect=>effect.id===selection).map(resizeFrame):[]),\n    ...effects.map((effect,index)=>{');
  });
  return section(source,'function MapWorkbench','function Ui(',chunk=>
    change(chunk,'    place:placement?place:null,','    place:placement?place:null,resize:(id,patch)=>updateEffect(id,effect=>({...effect,...patch})),'));
}
