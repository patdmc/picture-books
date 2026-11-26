/* ---------- worlds: scenes wider than the page, played by a camera ----------
   A page's scene fits its 800x500 frame and moves on clocks. A world is the same scene (sheets at depths, baked with
   `render --layers`) with some layers repeating sideways forever, so a camera can travel through it:
     - a tiled layer repeats every `period` stage units. Its sheet is drawn periodic (whole-number waves, things placed
       modulo the period) across period + blend units; the bake is that strip. Torn edges and paper washes are not
       periodic, so the player cross-fades the strip's last `blend` units into its first and the seam never shows.
     - a wrapped layer (the sky's clouds) is already a whole number of tiles; the player only wraps its offset.
     - parallax: how far a layer slides per unit the camera moves. A depth z (cm from the back wall) gives
       (eye - front) / (eye - z): the nearest layer moves with the camera, the far ones less, the sky not at all.
   rollingHills(o) builds one: bands of hills on the day sky. playWorld(canvas, page, scene) plays it in a browser. */

const worldParallax=(z,front,eye)=>clamp((eye-front)/(eye-z),0,1);

/* a band's top edge: a few whole waves per period, so the edge at x and x + period is the same */
function waveY(x,P,base,amp,waves,seed){let y=0,tot=0;
  waves.forEach((k,i)=>{const w=1/(1+i*.7);tot+=w;y+=w*Math.sin(2*Math.PI*k*x/P+seed*(1.7+i*2.1))});return base-amp*y/tot}

/* rolling hills on the day sky.
   o.period: stage units before the land repeats; o.blend: how much of the strip is cross-faded at the seam;
   o.bands: far to near, { z, y (mean top), amp, waves: [whole waves per period], col, trees: {n, r, col, trunk} };
   o.eye: the camera's depth for parallax (cm, nearer than every band); o.horizon, o.sky: for daySky. */
function rollingHills(o={}){
  const P=o.period??2400,B=o.blend??400,H=o.horizon??250,eye=o.eye??4.2,X0=-200,X1=P+B+200;
  const bands=o.bands||[
    // far to near: paler and bluer with distance (the air between), taller and rounder as they come close
    {z:1.2,y:H+18,amp:22,waves:[3,5],col:'#c6d6d2',torn:.4},
    {z:1.7,y:H+58,amp:34,waves:[2,5],col:'#adc7a8',torn:.5,trees:{n:10,r:9,col:'#8eae8a'}},
    {z:2.2,y:H+112,amp:46,waves:[3,4],col:'#90b684',torn:.55},
    {z:2.7,y:H+178,amp:56,waves:[2,5,7],col:'#73a262',torn:.6,trees:{n:7,r:17,col:'#4c7a47',trunk:'#5c4a36'}},
    {z:3.2,y:H+262,amp:62,waves:[3,4,6],col:'#55883f',torn:.65,trees:{n:3,r:30,col:'#386433',trunk:'#4e3d2c'}}];
  const SKY=daySky({horizon:H,...(o.sky||{})}),front=Math.max(...bands.map(b=>b.z));
  const ids=bands.map((b,i)=>b.id||'hills'+i);
  function bandSheet(b,i){const seed=i*3.1+1,top=x=>waveY(x,P,b.y,b.amp,b.waves,seed);
    const pts=[[X0,720]];for(let x=X0;x<=X1;x+=20)pts.push([x,top(x)]);pts.push([X1,720],[(X0+X1)/2,740]);
    let svg=`<path d="${smoothD(pts)}" fill="${b.col}"/>`;
    if(b.trees){const T=b.trees,r=T.r;let crowns='',trunks='';
      for(let j=0;j<T.n;j++){const x0=(j+.5+.35*h(j,i,1))/T.n*P,s=.75+.35*Math.abs(h(j,i,2));   // placed modulo the period
        for(let m=-1;m<=1;m++){const x=x0+m*P;if(x<X0+r*2||x>X1-r*2)continue;
          const g=top(x)+r*.4;   // planted a little below the ridge, so the trunk's foot is hidden
          if(T.trunk)trunks+=dRect(x-r*.12*s,g-r*1.1*s,r*.24*s,r*1.2*s);
          crowns+=dCirc(x,g-r*1.6*s,r*s)+dCirc(x-r*.55*s,g-r*1.2*s,r*.7*s)+dCirc(x+r*.6*s,g-r*1.25*s,r*.65*s)}}
      if(trunks)svg+=`<path d="${trunks}" fill="${T.trunk}"/>`;
      svg+=`<path d="${crowns}" fill="${T.col}"/>`}
    let hi=1e9;for(let x=0;x<=P;x+=10)hi=Math.min(hi,top(x));
    return {sheet:{id:ids[i],z:b.z,svg,torn:b.torn??.5},region:[0,Math.floor(hi-(b.trees?b.trees.r*3:0)-40),P+B,560]}}
  const built=bands.map(bandSheet);
  const sheets=()=>[...SKY.sheets(),...built.map(x=>x.sheet)];
  // the sky's lights stand at points on the stage, which light a strip three frames wide unevenly; a sun lights it all
  // alike, from where the sky's light stands, so the hills tile
  const frame=t=>{const F=SKY.frame(t);F.lights=F.lights.map(L=>({...L,type:'sun',energy:L.energy*(o.sunK??2.2)}));return F};
  const L=SKY.layers;
  const layers={hours:o.hours||[0,.17,.22,.27,.5,.74],scale:1.25,clocks:{...L.clocks},moves:{...L.moves},once:{...L.once},shadowless:[...L.shadowless],
    regions:{...L.regions,...Object.fromEntries(built.map(x=>[x.sheet.id,x.region]))}};
  const world={tiles:Object.fromEntries(bands.map((b,i)=>[ids[i],{period:P,blend:B,parallax:worldParallax(b.z,front,eye)}])),
    wrap:Object.fromEntries((o.sky?.clouds??['cloudsFar','cloudsNear']).map((c,i)=>[c.id||c,{period:1800,parallax:.04+.04*i}]))};
  const live=()=>liveScene(sheets(),frame,{veil:t=>.62*SKY.night(t)+.18*(1-SKY.day(t))});
  return {sky:SKY,sheets,frame,layers,world,live,draw:(page,clocks)=>renderedLayers(page,layers,clocks)||live(),
    blender:{size:[1200,750],lens:200,focus:o.focus??2.5,samples:48,paper:'watercolour',sheets,frame,layers}}}

/* ---------- the player ----------
   playWorld(canvas, page, scene, opts) draws a world's layer bake (RENDERS[page + '-layers']) every frame. The day
   clock picks the light (each layer cross-fades between its two nearest hours), the other clocks drive the sky's own
   moves, and the camera slides the tiled and wrapped layers by their parallax. Returns a handle with the live state:
     { cam: {x, v}, clocks: {day: {at, rate}, ...}, stop() }   cam.x in stage units, cam.v in stage units a second */
function playWorld(canvas,page,scene,opts={}){
  const r=RENDERS[page+'-layers'];if(!r)throw new Error(`${page} has no layer bake: picture-book render <book> ${page} --layers`);
  const spec=scene.layers,W=scene.world||{tiles:{},wrap:{}},dir=page+'-layers',S=r.scale,H=r.hours;
  const src=file=>(RENDER_DATA&&RENDER_DATA[dir+'/'+file])||RENDER_BASE+dir+'/'+file;
  const clocks={};for(const k of new Set([...Object.keys(spec.clocks||{}),...Object.keys(opts.clocks||{})]))clocks[k]={rate:0,at:0,...(spec.clocks||{})[k],...(opts.clocks||{})[k]};
  if(!clocks.day)clocks.day={rate:0,at:.2};
  const state={cam:{x:0,v:opts.speed??60},clocks,ready:false};
  const load=file=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(new Error('missing '+file));im.src=src(file)});
  // a seamless tile from a strip of period + blend units: the first `blend` units become a cross-fade from the strip's
  // end (which continues the tile's end) to its start
  function tile(im,t){const Pw=Math.round(t.period*S),Bw=Math.round(t.blend*S),hh=im.height,c=document.createElement('canvas');c.width=Pw;c.height=hh;
    const x=c.getContext('2d');x.drawImage(im,0,0);
    const part=(sx,fromA,toA)=>{const p=document.createElement('canvas');p.width=Bw;p.height=hh;const q=p.getContext('2d');q.drawImage(im,-sx,0);
      const g=q.createLinearGradient(0,0,Bw,0);g.addColorStop(0,`rgba(0,0,0,${fromA})`);g.addColorStop(1,`rgba(0,0,0,${toA})`);
      q.globalCompositeOperation='destination-in';q.fillStyle=g;q.fillRect(0,0,Bw,hh);return p};
    const a=part(0,0,1),b=part(Pw,1,0);x.clearRect(0,0,Bw,hh);x.globalCompositeOperation='lighter';x.drawImage(a,0,0);x.drawImage(b,0,0);return c}
  const layers=r.layers.map(L=>({...L,mv:(spec.moves||{})[L.id]||null,tile:W.tiles[L.id]||null,wrap:W.wrap[L.id]||null,pics:[]}));
  const ready=Promise.all(layers.map(async L=>{const ims=await Promise.all(L.files.map(load));L.pics=L.tile?ims.map(im=>tile(im,L.tile)):ims}))
    .then(()=>{state.ready=true});
  // the hour pictures' opacities, stacked in order (as renderedLayers does): each the share of the weight so far
  const ops=t=>{t=((t%1)+1)%1;const n=H.length,w=H.map(()=>0);let i=H.findIndex(hh=>hh>t);
    if(i<=0){const a=H[n-1],b=H[0]+1,u=((t<H[0]?t+1:t)-a)/(b-a);w[n-1]=1-u;w[0]=u}else{const u=(t-H[i-1])/(H[i]-H[i-1]);w[i-1]=1-u;w[i]=u}
    let sum=0;return w.map(x=>{sum+=x;return x&&sum?x/sum:0})};
  const mod=(a,n)=>((a%n)+n)%n,ctx=canvas.getContext('2d');let last=0,raf=0,time=0;
  function draw(now){const dt=last?Math.min(.1,(now-last)/1000):0;last=now;time+=dt;
    for(const c of Object.values(clocks))c.at=mod(c.at+(c.rate||0)*dt,1);
    state.cam.x+=state.cam.v*dt;
    const k=canvas.width/800;ctx.setTransform(k,0,0,k,0,0);ctx.clearRect(0,0,800,500);
    if(state.ready){const o=ops(clocks.day.at);
      for(const L of layers){const [x0,y0,x1,y1]=L.region,ck=clocks[L.mv?.clock||'day']||clocks.day,sp=L.mv?.speed||1;
        const m=L.mv?L.mv.move(mod(ck.at*sp,1)):{},alphas=L.pics.length===1?[1]:o;
        ctx.save();ctx.globalAlpha=m.opacity??1;
        const pics=()=>L.pics.forEach((p,i)=>{if(alphas[i]<.002)return;const g=ctx.globalAlpha;ctx.globalAlpha=g*alphas[i];
          if(L.tile){const P=L.tile.period,off=mod(state.cam.x*L.tile.parallax-(m.dx||0),P);
            for(let x=x0-off;x<800+60;x+=P)if(x+P>-60)ctx.drawImage(p,x,y0+(m.dy||0),P,y1-y0)}
          else ctx.drawImage(p,x0,y0,x1-x0,y1-y0);
          ctx.globalAlpha=g});
        if(L.wrap){const shift=-mod(-((m.dx||0)-state.cam.x*L.wrap.parallax),L.wrap.period);ctx.translate(shift,m.dy||0);pics()}
        else if(L.tile)pics();
        else{const [px,py]=L.mv?.pivot||[0,0];ctx.translate(px+(m.dx||0),py+(m.dy||0));ctx.rotate((m.rot||0)*Math.PI/180);ctx.translate(-px,-py);pics()}
        ctx.restore()}}
    raf=requestAnimationFrame(draw)}
  raf=requestAnimationFrame(draw);
  state.loaded=ready;state.stop=()=>cancelAnimationFrame(raf);return state}
