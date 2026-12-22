'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('dmTableDesktop',{
  renderCharacter:input=>ipcRenderer.invoke('dm-table:render',input),
  cancelCharacterRender:()=>ipcRenderer.invoke('dm-table:cancel-render'),
  copy:text=>ipcRenderer.invoke('dm-table:copy',text),
  paste:()=>ipcRenderer.invoke('dm-table:paste'),
  rules:url=>ipcRenderer.invoke('dm-table:rules',url),
});
