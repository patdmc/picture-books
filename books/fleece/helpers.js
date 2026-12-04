/* ---------- fleece (a copy of deceive, with Joe in her chair, framed a little wider so the trade fits under the face): a shot and reverse shot across a table, one shot to a page ----------
   After the teaser for You Can See Everything (A24), 0:06 to 0:37. Five shots, cut on the speaker:
   her, him, her, him, her. Each shot is a close-up over the other one's shoulder, so every page has
   the listener's back of head soft and dark in front, and the speaker sharp behind it.
   The page turn is the cut. Same room, two walls: hers has the bright window, his is all wood. */
const DC={wall:'#b9662c',plank:'#a3561f',deep:'#7d3d17',window:'#f6ecd2',glow:'#f3d79b',door:'#d79a3c',tag:'#e8b200'};
/* the two of them, as wear over a cutout Dev */
/* Joe takes her chair: red hair, pale and freckled, blue eyes */
const DC_HER={skin:'#f8e1d0',top:'#2f5d8a',jeans:'#48505f',hair:'#c4501f',cut:'short',shoe:C.ink};
const DC_JOE_FACE={iris:'#3f86d0',rim:'#1c3a63',fleck:'#a8d2f2',freckles:'#d9a07a'};
const DC_HIM={skin:'#ddb089',top:'#2b2a28',jeans:'#2b2a28',hair:'#4c4945',cut:'short',shoe:C.ink};

/* her wall: warm wood, a blown-out window over his shoulder, a door jamb catching light on the right */
const dcHerWall=()=>box(-10,-10,820,520,DC.wall)
  +poly([[118,-10],[312,-10],[300,520],[126,520]],DC.glow)+poly([[146,-10],[286,-10],[276,520],[152,520]],DC.window)
  +box(690,-10,130,520,DC.door)+strip(684,-10,684,520,10,DC.deep);
/* his wall: wood all the way across, two planks darker, light falling off to the left */
const dcHimWall=()=>box(-10,-10,820,520,DC.wall)
  +poly([[-10,-10],[120,-10],[96,520],[-10,520]],DC.deep)+strip(250,-10,246,520,26,DC.plank)+strip(610,-10,606,520,34,DC.plank);

/* headphones round his neck: a band under the chin and a cup each side, in the Dev's own units */
/* Joe's gold medal on a ribbon, in the Dev's own units: the ribbon from the collar to a disc on the chest */
const dcMedal=(x,y,s)=>`<g transform="translate(${f(x)},${f(y)}) scale(${f2(s)})">`
  +poly([[-8,-95],[-5.4,-95.6],[1.4,-81],[-1.2,-80.4]],'#2f5fb3')+poly([[8,-95],[5.4,-95.6],[-1.4,-81],[1.2,-80.4]],'#c8322f')
  +circ(0,-75,8.4,'#b8862a')+circ(0,-75,7.6,'#e8b93f')+circ(0,-75,6.4,'#f3cf62')
  +[['ULTIMATE',-77.3],['FRISBEE',-74.9],['CHAMP',-72.4]].map(([w,yy])=>`<text x="0" y="${yy}" font-size="${w.length>7?1.75:2.1}" font-weight="700" fill="#6b4a12" text-anchor="middle" style="font-family:'Patrick Hand','Bradley Hand','Comic Neue',cursive;letter-spacing:.05px">${w}</text>`).join('')
  +'</g>';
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
  const V=dcVoiceOf(o.page),vk=V?Math.floor((t-V.at)*12):-1,vm=V&&vk>=0&&vk<V.mouth.length?+V.mouth[vk]/9:-1;
  const on=V?vm>.15:(o.talk||[]).some(([a,b])=>t>=a&&t<b),m=!on?{}:V?{open:vm*.7,wide:.55+vm*.4}:MOVE_MOUTHS[Math.abs(Math.round(h(Math.floor(t*8),o.seed||3,3)*97))%MOVE_MOUTHS.length];
  /* jitter: the pupils dart and hold, a new spot every quarter to half second, never smoothly */
  const J=o.jitter||0,k=Math.floor(t*3+h(Math.floor(t*1.5),2,9)*.9),dart=J?{px:clamp((o.face&&o.face.px!==undefined?o.face.px:o.look||0)+h(k,5,1)*J,-1.4,1.4),py:clamp(((o.face||{}).py||0)+h(k,6,2)*J*.7,-1.2,1.2)}:{};
  const face={...(o.eyes||{}),...o.face,...dart,...(on?{open:m.open*(V?1:.8),wide:m.wide}:{}),...(lid?{lid:Math.max(lid,(o.face||{}).lid||0)}:{})};
  return dev(hx,gy,s,DEVS[0],{wear:who,look:o.look,lean:rock,tilt:(o.tilt||0)+sway,face})+(who===DC_HIM?dcPhones(hx,gy,s):dcMedal(hx,gy,s))}
/* the listener: the back of a head, big, dark and out of focus, cut off by the frame; always drawn last, in front of the speaker */
const dcShoulder=(who,hx,hy,s,t)=>`<g filter="url(#dcSoft)">`+dev(hx,hy+117*s,s,DEVS[0],{wear:{...who,skin:'#6a4128'},back:true,tilt:Math.sin(t*.7)*1.2,lean:0})+'</g>';
const dcDefs=`<defs><filter id="dcSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/><feColorMatrix type="matrix" values=".72 0 0 0 0  0 .66 0 0 0  0 0 .62 0 0  0 0 0 1 0"/></filter></defs>`;

/* auto-advance: DC_AUTO seconds after a line ends, turn to the next page. Turning by hand, or playing the
   shot again, cancels the pending turn (only the newest timer counts, and only on the page that set it). */
const DC_AUTO=2.5,DC_AUTO_AFTER={her:4.5};let dcAutoTok=0;   // Joe's shots ('her') hold longer before the turn
function dcAutoNext(dur,who){if(typeof setTimeout==='undefined'||typeof go!=='function'||typeof idx==='undefined')return;
  const tok=++dcAutoTok,at=idx;setTimeout(()=>{if(tok===dcAutoTok&&idx===at&&idx<SC.length-1)go(idx+1,1)},(dur+(DC_AUTO_AFTER[who]??DC_AUTO))*1000)}
/* the trade: this page's row cut from the league's trade log (data/trades.js), as a taped paper clipping that
   slides up from below the frame at 0.6 s and stays. On Joe's pages it hangs halfway between the bottom and eye level, over the listener's blurred head; on the other side it sits low, under his face. */
function dcTrade(page,t){const T=typeof DC_TRADES!=='undefined'&&DC_TRADES[page];if(!T)return '';
  const him=page.startsWith('him'),W=him?610:580,H=T.h*W/T.w,x=him?182:10,y=him?494-H:clamp(((494-H)+(270-H/2))/2,24,494-H),u=clamp((t-.6)/.45,0,1),e=1-Math.pow(1-u,3),dy=(1-e)*(H+90),rot=(page.length%2?-1.4:1.2);
  if(u<=0)return '';
  return `<g transform="translate(0,${f(dy)}) rotate(${rot} ${x+W/2} ${y+H/2})">`
    +`<rect x="${x+7}" y="${y+10}" width="${W}" height="${H}" fill="#000" opacity=".32"/>`
    +`<rect x="${x-8}" y="${y-8}" width="${W+16}" height="${H+16}" fill="#fbf8f1"/>`
    +`<image href="${T.src}" x="${x}" y="${y}" width="${W}" height="${f(H)}" preserveAspectRatio="none"/>`
    +`<rect x="${x+W/2-46}" y="${y-18}" width="92" height="24" fill="#f3e3a6" opacity=".85" transform="rotate(-3 ${x+W/2} ${y-6})"/>`
    +'</g>'}
/* one shot as a play(): len seconds, then it holds. A looping shot keeps moving while the page is open
   (its lines still play once); with reduced motion it shows its first picture. */
function dcShot(len,draw,loop,page){const V=dcVoiceOf(page);let prev=-1;if(V)len=Math.max(len,V.at+V.dur+.6);
  return {end:loop?Infinity:len,draw:t=>{t=loop?(isFinite(t)?t:0):Math.min(t,len);
    if(V&&(t<prev||prev<0)&&t<V.at)prev=-1;   // started again: the line can play again
    if(V&&prev<V.at&&t>=V.at&&t<V.at+V.dur){dcSpeak(page);dcAutoNext(V.dur,V.who)}prev=t;return dcDefs+draw(t)+dcTrade(page,t)}}}
const dcHer=(len,o)=>(dcAmb('room',o.page),dcShot(len,t=>dcClose(DC_HER,612,196,5.5,{look:-1,tilt:-3,wobble:2.6,blinks:2.2,rock:7,jitter:.6,eyes:DC_JOE_FACE,...o},t)+dcShoulder(DC_HIM,92,318,9,t),true,o.page));
const dcHim=(len,o)=>(dcAmb('room',o.page),dcShot(len,t=>dcClose(DC_HIM,320,186,6,{look:1,tilt:2,...o},t)+dcShoulder(DC_HER,716,318,9,t),false,o.page));

/* the again card sits on the speaker's side, clear of the soft shoulder in front */
/* no again card: the page replays when it is opened, and turns itself after its line */
const dcAgain=()=>'';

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
const dcScene=(draw,bed)=>(bed&&dcAmb(bed,bed),dcShot(9,t=>`<g style="pointer-events:none">${draw(t)}</g>`,true,bed));

/* ---------- sound: ambience made in the browser, no files ----------
   Each page names a bed: dcAmb('beach'|'room'|'road') from its play(). It starts when the page opens, keeps going
   after a shot ends, and fades when the page changes or the tab is hidden. Browsers only allow sound after a tap
   or a key, so a page opened straight from a link stays quiet until the first one. Nothing runs outside a browser. */
const DCA={ctx:null,cur:null,page:-1,timer:0,noise:null};
function dcCtx(){const A=typeof window!=='undefined'&&(window.AudioContext||window.webkitAudioContext);if(!A)return null;
  if(!DCA.ctx){const c=DCA.ctx=new A(),wake=()=>{if(c.state==='suspended'&&!document.hidden)c.resume()};
    addEventListener('pointerdown',wake);addEventListener('keydown',wake);
    document.addEventListener('visibilitychange',()=>document.hidden?c.suspend():wake());
    /* 4 seconds of brown noise (white noise, leaky-integrated), the raw stuff of waves, rooms and roads */
    const n=c.sampleRate*4,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let last=0;
    for(let i=0;i<n;i++){last=(last+.02*(Math.random()*2-1))/1.02;d[i]=last*3.5}
    DCA.noise=b;dcDecode(c)}
  return DCA.ctx}
function dcNoise(c,type,freq,q=.7){const s=c.createBufferSource();s.buffer=DCA.noise;s.loop=true;s.loopStart=Math.random()*2;
  const f=c.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;s.connect(f);s.start(0,Math.random()*4);return {s,f}}
const dcLfo=(c,rate,depth,param,offset=0)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=rate;g.gain.value=depth;o.connect(g);g.connect(param);o.start(c.currentTime+offset);return o};
/* each bed returns its sources and the gain to fade */
const DC_BEDS={
  /* surf: low noise that swells and breaks about every 2.2 s, like the swells on the page, and a little wind */
  beach(c,out){const a=dcNoise(c,'lowpass',500),g=c.createGain();g.gain.value=.5;a.f.connect(g);g.connect(out);
    const o1=dcLfo(c,1/2.2,.42,g.gain),o2=dcLfo(c,1/2.2,380,a.f.frequency);
    const w=dcNoise(c,'bandpass',2400,.6),wg=c.createGain();wg.gain.value=.05;w.f.connect(wg);wg.connect(out);const o3=dcLfo(c,.13,.03,wg.gain);
    return [a.s,w.s,o1,o2,o3]},
  /* room tone: a quiet low air and a faint fridge hum */
  room(c,out){const a=dcNoise(c,'lowpass',260),g=c.createGain();g.gain.value=.16;a.f.connect(g);g.connect(out);
    const h=c.createOscillator(),hg=c.createGain();h.frequency.value=120;hg.gain.value=.006;h.connect(hg);hg.connect(out);h.start();
    return [a.s,h]},
  /* the road: rumble under the car, tyre hiss on top, and a soft push of air each time a pair of trees goes by */
  road(c,out){const a=dcNoise(c,'lowpass',180),g=c.createGain();g.gain.value=.55;a.f.connect(g);g.connect(out);
    const s=dcNoise(c,'bandpass',1500,.5),sg=c.createGain();sg.gain.value=.07;s.f.connect(sg);sg.connect(out);
    const p=dcNoise(c,'bandpass',700,.8),pg=c.createGain();pg.gain.value=.08;p.f.connect(pg);pg.connect(out);
    const o1=dcLfo(c,9*.16,.08,pg.gain),o2=dcLfo(c,1.3,.04,g.gain);   // nine trees per 1/.16 s, as dcRoad draws them
    return [a.s,s.s,p.s,o1,o2]},
};
function dcAmbStop(){const k=DCA.cur;DCA.cur=null;if(!k)return;const c=DCA.ctx,t=c.currentTime;
  k.gain.gain.cancelScheduledValues(t);k.gain.gain.setValueAtTime(k.gain.gain.value,t);k.gain.gain.linearRampToValueAtTime(0,t+.5);
  setTimeout(()=>{k.parts.forEach(p=>{try{p.stop()}catch(_){}});k.gain.disconnect()},700)}
function dcAmb(name,shot){const c=dcCtx();if(!c)return;dcMusic(shot);const page=typeof idx!=='undefined'?idx:0;
  if(DCA.cur&&DCA.cur.name===name&&DCA.page===page)return;
  if(DCA.cur&&DCA.cur.name===name){DCA.page=page;return}   // the next shot in the same room: the tone carries over the cut
  dcAmbStop();const gain=c.createGain();gain.gain.value=0;gain.connect(c.destination);gain.gain.linearRampToValueAtTime(.22,c.currentTime+.8);   // a bed under the score, not over it
  DCA.cur={name,gain,parts:DC_BEDS[name](c,gain)};DCA.page=page;
  if(!DCA.timer)DCA.timer=setInterval(()=>{if(DCA.cur&&typeof idx!=='undefined'&&idx!==DCA.page)dcAmbStop()},150)}

/* ---------- the score: made here, note by note. Nothing from the film; its shape follows the teaser's ----------
   Measured from the teaser in the browser: a drone on an open fifth (C3 G3 C4) throughout, a soft pulse every 1.25 s,
   a high D5 coming back every 5 s from the middle on, a low C2 G2 entering at the long grin, and at the title the high
   note turning to E flat and holding. Here the same build is tied to the pages: each page sets a level, 0 to 4. */
const DCM={on:false,out:null,tone:null,next:0,beat:0,timer:0,level:0};
const dcHz=m=>440*Math.pow(2,(m-69)/12);
function dcVoice(c,type,hz,t,at,hold,rel,peak,dest,detune=0){const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=hz;o.detune.value=detune;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+at);g.gain.setValueAtTime(peak,t+at+hold);g.gain.exponentialRampToValueAtTime(.0001,t+at+hold+rel);
  o.connect(g);g.connect(dest);o.start(t);o.stop(t+at+hold+rel+.1)}
/* a soft struck note: a sine and its octave falling away, like a felted piano */
const dcPluck=(c,m,t,peak)=>{dcVoice(c,'sine',dcHz(m),t,.008,.03,2.2,peak,DCM.out);dcVoice(c,'sine',dcHz(m)*2,t,.005,.01,.7,peak*.25,DCM.out)};
function dcBeat(c,t){const L=DCM.level,b=DCM.beat;
  if(b%4===0){for(const m of[48,55,60])for(const d of[-6,6])dcVoice(c,'triangle',dcHz(m),t,2,3.2,3,.018,DCM.tone,d);   // the drone, crossfading every 5 s
    if(L>=3)for(const m of[36,43])dcVoice(c,'sine',dcHz(m),t,1.5,3.5,2.5,.06+L*.01,DCM.out)}                            // the low fifth, from the grin on
  if(L>=1)dcPluck(c,b%2?60:55,t,.03+L*.004);                                                                          // the pulse
  if(L>=2&&L<4&&b%4===1)dcVoice(c,'sine',dcHz(74),t,.25,.9,1.6,.024,DCM.tone);                                        // the high D
  if(L>=4&&b%4===0)dcVoice(c,'triangle',dcHz(75),t,.6,4,1.5,.02,DCM.tone)}                                            // at the title, E flat, held
/* how far the build has got on each page, by name */
const DC_LEVEL={beach:0,'her-1':1,'him-1':1,'her-2':1,'him-2':2,'her-3':2,'him-3':2,'her-4':3,room:3,road:4};
function dcMusic(page){const c=dcCtx();if(!c)return;const L=DC_LEVEL[page]!==undefined?DC_LEVEL[page]:DCM.level;DCM.level=L;
  if(!DCM.on){DCM.on=true;DCM.out=c.createGain();DCM.out.gain.value=0;DCM.out.connect(c.destination);
    DCM.tone=c.createBiquadFilter();DCM.tone.type='lowpass';DCM.tone.frequency.value=800;DCM.tone.connect(DCM.out);
    DCM.next=c.currentTime+.1;DCM.beat=0;
    DCM.timer=setInterval(()=>{while(DCM.next<c.currentTime+.6){dcBeat(c,DCM.next);DCM.next+=1.25;DCM.beat++}
      if(typeof idx!=='undefined'&&idx===0)dcMusicStop()},100)}
  const t=c.currentTime;DCM.out.gain.setTargetAtTime(.5+L*.08,t,.8);DCM.tone.frequency.setTargetAtTime(800+L*300,t,1.2)}
function dcMusicStop(){if(!DCM.on)return;DCM.on=false;clearInterval(DCM.timer);const c=DCA.ctx,o=DCM.out,t=c.currentTime;
  o.gain.cancelScheduledValues(t);o.gain.setValueAtTime(o.gain.value,t);o.gain.linearRampToValueAtTime(0,t+1.5);setTimeout(()=>o.disconnect(),1800)}

/* ---------- the voices: data/voices.js, made by make-voices.js ----------
   A shot says its page's line when its clock reaches `at`; the mouth follows the line's loudness track.
   The lines are decoded once, the first time sound is allowed. A line stops when the page changes. */
const dcVoiceOf=page=>typeof DC_VOICES!=='undefined'&&page&&DC_VOICES[page]||null;
const DCV={bufs:{},cur:null,page:-1,timer:0};
function dcDecode(c){if(DCV.loading||typeof DC_VOICES==='undefined')return;DCV.loading=true;
  for(const [k,v] of Object.entries(DC_VOICES))fetch(v.src).then(r=>r.arrayBuffer()).then(b=>c.decodeAudioData(b)).then(a=>{DCV.bufs[k]=a;if(DCV.want===k&&typeof idx!=='undefined'&&idx===DCV.wantPage)dcSpeak(k)}).catch(()=>{})}
function dcSpeak(page){const c=dcCtx();if(!c)return;dcDecode(c);const b=DCV.bufs[page];if(!b){DCV.want=page;DCV.wantPage=typeof idx!=='undefined'?idx:0;return}DCV.want=null;   // not decoded yet: say it as soon as it is
  if(DCV.cur)try{DCV.cur.stop()}catch(_){}
  const s=c.createBufferSource(),g=c.createGain();g.gain.value=1.1;s.buffer=b;s.connect(g);g.connect(c.destination);s.start();
  DCV.cur=s;DCV.page=typeof idx!=='undefined'?idx:0;
  if(!DCV.timer)DCV.timer=setInterval(()=>{if(DCV.cur&&typeof idx!=='undefined'&&idx!==DCV.page){try{DCV.cur.stop()}catch(_){}DCV.cur=null}},100)}

/* the studio card over the beach: B25, cut from white card in a tall serif, fading in and settling */
function dcLogo(t){const u=clamp((t-.3)/1.2,0,1),y=290+(1-u)*10;
  return `<g opacity="${f2(u)}"><text x="402" y="${f(y+5)}" text-anchor="middle" font-size="190" font-family="Didot,'Bodoni 72',Georgia,serif" font-weight="700" letter-spacing="-6" fill="#000" opacity=".22">B25</text>`
    +`<text x="400" y="${f(y)}" text-anchor="middle" font-size="190" font-family="Didot,'Bodoni 72',Georgia,serif" font-weight="700" letter-spacing="-6" fill="#fbf8f0">B25</text></g>`}

/* ---------- the soundtrack, for a video ----------
   engine/cli/video.js calls SOUNDTRACK with the video's page timeline ([{name, start, len}], seconds) and gets back
   the whole mix as a 16-bit stereo WAV in base64: the same beds, score and voices the pages play live, rendered
   offline so they land exactly on the cuts. A bed runs across consecutive pages in the same place, as it does live. */
async function SOUNDTRACK(pages){
  const sr=44100,end=pages.reduce((a,p)=>Math.max(a,p.start+p.len),0),c=new OfflineAudioContext(2,Math.ceil(sr*end),sr);
  const n=sr*4,nb=c.createBuffer(1,n,sr),d=nb.getChannelData(0);let last=0;
  for(let i=0;i<n;i++){last=(last+.02*(Math.random()*2-1))/1.02;d[i]=last*3.5}DCA.noise=nb;
  /* beds: .8 s in, .5 s out, carried over a cut into the same place */
  const bedOf=p=>p.name==='cover'?null:DC_BEDS[p.name]?p.name:'room',runs=[];
  for(const p of pages){const k=bedOf(p),r=runs[runs.length-1];if(r&&r.k===k)r.end=p.start+p.len;else runs.push({k,start:p.start,end:p.start+p.len})}
  for(const r of runs){if(!r.k)continue;const g=c.createGain();g.gain.setValueAtTime(0,0);g.gain.setValueAtTime(0,r.start);
    g.gain.linearRampToValueAtTime(.22,r.start+.8);g.gain.setValueAtTime(.22,Math.max(r.start+.8,r.end-.5));g.gain.linearRampToValueAtTime(0,r.end);g.connect(c.destination);DC_BEDS[r.k](c,g)}
  /* the score: from the first page after the cover, a beat every 1.25 s, the build set by each page; it fades at the end */
  const live=pages.filter(p=>p.name!=='cover'),m0=live.length?live[0].start:0,levelAt=t=>{let L=0;for(const p of live)if(p.start<=t)L=DC_LEVEL[p.name]??L;return L};
  DCM.out=c.createGain();DCM.out.gain.value=0;DCM.out.connect(c.destination);
  DCM.tone=c.createBiquadFilter();DCM.tone.type='lowpass';DCM.tone.frequency.value=800;DCM.tone.connect(DCM.out);
  for(const p of live){const L=DC_LEVEL[p.name]??0;DCM.out.gain.setTargetAtTime(.5+L*.08,p.start,.8);DCM.tone.frequency.setTargetAtTime(800+L*300,p.start,1.2)}
  DCM.out.gain.setTargetAtTime(0,end-1.6,.4);
  DCM.beat=0;for(let t=m0+.1;t<end-1;t+=1.25){DCM.level=levelAt(t);dcBeat(c,t);DCM.beat++}
  /* the voices, at the same level as live */
  if(typeof DC_VOICES!=='undefined')for(const p of pages){const V=DC_VOICES[p.name];if(!V)continue;
    const s=c.createBufferSource(),g=c.createGain();g.gain.value=1.1;s.buffer=await c.decodeAudioData(await (await fetch(V.src)).arrayBuffer());
    s.connect(g);g.connect(c.destination);s.start(p.start+V.at)}
  const out=await c.startRendering(),L=out.getChannelData(0),R=out.getChannelData(1),N=L.length,buf=new ArrayBuffer(44+N*4),v=new DataView(buf);
  const w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+N*4,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);
  v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,N*4,true);
  for(let i=0,o=44;i<N;i++,o+=4){v.setInt16(o,clamp(L[i],-1,1)*32767,true);v.setInt16(o+2,clamp(R[i],-1,1)*32767,true)}
  let s='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
