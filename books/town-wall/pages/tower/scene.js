({
  bg: P.pink,
 draw(S){const n=Math.min(1+S.n,9);let s=card(24,20,'Rhodes, 305 BC',['The City-Taker. Nine storeys,','four huge wheels, full of catapults.'])+land()+wall(660,446,150,150)+dev(90,478,1.3,DEVS[3],{m:n===9?'wow':'happy',look:1,face:{py:-.8}});let t=wheel(390,430,24)+wheel(520,430,24);for(let i=0;i<n;i++){const w=196-i*13,y=414-i*41;t+=`<g class="${i===n-1&&S.n?'pop':''}">`+box(455-w/2,y-41,w,41,i%2?WOOD2:WOOD)+box(440,y-30,30,20,C.ink)+'</g>'}s+=hot('Add a floor',t);return s+(n===9?flag(455,44,C.red,36)+txt(650,180,'nine!',46,C.red,'middle','pop'):'')},
})
