import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCharacter} from '../app/client/table/characters.mjs';
import {normalizeScene,defaultScene,normalizeLayers,resolveSceneEvent} from '../app/client/table/model.mjs';
import {moveParty,actorPosition,actorSetting,actorConditions} from '../app/client/table/party-state.mjs';
import {activeConditions,conditionRingSVG} from '../app/client/table/conditions.mjs';
import {bodyFrame,equipPose} from '../app/client/table/miniature-pose.mjs';
import {makeWeapon,weaponMaterials} from '../app/client/table/miniature-weapons.mjs';
import {stanceOptions} from '../app/client/table/appearance-data.mjs';
import {fromCharacter,canAct} from '../app/client/table/combat.mjs';

test('character appearance, model bytes and portrait survive JSON and roster normalization',()=>{
 const model={id:'test-model',name:'custom.obj',format:'obj',data:'data:application/octet-stream;base64,diAwIDAgMA==',scale:1.2,rotation:[0,90,0],position:[.02,0,0],hold:'long',clip:'Idle',clips:['Idle']};
 const person=normalizeCharacter({id:'player1',name:'Vale',stance:'kneel',tokenDisplay:'portrait',portrait:'data:image/png;base64,AAAA',miniature:'data:image/png;base64,BBBB',models:{character:model,weapon:model,armor:model}});
 const restored=normalizeCharacter(JSON.parse(JSON.stringify(person)));
 assert.equal(restored.stance,'kneel');assert.equal(restored.models.weapon.hold,'long');assert.equal(restored.models.character.data,model.data);assert.equal(restored.portrait,person.portrait);assert.deepEqual(restored.models.character.clips,['Idle']);
 assert.equal(normalizeCharacter({models:{character:{...model,data:'https://evil.example/model.glb'}}}).models.character,null);
});

test('whole-party movement preserves formation and clamps the whole formation at map edges',()=>{
 const people=[{id:'one'},{id:'two'},{id:'three'}];
 const scene={...defaultScene(),positions:{party:{x:50,y:50},one:{x:40,y:50},two:{x:53,y:60},three:{x:60,y:80}}};
 const moved=moveParty(scene,people,80,70),byId=Object.fromEntries(moved.map(p=>[p.actor,p]));
 assert.equal(byId.one.x,70);assert.equal(byId.two.x,83);assert.equal(byId.three.y,100);
 const edge=Object.fromEntries(moveParty(scene,people,100,100).map(p=>[p.actor,p]));
 assert.equal(edge.three.x,100);assert.equal(edge.three.y,100);assert.equal(edge.one.x-edge.two.x,-13);assert.equal(edge.one.y-edge.three.y,-30);
 const individual=resolveSceneEvent({},scene,{type:'move',actor:'two',x:12,y:18}).scene;
 assert.deepEqual(individual.positions.one,scene.positions.one);assert.equal(individual.positions.two.x,12);
});

test('condition settings and grid spacing survive reload; incapacitation follows live HP and out state',()=>{
 let scene=actorSetting(defaultScene(),'hero',{display:'portrait',conditions:['poisoned','poisoned','unknown'],size:8,rotation:90});
 scene=normalizeScene(JSON.parse(JSON.stringify(scene)));
 assert.deepEqual(scene.actorSettings.hero.conditions,['poisoned']);assert.equal(scene.actorSettings.hero.display,'portrait');
 assert.deepEqual(actorConditions(scene,'hero',[{characterId:'hero',hp:0}]),['incapacitated','poisoned']);
 assert.deepEqual(actorConditions(scene,'hero',[{characterId:'hero',hp:8,out:false}]),['poisoned']);
 assert.ok(activeConditions([],{out:true}).includes('incapacitated'));
 const rings=conditionRingSVG(['poisoned','incapacitated']);assert.match(rings,/POISONED/);assert.match(rings,/INCAPACITATED/);assert.match(rings,/#77be45/);
 const grid=normalizeLayers([{id:'grid',type:'grid',size:7.25,color:'#aabbcc',opacity:.4}])[0];assert.equal(grid.type,'grid');assert.equal(grid.size,7.25);assert.equal(grid.color,'#aabbcc');
 const person=fromCharacter(normalizeCharacter({}));assert.equal(canAct({...person,conditions:['incapacitated']}),false);
});

test('weapon grip targets remain within reach for all body frames and stances',()=>{
 const mats=weaponMaterials();
 for(const body of ['neutral','masculine','feminine'])for(const weapon of ['longsword','greatsword','spear','longbow','light-crossbow','service-pistol','m4','p90','rocket','ion','plasma','frag']){
   const held=makeWeapon(weapon,mats,false);
   for(const [stance] of stanceOptions){
    const pose=equipPose(held.kind,bodyFrame(body).frame,stance);
    for(let i=0;i<pose.grips.length;i++)if(pose.grips[i])assert.ok(pose.arms[i].target.distanceTo(pose.grips[i].wrist)<.006,`${body} ${weapon} ${stance} hand ${i}`);
   }
   held.group.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
 }
});
