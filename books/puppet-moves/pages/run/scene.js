({
  bg: MV.bg,
  play(){const G=stageGrid({horizon:215}),a=G.puppet(DEVS[2],{x:-3,z:1,s:1.6,look:1}),b=G.puppet(DEVS[3],{x:-3,z:4,s:1.6,look:1});
    b.walk(16);a.run(19).look(-1).wait(.6).run(12).mood('wow').look(1);
    return G.cast(a,b,mvTree(G,6,16))},
  draw(S){return mvGround()+mvLabel('run vs walk')+mvAgain()},
})
