({
  bg: P.teal,
 draw(S){const n=Math.min(S.n,6),on=n===6;let s=land()+wall(690,446,120,120);const L=lever(300,446,1.25,on,{});for(let i=0;i<n;i++){const x=420+i*38;s+=strip(...L.end,x-2,on?410:392,4,C.ink)}s+=L.s;for(let i=0;i<n;i++)s+=dev(420+i*38,470+i%2*12,.95,DEVS[i%7],{m:on?'wow':'happy',look:-1,pose:on?'flat':'happy',cls:i===n-1&&!on?'pop':'',...(on?{hand2:[416+i*38,426]}:{hand2:[409+i*38,398],hand:[431+i*38,392]})});s+=hot('Ask a friend',box(560,150,190,56,C.yellow)+txt(655,189,on?'HEAVE!':'Pull!',34,C.ink));return s+card(24,20,'China, by the 300s BC',['The first trebuchets ran on friends:','a whole crew pulling ropes. They','reached Byzantium by the 500s AD.'])+(on?arc(...L.tip,740,310,60)+circ(742,306,18,STONE2,18,'pop'):'')},
})
