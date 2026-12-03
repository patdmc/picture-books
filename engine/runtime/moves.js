/* ---------- moves: scripts for puppets on a 3D grid ----------
   The stage is a grid: x runs across (0 to 16 at the front), y runs up from the ground, z runs away from the reader.
   z=0 is the primary depth, where a square is 50 stage units; further squares shrink toward the horizon.
     const G=stageGrid({horizon:230}), box=G.prop(8,0,()=>...), a=G.puppet(DEVS[0],{x:8,z:30});   // a Dev, or a colour for an agent: G.puppet(C.teal,{...})
     a.run(5,0).wait(1).jump(8,2).say('Ship it!');
     return G.cast(a,box)                                    // a scene's play(S); drawn far to near
   Each call adds a clip to the puppet's own timeline and returns the puppet. Nothing plays: a.at(t) is the puppet's
   state t seconds in, a.end how long it lasts. The same t always gives the same picture. Places are in squares, times
   in seconds. Movement is in joints, in the puppet's own units, so a move works at any size and for anyone: hand,
   hand2, foot, foot2 are [x,y] from the ground point, lean and tilt are degrees, dy drops the body while the feet
   stay down. The page plays it at 12 pictures a second, like stop motion.
     walk(x,z) run(x,z)   jump(x,y,z)   fly(x,y,z,s)   wait(s)   pose(name,s)   mood(m)   look(-1|0|1)   wave(n)   point(x,y)   say(text,s)
     G.camera() is one more script: pan(x,s) slides sideways, dolly(z,s) moves in, wait(s), after(other). Everything on
     the grid shifts by its own depth, so puppets and scenery always share one move.
     after(other)   wait for the other puppet's script so far, so two puppets can take turns
   z is optional: left out, a puppet stays at its depth. */
const GRID=50;
function stageGrid(o={}){const hz=o.horizon===undefined?230:o.horizon,front=o.front||474,eye=o.eye||9;
  let cam={x:0,z:0},camera=null;
  const k=z=>eye/Math.max(.5,eye+z-cam.z),seen=z=>eye+z-cam.z>2,at=(x,y,z=0)=>[400+(x-8-cam.x)*GRID*k(z),hz+(front-hz)*k(z)-y*GRID*k(z)];
  const G={k,at,horizon:hz,
    puppet:(who,p)=>puppet(who,p,G),
    /* anything else on the stage: draw() draws it at full size with (0,0) its ground point */
    camera(){let clips=[],end=0,last={x:0,z:0};const add=(dur,to)=>{const from=last;clips.push({t0:end,dur,from,to});end+=dur;last=to;return me};
      const me={pan:(x,sec=2)=>add(sec,{...last,x}),dolly:(z,sec=2)=>add(sec,{...last,z}),wait:(sec=1)=>add(sec,last),after:o=>o.end>end?me.wait(o.end-end):me,get end(){return end},
        at(t){for(const c of clips)if(t<c.t0+c.dur){const u=moveEase(clamp((t-c.t0)/c.dur,0,1));return {x:c.from.x+(c.to.x-c.from.x)*u,z:c.from.z+(c.to.z-c.from.z)*u}}return last}};
      return camera=me},
    prop:(x,z,draw,y=0)=>({z:()=>z,end:0,draw(){const [X,Y]=at(x,y,z);return `<g transform="translate(${f(X)},${f(Y)}) scale(${f2(k(z))})">${draw()}</g>`}}),
    cast:(...ps)=>({end:Math.max(0,camera?camera.end:0,...ps.map(p=>p.end)),draw:t=>{cam=camera?camera.at(t):{x:0,z:0};return ps.filter(p=>seen(p.z(t))).map((p,i)=>[p.z(t),i,p]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).map(([,,p])=>p.draw(t)).join('')}}),
    /* the grid itself, for laying out a scene */
    lines(zs=[0,2,5,10,20,40]){let d='';for(let x=-16;x<=32;x+=2){const a=at(x,0,0),b=at(x,0,200);d+=`M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}`}
      for(const z of zs){const y=at(0,0,z)[1];d+=`M0,${f(y)}H800`}return `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="1" opacity=".25"/>`}};
  return G}
const MOVE_REST={turn:0,gait:false,dy:0,lean:0,tilt:0,hand:[34,-54],hand2:[-34,-54],foot:[14,0],foot2:[-14,0]};
const MOVE_POSES={
  stand:{},
  cheer:{hand:[44,-120],hand2:[-44,-120],lean:-3},
  slump:{hand:[25,-47],hand2:[-21,-47],lean:5,tilt:9,dy:2},
  think:{hand:[12,-96],hand2:[-28,-52],tilt:-7},
  hips:{hand:[27,-58],hand2:[-27,-58]},
  panic:{hand:[24,-124],hand2:[-24,-124],lean:-4,tilt:-5},
};
/* the gaits: p counts cycles (two steps each), d is the way the puppet goes, 0 toward or away from the reader.
   stride is the ground a cycle covers, so the feet keep up with the body. Side on, a foot sweeps back along the ground
   and swings forward in the air, the arms opposite; from the front, legs lift by shortening. */
function moveStride(p,d,g){const a=p*6.2832,c=Math.cos(a),q=Math.sin(a),lift=v=>-Math.max(0,v)*g.lift;
  if(d)return {turn:d,y:-Math.abs(c)*g.bob,lean:d*g.lean,tilt:-d*g.lean*.35,
    foot:[d*c*g.reach,lift(-q)],foot2:[-d*c*g.reach,lift(q)],
    hand:[d*(3-c*g.swing),-g.hands-Math.max(0,-c)*g.swing*.5],hand2:[d*(3+c*g.swing),-g.hands-Math.max(0,c)*g.swing*.5]};
  return {gait:true,y:-Math.abs(c)*g.bob,lean:q*g.sway,tilt:-q*g.sway*.5,
    foot:[10,lift(q)],foot2:[-10,lift(-q)],hand:[30-g.tuck,-g.hands+q*g.pump],hand2:[-30+g.tuck,-g.hands-q*g.pump]}}
const MOVE_GAITS={
  walk:{speed:82,stride:74,reach:17,lift:6,bob:2.5,lean:2,sway:2,swing:15,hands:53,tuck:-2,pump:4},
  run:{speed:245,stride:170,reach:27,lift:21,bob:8,lean:11,sway:2.5,swing:21,hands:66,tuck:6,pump:11},
};
/* mouth shapes for talking, picked in a fixed shuffle */
const MOVE_MOUTHS=[{open:0,wide:.9},{open:.35,wide:.8},{open:.7,wide:.6},{open:.2,wide:1.1},{open:.5,wide:.45}];
const MOVE_JOINTS=['dy','lean','tilt','hand','hand2','foot','foot2'];
const moveMix=(a,b,u)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*u):a+(b-a)*u;
const moveEase=u=>u*u*(3-2*u);
/* a snap with a little overshoot, then still */
const moveSnap=u=>u>=1?1:1-Math.pow(1-u,3)*Math.cos(u*4.4);
/* a pose is written facing right; facing left it is mirrored */
function movePose(name,look){if(!MOVE_POSES[name])throw new Error('no pose '+name+' (one of '+Object.keys(MOVE_POSES).join(', ')+')');
  const p={...MOVE_REST,...MOVE_POSES[name]},x=([a,b])=>[-a,b];
  return look<0?{...p,lean:-p.lean,tilt:-p.tilt,hand:x(p.hand2),hand2:x(p.hand),foot:x(p.foot2),foot2:x(p.foot)}:p}
function puppet(who,o,G){
  let clips=[],end=0,last={...MOVE_REST,x:o.x||0,y:o.y||0,z:o.z||0,look:o.look||0,back:false,m:o.m||'happy',said:null,mouth:null};
  const s=o.s||1.6,bot=typeof who==='string',j=bot?.8:1;   // an agent is shorter: its joints and strides are too
  /* f(u,t,from) gives what changes; the joints it names blend in over the first moments, the rest hold */
  const add=(dur,f,finish)=>{const from=last,at=t=>{const u=dur?clamp(t/dur,0,1):1,n=f(u,t,from),st={...from,said:null,mouth:null,...n},k=moveEase(clamp(t/.16,0,1));
      for(const j of MOVE_JOINTS)if(!n.snap)st[j]=moveMix(from[j],st[j],dur>.16?k:1);return st};
    clips.push({t0:end,dur,at});end+=dur;last={...at(dur),said:null,mouth:null,...(finish||{})};delete last.snap;return me};
  /* across the stage a puppet faces where it goes; toward the reader it faces front, away it shows its back */
  const go=(gait,x,z)=>{const M=MOVE_GAITS[gait],x0=last.x,y0=last.y,z0=last.z,z1=z===undefined?z0:z,dx=x-x0,dz=z1-z0,dist=Math.hypot(dx,dz)*GRID,n=Math.max(1,Math.round(dist/(M.stride*s*j)));
    if(dist<1)return me;
    const deep=Math.abs(dz)>Math.abs(dx)*1.2,d=deep?0:Math.sign(dx),face={look:d,back:deep&&dz>0};
    return add(dist/(M.speed*s),u=>{const g=moveStride(u*n,d,M);return {...MOVE_REST,...g,x:x0+dx*u,z:z0+dz*u,y:y0-g.y*s*j/GRID,...face}},{...MOVE_REST,x,z:z1,y:y0,...face})};
  const ease=(dur,joints,extra={})=>add(dur,(u,t,from)=>{const e=moveSnap(clamp(t/.4,0,1)),n={...extra,snap:true};for(const j of MOVE_JOINTS)if(j in joints)n[j]=moveMix(from[j],joints[j],e);return n});
  const local=(X,Y)=>[(X-last.x)*GRID/s/j,-(Y-last.y)*GRID/s/j];
  const me={
    walk:(x,z)=>go('walk',x,z),run:(x,z)=>go('run',x,z),
    wait:(sec=1)=>add(sec,()=>({})),
    look:l=>add(0,()=>({look:l,back:false})),mood:m=>add(0,()=>({m})),
    pose:(name,sec=.6)=>ease(sec,movePose(name,last.look),{back:false}),
    point:(X,Y,sec=.6)=>{const p=local(X,Y);return ease(sec,p[0]<0?{hand2:p}:{hand:p})},
    wave:(n=3)=>add(n*.45,u=>({hand:[38+Math.sin(u*n*6.2832)*9,-122],tilt:Math.sin(u*n*6.2832)*3}),{...MOVE_REST}),
    say:(text,sec)=>add(sec||Math.max(1.2,text.length*.075),(u,t)=>({said:text,mouth:u>.85?MOVE_MOUTHS[0]:MOVE_MOUTHS[Math.abs(Math.round(h(Math.floor(t*8),text.length,3)*97))%MOVE_MOUTHS.length],tilt:last0(t)})),
    jump(X,Y=0,Z){const x0=last.x,y0=last.y,z0=last.z,z1=Z===undefined?z0:Z,up=Math.max(.6,Y-y0+.5)*Math.max(1,s*.75),d=X<x0?-1:X>x0?1:0,air=.5+Math.hypot(X-x0,z1-z0)/18+up*.06,
        peak=Math.max(0,up-(Y-y0)/2),crouch={dy:13,lean:d*7,hand:[26,-42],hand2:[-26,-42]};
      add(.24,()=>({...MOVE_REST,...crouch,look:d||last.look}));
      add(air,u=>({...MOVE_REST,x:x0+(X-x0)*u,z:z0+(z1-z0)*u,y:y0+(Y-y0)*u+4*peak*u*(1-u),hand:[44,-116],hand2:[-44,-116],lean:d*5,foot:[19,-10-Math.sin(u*3.1416)*9],foot2:[-19,-10-Math.sin(u*3.1416)*9]}));
      add(.18,()=>({...MOVE_REST,...crouch,lean:0,x:X,y:Y,z:z1}),{x:X,y:Y,z:z1});
      return ease(.4,{...MOVE_REST})},
    /* carried through the air (a ladder, a rope, a zip line): both hands up holding on, legs swinging, eased start and stop */
    fly(X,Y,Z,sec=1.5){const x0=last.x,y0=last.y,z0=last.z,z1=Z===undefined?z0:Z;
      return add(sec,(u,t)=>{const e=moveEase(u),w=Math.sin(t*5);return {...MOVE_REST,x:x0+(X-x0)*e,y:y0+(Y-y0)*e,z:z0+(z1-z0)*e,back:false,
        hand:[9,-124],hand2:[-5,-125],foot:[12+w*7,-6],foot2:[-8-w*7,-3],lean:w*2,tilt:w*3}})},
    after(other){return other.end>end?me.wait(other.end-end):me},
    get end(){return end},
    at(t){if(!clips.length||t<=0)return clips.length?clips[0].at(0):last;for(const c of clips)if(t<c.t0+c.dur)return c.at(t-c.t0);return last},
    z:t=>me.at(t).z,
    draw(t){const a=me.at(t),[gx,gy]=G.at(a.x,a.y,a.z),q=s*G.k(a.z),P=([x,y])=>[gx+x*q*j,gy+y*q*j];
      const g=(bot?agent:dev)(gx,gy+a.dy*q*j,q,who,{m:a.m,look:a.look,back:a.back,pose:'happy',turn:a.turn,gait:a.gait,lean:a.lean,tilt:a.tilt,hand:P([a.hand[0],a.hand[1]+a.dy]),hand2:P([a.hand2[0],a.hand2[1]+a.dy]),foot:P(a.foot),foot2:P(a.foot2),...(o.wear?{wear:o.wear}:{}),...(a.mouth?{face:a.mouth}:{})});
      return g+(a.said?say(clamp(gx-(a.look<0?-1:1)*64,130,670),Math.max(46,gy-196*q*j),a.said,{tx:gx,ty:gy-146*q*j}):'')},
  };
  const last0=t=>Math.sin(Math.floor(t*5)*2.1)*2.5;
  return me}
