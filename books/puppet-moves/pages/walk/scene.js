({
  bg: MV.bg,
  play(){const G=stageGrid({horizon:215}),a=G.puppet(DEVS[1],{x:-1,z:1,s:1.6,look:1});
    a.walk(14).wait(.4).walk(3).wait(.3).look(1);
    return G.cast(a,mvTree(G,3,14),mvTree(G,12,20))},
  draw(S){return mvGround()+mvLabel('walk')+mvAgain()},
})
