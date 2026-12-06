import {cleanConditions} from './conditions.mjs';
import {attackHits,findWeapon,randomDie,rollDamage,rollDice,unarmed,weaponId} from "./weapons.mjs";
import {rollCheck,rollIcons,systems,suggestedPool,systemProficiency} from "./systems.mjs";
import {totals,weaponModifier} from "./characters.mjs";
import {attackKind} from "./attack-motion.mjs";

const signed=value=>value>0?"+"+value:value<0?String(value):"";
const validNumber=(value,fallback,min,max)=>Number.isFinite(value)?Math.max(min,Math.min(max,Math.trunc(value))):fallback;
const dieExpression=(row,action)=>{
  if(action?.damage&&rollDice(action.damage,()=>0))return action.damage.replace(/\s/g,"");
  const name=action?.name??row.attack??"";
  const exact={Tentacle:"2d6+5",Bite:"1d8+2",Claw:"1d6+2",Slam:"1d8+2",Longsword:"1d8+2",
    Shortbow:"1d6+2",Longbow:"1d8+2",Dagger:"1d4+2",Spear:"1d6+2",Greatsword:"2d6+3",Scimitar:"1d6+2",Mace:"1d6+2"};
  return exact[name]??(row.maxHP>=100?"2d10+4":row.maxHP>=40?"2d6+3":"1d6+2");
};

export function initCombatant(row,creature) {
  const fallbackHP=creature?.hp??(row.side==="monster"?12:10);
  const maxHP=validNumber(row.maxHP,fallbackHP,1,9999);
  return {...row,conditions:cleanConditions(row.conditions),maxHP,defence:validNumber(row.defence,creature?.defence??3,1,30),resilience:validNumber(row.resilience,creature?.resilience??4,0,99),dicePool:validNumber(row.dicePool,creature?.dicePool??5,1,30),hp:validNumber(row.hp,maxHP,0,maxHP),ac:validNumber(row.ac,creature?.ac??10,0,99),
    weapons:[weaponId(row.weapons?.[0]??""),weaponId(row.weapons?.[1]??"")],throwable:weaponId(row.throwable??""),
    damageDice:row.damageDice??"",actionIndex:validNumber(row.actionIndex,0,0,100),
    activeSlot:row.activeSlot??(row.side==="monster"?"natural":"primary")};
}
export function fromCharacter(character,side=character.role==="npc"?"ally":"party") {
  const score=totals(character);
  return initCombatant({
    id:crypto.randomUUID(),name:character.name,side,characterId:character.id,character,
    initiative:score.initiative,defence:character.defence??3,resilience:character.resilience??4,dicePool:character.dicePool??suggestedPool(character),bonus:0,out:false,attack:"Attack",roll:"1d20",options:[],strikes:1,creature:"",
    hp:score.hp,maxHP:score.hp,ac:score.ac,weapons:[...character.weapons],throwable:character.throwable,
  });
}
export function tableActor(row,catalog) {
  const creature=catalog?.find(item=>item.id===row.creature);
  return initCombatant(row,creature);
}

export function attackProfile(row,system) {
  const slot=row.activeSlot;
  const equipped=slot==="secondary"?row.weapons[1]:slot==="throwable"?row.throwable:row.weapons[0];
  const action=row.options?.[row.actionIndex];
  const weapon=slot==="natural"?null:findWeapon(equipped)??unarmed;
  if(weapon) {
    const bonus=weaponModifier(row,weapon);
    return {...weapon,bonus:(row.hitBonus??bonus.attack)+(row.character&&system==="pathfinder2e"?systemProficiency(system,row.character.level)-(2+Math.floor((row.character.level-1)/4)):0),damageBonus:weapon.utility?0:bonus.damage,
      dice:row.damageDice||weapon.dice,estimated:false};
  }
  return {name:action?.name??row.attack??"Attack",type:action?.damageType??"Physical",range:action?.range??"5 ft.",
    bonus:validNumber(row.hitBonus,action?.bonus??row.bonus??0,-99,99),dice:row.damageDice||dieExpression(row,action),damageBonus:0,ranged:action?.ranged,
    estimated:!row.damageDice&&!action?.damage};
}

export function hpAfter(target,amount) {
  const hp=Math.max(0,target.hp-amount);
  return {...target,hp};
}
export const canAct=(row,skip=true)=>row.hp!==0&&(!skip||!row.out&&!row.conditions?.includes("incapacitated")&&!row.conditions?.includes("unconscious"));

export function resolveAttack(actor,target,{natural,damage,icons,system,random=Math.random}={}) {
  if(!canAct(actor)||!canAct(target,false)||actor.id===target.id)return null;
  if(natural!==undefined&&(!Number.isInteger(natural)||natural<1||natural>20))return null;
  if(icons!==undefined&&(!Number.isInteger(icons)||icons<0||icons>60))return null;
  if(damage!==undefined&&(!Number.isInteger(damage)||damage<0||damage>9999))return null;
  const profile=attackProfile(actor,system),rules=systems[system];
  const pool=rules?.type==="pool";
  const naturalRoll=pool?null:natural??randomDie(20,random);
  const roll=pool?(icons===undefined?rollIcons(actor.dicePool,random):{icons,dice:[],wrath:null}):null;
  const check=pool?{hit:roll.icons>=target.defence,critical:false,total:roll.icons}:rollCheck(rules,naturalRoll,profile.bonus,target.ac);
  const utility=Boolean(profile.utility);
  let dealt=0;
  if(check.hit&&!utility){
    if(damage!==undefined)dealt=damage;
    else if(pool&&profile.extraDice!==undefined){
      const extra=rollIcons(profile.extraDice,random);
      dealt=Math.max(0,profile.damageBase+extra.icons+profile.damageBonus-target.resilience);
    }else if(pool)dealt=Math.max(0,rollDamage(profile.dice,profile.damageBonus,false,random)-target.resilience);
    else if(rules?.type==="degrees"&&check.critical)dealt=2*rollDamage(profile.dice,profile.damageBonus,false,random);
    else dealt=rollDamage(profile.dice,profile.damageBonus,check.critical,random);
  }
  const result=hpAfter(target,dealt);
  return {id:crypto.randomUUID(),actor:actor.id,name:actor.name,attack:profile.name,target:target.name,targetId:target.id,
    animationKind:attackKind(profile,actor.activeSlot),
    natural:naturalRoll,total:check.total,expression:pool?actor.dicePool+"d6 icons":"1d20"+signed(profile.bonus),dice:pool?roll.dice:[naturalRoll],
    modifier:pool?0:profile.bonus,wrath:roll?.wrath??null,degree:check.degree??"",
    hit:check.hit,utility,damage:dealt,damageExpression:profile.dice,hp:result.hp,actualDamage:target.hp-result.hp,
    death:target.hp>0&&result.hp===0,side:target.side,text:actor.name+" uses "+profile.name+" on "+target.name+".",
    description:utility?profile.properties:"",nextTarget:result};
}

export function applyAttack(state,result) {
  const {nextTarget,...log}=result;
  return {...state,lineup:state.lineup.map(row=>row.id===nextTarget.id?{...row,hp:nextTarget.hp}:row),
    resolvedEntry:state.entry,log:[{...log,round:state.round,entry:state.entry},...state.log].slice(0,200)};
}

export function firstRoundActor(state) {
  const row=state.lineup.find(item=>canAct(item,state.skip));
  if(!row)return state;
  return {...state,round:state.round+1,turn:row.id,entry:state.entry+1,roundEnded:false};
}

export function defaultTurnState(state) {
  return {...state,missRule:state.missRule??"round",roundEnded:state.roundEnded??false};
}
