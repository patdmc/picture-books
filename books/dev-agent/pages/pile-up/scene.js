({
  bg: C.teal,
  dark: true,
 draw(S){const k=Math.min(3+S.n*4,27),full=k>=27;let s=dev(190,472,1.75,DEVS[0],{m:['happy','flat','worry','wow'][Math.min(Math.floor(S.n/1.6),3)],look:1,...(full?{pose:'worry'}:{})});
  for(let i=0;i<k;i++)s+=pr([70,205,138][i%3]+h(i,1,1)*16,404-Math.floor(i/3)*14,100,i>=k-4&&S.n?'pop':'');
  let a='';[500,610,720].forEach((x,i)=>a+=agent(x,468,1.4,AC[[6,4,5][i]],{up:(S.n+i)%2===0,up2:(S.n+i)%2===1,look:-1,m:'happy'}));
  if(full)[[300,200,62],[340,176,82],[384,202,62]].forEach(([x,y,z])=>s+=txt(x,y,'!',z,C.yellow,'middle','pop'));
  return s+hot('Send more pull requests',a)},
})
