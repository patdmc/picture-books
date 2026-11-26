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

/* ---------- a paper world: a park as live 3D cut paper ----------
   paperWorld(o) is a page's `world` (see book.js): a park built from its elevation, live in WebGL, under the day sky.
     o.terrain  {w, h, heights (metres, row by row, north at the top), size: [km east-west, km north-south]}
     o.levels   contour heights in metres, low to high: each is one paper slab, cut from the land above it
     o.palette  [[metres, colour], ...] for the slabs' tops; o.exaggerate the vertical scale (default 2.5)
     o.forest   {from, to (metres), count}: paper conifers scattered between those heights
     o.landmarks [{name, x, z (km from the centre, east and south), r (camera distance, km)}]: buttons that fly there
     o.geysers  [{name, x, z, every, lasts, height (km, model scale)}]: an erupting column on its own clock (seconds)
     o.water    [{x, z, level (metres), colour}]: a lake, flooded out from that point over everything at or below its level
     o.day      {at, rate}: the hour, as the day sky's t (0 noon, .25 sunset, .5 midnight), and turns a second
   three.js and d3-contour load from jsDelivr at fixed versions. Drag to turn, wheel to zoom, shift-drag to pan. */
const WORLD_LIBS={three:'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',contour:'https://cdn.jsdelivr.net/npm/d3-contour@4.0.2/+esm'};
function paperWorld(o){let st=null;
  return {mount(host){st={host,alive:true,stop:[]};worldStart(st,o).catch(e=>{console.warn('paper world:',e);if(st)host.innerHTML='<p style="padding:2em">The 3D world could not start here.</p>'})},
    unmount(){if(!st)return;st.alive=false;st.stop.forEach(f=>{try{f()}catch(_){}});st=null}}}
async function worldStart(st,o){
  const [THREE,{contours}]=await Promise.all([import(WORLD_LIBS.three),import(WORLD_LIBS.contour)]);if(!st.alive)return;
  const host=st.host,T=o.terrain,EX=(o.exaggerate??2.5)/1000,L=o.levels,base=L[0]*EX,sx=T.size[0]/T.w,sz=T.size[1]/T.h;
  const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);st.stop.push(()=>{renderer.dispose();renderer.domElement.remove()});
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,1,.05,3000);
  const size=()=>{const w=host.clientWidth,h=host.clientHeight||w*.625;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};
  size();const ro=new ResizeObserver(size);ro.observe(host);st.stop.push(()=>ro.disconnect());
  // paper: a faint mottle, shared by every sheet
  const cv=document.createElement('canvas');cv.width=cv.height=256;const cx=cv.getContext('2d'),id=cx.createImageData(256,256);
  for(let i=0;i<256*256;i++){const v=235+Math.round(12*Math.sin(i*.013)*Math.cos(i*.0071)+8*(h(i,3,1)));id.data.set([v,v,v,255],i*4)}cx.putImageData(id,0,0);
  const tooth=new THREE.CanvasTexture(cv);tooth.wrapS=tooth.wrapT=THREE.RepeatWrapping;tooth.repeat.set(6,6);tooth.colorSpace=THREE.SRGBColorSpace;
  const pal=t=>{const P=o.palette;for(let i=1;i<P.length;i++)if(t<=P[i][0])return mix(P[i-1][1],P[i][1],clamp((t-P[i-1][0])/(P[i][0]-P[i-1][0]),0,1));return P[P.length-1][1]};
  const core=new THREE.MeshStandardMaterial({color:'#efe7d6',roughness:1});
  // the land: one slab per contour level, its outline smoothed once, extruded up to the next level
  const toXY=([x,y])=>new THREE.Vector2(x*sx-T.size[0]/2,-(y*sz-T.size[1]/2));
  const smooth=r=>{const q=[];for(let i=0;i<r.length-1;i++){const a=r[i],b=r[i+1];q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}return q};
  const land=new THREE.Group();scene.add(land);
  contours().size([T.w,T.h]).thresholds(L)(Array.from(T.heights)).forEach((c,li)=>{
    if(!c.coordinates.length)return;const top=(L[li+1]??L[li]+(L[1]-L[0]))*EX-base,bot=L[li]*EX-base;
    const shapes=c.coordinates.map(poly=>{const s=new THREE.Shape(smooth(poly[0]).map(toXY));poly.slice(1).forEach(hl=>s.holes.push(new THREE.Path(smooth(hl).map(toXY))));return s});
    const g=new THREE.ExtrudeGeometry(shapes,{depth:Math.max(.001,top-bot),bevelEnabled:false,curveSegments:1});g.rotateX(-Math.PI/2);g.translate(0,bot,0);
    const m=new THREE.Mesh(g,[new THREE.MeshStandardMaterial({color:pal((L[li]+(L[li+1]??L[li]))/2),map:tooth,roughness:1}),core]);
    m.castShadow=m.receiveShadow=true;land.add(m)});
  const board=new THREE.Mesh(new THREE.BoxGeometry(T.size[0]*1.04,.4,T.size[1]*1.04),new THREE.MeshStandardMaterial({color:'#5b4a3a',roughness:1}));board.position.y=-.2;board.receiveShadow=true;scene.add(board);
  const hAt=(x,z)=>{const gx=clamp(Math.round((x+T.size[0]/2)/sx),0,T.w-1),gy=clamp(Math.round((z+T.size[1]/2)/sz),0,T.h-1);return T.heights[gy*T.w+gx]};
  const topAt=m=>{let li=0;while(li+1<L.length&&L[li+1]<=m)li++;return m<L[0]?0:(L[li+1]??L[li]+(L[1]-L[0]))*EX-base};
  // water: flood out from a point over the ground at or below the lake's level, and cut that as one blue sheet on the land
  (o.water||[]).forEach(W=>{const m=new Float32Array(T.w*T.h),gx=clamp(Math.round((W.x+T.size[0]/2)/sx),0,T.w-1),gy=clamp(Math.round((W.z+T.size[1]/2)/sz),0,T.h-1),st=[gy*T.w+gx];
    while(st.length){const i=st.pop();if(m[i]||T.heights[i]>W.level+4)continue;m[i]=1;const x=i%T.w;if(x>0)st.push(i-1);if(x<T.w-1)st.push(i+1);if(i>=T.w)st.push(i-T.w);if(i<T.w*(T.h-1))st.push(i+T.w)}
    contours().size([T.w,T.h]).thresholds([.5])(Array.from(m)).forEach(c=>{if(!c.coordinates.length)return;
      const shapes=c.coordinates.map(poly=>{const s=new THREE.Shape(smooth(poly[0]).map(toXY));poly.slice(1).forEach(hl=>s.holes.push(new THREE.Path(smooth(hl).map(toXY))));return s});
      const g=new THREE.ExtrudeGeometry(shapes,{depth:.05,bevelEnabled:false,curveSegments:1});g.rotateX(-Math.PI/2);g.translate(0,topAt(W.level),0);
      const lake=new THREE.Mesh(g,[new THREE.MeshStandardMaterial({color:W.colour||'#4f8dbd',map:tooth,roughness:.55}),core]);lake.receiveShadow=true;scene.add(lake)})});
  // forest: paper conifers between two heights
  if(o.forest){const F=o.forest,tree=new THREE.ConeGeometry(.16,.62,6);tree.translate(0,.31,0);
    const trees=new THREE.InstancedMesh(tree,new THREE.MeshStandardMaterial({color:'#3f6446',roughness:1,flatShading:true}),F.count||2500),mt=new THREE.Matrix4();let n=0;
    for(let i=0;i<F.count*6&&n<F.count;i++){const x=(Math.abs(h(i,7,1))-.5)*T.size[0],z=(Math.abs(h(i,7,2))-.5)*T.size[1],m=hAt(x,z);
      if(m<F.from||m>F.to||(o.water||[]).some(W=>m<=W.level+4)||Math.abs(h(Math.round(x*3),Math.round(z*3),5))<.25)continue;const k=.7+Math.abs(h(i,7,3))*.7;
      mt.compose(new THREE.Vector3(x,topAt(m),z),new THREE.Quaternion(),new THREE.Vector3(k,k,k));trees.setMatrixAt(n++,mt)}
    trees.count=n;trees.castShadow=true;scene.add(trees)}
  // the sky: a dome coloured like the day sky's scroll (the horizon's colour now, the hour to come above), stars at night
  const sky={h:new THREE.Color(),m:new THREE.Color(),z:new THREE.Color()};
  const dome=new THREE.Mesh(new THREE.SphereGeometry(900,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,
    uniforms:{ch:{value:sky.h},cm:{value:sky.m},cz:{value:sky.z}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 ch,cm,cz;varying vec3 p;void main(){float e=clamp(normalize(p).y,0.,1.);vec3 c=e<.25?mix(ch,cm,e/.25):mix(cm,cz,(e-.25)/.75);gl_FragColor=vec4(c,1.);}'}));
  scene.add(dome);
  const sg=new THREE.BufferGeometry(),sp=[];for(let i=0;i<900;i++){const a=Math.abs(h(i,9,1))*6.283,e=.08+Math.abs(h(i,9,2))*.9,r=880;sp.push(Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r)}
  sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));const stars=new THREE.Points(sg,new THREE.PointsMaterial({color:'#fff6dc',size:1.6,sizeAttenuation:false,transparent:true}));scene.add(stars);
  const sunDisc=new THREE.Mesh(new THREE.CircleGeometry(30,24),new THREE.MeshBasicMaterial({color:'#ffd866'})),moonDisc=new THREE.Mesh(new THREE.CircleGeometry(24,24),new THREE.MeshBasicMaterial({color:'#f2eedc',transparent:true}));
  scene.add(sunDisc,moonDisc);
  const sun=new THREE.DirectionalLight('#fff4e4',2.4),moon=new THREE.DirectionalLight('#9db4ff',0),fill=new THREE.HemisphereLight('#bcd4e6','#5b4a3a',.6);
  sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);const S2=Math.max(...T.size)*.62;Object.assign(sun.shadow.camera,{left:-S2,right:S2,top:S2,bottom:-S2,near:1,far:600});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;
  scene.add(sun,moon,fill);
  // geysers: a paper column that rises, holds and falls on its own clock, with steam discs drifting off it
  const geysers=(o.geysers||[]).map(G=>{const y0=topAt(hAt(G.x,G.z)),col=new THREE.Mesh(new THREE.CylinderGeometry(.05,.16,1,10,1,true),new THREE.MeshStandardMaterial({color:'#f4f6f4',roughness:1,side:THREE.DoubleSide}));
    col.geometry.translate(0,.5,0);col.position.set(G.x,y0,G.z);col.castShadow=true;scene.add(col);
    const puffs=Array.from({length:10},(_,i)=>{const p=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),new THREE.MeshStandardMaterial({color:'#f6f6f2',roughness:1,transparent:true,opacity:.85}));scene.add(p);return p});
    return {G,y0,col,puffs}});
  // camera: orbit about a target; fly to a landmark
  const cam={r:Math.max(...T.size)*1.7,th:.35,ph:.95,tg:new THREE.Vector3(0,(L[L.length-1]-L[0])*EX*.25,0)},fly={t:1};
  const place=()=>{camera.position.set(cam.tg.x+cam.r*Math.sin(cam.ph)*Math.sin(cam.th),cam.tg.y+cam.r*Math.cos(cam.ph),cam.tg.z+cam.r*Math.sin(cam.ph)*Math.cos(cam.th));camera.lookAt(cam.tg)};
  let drag=null;const el=renderer.domElement;
  el.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,pan:e.shiftKey||e.button===2};el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointerup',()=>drag=null);el.addEventListener('contextmenu',e=>e.preventDefault());
  el.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;fly.t=1;
    if(drag.pan){const k=cam.r*.0016,c=Math.cos(cam.th),s=Math.sin(cam.th);cam.tg.x-=(dx*c+dy*s)*k;cam.tg.z-=(-dx*s+dy*c)*k}
    else{cam.th-=dx*.006;cam.ph=clamp(cam.ph-dy*.005,.12,1.45)}});
  el.addEventListener('wheel',e=>{e.preventDefault();fly.t=1;cam.r=clamp(cam.r*Math.exp(e.deltaY*.0012),1.2,Math.max(...T.size)*2.2)},{passive:false});
  const goTo=lm=>Object.assign(fly,{t:0,from:{x:cam.tg.x,y:cam.tg.y,z:cam.tg.z,r:cam.r,ph:cam.ph},to:{x:lm.x,y:topAt(hAt(lm.x,lm.z)),z:lm.z,r:lm.r||8,ph:lm.ph||1.05}});
  // the controls along the bottom: landmarks, and the hour
  const ui=document.createElement('div');ui.style.cssText='position:absolute;left:8px;right:8px;bottom:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;font:13px system-ui,sans-serif';
  const btn=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='padding:4px 9px;border:0;border-radius:3px;background:#f6f1e6e6;color:#2c2620;cursor:pointer';b.onclick=fn;ui.appendChild(b);return b};
  btn('Whole park',()=>goTo({x:0,z:0,r:Math.max(...T.size)*1.7,ph:.95}));(o.landmarks||[]).forEach(lm=>btn(lm.name,()=>goTo(lm)));
  const day={at:o.day?.at??.15,rate:o.day?.rate??1/300},hour=document.createElement('input');hour.type='range';hour.min=0;hour.max=1;hour.step=.001;hour.value=day.at;hour.style.cssText='flex:1;min-width:120px';hour.setAttribute('aria-label','Time of day');
  hour.oninput=()=>{day.at=+hour.value};ui.appendChild(hour);const play=btn('Pause',()=>{day.paused=!day.paused;play.textContent=day.paused?'Play':'Pause'});host.appendChild(ui);
  // every frame: the hour, the light, the geysers, the camera
  let last=performance.now(),raf=0;const R=700,ease=u=>u<.5?2*u*u:1-2*(1-u)*(1-u);
  const frame=now=>{if(!st.alive)return;const dt=Math.min(.1,(now-last)/1000);last=now;if(!day.paused){day.at=(day.at+dt*day.rate)%1;hour.value=day.at}
    const t=day.at,a=t*2*Math.PI,up=Math.cos(a),dayK=clamp(up*4+.5,0,1),night=clamp((-up-.19)*4,0,1),low=1-clamp(up*2.2,0,1);
    const dir=new THREE.Vector3(Math.sin(a)*.9,Math.cos(a),-.42).normalize();
    sun.position.copy(dir).multiplyScalar(300);sun.intensity=2.6*dayK;sun.color.set(mix('#fff4e4','#ffb070',low));moon.position.copy(dir).multiplyScalar(-300);moon.intensity=.35*night;
    sky.h.set(keyAt(DAY_SKY,t));sky.m.set(keyAt(DAY_SKY,(t+.03)%1));sky.z.set(keyAt(DAY_SKY,(t+.07)%1));
    fill.color.set(keyAt(DAY_SKY,(t+.05)%1));fill.intensity=.25+.55*dayK;stars.material.opacity=night;
    sunDisc.position.copy(dir).multiplyScalar(R);sunDisc.lookAt(0,0,0);moonDisc.position.copy(dir).multiplyScalar(-R);moonDisc.lookAt(0,0,0);moonDisc.material.opacity=.3+.7*night;
    const secs=now/1000;
    geysers.forEach(({G,y0,col,puffs})=>{const c=(secs%G.every)/G.lasts,on=c<1?Math.sin(Math.PI*Math.min(1,c*1.6))**.6*(c<.75?1:(1-c)/.25):0;
      col.scale.set(1,Math.max(.001,on*G.height),1);col.visible=on>.01;
      puffs.forEach((p,i)=>{const u=((secs*.35+i/puffs.length)%1);p.position.set(G.x+Math.sin(i*2.3+secs*.2)*.25*u,y0+u*(G.height*1.3+.4)*(on>.01?1:.35),G.z+Math.cos(i*1.7)*.25*u);
        const s=.4+u*1.8*(on>.01?1:.5);p.scale.set(s,s,s);p.material.opacity=(1-u)*(on>.01?.85:.35)})})
    if(fly.t<1){fly.t=Math.min(1,fly.t+dt/1.8);const u=ease(fly.t),A=fly.from,B=fly.to;cam.tg.set(A.x+(B.x-A.x)*u,A.y+(B.y-A.y)*u,A.z+(B.z-A.z)*u);cam.r=Math.exp(Math.log(A.r)+(Math.log(B.r)-Math.log(A.r))*u);cam.ph=A.ph+(B.ph-A.ph)*u}
    place();renderer.render(scene,camera);raf=requestAnimationFrame(frame)};
  raf=requestAnimationFrame(frame);st.stop.push(()=>cancelAnimationFrame(raf))}
/* a stand-in park for trying the world before real elevation arrives: a caldera plateau with ridges, a lake and a canyon */
function sampleTerrain(n=180){const H=new Float32Array(n*n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n-.5,v=y/n-.5,r=Math.hypot(u*1.2,v);
    let e=2350+380*Math.exp(-((r-.33)**2)/.006)+260*Math.sin(u*9+1.3)*Math.cos(v*7.5)*Math.max(0,r-.2)+120*Math.sin(u*31)*Math.sin(v*27)
      -180*Math.exp(-(((u-.12)**2+(v-.1)**2))/.004)-260*Math.exp(-((u-.18)**2)/.0004)*Math.max(0,-v+.05)*3-700*Math.max(0,r-.42);
    H[y*n+x]=e}
  return {w:n,h:n,heights:H,size:[110,110]}}
/* a park's heights from engine/cli/terrain.js: w x h metres (16-bit, base64), north at the top, size in km */
function terrainFrom(w,h,size,b64){let H=null;   // decoded when the world first asks, so loading a book costs nothing
  return {w,h,size,get heights(){if(!H){const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    const v=new Int16Array(u.buffer);H=new Float32Array(w*h);for(let i=0;i<w*h;i++)H[i]=v[i]}return H}}}
