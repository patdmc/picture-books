({
  bg: '#efe8da',
  // eight windows onto the coast's layer bake, each with its day clock held at a different hour
  draw(S){const hours=[['Noon',0],['Afternoon',.15],['Golden hour',.2],['Sunset',.235],['Dusk',.29],['Midnight',.5],['First light',.69],['Dawn',.745]];
    const W=184,Hh=115,gx=12,gy=34,x0=(800-4*W-3*gx)/2,y0=(500-2*Hh-gy-26)/2;
    return hours.map(([name,at],i)=>{const x=x0+(i%4)*(W+gx),y=y0+Math.floor(i/4)*(Hh+gy);
      const view=renderedLayers('coast',COAST_LAYERS,{day:{at}});
      return `<rect x="${x-3}" y="${y-3}" width="${W+6}" height="${Hh+6}" fill="#fbf8f1"/>`
        +`<svg x="${x}" y="${y}" width="${W}" height="${Hh}" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice">${view||coastLive()}</svg>`
        +`<text x="${x+W/2}" y="${y+Hh+21}" text-anchor="middle" font-size="15" fill="#4a4036">${name}</text>`}).join('')},
})
