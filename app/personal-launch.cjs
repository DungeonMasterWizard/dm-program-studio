'use strict';
const {app,BrowserWindow,dialog,protocol}=require('electron');
const {mkdirSync,rmSync}=require('node:fs');
const {mkdtemp}=require('node:fs/promises');
const {dirname,join}=require('node:path');
const {openPersonalUpdates}=require('./desktop/update-channel.cjs');

app.setName('DM Program Studio');
protocol.registerSchemesAsPrivileged([{scheme:'studio-app',privileges:{
  standard:true,secure:true,supportFetchAPI:true,codeCache:true
}}]);

function showError(error) {
  dialog.showErrorBox('DM Program Studio',error?.message??String(error));
  app.quit();
}

async function launch(profile,templates){
  const updates=await openPersonalUpdates(profile,require('./package.json').version,{github:app.isPackaged});
  const release=updates.current;
  if(!release?.folder)return require('./main.cjs').startStudio({templates,personal:true,updates});
  const {extractAll}=await import('@electron/asar');
  const extracted=await mkdtemp(join(app.getPath('temp'),'dms-runtime-'));
  const cleanup=()=>{try{rmSync(extracted,{recursive:true,force:true,maxRetries:1});}catch{}};
  app.once('will-quit',cleanup);
  try{
    extractAll(join(release.folder,'studio.asar'),extracted);
    await require(join(extracted,'main.cjs')).startStudio({templates:join(release.folder,'templates'),personal:true,updates});
  }catch(error){
    cleanup();
    if(!updates.state().previous)throw error;
    await updates.restorePrevious();
    dialog.showErrorBox('Studio update restored','The updated Studio could not start. Studio will reopen the previous release.');
    app.relaunch();app.exit(0);
  }
}

try {
  const data=app.isPackaged&&process.platform==='win32'?
    join(dirname(process.execPath),'Studio Data'):app.getPath('userData');
  mkdirSync(data,{recursive:true});
  app.setPath('userData',data);
  app.setPath('sessionData',data);
  if(!app.requestSingleInstanceLock())app.quit();
  else{
    app.on('second-instance',()=>{
      const window=BrowserWindow.getAllWindows()[0];
      if(window){if(window.isMinimized())window.restore();window.focus();}
    });
    const templates=app.isPackaged?join(process.resourcesPath,'templates'):join(__dirname,'templates');
    app.whenReady().then(()=>launch(data,templates)).catch(showError);
  }
} catch(error) {
  showError(error);
}
