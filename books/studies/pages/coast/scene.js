({
  bg: '#9fd0ee',
  draw(S){return rendered('coast')||coastLive()},
  // 16 seconds a day at 12 frames a second; eight waves arrive in that time
  blender:{play:'loop', frames:192, fps:12, size:[1200,750], lens:200, focus:3, samples:48, paper:'watercolour',
    sheets:()=>coastSheets(), frame:t=>coastFrame(t)},
})
