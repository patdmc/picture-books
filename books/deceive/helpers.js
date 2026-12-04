/* ---------- deceive: a shot and reverse shot across a table, one shot to a page ----------
   After the teaser for You Can See Everything (A24), 0:06 to 0:37. Five shots, cut on the speaker:
   her, him, her, him, her. Each shot is a close-up over the other one's shoulder, so every page has
   the listener's back of head soft and dark in front, and the speaker sharp behind it.
   The page turn is the cut. Same room, two walls: hers has the bright window, his is all wood. */
const DC={wall:'#b9662c',plank:'#a3561f',deep:'#7d3d17',window:'#f6ecd2',glow:'#f3d79b',door:'#d79a3c',tag:'#e8b200'};
/* the two of them, as wear over a cutout Dev */
const DC_HER={skin:'#f2d3ad',top:'#cdbb98',jeans:'#48505f',hair:'#b98a35',cut:'wavy',shoe:C.ink};
const DC_HIM={skin:'#ddb089',top:'#2b2a28',jeans:'#2b2a28',hair:'#4c4945',cut:'short',shoe:C.ink};

/* her wall: warm wood, a blown-out window over his shoulder, a door jamb catching light on the right */
const dcHerWall=()=>box(-10,-10,820,520,DC.wall)
  +poly([[118,-10],[312,-10],[300,520],[126,520]],DC.glow)+poly([[146,-10],[286,-10],[276,520],[152,520]],DC.window)
  +box(690,-10,130,520,DC.door)+strip(684,-10,684,520,10,DC.deep);
/* his wall: wood all the way across, two planks darker, light falling off to the left */
const dcHimWall=()=>box(-10,-10,820,520,DC.wall)
  +poly([[-10,-10],[120,-10],[96,520],[-10,520]],DC.deep)+strip(250,-10,246,520,26,DC.plank)+strip(610,-10,606,520,34,DC.plank);

/* headphones round his neck: a band under the chin and a cup each side, in the Dev's own units */
const dcPhones=(x,y,s)=>`<g transform="translate(${f(x)},${f(y)}) scale(${f2(s)})">`
  +strip(-8,-96,0,-91,1.6,'#8a9096')+strip(0,-91,8,-96,1.6,'#8a9096')+circ(-9,-95.5,3.4,'#5f646a')+circ(9,-95.5,3.4,'#5f646a')+'</g>';

/* blinks every `every` seconds on average, never evenly: half shut, shut, half shut, at 12 frames a second */
function dcBlink(t,every){let at=.8+every*.3;while(at+.26<t)at+=every*(.6+.8*(h(Math.round(at*10),7,1)*.5+.5));const u=t-at;
  return u<0||u>=.26?0:u<.08?.6:u<.18?1:.6}
/* a close-up: the speaker's head about two thirds of the frame. hx,hy is the middle of the face.
   talk is a list of [from,to] seconds when the mouth moves; face is the resting face;
   rock is how far, in degrees, the head swings side to side;
   wobble scales the drift: a slow sway, a quicker nod on top, and the body rocking under the head. */
function dcClose(who,hx,hy,s,o,t){const w=o.wobble||1,lid=dcBlink(t,o.blinks||3.7),sway=(Math.sin(t*.9)*1.6+Math.sin(t*2.3+1)*.7)*w+Math.sin(t*1.5)*(o.rock||0),rock=Math.sin(t*1.1+.5)*.9*w;
  hx+=Math.sin(t*.6)*4*w;const gy=hy+117*s+Math.sin(t*1.7)*2*w;
  const on=(o.talk||[]).some(([a,b])=>t>=a&&t<b),m=on?MOVE_MOUTHS[Math.abs(Math.round(h(Math.floor(t*8),o.seed||3,3)*97))%MOVE_MOUTHS.length]:{};
  /* jitter: the pupils dart and hold, a new spot every quarter to half second, never smoothly */
  const J=o.jitter||0,k=Math.floor(t*3+h(Math.floor(t*1.5),2,9)*.9),dart=J?{px:clamp((o.face&&o.face.px!==undefined?o.face.px:o.look||0)+h(k,5,1)*J,-1.4,1.4),py:clamp(((o.face||{}).py||0)+h(k,6,2)*J*.7,-1.2,1.2)}:{};
  const face={...(o.eyes||{}),...o.face,...dart,...(on?{open:m.open*.8,wide:m.wide}:{}),...(lid?{lid:Math.max(lid,(o.face||{}).lid||0)}:{})};
  return dev(hx,gy,s,DEVS[0],{wear:who,look:o.look,lean:rock,tilt:(o.tilt||0)+sway,face})+(who===DC_HIM?dcPhones(hx,gy,s):'')}
/* the listener: the back of a head, big, dark and out of focus, cut off by the frame */
const dcShoulder=(who,hx,hy,s,t)=>`<g filter="url(#dcSoft)">`+dev(hx,hy+117*s,s,DEVS[0],{wear:{...who,skin:'#6a4128'},back:true,tilt:Math.sin(t*.7)*1.2,lean:0})+'</g>';
const dcDefs=`<defs><filter id="dcSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/><feColorMatrix type="matrix" values=".72 0 0 0 0  0 .66 0 0 0  0 0 .62 0 0  0 0 0 1 0"/></filter></defs>`;

/* one shot as a play(): len seconds, then it holds. A looping shot keeps moving while the page is open
   (its lines still play once); with reduced motion it shows its first picture. */
const dcShot=(len,draw,loop)=>({end:loop?Infinity:len,draw:t=>dcDefs+draw(loop?(isFinite(t)?t:0):Math.min(t,len))});
const dcHer=(len,o)=>dcShot(len,t=>dcShoulder(DC_HIM,70,310,11,t)+dcClose(DC_HER,470,240,8,{look:-1,tilt:-3,wobble:2.6,blinks:2.2,rock:7,jitter:.6,eyes:{iris:'#3f7fc4',rim:'#1c3a63',fleck:'#9cc8ee'},...o},t),true);
const dcHim=(len,o)=>dcShot(len,t=>dcClose(DC_HIM,330,250,8,{look:1,tilt:2,...o},t)+dcShoulder(DC_HER,740,300,11,t));

/* the again card sits on the speaker's side, clear of the soft shoulder in front */
const dcAgain=(x=690)=>hot('Play the shot again',box(x,440,96,40,DC.tag)+cutWords(x+48,468,'again',25,-2,'middle'));

/* ---------- the rest of the teaser: the beach it opens on, the room, and the road it ends on ---------- */
const DCX={sky:'#cfe0e6',sea:'#7f9ea3',sea2:'#6b8c92',foam:'#eef1ec',sand:'#b7a58a',wet:'#8f8270',canvas:'#e7dcc6',canvas2:'#c9bba0',pole:'#6d5b48',
  grass:'#7f9a4c',lawn:'#94ad5c',tree:'#3f5a2c',tree2:'#56743a',road:'#8d8f8c',line:'#d8d4c8',car:'#3a3f47',glass:'#5d6b78',cloud:'#f7f5ef',sofa:'#8e8f92',sofa2:'#77787c'};

/* the beach, from under two umbrellas: the sea rolls in, the canvas lifts a little in the wind */
function dcBeach(t){let g=box(-10,-10,820,200,DCX.sky)+box(-10,180,820,200,DCX.sea);
  /* swells: bands of darker sea rolling toward the beach, each with a torn foam crest */
  for(let i=0;i<5;i++){const p=((t*.09+i/5)%1),y=190+p*175,th=6+p*16,x0=-40+((i*173)%260)*(1-p),x1=860-((i*97)%300)*(1-p);
    g+=poly([[x0,y],[x1,y-2],[x1+30,y+th],[x0-20,y+th+2]],DCX.sea2)+poly([...cutTear([x0+20,y-th*.5],[x1-10,y-th*.5-2],9,th*.35,i+1),[x1,y],[x0,y+1]],DCX.foam)}
  const r=((t*.22)%1),wy=372-r*36;g+=poly([[-10,wy],[150,wy-6],[420,wy+4],[650,wy-5],[810,wy],[810,520],[-10,520]],DCX.foam)+poly([[-10,wy+14],[810,wy+10],[810,520],[-10,520]],DCX.wet)
    +poly([[-10,446],[810,436],[810,520],[-10,520]],DCX.sand);
  const lift=Math.sin(t*1.3)*6;
  g+=poly([[-10,-10],[330,-10],[250,40+lift],[90,120+lift],[-10,150]],DCX.canvas2)+poly([[-10,-10],[300,-10],[90,110+lift],[-10,128]],DCX.canvas)
    +poly([[480,-10],[810,-10],[810,60],[640,30-lift],[520,30]],DCX.canvas2)+poly([[520,-10],[810,-10],[810,40],[640,18-lift]],DCX.canvas)+strip(700,0,760,520,9,DCX.pole);
  return g}

/* the wide shot: a wood-panelled room, beams overhead, the sofa in front, the two of them small at the table,
   the baby on a blanket on the right. Everything holds still but the people. */
function dcRoom(t){let g=box(-10,-10,820,520,'#9c5a26');
  for(let x=-10;x<820;x+=58)g+=strip(x,60,x+1,520,3,'#7e4519');
  g+=box(-10,-10,820,70,'#3b2a20');for(let i=0;i<5;i++)g+=strip(-20+i*200,72,260+i*200,-10,22,'#2a1d16');
  g+=box(690,90,60,40,'#f3ead0')+box(560,190,100,250,'#f6efd8')+box(572,205,76,110,'#dfe6e3')+box(140,180,62,92,'#2c3442')+box(147,188,48,76,'#56657a')
    +box(430,210,110,56,'#b57a3a')+circ(470,232,10,C.white);
  /* the two at the table, in the doorway's light */
  const nod=Math.sin(t*1.4)*3,her=Math.sin(t*2.4)*4;
  g+=dev(470,436,.95,DEVS[0],{wear:DC_HIM,look:1,lean:14+nod,tilt:6,face:{smile:.3}})+dev(530,436,.95,DEVS[0],{wear:DC_HER,look:-1,lean:-4,tilt:her-4,face:{smile:.8,iris:'#3f7fc4'}})
    +box(400,372,170,16,'#6b4a2c')+strip(412,388,412,440,6,'#4d3420')+strip(558,388,558,440,6,'#4d3420');
  g+=poly([[-10,520],[-10,410],[60,380],[420,370],[560,392],[600,520]],DCX.sofa)+poly([[-10,440],[60,412],[420,404],[540,420],[560,520],[-10,520]],DCX.sofa2)
    +poly([[20,400],[130,382],[150,440],[30,450]],'#5b6570')+poly([[300,388],[380,382],[392,420],[306,426]],'#a7a39a');
  const k=Math.sin(t*4)*6;   // the baby kicks
  const bx=-90,by=-50;   // the baby, clear of the again card
  g+=poly([[610+bx,470+by],[800+bx,456+by],[810+bx,520+by],[600+bx,524+by]],'#e9e1d4')+strip(700+bx,488+by,748+bx,480+by,24,'#d9c3a6')+circ(766+bx,474+by,16,'#f0caa4')
    +strip(704+bx,486+by,674+bx,476+by+k,8,'#d9c3a6')+strip(706+bx,494+by,676+bx,504+by-k,8,'#d9c3a6')+strip(742+bx,470+by,756+bx,452+by+k*.6,7,'#f0caa4');
  return g}

/* the road: behind a car on a tree-lined street, the trees coming at us out of the vanishing point */
function dcRoad(t,title){const vx=400,hz=250;let g=box(-10,-10,820,270,DCX.sky);
  [[150,90,1],[560,140,.8],[690,60,.6]].forEach(([x,y,s],i)=>{x=(x+t*3*(i+1))%900-50;g+=circ(x,y,40*s,DCX.cloud,26*s)+circ(x+34*s,y-12*s,30*s,DCX.cloud)+circ(x-36*s,y+4*s,24*s,DCX.cloud)});
  g+=poly([[-10,hz],[810,hz],[810,520],[-10,520]],DCX.lawn)+poly([[vx-6,hz],[vx+6,hz],[640,520],[160,520]],DCX.road);
  /* trees come in pairs; p runs 0 (at the horizon) to 1 (past us) */
  const T=[];for(let i=0;i<9;i++){const p=((t*.16+i/9)%1),k=.04+Math.pow(p,2.4)*1.6;T.push([k,i])}
  T.sort((a,b)=>a[0]-b[0]).forEach(([k,i])=>{const y=hz+k*270,dx=60+k*520;for(const s of[-1,1]){const x=vx+s*dx,r=26+k*140;
    g+=strip(x,y,x,y-r*1.1,4+k*16,'#4b3a2a')+circ(x,y-r*1.3,r,i%2?DCX.tree:DCX.tree2,r*.85)+circ(x-s*r*.4,y-r*1.6,r*.6,DCX.tree2)}});
  for(let i=0;i<5;i++){const p=((t*.5+i/5)%1),y=hz+Math.pow(p,2)*270;g+=strip(vx,y,vx,y+4+p*30,1+p*6,DCX.line)}
  const b=Math.sin(t*9)*1.2;   // the car ahead, bobbing on the road
  g+=box(350,388+b,100,62,DCX.car)+box(362,396+b,76,22,DCX.glass)+box(352,432+b,14,7,'#c33b2e')+box(434,432+b,14,7,'#c33b2e')+box(384,436+b,32,9,C.white);
  if(title&&t>1.2)g+=box(150,150,500,110,'#f6efd8')+cutWords(400,200,'You Can See',48,-1,'middle')+cutWords(400,248,'Everything',54,1,'middle');
  return g}
/* a full-frame scene that loops. It covers the page, so clicks pass through it to the again card drawn under it,
   and a copy of the card is laid on top where it can be seen. */
const dcScene=(draw)=>dcShot(9,t=>`<g style="pointer-events:none">${draw(t)}${box(690,440,96,40,DC.tag)+cutWords(738,468,'again',25,-2,'middle')}</g>`,true);
