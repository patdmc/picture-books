({
  bg: FD.sky, dark: true,
  play(){const G=fdGrid(),cam=G.camera(),a=G.puppet(DEVS[0],{x:8,z:12,s:1.2,wear:FD_SPY});
    const b1=fdBoom(G,6,0,14,.4,1.6),b2=fdBoom(G,11,0,16,1.6,2.1);
    a.walk(8,.6).wait(.3).say('Was that the database?').mood('wow').look(1).run(19,.6);
    cam.wait(.4);fdShake(cam,0,4,.25);cam.wait(.6);fdShake(cam,0,7,.45);
    return G.cast(fdRoof(G,-8,30,24),b1,b2,a)},
  draw(S){return fdNight()+fdSlate('cut 5')+fdAgain()},
})
