'use strict';
const {app,BrowserWindow,clipboard,dialog,ipcMain,net,protocol,session}=require('electron');
const {mkdirSync,rmSync}=require('node:fs');
const {mkdtemp}=require('node:fs/promises');
const {dirname,join}=require('node:path');
const {pathToFileURL}=require('node:url');
const {createActivation}=require('./desktop/activation.cjs');
const {readSmall}=require('./desktop/local-files.cjs');
const {readIssuer}=require('./desktop/signatures.cjs');
const {httpsURL,openReleases}=require('./desktop/releases.cjs');

const activationHome='dms-activation://studio/';
let splash=null,opening=false,studioOpened=false,activation,settings,profile,resources;
app.setName('DM Program Studio');
protocol.registerSchemesAsPrivileged(['dms-activation','studio-app'].map(scheme=>({scheme,privileges:{standard:true,secure:true,supportFetchAPI:true,codeCache:true}})));
const publicFiles=new Map([['/','index.html'],['/activation.css','activation.css'],['/activation.mjs','activation.mjs']]);

function prepareProfile(){
  resources=app.isPackaged?process.resourcesPath:join(__dirname,'..');
  profile=app.isPackaged?join(dirname(process.execPath),'Studio Data'):app.getPath('userData');
  mkdirSync(profile,{recursive:true});
  app.setPath('userData',profile);app.setPath('sessionData',profile);
}
function bind(name,handler){
  ipcMain.handle('activation:'+name,async(event,data)=>{
    if(event.sender!==splash?.webContents||event.senderFrame!==event.sender.mainFrame||event.senderFrame.url!==activationHome)
      return {error:'Use the Studio activation window.'};
    try{return {value:await handler(data)};}
    catch(error){return {error:error.message};}
  });
}
async function startStudio(){
  const updates=await openReleases({profile,basePatch:join(resources,'studio-release.dmspatch'),issuer:settings.issuer,
    baseVersion:settings.baseVersion,feedURL:settings.feedURL});
  const release=updates.current;
  let extracted;
  try{
    const {extractAll}=await import('@electron/asar');
    extracted=await mkdtemp(join(app.getPath('temp'),'dms-runtime-'));
    extractAll(join(release.folder,'studio.asar'),extracted);
    app.once('will-quit',()=>{try{rmSync(extracted,{recursive:true,force:true,maxRetries:1});}catch{}});
    const module=require(join(extracted,'main.cjs'));
    await module.startStudio({templates:join(release.folder,'templates'),license:activation.active,updates});
    studioOpened=true;
    if(splash&&!splash.isDestroyed())splash.close();
  }catch(error){
    if(extracted)try{rmSync(extracted,{recursive:true,force:true});}catch{}
    if(updates.state().previous){
      await updates.restorePrevious();
      dialog.showErrorBox('Studio update restored','The updated Studio could not start. Studio will reopen the previous release.');
      app.relaunch();app.exit(0);
    }else throw error;
  }
}
function showActivation(){
  protocol.handle('dms-activation',request=>{
    const url=new URL(request.url),file=publicFiles.get(url.pathname);
    if(url.host!=='studio'||request.method!=='GET'||!file)return new Response('Not found',{status:404});
    return net.fetch(pathToFileURL(join(__dirname,'client',file)).href);
  });
  bind('state',()=>({request:activation.request,notice:activation.notice,issuer:settings.issuer.id.slice(0,16)}));
  bind('copy',()=>clipboard.writeText(activation.request));
  bind('choose',async()=>{
    const chosen=await dialog.showOpenDialog(splash,{title:'Open a Studio activation key',properties:['openFile'],
      filters:[{name:'Studio activation key',extensions:['dmslicense','txt']}]});
    return chosen.canceled?'':readSmall(chosen.filePaths[0],3800);
  });
  bind('activate',async value=>{
    if(opening)throw new Error('Studio is already opening.');
    opening=true;
    try{await activation.activate(value);await startStudio();return true;}
    finally{opening=false;if(!splash&&!studioOpened)app.quit();}
  });
  splash=new BrowserWindow({width:680,height:600,minWidth:500,minHeight:500,backgroundColor:'#151a22',show:false,
    webPreferences:{preload:join(__dirname,'preload.cjs'),contextIsolation:true,sandbox:true,nodeIntegration:false,devTools:false}});
  splash.removeMenu();
  splash.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  splash.webContents.on('will-navigate',event=>event.preventDefault());
  splash.once('ready-to-show',()=>splash.show());
  splash.on('closed',()=>{splash=null;if(!opening&&!studioOpened)app.quit();});
  return splash.loadURL(activationHome);
}
async function ready(){
  const value=JSON.parse(await readSmall(join(__dirname,'launcher.json'),8000));
  settings={issuer:readIssuer(value.issuer),baseVersion:value.baseVersion,feedURL:value.feedURL?httpsURL(value.feedURL):''};
  session.defaultSession.setPermissionRequestHandler((_contents,_permission,callback)=>callback(false));
  session.defaultSession.setPermissionCheckHandler(()=>false);
  activation=await createActivation({folder:profile,issuer:settings.issuer});
  if(activation.active)await startStudio();else await showActivation();
}
try{
  prepareProfile();
  if(!app.requestSingleInstanceLock())app.quit();
  else{
    app.on('second-instance',()=>{
      const win=BrowserWindow.getAllWindows().at(-1);
      if(win){if(win.isMinimized())win.restore();win.focus();}
    });
    app.whenReady().then(ready).catch(error=>{dialog.showErrorBox('DM Program Studio',error.message);app.quit();});
  }
}catch{dialog.showErrorBox('DM Program Studio','Extract the complete Studio folder to a writable location, then reopen the executable.');app.quit();}
