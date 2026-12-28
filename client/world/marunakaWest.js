// The two offices share their brick module, but step back independently on
// the WALK side. Coordinates are local to the block, with Z increasing south.
export function marunakaWest({box,beam,quad,solid,surface,door,glass,label}, {north,south}){
 const white=0xffffff,bronze=0x433b38,edge=0x9a8875;
 const brick=surface('marunaka-fireclay',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#533835');
  for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16){
   const k=Math.round((R()-.5)*17);
   r(x+1,y+1,15,15,'rgb('+(132+k)+','+(86+k)+','+(74+k)+')');
   r(x+1,y+1,15,1,'#fff8e02c');r(x+15,y+2,1,14,'#431c132f')
  }
  for(let i=0;i<5000;i++)r(R()*w,R()*h,1+R()*2,1,R()<.5?'#36191220':'#ffe9d825')
 },true);
 const hedge=surface('marunaka-clipped',256,128,(g,w,h,r,R)=>{
  r(0,0,w,h,'#223822');
  for(let i=0;i<4200;i++){
   const x=R()*w,y=R()*h;
   r(x,y,2+R()*6,2+R()*4,['#556d31','#3b5029','#829841','#344827','#1b3521','#536832'][Math.floor(6*R())])
  }
 },true);
 const mitsui=surface('marunaka-mitsui',512,96,(g,w,h,r)=>{
  r(0,0,w,h,'#322d29');g.textAlign='center';g.fillStyle='#ebd8b4';
  g.font='44px "Yu Mincho", "Noto Serif CJK JP",serif';g.fillText('丸の内三井ビルディング',w/2,52,470);
  g.font='17px Georgia,serif';g.fillText('MARUNOUCHI  MITSUI  BUILDING',w/2,82)
 });
 // Working in facade coordinates lets the window reveals, sills and doors
 // all follow the surveyed skew. u runs left to right as seen from outside.
 function facade([x,z],[X,Z],count,side,kishimoto){
  const len=Math.hypot(X-x,Z-z),dx=(X-x)/len,dz=(Z-z)/len;
  const angle=Math.atan2(-dz,dx),step=len/count;
  const p=(u,y,v=0)=>[x+dx*u-dz*v,y,z+dz*u+dx*v];
  const face=(a,b,l,h,v,c,m,U,V,u=0,t=0)=>
   quad(p(a,l,v),p(b,l,v),p(b,h,v),p(a,h,v),c,m,U,V,u,t);
  const tile=(a,b,l,h,v=0,c=white)=>face(a,b,l,h,v,c,brick,(b-a)/3.2,(h-l)/3.2,a/3.2,l/3.2);
  const jamb=(a,l,h,v,w,col)=>quad(p(a,l,v),p(a,l,w),p(a,h,w),p(a,h,v),col);
  const ledge=(a,b,y,v,w,col)=>quad(p(a,y,v),p(b,y,v),p(b,y,w),p(a,y,w),col);
  const lane=side==='lane',street=side==='street',end=side==='end';
  const entry=lane?(z-(kishimoto?14.3:-30.8))/-dz:len/2;
  const width=lane?(kishimoto?8.8:7.4):7.2;
  const front=lane||street;
  const base=7.6,dy=3.7,top=base+9*dy;
  if(side==='joint'){tile(0,len,.1,top+2.42);return}
  // Continuous strips of returns give every office window real depth
  // without a separate box per pane. Keep the end service cores blind.
  face(0,len,base,top,-.39,0xa1afb6,glass('bronze'),count/8,9/4,0,.013);
  for(let i=0;i<=count;i++){
   const t=i*step,d=i%2?.39:.57,a=Math.max(0,t-d),b=Math.min(len,t+d);
   tile(a,b,base,top);
   jamb(a,base,top,-.4,0,0x6b4237);jamb(b,base,top,0,-.4,0x5c392e)
  }
  for(let j=0;j<9;j++){
   const y=base+j*dy;
   tile(0,len,y,y+1.23,-.045,0xefe9e4);
   ledge(0,len,y+1.23,-.045,-.4,0x947469);
   ledge(0,len,y,-.4,-.045,0x50352f)
  }
  // Louvered attic under the parapet.
  ledge(0,len,top,-.42,0,0x49302b);
  tile(0,len,top,top+.82);
  face(0,len,top+.82,top+1.86,0,0x393536);
  for(let i=0;i<count;i++)tile(i*step,i*step+.52,top+.82,top+1.86);
  tile(0,len,top+1.86,top+2.31);
  face(0,len,top+2.31,top+2.42,0,bronze);
  // Tall base piers. Each half of the outside corner has its own return.
  const blind=lane||end;
  const serviceLeft=lane?kishimoto:!kishimoto;
  const a=serviceLeft?0:len-step*2,b=a+step*2;
  if(blind){
   const sill=lane?3.04:6.86,cap=base+2*dy;
   const outer=serviceLeft?a-.14:b+.14,inner=serviceLeft?b:a;
   tile(Math.min(inner,outer),Math.max(inner,outer),sill,cap,.14);
   jamb(inner,sill,cap,serviceLeft?.14:0,serviceLeft?0:.14,0x673f35);
   ledge(a,b,cap,.14,-.06,0x876159);
   if(end){
    // Narrow recessed slit between the long blind return and the end pier.
    const c=serviceLeft?a+2.55:b-2.55;
    tile(a,c-1,.1,6.86);tile(c+1,b,.1,6.86);
    jamb(c-1,.1,6.86,0,-.73,0x694137);jamb(c+1,.1,6.86,-.73,0,0x694137);
    ledge(c-1,c+1,6.86,-.73,0,0x53322a);
    face(c-1,c+1,.1,6.86,-.73,0x867f78,glass('bronze'),.25,.5);
    face(c-1,c+1,2.53,6.86,-.69,0x372d2b);
    face(c-.45,c+.45,4.02,6.08,-.67,0x817768);
    ledge(a,b,6.86,0,.14,0x53322a)
   }
   if(lane){
    jamb(serviceLeft?a:b,3.04,6.86,serviceLeft?0:.14,serviceLeft?.14:0,0x694137);
    face(a,b,.1,3.04,-.24,0x232423);
    ledge(a,b,3.04,-.24,.14,0x463631);
    jamb(a,.1,3.04,0,-.24,bronze);jamb(b,.1,3.04,-.24,0,bronze);
    const n=Math.round((b-a)/.153);
    for(let i=0;i<n;i++){
     const u=a+i*(b-a)/n;
     face(u,u+.059,.17,3.04,0,0x585653);
     jamb(u,.17,3.04,-.19,0,0x3e3e3e);jamb(u+.059,.17,3.04,0,-.19,0x343737)
    }
   }
  }
  const from=blind&&serviceLeft?b:0,to=blind&&!serviceLeft?a:len;
  if(front){
   tile(from,entry-width/2,.1,.47,0,0xbfb6b0);
   tile(entry+width/2,to,.1,.47,0,0xbfb6b0)
  }else tile(from,to,.1,.47,0,0xbfb6b0);
  tile(0,len,6.86,base);
  ledge(0,len,6.86,-.5,0,0x57392d);
  function bays(start,stop){
   const n=Math.max(1,Math.round((stop-start)/(2*step))),pitch=(stop-start)/n;
   for(let i=0;i<n;i++){
    const q=start+i*pitch,r=q+pitch;
    const t=(r-q)*(street?.25:.16);
    tile(q,q+t,.47,6.86);tile(r-t,r,.47,6.86);
    ledge(q+t,r-t,.47,0,-.48,0x916c5c);
    jamb(q+t,.47,6.86,0,-.48,0x74483c);jamb(r-t,.47,6.86,-.48,0,0x6a4236);
    face(q+t,r-t,.47,6.86,-.48,0xabaa9e,glass('bronze'),.42,.5);
    face(q+t,r-t,3.38,3.61,-.46,bronze);
    face(q+t,r-t,3.61,3.655,-.46,edge)
   }
  }
  if(front){
   const left=entry-width/2,right=entry+width/2;
   bays(from,left);bays(right,to);
   jamb(left,.1,6.86,0,-.49,bronze);jamb(right,.1,6.86,-.49,0,bronze);
   face(left,right,.1,6.86,-.49,0xc7c2b9,glass('retail'),1.5,1);
   const [u,,v]=p(entry,0,-.41);
   door(u,v,angle,3.73,3.24);
   // Suspended green glass canopy, cross bars and diagonal stays.
   const reach=lane?2.25:1.6;
   ledge(left,right,4.08,reach,-.48,0x658988);
   ledge(left,right,4.055,-.48,reach,0x8baba4);
   face(left,right,4,4.14,reach,0x344849);
   for(let i=0;i<=6;i++){
    const q=left+i*width/6;
    beam(p(q,4.03,-.47),p(q,4.03,reach),.095,0x354340);
    if(i%2)beam(p(q,4.11,reach-.16),p(q,6.44,-.42),.044,edge)
   }
   face(left,right,3.36,3.94,-.3,bronze);
   if(kishimoto)label(10,...p(entry,3.65,-.29),3.18,.58,angle);
   else face(entry-1.58,entry+1.58,3.36,3.94,-.29,white,mitsui)
  }else bays(from,to);
  if(street){
   for(const [s,t] of [[.6,entry-width/2-.2],[entry+width/2+.2,len-.6]]){
    face(s,t,.08,.26,.85,0x89847b);
    face(s,t,.26,.88,.85,0xdedddc,hedge,(t-s)/1.7,1);
    quad(p(s,.88,.85),p(t,.88,.85),p(t,.88,0),p(s,.88,0),white,hedge,(t-s)/1.7,1);
    for(const q of [s,t]){
     const v=q===s?0:.85,w=.85-v;
     quad(p(q,.1,v),p(q,.1,w),p(q,.88,w),p(q,.88,v),0xadb496,hedge,.5,1)
    }
   }
  }
 }
 function office(N,S,w0,w1,e0,e1,isSouth){
  const nw=[w0,N],ne=[e0,N],sw=[w1,S],se=[e1,S];
  const bays=isSouth?16:10;
  facade(se,ne,bays,'lane',isSouth);
  facade(nw,sw,bays,'street',isSouth);
  facade(sw,se,10,isSouth?'end':'joint',isSouth);
  facade(ne,nw,10,isSouth?'joint':'end',isSouth);
  const roof=([x,z])=>[x,43.32,z];
  quad(roof(sw),roof(se),roof(ne),roof(nw),0x87817b);
  const x=(w0+w1+e0+e1)/4,z=(N+S)/2,d=(S-N)*.61;
  const height=isSouth?6.18:5.48;
  box(x,43.32+height/2,z,23,height,d,white,brick,3.2,3.2);
  box(x,43.32+height,z,23.3,.18,d+.32,0x645e55);
  for(const k of [-1,1])box(x+k*13,44.2,z,2.3,1.76,d*.82,0x767778);
  // Short collider slices keep the taper from eating into either pavement.
  for(let i=0;i<bays;i++){
   const f=(i+.5)/bays,Z=N+f*(S-N);
   const hedge=Math.abs(Z-z)>4?.81:0;
   const a=w0+(w1-w0)*f-hedge,b=e0+(e1-e0)*f;
   solid((a+b)/2,Z,b-a,(S-N)/bays)
  }
 }
 office(north,-14,-42.74,-43.55,-.45,-1.25,false);
 office(-14,south,-43.58,-44.69,-2.3,-4.25,true)
}
