({
  bg: P.kraft,
 draw(S){const n=S.n%4,dx=n===1||n===3?46:0,up=n>=2;let s=card(24,20,'Assyria, 800s BC',['Battering rams on wheels.','Defenders hooked them with a chain.'])+land(C.kraft)+wall(560,446,250,220)+gate(660,446,96,150)+knight(620,232,.95,DEVS[1],{m:up?'wow':'worry',look:-1,hand2:[586,190]});const tilt=up?-46:0;let r=poly([[130+dx,330],[330+dx,330],[356+dx,400],[104+dx,400]],WOOD2)+poly([[120+dx,334],[230+dx,268],[340+dx,334]],C.red)+strip(170+dx,366,510+dx,366+tilt,24,WOOD)+circ(514+dx,366+tilt,20,C.grey)+wheel(160+dx,418,28)+wheel(300+dx,418,28);s+=hot('Knock',r);if(up)s+=strip(600,226,512+dx,346+tilt*.6,6,C.ink);return s+(n===1?txt(480,200,'KNOCK!',44,C.red,'middle','pop'):n===3?txt(450,200,'hey!',44,C.red,'middle','pop'):'')},
})
