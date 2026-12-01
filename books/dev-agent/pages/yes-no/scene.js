({
  bg: C.sky,
 draw(S){const k=S.n,no=k>0&&k%3===0,yes=k>0&&!no,A=['fix a typo','add a button','DELETE PROD'],now=A[(k+2)%3],nxt=A[k%3];
  let s=box(606,74,150,18,C.brown)+strip(631,92,626,134,8,C.brown)+strip(731,92,736,134,8,C.brown)+circ(618,52,15,C.grey)+circ(681,48,15,C.grey)+circ(744,52,15,C.grey)+strip(596,30,766,142,10,C.red)+strip(766,30,596,142,10,C.red);
  s+=box(345,120,210,315,C.navy)+txt(450,168,'platform',28,C.white)+circ(400,228,32,yes?C.lime:C.dgrey)+circ(500,228,32,no?C.red:C.dgrey)+txt(400,296,'yes',28,C.white)+txt(500,296,'no',28,C.white)+box(380,345,140,16,C.ink);
  if(yes)s+=named(590,300,160,now,'pop')+check(730,296,34,C.green,'pop');
  if(no)s+=`<g class="pop"><g transform="translate(165,110) rotate(-6)">`+box(0,0,170,64,C.white)+cutWords(85,40,now,25,0,'middle')+strip(14,10,156,54,8,C.red)+'</g></g>';
  return s+hot('Send a request',agent(140,470,1.8,C.teal,{look:1,m:no?'worry':'happy',...(no?{}:{hand:[206,372]})})+(no?'':named(180,305,150,nxt)))},
})
