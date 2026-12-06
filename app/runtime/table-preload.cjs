'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('dmTableDesktop',{
  copy:text=>ipcRenderer.invoke('dm-table:copy',text),
  paste:()=>ipcRenderer.invoke('dm-table:paste'),
  rules:url=>ipcRenderer.invoke('dm-table:rules',url),
});
