({
  bg: '#e9dcbe',
  tap(S){S.t=((S.t??0)+.1)%1.0001},
  drag(S,x){S.t=clamp((x-70)/660,0,1)},
  draw(S){const t=S.t??.45;return waveCam(t)+slider(t,'Move along the sea')},
})
