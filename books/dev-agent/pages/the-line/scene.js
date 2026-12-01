({
  bg: C.sky,
 draw(S){const on=S.n%2===1,B=[[C.orange,1],[C.blue,0],[C.pink,1],[C.navy,0],[C.yellow,1],[C.purple,0],[C.red,1],[C.teal,0]];let s='';
  B.forEach(([c,app],i)=>{const x=on?270+Math.floor(i/2)*128:250+(i%4)*130+h(i,3,3)*20,y=on?(app?142:318):70+Math.floor(i/4)*190+h(i,8,2)*40+(i%2)*60;s+=box(x,y,106,78,c,on?'pop':'')});
  if(on){s+=wavy(204,272,'draw')+mk(270,44,'application',34)+mk(270,456,'platform',34)
    ;[334,462,590].forEach((x,i)=>s+=agent(x,141,.72,AC[[2,5,8][i]],{up:true,cls:'pop',look:[1,0,-1][i]}))}
  const d={m:on?'happy':'worry',look:1,pose:'happy',hand:[190,290]};
  return s+hot('Draw the line',dev(112,474,1.75,DEVS[0],d)+strip(184,304,204,266,11,C.red))+heldBy(112,474,1.75,DEVS[0],d)},
})
