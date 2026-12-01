({
  bg: P.kraft,
 draw(S){const del=S.n%2===1;let s=box(470,160,26,242,C.purple)+box(614,160,26,242,C.purple)+box(452,120,206,52,C.purple)+txt(555,156,'tests',28,C.white)+circ(555,206,17,del?C.lime:C.red)+box(430,402,250,22,C.ink);
  const sheet=(x,y,r,c)=>`<g class="${c}"><g transform="translate(${x},${y}) rotate(${r})">`+box(0,0,84,104,C.white)+txt(42,40,'test',24,C.ink)+strip(14,62,70,62,5,C.grey)+strip(14,80,56,80,5,C.grey)+'</g></g>';
  s+=del?sheet(96,290,12,'pop'):sheet(513,296,0,'');
  s+=poly([[62,370],[202,370],[186,474],[80,474]],C.dgrey)+box(54,354,156,20,C.dgrey);
  s+=hot(del?'Put the test back':'Take the shortcut',agent(345,470,1.75,C.red,del?{look:-1,m:'happy',hand2:[248,370],up:true}:{look:1,m:'flat',hand:[425,370]}));
  return s+dev(708,474,1.6,DEVS[0],{m:del?'wow':'flat',look:-1})+(del?`<g class="pop">`+say(300,150,'All green!',{tx:340,ty:262,size:28})+'</g>':'')},
})
