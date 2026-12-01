({
  bg: C.sky,
 draw(S){const k=Math.min(S.n,5),L=k*2,done=k===5;let s=dev(130,470,1.7,DEVS[0],{m:done?'wow':'happy',look:1,pose:'happy',...(k?{}:{hand:[206,330]})})+box(480,96,290,264,C.ink)+box(605,360,40,44,C.dgrey)+box(550,400,150,18,C.dgrey);
  for(let i=0;i<L;i++){const x=504+(i%3)*16,y=126+i*20;s+=strip(x,y,x+80+Math.abs(h(i,5,6))*120,y,8,[C.lime,C.sky,C.yellow,C.pink][i%4],i>=L-2?'pop':'')}
  s+=hot('Ask the agent to write code',agent(360,470,1.75,AC[0],{look:1,m:done?'happy':'flat',...(k&&!done?{hand:[432,382-(k%2)*16],hand2:[420,398-(1-k%2)*16]}:done?{up:true}:{})}));
  return s+(done?`<g class="pop">`+say(330,160,'Done! What else?',{tx:352,ty:262})+'</g>':'')},
})
