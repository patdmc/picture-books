({
  bg: '#dfeae6',
  play(){
    const G=stageGrid({horizon:225,front:462}),cam=G.camera(),a=G.puppet(DEVS[0],{x:6,z:38,s:1.35}),b=G.puppet(DEVS[2],{x:21.2,z:3,s:1.35,look:-1});
    // further is paler, so depth reads in the colour too
    const tint=(hex,z)=>{const n=parseInt(hex.slice(1),16),u=clamp(z/46,0,.78),q=[223,234,230];return '#'+[16,8,0].map((b,i)=>Math.round(((n>>b)&255)*(1-u)+q[i]*u).toString(16).padStart(2,'0')).join('')};
    const one=s=>`<g class="layer d1">${s}</g>`;
    const tree=(x,z,i)=>G.prop(x,z,()=>one(poly([[-20,4],[-13,-330],[13,-330],[22,4]],tint('#7a5238',z))+[0,1,2].map(j=>poly([[-120+j*22+h(i,j,1)*8,-120-j*92],[h(i,j,2)*12,-285-j*92],[120-j*22+h(i,j,3)*8,-120-j*92],[40,-132-j*92],[0,-118-j*92],[-44,-132-j*92]],tint(j%2?'#3f7d4a':'#34693f',z))).join('')));
    const fern=(x,z,i)=>G.prop(x,z,()=>one([-2,-1,0,1,2].map(j=>poly([[-5,2],[j*24+h(i,j,1)*5,-62+Math.abs(j)*13],[6,2]],tint(j%2?'#5f9a45':'#78b050',z))).join('')));
    const rock=(x,z,i)=>G.prop(x,z,()=>one(poly([[-52,4],[-40,-26],[-8,-40+h(i,1,1)*6],[34,-28],[52,4]],tint('#8d8f88',z))));
    const P=[];
    [[-9,40],[2,42],[11,44],[22,40],[33,43],[-5,30],[13,31],[25,29],[36,32],[-1,21],[10.5,22],[19,20],[30,22],[2.2,13],[15,14],[25,12],[-3,8],[9.5,7],[18.5,6],[27,8],[1,3],[22.8,2],[30,3]].forEach(([x,z],i)=>P.push(tree(x,z,i)));
    for(let i=0;i<26;i++){const x=-6+i*1.6+h(i,5,1)*.8,z=3+Math.abs(h(i,6,2))*26;P.push(i%5?fern(x,z,i):rock(x,z,i))}
    [[-1,-2.4],[4.6,-2],[12,-2.6],[17.5,-2.1],[24,-2.5]].forEach(([x,z],i)=>P.push(fern(x,z,i+40)));
    a.run(4.5,16).run(6.5,4).run(5,0).wait(.3).wave(2);
    cam.after(a).wait(.2).pan(9,4.2);
    a.walk(12,0).wait(.1).look(1);
    b.after(a).walk(19,1).say('There you are!');
    a.after(b).mood('wow').jump(13.5,0).mood('happy').pose('cheer',1.2);
    b.after(a).pose('cheer',1);
    return G.cast(a,b,...P)},
  draw(S){return poly([[-5,225],[120,208],[300,222],[470,204],[640,220],[805,206],[805,260],[-5,260]],'#c3d8cf')+poly([[-5,230],[805,230],[805,505],[-5,505]],'#b9d3a0')+hot('Play it again',box(678,18,104,42,CUT.tag)+cutWords(730,47,'again',27,-2,'middle'))},
})
