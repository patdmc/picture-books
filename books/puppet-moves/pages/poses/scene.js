({
  bg: MV.bg,
  play(){const G=stageGrid({horizon:215}),a=G.puppet(DEVS[1],{x:8,z:0,s:1.8,look:1});
    for(const p of ['cheer','think','hips','slump','panic','stand'])a.pose(p,.5).say(p,.9);
    return G.cast(a)},
  draw(S){return mvGround()+mvLabel('poses')+mvAgain()},
})
