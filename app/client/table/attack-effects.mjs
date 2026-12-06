import {drift,ease,phaseAt,timings} from "./attack-motion.mjs";

const TAU=2*Math.PI;
const mix=(a,b,t)=>a+(b-a)*t;
const rgb=(r,g,b,a)=>"rgba("+r+","+g+","+b+","+drift(a,0,1)+")";
const seeded=(i,j)=>{const n=Math.sin(i*100.411+j*39.573)*41373.433;return n-Math.floor(n);};
const pale=[229,240,250],amber=[255,166,70],violet=[164,103,255];
const color=(triplet,alpha)=>rgb(...triplet,alpha);
function glow(ctx,x,y,r,tint,alpha){
  if(r<=0||alpha<=0)return;
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color(pale,alpha*.88));g.addColorStop(.22,color(tint,alpha*.75));
  g.addColorStop(.57,color(tint,alpha*.29));g.addColorStop(1,color(tint,0));
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
}
function stroke(ctx,a,b,width,paint){
  ctx.strokeStyle=paint;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
}
function sparks(ctx,x,y,progress,size,tint,count=22,angle=0){
  if(progress<0||progress>1)return;
  const t=1-(1-progress)**2;
  for(let i=0;i<count;i++){
    const a=angle+(seeded(i,1)-.5)*TAU,reach=size*(.12+seeded(i,2)*.85);
    const dx=Math.cos(a)*reach,dy=Math.sin(a)*reach;
    const px=x+dx*t,py=y+dy*t+progress**2*size*.18;
    const fade=(1-progress)**1.7*(.45+seeded(i,4)*.55),trail=(.10+seeded(i,3)*.12)*(1-progress);
    stroke(ctx,[px-dx*trail,py-dy*trail],[px,py],Math.max(.65,size*.044*fade),color(i%4?pale:tint,fade));
    if(i%3===0)glow(ctx,px,py,Math.max(1,size*.086),tint,fade*.56);
  }
}
function muzzleFlash(ctx,x,y,angle,r,fire){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  glow(ctx,0,0,r*2.5,amber,fire*.67);
  for(let layer=0;layer<3;layer++){
    const q=1-layer*.27;ctx.beginPath();
    for(let i=0;i<22;i++){
      const a=i*TAU/22,ray=(i%2?.27+.12*seeded(i,8):.43+seeded(i,8)*.71);
      const px=Math.cos(a)*r*q*ray*(Math.cos(a)>.2?1.85:.55),py=Math.sin(a)*r*q*ray*.73;
      if(!i)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }
    ctx.closePath();ctx.fillStyle=color(layer===2?pale:layer===1?[255,215,116]:amber,fire*(.42+layer*.22));ctx.fill();
  }
  ctx.restore();
}
function arrows(ctx,x,y,theta,length,opacity){
  ctx.save();ctx.translate(x,y);ctx.rotate(theta);
  const r=length*.07;
  stroke(ctx,[-length,0],[-r*.3,0],Math.max(.85,r*.53),rgb(215,175,110,opacity));
  stroke(ctx,[-length*.81,0],[-length,r*1.6],Math.max(.75,r*.62),rgb(220,108,65,opacity));
  stroke(ctx,[-length*.81,0],[-length,-r*1.6],Math.max(.75,r*.62),rgb(220,108,65,opacity));
  ctx.fillStyle=color(pale,opacity);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-r*2,r);ctx.lineTo(-r*1.45,0);ctx.lineTo(-r*2,-r);ctx.closePath();ctx.fill();
  ctx.restore();
}
function shot(ctx,g,p,kind){
  const {x,y,tx,ty,size,angle,distance}=g, bow=kind==="bow",config=timings[kind];
  const start=Math.min(distance*.43,size*(bow?.29:.47)),unitX=Math.cos(angle),unitY=Math.sin(angle);
  const mx=x+unitX*start,my=y+unitY*start;
  const progress=drift((p-config.release)/(config.impact-config.release),0,1);
  if(!bow){
    const fire=1-Math.abs(p-.263)/.105;
    if(fire>0)muzzleFlash(ctx,mx,my,angle,size*(.39+fire*.19),fire**.7);
    if(p>.22&&p<.72){
      const t=(p-.22)/.50;
      for(let i=0;i<6;i++){
        const dx=unitX*t*size*.70+Math.cos(angle+Math.PI*.5)*(seeded(i,9)-.5)*t*size;
        const dy=unitY*t*size*.70+Math.sin(angle+Math.PI*.5)*(seeded(i,9)-.5)*t*size;
        glow(ctx,mx+dx,my+dy,size*(.11+.18*t+seeded(i,8)*.12),[135,140,143],(1-t)*.08);
      }
      ctx.save();ctx.translate(mx-unitY*size*.4*Math.sin(t*Math.PI)-unitX*size*.21,my+unitX*size*.4*Math.sin(t*Math.PI)-unitY*size*.21);
      ctx.rotate(t*9+angle);ctx.fillStyle=rgb(211,161,72,(1-t)*.91);ctx.fillRect(-size*.034,-size*.014,size*.085,size*.034);ctx.restore();
    }
  }
  if(!progress||p>config.impact+.05)return;
  const dx=mix(mx,tx,progress),dy=mix(my,ty,progress);
  if(bow){
    const offset=Math.sin(progress*Math.PI)*Math.min(size*.34,distance*.062);
    arrows(ctx,dx-unitY*offset,dy+unitX*offset,angle+Math.atan2(Math.cos(progress*Math.PI)*offset,distance),size*.52,.95);
    if(progress<.35)stroke(ctx,[mx-unitY*size*.095,my+unitX*size*.095],[mx+unitY*size*.095,my-unitX*size*.095],1,color(pale,.48*(1-progress)));
  } else {
    const trail=Math.min(size*.85,distance*progress*.42);
    stroke(ctx,[dx-unitX*trail,dy-unitY*trail],[dx,dy],Math.max(1,size*.070),color(amber,.28));
    stroke(ctx,[dx-unitX*trail*.71,dy-unitY*trail*.71],[dx,dy],Math.max(.7,size*.025),color([255,234,173],.85));
  }
}
function blade(ctx,g,p,kind){
  const start=.19,end=.79;
  if(p<=start||p>=end)return;
  const {x,y,size,angle}=g,t=ease((p-start)/.55),alpha=ease((p-start)/.10)*(1-ease((p-.58)/.21));
  const arc=angle+(t-.53)*2.58,span=Math.min(1.22,t*3.4),energy=kind==="saber",reach=size*(energy?.90:.78);
  ctx.save();ctx.translate(x,y);
  for(let band=0;band<13;band++){
    const radius=reach*(1-band*.022),length=span*(1-band*.034);
    const paint=ctx.createConicGradient(arc-length-.04,0,0);
    const end=length/TAU;
    paint.addColorStop(0,color(energy?violet:pale,0));
    paint.addColorStop(Math.max(.0001,end*.75),color(energy?violet:pale,alpha*.18));
    paint.addColorStop(Math.max(.0002,end),color(energy?[193,147,255]:pale,alpha*(.76-band*.041)));
    paint.addColorStop(1,color(pale,0));
    ctx.strokeStyle=paint;ctx.lineWidth=Math.max(.9,size*(energy?.031:.021));ctx.beginPath();
    ctx.arc(0,0,radius,arc-length,arc);ctx.stroke();
  }
  const ax=Math.cos(arc),ay=Math.sin(arc);
  if(energy){
    stroke(ctx,[ax*size*.21,ay*size*.21],[ax*reach,ay*reach],size*.13,color(violet,.25*alpha));
    glow(ctx,ax*reach,ay*reach,size*.29,violet,.48*alpha);
    stroke(ctx,[ax*size*.21,ay*size*.21],[ax*reach,ay*reach],Math.max(1,size*.022),color(pale,.82*alpha));
  }
  ctx.restore();
}
function creatureStrike(ctx,g,p,bite){
  const start=.23,t=drift((p-start)/.47,0,1),fade=ease((p-start)/.12)*(1-ease((p-.54)/.26));
  if(!t||!fade)return;
  const {x,y,tx,ty,angle,size}=g;
  const vx=Math.cos(angle),vy=Math.sin(angle),reach=Math.min(Math.hypot(tx-x,ty-y),size*.80);
  ctx.save();ctx.translate(x+reach*vx,y+reach*vy);ctx.rotate(angle);
  if(bite){
    const gap=size*(.17+.40*(1-ease((p-.34)/.18)));
    for(const side of [-1,1]){
      for(let i=0;i<7;i++){
        const xx=size*(-.34+i*.112),yy=side*(gap*.59+Math.sin(i*Math.PI/6)*gap*.42),depth=size*(i===1||i===5?.15:.082);
        ctx.fillStyle=color([255,223,188],fade*.79);ctx.beginPath();ctx.moveTo(xx-size*.025,yy);
        ctx.lineTo(xx+size*.036,yy-size*.014*side);ctx.lineTo(xx+size*.008,yy-depth*side);ctx.closePath();ctx.fill();
      }
    }
  }else{
    for(let i=0;i<3;i++){
      const yy=(i-1)*size*.144,step=ease(t);
      ctx.strokeStyle=color([192,214,233],fade*.41);ctx.lineWidth=size*.075;
      ctx.beginPath();ctx.moveTo(-size*.61,yy-size*.23);ctx.quadraticCurveTo(-size*.62+step*size*.84,yy-size*.27,step*size*.71,yy+step*size*.37);ctx.stroke();
      ctx.strokeStyle=color(pale,fade*.9);ctx.lineWidth=Math.max(.75,size*.024);ctx.stroke();
    }
  }
  ctx.restore();
}
export function paintAttack(ctx,event,phase,w,h,{reduced=false}={}){
  const t=timings[event.kind];if(!t||phase<0||phase>=1)return;
  const x=event.from.x*w*.01,y=event.from.y*h*.01;
  const tx=event.to.x*w*.01,ty=event.to.y*h*.01;
  const distance=Math.hypot(tx-x,ty-y),angle=Math.atan2(ty-y,tx-x),size=drift(w*(event.size??6)*.01,w*.035,w*.13);
  const g={x,y,tx,ty,size,angle,distance};
  ctx.save();ctx.globalCompositeOperation="screen";ctx.lineCap="round";ctx.lineJoin="round";
  if(!reduced){
    if(event.kind==="shot"||event.kind==="bow")shot(ctx,g,phase,event.kind);
    else if(event.kind==="sword"||event.kind==="saber")blade(ctx,g,phase,event.kind);
    else creatureStrike(ctx,g,phase,event.kind==="bite");
  }
  const hit=(phase-t.impact)/(1-t.impact);
  if(event.hit&&hit>0&&hit<1){
    const tint=event.kind==="saber"?violet:event.kind==="shot"?amber:pale;
    glow(ctx,tx,ty,size*.58,tint,.48*(1-hit)**3);
    if(!reduced)sparks(ctx,tx,ty,hit,size*.73,tint,event.kind==="shot"?24:15,angle);
    ctx.strokeStyle=color(tint,.58*(1-hit)**2);ctx.lineWidth=Math.max(1,size*.038);
    ctx.beginPath();ctx.ellipse(tx,ty,size*(.13+.42*hit),size*(.10+.34*hit),0,0,TAU);ctx.stroke();
  }
  ctx.restore();
}

export function showAttackEffects(canvas) {
  let events=[],frame=0,closed=false,w=0,h=0;
  const resize=new ResizeObserver(schedule);resize.observe(canvas);
  function schedule(){if(!frame&&!closed)frame=requestAnimationFrame(draw);}
  function draw(){
    frame=0;if(closed)return;
    const box=canvas.getBoundingClientRect(),scale=Math.min(2,devicePixelRatio||1);
    if(box.width!==w||box.height!==h){w=box.width;h=box.height;canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);}
    if(!w||!h)return;
    const ctx=canvas.getContext("2d");ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h);
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches,now=Date.now();
    const active=events.filter(event=>phaseAt(event,now)<1);
    for(const event of active)paintAttack(ctx,event,phaseAt(event,now),w,h,{reduced});
    if(active.length)schedule();
  }
  return {update(next){events=next;schedule();},dispose(){closed=true;cancelAnimationFrame(frame);resize.disconnect();}};
}
