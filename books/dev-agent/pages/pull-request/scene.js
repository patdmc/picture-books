({
  bg: P.kraft,
 draw(S){const n=Math.min(S.n,4);let s=dev(120,470,1.65,DEVS[0],{m:n===4?'wow':'happy',look:1,pose:'happy'});
  for(let i=0;i<n;i++)s+=pr(575+i*18,270-i*26,116,i===n-1?'pop':'');
  s+=box(530,394,240,60,C.brown)+txt(650,432,'pull requests',23,C.white);
  return s+hot('Open a pull request',agent(350,468,1.75,AC[0],{look:1,up:true})+(n<4?pr(400,235,82):''))},
})
