/* ---------- diorama: cut paper as a physical stack ----------
   A diorama is data: sheets at a depth z (0 = back wall, larger = nearer the viewer), each a path in world units with
   a paper colour, plus one light placed in the scene and a camera. Everything that makes paper read as real is derived
   from those, not painted per scene:
     - value by depth: sheets are mixed toward the haze colour the further back they stand
     - rim light: a point light in the scene lights every cut edge that faces it (per pixel, via SVG lighting on the
       sheet's own edge), so the glow wraps round the fringe of each shape the way real light catches a paper edge
     - thickness and contact: each sheet casts a shadow on the one behind whose offset and softness grow with the gap
     - tooth: matte paper grain on every sheet, in the sheet's own coordinates
     - camera: sheets slide by depth (parallax) as the camera moves; the light stays put
   dio(spec) returns an SVG string sized 800x500. */
const dioMix=(a,b,t)=>{const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
let DIO_N=0;
function dio(spec){const {sheets,light,haze='#9fb3a6',hazeAmt=.6,cam=0,camRange=60,zMax=10,ambient='#000'}=spec,id='dio'+(++DIO_N);
  const L=light||{x:400,y:200,color:'#ffe6a8',glow:0};
  let defs='',body='';
  sheets.forEach((s,i)=>{const z=s.z,k=z/zMax,dx=cam*camRange*k,fid=`${id}s${i}`;
    const gap=Math.max(1,(s.gap??1.2)),col=dioMix(s.color,haze,hazeAmt*Math.pow(1-k,1.5)*(s.hazeK??1));   // air: strong at the back, gone by the front
    const lx=L.x-dx,ly=L.y;                                           // the light, in this sheet's own coordinates
    const rim=s.rim??1,sh=.35+.25*k;
    defs+=`<filter id="${fid}" x="-10%" y="-10%" width="120%" height="130%" color-interpolation-filters="sRGB">`
      // rim light: the edge, as a soft bump, lit by the point light in the scene
      +`<feGaussianBlur in="SourceAlpha" stdDeviation="1.4" result="b"/>`
      +`<feSpecularLighting in="b" surfaceScale="5" specularConstant="${f(1.5*rim)}" specularExponent="16" lighting-color="${L.color}" result="s"><fePointLight x="${f(lx)}" y="${f(ly)}" z="${f(L.z??40)}"/></feSpecularLighting>`
      +`<feComposite in="s" in2="SourceAlpha" operator="in" result="rim"/>`
      +`<feMerge><feMergeNode in="rim"/></feMerge></filter><filter id="${fid}b" x="-10%" y="-10%" width="120%" height="130%" color-interpolation-filters="sRGB">`
      +`<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${7+i}" result="n"/>`
      +`<feDiffuseLighting in="n" surfaceScale=".25" diffuseConstant="1.03" lighting-color="#fff" result="t"><feDistantLight azimuth="235" elevation="62"/></feDiffuseLighting>`
      +`<feComposite in="SourceGraphic" in2="t" operator="arithmetic" k1="1.02" result="paper"/>`
      // the shadow this sheet throws on the one behind: further gap, softer and longer
      +`<feGaussianBlur in="SourceAlpha" stdDeviation="${f(1.2+gap*1.6)}"/><feOffset dx="${f(gap*.8)}" dy="${f(1+gap*1.8)}"/>`
      +`<feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${f(sh)} 0" result="shadow"/>`
      +`<feMerge><feMergeNode in="shadow"/><feMergeNode in="paper"/></feMerge></filter>`
      // the light falls off with distance: the rim is masked by a soft disc round the light
      +`<radialGradient id="${fid}m" gradientUnits="userSpaceOnUse" cx="${f(lx)}" cy="${f(ly)}" r="${f(L.reach??360)}"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`
      +`<mask id="${fid}k" maskUnits="userSpaceOnUse" x="-400" y="-300" width="1600" height="1100"><rect x="-400" y="-300" width="1600" height="1100" fill="url(#${fid}m)"/></mask>`;
    const rule=s.rule?` fill-rule="${s.rule}"`:'';
    body+=`<g transform="translate(${f(dx)},0)"><path d="${s.d}" fill="${col}"${rule} filter="url(#${fid}b)"/><g mask="url(#${fid}k)"><path d="${s.d}" fill="${col}"${rule} filter="url(#${fid})"/></g>${s.extra||''}</g>`});
  const glow=L.glow?`<radialGradient id="${id}g" cx="${f(L.x/800)}" cy="${f(L.y/500)}" r="${f(L.glow)}" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="${L.color}" stop-opacity=".55"/><stop offset="1" stop-color="${L.color}" stop-opacity="0"/></radialGradient>`:'';
  const box=`<radialGradient id="${id}v" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="${ambient}" stop-opacity="0"/><stop offset="1" stop-color="${ambient}" stop-opacity=".45"/></radialGradient>`;
  return `<defs>${defs}${glow}${box}</defs>`+(spec.back||'')+(L.glow?`<rect width="800" height="500" fill="url(#${id}g)"/>`:'')+body
    +`<rect width="800" height="500" fill="url(#${id}v)" pointer-events="none"/>`}

/* ---------- shapes for dioramas ---------- */
/* Catmull-Rom through points, as one smooth closed (or open) bezier path */
function smoothD(p,closed=true){const n=p.length,g=i=>p[closed?(i+n)%n:clamp(i,0,n-1)];let d=`M${f(p[0][0])},${f(p[0][1])}`;
  for(let i=0;i<(closed?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),e=g(i+2);
    d+=`C${f(b[0]+(c[0]-a[0])/6)},${f(b[1]+(c[1]-a[1])/6)} ${f(c[0]-(e[0]-b[0])/6)},${f(c[1]-(e[1]-b[1])/6)} ${f(c[0])},${f(c[1])}`}
  return d+(closed?'Z':'')}

/* a fir: tiers of boughs, each drooping out to a notched tip; the fringe is finely jagged, the way a cut fir looks */
function firD(x,base,hh,seed=1,tiers=0){const T=tiers||Math.max(5,Math.round(hh/26)),W=hh*.27,L=[],R=[];
  for(let side of [-1,1]){const pts=side<0?L:R;
    for(let y=base-hh;y<=base-hh*.04;y+=2.2){const u=(y-(base-hh))/(hh*.96),tier=u*T,fr=tier-Math.floor(tier),
        w=W*u*(.5+.5*Math.pow(fr,1.6))*(1+.12*h(Math.floor(tier),seed+side,1))+Math.abs(h(Math.round(y*3),seed+side,2))*hh*.012;
      pts.push([x+side*w,y+(fr>.86?hh*.012:0)])}}
  const trunk=[[x+hh*.022,base-hh*.04],[x+hh*.022,base+4],[x-hh*.022,base+4],[x-hh*.022,base-hh*.04]];
  return 'M'+[[x,base-hh-2]].concat(R,trunk,L.reverse()).map(([a,b])=>f(a)+','+f(b)).join('L')+'Z'}
/* a band of hill under a row of trees, wider than the frame by the camera's travel */
function hillD(y,amp,seed,x0=-200,x1=1000){const p=[];for(let x=x0;x<=x1;x+=8)p.push([x,y-amp*(.6*Math.sin(x/190+seed)+.4*Math.sin(x/77+seed*2.3))]);
  return 'M'+p.map(([a,b])=>f(a)+','+f(b)).join('L')+`L${x1},700L${x0},700Z`}
/* a row of firs on a hill: one sheet */
function firRow(y,hMin,hMax,spacing,seed,x0=-220,x1=1020,hill=6){let d=hillD(y,hill,seed,x0,x1);
  for(let x=x0,i=0;x<x1;x+=spacing*(.7+.6*Math.abs(h(i,seed,1))),i++){const hh=hMin+Math.abs(h(i,seed,2))*(hMax-hMin);d+=firD(x,y+Math.abs(h(i,seed,3))*8,hh,seed*31+i)}
  return d}

/* something that gives off light (a screen, a phone, a bulb): its shape, crisp, over a soft halo of its own colour */
let DIO_G=0;
function dioGlow(d,col,blur=10,halo=.75){const id='dg'+(++DIO_G);
  return `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${blur}"/></filter>`
    +`<path d="${d}" fill="${col}" opacity="${halo}" filter="url(#${id})"/><path d="${d}" fill="${col}"/>`}
/* shapes built from parts: all wound the same way, so overlapping parts join into one cut silhouette */
const dCirc=(cx,cy,r)=>`M${f(cx+r)},${f(cy)}A${f(r)},${f(r)} 0 0 0 ${f(cx-r)},${f(cy)}A${f(r)},${f(r)} 0 0 0 ${f(cx+r)},${f(cy)}Z`;
function dCap(x1,y1,x2,y2,r){const l=Math.hypot(x2-x1,y2-y1)||1,nx=-(y2-y1)/l*r,ny=(x2-x1)/l*r;
  return `M${f(x1+nx)},${f(y1+ny)}L${f(x2+nx)},${f(y2+ny)}A${f(r)},${f(r)} 0 0 0 ${f(x2-nx)},${f(y2-ny)}L${f(x1-nx)},${f(y1-ny)}A${f(r)},${f(r)} 0 0 0 ${f(x1+nx)},${f(y1+ny)}Z`}
const dRect=(x,y,w,hh)=>`M${f(x)},${f(y)}L${f(x)},${f(y+hh)}L${f(x+w)},${f(y+hh)}L${f(x+w)},${f(y)}Z`;
/* a person as one cut-paper silhouette, read by posture. Feet (or seat) at (x,y), scale s, facing right; flip faces left.
   poses: stand, armsup, sit (at a desk, hands forward), sitbed (sitting up in bed, holding something up), sleep (head on a pillow) */
function figureD(pose,x,y,s=1,flip=false){const k=flip?-1:1,P=(a,b)=>[x+a*s*k,y+b*s],C=(a,b,r)=>{const [px,py]=P(a,b);return dCirc(px,py,r*s)},
    K=(a,b,c,d,r)=>{const [p1,q1]=P(a,b),[p2,q2]=P(c,d);return dCap(p1,q1,p2,q2,r*s)};
  if(pose==='sleep')return C(0,0,13)+K(-6,-10,8,-12,6);
  if(pose==='sitbed')return C(4,-92,13)+K(0,-76,-2,-30,14)+K(4,-70,20,-74,5)+K(20,-74,26,-90,4.5)+K(-4,-70,10,-58,5)+K(10,-58,22,-80,4.5);
  if(pose==='sit')return C(14,-128,13)+K(4,-110,-2,-64,14)+K(0,-60,38,-62,9)+K(38,-62,40,-8,7)+K(40,-4,54,-4,4)+K(-6,-60,30,-58,8)+K(30,-58,34,-8,6.5)
    +K(8,-104,28,-84,5)+K(28,-84,56,-84,4.5);
  const arms=pose==='armsup'?K(4,-112,12,-150,5)+K(-4,-112,-14,-148,5):K(4,-112,14,-74,5)+K(-4,-112,-8,-76,5);
  return C(6,-138,13)+K(2,-118,0,-72,14)+arms+K(2,-70,6,-4,7.5)+K(-6,-70,-8,-4,7.5)+K(6,-3,20,-3,4)+K(-8,-3,6,-3,4)}

/* ---------- rendered pages ----------
   A page rendered in Blender (picture-book render) shows its frames instead of its drawing. Frames: t in 0..1 picks
   the nearest frame (render enough of them that a step is small). Video: plays on its own, looping.
   Returns '' when the page has no render yet, so a scene can fall back to drawing: rendered('page',t)||drawing(t). */
function rendered(page,t=0){const r=typeof RENDERS!=='undefined'&&RENDERS[page];if(!r)return '';
  const src=file=>(RENDER_DATA&&RENDER_DATA[page+'/'+file])||RENDER_BASE+page+'/'+file;
  if(r.kind==='video')return `<foreignObject x="0" y="0" width="800" height="500"><video xmlns="http://www.w3.org/1999/xhtml" src="${src(r.video)}" poster="${src(r.poster)}" autoplay="" loop="" muted="" playsinline="" style="width:100%;height:100%;display:block;object-fit:cover"></video></foreignObject>`;
  const i=Math.round(clamp(t,0,1)*(r.n-1));   // the nearest frame: blending two neighbours shows a double image of everything that moved
  return `<image href="${src(`f${String(i).padStart(3,'0')}.${r.ext}`)}" width="800" height="500" preserveAspectRatio="xMidYMid slice"/>`}

/* ---------- rendered layers, on their own clocks ----------
   A page baked with `picture-book render <slug> <page> --layers` has a picture of each sheet (lit at a few hours, or
   once). renderedLayers puts them together live: each layer moves on a clock of its own, so the clouds can drift and
   the sea keep its cadence while the day stands still, or the day can turn slowly under them.
     spec.clocks: { day: {rate, at}, wind: {rate}, ... }   rate: turns a second (0 holds still); at: where it starts, 0..1
     spec.moves:  { sheetId: { clock, speed, pivot, move: c => ({dx, dy, rot, opacity}) } }   c: the clock, 0..1
   clocks passed in override the spec's, per clock: renderedLayers('coast', COAST_LAYERS, {day:{at:.22}}) holds sunset.
   The day clock also chooses the light: each lit layer cross-fades between its pictures at the two nearest hours.
   Returns '' when the page has no layer bake, so a scene can fall back: renderedLayers(...)||rendered(...)||drawing. */
let LAYER_N=0;
function renderedLayers(page,spec,clocks={}){const r=typeof RENDERS!=='undefined'&&RENDERS[page+'-layers'];if(!r)return '';
  const dir=page+'-layers',src=file=>(RENDER_DATA&&RENDER_DATA[dir+'/'+file])||RENDER_BASE+dir+'/'+file,id='rl'+(++LAYER_N),H=r.hours;
  const C={};for(const k of new Set([...Object.keys(spec.clocks||{}),...Object.keys(clocks)]))C[k]={rate:0,at:0,...(spec.clocks||{})[k],...clocks[k]};
  const day=C.day||{rate:0,at:0};
  // the hour pictures' weights at time t (the two hours either side, around the clock), as opacities stacked in order
  const ops=t=>{t=((t%1)+1)%1;const n=H.length,w=H.map(()=>0);let i=H.findIndex(hh=>hh>t);
    if(i<=0){const a=H[n-1],b=H[0]+1,u=((t<H[0]?t+1:t)-a)/(b-a);w[n-1]=1-u;w[0]=u}else{const u=(t-H[i-1])/(H[i]-H[i-1]);w[i-1]=1-u;w[i]=u}
    let sum=0;return w.map(x=>{sum+=x;return x&&sum?x/sum:0})};
  const keys=(name,n,fn)=>`@keyframes ${name}{${Array.from({length:n+1},(_,i)=>`${f(i/n*100)}%{${fn(i/n)}}`).join('')}}`;
  const anim=(name,ck,speed)=>{const rate=(ck.rate||0)*speed;return `animation:${name} ${f(1/rate)}s linear infinite;animation-delay:${f(-(((ck.at||0)*speed)%1)/rate)}s`};
  const pose=m=>`transform:translate(${f(m.dx||0)}px,${f(m.dy||0)}px) rotate(${f(m.rot||0)}deg);opacity:${f(m.opacity??1)}`;
  let css='',out='';
  r.layers.forEach((L,li)=>{const mv=(spec.moves||{})[L.id]||{},ck=C[mv.clock||'day']||{rate:0,at:0},speed=mv.speed||1,[px,py]=mv.pivot||[0,0],[x0,y0,x1,y1]=L.region;
    let style=`transform-box:view-box;transform-origin:${px}px ${py}px;`;
    if(mv.move){if(ck.rate){css+=keys(`${id}m${li}`,mv.steps||48,c=>pose(mv.move(c)));style+=anim(`${id}m${li}`,ck,speed)}else style+=pose(mv.move(((ck.at||0)*speed)%1))}
    const img=(file,st)=>`<image href="${src(file)}" x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" preserveAspectRatio="none"${st?` style="${st}"`:''}/>`;
    let inner;
    if(L.files.length===1)inner=img(L.files[0]);
    else if(day.rate)inner=L.files.map((file,k)=>{css+=keys(`${id}h${li}_${k}`,H.length*8,t=>`opacity:${f(ops(t)[k])}`);return img(file,anim(`${id}h${li}_${k}`,day,1))}).join('');
    else{const o=ops(day.at||0);inner=L.files.map((file,k)=>o[k]>.002?img(file,`opacity:${f(o[k])}`):'').join('')}
    out+=`<g style="${style}">${inner}</g>`});
  return `<style>${css}</style>`+out}
