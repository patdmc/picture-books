({
  bg: FD.sky, dark: true,
  play(){const G=fdGrid(),cam=G.camera(),a=G.puppet(DEVS[0],{x:4,z:.5,s:1.2,look:1,wear:FD_SPY});
    a.wait(.6).say('Easy. In and out.').point(14,2.5,.5);
    const t=a.end+.3,boom=fdBoom(G,14.5,0,3,t,1.1);
    a.wait(.3).mood('wow').pose('panic',.4).wait(.8).mood('worry').look(1).pose('slump',.6).say('...mostly out.');
    cam.wait(t);fdShake(cam,0,6,.35);
    return G.cast(a,boom,fdRoof(G,-6,9),fdRoof(G,12,30))},
  draw(S){return fdNight()+fdSlate('cut 1')+fdAgain()},
})
