'use strict';
const {contextBridge,ipcRenderer}=require('electron');
const actions=['state','create','restore','backup','issue','copy-key','save-key','template','build','patch','save-channel','batch','show-output'];
contextBridge.exposeInMainWorld('owner',Object.fromEntries(actions.map(name=>[name,data=>ipcRenderer.invoke('owner:'+name,data)])));
