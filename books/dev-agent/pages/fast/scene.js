({
  bg: C.sky,
  play(){
    const G=stageGrid({horizon:210,front:462}),d=G.puppet(DEVS[0],{x:-3,z:.4,s:1.45,look:1,m:'wow'}),a=G.puppet(C.teal,{x:-5,z:3.2,s:1.5,look:1}),b=G.puppet(C.orange,{x:-7,z:.2,s:1.5,look:1}),c=G.puppet(C.purple,{x:-9,z:2.2,s:1.4,look:1});
    const hurdle=(x,t)=>G.prop(x,4.2,()=>box(-78,-226,20,226,C.purple)+box(58,-226,20,226,C.purple)+box(-92,-276,184,60,C.purple)+txt(0,-234,t,38,C.white)+circ(0,-198,12,C.lime));
    const crate=x=>G.prop(x,1.6,()=>box(-46,-56,92,56,C.kraft)+strip(0,-56,0,0,10,C.brown));
    d.run(6.2).jump(9.4).run(12.2).look(-1).mood('happy').pose('cheer',1.4);
    a.wait(.3).run(6.4).jump(9.6).run(15.4).look(-1).pose('cheer',1);
    b.wait(.5).run(5.8).jump(9).run(9.2).mood('wow').pose('cheer',1);
    c.wait(.9).run(5.4).jump(9).walk(5.6).look(1).mood('wow').pose('cheer',1).say('Again!');
    return G.cast(hurdle(1.6,'tests'),hurdle(6.6,'types'),hurdle(16,'ship!'),crate(7.8),d,a,b,c)},
  draw(S){return circ(150,84,58,C.white,25)+circ(206,98,42,C.white,20)+circ(560,64,54,C.white,22)+poly([[-5,212],[180,196],[420,208],[640,194],[805,206],[805,505],[-5,505]],'#b9d3a0')+hot('Run it again',box(678,18,104,42,'#e8b200')+cutWords(730,47,'again',27,-2,'middle'))},
})
