({
  bg: P.kraft,
  tap(S){S.n=S.n>=3?0:S.n+1},
 draw(S){const n=Math.min(S.n,3),Q=[[110,'Bigger text?','the designer',1],[275,'Fix that typo!','support',2],[440,'Skip the tests?','the boss',3]];let s='';
  Q.forEach(([x,t,w,d],i)=>{const on=n===i+1,bad=i===2;s+=dev(x,438,1.4,DEVS[d],{m:bad&&n===3?'worry':n>i?'happy':'flat',look:1,pose:on&&bad?'worry':'happy'})+agent(x+64,438,.85,AC[[1,4,3][i]],{up:on&&!bad,look:1,m:on&&bad?'flat':'happy'})+cutWords(x+18,470,w,25,-1,'middle');
   if(on)s+=`<g class="pop">`+say(clamp(x+50,190,415),128,t,{tx:x+4,ty:232,size:24,w:220})+'</g>'});
  const no=n===3;
  return s+hot('Let the next one through',box(580,190,28,252,C.purple)+box(722,190,28,252,C.purple)+box(562,144,206,54,C.purple)+txt(665,181,'checks',30,C.white)+circ(665,236,24,n?(no?C.red:C.lime):C.dgrey)
    +(n?(no?`<g class="pop">`+txt(665,362,'NO',66,C.red)+'</g>':pr(622,296,86,'pop',check(664,346,36,C.green))):txt(665,366,'?',66,C.ink)))},
})
