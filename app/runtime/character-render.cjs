'use strict';
const {spawn} = require('node:child_process');
const {access, mkdtemp, readFile, readdir, rename, rm, writeFile} = require('node:fs/promises');
const {basename, join} = require('node:path');
const {tmpdir} = require('node:os');

async function findBlender() {
  let paths = ['/usr/bin/blender','/usr/local/bin/blender','/snap/bin/blender','/opt/blender/blender'];
  if (process.platform === 'darwin') paths = ['/Applications/Blender.app/Contents/MacOS/Blender'];
  if (process.platform === 'win32') {
    const root = join(process.env.ProgramFiles || 'C:\\Program Files','Blender Foundation');
    const folders = await readdir(root).catch(()=>[]);
    paths = folders.filter(folder=>/^Blender [45]\.\d+/.test(folder))
      .sort((a,b)=>b.localeCompare(a,'en',{numeric:true})).map(folder=>join(root,folder,'blender.exe'));
  }
  for (const file of paths) {
    if (await access(file).then(()=>true,()=>false)) return file;
  }
}

function validateModel(input) {
  if (!(input instanceof ArrayBuffer) || input.byteLength<32 || input.byteLength>160*1024*1024)
    throw new Error('Choose a character with less than 160 MB of geometry and textures.');
  const bytes=Buffer.from(input);
  const size=bytes.readUInt32LE(12);
  if (bytes.toString('ascii',0,4)!=='glTF' || bytes.readUInt32LE(4)!==2 ||
      bytes.readUInt32LE(8)!==bytes.length || bytes.readUInt32LE(16)!==0x4e4f534a ||
      size>8*1024*1024 || size+28>bytes.length)
    throw new Error('Invalid character model.');
  const data=JSON.parse(bytes.toString('utf8',20,20+size));
  if (data.buffers?.length!==1 || !data.meshes?.length ||
      [...data.buffers,...(data.images??[])].some(part=>Object.hasOwn(part,'uri')))
    throw new Error('The character must use embedded geometry and textures.');
  return bytes;
}

async function validateOptions(settings,table) {
  const {worlds}=await import(require('node:url').pathToFileURL(join(table,'character-worlds.mjs')).href);
  const world=worlds.find(item=>item.id===settings.world);
  if (!world || !['face','bust','full'].includes(settings.framing) ||
      !/^#[a-f0-9]{6}$/i.test(settings.color) || !['proof','final'].includes(settings.quality))
    throw new Error('Choose a valid portrait and environment.');
  for (const [value,min,max] of [[settings.height,.05,15],[settings.zoom,.5,2.5],[settings.angle,-Math.PI,Math.PI]]) {
    if (!Number.isFinite(value)||value<min||value>max) throw new Error('Invalid character camera.');
  }
  const proof=settings.quality==='proof';
  return {...world,framing:settings.framing,color:settings.color,angle:settings.angle,
    zoom:settings.zoom,height:settings.height,size:proof?640:1536,samples:proof?8:64};
}

function runCycles(binary,folder,signal) {
  return new Promise((resolve,reject)=>{
    const args=['--background','--factory-startup','--disable-autoexec','--python-exit-code','1',
      '--python',join(folder,'render.py'),'--',folder];
    const child=spawn(binary,args,{cwd:folder,shell:false,windowsHide:true,stdio:['ignore','pipe','pipe']});
    const stop=()=>child.kill();
    signal.addEventListener('abort',stop,{once:true});
    if (signal.aborted) stop();
    let log='';
    const collect=chunk=>{log=(log+chunk.toString()).slice(-4096);};
    child.stdout.on('data',collect);
    child.stderr.on('data',collect);
    child.on('error',()=>reject(new Error('Unable to start Blender. Check your Blender installation.')));
    child.on('close',code=>{
      signal.removeEventListener('abort',stop);
      if (signal.aborted) reject(new Error('Render cancelled.'));
      else if (code===0) resolve();
      else {
        const detail=log.split('\n').filter(line=>/Error:|Exception:/.test(line)).at(-1);
        reject(new Error('Blender could not finish the render. '+(detail?.slice(0,220) || 'Use Blender 4.3 or later with Cycles and glTF support.')));
      }
    });
  });
}

async function renderCharacter({model,options,table,binary,destination,signal}) {
  const bytes=validateModel(model);
  const settings=await validateOptions(options,table);
  const work=await mkdtemp(join(tmpdir(),'dm-character-'));
  let stage;
  try {
    await writeFile(join(work,'Character.glb'),bytes);
    await writeFile(join(work,'settings.json'),JSON.stringify(settings));
    await writeFile(join(work,'render.py'),await readFile(join(__dirname,'character-cycles.py')));
    if (settings.id!=='studio')
      await writeFile(join(work,'World.jpg'),await readFile(join(table,'art','worlds',settings.id+'.jpg')));
    await runCycles(binary,work,signal);
    const image=await readFile(join(work,'Portrait.png'));
    signal.throwIfAborted();
    stage=await mkdtemp(join(destination,'.studio-render-'));
    for (const file of ['Character.blend','Character.glb','Portrait.png'])
      await writeFile(join(stage,file),await readFile(join(work,file)));
    const target=join(destination,'Character '+new Date().toISOString().replace(/[:.]/g,'-')+' '+basename(stage).slice(-6));
    await rename(stage,target);
    stage=null;
    return {path:target,image:'data:image/png;base64,'+image.toString('base64')};
  } finally {
    await rm(work,{recursive:true,force:true});
    if (stage) await rm(stage,{recursive:true,force:true});
  }
}

function registerCharacterRender(ipcMain,fromDM,getWindow) {
  const {dialog}=require('electron');
  let active,chosen;
  const table=join(__dirname,basename(__dirname)==='runtime'?'..':'.','client','table');
  ipcMain.handle('dm-table:cancel-render',event=>{
    fromDM(event);
    active?.abort();
  });
  ipcMain.handle('dm-table:render',async(event,input)=>{
    fromDM(event);
    if (active) throw new Error('A character is already rendering.');
    const controller=new AbortController();
    active=controller;
    const cancel=()=>controller.abort();
    event.sender.once('destroyed',cancel);
    try {
      let binary=chosen || await findBlender();
      if (!binary) {
        const selected=await dialog.showOpenDialog(getWindow(),{
          title:'Locate Blender 4.3 or later',properties:['openFile'],
          ...(process.platform==='win32'?{filters:[{name:'Blender',extensions:['exe']}]}:{})});
        if (selected.canceled) return null;
        binary=selected.filePaths[0];
        if (process.platform==='darwin' && binary.endsWith('.app')) binary=join(binary,'Contents','MacOS','Blender');
        if (!/^blender(?:\.exe)?$/i.test(basename(binary))) throw new Error('Choose the Blender application.');
        chosen=binary;
      }
      const selected=await dialog.showOpenDialog(getWindow(),{
        title:'Choose where to save your Blender scene, GLB model and portrait',properties:['openDirectory','createDirectory']});
      if (selected.canceled || controller.signal.aborted) return null;
      return await renderCharacter({model:input.model,options:input.options,table,binary,
        destination:selected.filePaths[0],signal:controller.signal});
    } catch (error) {
      if (controller.signal.aborted) return null;
      return {error:error.message};
    } finally {
      event.sender.removeListener('destroyed',cancel);
      active=null;
    }
  });
}
module.exports={registerCharacterRender,renderCharacter,validateModel,validateOptions,findBlender};
