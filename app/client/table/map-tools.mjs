import {check, element, field, number, options, row, showDialog} from "./dom.mjs";
import {newLayer} from "./model.mjs";
import {weatherPresets} from "./weather.mjs";
import {iconButton} from "./icons.mjs";

export function chooseWeather(board, commit) {
  const previous=(board.layers??[]).find(layer=>layer.type==="weather");
  let mode=previous?.visible?previous.material:"off";
  let rotation=previous?.rotation??-18,opacity=Math.round((previous?.opacity??.85)*100),playerVisible=previous?.playerVisible??true;
  const detail=element("div",{className:"dm-form",hidden:mode==="off"},
    row(field("Wind angle",number(rotation,value=>{rotation=value;},-60,60)),
      field("Opacity (%)",number(opacity,value=>{opacity=value;},0,100))),
    check("Show to players",playerVisible,value=>{playerVisible=value;}));
  const host=element("div",{className:"dm-form"},
    field("Weather effect",options([["off","Off"],...Object.entries(weatherPresets).map(([key,value])=>[key,value.label])],mode,value=>{
      mode=value;detail.hidden=value==="off";
    })),detail);
  const dialog=showDialog("Map weather",host);
  host.append(iconButton("rain","Apply",()=>{
    if(mode!=="off"||previous)commit(current=>{
      const layers=current.layers??[], existing=layers.find(layer=>layer.type==="weather");
      const layer={...(existing??newLayer("weather")),visible:mode!=="off",rotation,opacity:opacity/100,playerVisible,
        ...(mode!=="off"?{material:mode}:{})};
      return {...current,layers:existing?layers.map(item=>item.id===layer.id?layer:item):[...layers,layer]};
    });
    dialog.close();
  },{className:"dm-primary"}));
}
