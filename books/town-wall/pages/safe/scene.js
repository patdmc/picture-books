({
  bg: P.mint,
 draw(S){const n=Math.min(S.n,4),H=90+n*34;return card(24,20,'Jericho, about 8000 BC',['A stone wall, and a tower 8.5 metres','tall. Nobody is sure what it was for.'])+land(C.kraft)+dev(560,H>180?440-H:452-H,1.15,DEVS[0],{m:'happy',up:n>1,up2:n>2})+dev(660,452-H,1.1,DEVS[2],{m:n>3?'wow':'happy',up2:n>0})+hot('Make it taller',wall(430,452,330,H))+(n>3?txt(180,250,'So safe!',46,C.red,'middle','pop'):'')},
})
