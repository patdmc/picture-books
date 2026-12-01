({
  bg: P.pink,
  tap(S){S.n=S.n>=5?0:S.n+1},
 draw(S){const n=Math.min(S.n,5),t=5+n;let s=box(40,36,190,170,C.white)+`<rect x="52" y="48" width="166" height="146" fill="${C.sky}"/>`+circ(135,146,44,C.yellow)+strip(135,44,135,200,9,C.white)+strip(46,120,224,120,9,C.white)+box(560,40,200,66,C.ink)+txt(660,90,'9:'+String(t).padStart(2,'0')+' AM',40,C.lime);
  s+=box(300,400,470,24,C.brown)+strip(340,424,334,498,16,C.brown)+strip(730,424,736,498,16,C.brown);
  let st='';for(let i=0;i<5-n;i++)st+=pr(480+h(i,2,1)*6,290-i*13,86);st+=n<5?'':circ(523,360,26,C.green)+check(521,358,28,C.white);
  for(let i=0;i<n;i++)s+=`<g class="${i===n-1?'pop':''}">`+pr(620+h(i,4,1)*6,290-i*13,86)+check(662,334-i*13,30,C.green)+'</g>';
  s+=hot('Read a pull request',st);
  const d={m:n===5?'wow':'happy',look:1,pose:'happy',hand:[334,352]};
  return s+dev(250,476,1.8,DEVS[0],d)+mug(322,326)+heldBy(250,476,1.8,DEVS[0],d)+agent(100,476,1.15,C.teal,{up:n===5,up2:n===5,look:1})+(n===5?`<g class="pop">`+say(400,170,'And it’s still warm!',{tx:282,ty:250})+'</g>':'')},
})
