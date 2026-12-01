/* the reader’s Dev is the Dev, here too */
cutStar();
/* the near arm, over the thing it holds. Only the cutout cast has hands. */
const heldBy=(...a)=>CAST==='cutout'?dev(a[0],a[1],a[2],a[3],{...a[4],only:'near'}):'';
/* a pull request with a name on it */
const named=(x,y,w,t,cls='',col=C.ink)=>`<g class="${cls}">`+box(x,y,w,64,C.white)+strip(x+14,y+50,x+w*.6,y+50,5,C.green)+cutWords(x+w/2,y+33,t,24,-1,'middle')+'</g>';
/* a paper mug */
const mug=(x,y)=>circ(x+34,y+20,14,C.white)+circ(x+34,y+20,7,C.brown)+box(x,y,34,40,C.white)+heart(x+17,y+21,.55,C.red);
/* a light bulb with rays */
const bulb=(x,y,on)=>(on?[0,1,2,3,4,5,6].map(i=>{const a=3.35+i*.42;return poly([[x+Math.cos(a-.09)*62,y+Math.sin(a-.09)*62],[x+Math.cos(a)*88,y+Math.sin(a)*88],[x+Math.cos(a+.09)*62,y+Math.sin(a+.09)*62]],C.orange,'pop')}).join(''):'')+box(x-21,y+42,42,30,C.dgrey)+circ(x,y,50,on?C.yellow:C.grey);
