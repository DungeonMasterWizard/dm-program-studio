import {addSpaceArmor} from './space-armor.mjs';
import * as THREE from "./vendor/three.module.js";
import {armorPanel,cylinder,material,mesh,ovalShell,profile,ring,seam,surface} from "./miniature-geometry.mjs";

const armorDetails={
  Leather:["leather",1.23,.040], "Studded leather":["studs",1.25,.047],Hide:["hide",1.25,.063],
  "Chain shirt":["mail",1.23,.037],"Chain mail":["long-mail",1.25,.043],Scale:["scale",1.26,.045],
  "Half plate":["half",1.27,.062],Plate:["plate",1.29,.070],"Light tactical vest":["vest",1.26,.045],
  "Combat plating":["combat",1.25,.063],"Powered armor":["power",1.33,.088],
  "Fiber armor":["fiber",1.23,.034],"Composite armor":["composite",1.27,.068],"Battle armor":["battle",1.29,.077],
};
const at=(angle,y,rx,rz,center=-.049)=>[rx*Math.sin(angle),y,center+rz*Math.cos(angle)];
function trim(group,y,rx,rz,mat,center=-.049,thickness=.006,arc=Math.PI*2,turn=0){
  const points=Array.from({length:25},(_,i)=>at(turn+(i/24-.5)*arc,y,rx,rz,center));
  seam(group,points,thickness,mat,45);
}
function button(group,x,y,z,r,mat){
  return cylinder(group,[x,y,z-.006],[x,y,z+.004],r,r*.84,mat,12);
}
function strap(group,points,width,mat){
  return surface(group,points.map(([x,y,z])=>[[x-width/2,y,z-.004],[x,y,z+.004],[x+width/2,y,z-.004]]),mat);
}
function pocket(group,x,y,z,w,h,m,flap){
  armorPanel(group,[[-w/2,h/2],[w*.43,h/2],[w*.49,-h*.31],[w*.29,-h/2],[-w*.40,-h*.48],[-w*.52,-h*.31]],
    m,.020,[x,y,z],.003);
  armorPanel(group,[[-w*.54,.015],[w*.48,.015],[w*.44,-.011],[0,-.026],[-w*.44,-.014]],flap,.010,[x,y+h*.34,z+.016],.002);
}
function belt(group,y,rx,rz,materials,heavy=false){
  const center=-.048;
  ovalShell(group,[[y-.023,rx,rz,center],[y+.023,rx+.002,rz+.003,center]],materials.dark);
  trim(group,y-.024,rx+.002,rz+.003,materials.binding,center,.003);
  trim(group,y+.024,rx+.002,rz+.003,materials.binding,center,.003);
  armorPanel(group,[[-.029,-.020],[.029,-.020],[.034,-.013],[.034,.014],[.026,.023],[-.026,.023],[-.034,.015],[-.034,-.013]],
    materials.hardware,.012,[0,y,center+rz+.007],.003);
  profile(group,[[-.022,-.012],[.022,-.012],[.022,.013],[-.022,.013]],.009,materials.dark,[0,y,center+rz+.015],.002);
  cylinder(group,[-.026,y,center+rz+.025],[.007,y,center+rz+.025],.0028,.0028,materials.hardware,8);
  if(heavy)for(const x of [-.120,.120])pocket(group,x,y-.038,center+rz*.79,.055,.065,materials.dark,materials.binding);
}
function collar(group,m,style){
  if(style==="Field uniform"||style==="Formal tunic"||style==="Travel clothes"){
    for(const side of [-1,1])armorPanel(group,[[side*.043,1.51],[side*.091,1.49],[side*.072,1.394],[side*.018,1.458]],
      m.cloth,.007,[0,0,.070],.018);
  }else{
    ovalShell(group,[[1.437,.094,.096,-.061],[1.489,.087,.089,-.061],[1.508,.082,.084,-.063]],m.cloth,{arc:Math.PI*1.82,turn:Math.PI});
    trim(group,1.507,.082,.084,m.binding,-.063,.004,Math.PI*1.80,Math.PI);
  }
}
export function wardrobeMaterials(){
  const palette={
    cloth:material("#678382",0,.90),accent:material("#a1a889",0,.76),binding:material("#354644",0,.76),
    dark:material("#292b27",0,.86),hardware:material("#9c8b69",.72,.40),hide:material("#726350",0,.98),
    armor:material("#79878b",.52,.45),edge:material("#9fa9a1",.61,.41),under:material("#252b30",.11,.72),
    rivet:material("#78684e",.73,.41),mail:material("#778083",.71,.48),
    visor:new THREE.MeshPhysicalMaterial({color:"#d1a34c",metalness:.88,roughness:.16,clearcoat:1,clearcoatRoughness:.09}),
    lamp:new THREE.MeshStandardMaterial({color:"#a8e1ed",emissive:"#6cbed4",emissiveIntensity:.60,roughness:.39}),
  };
  for(const m of Object.values(palette))m.side=THREE.DoubleSide;
  return palette;
}
function sleeve(group,frame,m,style){
  if(!frame)return;
  for(const side of [-1,1]){
    const [s,e,w]=frame.map(([x,y,z])=>new THREE.Vector3(x*side,y,z));
    const roots=[s.clone().lerp(e,.10),s.clone().lerp(e,.53),e.clone(),e.clone().lerp(w,.54),w.clone().lerp(e,.085)];
    const rows=roots.map((p,j)=>{
      const axis=roots[Math.min(j+1,4)].clone().sub(roots[Math.max(j-1,0)]).normalize();
      const u=new THREE.Vector3(0,0,1).addScaledVector(axis,-axis.z).normalize();
      const v=axis.clone().cross(u);
      const r=[.072,.064,.055,.043,.034][j];
      return Array.from({length:33},(_,i)=>{
        const a=i*Math.PI/16,wrinkle=1+.045*Math.sin(i*.65+j*1.7);
        return p.clone().addScaledVector(u,Math.cos(a)*r*wrinkle).addScaledVector(v,Math.sin(a)*r*.88*wrinkle).toArray();
      });
    });
    surface(group,rows,m.cloth);
    if(style==="Flight suit"||style==="Field uniform"||style==="Expedition suit"){
      const [x,y,z]=roots[3].toArray();
      seam(group,[[x-.025,y+.029,z+.030],[x+.005,y+.027,z+.040],[x+.031,y+.012,z+.026]],.0045,m.binding);
      const from=roots[4].clone().lerp(roots[3],.19);
      cylinder(group,from.toArray(),roots[4].toArray(),.036,.035,m.binding,20);
    }
  }
}
export function makeClothes(style,frame,needsSleeves,m,underHarness=false){
  const group=new THREE.Group();
  if(needsSleeves)sleeve(group,frame,m,style);
  if(!underHarness)collar(group,m,style);
  const front=.096;
  const tailored=["Flight suit","Field uniform","Expedition suit","Leather coat"].includes(style);
  if(style==="Cloak"){
    for(const side of [-1,1]){
      ovalShell(group,[[.52,.39,.28,-.055],[.81,.34,.22,-.054],[1.14,.29,.18,-.060],[1.39,.25,.145,-.075],[1.49,.104,.096,-.078]],
        m.cloth,{arc:1.13,turn:side*1.48,fold:.065});
    }
    seam(group,[[-.119,1.435,.042],[0,1.400,.109],[.119,1.435,.042]],.006,m.binding);
    button(group,.03,1.414,.111,.019,m.hardware);
  }
  if(style==="Robes"||style==="Formal tunic"||style==="Leather coat"){
    const hem=style==="Robes"?.27:style==="Leather coat"?.54:.72;
    ovalShell(group,[[hem,.320,.226,-.052],[(hem+.91)/2,.281,.184,-.053],[.97,.222,.150,-.052],[1.13,.186,.130,-.054]],
      m.cloth,{arc:style==="Robes"?Math.PI*2:Math.PI*1.86,turn:Math.PI,fold:.079});
    for(const side of [-1,1])seam(group,[[side*.044,hem+.012,.151],[side*.027,.88,.105],[side*.019,1.11,.084],[side*.052,1.418,.092]],.007,
      style==="Formal tunic"?m.hardware:m.binding);
    if(style==="Formal tunic")for(let i=0;i<6;i++)button(group,0,1.164+i*.038,.103,.005,m.hardware);
  }
  if(underHarness)return group;
  if(tailored){
    seam(group,[[0,.955,.093],[0,1.15,.097],[0,1.27,.114],[0,1.48,.082]],.006,m.binding);
    button(group,.005,1.428,.088,.008,m.hardware);
    if(style==="Field uniform"||style==="Expedition suit"){
      for(const side of [-1,1]){
        pocket(group,.108*side,1.295,.095,.082,.087,m.cloth,m.accent);
        if(style==="Expedition suit"){
          strap(group,[[.145*side,1.486,.013],[.160*side,1.399,.078],[.165*side,1.20,.106],[.163*side,1.068,.085]],.038,m.binding);
          pocket(group,.112*side,1.135,.091,.090,.072,m.binding,m.accent);
        }
      }
    }
    if(style==="Flight suit"){
      for(const side of [-1,1]){
        strap(group,[[.137*side,1.49,.009],[.100*side,1.405,.094],[.067*side,1.24,.111],[.122*side,1.07,.092]],.031,m.binding);
        pocket(group,.145*side,.851,.076,.074,.110,m.cloth,m.binding);
      }
      armorPanel(group,[[-.047,-.023],[.047,-.023],[.046,.025],[-.041,.031]],m.under,.014,[0,1.296,.120],.008);
      for(let i=0;i<3;i++)button(group,-.018+i*.017,1.3,.135,.005,m.lamp);
    }
  }
  if(style==="Travel clothes")for(let i=0;i<5;i++)button(group,.006,1.181+i*.044,.114,.0045,m.hardware);
  belt(group,1.026,.197,.147,m,["Field uniform","Expedition suit","Leather coat"].includes(style));
  return group;
}
const dome=[[-.145,1.35],[-.156,1.426],[-.111,1.488],[-.067,1.472],[0,1.430],[.067,1.472],
  [.111,1.488],[.156,1.426],[.145,1.35],[.126,1.280],[.111,1.160],[.075,1.115],[0,1.102],[-.075,1.115],[-.111,1.160],[-.126,1.280]];
const tactical=[[-.148,1.311],[-.152,1.387],[-.083,1.442],[0,1.431],[.083,1.442],[.152,1.387],[.148,1.311],
  [.125,1.25],[.125,1.131],[.09,1.104],[-.09,1.104],[-.125,1.131],[-.125,1.25]];
const shell=[[-.188,1.356],[-.174,1.423],[-.113,1.465],[-.072,1.454],[0,1.405],[.072,1.454],[.113,1.465],
  [.174,1.423],[.188,1.356],[.141,1.272],[.102,1.235],[-.102,1.235],[-.141,1.272]];
function cuirass(group,m,style,depth){
  const heavy=style==="power"||style==="battle", sci=["combat","power","composite","battle"].includes(style);
  const front=sci?.120:.123;
  armorPanel(group,sci?shell:dome,m.under,depth*.64,[0,0,front-.020],.091);
  armorPanel(group,sci?shell:dome,m.armor,depth*.66,[0,0,front],sci?.086:.11);
  if(sci){
    for(const side of [-1,1]){
      const breast=[[.009,1.378],[.078,1.427],[.139,1.413],[.165,1.368],[.130,1.316],[.076,1.281],[.018,1.291]];
      const shape=breast.map(([x,y])=>[side*x,y]);
      armorPanel(group,shape,m.edge,depth*.34,[0,0,.145],.063);
      armorPanel(group,shape.map(([x,y])=>[side*.083+(x-side*.083)*.82,1.354+(y-1.354)*.79]),m.armor,depth*.30,[0,0,.157],.062);
      for(let i=0;i<3;i++){
        const y=1.317+i*.016;
        seam(group,[[.064*side,y,.181],[.109*side,y+.014,.161],[.128*side,y+.028,.149]],.0045,m.under,8);
      }
      button(group,.06*side,1.292,.158,.008,m.lamp);
    }
  }else{
    seam(group,[[0,1.415,.164],[0,1.332,.171],[0,1.216,.166],[0,1.129,.153]],.005,m.edge,22);
    seam(group,dome.slice(0,9).map(([x,y])=>[x,y,.152-.10*(x/.16)**2]),.0048,m.edge);
  }
  if(sci||heavy||style==="plate")for(let i=0;i<(heavy?5:3);i++){
    const y=1.185-i*.037,w=.127+i*.012;
    armorPanel(group,[[-w,y+.023],[w,y+.023],[w*.90,y-.024],[w*.52,y-.032],[-w*.52,y-.032],[-w*.90,y-.024]],m.armor,depth*.47,[0,0,.108-i*.003],.078);
    seam(group,[[-w*.82,y-.020,.072],[0,y-.029,.143-i*.004],[w*.82,y-.020,.072]],.004,m.edge,12);
  }
  const back=armorPanel(group,sci?shell:dome,m.armor,depth*.58,[0,0,0],.051);
  back.rotation.y=Math.PI;back.position.z=-.213;
  if(heavy){
    for(const side of [-1,1]){
      pocket(group,side*.099,1.315,-.244,.092,.169,m.under,m.edge);
      for(let i=0;i<3;i++)button(group,side*.099,1.352-i*.025,-.258,.007,m.hardware);
    }
  }
}
function plates(group,frame,m,level,clothes){
  for(const side of [-1,1]){
    const [s,e,w]=frame.map(([x,y,z])=>new THREE.Vector3(x*side,y,z));
    const axis=e.clone().sub(s).normalize();
    for(let i=0;i<(level>=2?3:1);i++){
      const joint=s.clone().addScaledVector(axis,.035+i*.035);
      const shell=ovalShell(group,[[-.045,.069,.077],[-.014,.090,.099],[.023,.093,.108],[.047,.060,.067]],
        i%2?m.edge:m.armor,{arc:Math.PI*1.31,turn:side*.72});
      shell.rotation.z=-side*.68;
      shell.position.copy(joint).add(new THREE.Vector3(.011*side,.013,.011));
    }
    if(level>=2){
      const joint=w.clone().lerp(e,.46);
      const bracer=ovalShell(group,[[-.067,.047,.047],[-.030,.051,.052],[.031,.057,.058],[.058,.048,.053]],m.armor,{arc:Math.PI*1.72});
      bracer.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),e.clone().sub(w).normalize());
      bracer.position.copy(joint);
    }
    if(level>=3&&!["Robes","Leather coat"].includes(clothes)){
      const shin=[[.119,.425],[.140,.541],[.187,.564],[.224,.521],[.225,.424],[.206,.215],[.174,.169],[.147,.219]];
      armorPanel(group,shin.map(([x,y])=>[x*side,y]),m.armor,.035,[0,0,.100],.015);
      armorPanel(group,[[.114,.512],[.124,.546],[.151,.567],[.196,.567],[.220,.546],[.226,.513],[.205,.489],[.173,.480],[.136,.491]].map(([x,y])=>[x*side,y]),
        m.armor,.037,[0,0,.124],.023);
      seam(group,[[.172*side,.547,.151],[.181*side,.481,.153],[.183*side,.355,.132],[.175*side,.238,.122]],.0042,m.edge,16);
      for(let i=0;i<3;i++)seam(group,[[.148*side,.30+i*.050,.12],[.198*side,.296+i*.048,.122]],.0038,m.under,6);
    }
  }
}
export function makeArmor(style,frame,m,clothes){
  const group=new THREE.Group();
  const config=armorDetails[style]??(/Recon|Assault|EVA/.test(style)?armorDetails["Powered armor"]:null);
  if(!config)return group;
  const [kind,y,depth]=config;
  const tailored=["leather","studs","hide","fiber","vest"].includes(kind);
  const mail=["mail","long-mail","scale"].includes(kind);
  if(tailored||mail){
    const long=kind==="long-mail"?.795:kind==="hide"?.891:1.067;
    const mat=mail?m.mail:kind==="hide"?m.hide:m.armor;
    ovalShell(group,[[long,.199,.141,-.047],[1.102,.186,.149,-.050],[y,.194,.166,-.047],
      [1.373,.225,.154,-.068],[1.446,.199,.136,-.067],[1.490,.097,.090,-.061]],mat,{fold:kind==="hide"?.073:.016});
    trim(group,long,.200,.144,m.binding,-.046,.008);
    trim(group,1.48,.115,.108,m.binding,-.061,.008);
    if(kind==="scale"){
      for(let j=0;j<8;j++)for(let i=0;i<9;i++){
        const t=(i-4+(j%2)*.42)*.198;
        const piece=profile(group,[[-.017,.017],[.017,.017],[.016,-.007],[.009,-.020],[0,-.025],[-.009,-.020],[-.016,-.007]],
          .004,j%3?m.armor:m.edge,at(t,1.392-j*.039,.205,.170),.003);
        piece.rotation.y=t;
      }
    }
    if(kind==="studs")for(let j=0;j<7;j++)for(let i=0;i<11;i++){
      const t=(i-5+(j%2)*.5)*.39;
      const atPoint=at(t,1.406-j*.049,.214,.172);
      const rivet=mesh(group,new THREE.IcosahedronGeometry(.0078,1),m.rivet,atPoint);
      rivet.scale.z=.66;
    }
    if(kind==="hide"){
      ovalShell(group,[[1.376,.237,.165,-.064],[1.427,.215,.153,-.062],[1.497,.131,.113,-.063]],m.hide,{fold:.095});
    }
    if(kind==="vest"||kind==="fiber"){
      armorPanel(group,tactical,m.under,depth,[0,0,.128],.075);
      armorPanel(group,tactical.map(([x,y])=>[x*.93,1.262+(y-1.262)*.94]),m.armor,.018,[0,0,.147],.083);
      if(kind==="vest"){
        for(const x of [-.077,0,.077])pocket(group,x,1.157,.143,.059,.091,m.under,m.armor);
        for(let j=0;j<3;j++)for(let i=0;i<5;i++)cylinder(group,[-.112+i*.043,1.24+j*.025,.167],
          [-.085+i*.043,1.24+j*.025,.167],.004,.004,m.binding,9);
      }else for(let j=0;j<6;j++)seam(group,[[-.103,1.17+j*.036,.147],[0,1.157+j*.036,.171],[.103,1.17+j*.036,.147]],.004,m.under,16);
    }
  }else{
    if(!["combat","power","composite","battle"].includes(kind))cuirass(group,m,kind,depth);
    plates(group,frame,m,["plate"].includes(kind)?3:["combat","power","battle","composite"].includes(kind)?2:1,clothes);
  }
  if(["leather","studs","hide","scale","half","vest"].includes(kind)){
    for(const side of [-1,1])strap(group,[[.123*side,1.476,.026],[.154*side,1.404,.089],[.163*side,1.265,.125],
      [.148*side,1.12,.120]],kind==="vest"?.044:.027,m.dark);
  }
  if(["combat","power","composite","battle"].includes(kind))addSpaceArmor(group,frame,m,style);
  belt(group,1.041,.204,.154,m,["vest","combat","power","battle","half"].includes(kind));
  return group;
}
