({
  bg: C.lilac,
  tap: ()=>go(SC.length,1),
 draw(){let s=bubble(250,124,150,112,190,262)+bulb(250,106,true)+dev(180,474,1.9,DEVS[0],{m:'wow',look:1});
  [[330,470],[408,476],[486,470]].forEach(([x,y],i)=>s+=agent(x,y,1,AC[i+1],{up:i!==1,up2:i===1,look:1,m:i===1?'wow':'happy'}));
  return s+arm(330)+hot('Give the Dev another agent',agent(575,312,1.3,C.orange,{up2:true,look:-1}))},
})
