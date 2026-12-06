const allowedImages=new Set(["image/png","image/jpeg","image/webp","image/gif"]);
const imageExtension=/\.(png|jpe?g|webp|gif)$/i;
const imageType={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",gif:"image/gif"};
const listeners=new Set();
let database;

function open() {
  database??=new Promise((resolve,reject)=>{
    const request=indexedDB.open("dm-studio-reference-library",1);
    request.onupgradeneeded=()=>{
      request.result.createObjectStore("references",{keyPath:"id"});
      request.result.createObjectStore("metadata",{keyPath:"id"});
    };
    request.onerror=()=>{database=undefined;reject(request.error);};
    request.onsuccess=()=>resolve(request.result);
  });
  return database;
}
export const onReferences=callback=>{listeners.add(callback);return ()=>listeners.delete(callback);};
export async function referenceList() {
  const db=await open();
  return new Promise((resolve,reject)=>{
    const request=db.transaction("metadata").objectStore("metadata").getAll();
    request.onsuccess=()=>resolve(request.result.sort((a,b)=>a.category.localeCompare(b.category)||a.name.localeCompare(b.name)));
    request.onerror=()=>reject(request.error);
  });
}
export async function referenceBlob(id) {
  const db=await open();
  return new Promise((resolve,reject)=>{
    const request=db.transaction("references").objectStore("references").get(id);
    request.onsuccess=()=>resolve(request.result?.blob??null);
    request.onerror=()=>reject(request.error);
  });
}
export async function addReferences(files,{category,system="",kind="image"}) {
  const chosen=[...files].filter(file=>kind==="pdf"?/\.pdf$/i.test(file.name):allowedImages.has(file.type)||imageExtension.test(file.name));
  if(!chosen.length)throw new Error(kind==="pdf"?"Choose a PDF rulebook.":"The folder has no PNG, JPEG, WebP, or GIF images.");
  const db=await open();
  await new Promise((resolve,reject)=>{
    const transaction=db.transaction(["references","metadata"],"readwrite");
    const blobs=transaction.objectStore("references"),meta=transaction.objectStore("metadata");
    transaction.oncomplete=resolve;
    transaction.onabort=()=>reject(transaction.error??new Error("Import interrupted."));
    for(const file of chosen){
      const id=crypto.randomUUID();
      const ext=file.name.split(".").at(-1).toLowerCase();
      const type=kind==="pdf"?"application/pdf":imageType[ext]||file.type;
      const blob=new Blob([file],{type});
      blobs.put({id,blob});
      meta.put({id,kind,category:String(category||"Unsorted").slice(0,80),system,
        name:file.name,path:file.webkitRelativePath||file.name,size:file.size,type});
    }
  });
  for(const callback of listeners)callback();
  return chosen.length;
}
export async function storeLayerBlobs(items) {
  if(!items.length)return;
  const db=await open();
  await new Promise((resolve,reject)=>{
    const transaction=db.transaction("references","readwrite"),store=transaction.objectStore("references");
    transaction.oncomplete=resolve;
    transaction.onabort=()=>reject(transaction.error??new Error("Media could not be saved."));
    for(const item of items)store.put(item);
  });
}
export async function storeLayerMedia(file) {
  if(!file||file.size>43*1024*1024)throw new Error("Choose a media file below 43 MB.");
  if(!allowedImages.has(file.type)&&!["video/mp4","video/webm"].includes(file.type))throw new Error("Choose PNG, JPEG, WebP, GIF, MP4, or WebM.");
  const id=crypto.randomUUID();
  await storeLayerBlobs([{id,blob:file}]);
  return "dm-media:"+file.type.split("/")[0]+"/"+id;
}
export async function deleteReference(id) {
  const db=await open();
  await new Promise((resolve,reject)=>{
    const transaction=db.transaction(["references","metadata"],"readwrite");
    transaction.objectStore("references").delete(id);
    transaction.objectStore("metadata").delete(id);
    transaction.oncomplete=resolve;
    transaction.onabort=()=>reject(transaction.error??new Error("Remove interrupted."));
  });
  for(const callback of listeners)callback();
}
export function readDataURL(file,limit=43*1024*1024) {
  if(!file||file.size>limit)throw new Error("Choose a file below "+Math.floor(limit/1024/1024)+" MB.");
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(reader.error);
    reader.readAsDataURL(file);
  });
}
