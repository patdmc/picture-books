({
  bg: MV.bg,
  play(){const G=stageGrid({horizon:215}),a=G.puppet(DEVS[4],{x:8,z:36,s:1.6});
    a.walk(8,0).wave(2).walk(8,24).wait(.3).run(14,24).run(4,4).look(1).pose('cheer',1);
    return G.cast(a,mvTree(G,1,10),mvTree(G,15,12),mvTree(G,4,30),mvTree(G,12,40))},
  draw(S){return mvGround()+mvLabel('depth')+mvAgain()},
})
