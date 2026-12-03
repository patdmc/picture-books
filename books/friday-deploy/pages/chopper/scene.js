({
  bg: FD.sky, dark: true,
  play(){const G=fdGrid(),a=G.puppet(DEVS[0],{x:6,z:.5,s:1.2,look:1,wear:FD_SPY});
    const T=2.6,heli=fdRig(G,{x:-12,y:11,z:2.5},t=>fdChopperArt(t,{light:true,ladder:t=>(t-T-.2)/.8}),2.5);
    heli.to(9.5,7.6,T).wait(4);
    a.wait(.8).look(-1).mood('wow').wait(T-.8).look(1).mood('happy').say('Right on time.').pose('hips',.6);
    return G.cast(fdRoof(G,-8,10.5),fdRoof(G,13.5,30),heli,a)},
  draw(S){return fdNight()+fdSlate('cut 2')+fdAgain()},
})
