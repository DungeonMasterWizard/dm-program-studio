'use strict';
const assert=require('node:assert/strict');
const {generateKeyPairSync}=require('node:crypto');
const {mkdir,mkdtemp,readFile,rm,writeFile}=require('node:fs/promises');
const {tmpdir}=require('node:os');
const {dirname,join}=require('node:path');
const {test}=require('node:test');
const {createActivation}=require('../app/desktop/activation.cjs');
const {newVault,unlockVault}=require('../app/desktop/issuer-vault.cjs');
const {issueLicense,openPacket,publicRecord,verifyLicense}=require('../app/desktop/signatures.cjs');
const {downloadPatch,fetchFeed,makeFeed,makeReleaseTemplate,openReleases,stagePatch,writePatch}=require('../app/desktop/releases.cjs');

async function temp(t){
  const folder=await mkdtemp(join(tmpdir(),'dm-studio-test-'));
  t.after(()=>rm(folder,{recursive:true,force:true}));
  return folder;
}
const paths=['studio.asar','templates/universal.asar','templates/universal.ico','templates/universal-reference/THIRD_PARTY_NOTICES.txt'];
const stub=async (parent,version)=>{
  const folder=join(parent,'template-'+version);
  for(const name of paths){
    const path=join(folder,name);
    await mkdir(dirname(path),{recursive:true});
    await writeFile(path,version+' / '+name);
  }
  await makeReleaseTemplate(folder,version,paths);
  return folder;
};
function keyPair(){
  const {privateKey,publicKey}=generateKeyPairSync('ed25519');
  return {issuer:publicRecord(publicKey),privateKey};
}
test('encrypted issuer rejects an incorrect passphrase and binds activation to the device and install',async t=>{
  const folder=await temp(t),second=join(folder,'other');
  await mkdir(second);
  const password='example issuer phrase for testing';
  const vault=await newVault(password);
  assert.ok(!JSON.stringify(vault).includes('PRIVATE KEY'));
  await assert.rejects(unlockVault(vault,'wrong'),/passphrase/);
  const {issuer,privateKey}=await unlockVault(vault,password);
  const activate=(folder,device)=>createActivation({folder,issuer,readDevice:async()=>device});
  const original=await activate(folder,'device-a'),fresh=await activate(second,'device-a');
  assert.notEqual(original.request,fresh.request);
  const key=issueLicense({request:original.request,label:'Order 102'},issuer,privateKey);
  await assert.rejects(fresh.activate(key),/another Studio installation/);
  const altered=key.slice(0,12)+(key[12]==='a'?'b':'a')+key.slice(13);
  await assert.rejects(original.activate(altered),/signature|signed data/);
  await original.activate(key);
  assert.equal((await activate(folder,'device-a')).active.label,'Order 102');
  assert.equal((await activate(folder,'device-b')).active,null);
  assert.throws(()=>verifyLicense(key,original.request,keyPair().issuer),/signature/);
});
test('signed cumulative patches verify every file and restore the last valid release',async t=>{
  const parent=await temp(t),profile=join(parent,'profile');
  await mkdir(profile);
  const auth=keyPair();
  const first=join(parent,'first.dmspatch'),second=join(parent,'second.dmspatch');
  await writePatch({folder:await stub(parent,'2.0.0'),output:first,...auth});
  await writePatch({folder:await stub(parent,'2.1.0'),output:second,...auth});
  const options={profile,basePatch:first,baseVersion:'2.0.0',issuer:auth.issuer,feedURL:''};
  const initial=await openReleases(options);
  assert.equal(initial.state().version,'2.0.0');
  await assert.rejects(initial.install(first),/newer/);
  const corrupt=Buffer.from(await readFile(second));
  corrupt[corrupt.length-1]^=1;
  const bad=join(parent,'bad.dmspatch');
  await writeFile(bad,corrupt);
  await assert.rejects(initial.install(bad),/damaged/);
  assert.equal((await openReleases(options)).state().version,'2.0.0');
  assert.equal((await initial.install(second)).pending,'2.1.0');
  const patched=await openReleases(options);
  assert.equal(patched.state().version,'2.1.0');
  assert.equal(patched.state().previous,'2.0.0');
  await writeFile(join(patched.current.folder,'studio.asar'),'bad code');
  const recovered=await openReleases(options);
  assert.equal(recovered.state().version,'2.0.0');
  assert.match(recovered.state().notice,/restored/);
  await assert.rejects(stagePatch(second,join(parent,'other-issuer'),keyPair().issuer),/signature/);
});
test('signed online listing and download are bound to the same issuer and file digest',async t=>{
  const parent=await temp(t),auth=keyPair(),file=join(parent,'update.dmspatch');
  const patch=await writePatch({folder:await stub(parent,'2.0.1'),output:file,...auth});
  const online='https://releases.example/studio/update.dmspatch';
  const listing=makeFeed({...auth,patch,download:online});
  assert.throws(()=>makeFeed({...auth,patch,download:'http://releases.example/update.dmspatch'}),/HTTPS/);
  assert.throws(()=>openPacket('license',listing,auth.issuer),/signature/);
  const patchBytes=await readFile(file);
  t.mock.method(globalThis,'fetch',async url=>new Response(url===online?patchBytes:JSON.stringify(listing)));
  const entry=await fetchFeed('https://releases.example/studio/update.json',auth.issuer);
  assert.equal(entry.version,'2.0.1');
  await assert.rejects(fetchFeed('https://releases.example/studio/update.json',keyPair().issuer),/signature/);
  const output=join(parent,'download.dmspatch');
  await downloadPatch(entry,output);
  assert.deepEqual(await readFile(output),patchBytes);
});
