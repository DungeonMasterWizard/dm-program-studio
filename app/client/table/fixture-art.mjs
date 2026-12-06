// Art and movement remain attached to the light item, including when it is moved or disabled.
const TAU=Math.PI*2;
const paths={campfire:"/table/art/fixtures/campfire.webp",walllamp:"/table/art/fixtures/walllamp.webp",relic:"/table/art/fixtures/relic.webp"};
export const hasFixtureArt=id=>Object.hasOwn(paths,id);
const images=new Map();
export function fixtureImage(id) {
  if(!hasFixtureArt(id))return null;
  if(!images.has(id)){const image=new Image();image.src=paths[id];images.set(id,image);}
  const image=images.get(id);
  return image.complete&&image.naturalWidth?image:null;
}
export function fixturePulse(item,t) {
  const time=t*item.speed;
  if(item.style==="flicker")return .79+.11*Math.sin(time*17)+.07*Math.cos(time*29)+.03*Math.sin(time*53);
  if(item.style==="pulse")return .72+.28*Math.sin(time*3);
  if(item.style==="blink")return Math.floor(time*2)%2===0?1:.1;
  return 1;
}
export function paintFixture(ctx,item,x,y,mapWidth,t,pulse,active=true) {
  const art=fixtureImage(item.preset),size=mapWidth*(item.fixtureSize??5)/100;
  ctx.save();ctx.translate(x,y);ctx.rotate(item.rotation*TAU/360);
  if(art){
    ctx.globalAlpha=item.opacity;
    if(!active)ctx.filter="grayscale(.75) brightness(.62)";
    ctx.drawImage(art,-size/2,-size/2,size,size);
    ctx.filter="none";
  }
  if(!active){ctx.restore();return;}
  ctx.globalAlpha=.85*item.opacity;ctx.globalCompositeOperation="screen";
  const time=t*item.speed;
  if(item.preset==="campfire"){
    const fire=ctx.createRadialGradient(0,0,0,0,0,size*.30);
    fire.addColorStop(0,"rgba(255,238,148,"+(.86*pulse)+")");
    fire.addColorStop(.5,"rgba(255,105,30,"+(.64*pulse)+")");fire.addColorStop(1,"rgba(255,65,0,0)");
    ctx.fillStyle=fire;ctx.fillRect(-size/3,-size/3,size*.66,size*.66);
    for(let i=0;i<16;i++){
      const phase=(time*(.43+(i%7)*.057)+i*.618)%1,angle=i*2.39996+time*.9;
      const r=size*(.10+phase*.49),px=Math.sin(angle)*r,py=Math.cos(angle)*r;
      ctx.fillStyle="rgba(255,"+(135+7*(i%8))+",54,"+(.78*(1-phase))+")";
      ctx.beginPath();ctx.arc(px,py,Math.max(.55,size*.035*(1-phase)),0,TAU);ctx.fill();
    }
  } else if(item.preset==="walllamp"){
    ctx.globalAlpha*=pulse;ctx.fillStyle=item.color;ctx.shadowBlur=size*.16;ctx.shadowColor=item.color;
    ctx.fillRect(-size*.30,-size*.055,size*.60,size*.09);
  } else if(item.preset==="relic"){
    const glow=ctx.createRadialGradient(0,0,0,0,0,size*.41);glow.addColorStop(0,"rgba(228,173,255,"+(.56*pulse)+")");
    glow.addColorStop(1,"rgba(166,69,255,0)");ctx.fillStyle=glow;ctx.fillRect(-size*.43,-size*.43,size*.86,size*.86);
    for(let i=0;i<4;i++){
      const a=i*TAU/4-time*.7;const r=size*(.23+Math.sin(time*1.7+i)*.08);
      ctx.fillStyle="rgba(235,211,255,"+(.64*pulse)+")";ctx.beginPath();
      ctx.arc(Math.cos(a)*r,Math.sin(a)*r,Math.max(.5,size*.027),0,TAU);ctx.fill();
    }
  }
  ctx.restore();
}
