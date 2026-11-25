({
  bg: '#e4ebe3',
  tap(S){S.t=((S.t??0)+.25)%1.0001},
  drag(S,x){S.t=clamp((x-70)/660,0,1)},
  draw(S){const t=S.t??0;return (rendered('old-growth',t)||forestCut(t))+slider(t,'Walk through the forest')},
  // the same sheets as real card in Blender: they slide in their slots as you walk, under one soft light from the upper left
  blender:{frames:72, size:[1200,750], lens:200, focus:4.6, samples:64,
    sheets:()=>forestSheets().map(([id,,z,svg])=>({id,z,svg})),
    mist:[{z:1.8,alpha:.32,color:'#eef2ec'},{z:3.9,alpha:.14,color:'#eef2ec'}],
    frame:t=>({sheets:Object.fromEntries(forestSheets().map(([id,k])=>[id,{dx:-(t-.5)*FOREST_PAN*k,dy:forestBob(t,k)}])),
      lights:[{x:-40,y:-110,z:32,energy:1,color:'#fff2dc',size:12}],world:{color:'#9eadb8',strength:.25}})},
})
