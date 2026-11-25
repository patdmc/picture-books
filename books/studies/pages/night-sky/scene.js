({
  bg: '#34458c', dark: true,
  tap(S){S.t=((S.t??0)+.25)%1.0001},
  drag(S,x){S.t=clamp((x-70)/660,0,1)},
  draw(S){const t=S.t??0;return nightSky(t)+slider(t,'Push in')},
})
