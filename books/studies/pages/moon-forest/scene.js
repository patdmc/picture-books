({
  bg: '#17221c', dark: true,
  tap(S){S.t=((S.t??.5)+.25)%1.0001},
  drag(S,x){S.t=clamp((x-70)/660,0,1)},
  draw(S){const t=S.t??.5,M={x:470,y:205};
    const back=`<rect x="-200" y="-200" width="1200" height="900" fill="#1c2b23"/>`+`<circle cx="${M.x}" cy="${M.y}" r="66" fill="#f4dfa6"/>`+`<circle cx="${M.x}" cy="${M.y}" r="66" fill="none" stroke="#fff3c8" stroke-width="3" opacity=".7"/>`;
    // a few hand-placed trees per sheet: heights vary a lot, gaps let the layers behind show through
    const trees=(list,seed)=>list.map(([x,base,hh],i)=>firD(x,base,hh,seed*17+i)).join('');
    const S1=hillD(318,6,1)+trees([[-120,318,110],[-40,320,90],[60,316,130],[150,320,100],[240,316,120],[330,320,96],[610,318,118],[690,320,92],[780,316,124],[880,320,100]],1);
    const S2=hillD(338,8,2)+trees([[-60,340,170],[90,338,140],[200,342,190],[300,340,150],[400,342,170],[540,340,160],[640,344,200],[740,340,150],[860,342,180]],2);
    const S3=hillD(360,10,3)+trees([[-140,362,220],[20,360,190],[130,364,250],[250,360,200],[560,362,210],[690,366,260],[820,360,200],[940,362,230]],3);
    const S4=hillD(384,10,4)+trees([[-80,386,280],[60,388,240],[180,384,300],[350,388,200],[600,386,230],[720,384,320],[860,388,260]],4);
    const S5=hillD(410,12,5)+trees([[-160,412,340],[-20,410,300],[110,414,360],[640,412,330],[770,410,380],[900,414,320]],5);
    const S6=hillD(440,8,6)+trees([[-120,442,420],[20,446,380],[760,442,410],[890,446,440]],6);
    const ground=hillD(492,26,9,-260,1060);
    // the deer, standing on the near hill, facing right toward the moon
    // the deer: one cut silhouette, standing on the near hill, head up toward the moon
    const deerD=smoothD([[0,0],[1,-18],[3,-30],[0,-38],[4,-46],[14,-50],[40,-50],[52,-52],[57,-60],[58,-72],[62,-80],[66,-80],[70,-76],[76,-75],[73,-70],[67,-68],[64,-58],[62,-50],[60,-40],[58,-30],[57,-16],[58,0],[55,0],[53,-18],[50,-30],[46,-30],[47,-14],[47,0],[44,0],[42,-16],[40,-32],[16,-32],[12,-16],[11,0],[8,0],[7,-16],[6,-30],[4,-18],[3,0]]);
    const antlers='M60,-78 Q56,-92 50,-98 M57,-88 Q52,-90 48,-88 M64,-79 Q70,-94 76,-98 M68,-89 Q73,-90 77,-87';
    const deer=`<g transform="translate(330,470)"><path d="${deerD}" fill="#b89268" filter="url(#deerP)"/><path d="${antlers}" fill="none" stroke="#b89268" stroke-width="2.6" stroke-linecap="round"/></g>`
      +`<filter id="deerP" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="2.5"/><feOffset dx="2" dy="4"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .5 0"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
    const sheets=[S1,S2,S3,S4,S5,S6].map((d,i)=>({z:i+1,d,color:i>3?'#18281e':'#22362a',gap:1.2+i*.35}));
    sheets.push({z:8,d:ground,color:'#121e17',gap:2.8,extra:deer});
    return dio({sheets,light:{x:M.x,y:M.y,z:30,color:'#ffe3a1',glow:.5,reach:420},haze:'#8aa592',hazeAmt:.85,cam:t-.5,camRange:90,zMax:8,back,ambient:'#05100a'})
      +slider(t,'Move the camera')},
})
