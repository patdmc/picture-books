({
  bg: MV.bg,
  play(){const G=stageGrid({horizon:215}),a=G.puppet(DEVS[2],{x:5,z:0,s:1.7,look:1}),b=G.puppet(DEVS[5],{x:11.5,z:0,s:1.7,look:-1});
    a.say('I shipped it.');
    b.after(a).mood('wow').say('On a Friday?');
    a.after(b).mood('worry').pose('slump').say('...on a Friday.');
    b.after(a).mood('flat').pose('hips',.6);
    return G.cast(a,b)},
  draw(S){return mvGround()+mvLabel('talk and mood')+mvAgain()},
})
