import {readRecord, putRecord} from "./flow-state.mjs";

const width = 800;
const height = 500;
const batchSize = 32;
const recentEdits = 16;
const encoder = new TextEncoder();
const pending = new Map();

export function maskPrefixLength(count) {
  return Math.max(0, Math.floor((count - recentEdits) / batchSize) * batchSize);
}

// Legacy flood polygons add water and legacy pen marks erase it.
export function maskMarkIsErase(mode, mark) {
  return mode === "fog" || (mode === "flood" && !Array.isArray(mark) && mark.operation !== "paint")
    || Boolean(mark.eraseId);
}

export function softBrushShape(mark) {
  const softness = Number.isFinite(mark.softness) ? Math.max(0,Math.min(1,mark.softness)) : .6;
  return {
    outlineBlur:5*softness,
    brushBlur:Number.isFinite(mark.softness) ? mark.size*.2*softness : null,
    rings:[[1,.18],[1-softness*.32,.33],[1-softness*.62,.53],[Math.max(.05,1-softness),1]],
  };
}

function canvas(width, height) {
  const layer = document.createElement("canvas");
  layer.width = width;
  layer.height = height;
  return layer.getContext("2d");
}

function trace(context, points, size, outline) {
  if (!points.length) return;
  context.beginPath();
  if (points.length === 1) {
    context.arc(...points[0],size/2,0,2*Math.PI);
    context.fill();
    return;
  }
  context.moveTo(...points[0]);
  for (const point of points.slice(1)) context.lineTo(...point);
  if (outline) {
    context.closePath();
    context.fill();
  } else {
    context.lineWidth = size;
    context.stroke();
  }
}

function texture(context, name, color, size) {
  const tile = Math.max(5,Math.min(15,size*.25));
  const stamp = canvas(24,24);
  stamp.scale(2,2);
  stamp.fillStyle = stamp.strokeStyle = color;
  if (name === "speckled") {
    for (const [x,y,r] of [[2,3,1.8],[8,2,1.2],[6,7,2.2],[1,10,1.4],[10,10,1.2]]) {
      stamp.beginPath();
      stamp.arc(x,y,r,0,2*Math.PI);
      stamp.fill();
    }
  } else {
    stamp.lineWidth = 2.1;
    stamp.lineCap = "round";
    for (const [x,y,end] of [[0,2,12],[0,7,12],[2,11,8]]) {
      stamp.beginPath();
      stamp.moveTo(x,y);
      stamp.lineTo(end,y);
      stamp.stroke();
    }
  }
  const pattern = context.createPattern(stamp.canvas,"repeat");
  pattern?.setTransform(new DOMMatrix().rotate(name === "streaked" ? -28 : 0).scale(tile/24));
  return pattern || color;
}

function paint(context, mark, color, softLayer) {
  if (Array.isArray(mark)) {
    context.fillStyle = color;
    trace(context,mark,1,true);
    return;
  }
  const {points,size,outline} = mark;
  context.save();
  context.globalAlpha = mark.opacity ?? 1;
  const soft = mark.texture === "soft" ? softBrushShape(mark) : null;
  if (soft && !outline && soft.brushBlur === null) {
    softLayer.clearRect(0,0,width,height);
    softLayer.fillStyle = softLayer.strokeStyle = color;
    for (const [scale,alpha] of soft.rings) {
      softLayer.globalAlpha = alpha;
      trace(softLayer,points,size*scale,false);
    }
    context.drawImage(softLayer.canvas,0,0);
  } else {
    const fill = mark.texture === "speckled" || mark.texture === "streaked"
      ? texture(context,mark.texture,color,size) : color;
    context.fillStyle = context.strokeStyle = fill;
    const blur = outline ? soft?.outlineBlur : soft?.brushBlur;
    if (blur) context.filter = "blur("+blur+"px)";
    trace(context,points,size,outline);
  }
  context.restore();
}

function asBlob(context) {
  return new Promise((resolve,reject) => context.canvas.toBlob(blob =>
    blob ? resolve(blob) : reject(new Error("Mask could not be rendered.")),"image/png"));
}

async function render(key, mode, marks) {
  const digest = await crypto.subtle.digest("SHA-256",encoder.encode("3:"+JSON.stringify(marks)));
  const hash = [...new Uint8Array(digest)].map(byte=>byte.toString(16).padStart(2,"0")).join("");
  const recordKey = "mask/"+mode+"/"+key;
  const previous = await readRecord(recordKey).catch(()=>null);
  if (previous?.hash === hash && previous.blob instanceof Blob) return previous.blob;
  const target = canvas(width,height);
  const softLayer = canvas(width,height);
  target.lineCap = target.lineJoin = softLayer.lineCap = softLayer.lineJoin = "round";
  if (mode === "fog") {
    target.fillStyle = "white";
    target.fillRect(0,0,width,height);
  }
  for (const mark of marks) {
    paint(target,mark,maskMarkIsErase(mode,mark)?"black":"white",softLayer);
  }
  const blob = await asBlob(target);
  await putRecord(recordKey,{hash,blob}).catch(()=>{});
  return blob;
}

export function getRasterMask(key, mode, marks) {
  // Separate consoles may draw the same stored prefix concurrently.
  const identity = mode+"/"+key;
  const existing = pending.get(identity);
  if (existing?.marks === marks) return existing.promise;
  const promise = render(key,mode,marks).finally(()=>{
    if (pending.get(identity)?.promise === promise) pending.delete(identity);
  });
  pending.set(identity,{marks,promise});
  return promise;
}
