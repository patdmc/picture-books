({
  bg: FD.sky, dark: true,
  play(){const G=fdGrid(),a=G.puppet(DEVS[0],{x:-2,z:.6,s:1.2,look:1,wear:FD_SPY});
    const L=4.5,fuse={end:L,z:()=>-5,draw(t){const u=clamp(t/L,0,1),x=110+580*(1-u),sp=Math.floor(t*12)%2;
      if(u>=1)return '';return strip(110,300,x,300,6,C.kraft)+circ(x,300,sp?11:8,C.yellow)+circ(x,300,sp?5:7,C.orange)}};
    const boom=fdBoom(G,2.6,2.8,0,L,.7,-5.5);
    a.wait(L+.6).walk(8).look(0).pose('cheer',.8).say('Again?');
    return G.cast(fdRoof(G,-8,30),fuse,boom,a)},
  draw(S){return fdNight()+box(200,150,400,110,'#eef0dd')+cutWords(400,222,'FRIDAY DEPLOY',58,-2,'middle')+fdAgain()},
})
