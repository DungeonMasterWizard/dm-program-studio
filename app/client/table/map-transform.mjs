export const corners={
  nw:[-1,-1],ne:[1,-1],sw:[-1,1],se:[1,1],
};
export const bound=(value,min,max)=>Math.max(min,Math.min(max,value));

export function boxForCenter(x,y,width,height=width){
  return {x:x-width/2,y:y-height/2,width,height};
}

// Project the movement onto the original corner diagonal, in map pixels.
// This preserves proportions on maps that are wider or taller than a square.
export function cornerScale(box,corner,dx,dy,ratio){
  const [sx,sy]=corners[corner];
  const x=box.width*sx*ratio/2,y=box.height*sy/2;
  return Math.max(0,1+(dx*ratio*x+dy*y)/(x*x+y*y||1));
}

export function resizeRectangle(box,corner,dx,dy){
  const [sx,sy]=corners[corner];
  const left=sx<0?bound(box.x+dx,0,box.x+box.width-1):box.x;
  const right=sx>0?bound(box.x+box.width+dx,box.x+1,100):box.x+box.width;
  const top=sy<0?bound(box.y+dy,0,box.y+box.height-1):box.y;
  const bottom=sy>0?bound(box.y+box.height+dy,box.y+1,100):box.y+box.height;
  return {x:left,y:top,width:right-left,height:bottom-top};
}

export function resizeCenteredBox(box,corner,dx,dy){
  const [sx,sy]=corners[corner];
  const x=box.x+box.width/2,y=box.y+box.height/2;
  return {width:bound(box.width+2*sx*dx,1,Math.max(1,2*Math.min(x,100-x))),
    height:bound(box.height+2*sy*dy,1,Math.max(1,2*Math.min(y,100-y)))};
}
