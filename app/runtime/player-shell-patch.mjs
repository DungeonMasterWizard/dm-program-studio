export function patchPlayerShell(source) {
  const start=source.indexOf('function installPlayerControls(win) {');
  const end=source.indexOf('function createWindow(player = false) {',start);
  if(start<0||end<0)throw new Error('This player shell does not match the supported template.');
  return (source.slice(0,start)+source.slice(end))
    .replace('BrowserWindow, dialog, net,','BrowserWindow, dialog, ipcMain, net,')
    .replace("const {pathToFileURL} = require('node:url');","const {pathToFileURL} = require('node:url');\nconst {installPlayerWindowControls,registerPlayerWindowIPC} = require('./player-window.cjs');")
    .replace("const playerCommandURL = playerURL + '&command=';\n","")
    .replace('    frame:!player,','    frame:!player,fullscreenable:true,')
    .replace('devTools:!app.isPackaged},',"devTools:!app.isPackaged,\n      ...(player?{preload:path.join(__dirname,'player-preload.cjs')}:{})},")
    .replace('if (player) installPlayerControls(win);','if (player) installPlayerWindowControls(win,playerURL,screen);')
    .replace('    mainWindow=createWindow();','    registerPlayerWindowIPC(ipcMain);\n    mainWindow=createWindow();');
}
