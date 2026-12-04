({
  bg: DC.window,
  /* the long grin: she answers, then keeps smiling at him */
  play(){return dcHer(11.8,{page:'her-4',talk:[[.6,2.2]],face:{smile:1,py:-.1},tilt:-2,seed:17})},
  draw(S){return dcHerWall()+dcAgain()},
})
