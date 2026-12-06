const images=new Map();

export function materialImage(name){
  if(!images.has(name)){
    const image=new Image();
    const ready=new Promise(resolve=>{
      image.onload=()=>resolve(image);
      image.onerror=()=>resolve(null);
    });
    image.src="/table/art/materials/"+name+".webp";
    images.set(name,{image,ready});
  }
  return images.get(name);
}

export function repeatMaterial(ctx,image,span,offsetX=0,offsetY=0){
  if(!image?.complete||!image.naturalWidth)return null;
  const pattern=ctx.createPattern(image,"repeat");
  if(pattern)pattern.setTransform(new DOMMatrix().translate(offsetX,offsetY).scale(span/image.naturalWidth,span/image.naturalHeight));
  return pattern;
}
