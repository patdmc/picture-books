/* ---------- the cutout cast: Pat's 2020 hand-cut Dev, with the engine's faces ----------
   After github.com/patdmc/if-you-give-a-dev-a-metric, metric-1 and metric-2. Flat paper, few pieces: a tapered head,
   hair with a torn fringe, a sweater with a torn hem, one plain strip per arm, trousers cut as one inverted V.
   A hand is one mitten of skin paper tucked under the cuff; a foot is one shoe shape, always
   pointing outward. The control is a puppet's, the look is not: joints never show.

   A mood sets a face and a posture. The rest can be placed by hand, in stage coordinates:
     hand, hand2   [X,Y] the right and left hand     foot, foot2   [X,Y] the right and left sole
     lean, tilt    degrees, body and head                      pose          a posture without its face
     face          {px,py: gaze -1..1, lid: 0..1 shut, smile: -1..1, open: 0..1, wide: .5..1.5}
     wear          {skin,top,jeans,shoe,hair,cut}: any of them, over the Dev's own. cut is a CUT_CUTS name
     grab          true makes the parts draggable: data-drag is hand, hand2, foot, foot2, body, head, eyes or mouth
     turn          -1 or 1: turned side on, for walking and running. Hips and shoulders narrow, knees and shoes go that way
     gait          true: legs seen from the front, lifted by shortening and not by splaying the knees
     back          true shows the back of the head
     only:'near'   just the near arm, to lay over something held. Guard with CAST==='cutout'.
   A limb is straight until its end comes close, then it bends. up and up2 keep the hand where the paper cast has it. */
const CUT_CUTS=['long','bob','wavy','curls','pony','bun','short','none'];
/* one row per DEVS entry: */
const CUT_DEVS=[
  {skin:'#efba2a',top:'#7a1c1a',jeans:'#1780ab',hair:'#4f3c14',cut:'long',shoe:C.ink},
  {skin:'#8a5634',top:'#2e9a93',jeans:'#48505f',hair:'#231d1b',cut:'curls',shoe:C.ink},
  {skin:'#f2d3ad',top:'#7c52a5',jeans:'#5b6b3a',hair:'#a4472a',cut:'bob',shoe:C.ink},
  {skin:'#c98d55',top:'#ee8130',jeans:'#34487a',hair:'#2a2320',cut:'pony',shoe:C.ink},
  {skin:'#e8b98a',top:'#3f7d4a',jeans:'#8a6a45',hair:'#6b3f22',cut:'bun',shoe:C.ink},
  {skin:'#6b4329',top:'#e0a92e',jeans:'#2f5d8c',hair:'#1d1a19',cut:'short',shoe:C.ink},
  {skin:'#f0c9a0',top:'#cf5a72',jeans:'#4d4670',hair:'#b98a35',cut:'wavy',shoe:C.ink},
];
const CUT_POSES={
  happy:{lean:1,tilt:2,r:[34,-54],l:[-34,-54],feet:[17,-17]},
  flat:{lean:4,tilt:7,r:[25,-48],l:[-21,-47],feet:[12,-12]},
  worry:{lean:-4,tilt:-5,r:[24,-124],l:[-24,-124],feet:[12,-12]},
  wow:{lean:-5,tilt:-4,r:[47,-118],l:[-47,-114],feet:[21,-21]},
  sleep:{lean:6,tilt:16,r:[25,-47],l:[-17,-46],feet:[12,-12]},
};
const CUT_FACES={
  happy:{px:0,py:0,lid:0,smile:1,open:0,wide:1},
  flat:{px:0,py:0,lid:0,smile:0,open:0,wide:.85},
  worry:{px:0,py:0,lid:0,smile:-.85,open:0,wide:1},
  wow:{px:0,py:0,lid:0,smile:0,open:.5,wide:.6},
  sleep:{px:0,py:0,lid:1,smile:0,open:0,wide:.5},
};
/* a torn edge from a to b, not including b */
const cutTear=(a,b,n,amp,seed)=>Array.from({length:n},(_,i)=>{const t=i/n;return [a[0]+(b[0]-a[0])*t+h(seed,i,1)*amp*.4,a[1]+(b[1]-a[1])*t+(i?h(seed,i,2)*amp:0)]});
/* a line from a felt pen: a smooth centre line through pts that swells and thins, wavers a little, and lifts off at the end */
function cutPen(pts,w,seed=1){const n=28,at=t=>{const q=t*(pts.length-1),i=Math.min(pts.length-2,Math.floor(q)),u=q-i,P=k=>pts[clamp(k,0,pts.length-1)],a=P(i-1),b=P(i),c=P(i+1),d=P(i+2);
    return [0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u))};
  const up=[],dn=[];for(let i=0;i<=n;i++){const t=i/n,p=at(t),a=at(Math.max(0,t-.03)),b=at(Math.min(1,t+.03)),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,
    k=w/2*(t<.06?.45+t*7:t<.12?.87+(t-.06)*3:t>.7?1.05-Math.pow((t-.7)/.3,1.6)*.85:1.05+.1*Math.sin(t*8+seed)),o=w*.14*Math.sin(t*9+seed*2)+w*.07*Math.sin(t*21+seed);up.push([p[0]+nx*(k+o),p[1]+ny*(k+o)]);dn.unshift([p[0]-nx*(k-o),p[1]-ny*(k-o)])}
  const q=up.concat(dn),m=q.length,mid=(a,b)=>f2((a[0]+b[0])/2)+','+f2((a[1]+b[1])/2);let d='M'+mid(q[m-1],q[0]);q.forEach((p,i)=>d+=`Q${f2(p[0])},${f2(p[1])} ${mid(p,q[(i+1)%m])}`);
  return `<path d="${d}Z" fill="${C.ink}"/>`}
const f2=n=>(+n).toFixed(2);
/* a strip of paper from a toward b, bending at the middle when b is nearer than `straight`; the bend goes to the `side` */
function cutLimb(a,b,w0,w1,straight,max,side,fill,tip){const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,r=clamp(d,8,max),end=[a[0]+ux*r,a[1]+uy*r];
  if(r>=straight)return (tip?tip(a,end):'')+strip(a[0],a[1],end[0],end[1],(w0+w1)/2,fill);
  const L=(straight+(straight-r)*.35)/2,e=Math.sqrt(Math.max(0,L*L-r*r/4)),m=[(a[0]+end[0])/2,(a[1]+end[1])/2],
    score=p=>p[0]*side+p[1]*.4,j1=[m[0]-uy*e,m[1]+ux*e],j2=[m[0]+uy*e,m[1]-ux*e],j=score(j1)>=score(j2)?j1:j2,wm=(w0+w1)/2;
  return (tip?tip(j,end):'')+strip(a[0],a[1],j[0],j[1],wm,fill)+circ(j[0],j[1],wm/2,fill)+strip(j[0],j[1],end[0],end[1],wm,fill)}
/* a mitten on the end of a sleeve that runs from a to b; the thumb goes to the body's side, or up when the arm is level */
function cutHand(a,b,side,skin){const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=[(b[0]-a[0])/d,(b[1]-a[1])/d],k=-side*u[1]+.6*u[0]>=0?1:-1,n=[u[1]*k,-u[0]*k],
  at=([x,y])=>[b[0]+u[0]*y+n[0]*x,b[1]+u[1]*y+n[1]*x];
  return poly([[-4,-4],[-4.8,3],[-4.2,8],[-2,11.4],[1.8,11.2],[4.2,8.6],[4.6,4.6],[6.8,4.4],[7.6,2.6],[6.6,.8],[4.4,-1.2],[4,-4]].map(at),skin)}
/* a shoe under the hem at b, pointing away from the body; it tips with the shin from a, but only part of the way */
function cutFoot(a,b,side,shoe){const t=clamp(-Math.atan2(b[0]-a[0],b[1]-a[1])*.5,-.45,.45),c=Math.cos(t),s=Math.sin(t);
  return poly([[-7.5,-5],[6,-5],[11.5,-1.5],[13,2],[12.4,4.5],[-7.8,4.5]].map(([x,y])=>[b[0]+x*side*c-y*s,b[1]+x*side*s+y*c]),shoe)}
/* pieces that read as one sheet: one shadow, one outline */
const cutSheet=inner=>`<g class="solid${stc()} layer d1">${inner}</g>`;
/* the engine's face, with parts that move */
function cutFace(x,y,r,F,skin,G){const ey=y-r*.12;let e='';
  for(const s of[-1,1]){const ex=x+s*r*.4;
    if(F.lid>.85)e+=cutPen([[ex-r*.21,ey-r*.02],[ex-r*.02,ey+r*.06],[ex+r*.21,ey-r*.03]],r*.06,s+4);
    else{const ix=ex+F.px*r*.08,iy=ey+F.py*r*.08,ir=r*.2,b=F.bulge||1;   // bulge: whites b times as big, the pupil a pinpoint in them
      e+=circ(ex,ey,r*.27*b,C.white)+(F.iris   // iris: a coloured eye with a dark rim, a paler fleck below and a big pupil
        ?circ(ix,iy,ir,F.rim||'#1f3d66')+circ(ix,iy,ir*.84,F.iris)+poly([[ix-ir*.6,iy+ir*.2],[ix,iy+ir*.72],[ix+ir*.6,iy+ir*.2],[ix,iy+ir*.42]],F.fleck||'#8fc0e8')+circ(ix,iy,ir*.5,C.ink)
        :circ(ex+F.px*r*.11*b,ey+F.py*r*.11*b,r*.12/Math.sqrt(b),C.ink));
      if(F.lid>.08){const R=r*.3*b,c=-R+2*R*F.lid,a=Math.asin(clamp(c/R,-1,1)),cap=[];for(let i=0;i<=8;i++){const t=Math.PI-a+(Math.PI+2*a)*i/8;cap.push([ex+Math.cos(t)*R,ey+Math.sin(t)*R])}e+=poly(cap,skin)}}}
  /* freckles: a colour; a scatter of dots over the nose and both cheeks. Faces without it draw as before. */
  const k=r/17.5;let fx='';
  if(F.freckles)for(const[dx,dy,rr]of[[-11,3.6,.55],[-9,5.2,.5],[-7.4,3.2,.45],[-10,6.8,.4],[-2,2.4,.4],[1.6,3,.4],[7.6,3.4,.45],[9.6,5,.5],[11.2,3.4,.55],[8.4,6.8,.4]])fx+=circ(x+dx*k,y+dy*k,rr*.75*k,F.freckles);
  const w=r*.35*F.wide,my=y+r*(.45-F.smile*.1),c=F.smile*r*.35;
  let m;
  if(F.open>.06){const ry=r*.06+F.open*r*.28,rx=Math.max(w,r*.1),cx=x,cy=y+r*.5,ring=[];for(let i=0;i<=9;i++){const a=-1.9+i/9*6.6;ring.push([cx+Math.cos(a)*rx*(1+i*.006),cy+Math.sin(a)*ry])}
    m=`<ellipse cx="${f2(cx)}" cy="${f2(cy)}" rx="${f2(rx*.97)}" ry="${f2(ry*.97)}" fill="${C.ink}" opacity=".92"/>`+cutPen(ring,r*.055,6)}
  else m=cutPen([[x-w,my+c*.02],[x-w*.66,my+c*.28],[x-w*.3,my+c*.45],[x+w*.06,my+c*.5],[x+w*.42,my+c*.41],[x+w*.74,my+c*.22],[x+w*1.02,my-c*.06-r*.012]],r*.062,2);
  const pad=`<rect x="${f(x-r*.6)}" y="${f(y+r*.22)}" width="${f(r*1.2)}" height="${f(r*.55)}" fill="#000" opacity="0"/>`;
  return fx+G('eyes','Move the eyes',e)+G('mouth','Move the mouth',(G.on?pad:'')+m)}
function cutHair(cut,c,part){const P=pts=>poly(pts,c);if(cut==='none')return '';
  if(part==='back'){
    if(cut==='long')return P([[-19,-128],[-12,-140],[1,-145],[13,-141],[20,-129],[23,-97],[10,-94],[-13,-93],[-25,-96]]);
    if(cut==='bob')return P([[-21,-126],[-12,-142],[0,-145],[13,-142],[22,-126],[24,-106],[-24,-105]]);
    if(cut==='wavy')return P([[-20,-128],[-10,-143],[8,-144],[20,-130],[26,-114],[21,-104],[26,-92],[16,-85],[-16,-85],[-26,-92],[-21,-103],[-26,-114]]);
    if(cut==='curls')return cutSheet([[-18,-118,9],[-19,-131,10],[-9,-142,10],[6,-143,11],[18,-133,10],[20,-119,9]].map(([x,y,r])=>circ(x,y,r,c)).join(''));
    if(cut==='pony')return P([[10,-138],[28,-146],[38,-128],[33,-102],[26,-96],[28,-116],[18,-126]]);
    if(cut==='bun')return circ(2,-149,10,c);
    return ''}
  if(cut==='short')return P([[-19,-117],[-20,-132],[-17,-145],[-9,-141],[-4,-149],[3,-142],[12,-147],[14,-140],[20,-131],[19,-117],[15,-126],...cutTear([14,-126],[-15,-126],7,1.6,5),[-15,-126]]);
  const y=cut==='bob'?-123:-126;
  return P([[-18.5,-114],[-20,-129],[-12,-140],[1,-145],[13,-141],[20,-129],[18.5,-114],[16,y],...cutTear([14,y],[-15,y],8,1.8,cut.length*3),[-16,y]])}
const CUT_HEAD=[[-16,-128],[-9,-138],[9,-138],[16,-129],[17,-116],[12,-103],[5,-97],[-4,-97],[-12,-103],[-17,-115]];
/* the head alone, its middle at (x,y), about r across its half width: the Dev in bed, or a hair sample */
const cutHead=(x,y,r,K,F,look=0)=>`<g transform="translate(${f(x)},${f(y)}) scale(${f2(r/17.5)}) translate(0,118)">`+cutHair(K.cut,K.hair,'back')+poly(CUT_HEAD,K.skin)+(F?cutFace(look*2,-114,17.5,{...F,px:look},K.skin,(k,l,inner)=>inner):'')+cutHair(K.cut,K.hair,'front')+'</g>';
CASTS.cutout={
  face(x,y,r,col,m='happy',lk=0){const k=DEVS.findIndex(d=>d[0]===col);return k<0?ROLES.face(x,y,r,col,m,lk):cutHead(x,y,r,CUT_DEVS[k],CUT_FACES[m]||CUT_FACES.happy,lk)},
  dev(x,y,s,c,o={}){const k=DEVS.indexOf(c),lk=o.look||0,fd=lk<0?-1:1,{skin,top,jeans,hair,cut,shoe}={...(k>=0?CUT_DEVS[k]:{skin:c[0],top:c[1],jeans:'#48505f',hair:'#3a2a22',cut:'short',shoe:C.ink}),...(o.wear||{})};
    const mood=CUT_FACES[o.m]?o.m:'happy',pose=CUT_POSES[o.pose]||CUT_POSES[mood],raised=o.up||o.up2||o.hand||o.hand2;
    const rest=raised&&!o.pose&&(mood==='worry'||mood==='wow')?CUT_POSES.happy:pose;   // one arm busy: the other relaxes
    const F={...CUT_FACES[mood],px:lk,...(o.face||{})},lean=(o.lean!==undefined?o.lean:pose.lean*fd),tilt=(o.tilt!==undefined?o.tilt:pose.tilt*fd);
    const G=(key,label,inner)=>o.grab?`<g class="grab" data-drag="${key}" data-tap="${key}" tabindex="0" role="button" aria-label="${label}">${inner}</g>`:inner;G.on=o.grab;
    const own=p=>[(p[0]-x)/s,(p[1]-y)/s],A=lean*Math.PI/180,R=([px,py])=>[px*Math.cos(A)-(py+52)*Math.sin(A),-52+px*Math.sin(A)+(py+52)*Math.cos(A)];
    const tn=o.turn||0,nw=tn?.76:1,hx=tn?4:9.5;
    const hr=o.hand?own(o.hand):o.up?[40,-114]:rest.r,hl=o.hand2?own(o.hand2):o.up2?[-40,-114]:rest.l;
    const back=(a,t)=>{const d=Math.hypot(t[0]-a[0],t[1]-a[1])||1,m=Math.max(0,1-5/d);return [a[0]+(t[0]-a[0])*m,a[1]+(t[1]-a[1])*m]};   // the cuff stops short: the palm lands on the spot
    const arm=side=>{const a=R([side*(tn?6:15),-91]),to=side>0?hr:hl;return G(side>0?'hand':'hand2',side>0?'Move the right arm':'Move the left arm',cutSheet(cutLimb(a,back(a,to),12,11,30,46,tn?-tn:side,top,(p,q)=>cutHand(p,q,side,skin))))};
    const open=`<g transform="translate(${x},${y}) scale(${s})" ${o.cls?`class="${o.cls}"`:''}>`;
    if(o.only==='near')return open+arm(fd)+'</g>';
    // trousers: one sheet. With both feet planted they are a single inverted V, cut level at the ground.
    const fr=o.foot?own(o.foot):[pose.feet[0],0],fl=o.foot2?own(o.foot2):[pose.feet[1],0],planted=p=>!tn&&!o.gait&&p[1]>-2.5&&Math.abs(p[0])<32;
    const leg=(side,p)=>planted(p)?cutFoot([p[0],-40],[p[0],p[1]-4.5],side,shoe)+poly([[side*18,-58],[p[0]+side*8,-4.5],[p[0]-side*8,-4],[side*.5,-40],[-side,-58]],jeans)
      :strip(side*hx,-57,side*hx,-50,17,jeans)+circ(side*hx,-50,8.5,jeans)+cutLimb([side*hx,-50],[p[0],p[1]-4.5],17,16,o.gait&&!tn?0:tn?43:40,54,tn||side,jeans,(u,v)=>cutFoot(u,v,tn||side,shoe));
    const [nx,ny]=R([0,-98]),H=inner=>`<g transform="translate(${f(nx)},${f(ny+98)}) rotate(${f(tilt)} 0 -98)">${inner}</g>`;
    let g=H(cutHair(cut,hair,'back'));
    const toFar=fd>0?hl:hr,over=toFar[1]<-99&&Math.abs(toFar[0])<26;
    if(!over)g+=arm(-fd);
    g+=cutSheet(poly([[-18*nw,-60],[18*nw,-60],[18*nw,-50],[0,tn?-44:-38],[-18*nw,-50]],jeans)+[-fd,fd].map(e=>e<0?G('foot2','Move the left leg',leg(-1,fl)):G('foot','Move the right leg',leg(1,fr))).join(''));
    g+=G('body','Lean the body',poly([R([-11*nw,-100]),R([11*nw,-100]),R([20*nw,-96]),R([21*nw,-74]),R([22*nw,-51]),...cutTear(R([22*nw,-50]),R([-21*nw,-51]),11,1.5,k+3),R([-21*nw,-51]),R([-20*nw,-75]),R([-19*nw,-96])],top));
    g+=G('head','Tilt the head',H(poly(CUT_HEAD,skin)+(o.back?(cut==='none'?'':poly(CUT_HEAD.map(([x,y])=>[x*1.04,y]),hair)):cutFace(lk*(tn?4.5:2),-114,17.5,F,skin,G))+cutHair(cut,hair,'front')));
    if(over)g+=arm(-fd);
    return open+g+arm(fd)+'</g>'},
  /* the agent: the paper robot with the Dev's face and joints. Same options as dev: m, look, hand, hand2, foot, foot2, lean, tilt, face, turn, back, up, up2 */
  agent(x,y,s,col,o={}){const mood=CUT_FACES[o.m]?o.m:'happy',lk=o.look||0,fd=lk<0?-1:1,F={...CUT_FACES[mood],px:lk,...(o.face||{})},tn=o.turn||0,own=p=>[(p[0]-x)/s,(p[1]-y)/s];
    const q={happy:[0,0,36,-30],flat:[0,5,32,-27],worry:[-3,-4,27,-84],wow:[-3,-3,44,-78],sleep:[2,10,29,-25]}[o.hand||o.hand2||o.up||o.up2?'happy':mood];
    const lean=o.lean!==undefined?o.lean:q[0]*fd,tilt=o.tilt!==undefined?o.tilt:q[1]*fd,A=lean*Math.PI/180,R=([a,b])=>[a*Math.cos(A)-(b+18)*Math.sin(A),-18+a*Math.sin(A)+(b+18)*Math.cos(A)];
    const metal='#5d626b',hr=o.hand?own(o.hand):o.up?[40,-80]:[q[2],q[3]],hl=o.hand2?own(o.hand2):o.up2?[-40,-80]:[-q[2],q[3]];
    const arm=e=>cutSheet(cutLimb(R([e*(tn?5:20),-53]),e>0?hr:hl,8,8,24,36,tn?-tn:e,metal,(a,b)=>circ(b[0],b[1],5.5,metal)));
    const leg=e=>{const p=e>0?(o.foot?own(o.foot):[11,0]):(o.foot2?own(o.foot2):[-11,0]),d=tn||e,hx=tn?e*3:e*10;return cutLimb([hx,-20],[p[0],p[1]-5],9,9,15,32,d,metal,(a,b)=>poly([[b[0]-d*6,b[1]-3],[b[0]+d*6,b[1]-3],[b[0]+d*9,b[1]+5],[b[0]-d*6,b[1]+5]],metal))};
    const w=tn?17:23,[nx,ny]=R([0,-62]);
    return `<g transform="translate(${x},${y}) scale(${s})" ${o.cls?`class="${o.cls}"`:''}>`+arm(-fd)+cutSheet(leg(-fd)+leg(fd))+poly([[-w+1,-60],[w,-61],[w+2,-16],[-w-1,-17]].map(R),col)+(o.back?'':poly([[-11,-50],[11,-51],[11,-37],[-10,-36]].map(R),C.white))
      +`<g transform="translate(${f(nx)},${f(ny+62)}) rotate(${f(tilt)} 0 -62)">`+strip(0,-93,1,-107,3,metal)+circ(1,-110,5,C.red)+poly([[-21,-94],[20,-95],[22,-63],[-20,-62]],'#c6ccd4')+(o.back?'':cutFace(lk*(tn?4:2),-79,19,F,'#c6ccd4',(k,l,i)=>i))+'</g>'+arm(fd)+'</g>'},
};

/* ---- posing by hand, and designing a Dev ---- */
/* handwriting in black pen */
const cutWords=(x,y,s,size,rot=0,anchor='start')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${C.ink}" text-anchor="${anchor}" transform="rotate(${rot} ${x} ${y})" style="font-family:'Patrick Hand','Bradley Hand','Comic Neue',cursive;pointer-events:none">${s}</text>`;
/* dragging a puppet that stands at (px,py) at size s: which part, and where the pointer is */
const cutMood=S=>['happy','wow','worry','flat','sleep'][(S.m===undefined?S.n:S.m)%5];
function cutDrag(S,x,y,key,px,py,s){S.m=S.m||0;const o=S.o=S.o||{},F=S.F=S.F||{};
  if(key==='hand'||key==='hand2'||key==='foot'||key==='foot2')o[key]=[x,key[0]==='f'?Math.min(y,py):y];
  else if(key==='body')o.lean=clamp(Math.atan2(x-px,py-52*s-y)*57.3,-25,25);
  else if(key==='head')o.tilt=clamp(Math.atan2(x-px,py-98*s-y)*57.3-(o.lean||0),-30,30);
  else{const lx=(x-px)/s,ly=(y-py)/s;
    if(key==='eyes'){F.px=clamp((lx-Math.sign(lx)*7)/4,-1,1);F.py=clamp((ly+116)/4,-1,1);F.lid=clamp((ly+113)/6,0,1)}
    else if(key==='mouth'){F.smile=clamp((ly+107)/3,-1,1);F.open=clamp((ly+103)/6,0,1);F.wide=clamp(.6+Math.abs(lx)/10,.6,1.5)}}}
/* ---- the design page: one row of papers per part ---- */
const CUT_ROWS=[
  {key:'cut',name:'Hair',of:CUT_CUTS,say:['long','bob','wavy','curls','ponytail','bun','short','none']},
  {key:'hair',name:'Colour',of:['#4f3c14','#1d1a19','#6b3f22','#a4472a','#b98a35','#e3c878','#9ba1a6','#7c52a5'],say:['brown','black','chestnut','red','dark blond','blond','grey','purple']},
  {key:'skin',name:'Skin',of:['#efba2a','#f2d3ad','#e8b98a','#c98d55','#a86c3c','#8a5634','#6b4329','#4a2d1c'],say:['yellow','pale','peach','tan','light brown','brown','dark brown','deep brown']},
  {key:'top',name:'Sweater',of:['#7a1c1a','#ee8130','#e0a92e','#3f7d4a','#2e9a93','#3d6fb5','#7c52a5','#cf5a72'],say:['maroon','orange','mustard','green','teal','blue','purple','pink']},
  {key:'jeans',name:'Trousers',of:['#1780ab','#34487a','#48505f','#2b2a28','#8a6a45','#5b6b3a','#4d4670','#d9b38a'],say:['blue','navy','grey','black','brown','olive','plum','tan']},
  {key:'shoe',name:'Shoes',of:['#2b2a28','#8b5a3c','#d5433c','#f5c542','#4c9a52','#3d6fb5','#7c52a5','#f8f4ea'],say:['black','brown','red','yellow','green','blue','purple','white']},
];
/* the reader's Dev, kept in this browser; only choices on the page are believed */
let CUT_MINE=null;
function cutMine(){if(CUT_MINE)return CUT_MINE;CUT_MINE={...CUT_DEVS[0],shoe:'#2b2a28'};
  try{const d=JSON.parse(localStorage.getItem('my-dev')||'{}');CUT_ROWS.forEach(r=>{if(r.of.includes(d[r.key]))CUT_MINE[r.key]=d[r.key]})}catch(_){}
  return CUT_MINE}
function cutKeep(W){CUT_MINE=W;try{localStorage.setItem('my-dev',JSON.stringify(W))}catch(_){}}
/* a ring drawn round a choice */
const cutRing=(x,y,r)=>{const p=[];for(let i=0;i<=10;i++){const a=-1.8+i/10*6.7;p.push([x+Math.cos(a)*(r-1+i*.25),y+Math.sin(a)*(r+1-i*.15)])}return cutPen(p,2.6,3)};
/* the reader's Dev plays the Dev in this book: call once from the book's helpers.js */
function cutStar(){CUT_DEVS[0]=cutMine()}
/* the design page. A scene uses these as its draw, tap and drag. */
const CUT_DESIGN={
  tap(S,key){const [k,i]=key.split(':'),W=cutMine();
    if(k==='mix')CUT_ROWS.forEach(r=>W[r.key]=r.of[Math.floor(Math.random()*r.of.length)]);
    else if(i!==undefined)W[k]=CUT_ROWS.find(r=>r.key===k).of[+i];
    else{S.m=(S.m||0)+1;S.o={};S.F={};return}
    cutKeep(W)},
  drag(S,x,y,key){cutDrag(S,x,y,key,164,484,2.9)},
  draw(S){const W=cutMine();let g=as(STYLE,'cutout',()=>dev(164,484,2.9,DEVS[0],{m:cutMood({n:0,m:S.m}),grab:true,wear:W,...(S.o||{}),face:S.F}));
    CUT_ROWS.forEach((r,j)=>{const y=46+j*68;g+=cutWords(322,y+7,r.name,23);
      r.of.forEach((v,i)=>{const x=440+i*45,on=W[r.key]===v;
        g+=`<g class="hot" data-tap="${r.key}:${i}" tabindex="0" role="button" aria-pressed="${on}" aria-label="${r.name}: ${r.say[i]}"><rect x="${x-22}" y="${y-32}" width="45" height="64" fill="#000" opacity="0"/>`
          +(r.key==='cut'?cutHead(x,y,12,{...W,cut:v}):box(x-15,y-16,30,32,v))+(on?cutRing(x,y,r.key==='cut'?25:24):'')+'</g>'})});
    return g+`<g class="hot" data-tap="mix" tabindex="0" role="button" aria-label="Surprise me">`+box(505,446,160,40,'#e8b200')+cutWords(585,474,'Surprise me',25,-1,'middle')+'</g>'},
};
