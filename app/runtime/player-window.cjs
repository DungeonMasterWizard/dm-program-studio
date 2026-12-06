'use strict';
const {setTimeout:delay}=require('node:timers/promises');

const controllers=new WeakMap();
const stateChannel='player-window:state';
const commandChannel='player-window:command';
const changeChannel='player-window:change';

function registerPlayerWindowIPC(ipcMain) {
  function from(event) {
    const controls=controllers.get(event.sender);
    if(!controls||event.senderFrame!==event.sender.mainFrame||event.senderFrame?.url!==controls.url)
      throw new Error('Player Display window required.');
    return controls;
  }
  ipcMain.handle(stateChannel,event=>from(event).state());
  ipcMain.handle(commandChannel,(event,command)=>from(event).command(command));
}

// Window bounds and display bounds are both in device-independent pixels.
function fillsMonitor(window,monitor) {
  return ['x','y','width','height'].every(key=>Math.abs(window[key]-monitor[key])<=2);
}

async function waitFor(win,condition) {
  for(let attempt=0;attempt<10&&!win.isDestroyed();attempt++) {
    if(condition())return true;
    await delay(35);
  }
  return !win.isDestroyed()&&condition();
}

function installPlayerWindowControls(win,url,screen) {
  const contents=win.webContents;
  let fallback=null,pending=null,failed=false;
  // Simple fullscreen keeps the projector on its own display without switching macOS Spaces.
  const isMac=process.platform==='darwin';
  const isNativeFullscreen=()=>isMac?win.isSimpleFullScreen():win.isFullScreen();
  const nativeFullscreen=wanted=>isMac?win.setSimpleFullScreen(wanted):win.setFullScreen(wanted);
  const active=()=>!win.isDestroyed()&&(fallback!==null||isNativeFullscreen());
  const state=()=>({fullscreen:active(),failed});
  function publish() {
    if(!contents.isDestroyed()&&contents.getURL()===url)contents.send(changeChannel,state());
  }
  function restore(saved) {
    win.setAlwaysOnTop(saved.topmost);
    win.setMinimumSize(...saved.minimum);
    win.setBounds(saved.bounds);
    if(saved.maximized)win.maximize();
  }
  async function leave() {
    if(isNativeFullscreen()) {
      nativeFullscreen(false);
      if(!await waitFor(win,()=>!isNativeFullscreen()))return false;
    }
    if(fallback) {
      restore(fallback);
      fallback=null;
    }
    return true;
  }
  async function enter() {
    if(win.isMinimized())win.restore();
    const saved={bounds:win.getNormalBounds(),maximized:win.isMaximized(),
      topmost:win.isAlwaysOnTop(),minimum:win.getMinimumSize()};
    const display=screen.getDisplayMatching(win.getBounds()).bounds;
    const covers=()=>fillsMonitor(win.getContentBounds(),display);
    try {
      nativeFullscreen(true);
      if(await waitFor(win,()=>isNativeFullscreen()&&covers()))return true;
    } catch {
      // A denied native transition can still use the frameless window.
    }
    if(win.isDestroyed()||!await leave())return false;

    // Some window managers reject native fullscreen or keep the work-area size.
    // The Player Display already has no system frame, so fill the monitor directly.
    try {
      if(win.isMaximized())win.unmaximize();
      if(display.width<saved.minimum[0]||display.height<saved.minimum[1])win.setMinimumSize(1,1);
      win.setAlwaysOnTop(true,'screen-saver');
      win.setContentBounds(display);
      if(!await waitFor(win,covers))return false;
      fallback=saved;
      return true;
    } finally {
      if(!fallback&&!win.isDestroyed())restore(saved);
    }
  }
  function setFullscreen(wanted) {
    if(pending)return pending;
    failed=false;
    pending=Promise.resolve().then(async()=>{
      try {
        const success=wanted?await enter():await leave();
        failed=!success;
      } catch {
        failed=true;
      } finally {
        pending=null;
        publish();
      }
      return state();
    });
    return pending;
  }
  function command(action) {
    switch(action) {
      case 'toggle-fullscreen': return setFullscreen(!active());
      case 'minimize': if(!pending&&!active())win.minimize(); break;
      case 'maximize': if(!pending&&!active())win.isMaximized()?win.unmaximize():win.maximize(); break;
      case 'close': win.close(); break;
      default: throw new Error('Unknown Player Display action.');
    }
    return state();
  }

  controllers.set(contents,{url,state,command});
  win.on('closed',()=>controllers.delete(contents));
  const notify=()=>{if(!pending){failed=false;publish();}};
  win.on('enter-full-screen',notify);
  win.on('leave-full-screen',notify);
  contents.setWindowOpenHandler(()=>({action:'deny'}));
  contents.on('before-input-event',(event,input)=>{
    if(input.type!=='keyDown')return;
    if(input.key==='F11') {
      event.preventDefault();
      if(!input.isAutoRepeat)void command('toggle-fullscreen');
    } else if(input.key==='Escape'&&(pending||active())) {
      event.preventDefault();
      void Promise.resolve(pending).then(()=>{
        if(active())return setFullscreen(false);
      });
    }
  });
}

module.exports={installPlayerWindowControls,registerPlayerWindowIPC};
