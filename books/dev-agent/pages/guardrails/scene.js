({
  bg: P.mint,
 draw(S){const n=Math.min(S.n,4),safe=n===4;let s=box(40,150,150,86,C.orange)+txt(115,202,'app code',26,C.white);
  if(safe)s+=`<g class="pop">`+box(56,96,118,52,C.pink)+box(82,52,70,42,C.yellow)+heart(117,34,.8,C.red)+'</g>';
  ['tests','secrets','deploys'].forEach((t,i)=>s+=box(590,80+i*130,180,92,C.navy)+txt(680,136+i*130,t,28,C.white));
  for(let i=0;i<=n;i++){const y=30+i*96;s+=`<g class="${i===n&&n?'pop':''}">`+(i?strip(491,y-30,491,y+14,10,C.red):'')+box(480,y,22,72,C.grey)+'</g>'}
  s+=hot('Add a rail',box(230,36,190,62,C.red)+txt(325,78,'ADD RAIL',30,C.white));
  return s+agent(350,472,1.8,C.purple,safe?{m:'happy',look:-1,hand2:[268,386]}:{m:n>2?'flat':'wow',look:1,hand:[422,382],hand2:[270,400]})+dev(130,474,1.35,DEVS[0],{m:safe?'happy':n?'flat':'worry',look:1})},
})
