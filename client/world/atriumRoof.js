// Atrium glazing and suspended steelwork. Approximate modules from the public
// hall photo at meijiyasuda-v.jp/theme/village/assets/img/about/photo-atrium.jpg.
// The span follows the walls. All lower cables stay clear of the occupied floors.
export function atriumRoof({box,quad,surface},{x0,x1,z0,z1,h}){
 const width=x1-x0,span=z1-z0,xm=(x0+x1)*.5,zm=(z0+z1)*.5;
 const bays=Math.max(3,Math.round(width/7.65)),pitch=width/bays;
 const panels=8,steel=0xffffff;
 // One atlas for the whole ceiling, so there is one continuous, diffuse sky.
 // Direct light, edge shadows, the frit and reflected frames are baked in.
 const glazing=surface('my-atrium-sky-'+bays,2048,640,(g,w,H,r,R)=>{
  const a=w/(bays*4),b=H/(panels*2);
  const sky=g.createLinearGradient(0,0,w*.1,H);
  ['#829eb1','#9ac4dc','#d0e5ee','#b7d9eb','#7395ac'].forEach((v,i)=>sky.addColorStop(i*.25,v));
  r(0,0,w,H,sky);
  for(let i=0;i<30;i++){
   const x=R()*w,y=R()*H,rad=w*(.035+R()*.13);
   const light=g.createRadialGradient(x,y,0,x,y,rad);
   light.addColorStop(0,'#fffffe7a');light.addColorStop(1,'#ffffff00');
   r(x-rad,y-rad,rad*2,rad*2,light)
  }
  // The adjacent wall shades one edge, while a diffuse sun patch picks
  // out the central panes. Keep the highlights behind the mullions.
  const veil=g.createLinearGradient(0,0,w*.37,H*.74);
  veil.addColorStop(0,'#607f9488');veil.addColorStop(.58,'#66879a2b');
  veil.addColorStop(.82,'#f8fcff80');veil.addColorStop(1,'#ffffff00');
  r(0,0,w,H,veil);
  const glow=g.createRadialGradient(w*.58,H*.41,20,w*.58,H*.41,w*.23);
  glow.addColorStop(0,'#fffef3ff');glow.addColorStop(.28,'#fffef4ce');
  glow.addColorStop(1,'#fffef900');r(0,0,w,H,glow);
  // Transparent striping near the bearings and a fine, diffusing ceramic frit.
  for(let j=0;j<panels*2;j++)for(let i=0;i<bays*4;i++){
   const x=i*a,y=j*b;
   r(x,y,a,b,R()>.43?'#9bc2da15':'#ffffff41');
   if(j<3||j>12)for(let n=0;n<8;n++)r(x,y+n*b/8,a,2.4,'#f9fffbb8');
   r(x,y,a,1.6,'#a4b3bb');r(x,y+1.6,a,1.45,'#fafcff');
   r(x,y,1.4,b,'#8398aa');r(x+1.4,y,1.3,b,'#f4fbff');
   if(i%4===0||i%4===3)r(x+(i%4===0?0:a-9),y,9,b,'#46657b23')
  }
  const edge=g.createLinearGradient(0,0,0,H);
  for(const [t,c] of [[0,'#34567589'],[.15,'#8297ae00'],[.84,'#718ea900'],[1,'#38587378']])edge.addColorStop(t,c);
  r(0,0,w,H,edge)
 });
 const exterior=surface('my-atrium-glass',512,256,(g,w,H,r,R)=>{
  const f=g.createLinearGradient(0,0,65,H);
  f.addColorStop(0,'#869faf');f.addColorStop(.6,'#51819a');f.addColorStop(1,'#294958');
  r(0,0,w,H,f);
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
   r(i*64,j*64,64,64,R()>.45?'#a7c9e329':'#26495929');
   r(i*64,j*64,2,64,'#1b3a49');r(i*64,j*64,64,2,'#314755');
   r(i*64+2,j*64,1.3,64,'#d5e0e9')
  }
 });
 // Two opaque, oppositely wound panes prevent alpha sorting through the
 // adjacent tower. The view from above has cooler glass and raised seams.
 quad([x0,h,z0],[x1,h,z0],[x1,h,z1],[x0,h,z1],steel,glazing);
 quad([x0,h+.07,z1],[x1,h+.07,z1],[x1,h+.07,z0],[x0,h+.07,z0],steel,exterior,bays/2,panels/2);

 // Open-ended tubes meet inside sockets. Face tones keep the slim wires
 // legible against the sky in both the software renderer and WebGL.
 const white=surface('my-roof-steel',4,4,(g,w,H,r)=>r(0,0,w,H,'#ffffff'));
 const enamel=[0xacb9bf,0xc7d0d4,0x85969d,0x829399,0xd5e1e4,0xffffff,0xeaf1f5,0xcadadc];
 const bright=[0xe6edf0,0xffffff,0x8699a6,0xaebdc6];
 const wire=[0x485764,0x657580,0x3b4f60,0xa0bbc4];
 function tube(A,B,r,tones){
  const [x,y,z]=A,dx=B[0]-x,dy=B[1]-y,dz=B[2]-z,L=Math.hypot(dx,dy,dz);
  // Construct radial axes orthogonal to the tube.
  const f=Math.hypot(dx,dz);
  const ax=f?-dz/f:1,az=f?dx/f:0,bx=dy*az/L,by=(dz*ax-dx*az)/L,bz=-dy*ax/L;
  let a,b;
  for(let i=0;i<=tones.length;i++){
   const t=(i+.5)*Math.PI*2/tones.length,c=Math.cos(t)*r,s=Math.sin(t)*r;
   const X=x+c*ax+s*bx,Y=y+s*by,Z=z+c*az+s*bz;
   const p=[X,Y,Z],q=[X+dx,Y+dy,Z+dz];
   if(i)quad(a,p,q,b,tones[i-1],white);
   a=p;b=q
  }
 }
 // Edge channels and metal glazing bars are visible both inside and outside.
 for(const z of [z0,z1]){
  box(xm,h-.31,z,width,.74,.39,0xc0ced4);
  box(xm,h-.71,z,width,.095,.67,0xacb7ba);
  box(xm,h-.47,z+(z===z0?.21:-.21),width,.058,.06,0xe8f2f0,white)
 }
 for(const x of [x0,x1]){
  box(x,h-.29,zm,.24,.79,span,0x96a3a8);
  box(x,h-.69,zm,.43,.089,span,0x606e78)
 }
 for(let j=1;j<panels;j++){
  const z=z0+span*j/panels;
  box(xm,h-.044,z,width,.242,.094,0xbdcbd2);
  // Longitudinal girders with dark webs and silvery flanges at quarter spans.
  if(j===2||j===6){
   box(xm,h-.315,z,width,.44,.143,0x425463);
   box(xm,h-.537,z,width,.059,.367,0x6d7f89);
   box(xm,h-.47,z,width,.027,.17,0xb6cad2,white)
  }
 }
 for(let j=1;j<bays*4;j++){
  const x=x0+j*pitch/4;
  box(x,h-.055,zm,j%4?.09:.24,.296,span,0xc1d0d5)
 }
 for(let i=0;i<=bays;i++){
  // Set the end trusses back within the edge channels.
  const x=x0+i*pitch+(i===0?.62:i===bays?-.62:0);
  const next=x0+(i+1)*pitch-(i+1===bays?.62:0);
  const foot=t=>[x,h-.78-2.25*4*t*(1-t),z0+span*t];
  const head=(t,d=0)=>[x+d,h-.413,z0+span*t];
  // A pair of white top chords sits on the wall seats. Alternating spatial
  // diagonals connect it to the bowed lower tension member.
  for(const k of [-1,1]){
   tube(head(0,k*.31),head(1,k*.31),.136,enamel);
   box(x,h-.59,zm+k*(span*.5-.24),1.04,.62,.56,0xc5cfd5);
   box(x,h-.95,zm+k*(span*.5-.24),1.21,.11,.67,0x91a1aa)
  }
  for(let j=0;j<=panels;j++){
   const t=j/panels,p=foot(t),q=head(t);
   tube(head(t,-.37),head(t,.37),.089,bright);
   if(j<panels)tube(p,foot((j+1)/panels),.094,wire);
   if(j===0||j===panels)continue;
   tube(p,q,.072,bright);
   // Brushed steel sockets around the feet of the longer struts.
   if(j%2===0)tube(p,[x,p[1]+.32,p[2]],.11,enamel);
   for(const k of [-1,1]){
    tube(p,head(t+k/panels,(j%2?1:-1)*k*.31),.043,wire)
   }
   box(x,p[1]+.022,p[2],.235,.18,.25,0xa0acb2);
   box(x,q[1]+.145,q[2],.17,.32,.15,0xccd3d4)
  }
  if(i===bays)continue;
  for(const t of [.25,.5,.75]){
   const p=foot(t);
   tube(p,[next,p[1],p[2]],.041,wire)
  }
  // Lateral bracing at the perimeter bays avoids a dense grid over the hall.
  if(i===0||i===bays-1||i===Math.floor(bays/2)){
   for(const t of [0,.5]){
    for(const k of [0,.5])tube(head(t+k),head(t+.5-k,next-x),.053,wire)
   }
  }
 }
}
