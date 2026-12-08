'use strict';
const {app,BrowserWindow,dialog,ipcMain,Menu,net,protocol,session,shell,nativeImage}=require('electron');
const {mkdir,mkdtemp,rm,writeFile}=require('node:fs/promises');
const {dirname,join,relative,resolve,isAbsolute}=require('node:path');
const {pathToFileURL}=require('node:url');
const {registerTableIPC}=require('./runtime/table-ipc.cjs');

const home='studio-app://studio/';
const client=join(__dirname,'client');
let window, generation, exportBusy=false, output, licensing;
const isMac=process.platform==='darwin';
function serve(request) {
  try {
    const url=new URL(request.url);
    if(request.method!=='GET'||url.origin!=='null'&&url.origin!==home.slice(0,-1)||url.protocol!=='studio-app:'||url.host!=='studio')
      return new Response('Not found',{status:404});
    const path=resolve(client,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
    const name=relative(client,path);
    if(!name||name.startsWith('..')||isAbsolute(name)||name.includes(':'))return new Response('Not found',{status:404});
    return net.fetch(pathToFileURL(path).href).catch(()=>new Response('Not found',{status:404}));
  } catch {return new Response('Not found',{status:404});}
}
function bind(name,handler) {
  ipcMain.handle('studio:'+name,async(event,input)=>{
    if(event.sender!==window?.webContents||event.senderFrame!==event.sender.mainFrame||event.senderFrame.url!==home)
      return {error:'This command belongs to the Studio window.'};
    if(!licensing)return {error:'Activate DM Program Studio first.'};
    try{return {value:await handler(input)};}
    catch(error){return {error:error?.message??'The command did not complete.'};}
  });
}
const selectFile=options=>dialog.showOpenDialog(window,options);
const chooseSave=options=>dialog.showSaveDialog(window,options);

function singleIcon(png) {
  const head=Buffer.alloc(22);
  head.writeUInt16LE(1,2);head.writeUInt16LE(1,4);
  head.writeUInt16LE(1,10);head.writeUInt16LE(32,12);
  head.writeUInt32LE(png.length,14);head.writeUInt32LE(22,18);
  return Buffer.concat([head,png]);
}

async function startStudio({templates,license,updates,personal=false}) {
  if(!personal&&(!license||!updates))throw new Error('The Studio launcher is required.');
  licensing=true;

  const {atomicJSON,exportPortable,importDMFolder,readStudioProject}=await import('./runtime/program-package.mjs');
  const {MAX_FILE_BYTES,normalizeProject,slug,TEMPLATES}=await import('./client/project.mjs');
  const ollama=await import('./ollama.mjs');
  session.defaultSession.setPermissionRequestHandler((_contents,_permission,callback)=>callback(false));
  session.defaultSession.setPermissionCheckHandler(()=>false);
  protocol.handle('studio-app',serve);
  registerTableIPC(()=>window,home);
  bind('open',async()=>{
    const result=await selectFile({title:'Open Studio project',properties:['openFile'],filters:[{name:'Studio project',extensions:['json']}]});
    return result.canceled?null:readStudioProject(result.filePaths[0]);
  });
  bind('open-dm',async()=>{
    const result=await selectFile(isMac?
      {title:'Select the DM app or export folder',properties:['openFile','openDirectory']}:
      {title:'Select the DM program folder',properties:['openDirectory']});
    return result.canceled?null:importDMFolder(result.filePaths[0]);
  });
  bind('save',async raw=>{
    const project=normalizeProject(raw);
    const result=await chooseSave({title:'Save Studio project',defaultPath:slug(project.product)+'.dmstudio.json',filters:[{name:'Studio project',extensions:['json']}]});
    if(result.canceled)return null;
    await atomicJSON(result.filePath,project);
    return result.filePath;
  });
  bind('pack',async input=>{
    if(!Object.values(TEMPLATES).some(base=>input?.pack?.format===base.pack)||input.pack.version!==1||JSON.stringify(input.pack).length>MAX_FILE_BYTES)
      throw new Error('Invalid Mission Pack.');
    const result=await chooseSave({title:'Save Mission Pack',defaultPath:slug(input.pack.mission?.title)+
      '.'+Object.values(TEMPLATES).find(base=>base.pack===input.pack.format).suffix,filters:[{name:'Mission Pack',extensions:['json']}]});
    if(result.canceled)return null;
    await atomicJSON(result.filePath,input.pack);
    return result.filePath;
  });
  bind('export',async payload=>{
    if(!isMac&&(!['win32','linux'].includes(process.platform)||process.arch!=='x64'))
      throw new Error('Open Studio on macOS, Windows x64 or Linux x64 to export an app.');
    if(exportBusy)throw new Error('A build is already in progress.');
    exportBusy=true;
    let iconFolder;
    try{
      const result=await selectFile({title:'Where should the new program folder go?',properties:['openDirectory','createDirectory']});
      if(result.canceled)return null;
      const project=normalizeProject(payload?.project);
      const asset=project.assets.find(item=>item.id===project.logo);
      let iconPng,iconOverride;
      if(asset||project.tableTheme?.logo){
        const logo=project.tableTheme?.logo?nativeImage.createFromDataURL(project.tableTheme.logo):nativeImage.createFromBuffer(Buffer.from(asset.data,'base64'));
        if(!logo.isEmpty()){
          iconPng=logo.resize({width:256,height:256,quality:'best'}).toPNG();
          if(process.platform==='win32'){
            iconFolder=await mkdtemp(join(app.getPath('temp'),'dm-studio-icon-'));
            iconOverride=join(iconFolder,'logo.ico');
            await writeFile(iconOverride,singleIcon(iconPng));
          }
        }
      }
      const runtime=isMac?resolve(process.resourcesPath,'..','..'):dirname(process.execPath);
      output=await exportPortable({payload:{...payload,project},templates,media:join(client,'media'),runtime,
        platform:process.platform,exe:process.execPath,targetParent:result.filePaths[0],iconOverride,iconPng});
      return output;
    } finally {
      exportBusy=false;
      if(iconFolder)await rm(iconFolder,{recursive:true,force:true});
    }
  });
  bind('output',()=>{if(output)shell.showItemInFolder(output.application);return !!output;});
  bind('models',port=>ollama.listModels(port));
  bind('generate',async input=>{
    if(generation)throw new Error('A local generation is already running.');
    generation=new AbortController();
    try{return await ollama.localDraft(input,generation);}finally{generation=null;}
  });
  bind('cancel',()=>{generation?.abort();return true;});
  bind('about',()=>personal?{version:updates?.state().version??require('./package.json').version,personal:true}:
    {version:updates.state().version,licenseLabel:license.label});
  if(updates){
    bind('updates',()=>updates.state());
    bind('check-update',()=>updates.checkOnline());
    bind('update-address',value=>updates.setFeedURL(typeof value==='string'?value.trim():''));
    if(updates.download)bind('download-update',()=>updates.download());
    if(updates.install)bind('apply-patch',async()=>{
      const result=await selectFile({title:'Open a signed Studio update',properties:['openFile'],filters:[{name:'Studio update',extensions:['dmspatch']}]});
      return result.canceled?updates.state():updates.install(result.filePaths[0]);
    });
    bind('restore-version',()=>updates.restorePrevious());
    if(updates.saveChannel)bind('choose-channel',async()=>{
      const {readChannel}=require('./desktop/update-channel.cjs');
      const result=await selectFile({title:'Open your Studio Update Channel file',properties:['openFile'],
        filters:[{name:'Studio Update Channel',extensions:['json']}]});
      if(result.canceled)return updates.state();
      const channel=await readChannel(result.filePaths[0]);
      const confirm=await dialog.showMessageBox(window,{type:'question',message:'Connect to this update channel?',
        detail:'Choose a channel file you received directly from the Studio publisher.\n\n'+channel.feedURL+
          '\nSigning key '+channel.issuer.id.slice(0,16),
        buttons:['Cancel','Connect'],defaultId:0,cancelId:0});
      return confirm.response===1?updates.saveChannel(channel):updates.state();
    });
    bind('restart',()=>{
      const state=updates.state();
      if(!state.pending&&!state.channelChanged)throw new Error('An update is not ready.');
      setTimeout(()=>{app.relaunch();app.quit();},150);
      return true;
    });
  }

  window=new BrowserWindow({
    width:1480,height:960,minWidth:840,minHeight:620,backgroundColor:'#10151b',show:false,
    icon:join(__dirname,'icon.png'),webPreferences:{preload:join(__dirname,'preload.cjs'),contextIsolation:true,sandbox:true,nodeIntegration:false,devTools:!app.isPackaged},
  });
  if(isMac)Menu.setApplicationMenu(Menu.buildFromTemplate([{role:'appMenu'},{role:'editMenu'},{role:'windowMenu'}]));
  else window.removeMenu();
  window.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  window.webContents.on('will-navigate',event=>event.preventDefault());
  window.webContents.on('will-redirect',event=>event.preventDefault());
  window.once('ready-to-show',()=>window.show());
  await window.loadURL(home);
  if(updates?.autoStage&&updates.state().online){
    async function check(){
      try{
        const found=await updates.autoStage();
        if(found.pending&&!window.isDestroyed())window.webContents.send('studio:update-ready',found.pending);
      }catch{
        // Background failures leave Studio open. Manual checks display the server error.
      }
    }
    const startup=setTimeout(check,5000),interval=setInterval(check,6*60*60*1000);
    window.once('closed',()=>{clearTimeout(startup);clearInterval(interval);});
  }
  window.on('closed',()=>{generation?.abort();app.quit();});
}
module.exports={startStudio};
