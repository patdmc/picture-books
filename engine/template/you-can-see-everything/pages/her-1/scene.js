({
  bg: DC.window,
  play(){return dcHer(4.75,{page:'her-1',talk:[[.35,1.9],[2.3,4.4]],face:{smile:.55},seed:3})},
  draw(S){return dcHerWall()+dcAgain()},
})
