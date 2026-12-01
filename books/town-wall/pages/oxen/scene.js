({
  bg: P.teal,
 draw(S){const n=Math.min(S.n,5),N=2+n*2;let s=card(24,20,'Constantinople, 1453',['Orban offered it to the emperor first.','He could not afford it. The sultan could.'])+land(C.kraft);let c=poly([[30,330],[240,340],[256,320],[262,410],[240,396],[30,404]],'#b08d3e')+circ(256,366,12,C.ink,40)+wheel(80,424,34)+wheel(190,424,34);s+=c;for(let i=0;i<N;i++){const x=452+(i%4)*88,y=404+Math.floor(i/4)*38;s+=`<g class="${i>=N-2&&n?'pop':''}">`+ox(x,y,.95,i%2?'#a9764f':'#c9a27e')+'</g>'}s+=strip(262,380,418,384,5,C.ink)+dev(330,486,1.2,DEVS[1],{m:'happy',look:1,hand:[386,384]});s+=hot('More oxen',box(520,170,220,60,C.yellow)+txt(630,211,n===5?'48 to go':'more oxen!',32,C.ink));return s},
})
