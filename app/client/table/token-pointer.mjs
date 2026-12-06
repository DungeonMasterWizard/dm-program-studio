export function tokenPointerDown(event,table,id){
  if(!table||table.mode!=='run'||event.button!==0)return;
  event.stopPropagation();
  const target=event.currentTarget,box=target.parentElement.getBoundingClientRect(),start={x:event.clientX,y:event.clientY};
  let moved=false,point;
  const abort=new AbortController(),opts={signal:abort.signal};
  target.setPointerCapture(event.pointerId);
  function move(e){
    if(e.pointerId!==event.pointerId)return;
    moved||=Math.hypot(e.clientX-start.x,e.clientY-start.y)>4;if(!moved)return;
    e.preventDefault();point={x:Math.max(0,Math.min(100,(e.clientX-box.left)/box.width*100)),y:Math.max(0,Math.min(100,(e.clientY-box.top)/box.height*100))};
    target.style.left=point.x+'%';target.style.top=point.y+'%';
  }
  function finish(e){
    if(e.pointerId!==event.pointerId)return;
    abort.abort();if(target.hasPointerCapture(event.pointerId))target.releasePointerCapture(event.pointerId);
    if(moved&&point){target.dataset.dragged='true';table.placeActor(id,point.x,point.y);}
  }
  window.addEventListener('pointermove',move,{...opts,passive:false});window.addEventListener('pointerup',finish,opts);
  window.addEventListener('pointercancel',()=>{abort.abort();table.refreshTokens?.();},{...opts,once:true});
}
export function tokenClick(event,table,id){
  event.stopPropagation();if(event.currentTarget.dataset.dragged==='true'){event.currentTarget.dataset.dragged='false';return;}
  table?.openActor(id);
}
