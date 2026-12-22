'use strict';
const {contextBridge,ipcRenderer}=require('electron');

contextBridge.exposeInMainWorld('studio',{
  platform:process.platform,
  openProject:()=>ipcRenderer.invoke('studio:open'),
  openDMFolder:()=>ipcRenderer.invoke('studio:open-dm'),
  saveProject:project=>ipcRenderer.invoke('studio:save',project),
  saveMissionPack:pack=>ipcRenderer.invoke('studio:pack',pack),
  exportProgram:project=>ipcRenderer.invoke('studio:export',project),
  showOutput:()=>ipcRenderer.invoke('studio:output'),
  listModels:port=>ipcRenderer.invoke('studio:models',port),
  generate:input=>ipcRenderer.invoke('studio:generate',input),
  cancelGeneration:()=>ipcRenderer.invoke('studio:cancel'),
  about:()=>ipcRenderer.invoke('studio:about'),
  updates:()=>ipcRenderer.invoke('studio:updates'),
  chooseUpdateChannel:()=>ipcRenderer.invoke('studio:choose-channel'),
  onUpdateReady:callback=>{ipcRenderer.on('studio:update-ready',(_event,version)=>callback(version));},
  checkUpdate:()=>ipcRenderer.invoke('studio:check-update'),
  updateAddress:value=>ipcRenderer.invoke('studio:update-address',value),
  downloadUpdate:()=>ipcRenderer.invoke('studio:download-update'),
  applyPatch:()=>ipcRenderer.invoke('studio:apply-patch'),
  restoreVersion:()=>ipcRenderer.invoke('studio:restore-version'),
  restart:()=>ipcRenderer.invoke('studio:restart'),
});

contextBridge.exposeInMainWorld('dmTableDesktop',{
  renderCharacter:input=>ipcRenderer.invoke('dm-table:render',input),
  cancelCharacterRender:()=>ipcRenderer.invoke('dm-table:cancel-render'),
  copy:text=>ipcRenderer.invoke('dm-table:copy',text),
  paste:()=>ipcRenderer.invoke('dm-table:paste'),
  rules:url=>ipcRenderer.invoke('dm-table:rules',url),
});
