'use strict';
const {execFile}=require('node:child_process');
const {randomUUID}=require('node:crypto');
const {readFile,writeFile}=require('node:fs/promises');
const {join}=require('node:path');
const {promisify}=require('node:util');
const {activationRequest,verifyLicense}=require('./signatures.cjs');
const {atomicText,readSmall}=require('./local-files.cjs');
const exec=promisify(execFile);
const guid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

async function machineId(){
  if(process.platform==='win32'){
    const reg=join(process.env.SystemRoot||'C:\\Windows','System32','reg.exe');
    try{
      const {stdout}=await exec(reg,['query','HKLM\\SOFTWARE\\Microsoft\\Cryptography','/v','MachineGuid','/reg:64'],
        {windowsHide:true,timeout:5000,maxBuffer:32*1024});
      const value=stdout.match(/^\s*MachineGuid\s+REG_SZ\s+([\da-f-]+)\s*$/im)?.[1];
      if(guid.test(value??''))return value.toLowerCase();
    }catch{}
    throw new Error('Studio could not read the Windows installation ID. Reopen Studio from a standard Windows account.');
  }
  // The source and release checks also run in desktop Linux environments.
  if(process.platform==='linux'){
    const value=(await readFile('/etc/machine-id','utf8')).trim();
    if(/^[a-f0-9]{32}$/i.test(value))return value.toLowerCase();
  }
  throw new Error('This build needs an identifiable Windows installation.');
}
async function installationId(folder){
  const file=join(folder,'studio-installation-id');
  let value;
  try{value=(await readSmall(file,120)).trim();}
  catch(error){
    if(error.code!=='ENOENT')throw error;
    value=randomUUID();
    try{await writeFile(file,value+'\n',{flag:'wx',mode:0o600});}
    catch(error){if(error.code!=='EEXIST')throw error;value=(await readSmall(file,120)).trim();}
  }
  if(!guid.test(value))throw new Error('The installation ID is damaged. Restore it from your Studio Data backup.');
  return value;
}
async function createActivation({folder,issuer,readDevice=machineId}){
  const request=activationRequest(issuer,await readDevice(),await installationId(folder));
  const file=join(folder,'studio-license.dmslicense');
  let active=null,notice='';
  try{active=verifyLicense(await readSmall(file,3800),request,issuer).license;}
  catch(error){if(error.code!=='ENOENT')notice=error.message;}
  return {
    request, get active(){return active;}, get notice(){return notice;},
    async activate(value){
      const next=verifyLicense(value,request,issuer);
      await atomicText(file,next.key+'\n');
      active=next.license;notice='';
      return active;
    },
  };
}
module.exports={machineId,installationId,createActivation};
