({
  bg: C.navy,
  dark: true,
 draw(S){const n=Math.min(S.n,4);let s=circ(700,80,44,C.yellow)+circ(714,68,9,C.orange)+txt(30,72,'3:00 AM',42,C.lime,'start');
  [[250,40],[330,60],[560,200],[40,200],[770,230],[470,90],[590,30]].forEach(([x,y])=>s+=circ(x,y,4,C.white));
  s+=box(30,372,400,58,C.brown)+box(45,330,370,50,C.white)+box(56,300,96,38,C.sky)+face(112,286,27,DEVS[0][0],'sleep')+box(165,312,250,74,C.purple);
  s+=txt(170,238,'z z z'+' z'.repeat(n),30,C.white,'start');
  s+=poly([[650,290],[770,290],[770,388],[710,452],[650,388]],C.blue)+txt(710,356,'prod',32,C.white);
  if(n)s+=`<g class="pop">`+circ(640,286,38,C.red)+txt(640,299,'NO',34,C.white)+'</g>';
  s+=hot('Try something at 3am',agent(545,468,1.6,C.red,{look:1,m:n?'worry':'happy',...(n?{}:{hand:[624,386]})}));
  return s+(n>2?`<g class="pop">`+say(450,160,'OK. Morning it is.',{w:260,tx:535,ty:318})+'</g>':'')},
})
