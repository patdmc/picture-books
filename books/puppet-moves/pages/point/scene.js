({
  bg: MV.bg,
  play(){const G=stageGrid({horizon:215}),a=G.puppet(DEVS[3],{x:4,z:0,s:1.7,look:1});
    const star=G.prop(12,0,()=>circ(0,0,26,C.yellow||'#f2c230'),5.2);
    a.wave(3).wait(.3).mood('wow').point(12,5.2).say('Look!').wait(.4).pose('stand',.4).walk(9).point(12,5.2,.4).mood('happy');
    return G.cast(a,star)},
  draw(S){return mvGround()+mvLabel('wave, point')+mvAgain()},
})
