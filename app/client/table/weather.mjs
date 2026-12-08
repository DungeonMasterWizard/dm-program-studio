export const rainPresets={
  drizzle:{label:"Drizzle",drops:112,length:.008,cycle:1.20,ripples:.42,veil:.025},
  rain:{label:"Rain",drops:255,length:.011,cycle:1.05,ripples:.48,veil:.055},
  downpour:{label:"Downpour",drops:465,length:.016,cycle:.86,ripples:.57,veil:.095},
};
export const weatherPresets={
  ...rainPresets,
  lightning:{label:"Lightning storm"},
  wind:{label:"Wind gusts"},
  dust:{label:"Dust storm"},
  embers:{label:"Drifting embers"},
};
const TAU=2*Math.PI;
const noise=(i,k)=>{const n=Math.sin(i*127.1+k*311.7)*43758.5453;return n-Math.floor(n);};
export function rainSettings(layer={}) {
  return rainPresets[layer.material]??rainPresets.rain;
}
export function paintRain(ctx,layer,w,h,t) {
  const settings=rainSettings(layer);
  const wind=Math.tan((layer.rotation??-18)*Math.PI/180);
  const seed=String(layer.id??"").split("").reduce((sum,c)=>(sum*31+c.charCodeAt(0))|0,17);
  const count=Math.min(620,Math.round(settings.drops*(w/h)/1.5));
  ctx.fillStyle="rgba(120,160,183,"+settings.veil+")";
  ctx.fillRect(0,0,w,h);
  for(let plane=0;plane<3;plane++){
    const opacity=[.21,.39,.62][plane],distance=settings.length*w*(.66+plane*.27);
    ctx.lineWidth=Math.max(.65,w*(.00073+plane*.00021));
    ctx.strokeStyle="rgba(202,229,243,"+opacity+")";ctx.beginPath();
    for(let i=plane;i<count;i+=3){
      const n=i+seed,phase=(noise(n,9)+t/settings.cycle*(.91+noise(n,8)*.17))%1;
      const x=noise(n,1)*w,y=noise(n,2)*h;
      if(phase<.71){
        const length=distance*(.55+noise(n,3)*.8),progress=phase/.71;
        const xx=x+length*wind*progress,yy=y+length*progress;
        ctx.moveTo(xx,yy);ctx.lineTo(xx-wind*length*.42,yy-length*.42);
      } else if(noise(n,5)<settings.ripples&&phase<.86+plane*.035) {
        const step=(phase-.71)/.29,rad=Math.max(.65,w*(.0009+step*.0041)),xx=x+wind*distance,yy=y+distance;
        ctx.moveTo(xx+rad,yy);ctx.ellipse(xx,yy,rad,rad*.73,-.1,0,TAU);
      }
    }
    ctx.stroke();
  }
}

const particleStyles={
  wind:{count:80,speed:.15,color:"173,214,237",alpha:.28,stretch:.043,veil:0},
  dust:{count:210,speed:.11,color:"222,171,112",alpha:.46,stretch:.013,veil:.11},
  embers:{count:135,speed:.07,color:"255,126,57",alpha:.84,stretch:.004,veil:.018},
};
const wrap=value=>value-Math.floor(value);

export function paintWeather(ctx,layer,w,h,time){
  const preset=layer.material;
  if(preset==="lightning"){
    paintRain(ctx,{...layer,material:"downpour"},w,h,time);
    const cycle=Math.floor(time/7.5);
    const elapsed=time%7.5-(1+noise(cycle,8)*3);
    if(elapsed<0||elapsed>.48)return;
    const flash=Math.max(0,1-elapsed*5)*.24+Math.max(0,1-Math.abs(elapsed-.23)*13)*.16;
    if(!flash)return;
    ctx.fillStyle=`rgba(191,210,255,${flash})`;
    ctx.fillRect(0,0,w,h);
    ctx.strokeStyle=`rgba(226,238,255,${Math.min(1,flash*4)})`;
    ctx.lineWidth=Math.max(1,w/430);
    let x=(.2+noise(cycle,1)*.55)*w;
    ctx.beginPath();ctx.moveTo(x,0);
    for(let i=1;i<=8;i++){
      x+=(noise(cycle,i+15)-.48)*w*.135;
      ctx.lineTo(x,h*i*.071);
    }
    ctx.stroke();
    return;
  }
  const style=particleStyles[preset];
  if(!style){paintRain(ctx,layer,w,h,time);return;}
  const angle=(layer.rotation??-18)*Math.PI/180;
  const dx=Math.cos(angle),dy=Math.sin(angle);
  ctx.fillStyle=`rgba(${style.color},${style.veil})`;
  ctx.fillRect(0,0,w,h);
  ctx.lineCap="round";
  for(let i=0;i<style.count;i++){
    const speed=style.speed*(.45+noise(i,4));
    const x=wrap(noise(i,2)+time*speed*dx)*w;
    const y=wrap(noise(i,3)+time*speed*dy+Math.sin(time*1.28+i)*.012)*h;
    const tail=style.stretch*w*(.35+noise(i,5));
    const alpha=style.alpha*(.2+.8*noise(i,Math.floor(time*2)%101));
    ctx.strokeStyle=`rgba(${style.color},${alpha})`;
    ctx.lineWidth=Math.max(.65,w*(.00065+noise(i,1)*.0011));
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-tail*dx,y-tail*dy);ctx.stroke();
  }
}
