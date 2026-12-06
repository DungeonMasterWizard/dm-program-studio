'use strict';
const {app, BrowserWindow, dialog, net, protocol, screen, session} = require('electron');
const path = require('node:path');
const {mkdirSync} = require('node:fs');
const {pathToFileURL} = require('node:url');

app.setName('Stargate: Andromeda DM');

const host = 'ether';
const home = 'ether-app://ether/';
const playerURL = home + '?view=player';
const playerCommandURL = playerURL + '&command=';
const contentDir = path.join(__dirname, 'client');
let mainWindow;
let playerWindow;

protocol.registerSchemesAsPrivileged([{scheme:'ether-app',privileges:{
  standard:true, secure:true, supportFetchAPI:true, codeCache:true,
}}]);

function isAppURL(raw) {
  try {
    const url = new URL(raw);
    return url.protocol === 'ether-app:' && url.hostname === host && !url.username && !url.password && !url.port;
  } catch {
    return false;
  }
}

function handleResource(request) {
  if (request.method !== 'GET' || !isAppURL(request.url)) return new Response('Not found', {status:404});
  let name;
  try {
    name = decodeURIComponent(new URL(request.url).pathname);
  } catch {
    return new Response('Invalid path', {status:400});
  }
  const file = path.resolve(contentDir, name === '/' ? 'index.html' : '.' + name);
  const relative = path.relative(contentDir,file);
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative) || relative.includes(':')) return new Response('Not found', {status:404});
  return net.fetch(pathToFileURL(file).href).catch(()=>new Response('Not found', {status:404}));
}

function installPlayerControls(win) {
  const contents = win.webContents;
  let windowed;

  function updateFullscreenLayout() {
    if (contents.isDestroyed() || contents.getURL() !== playerURL) return;
    const script = windowed
      ? 'document.documentElement.classList.add("immersive")'
      : 'document.documentElement.classList.remove("immersive")';
    void contents.executeJavaScript(script).catch(()=>{});
  }

  function restoreWindow() {
    if (!windowed) return;
    const {bounds,maximized} = windowed;
    windowed = undefined;
    win.setResizable(true);
    win.setBounds(bounds);
    win.setAlwaysOnTop(false);
    if (maximized) win.maximize();
    updateFullscreenLayout();
  }

  function toggleFullscreen() {
    if (windowed) {
      restoreWindow();
      return;
    }
    const display = screen.getDisplayMatching(win.getBounds());
    windowed = {bounds:win.getNormalBounds(),maximized:win.isMaximized()};
    if (windowed.maximized) win.unmaximize();
    win.setAlwaysOnTop(true,'screen-saver');
    win.setBounds(display.bounds);
    win.setResizable(false);
    updateFullscreenLayout();
  }

  contents.on('did-finish-load',updateFullscreenLayout);
  contents.on('before-input-event',(event,input)=>{
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') {
      event.preventDefault();
      if (!input.isAutoRepeat) toggleFullscreen();
    } else if (input.key === 'Escape' && windowed) {
      event.preventDefault();
      restoreWindow();
    }
  });
  contents.setWindowOpenHandler(({url})=>{
    if (contents.getURL() === playerURL) {
      switch (url) {
        case playerCommandURL+'fullscreen': toggleFullscreen(); break;
        case playerCommandURL+'minimize': win.minimize(); break;
        case playerCommandURL+'maximize': if (!windowed) win.isMaximized() ? win.unmaximize() : win.maximize(); break;
        case playerCommandURL+'close': win.close(); break;
      }
    }
    return {action:'deny'};
  });
}

function createWindow(player = false) {
  const mainDisplay = mainWindow ? screen.getDisplayMatching(mainWindow.getBounds()) : screen.getPrimaryDisplay();
  const other = player && screen.getAllDisplays().find(display=>display.id!==mainDisplay.id);
  const area = other ? other.workArea : mainDisplay.workArea;
  const width = Math.min(player ? 1280 : 1440, area.width);
  const height = Math.min(player ? 880 : 960, area.height);
  const win = new BrowserWindow({
    title:player ? 'Stargate: Andromeda DM · Player View' : 'Stargate: Andromeda DM',
    width,height,x:area.x+Math.floor((area.width-width)/2),y:area.y+Math.floor((area.height-height)/2),
    minWidth:500,minHeight:420,autoHideMenuBar:true,backgroundColor:'#030b16',show:false,
    icon:path.join(__dirname,'icon.png'),
    frame:!player,
    webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,webviewTag:false,devTools:!app.isPackaged},
  });
  win.removeMenu();
  win.once('ready-to-show',()=>win.show());
  win.webContents.on('will-navigate',(event,url)=>{if (!isAppURL(url)) event.preventDefault();});
  win.webContents.on('will-redirect',(event,url)=>{if (!isAppURL(url)) event.preventDefault();});
  if (player) installPlayerControls(win);
  else win.webContents.setWindowOpenHandler(({url})=>{
    if (url === playerURL) {
      if (!playerWindow || playerWindow.isDestroyed()) {
        playerWindow=createWindow(true);
        playerWindow.on('closed',()=>{playerWindow=undefined;});
      }
      if (playerWindow.webContents.getURL() !== playerURL) void playerWindow.loadURL(playerURL).catch(showStartupError);
      if (playerWindow.isMinimized()) playerWindow.restore();
      playerWindow.focus();
    }
    return {action:'deny'};
  });
  return win;
}

function showStartupError(error) {
  dialog.showErrorBox('Stargate: Andromeda DM', 'The app window could not be opened.\n\n'+error.message);
}

function usePortableProfile() {
  if (!app.isPackaged) return true;
  try {
    const profile = path.join(path.dirname(app.getPath('exe')), 'Campaign Data');
    mkdirSync(profile,{recursive:true});
    app.setPath('userData',profile);
    app.setPath('sessionData',profile);
    return true;
  } catch {
    dialog.showErrorBox('Stargate: Andromeda DM', 'Extract the entire app folder to a writable location and open Stargate Andromeda DM.exe from that folder.');
    return false;
  }
}

if (!usePortableProfile() || !app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance',()=>{
    if (!mainWindow || mainWindow.isDestroyed()) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });
  app.whenReady().then(()=>{
    session.defaultSession.setPermissionRequestHandler((_contents,_permission,callback)=>callback(false));
    session.defaultSession.setPermissionCheckHandler(()=>false);
    protocol.handle('ether-app',handleResource);
    mainWindow=createWindow();
    mainWindow.on('closed',()=>{
      if (playerWindow && !playerWindow.isDestroyed()) playerWindow.close();
      app.quit();
    });
    return mainWindow.loadURL(home);
  }).catch(showStartupError);
}
