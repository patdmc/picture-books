({
  bg: C.sky,
 draw(S){const n=S.n%3,on=n===2;let s=land();s+=wall(600,446,200,180)+(on?bang(640,300,60):'')+dev(700,266,.95,DEVS[2],{m:on?'wow':n?'worry':'happy',look:-1,...(n?{up:true,up2:true}:{})})+(n?strip(738,158,738,90,5,C.ink)+poly([[740,92],[790,104],[740,124]],C.white):'');const L=lever(300,462,1.75,on,{weight:true});s+=hot('Build Warwolf',L.s);s+=dev(500,478,1.2,DEVS[4],{m:on?'happy':'flat',look:n===1?-1:1,wear:{top:C.red},up:on});if(n===1)s+=say(560,110,'We give up!',{tx:680,ty:140,shout:true,size:22})+cutWords(445,300,'shh',30);return s+card(24,20,'Stirling, 1304',['Warwolf: five master carpenters and','fifty workmen. Edward I would not let','the castle surrender until it was fired.'])+(on?arc(...L.tip,636,296,40)+txt(520,200,'WHEEE!',44,C.red,'middle','pop'):'')},
})
