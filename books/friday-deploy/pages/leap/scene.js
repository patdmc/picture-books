({
  bg: FD.sky, dark: true,
  play(){const G=fdGrid(),cam=G.camera(),a=G.puppet(DEVS[0],{x:-1,z:.5,s:1.2,look:1,wear:FD_SPY}),g=G.puppet(C.red,{x:14.6,z:.7,s:1.3,look:-1});
    a.run(6.6);const tj=a.end;a.mood('wow').jump(12.6,0);const touch=a.end-.55;
    a.mood('happy').look(1).pose('hips',.5).say("That's gonna leave a mark.");
    g.wait(touch).mood('wow').jump(19.5,0).pose('slump',.5).mood('flat');
    cam.wait(tj-.6).pan(6,1.6);
    return G.cast(fdRoof(G,-8,7.4),fdRoof(G,11.4,30),a,g,fdYell('BIIIIIIYYYAAAAAAHHHHHH!',tj,1.6,400,120,46))},
  draw(S){return fdNight()+fdSlate('cut 3')+fdAgain()},
})
