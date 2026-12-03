/* ---------- puppet-moves: a stage for each move ---------- */
const MV={bg:'#c9c8d0',ground:'#b9d3a0',far:'#c3d8cf',tag:'#e8b200'};
/* the ground from the horizon down, and the "again" button every page has */
const mvGround=(hz=215,fill=MV.ground)=>poly([[-5,hz],[805,hz],[805,505],[-5,505]],fill);
const mvAgain=()=>hot('Play it again',box(678,18,104,42,MV.tag)+cutWords(730,47,'again',27,-2,'middle'));
/* the move's name, pinned top left like a card */
const mvLabel=s=>box(18,18,Math.max(120,s.length*15+36),46,'#eef0dd')+cutWords(36,50,s,28,-2);
/* props on the grid */
const mvCrate=(G,x,z=0,w=150,hh=100)=>G.prop(x,z,()=>box(-w/2,-hh,w,hh,C.kraft)+strip(0,-hh,0,0,9,C.brown));
const mvTree=(G,x,z)=>G.prop(x,z,()=>box(-14,-120,28,120,C.brown)+circ(0,-190,95,C.green)+circ(-46,-150,54,C.lime));
