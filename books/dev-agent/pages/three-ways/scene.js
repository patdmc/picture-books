({
  bg: C.sky,
  tap(S){S.n=S.n>=4?0:S.n+1},
 draw(S){const n=Math.min(S.n,4),pick=n===4,X=[300,470,640],art=[(x)=>box(x-44,190,88,44,C.red)+txt(x,222,'BUY',28,C.white),x=>circ(x,206,40,C.purple)+txt(x,218,'buy?',28,C.white),x=>poly([[x-48,238],[x-30,166],[x+12,190],[x+46,158],[x+44,236]],C.orange)+txt(x,222,'b u y',24,C.white)];
  let e='';X.forEach((x,i)=>{const gone=pick&&i!==0;e+=strip(x-12,260,x-48,420,8,C.brown)+strip(x+12,260,x+48,420,8,C.brown);
    if(!gone){e+=box(x-68,120,136,152,C.white);if(n>i)e+=`<g class="${n===i+1?'pop':''}">${art[i](x)}</g>`;else e+=txt(x,220,'?',70,C.grey)}
    if(pick&&i===0)e+=heart(x+52,120,1.5,C.red,'pop')+check(x-48,132,38,C.green,'pop')});
  let s=hot('Try it another way',e);
  if(pick)s+=`<g class="pop">`+box(600,300,82,92,C.white)+`<g transform="translate(700,290) rotate(16)">`+box(0,0,80,92,C.white)+'</g></g>'+poly([[580,368],[780,368],[764,484],[598,484]],C.dgrey)+box(570,352,220,20,C.dgrey);
  X.forEach((x,i)=>{if(!pick||i===0)s+=agent(x,480,1.1,AC[[2,1,7][i]],{m:pick?'wow':n>i?'happy':'flat',up:n===i+1,look:0})});
  if(pick)s+=agent(400,480,1.1,AC[1],{up:true,look:-1})+agent(500,480,1.1,AC[7],{up2:true,look:-1});
  return s+dev(120,474,1.8,DEVS[0],{m:pick?'happy':'flat',look:1,pose:'happy',...(pick?{hand:[204,320]}:{})})},
})
