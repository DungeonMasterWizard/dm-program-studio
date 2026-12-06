'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('activation',{
  state:()=>ipcRenderer.invoke('activation:state'),
  copy:()=>ipcRenderer.invoke('activation:copy'),
  choose:()=>ipcRenderer.invoke('activation:choose'),
  activate:key=>ipcRenderer.invoke('activation:activate',key),
});
