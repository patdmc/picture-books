({
  bg: C.sky,
  tap(S){S.n=S.n>=4?0:S.n+1},
 draw(S){const n=Math.min(S.n,4),N=['tests','types','safety','it runs'];let s=box(-10,402,680,26,C.ink);for(let x=40;x<660;x+=100)s+=circ(x,442,14,C.dgrey);
  const post=i=>{const x=110+i*122;return [box(x,200,18,202,C.purple),box(x+88,200,18,202,C.purple)+box(x-4,160,114,46,C.purple)+txt(x+53,192,N[i],22,C.white)+circ(x+53,228,11,i<n?C.lime:C.dgrey)]};
  for(let i=0;i<4;i++)s+=post(i)[0];
  s+=hot('Send it through a check',pr(n===4?590:n?123+(n-1)*122:14,302,80,'',n===4?check(630,352,34,C.green,'pop'):''));
  for(let i=0;i<4;i++)s+=post(i)[1];
  return s+dev(738,474,1.6,DEVS[0],{m:['worry','worry','flat','happy','wow'][n],look:-1,pose:n>2?'happy':undefined,...(n===4?{hand2:[668,352]}:{})})+(n?'':txt(650,150,'?',80,C.white))},
})
