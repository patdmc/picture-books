({
  bg: '#27303b', dark: true,
  // the stage shows this until the 3D world has loaded (or if it cannot run here)
  draw(S){return `<text x="400" y="250" text-anchor="middle" font-size="20" fill="#e8e0cc">Unfolding the park…</text>`},
  // Old Faithful erupts every 40 seconds here (every ~102 minutes in the park), shown far taller than life so it reads
  world: paperWorld({terrain:YELLOWSTONE_TERRAIN, exaggerate:2.2,
    levels:Array.from({length:14},(_,i)=>1600+i*150),
    palette:[[1600,'#cbbf8f'],[2000,'#a9b77d'],[2300,'#7f9e63'],[2700,'#5f7f50'],[2950,'#8e8a78'],[3200,'#b9b5a8'],[3400,'#f1f0ea']],
    forest:{from:2150,to:2850,count:2600},
    landmarks:YELLOWSTONE_PLACES.map(p=>({...p,r:p.name==='Yellowstone Lake'||p.name==='Lamar Valley'?22:9})),
    geysers:YELLOWSTONE_PLACES.filter(p=>p.name==='Old Faithful').map(p=>({...p,every:40,lasts:9,height:1.8})),
    // Yellowstone Lake's surface is at 2,357 m (Wikipedia, "Yellowstone Lake")
    water:YELLOWSTONE_PLACES.filter(p=>p.name==='Yellowstone Lake').map(p=>({...p,level:2357})),
    day:{at:.17,rate:1/240}}),
})
