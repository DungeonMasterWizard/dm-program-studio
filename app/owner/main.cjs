'use strict';
const {app,BrowserWindow,clipboard,dialog,ipcMain,net,protocol,session,shell}=require('electron');
const {mkdir,writeFile}=require('node:fs/promises');
const {dirname,join}=require('node:path');
const {pathToFileURL}=require('node:url');
const {issueLicense}=require('../desktop/signatures.cjs');
const {newVault,parseVault,unlockVault}=require('../desktop/issuer-vault.cjs');
const {atomicJSON,atomicText,readSmall}=require('../desktop/local-files.cjs');
const {readReleaseTemplate}=require('../desktop/releases.cjs');
const {channelFile,makeChannel}=require('../desktop/update-channel.cjs');

const home='dms-owner://issuer/';
const files=new Map([['/','index.html'],['/owner.css','owner.css'],['/owner.mjs','owner.mjs']]);
const root=dirname(__dirname);
let window,template,vaultFile,publicId='',busy=false,lastKey='',lastOutput='';
app.setName('DM Program Studio Owner');
protocol.registerSchemesAsPrivileged([{scheme:'dms-owner',privileges:{standard:true,secure:true,supportFetchAPI:true}}]);

async function vault(){
  return JSON.parse(await readSmall(vaultFile,8192));
}
const report=async()=>({issuerId:publicId,release:(await readReleaseTemplate(template)).version});
function bind(name,handler){
  ipcMain.handle('owner:'+name,async(event,data)=>{
    if(event.sender!==window?.webContents||event.senderFrame!==event.sender.mainFrame||event.senderFrame.url!==home)
      return {error:'Open the Owner window.'};
    if(busy) return {error:'Wait for the current owner action to finish.'};
    busy=true;
    try{return {value:await handler(data)};}catch(error){return {error:error.message};}
    finally{busy=false;}
  });
}
const save=options=>dialog.showSaveDialog(window,options);
const select=options=>dialog.showOpenDialog(window,options);
async function chooseFolder(title){
  const result=await select({title,properties:['openDirectory','createDirectory']});
  return result.canceled?'':result.filePaths[0];
}

async function start(){
  const {buildCustomerRelease,buildUpdateRelease}=await import('./package.mjs');
  const {prepareBatch,publishGitHub,releaseDestination}=await import('./publish.mjs');
  const ownerData=app.getPath('userData');
  await mkdir(ownerData,{recursive:true});
  vaultFile=join(ownerData,'studio-issuer.dmissuer');
  template=app.isPackaged?join(process.resourcesPath,'Release Template'):join(root,'..','dist','Release Template');
  try{publicId=parseVault(await vault()).issuer.id;}
  catch(error){if(error.code!=='ENOENT')throw error;}
  session.defaultSession.setPermissionRequestHandler((_contents,_permission,callback)=>callback(false));
  session.defaultSession.setPermissionCheckHandler(()=>false);
  protocol.handle('dms-owner',request=>{
    const url=new URL(request.url),file=files.get(url.pathname);
    if(url.host!=='issuer'||request.method!=='GET'||!file)return new Response('Not found',{status:404});
    return net.fetch(pathToFileURL(join(__dirname,'client',file)).href);
  });
  bind('state',report);
  bind('create',async passphrase=>{
    if(publicId)throw new Error('An issuer is already set up.');
    const created=await newVault(passphrase);
    await writeFile(vaultFile,JSON.stringify(created,null,2)+'\n',{flag:'wx',mode:0o600});
    publicId=created.issuer.id;
    return report();
  });
  bind('restore',async passphrase=>{
    if(publicId)throw new Error('This owner account already has an issuer.');
    const result=await select({title:'Open your encrypted Studio issuer backup',properties:['openFile'],
      filters:[{name:'Studio issuer backup',extensions:['dmissuer']}]});
    if(result.canceled)return report();
    const backup=JSON.parse(await readSmall(result.filePaths[0],8192));
    const {issuer}=await unlockVault(backup,passphrase);
    await writeFile(vaultFile,JSON.stringify(backup,null,2)+'\n',{flag:'wx',mode:0o600});
    publicId=issuer.id;
    return report();
  });
  bind('backup',async()=>{
    const data=await vault();
    const result=await save({title:'Save an encrypted issuer backup',defaultPath:'Studio-Issuer-'+publicId.slice(0,12)+'.dmissuer',
      filters:[{name:'Studio issuer backup',extensions:['dmissuer']}]});
    if(result.canceled)return '';
    await atomicJSON(result.filePath,data);
    return result.filePath;
  });
  bind('issue',async ({request,label,passphrase})=>{
    lastKey='';
    const {issuer,privateKey}=await unlockVault(await vault(),passphrase);
    lastKey=issueLicense({request,label},issuer,privateKey);
    return lastKey;
  });
  bind('copy-key',()=>{
    if(!lastKey)throw new Error('Create an activation key first.');
    clipboard.writeText(lastKey);
    return true;
  });
  bind('save-key',async()=>{
    if(!lastKey)throw new Error('Create an activation key first.');
    const result=await save({title:'Save the activation key',defaultPath:'DM-Program-Studio.dmslicense',
      filters:[{name:'Studio activation key',extensions:['dmslicense']}]});
    if(result.canceled)return '';
    await atomicText(result.filePath,lastKey+'\n');
    return result.filePath;
  });
  bind('template',async()=>{
    const chosen=await chooseFolder('Choose a Studio Release Template folder');
    if(!chosen)return report();
    await readReleaseTemplate(chosen,{verifyFiles:true});
    template=chosen;
    return report();
  });
  bind('build',async ({passphrase,feedURL})=>{
    const {issuer,privateKey}=await unlockVault(await vault(),passphrase);
    const {version}=await readReleaseTemplate(template);
    const result=await save({title:'Save the customer Windows ZIP',defaultPath:'DM_Program_Studio_Client_'+version+'_Windows_x64.zip',
      filters:[{name:'Windows ZIP',extensions:['zip']}]});
    if(result.canceled)return null;
    const out=await buildCustomerRelease({template,target:result.filePath,feedURL,issuer,privateKey,
      runtime:dirname(process.execPath),exe:process.execPath,launcher:join(root,'launcher'),desktopModules:join(root,'desktop'),
      icon:join(root,'studio.ico'),guide:join(root,'CUSTOMER_START_HERE.txt')});
    lastOutput=out.path;
    return out;
  });
  bind('patch',async ({passphrase,downloadURL})=>{
    const {issuer,privateKey}=await unlockVault(await vault(),passphrase);
    const targetParent=await chooseFolder('Choose where to save the signed update');
    if(!targetParent)return null;
    const out=await buildUpdateRelease({template,targetParent,downloadURL,issuer,privateKey});
    lastOutput=out.patch;
    return out;
  });
  bind('save-channel',async destination=>{
    const {feedURL}=releaseDestination(destination);
    const result=await save({title:'Save the channel file for Studio users',defaultPath:channelFile,
      filters:[{name:'Studio Update Channel',extensions:['json']}]});
    if(result.canceled)return null;
    await atomicJSON(result.filePath,makeChannel(feedURL,parseVault(await vault()).issuer));
    lastOutput=result.filePath;
    return {feedURL};
  });
  bind('batch',async ({destination,passphrase,publish})=>{
    const target=releaseDestination(destination);
    if(publish&&!target.repo)throw new Error('Use OWNER/REPOSITORY for direct GitHub publishing.');
    const {issuer,privateKey}=await unlockVault(await vault(),passphrase);
    const targetParent=await chooseFolder('Choose a folder for the signed batch and channel file');
    if(!targetParent)return null;
    const batch=await prepareBatch({template,targetParent,destination,issuer,privateKey});
    lastOutput=batch.patch;
    if(publish){
      try{await publishGitHub(batch);}
      catch(error){return {...batch,error:error.message};}
    }
    return {...batch,published:!!publish};
  });
  bind('show-output',()=>{if(lastOutput)shell.showItemInFolder(lastOutput);});
  window=new BrowserWindow({width:960,height:850,minWidth:630,minHeight:630,show:false,backgroundColor:'#141921',
    webPreferences:{preload:join(__dirname,'preload.cjs'),contextIsolation:true,sandbox:true,nodeIntegration:false,devTools:false}});
  window.removeMenu();
  window.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  window.webContents.on('will-navigate',event=>event.preventDefault());
  window.on('closed',()=>{window=null;app.quit();});
  window.once('ready-to-show',()=>window.show());
  await window.loadURL(home);
}
if(!app.requestSingleInstanceLock())app.quit();
else{
  app.on('second-instance',()=>{if(window){if(window.isMinimized())window.restore();window.focus();}});
  app.whenReady().then(start).catch(error=>{dialog.showErrorBox('DM Program Studio Owner',error.message);app.quit();});
}
