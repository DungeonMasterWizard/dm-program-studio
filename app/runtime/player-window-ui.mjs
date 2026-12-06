export function makePlayerWindowUI(react,jsx,jsxs,Button) {
  const {useEffect,useState}=react;

  return function usePlayerWindowUI() {
    const bridge=window.dmPlayerWindow;
    const [fullscreen,setFullscreen]=useState(false);
    const [failed,setFailed]=useState(false);
    const [changing,setChanging]=useState(false);
    function update(state) {
      setFullscreen(state.fullscreen);
      setFailed(state.failed);
    }
    useEffect(()=>{
      if(bridge) {
        let mounted=true,received=false;
        const off=bridge.onChange(state=>{received=true;update(state);});
        bridge.state().then(state=>{if(mounted&&!received)update(state);}).catch(()=>{if(mounted)setFailed(true);});
        return ()=>{mounted=false;off();};
      }
      const sync=()=>setFullscreen(Boolean(document.fullscreenElement));
      document.addEventListener('fullscreenchange',sync);
      sync();
      return ()=>document.removeEventListener('fullscreenchange',sync);
    },[bridge]);

    async function toggle() {
      setChanging(true);
      setFailed(false);
      try {
        if(bridge)update(await bridge.command('toggle-fullscreen'));
        else if(document.fullscreenElement)await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        setFailed(true);
      } finally {setChanging(false);}
    }

    const fullscreenButton=jsx(Button,{small:true,disabled:changing,onClick:()=>void toggle(),
      'data-player-fullscreen':true,title:'F11 to toggle, Esc to exit',
      children:fullscreen?'Exit fullscreen':'Fullscreen'});
    const controls=jsxs('div',{className:'player-window-actions',children:[
      failed&&jsx('span',{role:'status',className:'player-fullscreen-status',children:'Player Display could not fill this monitor.'}),
      fullscreenButton,
      ...(bridge&&!fullscreen?[
        ['minimize','Minimize','−'],['maximize','Maximize or restore','□'],['close','Close Player Display','×'],
      ].map(([action,label,symbol])=>jsx(Button,{small:true,className:'player-windowed',title:label,'aria-label':label,
        onClick:()=>void bridge.command(action).catch(()=>{}),children:symbol},action)):[]),
    ]});
    return {desktop:!!bridge,fullscreen,controls};
  };
}
