import test from "node:test";
import assert from "node:assert/strict";
import {generateAdventure, generateStory, places, objectives, storyTypes} from "../app/client/adventure.mjs";
import {activeAttacks, attackKind, motionWeights, phaseAt, timings} from "../app/client/table/attack-motion.mjs";
import {newProject, normalizeProject} from "../app/client/project.mjs";
import {normalizeLayers, normalizeToken, resolveSceneEvent, defaultScene} from "../app/client/table/model.mjs";
import {sceneWithStart} from "../app/client/table/party-state.mjs";

const creatures=Object.values(places).flatMap(env=>env.species).map(id=>({id,name:id}));
const request={environment:"ruins",objective:"rescue",storyType:"mystery",storySeed:"WITNESS",mapSeed:"FORUM",weather:"downpour"};

function linkedFloor(board) {
  const {width,height,tiles}=board.map;
  const passable=i=>i>=0&&i<width*height&&[1,3].includes(tiles[i]);
  const start=tiles.findIndex((_,i)=>passable(i)),seen=new Set([start]),queue=[start];
  for(let i=0;i<queue.length;i++){
    const at=queue[i],left=at%width>0?[at-1]:[],right=at%width<width-1?[at+1]:[];
    for(const next of [...left,...right,at+width,at-width])if(passable(next)&&!seen.has(next)){seen.add(next);queue.push(next);}
  }
  return seen.size===tiles.filter((_,i)=>passable(i)).length;
}

test("generated maps stay connected across environments, objectives and minimum dimensions",()=>{
  for(const environment of Object.keys(places))for(const objective of Object.keys(objectives))for(const [width,height] of [[24,16],[40,26],[52,34]]){
    const {mission}=generateAdventure({...request,environment,objective,width,height,size:8},creatures);
    assert.equal(mission.boards.length,4);
    const ids=new Set(mission.boards.map(board=>board.id));
    for(const board of mission.boards){
      assert.ok(linkedFloor(board),environment+" · "+objective+" · "+board.title);
      assert.ok(board.routes.every(route=>ids.has(route.to)));
      const lights=board.layers.find(layer=>layer.type==="lights").items;
      assert.ok(lights.length>0);
      const spot=board.layers.find(layer=>layer.type==="triggers").items[0];
      assert.ok(board.monsterTokens.every(token=>token.bindings[0].ref===spot.id));
      if(board.monsterTokens.length){
        const result=resolveSceneEvent(board,defaultScene(),{type:"area",ref:spot.id});
        assert.equal(result.rows.length,board.monsterTokens.length);
        assert.ok(result.start);
      }
    }
    assert.equal(mission.boards[0].routes.length,2);
  }
});
test("map and story seeds are independent and editable weather and lights survive project persistence",()=>{
  const first=generateAdventure(request,creatures).mission;
  const second=generateAdventure({...request,storySeed:"ASHES",storyType:"discovery"},creatures).mission;
  const changed=generateAdventure({...request,mapSeed:"CINDERS"},creatures).mission;
  assert.deepEqual(first.boards.map(b=>b.map),second.boards.map(b=>b.map));
  assert.notDeepEqual(first.boards.map(b=>b.map),changed.boards.map(b=>b.map));
  const story=generateStory(request);
  assert.deepEqual(story,generateStory({...request,mapSeed:"CINDERS"}));
  assert.notEqual(story.scenes[3].notes.at(-1),generateStory({...request,storyType:Object.keys(storyTypes).at(-1)}).scenes[3].notes.at(-1));
  const project=normalizeProject({...newProject(),missions:[first]});
  const board=project.missions[0].boards[0];
  const weather=board.layers.find(layer=>layer.type==="weather");
  assert.equal(weather.material,"downpour");
  assert.equal(weather.rotation,-18);
  assert.deepEqual(sceneWithStart(defaultScene(),board).positions.party,board.partyStart);
  assert.equal(normalizeLayers([{type:"weather",rotation:500,material:"bogus"}])[0].rotation,60);
  assert.equal(normalizeLayers([{type:"lights",items:[{preset:"campfire",style:"flicker"}]}])[0].items[0].fixtureSize,5.8);
  const affected=normalizeToken({creatureId:"wolf",display:"model",figure:"werewolf"});
  assert.equal(affected.display,"model");
  assert.equal(affected.figure,"werewolf");
});
test("distinct attack types keep a continuous pose envelope and are scoped to their own board",()=>{
  const examples=[["Service pistol","shot"],["Ion carbine","shot"],["Longsword","sword"],["Lightsaber","saber"],["Plasma blade","saber"],
    ["Longbow","bow"],["Claw","claw"],["Bite","bite"]];
  for(const [name,kind] of examples){
    assert.equal(attackKind({name},"primary"),kind);
    for(let f=0;f<=120;f++){
      const weights=motionWeights(kind,f/120);
      assert.ok(weights.every(w=>Number.isFinite(w)&&w>=0&&w<=1));
      assert.ok(weights.reduce((m,v)=>m+v,0)<=1.000001);
    }
  }
  const animation={id:"swing",boardId:"vault",kind:"saber",from:{x:10,y:10},to:{x:14,y:20},startsAt:1500};
  assert.equal(phaseAt(animation,1500+timings.saber.duration*.5),.5);
  assert.deepEqual(activeAttacks([{animation}],"vault",1400),[animation]);
  assert.deepEqual(activeAttacks([{animation}],"other",1600),[]);
  assert.deepEqual(activeAttacks([{animation}],"vault",1500+timings.saber.duration*2),[]);
});
