({
  bg: C.sky,
  play(){const G=stageGrid({horizon:210,front:462}),ps=[DEVS[0],C.teal,DEVS[3],C.orange,DEVS[5]].map((w,i)=>G.puppet(w,{x:-3-i*1.6,z:i%2?3:.6+i*.3,s:1.45,look:1}));
    const hurdle=x=>G.prop(x,2,()=>box(-60,-140,14,140,C.purple)+box(46,-140,14,140,C.purple)+box(-70,-160,140,26,C.purple));
    ps.forEach((p,i)=>p.wait(i*.25).run(5.5).jump(8.5).run(16+i*.2-(i%2)*1.5).look(-1).pose('cheer',.8));
    ps[0].say('Again!');
    return G.cast(hurdle(7),...ps)},
  draw(S){return circ(150,84,58,C.white,25)+circ(560,64,54,C.white,22)+poly([[-5,210],[805,210],[805,505],[-5,505]],'#b9d3a0')+mvLabel('crowd')+mvAgain()},
})
