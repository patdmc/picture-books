({
  bg: CUT.bg,
  // a tap (or Enter) on any part steps through the moods; a drag moves that part
  tap(S){S.n++;S.m=(S.m|0)+1;S.o={};S.F={}},
  drag(S,x,y,key){cutDrag(S,x,y,key,400,486,3.2)},
  draw(S){return dev(400,486,3.2,DEVS[0],{m:cutMood(S),look:0,grab:true,...(S.o||{}),face:S.F})},
})
