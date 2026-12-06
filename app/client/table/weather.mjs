export const rainPresets={
  drizzle:{label:"Drizzle",drops:112,length:.008,cycle:1.20,ripples:.42,veil:.025},
  rain:{label:"Rain",drops:255,length:.011,cycle:1.05,ripples:.48,veil:.055},
  downpour:{label:"Downpour",drops:465,length:.016,cycle:.86,ripples:.57,veil:.095},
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
