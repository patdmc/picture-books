({
  bg: CUT.bg,
  tap(S){S.n++;S.m=(S.m|0)+1;S.o={};S.F={}},
  drag(S,x,y,key){cutDrag(S,x,y,key,400,1290,9)},
  draw(S){return dev(400,1290,9,DEVS[0],{m:cutMood(S),look:0,tilt:0,lean:0,grab:true,pose:'happy',...(S.o||{}),face:S.F})},
})
