({
  bg: C.lilac,
 draw(S){const on=S.n%2;let s=land()+wall(680,446,130,170);const L=lever(330,446,1.5,on,{weight:true});s+=hot('Drop the rocks',L.s);[0,1,2].forEach(i=>s+=dev(540+i*46,478,.9,DEVS[i+1],{m:on?'happy':'sleep',look:-1,up:on}));if(!on)s+=txt(620,330,'z z z',28,C.navy);if(on)s+=arc(...L.tip,730,250,70)+circ(730,252,24,STONE2,24,'pop')+[0,1,2].map(i=>box(670+i*30,240-i%2*24,18,14,STONE2,'pop')).join('');return s+card(24,20,'For Saladin, 1187',['Al-Tarsusi drew a trebuchet that','he said pulled like fifty men.'])},
})
