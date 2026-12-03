({
  bg: MV.bg,
  play(){const G=stageGrid({horizon:215}),a=G.puppet(DEVS[0],{x:-2,z:2,s:1.6,look:1});
    a.walk(8).look(0).wave(3).pose('cheer',1).say('Watch this!');
    return G.cast(a)},
  draw(S){return mvGround()+mvAgain()},
})
