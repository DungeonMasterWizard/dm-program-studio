'use strict';
const {createHash,createPublicKey,randomUUID,sign,verify}=require('node:crypto');

const product='dm-program-studio';
const keyFormat='dm-studio-issuer-v1';
const hash=value=>createHash('sha256').update(value).digest('hex');
const base64url=value=>Buffer.from(value).toString('base64url');
function decode(value,limit){
  if(typeof value!=='string'||value.length>Math.ceil(limit*4/3)||!/^[-_a-zA-Z0-9]+$/.test(value))throw new Error('Invalid signed data.');
  const bytes=Buffer.from(value,'base64url');
  if(bytes.length>limit||base64url(bytes)!==value)throw new Error('Invalid signed data.');
  return bytes;
}
function publicRecord(value){
  const key=value?.type==='public'?value:createPublicKey(value);
  if(key.asymmetricKeyType!=='ed25519')throw new Error('Use an Ed25519 Studio issuer key.');
  const pem=key.export({type:'spki',format:'pem'});
  return {format:keyFormat,id:hash(key.export({type:'spki',format:'der'})),publicKey:pem};
}
function readIssuer(value){
  if(value?.format!==keyFormat||typeof value.publicKey!=='string'||value.publicKey.length>300)throw new Error('This build has no valid issuer.');
  const actual=publicRecord(value.publicKey);
  if(actual.id!==value.id)throw new Error('The release issuer is invalid.');
  return actual;
}
const signedBytes=(purpose,body)=>Buffer.concat([Buffer.from('DM Program Studio '+purpose+' v1\0'),body]);
function signedPacket(purpose,value,privateKey){
  const body=Buffer.from(JSON.stringify(value));
  return {body:base64url(body),signature:base64url(sign(null,signedBytes(purpose,body),privateKey))};
}
function openPacket(purpose,packet,issuer,limit=65536){
  const body=decode(packet?.body,limit),signature=decode(packet?.signature,64);
  if(signature.length!==64||!verify(null,signedBytes(purpose,body),issuer.publicKey,signature))
    throw new Error('The digital signature is invalid for this Studio issuer.');
  return JSON.parse(body.toString('utf8'));
}
function activationRequest(issuer,deviceId,installId){
  return 'DMS1-'+issuer.id.slice(0,16)+'-'+hash('DM Studio installation v1\0'+deviceId+'\0'+installId);
}
function cleanRequest(value,issuer){
  const code=typeof value==='string'?value.replace(/\s+/g,'').toLowerCase():'';
  if(!/^dms1-[a-f0-9]{16}-[a-f0-9]{64}$/.test(code))throw new Error('Enter the installation code from Studio.');
  if(!code.startsWith('dms1-'+issuer.id.slice(0,16)+'-'))throw new Error('This installation belongs to a different Studio issuer.');
  return 'DMS1'+code.slice(4);
}
function issueLicense({request,label},issuer,privateKey){
  const value={product,issuer:issuer.id,request:cleanRequest(request,issuer),
    id:randomUUID(),label:typeof label==='string'?label.trim().slice(0,120):'',issuedAt:new Date().toISOString()};
  const {body,signature}=signedPacket('license',value,privateKey);
  return 'DMSL1.'+body+'.'+signature;
}
function verifyLicense(value,request,issuer){
  const [prefix,body,signature,extra]=typeof value==='string'&&value.length<2600?value.replace(/\s+/g,'').split('.'):[];
  if(prefix!=='DMSL1'||extra!==undefined)throw new Error('Enter a DM Program Studio activation key.');
  const license=openPacket('license',{body,signature},issuer,1600);
  if(license.product!==product||license.issuer!==issuer.id||typeof license.id!=='string')
    throw new Error('This key is for a different product or issuer.');
  if(license.request!==request)throw new Error('This key belongs to another Studio installation.');
  return {key:prefix+'.'+body+'.'+signature,license};
}
module.exports={product,hash,base64url,publicRecord,readIssuer,signedPacket,openPacket,activationRequest,issueLicense,verifyLicense};
