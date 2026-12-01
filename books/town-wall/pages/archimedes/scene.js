({
  bg: C.sky,
  // the Romans: they march up, and they leave
  play(S){const ROMAN=[['#e8b98a','#3a2a22'],['#c98d55','#1d1a19'],['#f2d3ad','#a4472a']].map(([skin,hair])=>({skin,hair,cut:'short',top:'#a8322b',jeans:'#a8322b',shoe:C.brown})), G=stageGrid({horizon:260,front:474}),red=DEVS[6],ps=[0,1,2].map(i=>G.puppet(red,S.n%2?{x:6.4+i*1.5,z:i*.8,s:1.15,look:1,wear:ROMAN[i]}:{x:-1-i*1.4,z:i*.8,s:1.15,look:1,wear:ROMAN[i]}));
    ps.forEach((p,i)=>S.n%2?p.mood('wow').pose('panic',.5).wait(i*.1).run(-3):p.walk(6.4+i*1.5).pose('hips',.4));
    return G.cast(...ps)},
 draw(S){const on=S.n%2;return card(24,20,'Syracuse, 213 BC',['Archimedes scared the Romans so well,','Plutarch says, that they ran from','any little rope on the wall.'])+land(C.kraft)+wall(600,446,220,260)+dev(690,196,1.05,DEVS[5],{m:'happy',look:-1,hand2:[644,130],wear:{hair:'#e8e4da',cut:'wavy',top:'#f8f4ea',jeans:'#f8f4ea'}})+hot('Lower a bit of rope',strip(628,148,628,on?330:190,9,C.kraft)+circ(628,on?334:194,9,C.kraft)+box(604,130,50,20,WOOD))+(on?txt(440,240,'There it is again!',32,C.red,'middle','pop'):'')},
})
