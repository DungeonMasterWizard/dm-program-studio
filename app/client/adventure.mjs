import {places, objectives, storyTypes} from "./adventure-data.mjs";
import {blankGrid, newBoard, newMission, str, uid, whole} from "./project.mjs";
import {makeEnemyToken, newLayer, normalizeLayers, fixtureTypes} from "./table/model.mjs";
import {weatherPresets} from "./table/weather.mjs";

export {places, objectives, storyTypes};

function randomFor(seed) {
  let state = 2166136261;
  for (const character of seed) state = Math.imul(state ^ character.codePointAt(0), 16777619);
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let n = Math.imul(state ^ (state >>> 15), state | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(items, random) {
  const order = [...items];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
const pick = (record, key, fallback) => Object.hasOwn(record, key) ? key : fallback;
const thematic = (values, i) => values[i % values.length];
export function adventureSettings(value = {}) {
  return {
    environment:pick(places, value.environment ?? value.style, "ruins"),
    objective:pick(objectives, value.objective, "rescue"),
    storyType:pick(storyTypes, value.storyType, "mystery"),
    mapSeed:str(value.mapSeed, 80).trim() || "RIVER-17",
    storySeed:str(value.storySeed, 80).trim() || "COPPER-42",
    weather:pick(weatherPresets, value.weather, "off"),
    width:whole(value.width, 24, 52, 40), height:whole(value.height, 16, 34, 26),
    scenes:whole(value.scenes, 1, 4, 4), level:whole(value.level, 1, 20, 3),
    size:whole(value.size, 1, 8, 4), grid:value.grid !== false,
    purpose:value.purpose === "map" ? "map" : "mission",
    system:value.system, setting:value.setting, prompt:str(value.prompt, 2400).trim(),
  };
}
export function newAdventureSeed() {
  return Array.from(crypto.getRandomValues(new Uint16Array(2)), n => n.toString(36).toUpperCase().padStart(4,"0")).join("-");
}
function route(board, label) {
  return {to:board.id, label, match:"all", maxAlert:4, permissions:[]};
}

export function generateStory(value) {
  const settings = adventureSettings(value);
  const {environment, objective, storyType, storySeed} = settings;
  const place = places[environment], job = objectives[objective], genre = storyTypes[storyType];
  const random = randomFor([storySeed, environment, objective, storyType].join("|"));
  const count = settings.purpose === "map" ? 1 : settings.scenes;
  const [witness, rival] = shuffle(["Iris Vale","Galen Moss","Nell Vey","Oren Pike","Mira Senn","Perrin Doss","Asha Corin","Tobin Reed"], random);
  const [arrival, questioning, evidence, finale] = shuffle(place.sites, random);
  const title = thematic(job.titles, Math.floor(random() * job.titles.length)) + " at " + finale.replace(/^The /, "");
  const dc = Math.min(19, 11 + Math.floor(settings.level / 3));
  const intro = {
    title:arrival, readAloud:place.sensory+" "+witness+" lifts a hand from the doorway and waves you closer.",
    notes:[witness+", "+place.witness+", asks the party to "+job.goal+". They are worried because "+place.deadline+".",
      "“"+job.quote+"”", "Offer two leads. "+rival+" can talk at "+questioning+". A physical trace remains at "+evidence+"."],
    handout:"Two places are marked on the message. "+questioning+" and "+evidence+".",
    hints:["Ask who saw the last crossing.","The witness can name two leads.","Either lead points toward "+finale+"."],
  };
  const talk = {
    title:questioning, readAloud:"Someone has set out "+job.evidence+" in full view. "+rival+" keeps one hand on it.",
    notes:[rival+" says, “I’ll tell you what I saw if you can keep the next person safe.”",genre.test,
      "The witness describes a route to "+finale+". If talks fail, the guards respond and the physical evidence is still accessible."],
    handout:"A short passage leads to "+finale+". The witness has drawn the last turn twice.",
    hints:["Ask what happened just before the warning.","Offer the witness privacy or safe passage.","Check the angle of the last turn on the sketch."],
  };
  const trace = {
    title:evidence, readAloud:"The light catches "+place.clue+". A second mark lies underneath it.",
    notes:[witness+" says, “Look at the bottom mark. That’s the part they couldn’t change.”",
      "On a DC "+dc+" check, a closer inspection leads straight to "+finale+". On a miss, give the clue and advance the deadline.",
      "The marks show that "+genre.twist+". If the party stirs the local guards, they can retreat or bargain for time."],
    handout:"A rubbing preserves both marks. The newest one points to "+finale+".",
    hints:["The newest mark sits over older material.","Find a matching impression next to it.","Follow the repeated symbol to "+finale+"."],
  };
  const end = {
    title:finale, readAloud:"The final threshold stands open a hand’s breadth. Beyond it you can see "+place.artifact+".",
    notes:[witness+" says, “Tell me who goes first. I’ll stand by what we decide here.”",
      "At the marked objective, "+job.action+". The party can bargain, distract the guardians, or fight.",
      "Reveal that "+genre.twist+". The party must "+job.decision+".",
      "Success — "+job.ending, "If time runs out — "+job.cost, "Next session — "+genre.next],
    handout:"Inside the threshold, three fresh marks show which part of the mechanism was last moved.",
    hints:["Examine the three fresh marks.","Use the lead you brought from the earlier scene.","Have one person keep the way open while another completes the objective."],
  };
  const scenes = count===1 ? [{...end, notes:[...intro.notes,...end.notes]}] : count===2 ? [
    {...intro, notes:[...intro.notes,...trace.notes, "Both leads point toward "+finale+"."]},end,
  ] : count===3 ? [intro,{...talk,notes:[...talk.notes,...trace.notes]},end] : [intro,talk,trace,end];
  const brief = [
    witness+", "+place.witness+", approaches while "+place.group+" argue at "+arrival+". "+job.goal[0].toUpperCase()+job.goal.slice(1)+". In three beats, "+place.deadline+".",
    "Give the party a clear consequence at each step. Seeking help, following the clue, and facing the guardians all lead to "+finale+".",
    settings.prompt ? "DM direction — "+settings.prompt : "",
  ].filter(Boolean).join("\n\n");
  return {title, brief, scenes};
}

function createLayout(settings, index) {
  const {width:w,height:h,environment,objective,mapSeed} = settings;
  const random = randomFor([mapSeed, environment, objective, index].join("|"));
  const natural = ["forest","cavern","ice","desert"].includes(environment);
  const tiles = blankGrid(w,h,environment);
  const rooms = [], radiusX = Math.max(3,Math.floor(w*.108)), radiusY = Math.max(2,Math.floor(h*.115));
  const tile = (x,y) => tiles.tiles[y*w+x];
  const fill = (x,y,type) => {if(x>0&&y>0&&x<w-1&&y<h-1)tiles.tiles[y*w+x]=type;};
  for(let n=0;n<6;n++){
    const x = n===4?Math.floor(w*.5):Math.round(w*[.19,.5,.81][n%3]+(random()-.5)*3);
    const y = n===4?Math.round(h*.70):Math.round(h*(n<3?.26:.71)+(random()-.5)*2);
    const rx = n===4?Math.max(radiusX,Math.ceil(w*.14)):radiusX+(random()>.5?1:0);
    const ry = n===4?Math.max(radiusY,Math.ceil(h*.15)):radiusY+(random()>.5?1:0);
    rooms.push({x,y,rx,ry});
    for(let dy=-ry;dy<=ry;dy++)for(let dx=-rx;dx<=rx;dx++){
      if(n===4||!natural||dx*dx/(rx+.1)**2+dy*dy/(ry+.1)**2<1.12)fill(x+dx,y+dy,1);
    }
  }
  const edges=[[0,1],[1,2],[3,4],[4,5],[0,3],[1,4],[2,5]];
  const sets = rooms.map((_,i)=>i);
  const group = n => sets[n] === n ? n : group(sets[n]);
  const entrances=[];
  for(const [a,b] of shuffle(edges,random)){
    const connected=group(a)===group(b);
    if(connected&&objective!=="escort"&&random()<.62)continue;
    sets[group(a)]=group(b);
    let {x,y}=rooms[a];
    const end=rooms[b], first=random()>.5;
    while(x!==end.x||y!==end.y){
      const horizontal=x!==end.x && (y===end.y || (natural?random()<.55:first));
      if(horizontal)x+=Math.sign(end.x-x);else y+=Math.sign(end.y-y);
      if(!tile(x,y))entrances.push({x,y});
      fill(x,y,1);fill(x+1,y,1);fill(x,y+1,1);
      if(objective==="escort")fill(x+1,y+1,1);
    }
  }
  for(const [i,{x,y}] of entrances.entries()){
    if(!natural&&i%13===4&&["ship","ruins","crypt"].includes(environment))fill(x,y,3);
  }
  const objectiveRoom=thematic(shuffle([rooms[0],rooms[2],rooms[3],rooms[5]],random),index);
  const layoutRandom = randomFor([mapSeed,environment,objective,index,"furnishing"].join("|"));
  const fixturePoints = rooms.map((room,i)=>({x:room.x+(i%2?1:-1)*Math.max(1,room.rx-1),y:room.y-Math.max(1,room.ry-1)}))
    .filter(p=>tile(p.x,p.y)===1);
  const enemyPoints = shuffle(rooms.filter((_,i)=>i!==4).flatMap(room=>[{x:room.x-1,y:room.y},{x:room.x+1,y:room.y+1}]),layoutRandom)
    .filter(p=>tile(p.x,p.y)===1&&Math.hypot(p.x-objectiveRoom.x,p.y-objectiveRoom.y)>1.1);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    if(tile(x,y)!==0)continue;
    const next=[tile(x-1,y),tile(x+1,y),tile(x,y-1),tile(x,y+1)].some(v=>v===1||v===3);
    if(natural){if(environment==="cavern"&&next&&random()>.35)fill(x,y,5);}
    else if(environment==="harbor"){fill(x,y,4);}
    else if(next)fill(x,y,2);
    else if(environment==="crypt"&&random()>.88&&x>w*.32&&x<w*.66)fill(x,y,4);
  }
  return {tiles,rooms,objectiveRoom,fixturePoints,enemyPoints,random:layoutRandom,start:rooms[4]};
}

function buildScene(text, settings, index, creatures, count) {
  const place=places[settings.environment], job=objectives[settings.objective];
  const {tiles,rooms,objectiveRoom,fixturePoints,enemyPoints,random,start}=createLayout(settings,index);
  const board=newBoard(text.title,tiles);
  const point=(x,y)=>({x:(x+.5)*100/tiles.width,y:(y+.5)*100/tiles.height});
  board.readAloud=text.readAloud;
  board.notes=text.notes.join("\n\n");
  board.handout=text.handout;
  board.hints=text.hints;
  board.grid=false;
  board.partyStart={x:(start.x+.5)*100/tiles.width,y:Math.min(65,(start.y+.5)*100/tiles.height-8)};
  if(settings.grid)board.layers.push({...newLayer("grid"),size:100/tiles.width});
  const objects=newLayer("objects");
  objects.items.push({id:uid(),name:index===count-1?"Mission objective":"Scene clue",preset:job.prop,...point(objectiveRoom.x,objectiveRoom.y),size:4.3});
  for(const [i,room] of rooms.entries()){
    for(const side of [-1,1]){
      const x=room.x+side*Math.max(2,room.rx-1),y=room.y+Math.max(1,room.ry-1);
      if(tiles.tiles[y*tiles.width+x]!==1)continue;
      objects.items.push({id:uid(),name:i===4?"Entry supplies":"Furnishing",preset:thematic(place.props,Math.floor(random()*place.props.length)),
        ...point(x,y),size:3.0+random()*2.4,rotation:Math.round(random()*360)});
    }
  }
  board.layers.push(objects);
  const lighting=newLayer("lights");
  lighting.items=fixturePoints.map((p,i)=>{
    const preset=thematic(place.lights,i+index),fixture=fixtureTypes[preset];
    return {id:uid(),name:fixture.name,preset,...point(p.x,p.y),size:fixture.radius,fixtureSize:fixture.fixtureSize,
      color:fixture.color,style:fixture.style??"steady",softness:.84,opacity:.53,speed:.7+random()*.55};
  });
  board.layers.push(lighting);
  if(settings.weather!=="off")board.layers.push({...newLayer("weather"),material:settings.weather});
  const triggers=newLayer("triggers"),goal=point(objectiveRoom.x,objectiveRoom.y);
  const available=place.species.map(id=>creatures.find(row=>row.id===id)).filter(Boolean);
  const alternatives=creatures.filter(row=>row.id!=="reptilian-advanced-soldier");
  const roster=available.length?available:alternatives.length?alternatives:creatures;
  const enemyCount=roster.length&&(index!==0||count===1)?Math.min(index===count-1?4:3,Math.ceil(settings.size/2)):0;
  const trigger={id:uid(),name:index===count-1?"Objective threshold":"Scene clue",x:Math.max(0,goal.x-4.8),y:Math.max(0,goal.y-6.5),
    width:9.6,height:13,once:true,enabled:true,dmText:text.notes[0],playerText:index===count-1?"You reach the final threshold.":text.handout,
    hint:text.hints[1],key:"",activate:[],startEncounter:enemyCount>0};
  for(const [i,p] of enemyPoints.slice(0,enemyCount).entries()){
    const option=thematic(roster,index+i+Math.floor(random()*Math.min(6,roster.length)));
    const coords=point(p.x,p.y),token=makeEnemyToken(option,coords.x,coords.y);
    token.rotation=Math.round(random()*360);token.size=5.1+(index===count-1&&i===0?1.6:0);
    token.bindings=[{id:uid(),type:"area",ref:trigger.id,enabled:true,encounter:true}];board.monsterTokens.push(token);
  }
  triggers.items=[trigger];board.layers.push(triggers);
  board.layers=normalizeLayers(board.layers);
  return board;
}

export function generateAdventure(value, creatures=[]) {
  const settings=adventureSettings(value),draft=generateStory(settings);
  const boards=draft.scenes.map((scene,i)=>buildScene(scene,settings,i,creatures,draft.scenes.length));
  if(boards.length===4){
    boards[0].routes=[route(boards[1],"Question the witness"),route(boards[2],"Follow the physical evidence")];
    boards[1].routes=[route(boards[2],"Check the second lead"),route(boards[3],"Go to the finale")];
    boards[2].routes=[route(boards[1],"Check the witness account"),route(boards[3],"Go to the finale")];
  } else {
    for(let i=0;i<boards.length-1;i++)boards[i].routes=[route(boards[i+1],"Continue to "+boards[i+1].title)];
  }
  return {mission:{...newMission(draft.title,boards),brief:draft.brief,gameSystem:settings.system,
    gameSetting:settings.setting==="space"&&places[settings.environment].setting==="scifi"?"space":places[settings.environment].setting,
    party:{level:settings.level,size:settings.size}}, warnings:[]};
}
