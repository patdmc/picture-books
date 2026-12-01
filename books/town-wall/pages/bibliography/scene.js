({
  bg: P.kraft,
  tap: ()=>go(SC.length,1),
 draw(){const B=[[300,'#7a1c1a'],[270,C.teal],[310,C.yellow],[250,C.purple],[290,C.green],[230,C.blue]];let y=470,s=txt(400,92,'Bibliography',58,C.ink),b='';
  B.forEach(([w,c],i)=>{const hh=40+Math.abs(h(i,3,1))*12;y-=hh;b+=box(470-w/2+h(i,1,1)*16,y,w,hh,c)+strip(470-w/2+34,y+4,470-w/2+34,y+hh-4,7,C.white)});
  s+=hot('Start again',b)+pumpkin(470,y-22,28);
  return s+dev(190,474,1.8,DEVS[0],{m:'happy',look:1,hand:[268,368]})+book(252,330,52)+pig(690,474,1.5)+'' },
})
