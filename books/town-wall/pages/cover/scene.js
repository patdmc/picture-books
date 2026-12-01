({
  bg: C.sky,
  tap: ()=>go(1,1),
 draw(S){return land()+txt(400,96,'If You Give a Town',60,C.ink)+txt(400,168,'a Wall…',66,C.red)+[480,560,640].map((x,i)=>box(x-30,330-i%2*20,64,90+i%2*20,[C.white,C.yellow,C.white][i])+poly([[x-40,332-i%2*20],[x+2,284-i%2*20],[x+44,332-i%2*20]],[C.red,C.purple,C.red][i])).join('')+hot('Give the town a wall',wall(420,446,310,84))+dev(170,478,1.75,DEVS[0],{m:'happy',look:1,hand:[258,366]})+dev(310,478,1.5,DEVS[1],{m:'happy',look:1,up:true})},
})
