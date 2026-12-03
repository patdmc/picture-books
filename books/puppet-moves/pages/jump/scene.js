({
  bg: MV.bg,
  play(){const G=stageGrid({horizon:215}),a=G.puppet(DEVS[0],{x:1,z:0,s:1.5,look:1});
    a.walk(4.5).jump(8,2).pose('cheer',.8).jump(11.5,3).wait(.3).jump(15,0).look(-1).pose('hips',.8);
    return G.cast(a,mvCrate(G,8,0,150,100),mvCrate(G,11.5,0,140,150))},
  draw(S){return mvGround()+mvLabel('jump')+mvAgain()},
})
