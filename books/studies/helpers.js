/* A paper slider along the bottom: drag the knob, or tap to step. */
function slider(t,label){const x=70+t*660;return `<g class="hot" data-drag="t" data-tap="t" tabindex="0" role="slider" aria-label="${label}" aria-valuenow="${Math.round(t*100)}">`
  +strip(70,476,730,476,8,'#f8f4ea')+strip(70,476,x,476,8,'#c4161c')+circ(x,476,15,'#f8f4ea')+circ(x,476,8,'#c4161c')+'</g>'}

/* ---------- torn paper: the detail is in the paper, not the shape count ----------
   Big simple sheets in one colour family. Each torn sheet shows the white core of the paper along its torn top
   edge, carries a fine fibre texture, and casts a shadow onto the sheet behind it that grows with the gap between
   them. Light falls off toward the corners. Motion is a camera push: near sheets grow faster than far ones. */
const PAPER_DEFS=`<defs>
  <filter id="fibre" x="-5%" y="-5%" width="110%" height="130%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="1.3 .9" numOctaves="3" seed="9" result="n"/>
    <feDiffuseLighting in="n" surfaceScale=".38" diffuseConstant="1.05" lighting-color="#fff" result="tex"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting>
    <feComposite in="SourceGraphic" in2="tex" operator="arithmetic" k1="1.06" k2="0" k3="0" k4="0" result="lit"/>
    <feComposite in="lit" in2="SourceAlpha" operator="in"/>
  </filter>
  <filter id="lift1" x="-10%" y="-10%" width="120%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="4.5"/><feOffset dy="-3"/><feColorMatrix type="matrix" values="0 0 0 0 .02 0 0 0 0 .03 0 0 0 0 .09 0 0 0 .7 0"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="lift2" x="-10%" y="-10%" width="120%" height="160%"><feGaussianBlur in="SourceAlpha" stdDeviation="6.5"/><feOffset dy="-4"/><feColorMatrix type="matrix" values="0 0 0 0 .02 0 0 0 0 .03 0 0 0 0 .09 0 0 0 .75 0"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="liftFar" x="-30%" y="-30%" width="160%" height="200%"><feGaussianBlur in="SourceAlpha" stdDeviation="4"/><feOffset dx="6" dy="58"/><feColorMatrix type="matrix" values="0 0 0 0 .02 0 0 0 0 .03 0 0 0 0 .08 0 0 0 .75 0"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <linearGradient id="sheetLight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fb0e6" stop-opacity=".22"/><stop offset=".5" stop-color="#9fb0e6" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
  <radialGradient id="falloff" cx=".5" cy=".32" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></radialGradient>
</defs>`;
/* a torn top edge: gentle hills plus small, sharp tears */
function tornEdge(y0,amp,seed,x0=-200,x1=1000,step=3){const p=[];for(let x=x0;x<=x1;x+=step){const t=x/800;
  p.push([x,y0-amp*(.55*Math.sin(t*2.3+seed)+.3*Math.sin(t*5.1+seed*1.7)+.15*Math.sin(t*11+seed*2.9))-h(x,seed,3)*.9])}return p}
const pts=p=>p.map(([x,y])=>f(x)+','+f(y)).join(' ');
/* one torn sheet: the sheet in its colour, then the white paper core along the tear, wider in places */
function tornSheet(y0,amp,seed,col,lift='lift1'){const top=tornEdge(y0,amp,seed);
  const core=top.map(([x,y],i)=>[x,y+.35+Math.abs(h(i,seed,5))*.5+Math.max(0,Math.sin(x/23+seed)*1.1)+(Math.abs(h(Math.floor(i/9),seed,7))>.85?1.1:0)]);
  const body=`<polygon fill="${col}" points="${pts(top)} 1000,700 -200,700" filter="url(#fibre)"/>`
    +`<polygon fill="url(#sheetLight)" points="${pts(top)} 1000,${y0+90} -200,${y0+90}" transform="translate(0,0)"/>`;
  const white=`<polygon fill="#dfe5f3" opacity=".72" points="${pts(top)} ${pts(core.slice().reverse())}"/>`;
  return `<g filter="url(#${lift})">${body}${white}</g>`}
function star5(x,y,r,col,extra=''){const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.42:r;p.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr])}return `<polygon fill="${col}" points="${pts(p)}" ${extra}/>`}
/* a star standing off the sky on a pin: its own crisp dark shadow, offset down */
const paperStar=(x,y,r)=>star5(x+r*.5,y+r*2.2,r,'#10173a','opacity=".7"')+star5(x,y,r,'#efe6d2','filter="url(#fibre)"');
function nightSky(t=0){const z=k=>1+t*k,cx=400,cy=190;   // camera push toward the moon; nearer layers (bigger k) grow faster
  const at=(k,s)=>`<g transform="translate(${cx},${cy}) scale(${f(z(k))}) translate(${-cx},${-cy})">${s}</g>`;
  const sky=`<rect x="-300" y="-300" width="1400" height="1100" fill="#34458c" filter="url(#fibre)"/>`;
  const stars=[[150,140,7],[245,118,5.5],[292,95,4.5],[285,138,4.5],[548,88,5.5],[574,115,6.5],[336,150,3.5]].map(([x,y,r])=>paperStar(x,y,r)).join('');
  const moon=`<g filter="url(#liftFar)">`+poly(Array.from({length:60},(_,i)=>{const a=i/60*6.2832,r=52*(1+h(i,3,1)*.012);return [380+Math.cos(a)*r,128+Math.sin(a)*r]}),'#ecdcbc').replace('class="pc','filter="url(#fibre)" class="')+'</g>';
  const hills=[[226,22,1.2,'#33438a'],[262,30,2.6,'#32428a'],[300,26,4.1,'#304087'],[344,34,5.3,'#2f3e84'],[396,30,6.8,'#2d3c80'],[452,28,8.2,'#2b3a7c']];
  return PAPER_DEFS+at(.25,sky)+at(.55,stars)+at(1.1,moon)+hills.map(([y,a,s,c],i)=>at(1.25+i*.35,tornSheet(y,a,s,c,i>3?'lift2':'lift1'))).join('')
    +`<rect width="800" height="500" fill="url(#falloff)" pointer-events="none"/>`}

/* ========== the cut kit: modelled on the examples ==========
   Big clean-cut shapes with smooth curves; mountains, clouds and trees folded into a lit and a shaded half;
   soft shadows between every layer, lit from the top left; a framing foreground; one colour family per depth;
   a subtle grain and light falling off at the edges. Motion is a camera push with parallax by depth. */
const CUT_DEFS=`<defs>
  <filter id="cutgrain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" result="n"/>
    <feDiffuseLighting in="n" surfaceScale=".22" diffuseConstant="1.04" lighting-color="#fff" result="t"><feDistantLight azimuth="225" elevation="60"/></feDiffuseLighting>
    <feComposite in="SourceGraphic" in2="t" operator="arithmetic" k1="1.02"/><feComposite in2="SourceAlpha" operator="in"/></filter>
  ${[1,2,3,4].map(d=>`<filter id="cs${d}" x="-20%" y="-20%" width="140%" height="160%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="${2+d*2.2}"/><feOffset dx="${d*1.5}" dy="${2+d*2.4}"/><feColorMatrix type="matrix" values="0 0 0 0 .03 0 0 0 0 .05 0 0 0 0 .08 0 0 0 ${.26+d*.05} 0"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>`).join('')}
  <radialGradient id="edgefall" cx=".5" cy=".42" r=".78"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></radialGradient>
</defs>`;
/* smoothD (Catmull-Rom through points) now lives in engine/runtime/diorama.js */
/* one cut sheet: smooth path, grain, and a shadow that grows with how far it stands off the sheet behind */
const cut=(d,col,depth=1,extra='')=>`<g filter="url(#cs${clamp(depth,1,4)})"><path d="${d}" fill="${col}" filter="url(#cutgrain)" ${extra}/></g>`;
/* a folded sheet: the same shape twice, the second clipped to the right of the fold and in the shaded colour */
let CUT_ID=0;
function folded(d,lit,shade,foldX,depth=1){const id='fold'+(++CUT_ID);
  return `<g filter="url(#cs${clamp(depth,1,4)})"><clipPath id="${id}"><rect x="${f(foldX)}" y="-500" width="2000" height="2000"/></clipPath>`
    +`<path d="${d}" fill="${lit}" filter="url(#cutgrain)"/><path d="${d}" fill="${shade}" clip-path="url(#${id})" filter="url(#cutgrain)"/></g>`}
/* shapes */
const ridgeD=(y,amp,seed,x0=-150,x1=950,n=12)=>smoothD([[x0,700],...Array.from({length:n+1},(_,i)=>{const x=x0+(x1-x0)*i/n;return [x,y-amp*(.6*Math.sin(x/170+seed)+.4*Math.sin(x/71+seed*2.3))]}),[x1,700]].concat([[x0+(x1-x0)/2,720]]));
const blobD=(cx,cy,r,n=9,seed=1)=>smoothD(Array.from({length:n},(_,i)=>{const a=i/n*6.2832,k=1+.08*Math.sin(i*2.7+seed);return [cx+Math.cos(a)*r*k,cy+Math.sin(a)*r*k]}));
function cloudD(x,y,w){const r=w/5;return smoothD([[x-w/2,y+r*.5],[x-w/2+r*.4,y-r*.3],[x-w/4,y-r*.9],[x,y-r*1.2],[x+w/4,y-r*.8],[x+w/2-r*.3,y-r*.2],[x+w/2,y+r*.5]])}
const foldCloud=(x,y,w,depth=1,lit='#ffffff',shade='#e3e7ea')=>folded(cloudD(x,y,w),lit,shade,x,depth);
const mountD=(x,y,w,h)=>smoothD([[x-w/2,y],[x-w*.12,y-h*.9],[x,y-h],[x+w*.12,y-h*.88],[x+w/2,y],[x,y+20]]);
function pineFold(x,y,h,lit,shade,depth=2){const d=`M${f(x)},${f(y-h)}L${f(x+h*.26)},${f(y)}L${f(x-h*.26)},${f(y)}Z`;return folded(d,lit,shade,x,depth)}
function roundTree(x,y,s,lit,shade,trunk='#6a4a32',depth=3){let o=cut(`M${f(x-5*s)},${f(y)}L${f(x-4*s)},${f(y-70*s)}L${f(x+4*s)},${f(y-70*s)}L${f(x+5*s)},${f(y)}Z`,trunk,depth);
  [[-26,-82,34],[24,-88,36],[0,-118,40],[-30,-120,28],[30,-124,30]].forEach(([dx,dy,r],i)=>o+=folded(blobD(x+dx*s,y+dy*s,r*s,9,i),lit,shade,x+dx*s,depth));return o}
const scallopD=(y,r,x0=-50,x1=850)=>{let d=`M${x0},-60L${x0},${y}`;for(let x=x0;x<x1;x+=r*2)d+=`A${r},${r*.8} 0 0 0 ${f(x+r*2)},${y}`;return d+`L${x1},-60Z`};
/* camera: push toward (cx,cy); a layer at depth k (0 far ... 1 near) grows and drifts more */
const camAt=(t,k,cx,cy,push=.16,pan=0)=>(s)=>`<g transform="translate(${f(cx+pan*t*k)},${f(cy)}) scale(${f(1+push*t*(.3+k))}) translate(${-cx},${-cy})">${s}</g>`;
const edgeLight=`<rect width="800" height="500" fill="url(#edgefall)" pointer-events="none"/>`;


/* ---------- old-growth forest, cut ----------
   Misty pale distance with soft light; far conifer silhouettes in grey-green; mid conifers; giant trunks with moss
   stripes framing the left and right; mounds of huckleberry and fern; big dark leaves in the front corners. */
function conifer(x,y,h,lit,shade,depth,trunk){const w=h*.28;let pts=[[x,y-h]];
  for(let i=1;i<=6;i++){const yy=y-h+i*h/6.6,ww=w*(i/6)*(1+.12*(i%2));pts.push([x+ww,yy]);if(i<6)pts.push([x+ww*.55,yy+4])}
  const right=pts.slice(),left=pts.slice(1).reverse().map(([a,b])=>[2*x-a,b]);
  const d=`M${right.concat([[x+w*.15,y-h*.06],[x-w*.15,y-h*.06]]).concat(left).map(([a,b])=>f(a)+','+f(b)).join('L')}Z`;
  return (trunk?cut(`M${f(x-3)},${f(y)}L${f(x-2)},${f(y-h*.2)}L${f(x+2)},${f(y-h*.2)}L${f(x+3)},${f(y)}Z`,trunk,depth):'')+folded(d,lit,shade,x,depth)}
function bigTrunk(x,y,w,col,moss,depth){const d=`M${f(x-w/2-w*.2)},${f(y)} C${f(x-w/2)},${f(y-80)} ${f(x-w/2+4)},${f(y-300)} ${f(x-w/2+w*.08)},-60 L${f(x+w/2-w*.08)},-60 C${f(x+w/2-4)},${f(y-300)} ${f(x+w/2)},${f(y-80)} ${f(x+w/2+w*.25)},${f(y)}Z`;
  const mossD=Array.from({length:5},(_,i)=>{const yy=y-40-i*70,xx=x-w*.3+((i*37)%Math.max(1,w*.3));return `M${f(xx)},${f(yy)}C${f(xx+6)},${f(yy-30)} ${f(xx+2)},${f(yy-60)} ${f(xx+8)},${f(yy-90)}L${f(xx+18)},${f(yy-88)}C${f(xx+12)},${f(yy-60)} ${f(xx+16)},${f(yy-30)} ${f(xx+12)},${f(yy)}Z`}).join('');
  return folded(d,col,shadeHex(col,.78),x+w*.08,depth)+cut(mossD,moss,depth,'opacity=".9"')}
function shadeHex(c,k){const n=parseInt(c.slice(1),16);return '#'+[16,8,0].map(s=>Math.round(((n>>s)&255)*k).toString(16).padStart(2,'0')).join('')}
const fern=(x,y,s,col,flip)=>{let o='';for(let i=0;i<7;i++){const a=(-1.3+i*.42)*(flip?-1:1),l=70*s*(1-Math.abs(i-3)*.12),ex=x+Math.sin(a)*l,ey=y-Math.cos(a)*l;
  o+=`M${f(x)},${f(y)}Q${f(x+Math.sin(a)*l*.5+6)},${f(y-Math.cos(a)*l*.5-8)} ${f(ex)},${f(ey)}Q${f(x+Math.sin(a)*l*.5-6)},${f(y-Math.cos(a)*l*.5+8)} ${f(x)},${f(y)}Z`}return o};
const leaf=(x,y,l,a,col)=>{const ex=x+Math.cos(a)*l,ey=y+Math.sin(a)*l,nx=-Math.sin(a)*l*.28,ny=Math.cos(a)*l*.28;
  return `M${f(x)},${f(y)}Q${f((x+ex)/2+nx)},${f((y+ey)/2+ny)} ${f(ex)},${f(ey)}Q${f((x+ex)/2-nx)},${f((y+ey)/2-ny)} ${f(x)},${f(y)}Z`};
/* The forest is walked through: t moves the viewer left to right. Each layer slides the other way by its depth
   (k: 0 far ... 1 near), so the foreground rushes past and the misty distance barely moves, with a step's bob.
   Layers are as wide as the walk needs (near ones far past the frame), so the forest never runs out. */
/* the forest's sheets, far to near: [id, how far it slides (0 far ... 1 near), depth in cm for a Blender render, svg] */
function forestSheets(){CUT_ID=0;
  const span=(x0,x1,step,fn)=>{let o='';for(let x=x0,i=0;x<x1;x+=step*(.75+.5*Math.abs(h(i,x0,1))),i++)o+=fn(x,i);return o};
  const sky=`<rect x="-400" y="-200" width="1600" height="900" fill="#e4ebe3"/>`+`<path d="M470,-40 L640,-40 L520,520 L380,520Z M680,-40 L760,-40 L600,520 L540,520Z" fill="#ffffff" opacity=".35"/>`;
  const far=span(-200,1000,70,(x,i)=>conifer(x,326+Math.abs(h(i,3,2))*10,150+Math.abs(h(i,3,4))*110,i%2?'#c3cec2':'#cdd7cc',i%2?'#b4c0b3':'#bfcabe',1));
  const midTrunks=span(-260,1060,260,(x,i)=>cut(`M${f(x)},360 L${f(x+6)},-40 L${f(x+18)},-40 L${f(x+24)},360Z`,i%2?'#9aa598':'#a3ad9f',1));
  const mid=span(-300,1100,125,(x,i)=>conifer(x,372+Math.abs(h(i,5,2))*12,250+Math.abs(h(i,5,4))*90,'#7f9b78','#6c8866',2,'#5e5040'));
  const midground=cut(ridgeD(390,10,2,-400,1200,20),'#8fae7a',2);
  const trunks=[[-330,520,150],[-120,470,64],[110,520,190],[300,470,70],[540,470,64],[720,520,90],[930,500,130],[1120,470,72],[1300,520,170]]
    .map(([x,y,w],i)=>bigTrunk(x,y,w,['#4c4a38','#5a5844','#56523f','#4e4c3a'][i%4],i%2?'#7a9a44':'#6f8f3a',3)).join('');
  const brush=span(-520,1500,105,(x,i)=>folded(blobD(x,452+Math.abs(h(i,7,2))*22,64+Math.abs(h(i,7,3))*28,10,i+3),i%2?'#4f8f34':'#5ea33e','#3f7a2a',x,3))
    +cut(span(-460,1460,240,(x,i)=>fern(x,418+Math.abs(h(i,9,1))*12,1.1,'',i%2)),'#6cb046',3);
  const frontGround=cut(ridgeD(486,8,5,-900,1900,30),'#3f7a2a',4);
  const frontLeaves=cut(span(-880,1880,340,(x,i)=>[leaf(x,520,150,-1.1-.3*(i%2),''),leaf(x+20,520,125,-.7,''),leaf(x+40,520,105,-.35,''),leaf(x+120,520,135,-2.2,''),leaf(x+100,520,110,-2.6,'')].join('')),'#2f6224',4)
    +cut(span(-700,1700,520,(x)=>[leaf(x,-20,120,1.3,''),leaf(x+40,-20,110,1.0,''),leaf(x+90,-20,100,.75,''),leaf(x+140,-20,90,.5,'')].join('')),'#3c7a2c',4)
    +cut(span(-760,1760,300,(x,i)=>fern(x,520,1.6,'',i%2)),'#4a8f2f',4);
  return [['sky',0,0,sky],['far',.08,1.2,far],['mid',.16,2.4,midTrunks+mid],['midground',.24,3.2,midground],['trunks',.5,4.6,trunks],['brush',.72,5.8,brush],['front',1,6.8,frontGround+frontLeaves]]}
const FOREST_PAN=760,forestBob=(t,k)=>Math.abs(Math.sin(t*Math.PI*7))*-3*k;
function forestCut(t=0){const walk=t-.5;
  return CUT_DEFS+forestSheets().map(([,k,,s])=>`<g transform="translate(${f(-walk*FOREST_PAN*k)},${f(forestBob(t,k))})">${s}</g>`).join('')+edgeLight}

function gfRock(x,y,w,hh,seed,lit='#a8794d',shade='#8a6038',depth=2){return folded(smoothD([[x-w/2,y+hh*.5],[x-w*.44,y-hh*.2],[x-w*.16,y-hh*.55+h(1,seed,1)*4],[x+w*.22,y-hh*.48],[x+w*.48,y-hh*.1],[x+w/2,y+hh*.5]]),lit,shade,x+h(2,seed,2)*w*.2,depth)}

/* ---------- the coast: a day at the sea, on the shared sky (engine/runtime/sky.js) ----------
   In front of the sky: a headland with a lighthouse and a far island, the sea (whose top edge is the horizon), the
   sun's and moon's reflections, three rows of waves standing behind the beach's cut edge, rising and falling at a
   steady cadence with the far rows a little ahead so each wave arrives, the beach, and rocks and grass. */
const COAST={horizon:300,waves:8,light:722};                       // light: the lighthouse's x                       // waves: rise-and-fall cycles per day
const COAST_SKY=daySky({horizon:COAST.horizon});
/* a row of swell: a long, low, flowing top edge (two slow waves of different lengths), closed far below so a surge
   never shows its bottom */
const swellY=(x,y,amp,len,seed)=>y-amp*(.62*Math.sin(x/len*2*Math.PI+seed)+.38*Math.sin(x/(len*.43)*2*Math.PI+seed*2.3));
function waveRowD(y,amp,len,seed,x0=-300,x1=1100){const p=[[x0,760]];for(let x=x0;x<=x1;x+=len/10)p.push([x,swellY(x,y,amp,len,seed)]);p.push([x1,760]);return smoothD(p)}
/* foam riding a row's crests: torn white strips that follow the top edge over each rise, thick in the middle, tapering */
function foamCaps(y,amp,len,seed,x0=-300,x1=1100){let d='';const L2=len*.43;
  for(let c=x0,i=0;c<=x1;c+=len*.5,i++){if(h(i,seed,4)<-.35)continue;const a=c+len*(.05+.1*Math.abs(h(i,seed,1))),b=a+len*(.22+.18*Math.abs(h(i,seed,2))),top=[],bot=[];
    for(let k=0;k<=12;k++){const x=a+(b-a)*k/12,w=Math.sin(k/12*Math.PI)*(2.5+amp*.22);top.push([x,swellY(x,y,amp,len,seed)-.6]);bot.push([x,swellY(x,y,amp,len,seed)+w])}
    d+=smoothD(top.concat(bot.reverse()))}return d}
/* the lighthouse, standing in the hill with its foot at (x, base): tower, red band, lamp room, roof */
const lighthouse=(x,base)=>cut(`M${x},${base}L${x+2},${base-96}L${x+14},${base-96}L${x+16},${base}Z`,'#efe9dc',1)+cut(dRect(x+1,base-70,14,12),'#c4473a',1)
  +cut(dRect(x-1,base-108,18,12),'#ffe08a',1)+cut(`M${x-3},${base-108}L${x+8},${base-120}L${x+19},${base-108}Z`,'#c4473a',1);
function coastSheets(){CUT_ID=0;const H=COAST.horizon;
  const head=smoothD([[560,H+40],[600,H-20],[650,H-58],[700,H-70],[770,H-96],[840,H-120],[920,H-112],[1000,H-96],[1100,H-80],[1100,H+40]]);
  const isle=smoothD([[40,H+20],[70,H-8],[120,H-20],[170,H-12],[210,H+20]]);
  const land=folded(head,'#6c7f86','#56676e',840,1)+cut(isle,'#8597a0',1)
    +lighthouse(COAST.light,H-66);   // the lighthouse, standing in the hill
  const sea=`<path d="M-400,${H}L1200,${H}L1200,760L-400,760Z" fill="#4f8dbd"/>`
    +`<path d="${Array.from({length:14},(_,i)=>{const x=-200+Math.abs(h(i,7,1))*1200,y=H+8+Math.abs(h(i,7,2))*36,l=40+Math.abs(h(i,7,3))*90;return dRect(x,y,l,2.6)}).join('')}" fill="#6aa6c2"/>`;
  const glintD=seed=>Array.from({length:26},(_,i)=>{const u=i/25,y=H+3+u*u*70,w=(10+u*70)*(.5+Math.abs(h(i,seed,1))),x=400+h(i,seed,2)*(8+u*40)-w/2;return dRect(x,y,w,1.6+u*2.4)}).join('');
  const row=(y,amp,len,seed,col,foam)=>`<path d="${waveRowD(y,amp,len,seed)}" fill="${col}"/>`+(foam?`<path d="${foamCaps(y,amp,len,seed)}" fill="${foam}"/>`:'');
  const beachTop=[[-300,452],[-100,440],[100,428],[300,434],[480,448],[640,444],[800,432],[1000,438],[1150,446]];
  const shoreFoam=`<path d="${smoothD(beachTop.map(([x,y],i)=>[x,y+4+3*Math.sin(i*2.1)]).concat(beachTop.slice().reverse().map(([x,y],i)=>[x,y+12+4*Math.sin(i*1.3)])))}" fill="#f3f4ef"/>`
    +`<path d="${smoothD(beachTop.map(([x,y],i)=>[x+20,y+18+3*Math.sin(i*1.7)]).concat(beachTop.slice().reverse().map(([x,y],i)=>[x+20,y+22+2*Math.sin(i*2.6)])))}" fill="#f3f4ef"/>`;   // the wash on the sand: a lacy line and a thinner one behind it
  const beach=`<path d="${smoothD([[-300,760],...beachTop,[1150,760]])}" fill="#e2cc98"/>`
    +`<path d="${smoothD(beachTop.map(([x,y])=>[x,y+1]).concat(beachTop.slice().reverse().map(([x,y],i)=>[x,y+9+3*Math.sin(i*1.7)])))}" fill="#c4ab78"/>`;
  const rocks=gfRock(120,488,120,60,3,'#857a6c','#6b6256',4)+gfRock(205,500,70,36,5,'#857a6c','#6b6256',4)+gfRock(690,494,90,44,7,'#7d7366','#655c51',4)
    +cut(span3(-40,330,44,(x,i)=>[leaf(x,520,60+Math.abs(h(i,9,1))*40,-1.3-.4*h(i,9,2),''),leaf(x+8,520,50,-1.9,'')].join('')),'#7f8f4c',4);
  return [...COAST_SKY.sheets(),{id:'land',z:1.1,svg:land},{id:'lamp',z:1.15,svg:bloom(COAST.light+8,H-168,46,'#ffd98a',.6)},{id:'sea',z:1.6,svg:sea,torn:.4},{id:'glint',z:1.7,svg:`<path d="${glintD(3)}" fill="#ffe2a0"/>`},{id:'moonglint',z:1.75,svg:bloom(400,H+32,175,'#dfe6f6',.55,.15)+`<path d="${glintD(8).split('Z').filter((_,i)=>i%3===0).join('Z')}Z" fill="#e4eaf6"/>`},
    {id:'swell',z:2.2,svg:row(H+46,5,300,2,'#4a84b6','#e4eef2'),torn:.7},{id:'roller',z:2.8,svg:row(H+80,8,380,4,'#3f78ab','#ecf2f4'),torn:.7},
    {id:'surf',z:3.3,svg:row(H+116,11,460,6,'#376ea2','#f3f6f5'),torn:.7},{id:'beach',z:3.8,svg:beach,torn:.7},{id:'shorefoam',z:3.9,svg:shoreFoam,torn:1},{id:'rocks',z:4.6,svg:rocks}]}
const span3=(x0,x1,step,fn)=>{let o='';for(let x=x0,i=0;x<x1;x+=step*(.75+.5*Math.abs(h(i,x0,1))),i++)o+=fn(x,i);return o};
/* the coast's own moves at time t, on top of the sky's: the waves, the reflections under the sun and moon, the sea's
   colour taking a little of the sky at sunset, and the lighthouse lamp at night */
function coastFrame(t){const S=COAST_SKY,s=S.sun(t),m=S.moon(t),low=S.low(t),day=S.day(t),night=S.night(t),sunGlint=clamp((s.up+.19)*5,0,1);
  const surge=(lag,amp)=>({dy:-amp*Math.sin(2*Math.PI*(COAST.waves*t-lag)),dx:amp*.25*Math.cos(2*Math.PI*(COAST.waves*t-lag))});
  return mergeFrames(S.frame(t),{sheets:{glint:{dx:s.x-400,opacity:sunGlint},moonglint:{dx:m.x-400,opacity:night},swell:surge(0,6),roller:surge(.12,11),surf:surge(.26,20),shorefoam:{dy:7*Math.sin(2*Math.PI*(COAST.waves*t-.42)),dx:3*Math.cos(2*Math.PI*(COAST.waves*t-.42))}},
    paint:{'#ffe2a0':{color:mix('#fff3d6','#ffb45c',low),alpha:sunGlint,glow:(.2+.5*low)*sunGlint},'#e4eaf6':{alpha:night,glow:.9*night},
      '#4f8dbd':{color:mix(mix('#4f8dbd',S.colorAt(t),.18*low*day),'#1a2a48',night*.6),glow:.08*low*day},'#ffe08a':{glow:9*night},'#ffd98a':{alpha:night,glow:1.6*night},'#dfe6f6':{glow:.8*night}}})}
/* the coast as live layers (render --layers): the sky's clocks and moves, plus the sea's own clock for the waves and
   the foam, and the reflections riding the day clock under the sun and moon. By default the day holds at golden hour. */
const coastSurge=(lag,amp)=>c=>({dy:-amp*Math.sin(2*Math.PI*(c-lag)),dx:amp*.25*Math.cos(2*Math.PI*(c-lag))});
const COAST_LAYERS={hours:[0,.17,.22,.27,.5,.74],scale:1.25,
  clocks:{...COAST_SKY.layers.clocks,sea:{rate:1/2.2}},
  moves:{...COAST_SKY.layers.moves,
    glint:{clock:'day',move:t=>({dx:COAST_SKY.sun(t).x-400,opacity:clamp((COAST_SKY.sun(t).up+.19)*5,0,1)})},
    moonglint:{clock:'day',move:t=>({dx:COAST_SKY.moon(t).x-400,opacity:COAST_SKY.night(t)})},lamp:{clock:'day',move:t=>({opacity:COAST_SKY.night(t)})},
    swell:{clock:'sea',move:coastSurge(0,6)},roller:{clock:'sea',move:coastSurge(.12,11)},surf:{clock:'sea',move:coastSurge(.26,20)},
    shorefoam:{clock:'sea',move:c=>({dy:7*Math.sin(2*Math.PI*(c-.42)),dx:3*Math.cos(2*Math.PI*(c-.42))})}},
  regions:{...COAST_SKY.layers.regions,glint:[-320,290,1120,400],moonglint:[-320,290,1120,400]},
  once:{...COAST_SKY.layers.once,glint:.2,moonglint:.5,lamp:.5},shadowless:[...COAST_SKY.layers.shadowless,'lamp','moonglint']};
/* the coast flat and playing, for before it has been rendered (and for the editor) */
const coastLive=()=>CUT_DEFS+liveScene(coastSheets(),coastFrame,{veil:t=>.62*COAST_SKY.night(t)+.18*(1-COAST_SKY.day(t))})+edgeLight;

/* the coast's hours, for the overview page and a page each: [page, name, day clock] */
const COAST_HOURS=[['coast-noon','Noon',0],['coast-afternoon','Afternoon',.15],['coast-golden','Golden hour',.2],['coast-sunset','Sunset',.235],
  ['coast-dusk','Dusk',.29],['coast-midnight','Midnight',.5],['coast-first-light','First light',.69],['coast-dawn','Dawn',.745]];
const coastAt=at=>renderedLayers('coast',COAST_LAYERS,{day:{at}})||coastLive();


/* rolling hills: a world wider than the page (engine/runtime/world.js). The page shows one frame of it;
   `picture-book world studies hills` builds the player that flies over it. */
const HILLS=rollingHills({horizon:250});
