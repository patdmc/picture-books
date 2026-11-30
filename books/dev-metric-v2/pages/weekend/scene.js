({
  bg: C.sky,
 draw(S){const n=Math.min(S.n,4);let s=poly([[-5,400],[200,384],[430,396],[640,380],[805,398],[805,505],[-5,505]],C.lime)+circ(690,86,48,C.yellow)+circ(130,90,54,C.white,22)+circ(185,104,40,C.white,17);
  // the pager, asleep on a stump
  s+=box(96,400,110,64,C.brown)+box(104,328,94,74,C.ink)+box(114,338,74,36,C.lime)+[132,170].map((x,i)=>cutPen([[x-9,354],[x,359],[x+9,354]],2.6,i+2)).join('')+heart(151,390,.45,C.red)+txt(216,318,'z z z',26,C.white,'start');
  if(n>2)s+=`<g class="${n===3?'pop':''}">`+poly([[520,470],[590,424],[770,424],[740,470]],C.red)+[[560,452],[628,452],[696,452]].map(([x,y])=>strip(x,y-22,x-14,y+14,6,C.white)).join('')+circ(650,428,34,C.kraft,14)+circ(650,418,30,C.orange,9)+'</g>';
  if(n>1)s+=`<g class="${n===2?'pop':''}">`+strip(440,470,440,380,7,C.green)+[0,1,2,3,4,5].map(i=>circ(440+Math.cos(i*1.047)*19,372+Math.sin(i*1.047)*19,12,C.pink)).join('')+circ(440,372,12,C.yellow)+'</g>';
  if(n>0)s+=`<g class="${n===1?'pop':''}">`+`<path d="M392,276 Q470,250 560,128" fill="none" stroke="${C.ink}" stroke-width="2"/>`+poly([[560,60],[600,104],[560,168],[520,104]],C.red)+poly([[560,60],[600,104],[560,168]],C.orange)+strip(560,168,584,206,4,C.purple)+strip(584,206,572,236,4,C.purple)+'</g>';
  s+=hot('Do something with the weekend',dev(330,474,1.75,DEVS[0],n===0?{m:'flat',look:-1}:{m:n>2?'wow':'happy',look:1,pose:'happy',hand:[394,274],...(n>2?{up2:true}:{})}));
  return s+(n>3?txt(345,52,'Is it always like this?',34,C.ink,'middle','pop'):'')},
})
