export const humanoidFigures = [
  ["","Custom character"], ["knight","Gothic knight"], ["man-at-arms","Man-at-arms"],
];
const creatureFigures = [
  ["spider","Giant spider"], ["sentry","Armored security drone"], ["werewolf","Werewolf"], ["wolf","Wolf"], ["bear","Bear"], ["crab","Crab"],
  ["stone-golem","Stone golem"], ["gargoyle","Winged gargoyle"], ["treant","Treant"],
  ["bog-monster","Bog monster"], ["deep-lurker","Deep-sea lurker"], ["horned-demon","Horned demon"],
  ["antler-wraith","Antler wraith"], ["fire-dragon","Fire dragon"], ["ice-dragon","Ice dragon"], ["wyvern","Wyvern"],
];
export const figureOptions=[["","Match creature"],...creatureFigures,...humanoidFigures.slice(1)];
const known=new Set(figureOptions.map(([id])=>id).filter(Boolean));
const models=[
  [/werewolf|lycan|worg/i,"werewolf"],[/bear|owlbear|yeti/i,"bear"],[/wolf|hound|mastiff|hyena/i,"wolf"],[/crab|scorpion/i,"crab"],
  [/white-dragon|ice-dragon|silver-dragon/i,"ice-dragon"],[/dragon/i,"fire-dragon"],[/wyvern|winged/i,"wyvern"],
  [/treant|shambling-mound|plant|ent-/i,"treant"],[/ooze|slime|mephit|bog|blight|fung/i,"bog-monster"],
  [/spider|centipede|crawler|replicator/i,"spider"],[/hydralisk|zerg/i,"deep-lurker"],
  [/sea|lurker|sahuagin|octopus|aboleth|kraken|merrow/i,"deep-lurker"],
  [/specter|wraith|ghost|shade|shadow|phantom/i,"antler-wraith"],
  [/gargoyle|cockatrice/i,"gargoyle"],[/demon|devil|imp|balor|fiend/i,"horned-demon"],
  [/droid|robot|sentry|drone|assembler/i,"sentry"],[/golem|construct|animated-armor|automaton/i,"stone-golem"],
  [/guard|soldier|knight|paladin|skeleton|marine/i,"knight"],
  [/bandit|cultist|scout|orc|goblin|duelist|ranger|humanoid|fighter|mage/i,"man-at-arms"],
];
export function figureForToken(token) {
  if(known.has(token.figure))return token.figure;
  return models.find(([rule])=>rule.test(token.creatureId))?.[1]??"bog-monster";
}
export function figureThumbnail(id) {
  return known.has(id)&&id!=="spider"&&id!=="sentry"?"/table/art/figures/top/"+id+".webp":"";
}
