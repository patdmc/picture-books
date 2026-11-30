({
  bg: C.sky,
  tap(S){S.n=S.n>=10?0:S.n+1},
 draw(S){const k=Math.min(S.n,10),n=Math.min(1+k,6),c=i=>i===n-1&&k&&k<6?'pop':'',m=540+k*18,t=Math.floor(m/60)+':'+String(m%60).padStart(2,'0')+(m<720?' AM':' PM');let s=circ(110,60,62,C.white,25)+circ(170,76,44,C.white,19)+circ(740,50,48,C.white,19)+box(270,30,220,440,C.ink)+box(286,60,188,372,C.white);
  const parts=[()=>box(296,70,168,44,C.blue),()=>circ(340,165,34,C.pink),()=>box(390,132,70,66,C.lime),()=>box(300,215,160,34,C.yellow),()=>poly([[310,330],[345,265],[380,330]],C.purple),()=>heart(420,300,1.9,C.red)];
  for(let i=0;i<n;i++)s+=`<g class="${c(i)}">${parts[i]()}</g>`;
  s+=txt(380,415,'v1.'+k,26,C.ink)+box(556,36,196,64,C.ink)+txt(654,83,t,38,C.lime);
  for(let i=0;i<k;i++)s+=rocket(556+(i%5)*52,440-Math.floor(i/5)*150-(i%2)*20,i===k-1?'pop':'');
  s+=hot('Release an update',box(42,170,185,84,C.green)+txt(134,227,'UPDATE',36,C.white))+dev(120,486,1.4,DEVS[0],{m:k===10?'wow':'happy',look:1,pose:'happy',...(k?{hand:[170,286],face:{py:-.6}}:{})});
  if(k===10)s+=`<g class="pop">`+box(540,108,226,64,C.yellow)+txt(653,155,'LUNCH!',42,C.red)+'</g>';
  return s},
})
