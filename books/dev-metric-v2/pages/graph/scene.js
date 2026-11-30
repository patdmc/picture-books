({
  bg: C.sky,
 draw(S){const on=S.n>0,g=graph(345,50,410,290,V1,C.red,{noline:!on,cls:'draw'}),held={m:'wow',look:1,pose:'happy',hand:[284,392],hand2:[268,336]};
  if(on)return g.s+metric(g.pts[7][0],g.pts[7][1],22,C.yellow,'pop')+dev(200,472,1.9,DEVS[0],{m:'happy',look:1,hand:[338,282],lean:3});
  return g.s+dev(200,472,1.9,DEVS[0],held)+hot('Graph the metric',giftCard(266,316,.62))+heldBy(200,472,1.9,DEVS[0],held)},
})
