/* ---------- friday-deploy: night rooftops, a helicopter, explosions ---------- */
const FD={sky:'#1b2233',city:'#2a3246',deep:'#20273a',lit:'#f5c542',roof:'#4f5668',wall:'#323848',chopper:'#39465c',tag:'#e8b200'};
const FD_SPY={top:'#22252b',jeans:'#22252b',shoe:'#111214'};
/* every cut shares the grid: horizon high, so there is sky for the helicopter */
const fdGrid=()=>stageGrid({horizon:170,front:440});
const fdAgain=()=>hot('Play the cut again',box(678,18,104,42,FD.tag)+cutWords(730,47,'again',27,-2,'middle'));
const fdSlate=s=>box(18,18,Math.max(110,s.length*14+34),44,'#eef0dd')+cutWords(34,48,s,26,-2);

/* the night: moon, stars, a skyline on the horizon and the lit city far below the roofs */
function fdNight(){let s=circ(590,70,30,'#f3ecd2');
  for(let i=0;i<40;i++)s+=`<circle cx="${f(400+h(i,1,1)*400)}" cy="${f(80+h(i,2,1)*78)}" r="${f(1.2+Math.abs(h(i,3,1)))}" fill="#f8f4ea" opacity=".7"/>`;
  for(let i=0;i<22;i++){const x=-10+i*38,w=30+Math.abs(h(i,4,2))*22,t=170-40-Math.abs(h(i,5,2))*70;s+=box(x,t,w,180-t,FD.city);
    for(let r=t+8;r<168;r+=12)for(let c=x+5;c<x+w-6;c+=9)if(h(i,r,c)>.45)s+=`<rect x="${c}" y="${r}" width="4" height="5" fill="${FD.lit}" opacity=".75"/>`}
  s+=box(-5,170,810,340,FD.deep);
  for(let i=0;i<90;i++)s+=`<rect x="${f(400+h(i,7,3)*400)}" y="${f(330+h(i,8,3)*160)}" width="3" height="4" fill="${FD.lit}" opacity=".5"/>`;
  return s}

/* a rooftop from x0 to x1, its top running back from the front edge, its wall falling out of the frame.
   It sorts behind its own far edge so everyone stands on it. */
function fdRoof(G,x0,x1,depth=5){return {end:0,z:()=>depth+1,draw(){const a=G.at(x0,0,0),b=G.at(x1,0,0),c=G.at(x1,0,depth),d=G.at(x0,0,depth);
  let s=poly([a,b,[b[0],520],[a[0],520]],FD.wall)+poly([a,b,c,d],FD.roof)+strip(a[0],a[1],b[0],b[1],7,'#5f6779');
  for(let i=0;i*1.1+.5<x1-x0;i++){const p=G.at(x0+.5+i*1.1,-.6,0);if(h(i,x0,9)>-.2)s+=`<rect x="${f(p[0])}" y="${f(p[1])}" width="14" height="22" fill="${FD.lit}" opacity=".8"/>`}
  return s}}}

/* something that moves through the grid on keyframes, like the camera: to(x,y,sec,z) wait(s) after(puppet) */
function fdRig(G,o,art,key){let clips=[],end=0,last={x:o.x,y:o.y||0,z:o.z||0};
  const add=(dur,to)=>{clips.push({t0:end,dur,from:last,to});end+=dur;last=to;return me};
  const me={to:(x,y,sec=2,z)=>add(sec,{x,y,z:z===undefined?last.z:z}),wait:(sec=1)=>add(sec,last),after:p=>p.end>end?me.wait(p.end-end):me,get end(){return end},
    at(t){for(const c of clips)if(t<c.t0+c.dur){const u=moveEase(clamp((t-c.t0)/c.dur,0,1));return {x:c.from.x+(c.to.x-c.from.x)*u,y:c.from.y+(c.to.y-c.from.y)*u,z:c.from.z+(c.to.z-c.from.z)*u}}return last},
    z:t=>key===undefined?me.at(t).z:key,
    draw(t){const p=me.at(t),[X,Y]=G.at(p.x,p.y,p.z);return `<g transform="translate(${f(X)},${f(Y)}) scale(${f2(G.k(p.z))})">${art(t,p)}</g>`}};
  return me}

/* the helicopter, nose to the right. ladder(t) is how far its rope ladder hangs, 0 to 1. light: a searchlight cone */
const FD_LADDER=110,FD_HS=1.4;
function fdChopperArt(t,o={}){const L=FD_LADDER*clamp(o.ladder?o.ladder(t):0,0,1),w=170*Math.abs(Math.cos(t*31)),sw=Math.sin(t*3)*6,blink=Math.floor(t*3)%2;
  let s=`<g transform="scale(${FD_HS})">`;
  if(o.light)s+=`<polygon points="40,-20 -60,330 150,330" fill="#fff4c0" opacity=".13"/>`;
  if(L>2){s+=strip(-12,8,-12+sw,8+L,3,C.kraft)+strip(6,8,6+sw,8+L,3,C.kraft);for(let r=22;r<L;r+=18)s+=strip(-12+sw*r/L,8+r,6+sw*r/L,8+r,3,C.kraft)}
  s+=poly([[-40,-42],[-150,-50],[-150,-38],[-40,-18]],FD.chopper)+poly([[-150,-50],[-172,-86],[-158,-86],[-138,-46]],FD.chopper)
   +circ(-160,-62,4+12*Math.abs(Math.sin(t*40)),'#8892a6')
   +box(-4,-74,8,18,C.ink)+circ(0,-30,54,FD.chopper,36)+circ(26,-38,24,'#9fd3e6',18)
   +strip(-34,10,-26,-4,4,C.ink)+strip(30,10,24,-4,4,C.ink)+strip(-48,10,56,10,5,C.ink)
   +strip(-w,-74,w,-74,5,C.ink)+(blink?circ(-170,-88,5,C.red):'');
  return s+'</g>'}
/* where a puppet hangs so its hands hold the bottom of the ladder (s 1.2, a Dev) */
const fdHang=(x,y)=>[x-.45,y-(8+FD_LADDER)*FD_HS/50-4.1];

/* an explosion at (x,y,z) starting at t0: a flash, cut-paper flames, debris, then smoke. Sorts by key, default its z */
function fdBoom(G,x,y,z,t0,size=1,key){return {end:t0+2.6,z:()=>key===undefined?z:key,draw(t){const d=t-t0;if(d<0||d>2.6)return '';
  const [X,Y0]=G.at(x,y,z),k=G.k(z)*size,r=(50+Math.min(1,d/.45)*130)*k,Y=Y0-r*.55,fr=Math.floor(d*12);let s='';
  if(d<.17)s+=`<rect x="-10" y="-10" width="820" height="520" fill="#fff6d8" opacity="${f2(.8-d*4)}"/>`;
  const star=(R,col,seed)=>{const p=[];for(let i=0;i<28;i++){const a=i/28*6.2832,q=i%2?R*(.55+h(i,fr,seed)*.12):R*(1+h(i,fr,seed+1)*.18);p.push([X+Math.cos(a)*q,Y+Math.sin(a)*q*.85])}return poly(p,col)};
  if(d<1.2){const o=d>.8?1-(d-.8)/.4:1;s+=`<g opacity="${f2(o)}">${star(r,C.red,1)+star(r*.74,C.orange,3)+star(r*.46,C.yellow,5)}</g>`}
  if(d<1.6)for(let i=0;i<9;i++){const a=i*.7+h(i,1,size)*.4-1.6,v=(220+h(i,2,size)*80)*k,px=X+Math.cos(a)*v*d,py=Y+Math.sin(a)*v*d+180*d*d*k;
    s+=`<g transform="translate(${f(px)},${f(py)}) rotate(${f(d*400+i*40)})">${box(-7*k,-5*k,14*k,10*k,i%2?FD.wall:C.ink)}</g>`}
  if(d>.35)for(let i=0;i<7;i++){const o=Math.max(0,.65*(1-(d-.35)/2.25));
    s+=`<g opacity="${f2(o)}">${circ(X+h(i,3,size)*r*.8,Y-(d*70+i*16)*k,(34+d*36)*k*(1+Math.abs(h(i,4,size))*.5),i%2?'#5a5f66':'#4a4f57')}</g>`}
  return s}}}

/* a yell in big cut letters, spelled out as it goes, over everything */
function fdYell(text,t0,dur,x=400,y=110,size=50,rot=-5){return {end:t0+dur,z:()=>-6,draw(t){const d=t-t0;if(d<0||d>dur)return '';
  const n=Math.max(1,Math.ceil(text.length*Math.min(1,d/(dur*.7)))),s=text.slice(0,n),sh=Math.sin(d*40)*2;
  return `<g transform="translate(${f(x+sh)},${f(y)}) rotate(${rot})"><text x="0" y="0" text-anchor="middle" font-size="${size}" style="font-family:Fredoka,'Arial Rounded MT Bold',sans-serif;font-weight:700;paint-order:stroke" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round" fill="${C.yellow}">${s}</text></g>`}}}

/* a few quick camera jolts around x, for an explosion */
function fdShake(cam,x,n=5,amp=.3){for(let i=0;i<n;i++)cam.pan(x+(i%2?-1:1)*amp*(1-i/n),.08);return cam.pan(x,.08)}
