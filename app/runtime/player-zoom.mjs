const clamp=(value,low,high)=>Math.min(high,Math.max(low,value));
const origin={scale:1,x:0,y:0};

export function makePlayerViewport(react,jsx,jsxs,Button) {
  const {useEffect,useRef,useState}=react;
  return function PlayerViewport({children,ratio,controls=true}) {
    const viewport=useRef(null), pose=useRef(origin), pointers=useRef(new Map());
    const [view,setView]=useState(origin);
    const [dragging,setDragging]=useState(false);
    function move(next) {
      const element=viewport.current;
      if(!element)return;
      const xBound=(next.scale-1)*element.clientWidth/2;
      const yBound=(next.scale-1)*element.clientHeight/2;
      const bounded={scale:next.scale,x:clamp(next.x,-xBound,xBound),y:clamp(next.y,-yBound,yBound)};
      pose.current=bounded;
      setView(bounded);
    }
    function zoom(factor,anchorX=0,anchorY=0,travelX=0,travelY=0) {
      const old=pose.current;
      const scale=clamp(old.scale*factor,1,5);
      const change=scale/old.scale;
      move({scale,x:anchorX-(anchorX-old.x)*change+travelX,y:anchorY-(anchorY-old.y)*change+travelY});
    }
    useEffect(()=>{
      const element=viewport.current;
      function wheel(event) {
        event.preventDefault();
        const box=element.getBoundingClientRect();
        const unit=event.deltaMode===1?15:event.deltaMode===2?130:1;
        zoom(Math.exp(-clamp(event.deltaY*unit,-260,260)*.0018),
          event.clientX-box.left-box.width/2,event.clientY-box.top-box.height/2);
      }
      if(controls)element.addEventListener("wheel",wheel,{passive:false});
      const resize=new ResizeObserver(()=>move(pose.current));
      resize.observe(element);
      return ()=>{element.removeEventListener("wheel",wheel);resize.disconnect();};
    },[controls]);
    function down(event) {
      if(!controls||(event.button!==0&&event.pointerType==="mouse"))return;
      const current=event.currentTarget;
      current.setPointerCapture(event.pointerId);
      current.focus({preventScroll:true});
      pointers.current.set(event.pointerId,{x:event.clientX,y:event.clientY});
      setDragging(true);
    }
    function drag(event) {
      const active=pointers.current;
      const previous=active.get(event.pointerId);
      if(!previous)return;
      const next={x:event.clientX,y:event.clientY};
      active.set(event.pointerId,next);
      const other=[...active.entries()].find(([id])=>id!==event.pointerId)?.[1];
      if(other) {
        const oldDistance=Math.hypot(previous.x-other.x,previous.y-other.y);
        const newDistance=Math.hypot(next.x-other.x,next.y-other.y);
        const box=event.currentTarget.getBoundingClientRect();
        if(oldDistance>0)zoom(newDistance/oldDistance,(previous.x+other.x)/2-box.left-box.width/2,
          (previous.y+other.y)/2-box.top-box.height/2,(next.x-previous.x)/2,(next.y-previous.y)/2);
      } else {
        const old=pose.current;
        move({...old,x:old.x+next.x-previous.x,y:old.y+next.y-previous.y});
      }
    }
    function up(event) {
      pointers.current.delete(event.pointerId);
      setDragging(pointers.current.size>0);
    }
    function keyboard(event) {
      if(!controls)return;
      const pan={ArrowLeft:[55,0],ArrowRight:[-55,0],ArrowUp:[0,55],ArrowDown:[0,-55]}[event.key];
      if(pan)move({...pose.current,x:pose.current.x+pan[0],y:pose.current.y+pan[1]});
      else if(event.key==="+"||event.key==="=")zoom(1.25);
      else if(event.key==="-")zoom(.8);
      else if(event.key==="0"||event.key==="Home")move(origin);
      else return;
      event.preventDefault();
    }
    return jsxs("div",{className:"dms-player-map",style:{"--view-ratio":ratio},children:[
      jsx("div",{className:"dms-player-viewport",ref:viewport,tabIndex:controls?0:undefined,
        "data-dragging":dragging,"data-zoomed":view.scale>1,"aria-label":controls?"Player map. Zoom with the wheel or plus and minus. Drag to pan. Press 0 to fit.":"Player map",
        onPointerDown:down,onPointerMove:drag,onPointerUp:up,onPointerCancel:up,onLostPointerCapture:up,onKeyDown:keyboard,
        children:jsx("div",{className:"dms-player-transform",style:{transform:"translate3d("+view.x+"px,"+view.y+"px,0) scale("+view.scale+")"},children}),
      }),
      controls&&jsxs("div",{className:"dms-player-zoom-controls","aria-label":"Player map zoom",children:[
        jsx(Button,{small:true,disabled:view.scale===1,onClick:()=>zoom(.8),"aria-label":"Zoom out",children:"−"}),
        jsx("output",{children:Math.round(view.scale*100)+"%"}),
        jsx(Button,{small:true,disabled:view.scale===5,onClick:()=>zoom(1.25),"aria-label":"Zoom in",children:"+"}),
        jsx(Button,{small:true,onClick:()=>move(origin),"aria-label":"Fit full map",children:"Fit"}),
      ]}),
    ]});
  };
}
