const usePlayerWindowUI=makePlayerWindowUI(h,z.jsx,z.jsxs,B);
function PlayerDisplay({display,workshop,campaign,combat,tableData}) {
  const {desktop,fullscreen,controls}=usePlayerWindowUI();
  const snapshot=display.hold??studioSnapshot(display.source,workshop,campaign,combat,tableData);
  const board=snapshot?.board;
  const asset=workshop.assets.find(item=>item.id===board?.asset)??(typeof builtinAsset==="function"?builtinAsset(board?.asset):Ci.find(item=>item.id===board?.asset));
  const image=Mi(board?.asset??"");
  const stockMap=snapshot?.map?He.find(item=>item.id===snapshot.map):null;
  const art=image??(stockMap?"/mission/"+stockMap.file+".png":null);
  const ratio=asset?asset.width/asset.height:1586/992;
  if(display.blackout)return z.jsx("main",{className:"and-blackout","aria-label":"Player display is blacked out"});
  return z.jsxs("main",{className:"player-surface"+(desktop?" player-desktop":"")+(fullscreen?" immersive":""),style:{"--player-map-ratio":ratio,...(snapshot?.theme?{background:snapshot.theme.background,color:snapshot.theme.text,fontFamily:snapshot.theme.font}:{}),position:"relative"},children:[
    z.jsxs("header",{className:"player-head",children:[
      z.jsxs("div",{className:"brand",children:[z.jsx(StudioBrandLogo,{logo:snapshot?.theme?.logo}),
        z.jsxs("div",{children:[z.jsx(V,{children:"Player display"}),z.jsx("strong",{children:displayTitle(snapshot)})]})]}),
      controls,
    ]}),
    z.jsx("div",{className:"player-stage",children:!snapshot
      ?z.jsx("p",{className:"muted",children:"Awaiting a map from the DM."})
      :snapshot.clue?z.jsx(Lr,{clue:snapshot.clue})
      :snapshot.handout?z.jsxs("article",{className:"clue-sheet and-player-handout",children:[
        z.jsx(V,{children:"Player handout"}),z.jsx("h1",{children:snapshot.handout.title}),
        z.jsx("p",{className:"and-prose",children:snapshot.handout.body}),
      ]})
      :z.jsx(StudioPlayerViewport,{ratio,controls:studioProject.layout.playerZoom,children:
        snapshot.kind==="campaign"?z.jsx(Hi,{map:stockMap,run:snapshot.run,settings:snapshot.settings,player:true,
          boardOverride:board,studioTokensActive:snapshot.studioTokensActive,tableScene:snapshot.tableScene,defeatedTokens:snapshot.defeatedTokens})
          :z.jsx(Li,{board:{...board,fog:snapshot.fog??board.fog},image:art,ratio,alert:snapshot.alert,
            waterLevel:snapshot.water,player:true,studioTokensActive:snapshot.studioTokensActive,tableScene:snapshot.tableScene,defeatedTokens:snapshot.defeatedTokens,
            campaignPreview:stockMap?{...nr(),alert:snapshot.alert,water:{[stockMap.id]:snapshot.water}}:null})
      },snapshot.map??board?.id),
    }),
    z.jsx(TableFeatures.PlayerMessage,{message:snapshot?.tableScene?.message}),
  ]});
}
