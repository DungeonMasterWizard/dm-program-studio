export const conditions=[
  ['incapacitated','Incapacitated','#dc354d'],['blinded','Blinded','#737f91'],['charmed','Charmed','#e660aa'],['deafened','Deafened','#9da9b7'],
  ['exhaustion','Exhaustion','#bb7d42'],['frightened','Frightened','#bd68e9'],['grappled','Grappled','#e59a33'],['invisible','Invisible','#70e1e8'],
  ['paralyzed','Paralyzed','#e7cb42'],['petrified','Petrified','#b1a390'],['poisoned','Poisoned','#77be45'],['prone','Prone','#4699e8'],
  ['restrained','Restrained','#e67536'],['stunned','Stunned','#c9b343'],['unconscious','Unconscious','#8f85e3'],['concentrating','Concentrating','#50c8ac'],
  ['burning','Burning','#f06038'],['bleeding','Bleeding','#ae3349'],['blessed','Blessed','#f4d883'],['marked','Marked','#df6ec9'],
];
export const cleanConditions=value=>[...new Set((Array.isArray(value)?value:[]).filter(id=>conditions.some(([key])=>key===id)))];
export function activeConditions(value,row){
  const list=cleanConditions(value);
  if((row?.hp===0||row?.out||row?.conditions?.includes('incapacitated'))&&!list.includes('incapacitated'))list.unshift('incapacitated');
  return [...new Set([...list,...cleanConditions(row?.conditions)])];
}
const ns='http://www.w3.org/2000/svg';
export function conditionRingSVG(values){
  const selected=conditions.filter(([id])=>values.includes(id));
  if(!selected.length)return '';
  const radius=44,total=selected.length,ring=15,pad=radius+total*ring+8,diameter=pad*2;
  return `<svg xmlns="${ns}" viewBox="${-pad} ${-pad} ${diameter} ${diameter}" aria-label="${selected.map(([,label])=>label).join(', ')}"><defs>${selected.map(([,label],i)=>{
    const r=radius+i*ring;return `<path id="condition-${i}" d="M ${-r} 0 A ${r} ${r} 0 1 1 ${r} 0 A ${r} ${r} 0 1 1 ${-r} 0"/>`;
  }).join('')}</defs>${selected.map(([,label,color],i)=>{
    const r=radius+i*ring;return `<circle r="${r}" fill="none" stroke="#111820" stroke-width="16"/><circle r="${r}" fill="none" stroke="${color}" stroke-width="13"/><text fill="#101720" font-family="Open Sans, sans-serif" font-weight="800" font-size="10" letter-spacing=".5"><textPath href="#condition-${i}" startOffset="8%">${label.toUpperCase()} · ${label.toUpperCase()}</textPath></text>`;
  }).join('')}</svg>`;
}
export const conditionRingImage=values=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(conditionRingSVG(values));
