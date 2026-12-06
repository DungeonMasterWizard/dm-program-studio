'use strict';
const {createCipheriv,createDecipheriv,createPrivateKey,generateKeyPairSync,randomBytes,scrypt}=require('node:crypto');
const {promisify}=require('node:util');
const {base64url,publicRecord,readIssuer}=require('./signatures.cjs');
const derive=promisify(scrypt);
const format='dm-studio-issuer-vault-v1';
const aad=issuer=>Buffer.from(format+'\0'+issuer.id);
function checkPassword(value,newIssuer=false){
  if(typeof value!=='string'||value.length>1024||value.length<(newIssuer?12:1))
    throw new Error(newIssuer?'Choose an issuer passphrase with at least 12 characters.':'Enter your issuer passphrase.');
}
function vaultBytes(value,length){
  if(typeof value!=='string'||!/^[a-zA-Z0-9_-]+$/.test(value))throw new Error('The issuer backup is damaged.');
  const bytes=Buffer.from(value,'base64url');
  if(bytes.length!==length||base64url(bytes)!==value)throw new Error('The issuer backup is damaged.');
  return bytes;
}
function parseVault(value){
  if(value?.format!==format)throw new Error('Choose a DM Program Studio issuer backup.');
  const issuer=readIssuer(value.issuer);
  return {issuer,salt:vaultBytes(value.salt,16),iv:vaultBytes(value.iv,12),tag:vaultBytes(value.tag,16),encrypted:vaultBytes(value.encrypted,48)};
}
async function aesKey(passphrase,salt){return derive(passphrase,salt,32,{N:131072,r:8,p:1,maxmem:192*1024*1024});}
async function newVault(passphrase){
  checkPassword(passphrase,true);
  const {publicKey,privateKey}=generateKeyPairSync('ed25519');
  const issuer=publicRecord(publicKey),salt=randomBytes(16),iv=randomBytes(12),key=await aesKey(passphrase,salt);
  const secret=privateKey.export({type:'pkcs8',format:'der'});
  try{
    const cipher=createCipheriv('aes-256-gcm',key,iv);
    cipher.setAAD(aad(issuer));
    const encrypted=Buffer.concat([cipher.update(secret),cipher.final()]);
    return {format,issuer,salt:base64url(salt),iv:base64url(iv),tag:base64url(cipher.getAuthTag()),encrypted:base64url(encrypted)};
  }finally{secret.fill(0);key.fill(0);}
}
async function unlockVault(value,passphrase){
  checkPassword(passphrase);
  const {issuer,salt,iv,tag,encrypted}=parseVault(value);
  const key=await aesKey(passphrase,salt);
  let plain;
  try{
    const decipher=createDecipheriv('aes-256-gcm',key,iv);
    decipher.setAAD(aad(issuer));
    decipher.setAuthTag(tag);
    plain=Buffer.concat([decipher.update(encrypted),decipher.final()]);
    const privateKey=createPrivateKey({key:plain,type:'pkcs8',format:'der'});
    if(publicRecord(privateKey).id!==issuer.id)throw new Error('Issuer mismatch.');
    return {issuer,privateKey};
  }catch{throw new Error('The issuer passphrase is wrong or the backup is damaged.');}
  finally{plain?.fill(0);key.fill(0);}
}
module.exports={newVault,unlockVault,parseVault};
