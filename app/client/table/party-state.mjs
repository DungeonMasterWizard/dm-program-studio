import {activeConditions,cleanConditions} from './conditions.mjs';
export const bounded=v=>Math.max(0,Math.min(100,Number.isFinite(v)?v:50));
export function sceneWithStart(scene,board){
  if(scene.positions?.party||!Number.isFinite(board?.partyStart?.x)||!Number.isFinite(board?.partyStart?.y))return scene;
  return {...scene,positions:{...scene.positions,party:{x:bounded(board.partyStart.x),y:bounded(board.partyStart.y)}}};
}
export function actorPosition(scene,person,index=0){
  return scene.positions?.[person.id]??{x:bounded((scene.positions?.party?.x??50)+((index%4)-1.5)*6),y:bounded((scene.positions?.party?.y??60)+(Math.floor(index/4)+1)*7)};
}
export function moveParty(scene,people,x,y){
  const from=scene.positions?.party??{x:50,y:60},dx=x-from.x,dy=y-from.y;
  const before=people.map((p,i)=>actorPosition(scene,p,i));
  const safeX=Math.max(-Math.min(from.x,...before.map(p=>p.x)),Math.min(dx,100-Math.max(from.x,...before.map(p=>p.x))));
  const safeY=Math.max(-Math.min(from.y,...before.map(p=>p.y)),Math.min(dy,100-Math.max(from.y,...before.map(p=>p.y))));
  return [{actor:'party',x:from.x+safeX,y:from.y+safeY},...people.map((p,i)=>({actor:p.id,x:before[i].x+safeX,y:before[i].y+safeY}))];
}
export function combatForActor(lineup,id){return lineup?.find(row=>row.characterId===id||row.tokenId===id||row.id===id);}
export const actorConditions=(scene,id,lineup)=>activeConditions(scene.actorSettings?.[id]?.conditions,combatForActor(scene.combatants??lineup,id));
export function actorSetting(scene,id,patch){
  return {...scene,actorSettings:{...scene.actorSettings,[id]:{...scene.actorSettings?.[id],...patch,
    ...(patch.conditions?{conditions:cleanConditions(patch.conditions)}:{})}}};
}
