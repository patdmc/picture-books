({
  bg: P.mint,
  tap(S){S.n=S.n>=5?0:S.n+1},
 draw(S){const n=Math.min(S.n,5),T=['the flaky test','the old library','docs from 2019','all the warnings','that one TODO'];let l=box(290,30,320,330,C.white)+box(400,18,100,28,C.brown)+cutWords(450,84,'someday',38,-2,'middle');
  T.forEach((t,i)=>{const y=134+i*48;l+=cutWords(345,y,t,31,0)+box(310,y-20,20,20,i<n?C.lime:C.grey);if(i<n)l+=cutPen([[340,y-8],[420,y-12],[500,y-7],[565,y-11]],4,i+1)+check(322,y-12,24,C.green,i===n-1?'pop':'')});
  let s=hot('Do a chore',l);
  if(n<3)s+=`<g opacity="${.9-n*.3}">`+[[290,30,390,60],[290,30,375,110],[290,30,320,140]].map(([a,b,c,d])=>`<path d="M${a},${b}L${c},${d}" stroke="${C.dgrey}" stroke-width="1.6"/>`).join('')+`<path d="M335,44Q330,66 324,66Q312,76 300,84M368,54Q352,84 347,84Q330,96 308,110" fill="none" stroke="${C.dgrey}" stroke-width="1.6"/>`+'</g>';
  s+=dev(130,474,1.8,DEVS[0],{m:n===5?'wow':'happy',look:1});
  [340,460,580].forEach((x,i)=>s+=agent(x,478,1,AC[[2,3,4][i]],{up:(n+i)%2===1,up2:(n+i)%2===0&&n>0,look:n%2?1:-1}));
  return s+strip(690,478,700,320,8,C.brown)+poly([[672,434],[712,436],[728,482],[658,482]],C.yellow)+agent(745,478,1.2,C.purple,{hand2:[697,400],look:-1,m:n===5?'happy':'flat'})},
})
