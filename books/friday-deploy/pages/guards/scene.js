({
  bg: FD.sky, dark: true,
  play(){const G=fdGrid(),a=G.puppet(DEVS[0],{x:5.5,z:.5,s:1.2,look:1,wear:FD_SPY}),
      g1=G.puppet(C.red,{x:17,z:.6,s:1.3,look:-1}),g2=G.puppet(C.purple,{x:19,z:1.6,s:1.3,look:-1});
    a.wait(.4).say('Two of you?');const t=a.end;
    g1.wait(t).run(1.6);g2.wait(t+.15).run(2.4);
    a.wait(.75).jump(13.5,0).look(-1);
    g1.mood('wow').pose('panic',.45).jump(-1,-9);g2.mood('wow').pose('panic',.6).jump(-.6,-9);
    a.after(g2).wait(.2).say('Mind the gap.');
    return G.cast(fdRoof(G,1.2,30),a,g1,g2)},
  draw(S){return fdNight()+fdSlate('cut 4')+fdAgain()},
})
