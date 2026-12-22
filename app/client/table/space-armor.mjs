import * as THREE from './vendor/three.module.js';
import {armorPanel,cylinder,mesh,ovalShell,profile,seam,surface} from './miniature-geometry.mjs';
const plate=(g,outline,m,p,depth=.015)=>armorPanel(g,outline,m,depth,p,.008);
function bolt(g,p,m,r=.003){cylinder(g,[p[0],p[1],p[2]-.003],[p[0],p[1],p[2]+.003],r,r,m,16);}
export function addSpaceArmor(group,frame,m,style){
  const heavy=/Powered|Assault|EVA|Battle/.test(style),recon=/Recon/.test(style),eva=/EVA/.test(style);
  // Closed undersuit and individual curved chest shells sit above the fabric surface.
  ovalShell(group,[[1.035,.204,.158,-.043],[1.16,.199,.170,-.045],[1.34,.224,.177,-.06],[1.435,.202,.155,-.065],[1.49,.096,.100,-.06]],m.under);
  ovalShell(group,[[1.463,.090,.094,-.059],[1.526,.084,.088,-.059]],m.under);
  const breastStart=group.children.length;
  for(const side of [-1,1]){
    const outline=[[.012,1.39],[.079,1.445],[.156,1.425],[.185,1.365],[.161,1.284],[.098,1.251],[.025,1.284]].map(([x,y])=>[x*side,y]);
    armorPanel(group,outline,m.edge,.034,[0,0,.203],.055);
    armorPanel(group,outline.map(([x,y])=>[side*.094+(x-side*.094)*.87,1.351+(y-1.351)*.88]),m.armor,.028,[0,0,.222],.054);
    for(const t of [0,1])bolt(group,[side*(.055+t*.075),1.396,.238-t*.025],m.hardware,.004);
  }
  plate(group,[[-.041,.046],[.041,.046],[.05,.012],[.033,-.035],[-.033,-.035],[-.05,.012]],m.under,[0,1.393,.24],.022);
  for(let i=0;i<3;i++){
    const y=1.225-i*.052,w=.150+i*.008;
    armorPanel(group,[[-w,y+.025],[w,y+.025],[w*.89,y-.024],[0,y-.034],[-w*.89,y-.024]],m.armor,.031,[0,0,.187-i*.004],.034);
    seam(group,[[-w*.75,y+.023,.183],[0,y+.023,.214],[w*.75,y+.023,.183]],.003,m.edge,22);
  }
  // Bring the breast shell back onto the undersuit, leaving a small reveal.
  for(const part of group.children.slice(breastStart))part.position.z-=.067;
  const back=armorPanel(group,[[-.165,1.425],[.165,1.425],[.186,1.355],[.14,1.175],[-.14,1.175],[-.186,1.355]],m.armor,.038,[0,0,-.24],-.025);
  // Independent machined inserts, fasteners, soft joints and raised panel borders.
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=s*(.07+i*.022),y=1.395-i*.009;
      plate(group,[[-.008,.024],[.008,.020],[.006,-.020],[-.007,-.025]],m.under,[x,y,.182]);
      bolt(group,[x,y+.025,.191],m.hardware);
    }
    plate(group,[[-.030,.042],[.026,.042],[.032,.021],[.025,-.039],[-.026,-.042],[-.034,-.021]],m.edge,[s*.126,1.253,.142],.020);
    plate(group,[[-.022,.028],[.020,.028],[.018,-.028],[-.020,-.028]],m.under,[s*.126,1.253,.155]);
    for(let i=0;i<5;i++)cylinder(group,[s*.126-.015,1.272-i*.009,.167],[s*.126+.015,1.272-i*.009,.167],.002,.002,m.edge,12);
    // Fitted hard shells wrap thighs, shins, and footwear, with soft joints between.
    const thigh=ovalShell(group,[[.645,.068,.082,-.038],[.70,.083,.096,-.04],[.83,.09,.1,-.044],[.919,.075,.086,-.045]],m.under);thigh.position.x=s*.174;
    const thighPlate=ovalShell(group,[[.661,.070,.085,-.039],[.715,.087,.103,-.04],[.85,.093,.108,-.043],[.90,.078,.089,-.044]],m.armor,{arc:4.4});thighPlate.position.x=s*.174;
    const shin=ovalShell(group,[[.135,.053,.061,.007],[.23,.061,.067,-.009],[.43,.072,.087,-.026],[.506,.071,.091,-.029]],m.armor,{arc:4.5});shin.position.x=s*.177;
    const knee=mesh(group,new THREE.SphereGeometry(1,40,28),m.under,[s*.177,.535,-.002]);knee.scale.set(.077,.074,.085);
    const boot=mesh(group,new THREE.SphereGeometry(1,48,24),m.under,[s*.177,.065,.077]);boot.scale.set(.072,.075,.148);
    plate(group,[[-.048,.045],[.05,.045],[.061,.004],[.039,-.039],[-.042,-.039],[-.061,.004]],m.armor,[s*.177,.074,.205],.025);
    // Ribbed suit joints and independent hip and thigh guards.
    for(let i=0;i<6;i++)seam(group,[[s*.147,.91-i*.017,.079],[s*.182,.90-i*.017,.091],[s*.219,.906-i*.017,.065]],.003,m.under,14);
    plate(group,[[-.045,.105],[.048,.105],[.060,.066],[.039,-.077],[0,-.100],[-.040,-.075]],m.edge,[s*.178,.77,.083],.022);
    plate(group,[[-.033,.087],[.035,.087],[.045,.054],[.028,-.062],[0,-.082],[-.030,-.062]],m.armor,[s*.178,.77,.103],.018);
    for(const x of [-.025,.025])bolt(group,[s*.178+x,.843,.126],m.hardware,.004);
    seam(group,[[s*.197,.802,.128],[s*.193,.751,.127],[s*.181,.706,.121]],.0025,m.under);
    plate(group,[[-.047,.054],[.044,.054],[.054,.020],[.028,-.057],[-.033,-.052],[-.055,.012]],m.armor,[s*.216,1.004,.054],.030);
    for(let i=0;i<3;i++)bolt(group,[s*.216-.019+i*.019,1.032,.075],m.hardware);
    // Arms are generated in the rest frame and share the body's IK deformation.
    const [shoulder,elbow,wrist]=frame.map(([x,y,z])=>new THREE.Vector3(s*x,y,z));
    const middle=elbow.clone().lerp(wrist,.45);
    const guard=ovalShell(group,[[-.065,.047,.048],[-.042,.053,.054],[.040,.059,.057],[.066,.045,.047]],m.edge,{arc:4.5});
    guard.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),elbow.clone().sub(wrist).normalize());guard.position.copy(middle);
    for(let i=0;i<3;i++)bolt(group,[middle.x+s*.025,middle.y-.030+i*.021,middle.z+.05],m.hardware,.0028);
    const pad=mesh(group,new THREE.SphereGeometry(1,40,24),m.under,elbow.toArray());pad.scale.set(.059,.065,.06);
    const joint=shoulder.clone().lerp(elbow,.21);
    plate(group,[[-.054,.047],[.048,.054],[.064,.012],[.044,-.047],[-.050,-.040],[-.064,.006]],m.armor,[joint.x+s*.01,joint.y+.012,joint.z+.08],.027);
    for(const dx of [-.035,.035])bolt(group,[joint.x+dx,joint.y+.03,joint.z+.10],m.hardware,.004);
    // Backpack cooling channels and external armoured cable routing.
    plate(group,[[-.038,.116],[.036,.116],[.046,.082],[.042,-.103],[-.039,-.103],[-.046,.074]],m.edge,[s*.091,1.327,-.27],.040);
    for(let i=0;i<7;i++)cylinder(group,[s*.091-.025,1.385-i*.017,-.299],[s*.091+.025,1.385-i*.017,-.299],.004,.004,m.under,12);
    seam(group,[[s*.11,1.43,-.19],[s*.168,1.396,-.2],[s*.189,1.32,-.19],[s*.169,1.211,-.15]],.011,m.under,40);
  }
  if(!heavy&&!recon)return;
  // A closed protective shell with an inset visor and layered cheek/respirator pieces.
  const shell=mesh(group,new THREE.SphereGeometry(1,64,48),m.armor,[0,1.653,-.052]);shell.scale.set(.117,.133,.112);
  const visorRows=[1.702,1.684,1.650,1.628].map((y,row)=>Array.from({length:65},(_,i)=>{
    const t=(i/64-.5)*2.4;return [Math.sin(t)*.111,y+(row===3?.012*Math.abs(Math.sin(t)):0),.035+Math.cos(t)*.096];
  }));
  surface(group,visorRows,m.visor);
  seam(group,visorRows[0],.005,m.edge,64);seam(group,visorRows.at(-1),.005,m.under,64);
  plate(group,[[-.099,.014],[-.071,.034],[.073,.034],[.100,.014],[.084,-.007],[-.084,-.007]],m.edge,[0,1.695,.065],.018);
  for(const s of [-1,1]){
    plate(group,[[-.028,.043],[.028,.043],[.034,-.013],[.011,-.045],[-.025,-.035]],m.armor,[s*.079,1.612,.052],.028);
    const ear=mesh(group,new THREE.CylinderGeometry(.034,.034,.026,40),m.under,[s*.117,1.654,-.05]);ear.rotation.z=Math.PI/2;
    const cap=mesh(group,new THREE.CylinderGeometry(.026,.026,.030,40),m.edge,[s*.124,1.654,-.05]);cap.rotation.z=Math.PI/2;
    bolt(group,[s*.079,1.62,.074],m.hardware,.004);
    if(recon)cylinder(group,[s*.103,1.703,-.06],[s*.108,1.826,-.067],.004,.002,m.hardware,16);
    for(let i=0;i<4;i++)cylinder(group,[s*.04,1.590+i*.009,.072],[s*.064,1.589+i*.009,.074],.0025,.0025,m.under,12);
  }
  plate(group,[[-.038,.025],[.038,.025],[.039,-.020],[0,-.040],[-.039,-.020]],m.edge,[0,1.583,.039],.029);
  plate(group,[[-.025,.013],[.025,.013],[.027,-.012],[-.027,-.012]],m.under,[0,1.583,.059],.008);
  if(eva){
    const rim=mesh(group,new THREE.TorusGeometry(.117,.009,16,80),m.edge,[0,1.663,.034]);rim.scale.y=1.04;
    for(const s of [-1,1])seam(group,[[s*.068,1.561,.02],[s*.117,1.51,.023],[s*.16,1.453,.02],[s*.17,1.415,-.12]],.014,m.under,40);
  }
}
