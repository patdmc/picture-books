({
  bg: CUT.bg,
  tap(S){S.n<1?S.n++:go(1,1)},
  draw(S){const got=S.n>0;
    return got?dev(250,470,2.7,DEVS[0],{m:'happy',look:1,hand:[385,352],hand2:[375,292],lean:2})+hot('Turn the page',giftCard(370,216,-3,'pop'))
        +(CAST==='cutout'?dev(250,470,2.7,DEVS[0],{m:'happy',look:1,hand:[385,352],hand2:[375,292],lean:2,only:'near'}):'')
      :dev(250,470,2.7,DEVS[0],{m:'wow',look:1})+arm(300)+hot('Give the Dev a metric',giftCard(440,170,-3))},
})
