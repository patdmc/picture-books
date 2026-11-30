/* Data for the graphs and the indicator light. */
const V1=[.2,.35,.3,.5,.45,.7,.6,.8], V2=[.25,.4,.33,.55,.48,.78,.6,.9,.7];
const Lv=i=>clamp(.5+.28*Math.sin(i*1.3)+.14*h(i,2,7),.08,.95);
const LIGHT=[C.lime,C.yellow,C.red];
/* the metric as a present: a cream card with a tag and a crossed ribbon. (x,y) is its top left corner. */
function giftCard(x,y,k=1,rot=-3,label='success_rate: 0.931',cls=''){return `<g class="${cls}"><g transform="translate(${x},${y}) rotate(${rot}) scale(${k})">`
  +poly([[0,2],[250,-3],[253,168],[3,172]],'#eef0dd')+cutWords(125,100,label,24,-2,'middle')
  +poly([[126,16],[142,28],[116,62],[104,50]],'#f57586')+poly([[128,28],[140,14],[188,52],[172,56]],'#f57586')+heart(134,4,2.1,'#f57586')
  +`<g transform="translate(-18,8) rotate(-14)">`+poly([[0,0],[76,2],[75,46],[1,47]],'#e8b200')+cutWords(38,30,'To: Dev',19,0,'middle')+`</g></g></g>`}
/* the reader’s Dev is the Dev */
cutStar();
/* hands are for the cutout cast; any other cast ignores them. heldBy draws the near arm over what it holds. */
const heldBy=(...a)=>CAST==='cutout'?dev(a[0],a[1],a[2],a[3],{...a[4],only:'near'}):'';
