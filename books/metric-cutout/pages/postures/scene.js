({
  bg: CUT.bg,
  draw(S){const M=['happy','flat','worry','wow','sleep'];
    return hot('Change the pose',M.map((m,i)=>dev(90+i*155,430,1.75,DEVS[0],{m,look:1,up:S.n%3===1,up2:S.n%3===2})).join(''))+M.map((m,i)=>pen(90+i*155,474,m,24,0,'middle')).join('')},
})
