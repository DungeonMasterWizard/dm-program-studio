import {fromCharacter,tableActor,attackProfile,canAct,resolveAttack} from "./combat.mjs";
import {roleSounds} from "./model.mjs";
import {systems} from "./systems.mjs";
import {findWeapon,rollDice,weaponLibrary} from "./weapons.mjs";
import {iconMarkup} from "./icons.mjs";

const sign=value=>value>=0?"+"+value:String(value);
const slots={natural:"Creature attack",primary:"Primary",secondary:"Secondary",throwable:"Throwable"};
const labels={party:"Player",ally:"Ally NPC",monster:"Monster"};

export function makeEncounterUI(react,jsx,jsxs,Button) {
  const b=(children,onClick,props={})=>jsx(Button,{small:true,children,onClick,...props});
  const icon=(name)=>jsx("span",{className:"dm-icon-wrap","aria-hidden":true,dangerouslySetInnerHTML:{__html:iconMarkup(name)}});
  const field=(label,child)=>jsxs("label",{className:"dm-field",children:[jsx("span",{children:label}),child]});
  const row=(...children)=>jsxs("div",{className:"dm-controls",children});
  const opt=(value,label)=>jsx("option",{value,children:label},value);
  const select=(value,items,change)=>jsx("select",{value,onChange:event=>change(event.target.value),children:items.map(([key,label])=>opt(key,label))});
  const toggle=(label,checked,change)=>jsxs("label",{className:"dm-check",children:[
    jsx("input",{type:"checkbox",checked,onChange:event=>change(event.target.checked)}),label,
  ]});
  const quantity=(label,value,min,max,commit)=>field(label,jsx("input",{
    type:"number",min,max,defaultValue:value,key:String(value),"aria-label":label,
    onBlur:event=>{
      const next=Number(event.target.value);
      if(event.target.value!==""&&Number.isFinite(next)&&next!==value)commit(Math.max(min,Math.min(max,Math.trunc(next))));
      else event.target.value=value;
    },
    onKeyDown:event=>{if(event.key==="Enter"){event.preventDefault();event.target.blur();}},
  }));
  const librarySelect=(value,system,throwable,commit)=>{
    const groups=systems[system]?.groups??[];
    const rows=weaponLibrary().filter(item=>!throwable||item.throwable).sort((a,b)=>Number(groups.includes(b.group))-Number(groups.includes(a.group)));
    return select(value,[["","Unequipped"],...rows.map(item=>[item.id,item.name+" · "+(item.dice||"Utility")+" · "+item.group])],commit);
  };
  function soundsEditor(table){
    return jsxs("div",{className:"dm-combat-sounds",children:Object.entries(roleSounds).map(([side,label])=>jsxs("section",{className:"dm-section",children:[
      jsx("h4",{children:label}),
      ...["damage","death"].map(event=>field(event==="damage"?"Damage taken":"Death",select(table.sounds[side+"-"+event]??"",
        [["","Silent"],...table.tracks.map(track=>[track.id,track.name])],value=>table.setSound(side+"-"+event,value)))),
    ]},side))});
  }
  return function TableEncounter({visible,state,dispatch,close,table,loadPlaced,startCombat,readAloud}) {
    const [selected,setSelected]=react.useState("");
    const [targetId,setTargetId]=react.useState("");
    const [saved,setSaved]=react.useState("");
    const [enemy,setEnemy]=react.useState("");
    const [name,setName]=react.useState("");
    const [initiative,setInitiative]=react.useState("");
    const [side,setSide]=react.useState("party");
    const [attackValue,setAttackValue]=react.useState("");
    const [damageValue,setDamageValue]=react.useState("");
    const [notice,setNotice]=react.useState("");
    const acted=react.useRef(null);
    const dragged=react.useRef("");
    const lineup=state.lineup.map(row=>tableActor(row,table.creatures));
    const active=lineup.find(row=>row.id===state.turn);
    const actor=lineup.find(row=>row.id===selected)??active??lineup[0];
    const profile=actor?attackProfile(actor,table.system):null;
    const opponents=actor?lineup.filter(row=>row.id!==actor.id&&canAct(row,false)&&((actor.side==="monster")!==(row.side==="monster"))):[];
    const target=opponents.find(row=>row.id===targetId)??opponents[0];
    const pool=systems[table.system]?.type==="pool";
    const resolved=state.resolvedEntry===state.entry&&!!state.turn;
    const limitReached=lineup.length>=64;

    function edit(row,patch,remember=false){
      dispatch({type:"edit",id:row.id,patch});
      if(remember&&row.characterId)table.rememberLoadout(row,patch);
    }
    function hp(row,value){
      if(value<row.hp)table.combatAudio(row.side,row.hp-value,value===0);
      edit(row,{hp:value});
    }
    function equip(row,index,value){
      const weapons=[...row.weapons];weapons[index]=value;
      edit(row,{weapons,activeSlot:index===0?"primary":"secondary",damageDice:""},true);
    }
    function run(row,against,manual={}){
      const result=resolveAttack(row,against,{...manual,system:table.system});
      if(!result){setNotice("Choose a valid attacker, target, and roll.");return;}
      result.text=readAloud?.(row,against,result.attack)??result.text;
      result.animation=table.attackAnimation?.(row,against,result);
      dispatch({type:"table-attack",result,entry:state.entry,advanceOnMiss:row.side==="monster"&&row.id===state.turn&&!result.hit});
      table.combatAudio(against.side,result.actualDamage,result.death);
      setNotice(result.hit?result.utility?result.description:result.attack+" hit "+against.name+" for "+result.damage+" damage.":result.attack+" missed "+against.name+".");
      setAttackValue("");setDamageValue("");
    }
    react.useEffect(()=>{
      if(!state.round||!state.autoRoll||!active||active.side!=="monster"||!canAct(active,state.skip)||resolved||state.roundEnded)return;
      if(table.pausedAfterUndo())return;
      const key=table.missionId+":"+state.entry;
      if(acted.current===key)return;
      const available=lineup.filter(row=>row.side!=="monster"&&canAct(row,state.skip));
      if(!available.length)return;
      acted.current=key;
      run(active,available[Math.floor(Math.random()*available.length)]);
    },[state.entry,state.round,state.autoRoll,state.roundEnded,table.missionId,lineup.length]);
    react.useEffect(()=>{if(state.turn){setSelected(state.turn);setAttackValue("");setDamageValue("");}},[state.turn]);
    react.useEffect(()=>{
      if(!visible)return;
      const dismiss=event=>{if(event.key==="Escape"&&!document.querySelector("dialog[open]"))close();};
      window.addEventListener("keydown",dismiss);
      return ()=>window.removeEventListener("keydown",dismiss);
    },[visible,close]);
    if(!visible)return null;

    function submit(event) {
      event.preventDefault();
      if(!actor||!target)return;
      if(attackValue===""){setNotice(pool?"Enter the icons rolled.":"Enter the d20 you rolled.");return;}
      const value=Number(attackValue),damage=damageValue===""?undefined:Number(damageValue);
      run(actor,target,{...(pool?{icons:value}:{natural:value}),damage});
    }
    function addSaved(){
      const person=table.characters.find(row=>row.id===saved);
      if(person)dispatch({type:"add",rows:[fromCharacter(person)]});
    }
    const editor=actor&&jsxs("section",{className:"dm-section dm-attack-panel",children:[
      jsx("h3",{children:actor.name}),
      row(field("Attack slot",select(actor.activeSlot,Object.entries(slots).filter(([key])=>actor.side==="monster"||key!=="natural"),value=>edit(actor,{activeSlot:value,damageDice:""}))),
        actor.activeSlot==="natural"&&actor.options.length>0?field("Creature action",select(String(actor.actionIndex),
          actor.options.map((item,index)=>[String(index),item.name]),value=>edit(actor,{actionIndex:Number(value),damageDice:""}))):null),
      jsxs("details",{className:"dm-attack-settings",children:[jsx("summary",{children:"Weapons and roll overrides"}),
      row(field("Primary weapon",librarySelect(actor.weapons[0],table.system,false,value=>equip(actor,0,value))),
        field("Secondary weapon",librarySelect(actor.weapons[1],table.system,false,value=>equip(actor,1,value))),
        field("Throwable",librarySelect(actor.throwable,table.system,true,value=>edit(actor,{throwable:value,activeSlot:"throwable",damageDice:""},true)))),
      row(field("Damage dice override",jsx("input",{
        type:"text",defaultValue:actor.damageDice,placeholder:profile.dice||"Utility",key:actor.id+actor.activeSlot+actor.damageDice,
        onBlur:event=>{
          const raw=event.target.value.trim();
          if(!raw||raw==="1"||rollDice(raw,()=>0))edit(actor,{damageDice:raw});
          else {setNotice("Enter a damage expression such as 2d6+3.");event.target.value=actor.damageDice;}
        },
      })),
      pool?quantity("Attack pool (d6)",actor.dicePool,1,30,value=>edit(actor,{dicePool:value})):
        actor.side==="monster"?quantity("Attack bonus",actor.hitBonus??profile.bonus,-20,30,value=>edit(actor,{hitBonus:value})):null),
      ]}),
      jsx("p",{className:"dm-summary",children:profile.name+" · "+(pool?actor.dicePool+"d6":sign(profile.bonus)+" to hit")+" · "+
        (profile.dice||"Utility")+(profile.damageBonus?sign(profile.damageBonus):"")+" "+profile.type+" · "+profile.range}),
      profile.estimated&&jsx("small",{className:"dm-muted",children:"Editable damage preset. Verify the creature’s exact dice against your rulebook."}),
      profile.properties&&jsx("small",{className:"dm-muted",children:profile.properties}),
      jsx("form",{className:"dm-form",onSubmit:submit,children:row(
        field("Target",select(target?.id??"",opponents.map(row=>[row.id,row.name+(pool?" · Defence "+row.defence:" · AC "+row.ac)]),setTargetId)),
        field(pool?"Icons rolled":"Natural d20",jsx("input",{type:"number",min:pool?0:1,max:pool?60:20,value:attackValue,
          onChange:event=>setAttackValue(event.target.value),required:true})),
        field("Damage rolled",jsx("input",{type:"number",min:0,max:9999,value:damageValue,placeholder:"Roll for me",
          onChange:event=>setDamageValue(event.target.value)})),
        jsx(Button,{small:true,type:"submit",look:"primary",disabled:!target||!canAct(actor),children:"Apply attack"})),
      }),
      b("Roll attack and damage",()=>run(actor,target),{disabled:!target||!canAct(actor)}),
    ]});

    return jsxs("aside",{className:"dm-encounter-drawer","aria-label":"Encounter",children:[
      jsxs("header",{className:"dm-encounter-title",children:[
        jsxs("h2",{children:[icon("sword"),state.title||"Encounter"]}),
        b(icon("close"),close,{"aria-label":"Close encounter",title:"Close encounter"}),
      ]}),
      jsxs("div",{className:"dm-encounter",children:[
        jsxs("header",{className:"dm-encounter-header",children:[
          jsx("strong",{role:"status",children:!state.round?"Ready to start":state.roundEnded?"Round "+state.round+" ended":
            "Round "+state.round+" · "+(active?.name??"Choose a turn")+(resolved?" · Action resolved":"")}),
          row(b(!state.round?"Start encounter":state.roundEnded?"Start next round":"Next turn",()=>state.round?
            dispatch({type:state.roundEnded?"table-round":"next"}):startCombat(),{look:"primary",disabled:!lineup.length&&!table.placedCount}),
          b("End encounter",()=>dispatch({type:"end"}),{disabled:!state.round&&!lineup.some(row=>row.side==="monster")}),
          b("Sort initiative",()=>dispatch({type:"sort"})),b("Undo",table.undo,{disabled:!table.canUndo})),
        ]}),
        jsxs("details",{className:"dm-section",open:!lineup.length,children:[jsx("summary",{children:"Add to initiative"}),
        row(field("Saved player / ally NPC",select(saved,[["","Choose saved character"],...table.characters.map(item=>[item.id,item.name+" · "+(item.role==="npc"?"Ally":"Player")])],setSaved)),
          b("Add character",addSaved,{disabled:!saved||limitReached}),
          field("Creature catalog",select(enemy,[["","Choose a monster"],...table.creatures.map(item=>[item.id,item.name+" · HP "+item.hp+" / "+(pool?"Def ":"AC ")+item.ac])],setEnemy)),
          b("Add monster",()=>table.addCreature(enemy),{disabled:!enemy||limitReached}),
          b("Add placed enemies",loadPlaced,{disabled:!table.placedCount||limitReached})),
        ]}),
        editor,
        jsxs("details",{className:"dm-section",children:[
          jsx("summary",{children:"Quick add, round rules, and sounds"}),
          jsxs("form",{className:"dm-form",onSubmit:event=>{
            event.preventDefault();
            if(!name.trim())return;
            const person=table.quickActor(name.trim(),side,initiative===""?0:Number(initiative));
            dispatch({type:"add",rows:[person]});setName("");setInitiative("");
          },children:[row(
            field("Name",jsx("input",{value:name,onChange:event=>setName(event.target.value),maxLength:100})),
            field("Role",select(side,Object.entries(labels),setSide)),
            field("Initiative",jsx("input",{type:"number",value:initiative,onChange:event=>setInitiative(event.target.value)})),
            jsx(Button,{small:true,type:"submit",disabled:!name.trim()||limitReached,children:"Quick add"})),
          ]}),
          row(toggle("Auto-roll monster attacks",state.autoRoll,value=>dispatch({type:"setting",key:"autoRoll",value})),
            toggle("Skip incapacitated turns",state.skip,value=>dispatch({type:"setting",key:"skip",value})),
            toggle("Start at Alert 4",state.alertStart,value=>dispatch({type:"setting",key:"alertStart",value})),
            field("On monster miss",select(state.missRule??"round",[["round","End round"],["turn","Advance to next turn"]],value=>dispatch({type:"setting",key:"missRule",value})))),
          soundsEditor(table),
        ]}),
        jsxs("div",{className:"dm-combat-grid",children:[
          jsxs("section",{className:"dm-section dm-lineup",children:[
            jsx("h3",{children:"Initiative order"}),
            !lineup.length&&jsx("p",{className:"dm-muted",children:"Add a saved character or a creature to begin."}),
            ...lineup.map(rowData=>jsxs("div",{
              className:"dm-combatant","data-dead":rowData.hp===0,"data-active":state.turn===rowData.id,draggable:true,
              onDragStart:()=>{dragged.current=rowData.id;},onDragOver:event=>event.preventDefault(),
              onDrop:event=>{event.preventDefault();if(dragged.current)dispatch({type:"move",from:dragged.current,to:rowData.id});dragged.current="";},
              onContextMenu:()=>table.select({kind:"combatant",id:rowData.id}),children:[
                row(b(rowData.name,()=>{setSelected(rowData.id);table.select({kind:"combatant",id:rowData.id});},
                  {"aria-pressed":actor?.id===rowData.id}),
                  jsx("span",{className:"dm-muted",children:rowData.hp===0?"Incapacitated":labels[rowData.side]??rowData.side})),
                row(quantity("Initiative",rowData.initiative,-20,99,value=>edit(rowData,{initiative:value})),
                  quantity("Current HP",rowData.hp,0,rowData.maxHP,value=>hp(rowData,value)),
                  quantity("Starting HP",rowData.maxHP,1,9999,value=>edit(rowData,{maxHP:value,hp:Math.min(value,rowData.hp)})),
                  pool?quantity("Defence",rowData.defence,1,30,value=>edit(rowData,{defence:value})):quantity("AC",rowData.ac,0,99,value=>edit(rowData,{ac:value})),
                  pool?quantity("Resilience",rowData.resilience,0,99,value=>edit(rowData,{resilience:value})):null),
                row(toggle("Incapacitated",rowData.out,value=>edit(rowData,{out:value})),
                  b("Condition rings",()=>table.openActor(rowData.characterId||rowData.tokenId||rowData.id)),
                  !rowData.characterId&&!rowData.tokenId&&b("Place on map",()=>table.setMove(rowData.id),{disabled:table.mode!=="run"}),
                  b("Take turn",()=>dispatch({type:"activate",id:rowData.id}),{disabled:!canAct(rowData,state.skip)}),
                  b("Remove",()=>dispatch({type:"remove",id:rowData.id}))),
              ],
            },rowData.id)),
          ]}),
        ]}),
        notice&&jsx("p",{className:"dm-summary",role:"status",children:notice}),
        state.log.length>0&&jsxs("section",{className:"dm-section",children:[
          jsx("h3",{children:"Attack results"}),
          ...state.log.slice(0,12).map(item=>jsx("p",{className:"dm-roll-result",children:
            (item.text||item.name+" uses "+item.attack)+
            (item.hit===undefined?" · "+item.total:item.hit?" · "+item.total+" hits · "+item.damage+" damage · "+item.hp+" HP remains":
              " · "+item.total+" misses")+(item.death?" · Target dies":"")+(item.wrath?" · Wrath "+item.wrath:"")},item.id)),
        ]}),
      ]}),
    ]});
  };
}
