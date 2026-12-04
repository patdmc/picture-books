({
  bg: DC.window,
  /* aghast: eyes bulging and unblinking, pupils pinpoints, mouth left a little open after the word */
  play(){return dcHim(8.5,{page:'him-2',talk:[[.9,1.4]],face:{bulge:1.4,smile:-.45,open:.22,wide:.5,lid:0,px:.5},tilt:-3,blinks:99,seed:9})},
  draw(S){return dcHimWall()+dcAgain(14)},
})
