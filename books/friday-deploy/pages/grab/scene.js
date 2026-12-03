({
  bg: FD.sky, dark: true,
  play(){const G=fdGrid(),cam=G.camera(),a=G.puppet(DEVS[0],{x:2,z:.5,s:1.2,look:1,wear:FD_SPY});
    const H=[16,6.8],heli=fdRig(G,{x:16,y:6.8,z:.6},t=>fdChopperArt(t,{ladder:()=>1}),.6);
    a.run(10.4);const tj=a.end;const [hx,hy]=fdHang(...H);a.mood('wow').jump(hx,hy,.5).mood('happy');
    a.fly(hx,hy+.8,.5,.6);heli.after(a);heli.to(H[0],H[1]+.8,.6);
    a.say('Same time next sprint.');heli.after(a);
    a.fly(hx+16,hy+6.5,.5,3.2);heli.to(H[0]+16,H[1]+6.5,3.2);
    cam.wait(tj-.4).pan(6,1.6).after(a);
    const boom=fdBoom(G,6,0,6,tj+1.2,1.5);
    return G.cast(fdRoof(G,-8,11.2),boom,heli,a,fdYell('BIIIIIIYYYAAAAAAHHHHHH!',tj,1.5,400,110,46))},
  draw(S){return fdNight()+fdSlate('cut 6')+fdAgain()},
})
