// Bay Road, 9 × 5 m. Original abstract glass for the model, no image assets.
// Scale and panel framing: https://creare-art.com/artworks/aw100001/
export function creationGlass(texture){
 return texture(1440,800,(rect,text,grad,disc,g)=>{
  g.scale(1.6,1.6);
  const ink='#100f1b',gold='#ffcf18',ice='#ffffdf',red='#ef3e1b',jade='#00c388',blue='#296efa';
  rect(0,0,900,500,grad(0,0,890,190,'#221750','#1a3482','#15152e','#702219','#122e4f'));
  g.lineJoin='round';g.strokeStyle=ink;
  // Bent, tapering bands with a second seam inside the larger pieces.
  function shard(x,y,angle,length,bend,width,c){
   g.save();g.translate(x,y);g.rotate(angle);
   const a=.27*length,b=.73*length;
   const curve=d=>g.bezierCurveTo(a,bend+d,b,d-bend,length,0);
   g.beginPath();g.moveTo(0,0);curve(width);
   g.bezierCurveTo(b,-bend-width,a,bend-width,0,0);
   g.fillStyle=c;g.fill();g.lineWidth=5;g.stroke();
   g.beginPath();g.moveTo(0,0);curve(width*.37);g.bezierCurveTo(b,-bend,a,bend,0,0);
   g.fillStyle='#ffffe364';g.fill();g.lineWidth=2;g.stroke();g.restore()
  }
  function fan(x,y,angle,len,bend,width,colors){
   colors.forEach((c,i)=>{
    const t=i-(colors.length-1)/2;
    shard(x,y,angle+t*.225,len*(1-.035*t*t),bend+13*t,width,c)
   })
  }
  fan(103,318,-1,394,104,74,[gold,jade,blue,'#cb2fae',ink,ice]);
  fan(789,265,-2.03,382,-60,60,[red,gold,jade,ice,'#fb8921',blue]);
  fan(376,315,2.98,419,123,92,[gold,'#e53199','#8b39be',blue,ink,'#ef6b31']);
  fan(517,253,.73,455,-130,85,[gold,red,ice,jade,blue,gold]);
  fan(370,219,1.88,377,63,66,[jade,ice,blue,gold,red]);
  fan(451,206,-.53,365,128,58,[blue,'#9235ca',ice,gold,red]);
  fan(380,156,-1.46,218,44,43,[blue,jade,red,ice]);
  fan(809,327,-.65,220,-31,48,[jade,'#b4e335',red,gold]);
  fan(388,354,1.2,188,-51,42,[red,blue,jade]);
  shard(201,388,-1.25,205,50,45,gold);
  shard(16,482,-1,210,22,32,ice);
  shard(720,361,2.45,207,-25,39,'#ce31a0');
  // Rosettes of different sizes break up the longer sweeps.
  for(const [x,y,r,c,n] of [[133,219,69,gold,6],[278,129,55,'#ff64b0',4],[447,267,101,gold,10],[681,124,54,ice,5],[825,350,59,'#cdf447',7]]){
   disc(x,y,r,ink);
   for(let j=0;j<n;j++){
    const angle=(j+.15)*Math.PI*2/n;
    shard(x,y,angle,r*(.9+.15*Math.sin(j)),.27*r,1.6*r/n,j%4===2?ice:c)
   }
   disc(x,y,r*.16,ink);disc(x,y,r*.09,ice)
  }
  // Split the flowing colours into uneven panes of varying translucency.
  let seed=1972;
  const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const tints=['#03041e50','#fffdb329','#34183a2a','#faffff38','#330c115f','#648eff25'];
  let prev;
  for(let j=-1;j<=21;j++){
   const row=Array.from({length:38},(_,i)=>[26*i-28+19*rand(),25*j+18*rand()]);
   if(prev)for(let i=1;i<row.length;i++){
    g.beginPath();
    for(const p of [prev[i-1],prev[i],row[i],row[i-1]])g.lineTo(...p);
    g.closePath();g.fillStyle=tints[Math.floor(rand()*tints.length)];g.fill();
    if(rand()<.31){g.moveTo(...prev[i-1]);g.lineTo(...row[i])}
    g.lineWidth=.55+rand()*.72;g.stroke()
   }
   prev=row
  }
  for(let i=0;i<=9;i++)rect(i*100-4,0,8,500,'#0a090f');
  for(let j=0;j<=5;j++)rect(0,j*100-4,900,8,'#0a090f')
 })
}
