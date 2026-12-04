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
