({
  bg: P.teal,
  tap(S){S.n=S.n>=3?0:S.n+1},
 draw(S){const n=Math.min(S.n,3),idea=n===3;let s=poly([[-5,420],[300,410],[805,424],[805,505],[-5,505]],C.lime);
  s+=dev(560,474,1.8,DEVS[6],{m:idea?'wow':n===1?'worry':'happy',pose:n===1?'happy':undefined,look:-1});
  [[690,.85,4],[752,.75,1]].forEach(([x,k,c])=>s+=agent(x,470,k*1.1,AC[c],{m:'sleep'}));s+=txt(716,352,'z z',26,C.ink,'start');
  s+=hot('Listen, then think',dev(230,474,1.9,DEVS[0],{m:idea?'wow':n===1?'flat':'happy',pose:'happy',look:1,...(idea?{hand:[306,300]}:n===2?{hand:[296,372]}:{})}));
  if(n===1)s+=`<g class="pop">`+say(480,130,'My grandma can’t find the button.',{tx:552,ty:262,w:230,size:26})+'</g>';
  if(n===2)s+=`<g class="pop">`+say(330,120,'Where does she look first?',{tx:246,ty:242,w:210,size:26})+'</g>';
  if(idea)s+=bubble(400,130,160,108,260,262)+bulb(400,116,true);
  return s},
})
