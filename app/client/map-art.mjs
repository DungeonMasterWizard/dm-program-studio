import {materialImage,repeatMaterial} from "./table/materials.mjs";
import {encodeBase64,IMAGE_EXTENSIONS,MAPS,MAX_IMAGE_BYTES,imageMime,uid} from "./project.mjs";

const themes = {
  ship:{void:"#08111a",floor:["#3c4b55","#465863"],wall:["#18242c","#354750"],line:"#678698",door:"#e1ba6b",water:"#205876",danger:"#a34828"},
  ruins:{void:"#131316",floor:["#5b5648","#716653"],wall:["#292820","#534c40"],line:"#a59676",door:"#e9bd77",water:"#255763",danger:"#b75d31"},
  cavern:{void:"#090f15",floor:["#364147","#485660"],wall:["#181d26","#323b4d"],line:"#748690",door:"#bcab7d",water:"#1f5579",danger:"#b76a38"},
  forest:{void:"#111d19",floor:["#40503c","#53634a"],wall:["#233629","#3b5140"],line:"#8a9170",door:"#d4b77d",water:"#25616b",danger:"#ab6840"},
  harbor:{void:"#142d38",floor:["#665743","#765d47"],wall:["#41362b","#584937"],line:"#bdad84",door:"#cea86f",water:"#255366",danger:"#995345"},
  crypt:{void:"#121c22",floor:["#414950","#505759"],wall:["#313e41","#4e5853"],line:"#8c9b89",door:"#8fbfa0",water:"#2a505e",danger:"#87604b"},
  ice:{void:"#586d75",floor:["#7f9d9f","#6d9199"],wall:["#394e5a","#547381"],line:"#b6d2d8",door:"#d8c095",water:"#345366",danger:"#a56049"},
  desert:{void:"#6d5442",floor:["#a0835e","#ac8f68"],wall:["#785e49","#947c5e"],line:"#d0b88b",door:"#b68c54",water:"#36606a",danger:"#a7603d"},
};

function prng(x,y,offset) {
  const word=Math.imul((x+1)*2654435761^(y+3)*1597334677,offset*1181783497);
  return (word>>>0)/4294967296;
}
const gridMaterials={ship:[3,13],ruins:[4,6],cavern:[15,2],forest:[7,0],harbor:[5,13],crypt:[4,15],ice:[3,11],desert:[6,1]};
const groundMaterial={forest:0,ice:11,desert:1,cavern:2};
const materialSet=map=>[...(gridMaterials[map.style]??gridMaterials.ship),14,12].map(id=>materialImage("terrain-"+id));
export const loadGridTextures=map=>Promise.all(materialSet(map).map(asset=>asset.ready));

export function drawGrid(canvas,map,guide=false,resolution=72) {
  const step=32;
  canvas.width=map.width*resolution;
  canvas.height=map.height*resolution;
  const {width,height}=map;
  const c=canvas.getContext("2d"), theme=themes[map.style]??themes.ship;
  c.scale(resolution/step,resolution/step);
  c.fillStyle=theme.void;
  c.fillRect(0,0,width*step,height*step);
  const materials=materialSet(map).map(asset=>asset.image);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const i=y*width+x,tile=map.tiles[i],lx=x*step,ty=y*step;
    c.save();c.translate(lx,ty);
    if(tile===0) {
      const openGround=groundMaterial[map.style];
      if(openGround!==undefined){
        const tex=materialImage("terrain-"+openGround).image;
        const shade=repeatMaterial(c,tex,step*10,-lx,-ty);
        if(shade){c.globalAlpha=map.style==="cavern"?.48:.77;c.fillStyle=shade;c.fillRect(0,0,step,step);c.globalAlpha=1;}
      }
      if(prng(x,y,3)>.43){
        c.globalAlpha=.09;
        c.fillStyle=theme.line;
        const dot=prng(x,y,8)*20+3;
        c.beginPath();c.ellipse(dot,step-dot,3+dot*.19,2+dot*.12,0,0,Math.PI*2);c.fill();
      }
    } else {
      const wall=tile===2,wet=tile===4,hazard=tile===5;
      const shades=wall?theme.wall:theme.floor;
      c.fillStyle=wet?theme.water:hazard?theme.danger:shades[prng(x,y,11)>.45?1:0];
      c.fillRect(0,0,step,step);
      const surface=repeatMaterial(c,materials[wall?1:wet?2:hazard?3:0],step*8,-lx,-ty);
      if(surface){
        c.globalAlpha=wall?.87:wet?.78:hazard?.85:.90;
        c.fillStyle=surface;c.fillRect(0,0,step,step);c.globalAlpha=1;
      }
      c.lineWidth=1;
      if(wall){
        c.fillStyle="rgba(0,0,0,.37)";c.fillRect(0,step-5,step,5);c.fillRect(step-3,0,3,step);
        c.fillStyle=surface?"rgba(205,225,222,.24)":theme.wall[1];c.fillRect(1,1,step-4,2);c.fillRect(1,2,2,step-6);
        c.strokeStyle="rgba(0,0,0,.3)";c.strokeRect(3.5,4.5,step-8,step-11);
      } else if((wet||hazard)&&!surface) {
        c.strokeStyle=wet?"#80d9ed50":"#ffbc635c";
        for(let band=0;band<3;band++){
          const yy=6+band*10+prng(x,y,band+22)*3;
          c.beginPath();c.moveTo(2,yy);c.bezierCurveTo(12,yy-6,19,yy+6,30,yy-1);c.stroke();
        }
      } else if(!wet&&!hazard) {
        c.strokeStyle="rgba(2,6,8,.23)";c.strokeRect(.5,.5,step-1,step-1);
        c.fillStyle=theme.line;
        for(let j=0;j<6;j++){
          c.globalAlpha=.06+prng(x+j,y,j+1)*.13;
          c.fillRect(4+prng(x,y,j+17)*24,3+prng(x,y+j,j+41)*25,1+prng(x,y,j+8)*3,1);
        }
        c.globalAlpha=1;
        if(tile===3){
          const left=map.tiles[i-1],right=map.tiles[i+1];
          const vertical=[1,3,4,5].includes(left)&&[1,3,4,5].includes(right);
          c.translate(step/2,step/2);
          if(vertical)c.rotate(Math.PI/2);
          c.fillStyle="#101418";c.fillRect(-15,-5,30,10);
          c.fillStyle=theme.door;c.fillRect(-13,-2,26,4);
          c.fillStyle="#eceddf";c.fillRect(-13,-5,3,10);c.fillRect(10,-5,3,10);
        }
      }
    }
    c.restore();
  }
  if(guide) {
    c.strokeStyle="rgba(166,216,243,.16)";
    c.lineWidth=1;
    c.beginPath();
    for(let x=0;x<=width;x++){c.moveTo(x*step+.5,0);c.lineTo(x*step+.5,height*step);}
    for(let y=0;y<=height;y++){c.moveTo(0,y*step+.5);c.lineTo(width*step,y*step+.5);}
    c.stroke();
  }
}
export const mapURL=entry=>"/media/maps/"+entry.file;

export async function makeAsset(bytes,name,id=uid()) {
  if(bytes.length>MAX_IMAGE_BYTES)throw new Error("Choose an image under 40 MB.");
  const mime=imageMime(bytes);
  if(!mime)throw new Error("Choose a PNG, JPEG, WebP, or GIF.");
  let image;
  try{image=await createImageBitmap(new Blob([bytes],{type:mime}));}
  catch{throw new Error("Could not read this image.");}
  const {width,height}=image;
  image.close();
  if(Math.max(width,height)>8192)throw new Error("Choose an image no larger than 8192 pixels on either side.");
  return {id,name,mime,data:encodeBase64(bytes),width,height};
}
export async function loadImage(file) {
  if(file.size>MAX_IMAGE_BYTES)throw new Error("Choose an image under 40 MB.");
  return makeAsset(new Uint8Array(await file.arrayBuffer()),file.name);
}
const toBlob=canvas=>new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("Could not render the map.")),"image/webp",.94));

export async function mapAsset(board,mission,project) {
  const id="art-"+mission.id.slice(0,40)+"-"+board.id.slice(0,40);
  if(board.map.kind==="image"){
    const asset=project.assets.find(image=>image.id===board.map.asset);
    if(!asset)throw new Error("Missing image for "+board.title+".");
    return asset;
  }
  if(board.map.kind==="builtin"){
    const entry=MAPS.find(item=>item.id===board.map.id);
    const response=await fetch(mapURL(entry));
    if(!response.ok)throw new Error("The legacy image for "+board.title+" is missing. Import that map image or open its exported DM folder.");
    return makeAsset(new Uint8Array(await response.arrayBuffer()),entry.file,id);
  }
  const canvas=document.createElement("canvas");
  await loadGridTextures(board.map);
  const resolution=Math.min(128,Math.floor(8192/Math.max(board.map.width,board.map.height)));
  drawGrid(canvas,board.map,false,resolution);
  const blob=await toBlob(canvas);
  return {id,name:board.title+(blob.type==="image/webp"?".webp":".png"),mime:blob.type,width:canvas.width,height:canvas.height,data:encodeBase64(new Uint8Array(await blob.arrayBuffer()))};
}

export const dataURL=asset=>asset?"data:"+asset.mime+";base64,"+asset.data:"";
export const assetFilename=asset=>asset.name.replace(/\.[^.]+$/,"")+"."+IMAGE_EXTENSIONS[asset.mime];
