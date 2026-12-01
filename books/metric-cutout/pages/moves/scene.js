({
  bg: CUT.bg,
  play(){
    const G=stageGrid({horizon:215}),a=G.puppet(DEVS[0],{x:15,z:40,s:1.5}),b=G.puppet(DEVS[1],{x:18,z:0,s:1.5,look:-1});
    const box1=G.prop(8.4,0,()=>box(-80,-100,160,100,C.kraft)+strip(0,-100,0,0,9,C.brown));
    const tree=(x,z)=>G.prop(x,z,()=>box(-14,-120,28,120,C.brown)+circ(0,-190,95,C.green)+circ(-46,-150,54,C.lime));
    a.run(5,0).wait(.4).jump(8.4,2).pose('cheer').say('Ship it!');
    b.after(a).walk(12.8).pose('think').say('Did you look at the graph?');
    a.after(b).mood('worry').pose('slump').say('What graph?');
    b.after(a).mood('wow').pose('panic',1);
    a.after(b).mood('happy').jump(5,0).run(1,40);
    b.after(a).mood('flat').pose('slump',1);
    return G.cast(a,b,box1,tree(2,3),tree(13.5,7),tree(-1,14),tree(9,20),tree(20,26))},
  draw(S){return poly([[-5,215],[805,215],[805,505],[-5,505]],P.mint)+hot('Play it again',box(678,18,104,42,CUT.tag)+cutWords(730,47,'again',27,-2,'middle'))},
})
