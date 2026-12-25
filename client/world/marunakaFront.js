// West side of the Marunouchi Naka-dori Building. The service bays at the
// two ends flank the walk. Their ramps stop at the edge of the pedestrian model.
const W=0xffffff,H=Math.PI/2,frame=0x434542;
export function garageEnds({box,panel,solid,surface,face,flutes,windows,opal,paving},L,N,S){
 const stripe=surface('mn-limit-bar',128,64,(g,w,h,r)=>{
  r(0,0,w,h,'#e9bf66');
  for(let i=-1;i<2;i++){
   g.fillStyle='#161713';g.beginPath();g.moveTo(i*w,0);g.lineTo(i*w+64,0);
   g.lineTo(i*w+96,h);g.lineTo(i*w+32,h);g.fill()
  }
 });
 // At street level the ramp falls away into shade. Fade the paving to
 // the service wall without cutting a hole in the underground station.
 const ramp=surface('mn-ramp',384,384,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#333336','#595855','#787773','#8c8984'].forEach((c,i)=>t.addColorStop(i/3,c));
  r(0,0,w,h,t);
  for(let i=0;i<12000;i++)r(R()*w,R()*h,1+R()*3,2,R()<.5?'#2722212d':'#e6e1dd25');
  for(let j=0;j<32;j++)r(0,j*12,w,1.42,'#1a191914');
  for(const u of [.06,.94])r(u*w,0,3,h,'#d4cdbe80')
 });
 for(const end of [-1,1]){
  const south=end>0,z=south?S:N,x=south?L-1.61:L,span=south?4.78:8.56;
  const cx=x+span/2,depth=south?4:6.6,angle=south?0:Math.PI;
  const b=(u,y,d,w,h,l,c,m)=>box(x+u,y,z-d*end,w,h,l,c,m,4.1,1.27);
  const sign=surface(south?'mn-garage-out':'mn-garage-in',768,96,(g,w,h,r)=>{
   r(0,0,w,h,'#191d21');r(0,1,w,3,'#6e2929');g.textBaseline='middle';
   if(south){
    g.fillStyle='#c0322c';g.beginPath();g.arc(284,48,34,0,2*Math.PI);g.fill();
    r(256,41,56,13,'#fffdf6')
   }
   g.fillStyle='#f7f5ed';g.font='bold 43px sans-serif';
   g.fillText(south?'進入禁止':'入口　　高さ制限  2.1m',south?338:219,40);
   g.font='19px sans-serif';g.fillText(south?'No Entry':'Entrance          Height limit',south?342:220,75)
  });
  // Treat the two throats differently. The north side carries a clearance bar.
  solid(cx,z-end*depth/2,span+.5,depth);
  b(span/2,1.63,depth,span,3.04,.16,0x242729);
  b(span/2,3.01,depth/2,span,.13,depth,0x424344);
  const a=south?z-depth:z;
  paving(x+.32,a,x+span-.32,a+depth,.239,W,ramp,span-.64,south?depth:-depth);
  // Conduit, low kerbs and lamps remain visible well back from the lintel.
  b(span/2,2.33,depth-.16,span-.67,.095,.12,0x454541);
  for(const u of [1.16,span-1.16]){
   b(u,1.46,depth-.18,.075,2.56,.072,0x444543);
   b(u,.66,depth-.23,.24,.73,.15,0x3e4140);
   for(const y of [.76,.91])b(u,y,depth-.314,.228,.056,.04,0xd3b06f);
   b(u,2.22,depth-.19,.55,.037,.036,W,opal)
  }
  b(span/2,4.02,.27,span,1.91,.67,0xe7e1d6,face);
  b(span/2,2.84,.147,span,.53,.46,0x242425);
  panel(cx,2.84,z+end*.095,Math.min(5.05,span-.42),.48,angle,W,sign);
  for(const side of [0,span]){
   b(side,2.53,depth/2,.68,4.84,depth,0xbebbb5,face);
   b(side,2.53,.1,.88,4.81,.88,0xf6f1e7,face);
   b(side,.416,.1,.92,.5,.92,0xa19c93);
   for(const d of [1.35,depth-1.22]){
    b(side?span-1.09:1.09,2.904,d,1.14,.026,.16,W,opal)
   }
   b(side?span-.37:.37,1.48,depth*.55,.035,.17,depth*.81,0x656662);
   b(side?span-.37:.37,.42,depth*.55,.035,.45,depth*.81,0x444342)
  }
  b(span/2,2.43,1.2,span-.64,.065,.07,frame);
  if(!south)panel(cx,2.436,z+1.159,span-.7,.077,angle,W,stripe,34,1);
  for(const u of [.53,span-.53])b(u,2.71,1.2,.018,.62,.02,frame);
  // Smoke-grey parking beacons on the end posts.
  b(0,2.39,-.435,.28,1.02,.24,0x495257);
  for(let i=0;i<8;i++)b(0,2.69+i*.038,-.456,.294,.033,.25,i%2?0xaf3731:0x912f34);
  b(0,2.13,-.56,.228,.22,.04,0x212324);
  if(south){
   b(0,5.95,0,1.05,2.19,.88,0x453c33);
   for(let i=0;i<14;i++){
    b(0,4.99+i*.15,-.46,1.04,.076,.134,0xb9aa87);
    b(-.521,4.99+i*.15,0,.142,.076,.97,0xb9aa87)
   }
   box(x+.91,6.09,z-.08,1.8,2.48,.35,W,windows,27.8,7.3);
   b(.88,4.81,.07,2.69,.34,.43,0x626667);
   b(.95,7.96,.08,1.63,1.33,.4,W,flutes);
   b(0,7.98,0,1.05,2.04,.9,W,face);
   b(.78,8.87,0,2.54,.44,.91,W,face);
   b(.04,6.14,2.11,.13,2.17,3.44,0x4b555a);
   for(let j=0;j<4;j++)b(-.044,6.14,.74+j*.85,.08,2.16,.074,0x87847e);
   b(.73,6.96,depth/2+.37,1.62,4.13,depth-.64,0xcac4b9,face);
   solid(x+.6,z-6,2.08,4.1);
   b(.75,2.48,6.21,1.82,4.65,4.55,0xddd6ca,face)
  }
 }
}

export function walkFront({box,panel,solid,surface,beam,quad,face,windows,opal},L,N,S,inset){
 const cafe=surface('mn-bistro-window',768,512,(g,w,h,r,R)=>{
  const bg=g.createLinearGradient(0,0,0,h);
  for(const [p,c] of [[0,'#182327'],[.24,'#383a30'],[.56,'#705339'],[1,'#201a19']])bg.addColorStop(p,c);
  r(0,0,w,h,bg);
  for(let j=0;j<3;j++){
   const y=220+j*70;r(0,y,w,8,'#201817');r(0,y,w,2,'#9f794f');
   for(let i=0;i<33;i++){
    const a=i*23+5,b=31+R()*14;
    r(a,y-b,14,b,['#172321','#312422','#32271c'][i%3]);r(a+4,y-b-13,6,14,'#1f201b');
    r(a+1,y-26,12,18,['#d3af7b','#87463b','#a7a091'][i%3])
   }
  }
  for(let i=0;i<5;i++){
   const x=84+155*i,y=125+R()*26;r(x,0,3,y,'#11191a');
   const q=g.createRadialGradient(x,y,3,x,y,110);q.addColorStop(0,'#ffd576d6');q.addColorStop(1,'#ffc16a00');
   r(x-110,y-110,220,220,q);r(x-24,y,48,6,'#fff2be')
  }
  for(let i=0;i<9;i++){r(i*93,0,17,420,'#bce3f41c');r(i*93,0,6,360,'#bfd6e020')}
  r(0,412,w,100,'#342520')
 });
 const lettering=surface('mn-bistro-name',512,90,(g,w,h,r)=>{
  r(0,0,w,h,'#8f292c');g.font='italic 56px Georgia,serif';g.fillStyle='#fff4dc';
  g.textAlign='center';g.fillText('L’Empreinte',w/2,65)
 });
 const G=L+inset,pitch=(S-N)/12;
 for(let j=0;j<12;j++){
  const z=N+(j+.5)*pitch,central=j>=3&&j<9,bistro=j>=5&&j<8;
  const x=central?G:L;
  if(!central)solid(L+inset/2,z,inset,pitch);
  // Garage side walls already close off the corner bays. Continuing the
  // WALK wall across the offset south bay splits the exit in two.
  if(j===11)continue;
  const service=j<2||j===10;
  box(x+.19,2.49,z,.46,4.68,pitch,service?0xdcd5c8:0x928b7e,face,4,1.48);
  if(service){
   box(x-.07,1.82,z,.13,3.27,2.34,0x666761);
   for(const d of [-1,1])box(x-.15,1.72,z+d*.57,.055,3.04,1.1,0x757976);
   for(let i=0;i<10;i++)box(x-.087,3.55+i*.09,z,.145,.054,5.73,frame);
  }else{
   const glass=x-.071;
   panel(glass,2.12,z,pitch-.44,3.83,-H,W,bistro?cafe:windows,bistro?1.4:.36,bistro?1:.5);
   for(let i=0;i<=6;i++)box(glass-.04,2.25,z+(pitch-.42)*(i/6-.5),.115,4.14,.068,frame);
   for(const y of [.32,3.31,4.014])box(glass-.04,y,z,.115,.09,pitch,frame);
   if(bistro){
    const p=(u,y,d)=>[x-d,y,z+u];
    for(const k of [-1,1]){
     const t=k*pitch/4,a=t-pitch/4+.052,b=t+pitch/4-.052;
     const cloth=[p(a,4.32,.16),p(a,3.37,3.68),p(b,3.37,3.68),p(b,4.32,.16)];
     quadAwning(cloth);
     box(x-3.68,3.25,z+t,.068,.26,b-a,0xa12b30);
     panel(x-3.719,3.25,z+t,1.62,.244,-H,W,lettering);
     for(const u of [a+.09,b-.09]){
      beam(p(u,4.25,.11),p(u,3.32,3.66),.052,0xd5c2ac);
      beam(p(u,3.24,.13),p(u,3.53,2.77),.047,0xc9c3ad)
     }
     box(x-.72,3.89,z+t,.19,.07,.29,W,opal)
    }
   }
  }
  if(central){
   const a=z-pitch/2;
   box(G-.22,2.56,a,.72,4.92,.78,0xece4d9,face,4,1.2);
   solid(G-.22,a,.72,.78)
  }
 }
 for(const s of [-1,1]){
  const z=N+(s<0?3:9)*pitch;
  box((L+G)/2,2.5,z,inset+.13,4.66,.34,W,face,4,1.3);
  solid((L+G)/2,z,inset+.13,.34)
 }
 box(G-.72,4.62,0,2.38,.34,pitch*6,0x7a7873);
 function quadAwning([a,b,c,d]){
  quad(a,b,c,d,0xb63933);quad(d,c,b,a,0x8d2223)
 }
}
