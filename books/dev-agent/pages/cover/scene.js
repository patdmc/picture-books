({
  bg: C.lilac,
  tap: ()=>go(1,1),
 draw(){return txt(400,92,'If You Give a Dev',62,C.ink)+txt(400,166,'an Agent…',66,C.red)+dev(220,472,1.9,DEVS[0],{m:'wow',look:1})+arm(400)
  +hot('Give the Dev an agent',agent(545,382,1.35,C.teal,{up2:true,look:-1})+`<g transform="translate(592,330) rotate(8)">`+poly([[0,0],[76,2],[75,46],[1,47]],'#e8b200')+cutWords(38,30,'To: Dev',19,0,'middle')+'</g>')},
})
