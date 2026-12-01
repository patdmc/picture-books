/* ---------- walls, the machines that knock, and the cards that say when ---------- */
const STONE='#b9b2a4',STONE2='#9d9586',WOOD='#8b5a3c',WOOD2='#a9764f';
const land=(col=C.lime,y=430)=>poly([[-5,y+6],[220,y-4],[480,y+5],[805,y-3],[805,505],[-5,505]],col);
/* what really happened: a date, then short lines */
function card(x,y,when,L){const w=Math.max(150,...[when,...L].map(t=>t.length*8.6))+36,hh=44+L.length*25;
  return `<g transform="rotate(-1.2 ${x} ${y})">`+box(x,y,w,hh,'#eef0dd')+cutWords(x+16,y+30,when,24)+L.map((t,i)=>cutWords(x+16,y+56+i*25,t,20)).join('')+'</g>'}
function wall(x,y,w,hh,col=STONE,notch=26){let s=box(x,y-hh,w,hh,col);const n=Math.max(2,Math.round(w/(notch*2)));
  for(let i=0;i<n;i++)s+=box(x+i*(w/n)+w/n*.2,y-hh-notch*.8,w/n*.6,notch,col);
  for(let i=0;i<Math.round(w*hh/5200);i++)s+=box(x+10+Math.abs(h(i,x,1))*(w-46),y-hh+14+Math.abs(h(i,y,2))*(hh-40),26,14,STONE2);return s}
const gate=(x,y,w,hh)=>poly([[x-w/2,y],[x-w/2,y-hh*.65],[x-w*.3,y-hh*.92],[x,y-hh],[x+w*.3,y-hh*.92],[x+w/2,y-hh*.65],[x+w/2,y]],WOOD)+[-.2,.12].map(t=>strip(x+w*t,y-hh*.85,x+w*t,y,3,C.ink)).join('');
const flag=(x,y,col,hh=60)=>strip(x,y,x,y-hh,5,C.ink)+poly([[x+2,y-hh],[x+46,y-hh+12],[x+2,y-hh+26]],col);
const wheel=(x,y,r)=>circ(x,y,r,C.ink)+circ(x,y,r*.72,WOOD2)+strip(x-r*.7,y,x+r*.7,y,r*.18,C.ink)+strip(x,y-r*.7,x,y+r*.7,r*.18,C.ink);
/* somebody in a helmet */
function knight(x,y,s,c,o={}){const q=[[-21,-122],[-19,-136],[-9,-147],[0,-151],[9,-147],[19,-136],[21,-122],[0,-126]].map(([a,b])=>[x+a*s,y+b*s]);
  return dev(x,y,s,c,{...o,lean:0,tilt:0})+poly(q,C.grey)+poly([[x-3*s,y-150*s],[x-12*s,y-172*s],[x+12*s,y-166*s],[x+4*s,y-150*s]],o.plume||C.red)}
/* a lever on a frame: up is thrown. weight hangs a box of rocks, ropes gives the pulling ends */
function lever(x,y,s,thrown,o={}){const P=(a,b)=>[x+a*s,y+b*s],L=thrown?[52,-150]:[-138,58],k=-.36,piv=[0,-132],lo=[piv[0]+L[0],piv[1]+L[1]],sh=[piv[0]+L[0]*k,piv[1]+L[1]*k],ln=(a,b,w,c)=>strip(...P(...a),...P(...b),w*s,c);
  let g=ln([-92,-4],[92,-4],13,WOOD)+ln([-64,-4],[0,-136],12,WOOD2)+ln(lo,sh,13,WOOD);
  if(o.weight)g+=ln(sh,[sh[0],sh[1]+20],5,C.ink)+poly([P(sh[0]-34,sh[1]+16),P(sh[0]+34,sh[1]+16),P(sh[0]+27,sh[1]+68),P(sh[0]-27,sh[1]+68)],WOOD2)+[-16,2,18].map(d=>circ(...P(sh[0]+d,sh[1]+16),11*s,STONE2)).join('');
  g+=ln([64,-4],[0,-136],12,WOOD2)+circ(...P(0,-132),9*s,C.ink);
  g+=ln(lo,thrown?[lo[0]+26,lo[1]-20]:[lo[0]+40,lo[1]+46],4,C.ink);
  if(!thrown&&o.load!==false)g+=o.load?o.load(...P(lo[0]+42,lo[1]+50)):circ(...P(lo[0]+42,lo[1]+50),17*s,STONE2);
  return {s:g,end:P(...sh),tip:P(...lo)}}
/* a thing in the air from (x0,y0) to (x1,y1): its path in dashes, and the thing at the end */
const arc=(x0,y0,x1,y1,up=120)=>`<path class="draw" d="M${f(x0)},${f(y0)} Q${f((x0+x1)/2)},${f(Math.min(y0,y1)-up)} ${f(x1)},${f(y1)}" fill="none" stroke="${C.ink}" stroke-width="3" stroke-dasharray="3 11" stroke-linecap="round"/>`;
const bang=(x,y,r,cls='pop')=>{const p=(R,c)=>poly(Array.from({length:16},(_,i)=>{const a=i*.3927,q=i%2?R*.55:R*(1+h(i,R,1)*.12);return [x+Math.cos(a)*q,y+Math.sin(a)*q]}),c,cls);return p(r,C.orange)+p(r*.6,C.yellow)};
const ox=(x,y,s=1,col='#a9764f')=>{const P=(a,b)=>[x+a*s,y+b*s];return [[-30,0],[-18,0],[20,0],[32,0]].map(([a,b])=>strip(...P(a,-24),...P(a,b),8*s,col)).join('')+poly([P(-42,-52),P(34,-56),P(42,-30),P(-40,-20)],col)+poly([P(34,-62),P(58,-54),P(62,-36),P(40,-34)],col)+strip(...P(40,-60),...P(52,-74),5*s,C.white)+circ(...P(48,-50),2.6*s,C.ink)};
const pig=(x,y,s=1,cls='')=>{const P=(a,b)=>[x+a*s,y+b*s];return `<g class="${cls}">`+[[-16,0],[-6,0],[10,0],[19,0]].map(([a,b])=>strip(...P(a,-14),...P(a,b),6*s,C.pink)).join('')+circ(...P(0,-24),28*s,C.pink,20*s)+circ(...P(28,-28),15*s,C.pink)+circ(...P(42,-26),6*s,'#d9768b',8*s)+poly([P(20,-40),P(30,-52),P(34,-38)],'#d9768b')+circ(...P(30,-33),2.3*s,C.ink)+'</g>'};
const pumpkin=(x,y,r,cls='')=>`<g class="${cls}">`+circ(x,y,r,C.orange,r*.82)+circ(x,y,r*.5,'#f29a4c',r*.82)+strip(x,y-r*.75,x+r*.2,y-r*1.2,r*.28,C.green)+'</g>';
const ship=(x,y,s=1)=>poly([[x-60*s,y-20*s],[x+60*s,y-20*s],[x+44*s,y+12*s],[x-44*s,y+12*s]],WOOD)+strip(x,y-20*s,x,y-100*s,5*s,WOOD2)+poly([[x-34*s,y-92*s],[x+34*s,y-92*s],[x+40*s,y-40*s],[x-40*s,y-40*s]],C.white);
