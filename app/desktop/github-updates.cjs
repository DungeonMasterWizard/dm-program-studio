'use strict';
const {createHash,randomUUID}=require('node:crypto');
const fs=process.versions.electron?require('original-fs'):require('node:fs');
const {mkdir,mkdtemp,writeFile,rename,rm}=fs.promises;
const {join,dirname}=require('node:path');
const {atomicJSON,readSmall}=require('./local-files.cjs');
const {compareVersions,downloadPatch,limit,readReleaseTemplate,releaseFiles,templateFormat}=require('./releases.cjs');
const {product}=require('./signatures.cjs');

const repository='DungeonMasterWizard/dm-program-studio';
const listing='https://api.github.com/repos/'+repository+'/releases/latest';
const versionPattern=/^(?:0|[1-9]\d{0,4})(?:\.(?:0|[1-9]\d{0,4})){2}$/;
const releaseId=/^\d{1,5}\.\d{1,5}\.\d{1,5}-[0-9a-f]{24}$/;
const feedName=version=>'DM_Program_Studio_Update_'+version+'.dmsrelease';

async function githubRelease(currentVersion){
  const response=await fetch(listing,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000),
    headers:{Accept:'application/vnd.github+json'}});
  if(response.status===404)return null;
  if(!response.ok||!response.body)throw new Error('GitHub could not check for updates. Try again later.');
  const decoder=new TextDecoder();
  let body='',size=0;
  for await(const chunk of response.body){
    size+=chunk.byteLength;
    if(size>1024*1024)throw new Error('The GitHub release listing is too large.');
    body+=decoder.decode(chunk,{stream:true});
  }
  const release=JSON.parse(body+decoder.decode());
  const version=typeof release.tag_name==='string'&&release.tag_name.startsWith('v')?release.tag_name.slice(1):'';
  if(release.draft||release.prerelease||!versionPattern.test(version)||compareVersions(version,currentVersion)<=0)return null;
  const name=feedName(version),url='https://github.com/'+repository+'/releases/download/v'+version+'/'+name;
  const asset=Array.isArray(release.assets)?release.assets.find(item=>item?.name===name):null;
  if(!asset)return null;
  if(asset.state!=='uploaded'||asset.browser_download_url!==url||!/^sha256:[0-9a-f]{64}$/.test(asset.digest??'')||
    !Number.isSafeInteger(asset.size)||asset.size<1||asset.size>limit+65536)
    throw new Error('The GitHub release is missing verified update asset metadata.');
  return {version,url,bytes:asset.size,sha256:asset.digest.slice(7)};
}

async function stageGitHubRelease(root,asset){
  await mkdir(root,{recursive:true});
  const id=asset.version+'-'+asset.sha256.slice(0,24);
  const target=join(root,id);
  const work=await mkdtemp(join(root,'.download-'));
  const archive=join(work,'payload.asar'),stage=join(work,'release');
  try {
    await downloadPatch(asset,archive);
    const {extractFile,statFile}=await import('@electron/asar');
    const header=statFile(archive,'release.json',false);
    if(!Number.isSafeInteger(header.size)||header.size<1||header.size>65536)throw new Error('The release manifest is invalid.');
    const manifestBytes=extractFile(archive,'release.json');
    const manifest=JSON.parse(manifestBytes.toString('utf8'));
    if(manifest.format!==templateFormat||manifest.product!==product||manifest.version!==asset.version)
      throw new Error('The release manifest does not match GitHub.');
    releaseFiles(manifest);
    await mkdir(stage);
    for(const item of manifest.files){
      const entry=statFile(archive,item.path,false);
      if(entry.link||entry.unpacked||entry.size!==item.bytes)throw new Error('The release file is invalid.');
      const bytes=extractFile(archive,item.path);
      if(bytes.length!==item.bytes||createHash('sha256').update(bytes).digest('hex')!==item.sha256)
        throw new Error('The release file failed verification.');
      const path=join(stage,...item.path.split('/'));
      await mkdir(dirname(path),{recursive:true});
      await writeFile(path,bytes,{flag:'wx',mode:0o600});
    }
    await writeFile(join(stage,'release.json'),manifestBytes,{flag:'wx',mode:0o600});
    await rename(target,join(work,'previous-copy')).catch(error=>{if(error.code!=='ENOENT')throw error;});
    await rename(stage,target);
    return {id,version:asset.version,folder:target};
  }finally{await rm(work,{recursive:true,force:true});}
}

async function openGithubUpdates(profile,baseVersion){
  const root=join(profile,'GitHub Releases'),pointer=join(profile,'github-update.json');
  const bundled={id:'bundled',version:baseVersion,folder:null};
  const resolve=async id=>{
    if(id==='bundled')return bundled;
    if(!releaseId.test(id??''))return null;
    try{
      const folder=join(root,id);
      const manifest=await readReleaseTemplate(folder,{verifyFiles:true});
      return id.startsWith(manifest.version+'-')&&compareVersions(manifest.version,baseVersion)>=0?
        {id,folder,version:manifest.version}:null;
    }catch{return null;}
  };
  let saved={};
  try{saved=JSON.parse(await readSmall(pointer,4096))??{};}catch{}
  let current=await resolve(saved.active),previous=await resolve(saved.previous);
  let rejected=versionPattern.test(saved.rejected??'')?saved.rejected:'';
  let available,pending,busy=false,notice='';
  async function save(next,prior,blocked=''){
    await atomicJSON(pointer,{active:next.id,previous:prior?.id??null,rejected:blocked});
  }
  if(!current){
    current=previous??bundled;
    previous=null;
    if(releaseId.test(saved.active??'')){
      notice='Studio restored the previous release after a verification failure.';
      rejected=saved.active.split('-')[0];
      await save(current,null,rejected);
    }
  }
  function state(){
    return {source:'github',version:current.version,previous:previous?.version??'',pending:pending?.version??'',
      available:available?.version??'',online:true,editableFeed:false,notice};
  }
  async function guarded(fn){
    if(busy)throw new Error('Studio is already preparing an update.');
    busy=true;
    try{return await fn();}finally{busy=false;}
  }
  async function checkAndStage(){
    if(pending)return state();
    const found=await githubRelease(current.version);
    available=found?.version!==rejected?found:null;
    if(available){
      const next=await stageGitHubRelease(root,available);
      await save(next,current);
      pending=next;available=null;
    }
    return state();
  }
  return {current,state,
    checkOnline:()=>guarded(checkAndStage),
    autoStage:()=>guarded(checkAndStage),
    restorePrevious:()=>guarded(async()=>{
      if(pending||!previous)throw new Error('A previous version is unavailable.');
      await save(previous,null,current.version);
      pending=previous;previous=null;available=null;
      return state();
    }),
  };
}
module.exports={openGithubUpdates,githubRelease,feedName};
