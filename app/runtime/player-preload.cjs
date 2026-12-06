'use strict';
const {contextBridge,ipcRenderer}=require('electron');

contextBridge.exposeInMainWorld('dmPlayerWindow',{
  state:()=>ipcRenderer.invoke('player-window:state'),
  command:action=>ipcRenderer.invoke('player-window:command',action),
  onChange:callback=>{
    const listener=(_event,state)=>callback(state);
    ipcRenderer.on('player-window:change',listener);
    return ()=>ipcRenderer.removeListener('player-window:change',listener);
  },
});
