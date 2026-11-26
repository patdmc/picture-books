/* ---------- the sky: a day as a paper theatre, for any scene ----------
   daySky(o) builds the back of a stage and how it moves through one day (t in 0..1: noon, sunset, night, dawn, noon):
     - the scroll: a long backlit strip of cut bands, one day long, cranked steadily down behind the horizon. Whatever band
       stands at the horizon is the hour, and the window shows a little of the hour to come above it, so at dusk the top
       darkens while the gold lingers low, at dawn the top blues while the horizon is still pink, and the stars cut into
       the night set behind the scene. The edges repeat every day, so a loop is seamless.
     - a fixed strip of vellum along the horizon, which is always a little paler than the sky above it.
     - the wheel: the sun and the moon at opposite ends of one paper wheel turning on a pivot at the horizon. Whatever
       stands in front of the horizon (sea, hills) hides the lower half, so only the half above is ever seen.
     - clouds: two tiled sheets drifting sideways, the nearer faster, passing in front of the sun and moon.
     - light: a key light that follows the sun across the front of the stage, warm when low, and a cool moonlight.
   A scene puts its own sheets in front (its horizon sheet must cover y >= horizon) and merges its frame with the sky's:
     const sky=daySky({horizon:300});  sheets: ()=>[...sky.sheets(), ...mine],  frame: t=>mergeFrames(sky.frame(t), mine(t))
   For live layers, sky.layers holds the sky's clocks, moves, regions and once-baked sheets; a scene adds its own.
   sky.sun(t), sky.moon(t) ({x,y,up}: up is 1 at noon, 0 on the horizon), sky.day(t), sky.night(t) and sky.low(t) let the
   scene hang its own effects on the hour (a reflection on water, a lit window). Depths: the sky uses z 0..1. */
/* torn: sheets a render tears by hand (see engine/docs/RENDER.md); sunGlow: how much the paper sun lights itself */
const DAY_SKY=[[0,'#a6d4ee'],[.15,'#b4daec'],[.19,'#cfe2e6'],[.205,'#f3d6a6'],[.22,'#ffd09a'],[.245,'#f6a272'],[.265,'#ea8a6c'],[.28,'#d8707a'],[.3,'#b05c7e'],[.32,'#76578a'],[.345,'#3a3766'],[.38,'#1c2646'],[.5,'#111933'],
  [.62,'#1c2646'],[.655,'#3a3766'],[.68,'#7a5a86'],[.7,'#c07a8c'],[.72,'#f0a080'],[.745,'#ffc89a'],[.77,'#f7d4ae'],[.8,'#d6e6ea'],[.85,'#b4daec'],[1,'#a6d4ee']];   // the colour at the horizon by hour; the sun touches the water at .22
const keyAt=(K,t)=>{for(let i=1;i<K.length;i++)if(t<=K[i][0]){const [t0,a]=K[i-1],[t1,b]=K[i];return mix(a,b,(t-t0)/(t1-t0))}return K[K.length-1][1]};
const sparkle=(x,y,r)=>`M${f(x)},${f(y-r)}Q${f(x+r*.18)},${f(y-r*.18)} ${f(x+r)},${f(y)}Q${f(x+r*.18)},${f(y+r*.18)} ${f(x)},${f(y+r)}Q${f(x-r*.18)},${f(y+r*.18)} ${f(x-r)},${f(y)}Q${f(x-r*.18)},${f(y-r*.18)} ${f(x)},${f(y-r)}Z`;
/* one band of the scroll: a gently wavy cut top edge at y, closed far below (each band laps over the next) */
function skyBandD(y,seed,x0=-400,x1=1200){const p=[[x0,y+800]];for(let i=0;i<=14;i++){const x=x0+(x1-x0)*i/14;p.push([x,y-5*(.6*Math.sin(x/170+seed)+.4*Math.sin(x/61+seed*2.3))])}p.push([x1,y+800]);return smoothD(p)}
/* a cut cloud: round puffs, biggest in the middle, sitting on a flat rounded base whose bottom is at y. The base is
   returned apart so it can be cut from a shade darker paper: the underside, as a painted cloud has it. */
function cloudParts(x,y,w,seed){const n=3+Math.round(Math.abs(h(seed,5,1))*2),hb=w*.14;let puffs='';
  for(let i=0;i<n;i++){const u=(i+.5)/n,r=w*.15*(.75+.6*Math.sin(u*Math.PI))*(.9+.2*Math.abs(h(i,seed,2)));
    puffs+=dCirc(x-w*.34+u*w*.68+h(i,seed,3)*w*.03,y-hb-r*.35,r)}
  return {puffs,base:dCap(x-w/2+hb,y-hb*.8,x+w/2-hb,y-hb*.8,hb*.8)}}
const cloudPuffD=(x,y,w,seed)=>{const c=cloudParts(x,y,w,seed);return c.base+c.puffs};
/* a soft glow, like a watercolour bloom: one disc (or, with sy, an ellipse) whose opacity fades smoothly from op at
   the centre to nothing at the rim. A render fades it in the material (data-soft); drawn flat it is a pale disc. */
const bloom=(cx,cy,r,col,op,sy=1)=>`<path d="M${f(cx-r)},${f(cy)}A${f(r)},${f(r*sy)} 0 1 0 ${f(cx+r)},${f(cy)}A${f(r)},${f(r*sy)} 0 1 0 ${f(cx-r)},${f(cy)}Z" fill="${col}" opacity="${f(op*.4)}" data-soft="${op}"/>`;
function daySky(o={}){const H=o.horizon??300,piv=o.pivot||[400,H],R=o.R??212,L=o.scroll??5000,B=o.bands??150,keys=o.keys||DAY_SKY,P=1800,
    clouds=o.clouds??[{id:'cloudsFar',z:.85,n:6,y:[150,215],w:[70,140],passes:1,col:'#f1efe8'},{id:'cloudsNear',z:.95,n:4,y:[60,150],w:[150,260],passes:2,col:'#f8f6f0'}];
  const sun=t=>{const a=t*2*Math.PI;return {x:piv[0]+R*Math.sin(a),y:piv[1]-R*Math.cos(a),up:Math.cos(a)}},
    moon=t=>{const s=sun(t);return {x:2*piv[0]-s.x,y:2*piv[1]-s.y,up:-s.up}},
    edge=40/R,                                                         // the sun's radius, as a fraction of the wheel's
    day=t=>clamp(sun(t).up*4+.5,0,1),night=t=>clamp((-sun(t).up-edge)*4,0,1),low=t=>1-clamp(sun(t).up*2.2,0,1);
  function sheets(){const [px,py]=piv;
    let scroll='';for(let k=Math.ceil(1.1*B);k>=-6;k--){const u=k/B,kk=((k%B)+B)%B;
      scroll+=`<path d="${skyBandD(H-u*L,kk*1.7+1)}" fill="${keyAt(keys,(((u-.5/B)%1)+1)%1)}"/>`}
    // stars: pinpricks in the night part of the scroll, on a sheet of their own that scrolls with it. Most are faint
    // and tiny, some brighter, a rare few bright enough to show small rays, as the eye sees a real night sky.
    const sd={dim:'',mid:'',bright:''};
    for(let i=0;i<(o.stars??560);i++){const u=.34+Math.abs(h(i,11,2))*.32,x=-120+Math.abs(h(i,11,1))*1040,y=H-u*L,v=Math.abs(h(i,13,4)),q=Math.abs(h(i,11,3));
      if(v>.94)sd.bright+=sparkle(x,y,2+q*1.2)+dCirc(x,y,1)
      else if(v>.62)sd.mid+=dCirc(x,y,1.05+q*.6)
      else sd.dim+=dCirc(x,y,.55+q*.45)}
    const stars=`<path d="${sd.dim}" fill="#bfc9e2"/><path d="${sd.mid}" fill="#e6ebf7"/><path d="${sd.bright}" fill="#fff6dc"/>`;
    const rays=Array.from({length:12},(_,i)=>{const a=i/12*2*Math.PI,b=a+.13,c=a-.13;return `M${f(px+Math.sin(c)*40)},${f(py-R-Math.cos(c)*40)}L${f(px+Math.sin(a)*58)},${f(py-R-Math.cos(a)*58)}L${f(px+Math.sin(b)*40)},${f(py-R-Math.cos(b)*40)}Z`}).join('');
    const wheel=`<path d="${rays}" fill="#ffc34a"/><path d="${dCirc(px,py-R,40)}" fill="#ffd866"/>`
      +bloom(px,py+R,125,'#c9d3ef',.5)   // the moon's glow: only ever seen at night, when the moon is up
      +`<path d="${dCirc(px,py+R,46)}" fill="#f2eedc"/><path d="${dCirc(px-14,py+R-12,9)+dCirc(px+15,py+R+13,6)+dCirc(px+6,py+R-19,4.5)+dCirc(px-5,py+R+21,5)}" fill="#ddd8c2"/>`;
    // clouds: one tile of width P, repeated far enough for the drift; the drift is whole tiles a day, so the loop is seamless
    const cloudSheets=clouds.map((c,ci)=>{let d='',sd='';for(let i=0;i<c.n;i++){const x=(i+.5)/c.n*P+h(i,ci+3,1)*P/c.n*.3,y=c.y[0]+Math.abs(h(i,ci+3,2))*(c.y[1]-c.y[0]),w=c.w[0]+Math.abs(h(i,ci+3,3))*(c.w[1]-c.w[0]);
        for(let tile=-1;tile<=c.passes+1;tile++){const cp=cloudParts(x+tile*P,y,w,i*7+ci);d+=cp.puffs;sd+=cp.base}}
      return {id:c.id,z:c.z,svg:`<path d="${d}" fill="${c.col}"/><path d="${sd}" fill="${c.shade||c.col}"/>`,torn:.8}});
    return [{id:'sky',z:0,svg:scroll,glow:o.glow??.5,backdrop:true,torn:.5,rim:false},{id:'stars',z:.05,svg:stars,backdrop:true},{id:'haze',z:.3,svg:`<path d="${skyBandD(H-68,3)}" fill="#ffffff" opacity=".2"/>`,backdrop:true},
      {id:'wheel',z:.7,svg:wheel,pivot:piv,backdrop:true},...cloudSheets]}
  function frame(t){const s=sun(t),m=moon(t),dy=day(t),ny=night(t),lo=low(t),mv={sky:{dy:t*L},stars:{dy:t*L},haze:{opacity:.15+.85*dy},wheel:{rot:t*360}};
    for(const c of clouds)mv[c.id]={dx:-t*c.passes*P};
    return {sheets:mv,
      lights:[{x:s.x,y:Math.min(s.y,H-40)-140,z:34,energy:1.25*dy,color:mix('#fff4e4','#ffb070',lo),size:14},
              {x:m.x,y:Math.min(m.y,H-40)-140,z:34,energy:.22*ny,color:'#9db4ff',size:18}],
      world:{color:mix('#b9cfe0','#18203a',ny),strength:.3-.22*ny},
      paint:{'#c9d3ef':{glow:.8},'#bfc9e2':{glow:.7},'#e6ebf7':{glow:1.4},'#fff6dc':{glow:2.6},'#ffd866':{glow:o.sunGlow??.45},'#ffc34a':{glow:(o.sunGlow??.45)*.7},'#f2eedc':{glow:.08+.9*ny},'#ddd8c2':{glow:.05+.5*ny}}}}
  /* for a layer bake (render --layers): how each sky sheet moves on its own clock, what of it can come into view,
     and which are baked once: the scroll by its own backlight, the wheel in daylight; the rest are lit by the hour */
  const layers={clocks:{day:{rate:0,at:.2},wind:{rate:1/90}},
    moves:{sky:{clock:'day',move:t=>({dy:t*L}),steps:4},haze:{clock:'day',move:t=>({opacity:.15+.85*day(t)})},stars:{clock:'day',move:t=>({dy:t*L}),steps:4},wheel:{clock:'day',pivot:piv,move:t=>({rot:t*360}),steps:8},
      ...Object.fromEntries(clouds.map(c=>[c.id,{clock:'wind',speed:c.passes,move:k=>({dx:-k*P}),steps:4}]))},
    regions:{sky:[-60,-L-60,860,560],stars:[-60,-L-60,860,560],wheel:[piv[0]-R-130,piv[1]-R-130,piv[0]+R+130,piv[1]+R+130],...Object.fromEntries(clouds.map(c=>[c.id,[-60,-60,P+860,H]]))},
    once:{sky:'glow',stars:'glow',wheel:.1},shadowless:['haze','stars']};   // the haze is vellum: it lets light through, so it throws no shadow
  return {sheets,frame,layers,sun,moon,day,night,low,colorAt:t=>keyAt(keys,((t%1)+1)%1),horizon:H}}
/* several frames into one: sheet moves and paint are combined, lights add up, the last room light wins */
function mergeFrames(...fs){const o={sheets:{},lights:[],paint:{}};
  for(const F of fs){Object.assign(o.sheets,F.sheets);Object.assign(o.paint,F.paint);o.lights.push(...(F.lights||[]));if(F.world)o.world=F.world;if(F.camera)o.camera=F.camera}return o}
/* A scene with a blender spec, played flat for before it has been rendered (and for the editor): every sheet's moves as
   CSS keyframes sampled from frame(t). A sheet fades with frame.sheets[id].opacity. veil(t) is the opacity of a night
   veil laid over everything in front of the backdrop sheets (light the render does with lamps). */
let LIVE_N=0;
function liveScene(sheets,frame,o={}){const dur=o.dur??16,N=o.n??96,F=Array.from({length:N+1},(_,i)=>frame(i/N)),pc=i=>f(i/N*100)+'%',id='lv'+(++LIVE_N);
  let css='',out='',veiled=false;
  for(const sh of sheets){const moves=F.map(fr=>fr.sheets[sh.id]||{}),[px,py]=sh.pivot||[0,0];
    if(o.veil&&!veiled&&!sh.backdrop){veiled=true;css+=`@keyframes ${id}veil{${F.map((fr,i)=>`${pc(i)}{opacity:${f(o.veil(i/N))}}`).join('')}}`;
      out+=`<rect x="-10" y="-10" width="820" height="520" fill="#0b1230" style="animation:${id}veil ${dur}s linear infinite"/>`}
    let svg=sh.svg.replace(/ opacity="([.0-9]+)"/g,' fill-opacity="$1"');
    if(moves.some(m=>m.dx||m.dy||m.rot||m.opacity!==undefined)){const k=`${id}${sh.id}`;
      css+=`@keyframes ${k}{${moves.map((m,i)=>`${pc(i)}{transform:translate(${f(m.dx||0)}px,${f(m.dy||0)}px) rotate(${f(m.rot||0)}deg);opacity:${f(m.opacity??1)}}`).join('')}}`;
      out+=`<g style="transform-box:view-box;transform-origin:${px}px ${py}px;animation:${k} ${dur}s linear infinite">${svg}</g>`}
    else out+=svg}
  return `<style>${css}</style>`+out}
/* A whole outdoor scene on the day sky, from its foreground sheets (layers-from writes these for a mockup):
     const SEATTLE=skyScene({horizon:312, sheets:SEATTLE_SHEETS});   page: draw(S){return SEATTLE.draw('seattle')}, blender:SEATTLE.blender
   A plain band of far hills along the horizon hides the lower half of the sky's wheel between whatever stands in front
   (hills:false to leave it out, or a colour). o.frame(t, sky), o.moves, o.clocks, o.regions, o.once add a scene's own. */
function skyScene(o){const SKY=daySky({horizon:o.horizon??300,...(o.sky||{})}),H=SKY.horizon;
  const hills=o.hills===false?[]:[{id:'hills',z:1.05,svg:`<path d="${skyBandD(H-6,4)}" fill="${o.hills||'#8aa0b4'}"/>`,torn:.4}];
  const sheets=()=>[...SKY.sheets(),...hills,...(typeof o.sheets==='function'?o.sheets():o.sheets)];
  const frame=t=>mergeFrames(SKY.frame(t),o.frame?o.frame(t,SKY):{});
  const L=SKY.layers,layers={hours:o.hours||[0,.17,.22,.27,.5,.74],scale:1.25,clocks:{...L.clocks,...o.clocks},moves:{...L.moves,...o.moves},
    regions:{...L.regions,...o.regions},once:{...L.once,...o.once},shadowless:[...L.shadowless,...(o.shadowless||[])]};
  const live=()=>liveScene(sheets(),frame,{veil:t=>.62*SKY.night(t)+.18*(1-SKY.day(t))});
  return {sky:SKY,sheets,frame,layers,live,draw:(page,clocks)=>renderedLayers(page,layers,clocks)||live(),
    blender:{size:[1200,750],lens:200,focus:o.focus??2.5,samples:48,paper:'watercolour',sheets,frame,layers}}}
