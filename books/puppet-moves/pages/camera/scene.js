({
  bg: '#dfeae6',
  play(){const G=stageGrid({horizon:215}),cam=G.camera(),a=G.puppet(DEVS[1],{x:4,z:0,s:1.5,look:1});
    a.run(22);cam.pan(14,a.end);
    a.look(-1).wave(2);cam.after(a).dolly(5,1.4).wait(.6).dolly(0,1).pan(0,2);
    const P=[];for(let i=0;i<14;i++)P.push(mvTree(G,-4+i*2.6,4+(i%3)*9));
    return G.cast(a,...P)},
  draw(S){return mvGround(215,'#b9d3a0')+mvLabel('camera')+mvAgain()},
})
