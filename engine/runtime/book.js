/* ---------- the book ---------- */
const $=id=>document.getElementById(id),stage=$('stage'),art=$('art'),sheet=$('sheet');
let idx=0,drag=null,dragTap=null,moved=false,swipe=null,enterT=0;
/* style and cast: ?style= and ?cast= win, then the page's own, then the book's, then paper */
let Q;try{Q=new URLSearchParams(location.search)}catch(_){Q=new URLSearchParams()}
function dress(sc){const st=Q.get('style')||sc.style||BOOK.style;STYLE=STYLES.includes(st)?st:'paper';useCast(Q.get('cast')||sc.cast||BOOK.cast);
  try{document.documentElement.dataset.style=STYLE;document.documentElement.dataset.cast=CAST}catch(_){}}
/* a world page (sc.world = {mount(host,S), unmount()}) gets a layer of its own over the stage, for a live 3D scene
   (see engine/runtime/world.js); the stage's SVG stays underneath, drawn as usual, as its fallback and its frame */
let WORLD=null;
function worldFor(sc){if(WORLD&&WORLD.sc===sc)return;if(WORLD){try{WORLD.sc.world.unmount()}catch(_){}WORLD.host.remove();WORLD=null}
  if(!sc.world)return;const host=document.createElement('div');host.className='world';sheet.insertBefore(host,stage.nextSibling);
  ['pointerdown','pointermove','pointerup','wheel','click'].forEach(t=>host.addEventListener(t,e=>e.stopPropagation()));   // the world's own drags are not page swipes
  try{sc.world.mount(host,S);WORLD={sc,host}}catch(e){host.remove();console.warn('world did not start',e)}}
function render(enter,focusKey){const sc=SC[idx];dress(sc);if(enter)worldFor(sc);
  art.innerHTML=`<rect width="800" height="500" fill="${sc.bg}"/>`+(STYLE==='embroidery'?'<rect width="800" height="500" fill="url(#linen)"/>':'')+sc.draw(S)+(sc.play?'<g id="actors"></g>':'');
  if(enter&&typeof requestAnimationFrame!=='undefined')ENTRY=settle();
  if(sc.play)act(sc,enter&&ENTRY);else{ACT.tok++;if(ACT.raf){cancelAnimationFrame(ACT.raf);ACT.raf=0}}
  if(enter){$('cap').textContent=sc.cap;$('hint').textContent=sc.hint;
    $('count').textContent=idx?`page ${idx} of ${SC.length-1}`:'cover';$('prev').disabled=!idx;
    $('next').setAttribute('aria-label',idx===SC.length-1?'Start the story again':'Next page');snips(sc.commands);sources(sc.sources);
    art.querySelectorAll('.pc,.knot').forEach((e,i)=>e.style.setProperty('--i',i));
    stage.classList.add('entering');clearTimeout(enterT);enterT=setTimeout(()=>stage.classList.remove('entering'),1600)}
  else stage.classList.remove('entering');
  if(focusKey){const e=art.querySelector(`[data-tap="${focusKey}"]`);if(e)e.focus()}}
/* cheat sheet: a page whose lines.js has commands:[{cmd,note}] lists them under the caption, each with a copy button */
function copyText(s){if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(s).catch(()=>copyOld(s));return Promise.resolve(copyOld(s))}
function copyOld(s){const t=document.createElement('textarea');t.value=s;t.setAttribute('readonly','');t.style.cssText='position:fixed;opacity:0;top:0;left:0';
  document.body.appendChild(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}t.remove();if(!ok)throw new Error('copy blocked')}
/* bibliography: a page whose lines.js has sources:[{text,url,for}] lists them under the caption as links (https only) */
function sources(list){const ol=$('sources');ol.textContent='';ol.hidden=!(list&&list.length);if(ol.hidden)return;
  for(const {text,url,for:what} of list){const li=document.createElement('li');
    if(what){const b=document.createElement('b');b.textContent=what+': ';li.appendChild(b)}
    const t=document.createElement(/^https:\/\//.test(url||'')?'a':'span');t.textContent=text;if(t.tagName==='A'){t.href=url;t.target='_blank';t.rel='noopener noreferrer'}
    li.appendChild(t);ol.appendChild(li)}}
function snips(list){const ul=$('snips');ul.textContent='';ul.hidden=!(list&&list.length);if(ul.hidden)return;
  for(const {cmd,note} of list){const li=document.createElement('li'),code=document.createElement('code'),b=document.createElement('button');
    if(note){const p=document.createElement('span');p.className='note';p.textContent=note;li.appendChild(p)}
    code.textContent=cmd;b.type='button';b.textContent='Copy';b.setAttribute('aria-label','Copy '+cmd);
    b.addEventListener('click',()=>{let t;copyText(cmd).then(()=>{b.textContent='Copied';b.classList.add('done')},()=>{b.textContent='Select it';const r=document.createRange();r.selectNodeContents(code);const sel=getSelection();sel.removeAllRanges();sel.addRange(r)})
      .finally(()=>{clearTimeout(t);t=setTimeout(()=>{b.textContent='Copy';b.classList.remove('done')},1500)})});
    li.append(code,b);ul.appendChild(li)}}
/* a page that has just opened settles before its puppets move: the fonts and the page's pictures are in, and the pieces
   have finished laying themselves down (.entering fades every new .pc in, so a puppet redrawn during it would flicker).
   It never waits more than 4 seconds. Resolves true if the page is still the one that asked. */
let ENTRY=null,entryTok=0;
function settle(){const tok=++entryTok,wait=ms=>new Promise(r=>setTimeout(r,ms));
  const pics=[...art.querySelectorAll('image')].map(e=>e.getAttribute('href')).filter(Boolean).map(src=>{const i=new Image();i.src=src;return (i.decode?i.decode():Promise.resolve()).catch(()=>{})});
  let fonts=null;try{fonts=document.fonts&&document.fonts.ready.catch(()=>{})}catch(_){}
  return Promise.race([Promise.all([...pics,fonts,wait(1600)]),wait(4000)]).then(()=>tok===entryTok)}
/* play(S): a scene's puppets and their scripts ({draw(t),end}, see moves.js). A tap that changes S starts them again.
   Opening a page, they stand at their first picture until the page has settled; a tap starts them straight away. */
const ACT={raf:0,tok:0};
function act(sc,ready){if(typeof requestAnimationFrame==='undefined')return;cancelAnimationFrame(ACT.raf);const tok=++ACT.tok,cast=sc.play(S),g=$('actors');let t0=0,shown=-1;
  let still=false;try{still=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(_){}
  const show=t=>{g.innerHTML=cast.draw(t)};
  if(still)return show(cast.end);
  show(0);const step=now=>{if(!g.isConnected||tok!==ACT.tok)return;t0=t0||now;const k=Math.floor((now-t0)/1000*12);if(k!==shown){shown=k;show(k/12)}
    if(k/12<=cast.end)ACT.raf=requestAnimationFrame(step)};
  const begin=()=>{if(tok===ACT.tok&&g.isConnected){stage.classList.remove('entering');ACT.raf=requestAnimationFrame(step)}};
  ready?ready.then(ok=>ok&&begin()):begin()}
function go(i,dir){if(i<0)return;idx=i>=SC.length?(SC[1].once?2:1):i;   /* once: a page the story skips when it comes round again */
  S={n:0};
  sheet.classList.remove('turnN','turnP');void sheet.offsetWidth;sheet.classList.add(dir<0?'turnP':'turnN');render(true)}
function tap(key,kb){const sc=SC[idx];sc.tap?sc.tap(S,key):S.n++;if(SC[idx]===sc)render(false,kb&&key)}

stage.addEventListener('click',e=>{if(moved){moved=false;return}const t=e.target.closest('[data-tap]');if(t)tap(t.dataset.tap)});
stage.addEventListener('keydown',e=>{const t=e.target.closest('[data-tap]');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();tap(t.dataset.tap,true)}});
stage.addEventListener('pointerdown',e=>{moved=false;const dg=e.target.closest('[data-drag]');if(dg){drag=dg.dataset.drag||'t';dragTap=dg.dataset.tap;try{stage.setPointerCapture(e.pointerId)}catch(_){}}else swipe={x:e.clientX,y:e.clientY}});
stage.addEventListener('pointermove',e=>{if(!drag)return;const r=stage.getBoundingClientRect();moved=true;S.n=1;
  SC[idx].drag(S,(e.clientX-r.left)/r.width*800,(e.clientY-r.top)/r.height*500,drag);render(false)});
const end=e=>{if(drag&&!moved&&e.type==='pointerup'&&dragTap){moved=true;tap(dragTap)}   // a press that never moved is a tap: capture sends its click to the stage, so it is handled here
  if(swipe&&e.type==='pointerup'){const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5){moved=true;go(idx+(dx<0?1:-1),dx<0?1:-1);setTimeout(()=>moved=false,50)}}drag=null;swipe=null};
stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
$('next').addEventListener('click',()=>go(idx+1,1));$('prev').addEventListener('click',()=>go(idx-1,-1));
document.addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(idx+1,1);else if(e.key==='ArrowLeft')go(idx-1,-1)});

/* ?page=N opens that page (the editor's preview uses it) */
const start=d=>{idx=clamp((Q.has('page')?+Q.get('page'):(d&&d.idx))|0,0,SC.length-1);S={n:0};render(true)};
try{window.claude?.hot?.snapshot?.(()=>({idx}))}catch(_){}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
