'use strict';
const {clipboard,ipcMain,shell}=require('electron');

const ruleLinks=new Set([
  'https://www.dndbeyond.com/srd','https://sw5e.com/rules/phb',
  'https://stargatetherpg.com/files/file/74-stargate-sg-1-roleplaying-game-core-rulebook/',
  'https://archon-studio.com/downloads/starcraft-tabletop-miniatures-game',
  'https://cubicle7games.com/warhammer-40k-wrath-glory','https://2e.aonprd.com/',
  'https://creativecommons.org/licenses/by/4.0/legalcode',
]);
function registerTableIPC(getWindow,home) {
  function fromDM(event) {
    const contents=getWindow()?.webContents;
    if(!contents||event.sender!==contents||event.senderFrame!==contents.mainFrame||event.senderFrame?.url!==home)
      throw new Error('DM console required.');
  }
  require('./character-render.cjs').registerCharacterRender(ipcMain,fromDM,getWindow);
  ipcMain.handle('dm-table:copy',(event,value)=>{
    fromDM(event);
    if(typeof value!=='string'||value.length>80_000_000)throw new Error('Clipboard item too large.');
    clipboard.writeText(value);
  });
  ipcMain.handle('dm-table:paste',event=>{fromDM(event);return clipboard.readText();});
  ipcMain.handle('dm-table:rules',(event,url)=>{
    fromDM(event);
    if(!ruleLinks.has(url))throw new Error('Rulebook link unavailable.');
    return shell.openExternal(url);
  });
}
module.exports={registerTableIPC};
