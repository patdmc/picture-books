({
  bg: DC.window,
  play(){return dcHer(4,{page:'her-3',talk:[[.6,1.3]],face:{smile:.3,lid:.2,py:.4},seed:11})},
  draw(S){return dcHerWall()+dcAgain()},
})
