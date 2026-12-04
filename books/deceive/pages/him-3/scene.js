({
  bg: DC.window,
  /* a smirk: eyes narrowed, leaning in */
  play(){return dcHim(5,{talk:[[2.6,4.6]],face:{smile:.7,lid:.4,px:.4},tilt:5,seed:13})},
  draw(S){return dcHimWall()+dcAgain(14)},
})
