'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {EventEmitter}=require('node:events');
const {installPlayerWindowControls,registerPlayerWindowIPC}=require('../app/runtime/player-window.cjs');

const projector={x:-1120,y:80,width:1120,height:720};
const normal={x:-1030,y:111,width:900,height:540};
const playerURL='ether-app://ether/?view=player';

function setup({native=true,allowBorderless=true,maximized=false,monitor=projector,minimum=[500,420]}={}) {
  const ipc=new Map();
  registerPlayerWindowIPC({handle:(name,handler)=>ipc.set(name,handler)});
  const contents=Object.assign(new EventEmitter(),{
    mainFrame:{url:playerURL},isDestroyed:()=>false,getURL:()=>playerURL,send(){},
    setWindowOpenHandler(handler){this.popup=handler;},
  });
  const win=Object.assign(new EventEmitter(),{
    webContents:contents,full:false,topmost:false,maximized,bounds:{...normal},minimum:[...minimum],manualCalls:0,
    isDestroyed:()=>false,isMinimized:()=>false,getNormalBounds:()=>({...normal}),
    isMaximized(){return this.maximized;},isAlwaysOnTop(){return this.topmost;},
    isFullScreen(){return this.full;},getBounds(){return this.bounds;},getContentBounds(){return this.bounds;},
    getMinimumSize(){return this.minimum;},setMinimumSize(...size){this.minimum=size;},
    setFullScreen(wanted){
      if(wanted&&!native)return;
      this.full=wanted;
      this.bounds=wanted?{...monitor}:{...normal};
      this.emit(wanted?'enter-full-screen':'leave-full-screen');
    },
    isSimpleFullScreen(){return this.isFullScreen();},
    setSimpleFullScreen(wanted){this.setFullScreen(wanted);},
    maximize(){this.maximized=true;},unmaximize(){this.maximized=false;},
    setAlwaysOnTop(value){this.topmost=value;},
    setContentBounds(bounds){this.manualCalls++;if(allowBorderless)this.bounds={...bounds};},
    setBounds(bounds){this.bounds={...bounds};},
  });
  installPlayerWindowControls(win,playerURL,{getDisplayMatching(bounds){assert.deepEqual(bounds,normal);return {bounds:monitor};}});
  const event={sender:contents,senderFrame:contents.mainFrame};
  return {win,contents,ipc,event,command:action=>ipc.get('player-window:command')(event,action)};
}

test('native mode fills the current projector and restores the previous window',async()=>{
  const {command,win}=setup();
  assert.deepEqual(await command('toggle-fullscreen'),{fullscreen:true,failed:false});
  assert.deepEqual(win.bounds,projector);
  assert.equal(win.manualCalls,0);
  assert.deepEqual(await command('toggle-fullscreen'),{fullscreen:false,failed:false});
  assert.deepEqual(win.bounds,normal);
});

test('native refusal falls back and restores minimum size, maximization, and topmost state',async()=>{
  const small={x:-448,y:110,width:448,height:336};
  const {command,win}=setup({native:false,maximized:true,monitor:small});
  const first=command('toggle-fullscreen');
  assert.equal(command('toggle-fullscreen'),first);
  assert.deepEqual(await first,{fullscreen:true,failed:false});
  assert.deepEqual(win.bounds,small);
  assert.deepEqual(win.minimum,[1,1]);
  assert.equal(win.topmost,true);
  assert.equal(win.isMaximized(),false);
  assert.deepEqual(await command('toggle-fullscreen'),{fullscreen:false,failed:false});
  assert.deepEqual(win.bounds,normal);
  assert.deepEqual(win.minimum,[500,420]);
  assert.equal(win.topmost,false);
  assert.equal(win.isMaximized(),true);
});

test('failed bounds verification reports failure and clears topmost state',async()=>{
  const {command,win}=setup({native:false,allowBorderless:false});
  assert.deepEqual(await command('toggle-fullscreen'),{fullscreen:false,failed:true});
  assert.deepEqual(win.bounds,normal);
  assert.equal(win.topmost,false);
});

test('commands from subframes and other renderers are rejected',()=>{
  const {command,ipc,event,contents}=setup();
  const handle=ipc.get('player-window:command');
  assert.throws(()=>handle({sender:{},senderFrame:event.senderFrame},'toggle-fullscreen'),/Player Display window required/);
  assert.throws(()=>handle({...event,senderFrame:{url:playerURL}},'toggle-fullscreen'),/Player Display window required/);
  assert.throws(()=>command('open-file'),/Unknown Player Display action/);
  assert.deepEqual(contents.popup(),{action:'deny'});
});
