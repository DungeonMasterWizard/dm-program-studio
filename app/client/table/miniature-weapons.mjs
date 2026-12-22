import * as THREE from "./vendor/three.module.js";
import {cylinder,material,mesh,profile,ring,seam} from "./miniature-geometry.mjs";

const cross=(x,y,w,h)=>[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
const straight=(group,x1,x2,y,r,mat)=>cylinder(group,[x1,y,0],[x2,y,0],r,r,mat);
const raised=(group,x,y,w,h,d,mat,z=0)=>profile(group,cross(x,y,w,h),d,mat,[0,0,z],.003);
const kits={
  m4:[.77,.25,"carbine",.94,0],p90:[.50,.155,"bullpup",.96,0],rocket:[.94,.43,"launcher",1,0],
  patrol:[.68,.24,"carbine",.78,0],assault:[.82,.28,"rifle",1.12,0],battle:[.91,.34,"rifle",1.25,0],
  smg:[.48,.19,"smg",.87,0],marksman:[.94,.34,"scope",1,0],sniper:[1.06,.41,"scope",1.10,0],
  support:[.95,.37,"support",1.30,0],shotgun:[.85,.33,"pump",.90,0],musket:[1.09,.41,"musket",.70,0],
  "service-pistol":[.22,.12,"pistol",.85,0],"heavy-pistol":[.27,.14,"pistol",1.12,0],pistol:[.29,.15,"flintlock",1,0],
  revolver:[.31,.14,"revolver",1,0],"pulse-pistol":[.23,.13,"pistol",.92,1],"gauss-pistol":[.31,.13,"pistol",.81,2],
  "space-pistol":[.25,.13,"pistol",1.02,3],"light-pistol":[.29,.13,"pistol",1.06,2],
  ion:[.67,.23,"scifi",.89,1],plasma:[.72,.28,"scifi",1.36,3],arc:[.78,.30,"launcher",.91,2],
  rail:[1.04,.36,"scope",.98,1],cryo:[.61,.25,"scifi",1.05,2],sonic:[.63,.22,"scifi",1.23,4],
  cutter:[.46,.19,"smg",1.19,4],"space-carbine":[.69,.25,"scifi",1.05,4],gauss:[.92,.31,"support",1.34,2],
  needle:[.57,.24,"scifi",.87,3],flame:[.84,.30,"launcher",1.13,4],impact:[.71,.26,"support",1.43,4],
  beam:[.81,.29,"scifi",.88,3],"plasma-heavy":[.76,.30,"scifi",1.52,3],blowgun:[.62,.27,"musket",.52,0],
};
const glowColors=["#88ddf9","#64e3f2","#9ca6ff","#b8f37a","#ffba63"];
const sword={
  longsword:[.69,.046,.12,0],greatsword:[.92,.067,.23,0],shortsword:[.44,.047,.095,0],
  dagger:[.215,.039,.073,0],rapier:[.70,.016,.105,0],scimitar:[.60,.053,.11,.13],
  glaive:[.43,.066,.48,.09],sickle:[.26,.043,.055,.16],"vibroblade":[.52,.045,.09,.04],
  "plasma-blade":[.70,.030,.11,0],"psionic-blade":[.53,.069,.105,.05],"chain-blade":[.66,.080,.14,0],
};
const pole={
  club:[.43,.025,"club"],greatclub:[.72,.039,"club"],javelin:[.87,.014,"spear"],
  spear:[1.12,.018,"spear"],pike:[1.48,.019,"spear"],lance:[1.22,.028,"lance"],
  quarterstaff:[1.25,.020,"staff"],"energy-lance":[1.21,.020,"energy"],halberd:[1.24,.018,"halberd"],
  trident:[1.09,.017,"trident"],mace:[.53,.018,"mace"],morningstar:[.55,.021,"spiked"],
  flail:[.49,.017,"flail"],"stun-baton":[.45,.022,"energy"],maul:[.81,.025,"maul"],
  "war-pick":[.54,.018,"pick"],warhammer:[.55,.02,"maul"],"light-hammer":[.36,.017,"maul"],
  handaxe:[.42,.017,"axe"],battleaxe:[.66,.022,"axe"],greataxe:[.86,.024,"double-axe"],
  dart:[.22,.009,"spear"],
};

function ranged(group,id,config,m){
  const [length,nominalFront,style,mass,energy]=config;
  const sidearm=["pistol","revolver","flintlock"].includes(style);
  const shoulder=style==="launcher";
  const conventional=!sidearm&&!shoulder&&style!=="bullpup";
  const front=conventional?Math.max(nominalFront,length-.274):nominalFront;
  const left=front-length, h=.057*mass, d=.041*mass, center=.054;
  const shell=energy?m.coating:style==="flintlock"||style==="musket"?m.wood:m.black;
  const light=m.glow[energy];
  if(shoulder){
    straight(group,left,front,center,.043*mass,m.black);
    straight(group,left+.06,front-.025,center,.047*mass,shell);
    for(const x of [left+.033,left+.122,front-.11,front-.019]){
      straight(group,x-.013,x+.013,center,.052*mass,m.steel);
    }
    straight(group,front-.035,front+.002,center,.028*mass,m.void);
    raised(group,-.02,.105,.18,.018,d*.93,m.coating);
    cylinder(group,[-.07,.105,0],[-.07,.125,0],.026,.022,m.steel);
  }else if(style==="bullpup"){
    const outline=[[left,.073],[left+.028,.127],[front-.072,.123],[front-.03,.094],
      [front-.046,.025],[front-.115,-.004],[-.075,-.045],[left+.056,-.05],[left+.01,-.023]];
    const part=profile(group,outline,d*1.24,m.black,[0,0,0],.011);
    const geo=part.geometry;
    geo.dispose();
    const shape=new THREE.Shape(outline.map(([x,y])=>new THREE.Vector2(x,y)));
    for(const [x,y,r,s] of [[-.072,.009,.038,.030],[.012,.04,.022,.024]]){
      const opening=new THREE.Path();opening.absellipse(x,y,r,s,0,2*Math.PI,true);shape.holes.push(opening);
    }
    part.geometry=new THREE.ExtrudeGeometry(shape,{depth:d*1.24,bevelEnabled:true,bevelSize:.006,bevelThickness:.005,bevelSegments:3});
    part.geometry.translate(0,0,-d*.62);
    raised(group,left+.13,.129,.255,.019,d*.86,m.oxide);
    for(const side of [-1,1]){
      const z=side*d*.78;
      profile(group,[[left+.044,.067],[left+.068,.094],[-.111,.097],[-.071,.073],[-.110,.046],[left+.044,.043]],.003,m.oxide,[0,0,z],.002);
      for(let i=0;i<4;i++)raised(group,front-.107-i*.017,.086,.010,.012,.002,m.void,z);
      for(const x of [left+.045,-.117,front-.071])cylinder(group,[x,.058,z],[x,.058,z+side*.004],.006,.005,m.steel,10);
    }
    raised(group,.02,.147,.065,.03,d*.67,m.black);
    straight(group,front-.047,front+.012,.068,.012,m.steel);
  }else if(sidearm){
    const body=[[left,center-h*.45],[left+.017,center+h*.60],[front-.008,center+h*.56],
      [front,center+h*.22],[front-.023,center-h*.35],[left+.02,center-h*.50]];
    profile(group,body,d*.70,shell);
    straight(group,front-.035,front+.014,center+.008,.012*mass,m.steel);
    straight(group,front+.006,front+.015,center+.008,.0065,m.void);
    raised(group,front-.027,center+h*.67,.016,.012,d*.41,m.steel);
    if(style==="revolver"){
      straight(group,-.06,.014,center,.027,m.steel);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        cylinder(group,[-.062,center+Math.cos(a)*.018,Math.sin(a)*.018],
          [.017,center+Math.cos(a)*.018,Math.sin(a)*.018],.004,.004,m.oxide);
      }
    }else for(const sign of [-1,1])for(let i=0;i<6;i++)raised(group,left+.032+i*.007,.064,.002,.03,.001,m.oxide,sign*d*.36);
  }else{
    const body=[[-.155,.03],[-.142,.103],[front-.19,.108],[front-.15,.092],[front-.126,.048],
      [front-.164,.021],[-.014,.018],[-.044,.004],[-.132,.006]];
    profile(group,body,d,shell,[0,0,0],.006);
    const tail=Math.min(-.20,left+.04);
    const stock=style==="carbine"||style==="smg"?[[left,.094],[-.13,.087],[-.133,.055],
      [tail,.051],[tail-.035,-.003],[left+.020,-.020],[left-.005,-.016]]:
      [[left,.093],[-.14,.090],[-.116,.031],[-.15,.007],[left-.010,-.020]];
    profile(group,stock,d*.85,style==="musket"||style==="pump"?m.wood:m.black);
    raised(group,left-.005,.036,.015,.115,d,m.rubber);
    if(style==="musket"||style==="pump"){
      profile(group,[[.055,.035],[front-.04,.035],[front-.015,.063],[.057,.069]],d*.84,m.wood);
    }else{
      profile(group,[[.028,.044],[front-.074,.038],[front-.059,.086],[.03,.097]],d*.92,shell);
    }
    if(style==="carbine")for(const side of [-1,1]){
      const z=side*d*.61;
      for(let i=0;i<6;i++)raised(group,front-.071-i*.023,.064,.011,.009,.0015,m.void,z);
      raised(group,-.067,.066,.050,.020,.004,m.oxide,z);
      cylinder(group,[-.068,.066,z],[-.068,.066,z+side*.004],.008,.006,m.steel,12);
      seam(group,[[left+.009,.044,z],[left+.044,.046,z],[-.146,.070,z]],.0024,m.oxide,8);
    }
    straight(group,.04,front,.078,.011*mass,m.steel);
    straight(group,front-.027,front+.004,.078,.016*mass,m.oxide);
    if(id==="m4")profile(group,[[front-.105,.090],[front-.093,.134],[front-.077,.139],[front-.073,.091]],.017,m.steel,[0,0,0],.002);
    straight(group,front-.005,front+.005,.078,.0075*mass,m.void);
    if(!["pump","musket"].includes(style)){
      const magBottom=style==="support"?.14:style==="smg"?.095:.096;
      profile(group,[[.027,.028],[.094,.029],[.095,-magBottom*.65],[.122,-magBottom],[.060,-magBottom],[.032,-magBottom*.68]],d*.76,m.oxide);
      for(const sign of [-1,1])for(let i=0;i<3;i++)raised(group,.066+i*.013,-.035,.003,.068,.001,m.black,sign*d*.41);
      for(let i=0;i<10;i++)raised(group,-.095+i*.019,.111,.011,.009,d*.72,m.oxide);
      for(const sign of [-1,1])for(let i=0;i<5;i++)raised(group,front-.091-i*.022,.069,.013,.011,.001,energy?light:m.void,sign*d*.49);
    }
    if(style==="scifi"||style==="rifle"||style==="carbine"||style==="scope"){
      for(const sign of [-1,1]){
        const z=sign*(d*.5+.009);
        const inset=[[-.132,.041],[-.121,.087],[-.045,.094],[.018,.075],[.005,.03],[-.086,.027]];
        profile(group,inset,.004,m.oxide,[0,0,z],.0015);
        raised(group,-.047,.064,.081,.018,.004,m.void,z+sign*.003);
        raised(group,-.071,.067,.029,.007,.006,m.steel,z+sign*.005);
        for(const x of [-.116,-.018])cylinder(group,[x,.043,z],[x,.043,z+sign*.005],.004,.004,m.steel,12);
        for(let i=0;i<6;i++){
          const x=.06+(front-.25)*i/6;
          raised(group,x,.068,.012,.028,.004,m.void,z);
          if(energy)raised(group,x,.067,.006,.019,.003,light,z+sign*.003);
        }
        if(energy)raised(group,-.167,.068,.023,.008,.004,light,sign*(d*.47+.006));
      }
    }
    if(style==="scope"||id==="m4"||style==="scifi"){
      straight(group,-.09,.069,.146,style==="scope"?.023:.016,m.black);
      straight(group,.061,.076,.146,.014,m.lens);
      for(const x of [-.067,.041])straight(group,x-.007,x+.007,.146,.025,m.oxide);
      raised(group,-.029,.117,.070,.020,.032,m.oxide);
    }
  }
  if(style!=="bullpup"){
    profile(group,[[-.025,.031],[.018,.03],[.010,-.051],[-.009,-.069],[-.046,-.064],[-.034,-.037]],d*.61,m.rubber,[0,0,0],.008);
    seam(group,[[.017,.025,.004],[.052,.012,.004],[.037,-.030,.004],[.005,-.029,.004]],.004,m.oxide,12);
  }
  if(energy&&style!=="scifi"){
    for(const sign of [-1,1])raised(group,front*.49,.066,.064,.008,.001,light,sign*d*.53);
  }
  return {stock:conventional?[left-.012,.036,0]:style==="bullpup"?[left,.04,0]:null,hold:sidearm?"sidearm":shoulder?"shoulder":"long",
    grips:[[style==="bullpup"?-.06:-.017,-.018,.005],...(sidearm?[]:[[shoulder?.16:front*.61,.032,.013]])]};
}

function blade(group,id,spec,m,effect){
  const [length,width,grip,curve]=spec;
  const energy=/plasma|psionic/.test(id);
  const bladeMat=effect??(energy?m.glow[1]:m.steel);
  const guard=id==="rapier"?m.brass:m.oxide;
  const y=.072;
  profile(group,[[-width*.62,y],[width*.62,y],[curve*.25+width*.42,length*.63],
    [curve+width*.12,length-.055],[curve,length],[-width*.19+curve*.52,length*.65]],energy?.018:.011,bladeMat,[0,0,0],.003);
  for(const side of [-1,1]){
    seam(group,[[0,y+.02,side*.009],[curve*.30,length*.47,side*.009],[curve*.68,length*.81,side*.007]],.0029,m.oxide);
  }
  if(id==="chain-blade")for(let i=0;i<15;i++){
    const at=y+.024+i*(length-y-.04)/15;
    profile(group,[[width*.49,at],[width*.87,at+.008],[width*.49,at+.020]],.013,m.steel);
  }
  profile(group,[[-width*1.35-.036,.041],[-width*1.17-.023,.053],[width*1.17+.023,.053],[width*1.35+.036,.039],
    [width*.54+.013,.031],[-width*.54-.013,.031]],.021,guard);
  if(id==="rapier"){
    ring(group,[0,.037,0],.051,.006,m.brass).rotation.x=Math.PI/2;
    seam(group,[[.053,.04,0],[.068,-.005,.005],[.044,-.061,.009],[.01,-.091,.004]],.005,m.brass);
  }
  cylinder(group,[0,-grip,0],[0,.038,0],.015,.018,m.wood);
  for(let i=0;i<Math.ceil(grip/.017);i++)cylinder(group,[0,-grip+i*.017,0],[0,-grip+i*.017+.006,0],.017,.017,m.rubber,12);
  cylinder(group,[0,-grip-.019,0],[0,-grip+.004,0],.022,.017,guard,12);
  if(effect)inscription(group,y+.058,Math.min(.37,length-.15),curve,Math.max(.004,width*.11),m.rune);
  return {hold:id==="greatsword"||id==="glaive"?"two":"sword",grips:[[0,0,0],...(grip>.20?[[0,-.108,0]]:[])]};
}

function inscription(group,y,length,curve,w,mat){
  for(let i=0;i<4;i++){
    const a=y+i*length/5,x=curve*i*.065;
    seam(group,[[x-w,a-.010,.011],[x+w,a,.011],[x-w*.60,a+.010,.011]],.00165,mat,5);
  }
}

function haft(group,id,spec,m,effect){
  const [length,r,tip]=spec, upright=length>.86&&id!=="pike";
  const height=upright?length*.49:length*.76, low=height-length, working=effect??m.steel;
  cylinder(group,[0,low,0],[0,height,0],r*.83,r,m.wood);
  for(let i=0;i<8;i++)cylinder(group,[0,-.060+i*.013,0],[0,-.055+i*.013,0],r+.002,r+.002,m.rubber,12);
  if(tip==="axe"||tip==="double-axe"||tip==="halberd"){
    const axe=[[0,height-.11],[.088,height-.08],[.152,height-.106],[.176,height-.053],[.177,height+.014],[.149,height+.065],[.066,height+.029],[0,height+.031]];
    for(const side of tip==="double-axe"?[-1,1]:[1]){
      profile(group,axe.map(([x,y])=>[x*side,y]),.016,working,[0,0,0],.005);
      seam(group,[[side*.150,height-.10,.010],[side*.174,height-.051,.010],[side*.174,height+.017,.010],[side*.150,height+.059,.010]],.003,m.steel,16);
    }
  }
  if(["spear","lance","halberd","energy","trident"].includes(tip)){
    for(const x of tip==="trident"?[-.060,0,.060]:[0]){
      const y=height+(x?-.027:0);
      if(x)cylinder(group,[0,height-.065,0],[x,y,0],.010,.010,m.steel);
      profile(group,[[x-.011,y-.032],[x+.011,y-.032],[x+.027,y+.025],[x,y+.15],[x-.027,y+.025]],.013,
        tip==="energy"?(effect??m.glow[1]):working);
    }
  }
  if(["maul","pick","mace","spiked","flail","club","staff"].includes(tip)){
    if(tip==="pick")profile(group,[[-.101,height+.019],[.018,height+.050],[.135,height-.006],[.155,height-.074],[.053,height-.011],[-.107,height-.027]],.031,working);
    else if(tip==="maul"){
      cylinder(group,[-.085,height,0],[.085,height,0],.040,.040,working,8);
      for(const x of [-.089,.089])straight(group,x-.008,x+.008,height,.046,m.oxide);
    }else if(tip==="flail"){
      for(let i=0;i<5;i++)ring(group,[.016*i,height-.009*i,0],.011,.003,m.steel).rotation.y=i%2?Math.PI/2:0;
      mesh(group,new THREE.IcosahedronGeometry(.041,1),working,[.105,height-.055,0]);
    }else if(tip==="club")cylinder(group,[0,height-.17,0],[0,height+.035,0],r,r*1.6,m.wood,12);
    else if(tip==="staff"){
      for(const yy of [height,low])cylinder(group,[0,yy-.039,0],[0,yy+.019,0],r+.005,r+.005,m.brass);
    }else{
      mesh(group,new THREE.IcosahedronGeometry(.044,1),working,[0,height+.015,0]);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        cylinder(group,[.032*Math.cos(a),height+.015,.032*Math.sin(a)],[.061*Math.cos(a),height+.015,.061*Math.sin(a)],.012,tip==="spiked"?.001:.008,working,8);
      }
    }
  }
  if(effect)for(let i=0;i<4;i++)cylinder(group,[0,height-.091+i*.015,0],[0,height-.086+i*.015,0],r+.003,r+.003,m.rune,16);
  return {hold:upright?"staff":id==="greataxe"||id==="maul"||id==="pike"?"two":"sword",
    grips:[[0,0,0],...(["greataxe","maul","pike"].includes(id)?[[0,-.143,0]]:[])]};
}

function bow(group,id,m,effect){
  const crossbow=id.includes("crossbow"), length=id==="longbow"?.67:id==="heavy-crossbow"?.44:.49;
  const pieces=new THREE.Group();group.add(pieces);
  seam(pieces,[[0,-length,0],[-.055,-length*.85,0],[-.119,-length*.46,0],[-.102,0,0],[-.119,length*.46,0],[-.055,length*.85,0],[0,length,0]],.013,effect??m.wood,38);
  const string=seam(pieces,[[0,-length,0],[.013,0,0],[0,length,0]],.0028,m.cord,14);
  if(!crossbow){
    const geometry=string.geometry,point=geometry.attributes.position;
    const stretch=new Float32Array(point.count*3);
    for(let i=0;i<point.count;i++)stretch[i*3]=Math.pow(Math.max(0,1-Math.abs(point.getY(i))/length),.96)*.20;
    geometry.morphTargetsRelative=true;geometry.morphAttributes.position=[new THREE.BufferAttribute(stretch,3)];string.updateMorphTargets();
    group.userData.bowString=string;
    const arrow=new THREE.Group();
    arrow.name="Nocked arrow";
    cylinder(arrow,[-.69,.008,.016],[0,.008,.016],.004,.004,m.wood,12);
    profile(arrow,[[-.738,.008],[-.683,-.006],[-.687,.008],[-.683,.022]],.004,m.steel,[0,0,.016],.001);
    for(const sign of [-1,1])profile(arrow,[[-.094,.008],[-.032,.008+sign*.016],[-.014,.008+sign*.016],[-.02,.008]],.002,m.brass,[0,0,.016],.0005);
    group.add(arrow);
    group.userData.arrow=arrow;
  }
  if(crossbow){
    pieces.rotation.z=Math.PI/2;pieces.rotation.y=Math.PI/2;pieces.position.set(.20,.03,0);
    profile(group,[[-.25,-.034],[-.23,.045],[.29,.049],[.28,.006],[.04,.01],[-.14,-.022]],.044,m.wood);
    cylinder(group,[.045,.055,0],[.30,.055,0],.004,.004,m.steel);
  }
  return {hold:crossbow?"crossbow":"bow",grips:crossbow?[[0,-.012,0],[.14,.02,0]]:[[-.105,0,0]]};
}
function small(group,id,m,effect){
  if(id==="whip"||id==="sling"){
    cylinder(group,[0,-.075,0],[0,.061,0],.015,.014,m.wood);
    seam(group,[[0,.06,0],[.067,.15,.012],[.146,.128,.030],[.163,.037,.046],[.116,-.045,.066],
      [.047,-.067,.075],[.02,-.022,.089]],id==="whip"?.006:.009,effect??m.cord,36);
  }else if(id==="frag"){
    mesh(group,new THREE.IcosahedronGeometry(.043,2),m.coating,[0,.021,0]);
    for(let i=0;i<4;i++)ring(group,[0,-.005+i*.017,0],.037-i*.002,.0028,m.oxide).rotation.x=Math.PI/2;
  }else{
    cylinder(group,[0,-.034,0],[0,.062,0],.031,.032,id==="energy-grenade"?(effect??m.glow[2]):m.coating);
    for(const y of [-.032,.06])cylinder(group,[0,y,0],[0,y+.009,0],.034,.034,m.oxide,16);
    ring(group,[.025,.078,0],.013,.0028,m.steel);
  }
  return {hold:"sword",grips:[[0,0,0]]};
}
export function weaponMaterials(){
  const glow=glowColors.map(color=>new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.48,metalness:.26,roughness:.30}));
  return {glow,black:material("#333a3d",.27,.57),oxide:material("#444e50",.52,.45),void:material("#070a0b"),
    steel:material("#a4b3ba",.87,.31),brass:material("#987646",.72,.34),wood:material("#5b3623",0,.61),
    cord:material("#a69877",0,.81),rubber:material("#191d21",0,.79),coating:material("#424e43",.35,.55),
    lens:new THREE.MeshPhysicalMaterial({color:"#43646c",roughness:.11,metalness:.48,clearcoat:1}),
    rune:new THREE.MeshStandardMaterial({color:"#d2eeff",emissive:"#92dcff",emissiveIntensity:1.5}),
    enchanted:new THREE.MeshStandardMaterial({color:"#96bddb",emissive:"#42a4ed",emissiveIntensity:.30,metalness:.55,roughness:.34})};
}
export function makeWeapon(id,mats,enchanted){
  const group=new THREE.Group(),fx=enchanted?mats.enchanted:null;
  let kind=null;
  if(kits[id])kind=ranged(group,id,kits[id],mats);
  else if(sword[id])kind=blade(group,id,sword[id],mats,fx);
  else if(pole[id])kind=haft(group,id,pole[id],mats,fx);
  else if(id.includes("bow"))kind=bow(group,id,mats,fx);
  else if(["frag","flash","smoke","energy-grenade","whip","sling"].includes(id))kind=small(group,id,mats,fx);
  if(enchanted&&kind&&kits[id]){
    for(const z of [-.023,.023])seam(group,[[-.09,.090,z],[-.022,.084,z],[.08,.087,z]],.0025,mats.rune,12);
  }
  return {group,kind};
}
