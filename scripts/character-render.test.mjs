import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import {Vector3} from '../app/client/table/vendor/three.module.js';
import {normalizeCharacter} from '../app/client/table/characters.mjs';
import {bodyFrame,equipPose} from '../app/client/table/miniature-pose.mjs';
import {worlds} from '../app/client/table/character-worlds.mjs';
import {makeWeapon,weaponMaterials} from '../app/client/table/miniature-weapons.mjs';
import render from '../app/runtime/character-render.cjs';

const table=fileURLToPath(new URL('../app/client/table/',import.meta.url));

test('world survives a roster round trip independently of character backstory',async()=>{
  for(const world of worlds){
    const person=normalizeCharacter({world:world.id,background:'A traveling locksmith.'});
    const restored=normalizeCharacter(JSON.parse(JSON.stringify(person)));
    assert.equal(restored.world,world.id);
    assert.equal(restored.background,person.background);
    if(world.id!=='studio'){
      const file=await readFile(table+'art/worlds/'+world.id+'.jpg');
      assert.equal(file.readUInt16BE(0),0xffd8);
    }
  }
  assert.equal(normalizeCharacter({}).world,'studio');
  assert.equal(normalizeCharacter({world:'../other'}).world,'studio');
});

test('aimed stocks stay seated and the draw hand follows the actual nock',()=>{
  const materials=weaponMaterials();
  for(const body of ['masculine','feminine','neutral']){
    const {frame}=bodyFrame(body);
    const shoulder=new Vector3(-frame[0][0]+.034,frame[0][1]-.024,frame[0][2]+.106);
    for(const id of ['m4','p90','plasma','sniper','ion']){
      const {kind}=makeWeapon(id,materials,false);
      const pose=equipPose(kind,frame,'aiming');
      const stock=new Vector3(...kind.stock).applyEuler(pose.rotation).add(pose.item);
      assert.ok(stock.distanceTo(shoulder)<.005,body+' '+id+' stock is '+stock.distanceTo(shoulder)+' m off the shoulder');
      for(const [i,grip] of pose.grips.entries())assert.ok(grip.wrist.distanceTo(pose.arms[i].target)<.001);
    }
    const bow=makeWeapon('longbow',materials,false);
    const draw=equipPose(bow.kind,frame,'aiming');
    const nock=new Vector3(.013+draw.draw,0,0).applyEuler(draw.rotation).add(draw.item);
    assert.ok(draw.grips[1].at.distanceTo(nock)<1e-6);
  }
});

test('Cycles accepts only local, embedded GLBs and bounded camera settings',async()=>{
  const opts={framing:'bust',color:'#232023',angle:.4,height:1.76,zoom:1,world:'orbit',quality:'final'};
  const result=await render.validateOptions(opts,table);
  assert.equal(result.size,1536);
  for(const bad of [{world:'../data'},{angle:Infinity},{zoom:12},{framing:'other'},{quality:'unknown'}])
    await assert.rejects(render.validateOptions({...opts,...bad},table));
  const data=await readFile(table+'art/characters/dawnwatch.glb');
  assert.equal(render.validateModel(Uint8Array.from(data).buffer).length,data.length);
  assert.throws(()=>render.validateModel(new ArrayBuffer(100)));
  const invalid=Buffer.from(data);
  const json=JSON.parse(invalid.toString('utf8',20,20+invalid.readUint32LE(12)));
  json.buffers[0].uri='file:///unrelated';
  delete json.asset.generator;
  const replacement=JSON.stringify(json);
  invalid.fill(32,20,20+invalid.readUInt32LE(12));
  invalid.write(replacement,20);
  assert.throws(()=>render.validateModel(Uint8Array.from(invalid).buffer),/embedded/);
});
