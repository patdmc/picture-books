({
  bg: DC.window,
  play(){return dcHer(9.5,{page:'her-2',talk:[[1,3.6],[5,9]],face:{smile:.45,py:-.1},tilt:-5,seed:7})},
  draw(S){return dcHerWall()+dcAgain()},
})
