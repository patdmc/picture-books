({
  bg: P.teal,
  tap: ()=>go(SC.length,1),
 draw(S){let s=land()+[90,180].map((x,i)=>box(x-32,340,66,100,[C.white,C.yellow][i])+poly([[x-42,344],[x,294],[x+44,344]],[C.red,C.purple][i])).join('')+dev(300,478,1.6,DEVS[0],{m:'wow',look:1})+[[60,220,24],[190,150,28],[330,90,22]].map(a=>pumpkin(...a)).join('')+pumpkin(150,272,30)+poly([[128,290],[172,290],[150,320]],C.orange);return s+arm(330)+hot('Give the town a wall',wall(430,380,150,80))},
})
