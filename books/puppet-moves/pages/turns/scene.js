({
  bg: MV.bg,
  play(){const G=stageGrid({horizon:215}),a=G.puppet(DEVS[0],{x:3,z:1,s:1.6,look:1}),b=G.puppet(DEVS[2],{x:13,z:1,s:1.6,look:-1});
    a.jump(4.5).pose('cheer',.6);
    b.after(a).jump(11.5).pose('cheer',.6);
    a.after(b).walk(6.5).say('Your turn.');
    b.after(a).walk(9.5).say('No, yours.');
    a.after(b).mood('wow').run(-3);
    b.after(a).mood('flat').look(-1).pose('hips',.8);
    return G.cast(a,b)},
  draw(S){return mvGround()+mvLabel('turns')+mvAgain()},
})
