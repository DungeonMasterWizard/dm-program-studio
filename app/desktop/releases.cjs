'use strict';
const {createHash,randomUUID}=require('node:crypto');
const physicalFS=process.versions.electron?require('original-fs'):require('node:fs');
const {createReadStream,createWriteStream}=physicalFS;
const {lstat,mkdir,mkdtemp,open,rename,rm,stat}=physicalFS.promises;
const {dirname,join}=require('node:path');
const {Readable,Transform}=require('node:stream');
const {pipeline}=require('node:stream/promises');
const {hash,openPacket,product,signedPacket}=require('./signatures.cjs');
const {atomicJSON,readSmall}=require('./local-files.cjs');

const launcherApi=1;
const limit=480*1024*1024;
const headerLimit=65536;
const magic=Buffer.from('DMSPATCH1\n');
const signatureFormat='dm-studio-release-v1';
const templateFormat='dm-studio-release-template-v1';
const feedFormat='dm-studio-update-feed-v1';
const required=['studio.asar','templates/universal.asar','templates/universal.ico','templates/universal-reference/THIRD_PARTY_NOTICES.txt'];
const versionPattern=/^(0|[1-9]\d{0,4})\.(0|[1-9]\d{0,4})\.(0|[1-9]\d{0,4})$/;
const sha=/^[0-9a-f]{64}$/;
const versionId=/^\d{1,5}\.\d{1,5}\.\d{1,5}-[0-9a-f]{24}$/;
const archiveEntry=/^(studio\.asar|templates\/[a-zA-Z0-9][a-zA-Z0-9_.-]*(?:\/[a-zA-Z0-9][a-zA-Z0-9_.-]*)?)$/;
const point=(root,name)=>join(root,...name.split('/'));

function compareVersions(left,right){
  if(!versionPattern.test(left)||!versionPattern.test(right))throw new Error('Invalid Studio release version.');
  const a=left.split('.').map(Number),b=right.split('.').map(Number);
  return a[0]-b[0]||a[1]-b[1]||a[2]-b[2];
}
function releaseFiles(value){
  if(value?.launcherApi!==launcherApi||!versionPattern.test(value.version)||!Array.isArray(value.files)||value.files.length>90)
    throw new Error('This release requires a different Studio launcher.');
  let total=0;
  const names=new Set();
  for(const file of value.files){
    const folded=typeof file?.path==='string'?file.path.toLowerCase():'';
    if(!archiveEntry.test(file?.path??'')||file.path.split('/').some(part=>part.endsWith('.'))||
      !sha.test(file.sha256)||!Number.isSafeInteger(file.bytes)||file.bytes<1||names.has(folded))
      throw new Error('The release contains an invalid file record.');
    names.add(folded);total+=file.bytes;
  }
  if(total>limit||!required.every(name=>value.files.some(file=>file.path===name)))
    throw new Error('The release is incomplete or exceeds the portable update size.');
  return total;
}
function httpsURL(value){
  const url=new URL(value);
  if(url.protocol!=='https:'||url.username||url.password||url.hash||url.href.length>2000)
    throw new Error('Enter a public HTTPS URL.');
  return url.href;
}
async function digestFile(file){
  const info=await lstat(file);
  if(!info.isFile()||info.size>limit)throw new Error('A release file is missing or too large.');
  const digest=createHash('sha256');
  for await(const chunk of createReadStream(file))digest.update(chunk);
  return {bytes:info.size,sha256:digest.digest('hex')};
}
async function makeReleaseTemplate(folder,version,paths){
  const files=[];
  for(const path of paths)files.push({path,...await digestFile(point(folder,path))});
  const template={format:templateFormat,product,launcherApi,version,files};
  releaseFiles(template);
  await atomicJSON(join(folder,'release.json'),template);
  return template;
}
async function readReleaseTemplate(folder,{verifyFiles=false}={}){
  const template=JSON.parse(await readSmall(join(folder,'release.json'),headerLimit));
  if(template?.format!==templateFormat||template.product!==product)throw new Error('Select a DM Program Studio Release Template folder.');
  releaseFiles(template);
  if(verifyFiles){
    for(const file of template.files){
      const actual=await digestFile(point(folder,file.path));
      if(actual.bytes!==file.bytes||actual.sha256!==file.sha256)throw new Error('The release template failed verification for '+file.path+'.');
    }
  }
  return template;
}
async function writePatch({folder,output,issuer,privateKey}){
  const template=await readReleaseTemplate(folder,{verifyFiles:true});
  const manifest={...template,format:signatureFormat,issuer:issuer.id,createdAt:new Date().toISOString()};
  const packet=signedPacket('release',manifest,privateKey);
  const header=Buffer.from(JSON.stringify(packet));
  if(header.length>headerLimit)throw new Error('The patch manifest is too large.');
  const length=Buffer.alloc(4);length.writeUInt32BE(header.length);
  const temp=join(dirname(output),'.patch-'+randomUUID()+'.tmp');
  async function* contents(){
    yield magic;yield length;yield header;
    for(const item of manifest.files)yield* createReadStream(point(folder,item.path));
  }
  try{
    await pipeline(Readable.from(contents()),createWriteStream(temp,{flags:'wx',mode:0o600}));
    await rename(temp,output);
  }finally{await rm(temp,{force:true}).catch(()=>{});}
  return {manifest,...await digestFile(output)};
}
function parseReceipt(packet,issuer){
  const manifest=openPacket('release',packet,issuer,headerLimit);
  if(manifest.format!==signatureFormat||manifest.product!==product||manifest.issuer!==issuer.id)
    throw new Error('This patch belongs to a different Studio issuer.');
  const bytes=releaseFiles(manifest);
  return {manifest,bytes,id:manifest.version+'-'+hash(packet.body).slice(0,24)};
}
async function readHeader(file,issuer){
  const handle=await open(file,'r');
  try{
    const {size}=await handle.stat(),prefix=Buffer.alloc(magic.length+4);
    const {bytesRead}=await handle.read(prefix,0,prefix.length,0);
    if(bytesRead!==prefix.length||!prefix.subarray(0,magic.length).equals(magic))throw new Error('Choose a Studio .dmspatch file.');
    const length=prefix.readUInt32BE(magic.length);
    if(length<20||length>headerLimit)throw new Error('The patch manifest is damaged.');
    const header=Buffer.alloc(length);
    if((await handle.read(header,0,length,prefix.length)).bytesRead!==length)throw new Error('The patch manifest is incomplete.');
    const packet=JSON.parse(header.toString('utf8')),receipt=parseReceipt(packet,issuer);
    const start=prefix.length+length;
    if(start+receipt.bytes!==size)throw new Error('The patch download is incomplete or contains extra data.');
    return {...receipt,packet,start};
  }finally{await handle.close();}
}
async function checkInstalled(folder,id,issuer){
  if(!versionId.test(id??''))throw new Error('No installed Studio release was selected.');
  const release=join(folder,id);
  const packet=JSON.parse(await readSmall(join(release,'signed-release.json'),headerLimit));
  const {manifest,id:verified}=parseReceipt(packet,issuer);
  if(verified!==id)throw new Error('The Studio release directory does not match its signature.');
  for(const file of manifest.files){
    const actual=await digestFile(point(release,file.path));
    if(actual.bytes!==file.bytes||actual.sha256!==file.sha256)throw new Error('An installed Studio file failed verification.');
  }
  return {id,manifest,folder:release,version:manifest.version};
}
function inspectStream(maxBytes,digest){
  let count=0;
  return new Transform({transform(chunk,_encoding,done){
    count+=chunk.length;
    if(count>maxBytes){done(new Error('The download exceeds its signed size.'));return;}
    digest.update(chunk);done(null,chunk);
  }});
}
async function stagePatch(file,root,issuer,{newerThan}={}){
  const {id,manifest,packet,start}=await readHeader(file,issuer);
  if(newerThan&&compareVersions(manifest.version,newerThan)<=0)throw new Error('Choose an update newer than Studio '+newerThan+'.');
  await mkdir(root,{recursive:true});
  const target=join(root,id);
  try{return await checkInstalled(root,id,issuer);}
  catch(error){
    if(await stat(target).then(()=>true,error=>{if(error.code==='ENOENT')return false;throw error;}))
      await rename(target,join(root,'.invalid-'+id+'-'+randomUUID()));
  }
  const staging=await mkdtemp(join(root,'.staging-'));
  let offset=start;
  try{
    for(const item of manifest.files){
      const filePath=point(staging,item.path);
      const digest=createHash('sha256');
      await mkdir(dirname(filePath),{recursive:true});
      await pipeline(createReadStream(file,{start:offset,end:offset+item.bytes-1}),
        inspectStream(item.bytes,digest),createWriteStream(filePath,{flags:'wx',mode:0o600}));
      if((await stat(filePath)).size!==item.bytes||digest.digest('hex')!==item.sha256)
        throw new Error('The patch is damaged or has been changed.');
      offset+=item.bytes;
    }
    await atomicJSON(join(staging,'signed-release.json'),packet);
    await rename(staging,target);
    return {id,manifest,folder:target,version:manifest.version};
  }finally{await rm(staging,{recursive:true,force:true});}
}
function makeFeed({issuer,privateKey,patch,download}){
  const entry={format:feedFormat,product,issuer:issuer.id,launcherApi,version:patch.manifest.version,
    url:httpsURL(download),bytes:patch.bytes,sha256:patch.sha256};
  return signedPacket('update-feed',entry,privateKey);
}
async function fetchPublic(url,timeout){
  const signal=AbortSignal.timeout(timeout);
  for(let hops=0;hops<=5;hops++){
    const response=await fetch(httpsURL(url),{redirect:'manual',cache:'no-store',signal});
    if(![301,302,303,307,308].includes(response.status))return response;
    const location=response.headers.get('location');
    await response.body?.cancel();
    if(!location)break;
    url=new URL(location,url).href;
  }
  throw new Error('The update server returned an invalid redirect.');
}
async function fetchFeed(url,issuer){
  const response=await fetchPublic(url,12000);
  if(!response.ok||!response.body)throw new Error('The update listing is unavailable.');
  let body='';
  const decoder=new TextDecoder();
  for await(const chunk of response.body){
    if(body.length+chunk.byteLength>headerLimit)throw new Error('The update listing is too large.');
    body+=decoder.decode(chunk,{stream:true});
  }
  body+=decoder.decode();
  const feed=openPacket('update-feed',JSON.parse(body),issuer);
  if(feed.format!==feedFormat||feed.issuer!==issuer.id||feed.product!==product||feed.launcherApi!==launcherApi||
    !versionPattern.test(feed.version)||!Number.isSafeInteger(feed.bytes)||feed.bytes<=0||feed.bytes>limit+headerLimit+16||!sha.test(feed.sha256))
    throw new Error('The update listing does not match this Studio build.');
  return {...feed,url:httpsURL(feed.url)};
}
async function downloadPatch(feed,output){
  const response=await fetchPublic(feed.url,300000);
  if(!response.ok||!response.body)throw new Error('The update download is unavailable.');
  const digest=createHash('sha256');
  await pipeline(Readable.fromWeb(response.body),inspectStream(feed.bytes,digest),createWriteStream(output,{flags:'wx',mode:0o600}));
  if((await stat(output)).size!==feed.bytes||digest.digest('hex')!==feed.sha256)
    throw new Error('The update download failed verification.');
}

async function openReleases({profile,basePatch,issuer,baseVersion,feedURL,editableFeed=true}){
  const root=join(profile,'Studio Releases');
  const pointer=join(profile,'studio-release.json'),feedFile=join(profile,'studio-update-listing.json');
  if(editableFeed)try{
    const savedFeed=JSON.parse(await readSmall(feedFile,4096));
    if(typeof savedFeed.url==='string')feedURL=savedFeed.url?httpsURL(savedFeed.url):'';
  }catch{}
  let saved={},current,previous,available,pending,busy=false,notice='';
  try{saved=JSON.parse(await readSmall(pointer,4096))??{};}catch{}
  const bundled={id:'bundled',version:baseVersion,folder:null};
  const check=async id=>id==='bundled'&&!basePatch?bundled:checkInstalled(root,id,issuer).catch(()=>null);
  if(saved.active){
    current=await check(saved.active);
    if(!current)notice='The last update failed verification. Studio restored the previous release.';
  }
  previous=saved.previous?await check(saved.previous):null;
  if(!current){current=previous;previous=null;}
  if(!current||compareVersions(current.version,baseVersion)<0){
    current=basePatch?await stagePatch(basePatch,root,issuer):bundled;
    previous=null;
    if(current.version!==baseVersion)throw new Error('The original Studio release does not match the launcher.');
  }
  let rejected=versionPattern.test(saved.rejected??'')?saved.rejected:'';
  if(current.id!==saved.active){
    if(versionId.test(saved.active??'')&&compareVersions(saved.active.split('-')[0],current.version)>0)
      rejected=saved.active.split('-')[0];
    await writePointer(current,previous,rejected);
  }
  async function writePointer(active,prior,blocked){
    await atomicJSON(pointer,{active:active.id,previous:prior?.id??null,rejected:blocked});
  }
  async function install(file){
    const release=await stagePatch(file,root,issuer,{newerThan:pending?.version??current.version});
    await writePointer(release,current,'');
    pending=release;available=null;rejected='';
    return state();
  }
  async function locked(action){
    if(busy)throw new Error('Studio is already preparing an update.');
    busy=true;
    try{return await action();}finally{busy=false;}
  }
  function state(){return {version:current.version,pending:pending?.version??'',available:available?.version??'',online:!!feedURL,feedURL,
    previous:previous?.version??'',notice,editableFeed};}
  async function checkOnline(){
    if(!feedURL)throw new Error('This copy has no online update address.');
    const found=await fetchFeed(feedURL,issuer);
    available=compareVersions(found.version,pending?.version??current.version)>0&&found.version!==rejected?found:null;
    return state();
  }
  async function download(){
    if(!available)throw new Error('Check for an update first.');
    const selected=available;
    const temp=join(profile,'.download-'+randomUUID()+'.dmspatch');
    try{
      await downloadPatch(selected,temp);
      const {manifest}=await readHeader(temp,issuer);
      if(manifest.version!==selected.version)throw new Error('The update version does not match its listing.');
      return await install(temp);
    }finally{await rm(temp,{force:true}).catch(()=>{});}
  }
  return {current,state,
    install:file=>locked(()=>install(file)),
    setFeedURL:value=>locked(async()=>{
      if(!editableFeed)throw new Error('Choose an update channel to change the address.');
      const url=value?httpsURL(value):'';
      await atomicJSON(feedFile,{url});
      feedURL=url;available=null;
      return state();
    }),
    checkOnline:()=>locked(checkOnline),
    download:()=>locked(download),
    autoStage:()=>locked(async()=>{
      if(!feedURL||pending)return state();
      await checkOnline();
      return available?download():state();
    }),
    restorePrevious:()=>locked(async()=>{
      if(pending)throw new Error('Restart to finish the pending update first.');
      if(!previous)throw new Error('A previous Studio version is unavailable.');
      await writePointer(previous,null,current.version);pending=previous;previous=null;rejected=current.version;available=null;
      return state();
    }),
  };
}
module.exports={launcherApi,compareVersions,httpsURL,digestFile,makeReleaseTemplate,readReleaseTemplate,writePatch,readHeader,stagePatch,
  makeFeed,fetchFeed,downloadPatch,openReleases,releaseFiles,templateFormat,limit};
