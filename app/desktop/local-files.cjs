'use strict';
const {randomUUID}=require('node:crypto');
const {open,rename,rm}=require('node:fs/promises');
const {join,dirname}=require('node:path');

async function readSmall(file,limit){
  const handle=await open(file,'r');
  try{
    const {size}=await handle.stat();
    if(size>limit)throw new Error('This file is larger than expected.');
    const bytes=Buffer.alloc(size+1);
    const {bytesRead}=await handle.read(bytes,0,bytes.length,0);
    if(bytesRead!==size)throw new Error('This file changed while reading it.');
    return bytes.subarray(0,size).toString('utf8');
  }finally{await handle.close();}
}
async function atomicText(file,value){
  const temp=join(dirname(file),'.dms-'+randomUUID()+'.tmp');
  const handle=await open(temp,'wx',0o600);
  try{
    try{await handle.writeFile(value,'utf8');await handle.sync();}finally{await handle.close();}
    await rename(temp,file);
  }finally{await rm(temp,{force:true}).catch(()=>{});}
}
const atomicJSON=(file,value)=>atomicText(file,JSON.stringify(value,null,2)+'\n');
module.exports={readSmall,atomicJSON,atomicText};
