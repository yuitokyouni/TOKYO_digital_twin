// OOTEMORI B2, looking south from the plaza. Fit the photo's glass returns,
// lighting and transverse bands inside the existing 6 m x 30 m passage.
export function drawArcade({tools,ink,h,flat,steel}){
 const {box,quad,panel,solid,finish}=tools('OOTEMORI B2 店舗通路',-24,-461);
 const black=0x171414,edge=0x42372a,W=0xffffff;
 const slab=(x,y,z,w,a,d,c=black,m=flat)=>box(x,h+y,z,w,a,d,c,m);
 const stone=ink(512,256,(g,r,t,grad)=>{
  r(0,0,512,256,'#948572');
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
   const s=207+(i*11+j*7)%14;
   r(64*i,64*j,63.4,63.4,'rgb('+s+','+(s-9)+','+(s-29)+')')
  }
  r(0,0,512,256,grad(0,0,512,0,['#281a14bd','#ffe3aa37','#fffcdd1f','#a8997442','#f5d69828','#fff2c455','#2b1e16bb']));
  for(let i=0;i<2000;i++)r((i*89)%512,(i*43.7)%256,1,1,i%3?'#4e3e2428':'#fffdef50');
  for(const y of [0,128]){
   r(0,y,512,12,'#3b312c');
   r(17,y,478,11,grad(17,0,495,0,['#161416','#635349','#292323','#756041','#191818']));
   r(0,y+12,512,1,'#f9e6bf')
  }
 });
 stone.map.name='ote-arcade-floor';
 const roof=ink(512,256,(g,r,t,grad)=>{
  r(0,0,512,256,grad(0,0,512,0,['#96703e','#35261e','#211d16','#151412','#2e271c','#48331f','#846536']));
  for(let i=0;i<7;i++){
   const x=i*76;
   r(x,0,1,256,'#0d0c0c');
   r(x+1,0,74,256,grad(0,0,0,256,['#09080386','#f4d98f15','#0b09068f','#e8be7721','#0605076a']))
  }
  for(const x of [55,117,385,446])for(const y of [11,139])
   r(x,y,x<110||x>400?9:4,83,'#fcc06042')
 });
 const glow=ink(192,64,(g,r,t,grad)=>{
  r(0,0,192,64,grad(0,0,0,64,['#896536','#ffedbe','#fffada','#f6daa0','#8e642c']));
  for(let i=0;i<192;i+=3)r(i,0,1,64,'#ffe4b640')
 });
 // Rendering only. The continuous walk plane remains at h. Keep the floor
 // skin below the metal guidance strip, and the beams above shop signs.
 const y=h+.006,b=h+3.245;
 quad([-3,y,30],[3,y,30],[3,y,0],[-3,y,0],W,stone,1,10);
 quad([-3,b,0],[3,b,0],[3,b,30],[-3,b,30],W,roof,1,10);
 for(let i=0;i<=20;i++){
  const z=.05+i*1.495;
  slab(0,3.12,z,5.35,.174,.083);
  slab(0,3.039,z,5.33,.014,.095,edge)
 }
 // Dark timber between the named windows, with a recessed amber reveal.
 const screen=ink(256,320,(g,r,t,grad)=>{
  r(0,0,256,320,grad(0,0,256,0,['#211918','#47342c','#4c372c','#191517']));
  r(0,0,256,320,grad(0,0,0,320,['#dca65d6a','#71432200','#130d1099']));
  for(let i=0;i<256;i+=6){
   r(i,0,2,320,'#1b171890');r(i+2,0,1,320,'#f6c08838')
  }
  r(21,78,214,164,'#130e0d');r(23,80,210,160,'#ab895c');
  r(25,82,206,156,grad(0,82,0,238,['#ffc576','#6e412d','#231916']));
  for(let i=0;i<9;i++){
   const x=47+i*20,y=190+i*19%27;
   r(x,105,2,y-106,'#473320');
   r(x-6,y-27,14,27,'#cb8e4b');r(x-5,y-26,1,22,'#ffe2af')
  }
  r(25,218,206,4,'#c7986a')
 });
 for(const [side,l,r] of [[1,1.05,4.96],[1,19.04,29.95],[-1,14.54,23.46]]){
  const z=(l+r)/2;
  slab(side*2.88,1.29,z,.22,2.56,r-l,black);
  panel(side*2.75,h+1.295,z,r-l-.08,2.48,-side*Math.PI/2,W,screen,Math.round((r-l)/2.6),1);
  slab(side*2.70,2.49,z,.12,.028,r-l,0xffd58b);
  solid(side*2.87,z,.26,r-l)
 }
 for(const side of [-1,1]){
  const x=side*2.575;
  const atName=z=>side===1?Math.abs(z-12)<2.78:Math.abs(z-7.75)<2.78||Math.abs(z-27)<2.78;
  slab(x,3.175,15,.13,.16,30);
  slab(x,2.586,15,.12,.08,30);
  for(let i=0;i<20;i++){
   const z=.05+(i+.5)*1.495;
   // The projecting fascia frames, but does not mask, the existing name boards.
   if(!atName(z)){
    panel(x,h+2.864,z,1.47,.466,-side*Math.PI/2,W,glow)
   }
   if(!atName(z-.75))slab(x,2.86,z-.75,.11,.53,.059);
   if(i%3===1){
    slab(x,1.275,z-.75,.106,2.55,.079);
    solid(x,z-.75,.106,.079)
   }
  }
 }
 // Fluted amber glazing wraps around both corners. Four short wall sections
 // follow each arc, leaving the 4.08 m central opening clear at its narrowest.
 const glass=ink(256,512,(g,r,t,grad)=>{
  r(0,0,256,512,grad(0,0,256,0,['#513a28','#96703e','#513b26','#765833','#34281d']));
  r(0,0,256,512,grad(0,0,0,512,['#503a2355','#f0c67c7d','#492d1f40','#201710a0']));
  for(let i=0;i<256;i+=3)r(i,0,1,512,'#2a181939');
  for(let i=0;i<64;i++)r(0,i*8,256,1,'#f2cf9440');
  for(const x of [32,71,132,201,209])r(x,155,4,308,'#f5eecc4a');
  r(88,276,101,57,'#ffe0a815')
 });
 for(const side of [-1,1]){
  const at=(a,r,v)=>[side*(3-r*Math.sin(a)),h+v,.96-r*Math.cos(a)];
  for(let i=0;i<12;i++){
   const a=i*Math.PI/24,u=(i+1)*Math.PI/24;
   for(const [v,e,d,c,m] of [[.02,2.6,.93,W,glass],[2.6,3.11,.93,0xf4c683,glow],
    [.01,.083,.96,black,flat],[1.06,1.11,.96,black,flat],[2.56,2.65,.96,black,flat],[3.06,3.23,.96,black,flat]]){
    quad(at(a,d,v),at(u,d,v),at(u,d,e),at(a,d,e),c,m,1/12,1,i/12,0)
   }
   if(i%3===2){
    const [x,,z]=at(u,.96,0),start=at(a-Math.PI/12,.96,0)[2];
    solid((x+3*side)/2,(z+start)/2,3-Math.abs(x),z-start)
   }
  }
  slab(side*2.07,1.61,.96,.088,3.2,.086);
  slab(side*2.50,1.61,1,.85,3.2,.078,0x4b3928,steel);
  solid(side*2.5,1,.9,.08)
 }
 finish()
}
