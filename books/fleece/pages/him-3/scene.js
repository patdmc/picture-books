({
  bg: DC.window,
  /* suspicious and a little shocked: eyes wide and unblinking, pupils hard to the side, the smile gone */
  play(){return dcHim(5,{page:'him-3',talk:[[2.6,4.6]],face:{bulge:1.25,lid:0,smile:-.25,px:1,py:.15},tilt:-4,blinks:99,seed:13})},
  draw(S){return dcHimWall()+dcAgain(14)},
})
