({
  bg: FD.sky, dark: true,
  play(){const G=fdGrid(),heli=fdRig(G,{x:-14,y:9,z:22},t=>fdChopperArt(t,{light:true}));
    heli.to(30,7,6.5);
    const title={end:6.5,z:()=>-6,draw(t){const u=clamp((t-2.2)/.6,0,1);if(!u)return '';
      return `<g opacity="${f2(u)}">`+box(200,330,400,92,'#eef0dd')+cutWords(400,392,'FRIDAY DEPLOY',58,-2,'middle')+'</g>'}};
    return G.cast(heli,title)},
  draw(S){return fdNight()+fdAgain()},
})
