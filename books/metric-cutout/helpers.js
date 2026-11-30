const pen=cutWords;
/* ---------- metric-cutout: the 2020 paper, pen and cream cards ---------- */
const CUT={bg:'#c9c8d0',card:'#eef0dd',tag:'#e8b200',ribbon:'#f57586'};
/* the metric as a present: a cream card with a tag and a crossed ribbon. (x,y) is its top left corner. */
function giftCard(x,y,rot=-3,cls=''){return `<g class="${cls}"><g transform="translate(${x},${y}) rotate(${rot})">`
  +poly([[0,2],[250,-3],[253,168],[3,172]],CUT.card)+pen(40,96,'success_rate: 0.931',24,-2)
  +poly([[126,16],[142,28],[116,62],[104,50]],CUT.ribbon)+poly([[128,28],[140,14],[188,52],[172,56]],CUT.ribbon)+heart(134,4,2.1,CUT.ribbon)
  +`<g transform="translate(-18,8) rotate(-14)">`+poly([[0,0],[76,2],[75,46],[1,47]],CUT.tag)+pen(38,30,'To: Dev',19,0,'middle')+`</g></g></g>`}
/* the success_rate line, as drawn in 2020 */
const RATE=[.35,.58,.52,.56,.47,.5,.45,.55,.48,.57,.75,.56,.46,.45,.53,.5,.58,.64,.56,.55,.42,.2,.52,.62,.72,.7];
function rateCard(x,y,w,hh,drawn){const X=i=>x+18+i*(w-30)/(RATE.length-1),Y=v=>y+hh*.78-v*hh*.5;
  return poly([[x,y+2],[x+w-1,y-1],[x+w+2,y+hh],[x+2,y+hh+2]],CUT.card)+(drawn?`<path class="draw" d="M${RATE.map((v,i)=>f(X(i))+','+f(Y(v))).join('L')}" fill="none" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`+pen(X(10)+12,Y(.75)-10,'success_rate',22,-4):pen(x+w/2,y+hh/2+8,'success_rate: 0.931',24,-2,'middle'))}
