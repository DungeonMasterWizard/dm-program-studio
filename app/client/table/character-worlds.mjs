// Environment rotation is the yaw of the panorama relative to the model.
export const worlds = [
  {id:'studio',name:'Studio',rotation:0,key:[1,.89,.77],rim:[.51,.74,1]},
  {id:'cloister',name:'Sunlit abbey',rotation:0,key:[1,.79,.56],rim:[.78,.86,1]},
  {id:'wildwood',name:'Autumn wilds',rotation:.35,key:[1,.71,.43],rim:[1,.66,.34]},
  {id:'frost',name:'Frostwood',rotation:.66,key:[.83,.92,1],rim:[.43,.76,1]},
  {id:'highlands',name:'Twilight highlands',rotation:-.36,key:[1,.72,.51],rim:[.66,.7,1]},
  {id:'orbit',name:'Orbital gallery',rotation:0,key:[.72,.87,1],rim:[.1,.71,1]},
];
export const worldOptions=worlds.map(({id,name})=>[id,name]);
export const worldFor=id=>worlds.find(item=>item.id===id)??worlds[0];
