/* ---------- scenery: full cut-paper scenes ----------
   A scene is a stack of paper layers, far to near. Far layers are paler and lower in contrast; near layers
   darker and more detailed. Each layer() group casts one shadow for the whole sheet, so a scene reads as
   paper standing at different depths, and the browser filters a dozen groups instead of a thousand pieces.
   Every edge is jittered from its own coordinates, so a scene is the same on every redraw. */
const mix=(a,b,t)=>{const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
/* depth: 0 far ... 3 near. The shadow grows with depth, so near layers stand higher off the page. */
const layer=(s,depth=1,cls='')=>`<g class="layer d${depth} ${cls}">${s}</g>`;
/* A ridge line across the page: hills, mountains, banks. Its top edge follows a few sine waves plus fine jitter; it closes to the bottom. */
function ridge(y,amp,col,o={}){const n=o.n||70,seed=o.seed||1,f1=o.f1||1.3,f2=o.f2||3.7,pts=[];
  for(let i=0;i<=n;i++){const x=-10+i*(820/n),t=x/800;
    const yy=y-amp*(.55*Math.sin(t*Math.PI*f1+seed)+.3*Math.sin(t*Math.PI*f2+seed*2.1)+.15*Math.sin(t*Math.PI*9.3+seed*3.7))-h(i,seed,7)*(o.rough??2.2);
    pts.push([x,o.peaks?yy-Math.max(0,Math.sin(t*Math.PI*(o.peaks)+seed))**6*amp*1.6:yy])}
  const top=pts.slice(),edge=o.edge===false?'':poly(top.concat(top.slice().reverse().map(([x,y])=>[x,y+(o.edgeW||3.2)])),mix(col,'#ffffff',.38),o.cls||'');
  pts.push([810,o.bottom??510],[-10,o.bottom??510]);return poly(pts,col,o.cls||'')+edge}   /* edge: the lit cut edge along the top */
/* Snow on the peaks of a ridge drawn with the same settings: the top band only. */
function ridgeSnow(y,amp,o={}){const n=o.n||70,seed=o.seed||1,f1=o.f1||1.3,f2=o.f2||3.7,top=[],bot=[];
  for(let i=0;i<=n;i++){const x=-10+i*(820/n),t=x/800;
    let yy=y-amp*(.55*Math.sin(t*Math.PI*f1+seed)+.3*Math.sin(t*Math.PI*f2+seed*2.1)+.15*Math.sin(t*Math.PI*9.3+seed*3.7))-h(i,seed,7)*(o.rough??2.2);
    if(o.peaks)yy-=Math.max(0,Math.sin(t*Math.PI*o.peaks+seed))**6*amp*1.6;
    top.push([x,yy]);bot.push([x,Math.min(yy+18+Math.abs(h(i,seed,4))*14,(o.line??y-amp*.2))])}
  let s='';for(let i=0;i<n;i++)if(top[i][1]<(o.line??y-amp*.2)-6)s+=poly([top[i],top[i+1],bot[i+1],bot[i]],o.col||C.white);return s}
/* A picture layer: a whole sheet from an image set (see `picture-book sprite --layer`), top-left at (x,y), hgt units tall.
   Layers are wider than the frame, so a scene pans them by depth; the sheet casts one shadow like any other layer. */
function picLayer(set,name,x,y,hgt,depth=1){const s=(typeof SPRITES!=='undefined'&&SPRITES[set]||{})[name];if(!s)return '';
  const href=(SPRITE_DATA&&SPRITE_DATA[set+'/'+name])||SPRITE_BASE+set+'/'+name+'.png';
  return layer(`<image href="${href}" x="${f(x)}" y="${f(y)}" width="${f(hgt*s.w/s.h)}" height="${f(hgt)}" preserveAspectRatio="none"/>`,depth)}
/* Sky as horizontal cut bands, each a little wavy, top colour to bottom colour. */
function sky(c1,c2,bands=6,y1=420){let s=box(-10,-10,820,520,c1);for(let i=1;i<bands;i++){const y=i*y1/bands;
  s+=ridge(y,4,mix(c1,c2,i/(bands-1)),{seed:i*3+1,f1:2.2,f2:5,rough:1.2,n:40})}return s}
function skyCloud(x,y,s,col=C.white){return poly(Array.from({length:22},(_,i)=>{const a=i/22*6.2832,r=(i%2?1:.86)*(1+.12*Math.sin(i*1.7));return [x+Math.cos(a)*48*s*r*1.6,y+Math.min(0,Math.sin(a))*34*s*r+Math.max(0,Math.sin(a))*10*s]}),col)}
function sunDisc(x,y,r,col=C.yellow){let s='';for(let i=0;i<14;i++){const a=i/14*6.2832;s+=poly([[x+Math.cos(a-.09)*r*1.15,y+Math.sin(a-.09)*r*1.15],[x+Math.cos(a)*r*1.55,y+Math.sin(a)*r*1.55],[x+Math.cos(a+.09)*r*1.15,y+Math.sin(a+.09)*r*1.15]],mix(col,C.orange,.3))}return s+circ(x,y,r,col)}
/* Trees */
function pine(x,y,hh,col=C.green,snow){let s=box(x-hh*.04,y-hh*.18,hh*.08,hh*.2,C.brown);
  for(let i=0;i<4;i++){const ty=y-hh*.12-i*hh*.22,w=hh*(.42-i*.08);s+=poly([[x-w,ty],[x,ty-hh*.36],[x+w,ty]],mix(col,'#0e2a1b',i*.08));
    if(snow)s+=poly([[x-w*.55,ty-hh*.16],[x,ty-hh*.36],[x+w*.55,ty-hh*.16],[x+w*.2,ty-hh*.2],[x,ty-hh*.14],[x-w*.2,ty-hh*.2]],C.white)}return s}
function leafy(x,y,s,col=C.green){return strip(x,y,x,y-60*s,10*s,C.brown)+circ(x-18*s,y-62*s,26*s,mix(col,'#0e2a1b',.15))+circ(x+18*s,y-66*s,28*s,col)+circ(x,y-88*s,30*s,mix(col,C.lime,.25))}
function forest(y,x0,x1,hh,col,seed=1,snow){let s='';for(let x=x0;x<x1;x+=hh*.42*(.8+Math.abs(h(x,seed,2))*.5))s+=pine(x,y+Math.abs(h(x,seed,3))*8,hh*(.75+Math.abs(h(x,seed,5))*.5),col,snow);return s}
/* Ground detail */
function grass(x0,x1,y,col=C.green,seed=1,hh=22){let s='';for(let x=x0;x<x1;x+=6+Math.abs(h(x,seed,1))*7){const b=hh*(.5+Math.abs(h(x,seed,2))),l=h(x,seed,3)*6;
  s+=poly([[x-2.4,y],[x+l,y-b],[x+2.4,y]],mix(col,'#123d1f',Math.abs(h(x,seed,4))*.35))}return s}
function reeds(x,y,n=5,col=C.green){let s='';for(let i=0;i<n;i++){const xx=x+i*9,hh=40+Math.abs(h(xx,y,1))*40;s+=strip(xx,y,xx+h(xx,y,2)*8,y-hh,3,col);if(i%2)s+=box(xx+h(xx,y,2)*7-3,y-hh-10,7,22,C.brown)}return s}
function rock(x,y,s,col=C.grey){return poly([[x-30*s,y],[x-26*s,y-16*s],[x-8*s,y-28*s],[x+16*s,y-24*s],[x+30*s,y-6*s],[x+28*s,y]],col)+poly([[x-8*s,y-28*s],[x+16*s,y-24*s],[x+6*s,y-12*s],[x-14*s,y-14*s]],mix(col,'#ffffff',.25))}
const birds=(x,y,n=3)=>Array.from({length:n},(_,i)=>`<path d="M${x+i*26-8},${y+h(i,x,1)*8} q8,-7 8,0 q0,-7 8,0" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/>`).join('');
/* Water: a band with a wavy top, ripples cut from paler paper, and optional foam. */
function water(y,col=C.blue,o={}){let s=ridge(y,o.amp??5,col,{seed:o.seed||4,f1:3,f2:7,rough:1.5});
  for(let i=0;i<(o.ripples??14);i++){const x=20+Math.abs(h(i,y,1))*760,yy=y+16+Math.abs(h(i,y,2))*(500-y-30),l=30+Math.abs(h(i,y,3))*70;s+=strip(x,yy,x+l,yy-2,3.5,mix(col,C.white,.45))}
  return s}
function waveCrest(x,y,s,col=C.white){return poly([[x-40*s,y],[x-20*s,y-14*s],[x,y-20*s],[x+18*s,y-16*s],[x+30*s,y-6*s],[x+16*s,y-8*s],[x,y-4*s],[x+10*s,y]],col)}
function waterfall(x,top,bottom,w){let s=poly([[x-w/2,top],[x+w/2,top],[x+w/2+8,bottom],[x-w/2-8,bottom]],C.white);
  for(let i=0;i<7;i++){const xx=x-w/2+8+i*(w-16)/6;s+=strip(xx,top+4,xx+h(i,x,1)*4,bottom-6,4,mix(C.sky,C.white,.3))}
  for(let i=0;i<9;i++)s+=circ(x-w/2+Math.abs(h(i,x,2))*w,bottom-6+h(i,x,3)*8,10+Math.abs(h(i,x,4))*12,C.white);return s}
/* Foreground framing: big dark blades and leaves in the corners, nearest the reader. */
function frameGrass(col='#2f5a2c',seed=1){let s='';
  for(const [x0,dir] of [[-10,1],[810,-1]])for(let i=0;i<9;i++){const x=x0+dir*(i*14+Math.abs(h(i,seed,1))*10),hh=60+Math.abs(h(i,seed,2))*90,l=dir*(10+Math.abs(h(i,seed,3))*40);
    s+=poly([[x-5,505],[x+l,505-hh],[x+5,505]],mix(col,'#0b1f10',Math.abs(h(i,seed,4))*.4))}return s}
function leafCorner(x,y,s,col='#3e6b3a',flip){const k=flip?-1:1;let g='';for(let i=0;i<5;i++){const a=(-.4+i*.32)*k,l=60*s*(1-i*.08);
  g+=poly([[x,y],[x+Math.cos(a)*l*.5*k+10*k,y+Math.sin(a)*l*.5-14],[x+Math.cos(a)*l*k,y+Math.sin(a)*l],[x+Math.cos(a)*l*.5*k-6*k,y+Math.sin(a)*l*.5+14]],mix(col,'#0b1f10',i*.08))}return g}
function snowfall(n,seed=1){let s='';for(let i=0;i<n;i++)s+=circ(Math.abs(h(i,seed,1))*800,Math.abs(h(i,seed,2))*500,2.5+Math.abs(h(i,seed,3))*3,C.white);return s}
