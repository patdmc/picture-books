({
  bg: CUT.bg,
  draw(S){const M=['happy','wow','flat','worry','happy','sleep','happy'];
    return hot('Wake the team',DEVS.map((c,i)=>dev(62+i*113,450,1.45,c,{m:S.n%2?'happy':M[i],look:i<4?1:-1,up:S.n%2===1&&i%2===0,up2:S.n%2===1&&i%2===1})).join(''))},
})
