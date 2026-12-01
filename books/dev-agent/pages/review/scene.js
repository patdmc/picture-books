({
  bg: C.lilac,
  tap(S){S.n=S.n>=6?0:S.n+1},
 draw(S){const n=Math.min(S.n,6),W=['Love it!','So clean!','No notes!','Wow!','Even better!','Best one yet!'];
  const menu=(x,y)=>box(x,y,110,132,C.yellow)+txt(x+55,y+38,'PIZZA',28,C.red)+txt(x+55,y+64,'MENU',22,C.red)+circ(x+55,y+98,24,C.orange)+circ(x+48,y+92,5,C.red)+circ(x+63,y+102,5,C.red);
  let s='';if(n<6)s+=menu(60,340);for(let i=1;i<6-n;i++)s+=pr(60,340-i*18,110);
  for(let i=0;i<n;i++)s+=`<g class="${i===n-1?'pop':''}">`+(i===5?menu(560,340-i*18):pr(560,340-i*18,110))+check(606,400-i*18,34,C.green)+'</g>';
  s+=hot('Review a pull request',agent(370,468,2,C.orange,{m:n?'happy':'flat',look:n?1:-1,hand:[440,300],up2:n>0})+circ(452,282,30,C.white)+circ(452,282,21,C.sky)+strip(436,308,424,336,9,C.ink));
  if(n)s+=`<g class="pop">`+say(310,90,W[n-1],{tx:362,ty:232,size:28})+'</g>';
  return s+dev(738,474,1.25,DEVS[0],{m:n===6?'wow':'flat',look:-1})},
})
