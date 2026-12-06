import {findWeapon} from "./weapons.mjs";

export const loadoutSlots=[["primary","Primary weapon"],["secondary","Secondary weapon"],["throwable","Throwable"]];
export const equippedId=(person,slot)=>slot==="throwable"?person.throwable:person.weapons?.[slot==="secondary"?1:0];

const modern="modernmilitaryhouserules-", sci="scifihouserules-";
const fixed={
  [modern+"m4"]:"m4",[modern+"p90"]:"p90",[modern+"rocket-launcher"]:"rocket",
  [modern+"service-pistol"]:"service-pistol",[modern+"heavy-pistol"]:"heavy-pistol",
  [modern+"revolver"]:"revolver",[modern+"smg"]:"smg",[modern+"patrol-carbine"]:"patrol",
  [modern+"assault-rifle"]:"assault",[modern+"battle-rifle"]:"battle",[modern+"marksman"]:"marksman",
  [modern+"sniper"]:"sniper",[modern+"light-support"]:"support",[modern+"shotgun"]:"shotgun",
  [sci+"pulse-pistol"]:"pulse-pistol",[sci+"gauss-pistol"]:"gauss-pistol",
  [sci+"ion-carbine"]:"ion",[sci+"plasma-rifle"]:"plasma",[sci+"arc-launcher"]:"arc",[sci+"rail-rifle"]:"rail",
  [sci+"cryo-carbine"]:"cryo",[sci+"sonic-projector"]:"sonic",[sci+"beam-cutter"]:"cutter",
  "space-carbine":"space-carbine","space-sidearm":"space-pistol","space-blade":"plasma-blade",
  "sc-gauss":"gauss","sc-psionic":"psionic-blade","sc-spines":"needle","sc-flame":"flame",
  "wg-boltgun":"impact","wg-lasgun":"beam","wg-laspistol":"light-pistol","wg-plasma":"plasma-heavy","wg-chainsword":"chain-blade",
};
export function equipmentAppearance(id){
  const item=findWeapon(id);
  if(!item||item.id==="unarmed")return "";
  if(fixed[item.id])return fixed[item.id];
  const idPart=item.id.replace(/^(?:dnd5esrd|pf2)-/,"");
  if(item.group==="D&D 5e SRD"||item.id.startsWith("pf2-"))return idPart;
  const name=item.name.toLowerCase();
  const patterns=[
    [/light[ -]?s(?:aber|abre)|(?:plasma|energy|psionic) blade/,"plasma-blade"],
    [/grenade|charge|decoy/,/smoke/.test(name)?"smoke":/flash/.test(name)?"flash":/plasma|ion/.test(name)?"energy-grenade":"frag"],
    [/launcher/,"rocket"],[/pistol|sidearm/,"pulse-pistol"],[/shotgun/,"shotgun"],[/rifle|carbine|blaster|gun/,"ion"],
    [/crossbow/,"light-crossbow"],[/bow/,"longbow"],[/axe/,"battleaxe"],[/hammer/,"warhammer"],[/staff/,"quarterstaff"],
    [/lance|pike|spear/,"spear"],[/sword/,"longsword"],[/dagger|knife/,"dagger"],[/blade/,"vibroblade"],[/mace/,"mace"],[/baton/,"stun-baton"],
  ];
  return patterns.find(([pattern])=>pattern.test(name))?.[1]??"";
}

