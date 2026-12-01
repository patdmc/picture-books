({
  bg: C.sky,
 draw(S){const n=Math.min(S.n,5),on=n>0;let s=land();const L=lever(270,446,1.45,on,{weight:true,load:(x,y)=>pumpkin(x,y,24)});s+=hot('Throw a pumpkin',L.s);[0,1,2].forEach(i=>s+=dev(470+i*110,478,1.15,DEVS[i],{m:on?'wow':'happy',look:on?1:-1,up:on,up2:on&&i===1}));for(let i=0;i<n;i++){const x=440+i*76,y=190-Math.sin((i+.6)/5*3.1)*110;s+=pumpkin(x,y+40,22,i===n-1?'pop':'')}return s+card(24,20,'Delaware, 1986',['Four friends made a bet. It became','the World Championship Punkin Chunkin.'])+(n===5?txt(640,290,'Whee!',52,C.red,'middle','pop'):'')},
})
