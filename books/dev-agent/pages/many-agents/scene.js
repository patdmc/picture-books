({
  bg: P.pink,
 draw(S){const k=Math.min(1+S.n,12),X=[110,305,500,690];let a='';
  for(let d=0;d<Math.min(k,4);d++)a+=dev(X[d],268,1.3,DEVS[d],{m:k>4+d?'wow':'happy',pose:k>8+d?'wow':'happy',cls:d===k-1&&S.n?'pop':''});
  for(let j=0;j<k;j++)a+=agent(X[j%4]+[0,-62,62][Math.floor(j/4)],474,1,AC[(j*3)%10],{cls:j===k-1&&S.n?'pop':'',up:j%2===0,look:[0,1,-1][j%3]});
  return hot('Hand out another agent',a)},
})
