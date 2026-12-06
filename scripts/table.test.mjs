import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {test} from "node:test";
import {terrainPresets,wallPresets,objectPresets,animationPresets,animationFromPrompt} from "../app/client/table/catalog.mjs";
import {attackProfile,fromCharacter,initCombatant,resolveAttack} from "../app/client/table/combat.mjs";
import {nativeAlly,normalizeCharacter} from "../app/client/table/characters.mjs";
import {cloneForPaste} from "../app/client/table/editing.mjs";
import {boardAssetIds} from "../app/client/table/game-data.mjs";
import {defaultScene,normalizeLayers,normalizeToken,resolveSceneEvent} from "../app/client/table/model.mjs";
import {rollCheck,rollIcons,systems} from "../app/client/table/systems.mjs";
import {findWeapon,rollDamage,rollDice} from "../app/client/table/weapons.mjs";

test("saves equipment, checks AC, and resolves lethal and compound damage",()=>{
  assert.equal(findWeapon("dd5esrd-spear").dice,"1d6");
  const ally=fromCharacter(nativeAlly);
  assert.equal(findWeapon(ally.weapons[0]).name,"Spear");
  assert.equal(normalizeCharacter({defence:4,resilience:6,dicePool:7}).dicePool,7);
  const enemy=initCombatant({id:"guard",name:"Guard",side:"monster",ac:16,hp:10,maxHP:10,options:[]});
  const attempt=(natural)=>resolveAttack(ally,enemy,{system:"dnd5e",natural,damage:10});
  assert.equal(attempt(12).hp,10);
  assert.equal(attempt(13).death,true);
  assert.equal(attempt(1).hit,false);
  assert.equal(rollDamage("2d10+8+2d6",0,true,()=>0),16);
  assert.equal(rollDice("2d8--3"),null);
  assert.equal(rollCheck(systems.pathfinder2e,20,2,23).degree,"Success");
  assert.deepEqual(rollIcons(2,()=>.99),{dice:[6,6],wrath:6,icons:4});
});

test("area to light to enemy fires once and a copied board retains local bindings",()=>{
  const layers=normalizeLayers([
    {id:"rooms",type:"triggers",items:[{id:"bridge",x:10,y:10,width:30,height:30,activate:["lamp"],dmText:"Read this"}]},
    {id:"lights",type:"lights",items:[{id:"lamp",binding:{type:"area",ref:"bridge"}}]},
    {id:"movie",type:"media",items:[{id:"clip",media:"dm-media:video/clip-asset"}]},
  ]);
  const enemy=normalizeToken({id:"enemy",creatureId:"reptilian-advanced-soldier",bindings:[
    {id:"wake",type:"light",ref:"lamp",encounter:true,soundEnabled:true,sound:"alarm"},
  ]});
  const board={id:"room",layers,monsterTokens:[enemy]};
  const first=resolveSceneEvent(board,defaultScene(),{type:"move",actor:"party",x:24,y:24});
  assert.deepEqual(first.scene.activated,["lamp"]);
  assert.deepEqual(first.scene.revealed,["enemy"]);
  assert.deepEqual(first.sounds,["alarm"]);
  assert.equal(first.start,true);
  assert.equal(first.scene.cues[0].dmText,"Read this");
  const later=resolveSceneEvent(board,first.scene,{type:"move",actor:"party",x:25,y:25});
  assert.equal(later.rows.length,0);
  const copy=cloneForPaste(board,"map");
  assert.notEqual(copy.layers[1].items[0].id,"lamp");
  assert.equal(copy.monsterTokens[0].bindings[0].ref,copy.layers[1].items[0].id);
  assert.equal(copy.layers[0].items[0].activate[0],copy.layers[1].items[0].id);
  assert.deepEqual(boardAssetIds(copy),["clip-asset"]);
});

test("library presets have unique IDs and animation prompts set appearance",async()=>{
  const shelves=[terrainPresets,wallPresets,objectPresets,animationPresets];
  assert.deepEqual(shelves.map(shelf=>shelf.length),[256,288,288,264]);
  for(const shelf of shelves)assert.equal(new Set(shelf.map(item=>item.id)).size,shelf.length);
  const portal=animationFromPrompt("Slow red portal, size 24, 60% opacity",{});
  assert.equal(portal.preset,"portal-1");
  assert.equal(portal.size,24);
  assert.equal(portal.opacity,.6);
  const data=JSON.parse(await readFile(new URL("../app/client/table/data/dnd-monsters.json",import.meta.url),"utf8"));
  assert.equal(data.find(row=>row.id==="adult-red-dragon").attacks[0].damage,"1d10+8+2d4");
});

test("universal projects choose rules independently of the setting and retain custom catalogs",async()=>{
  const {newProject,normalizeProject}=await import("../app/client/project.mjs");
  const fantasy=newProject("universal","Ruins",{system:"pathfinder2e",setting:"fantasy"});
  const space=newProject("universal","Drift",{system:"sw5e",setting:"space"});
  assert.equal(fantasy.missions[0].boards[0].map.style,"ruins");
  assert.equal(space.missions[0].boards[0].map.style,"ship");
  assert.equal(space.includeStarter,false);
  fantasy.catalogs.monsters.push({id:"my-sentry",name:"My sentry",hp:20,ac:12,dice:"2d6"});
  const loaded=normalizeProject(fantasy);
  assert.equal(loaded.catalogs.monsters[0].system,"pathfinder2e");
  assert.equal(loaded.catalogs.monsters[0].attacks[0].damage,"2d6");
});

test("item enchantments persist and only modify their equipped weapon or armor",async()=>{
  const {totals}=await import("../app/client/table/characters.mjs");
  const knight=normalizeCharacter({
    armor:"Plate",miniatureBase:"Brushed steel",previewSlot:"secondary",
    weapons:["dnd5esrd-longsword","dnd5esrd-handaxe"],
    enchantments:[
      {name:"Legacy bonus",stat:"damage",value:1},
      {name:"Runic blade",target:"weapon",item:"dnd5esrd-longsword",stat:"damage",value:3},
      {name:"Warded plate",target:"armor",item:"Plate",stat:"ac",value:2},
    ],
  });
  const saved=normalizeCharacter(JSON.parse(JSON.stringify(knight)));
  const row=fromCharacter(saved);
  assert.equal(saved.previewSlot,"secondary");
  assert.equal(saved.miniatureBase,"Brushed steel");
  assert.equal(attackProfile(row,"dnd5e").damageBonus,4);
  assert.equal(attackProfile({...row,activeSlot:"secondary"},"dnd5e").damageBonus,1);
  assert.equal(totals(saved).ac,20);
  assert.equal(totals({...saved,armor:"Leather"}).ac,11);
});
