({
  bg: DC.window,
  play(){return dcHim(4.25,{page:'him-1',talk:[[.2,2.6],[3.3,3.7]],face:{smile:.05,py:.1},seed:5})},
  draw(S){return dcHimWall()+dcAgain(14)},
})
