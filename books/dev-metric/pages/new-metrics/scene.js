({
  bg: P.teal,
  tap: ()=>go(SC.length,1),
 draw(){let s=dev(190,468,1.8,DEVS[0],{m:'wow',look:1})+cutWords(60,70,'Is it fast on a train?',32,-3)+cutWords(330,56,'What do people love?',32,2)+cutWords(300,116,'What should we build next?',32,-2);
  [[330,455],[385,460],[440,452],[360,412],[415,410],[470,470],[390,368]].forEach(([x,y],i)=>s+=metric(x,y,28,MC[i]));
  return s+arm(250)+hot('Give the Dev a new metric',giftCard(430,170,.8,-3,'p99_latency: 240 ms'))},
})
