// T09 unpaid concourse, seen in both directions from the West Gate.
// Finishes, light boxes, ads, and fixtures are estimates. The stone
// cladding uses the existing piers; the central guideway remains clear.
const W=0xffffff,K=0x17252c,H=Math.PI/2;
export function westExitBoard(surface){
 return surface(1280,198,(g,r,t)=>{
  const ink='#152333';
  r(0,0,1280,198,ink);
  for(const [x,k,jp,en,c] of [
   [244,'I','都営三田線','Mita Line','#0871be'],[424,'C','千代田線','Chiyoda Line','#00a37b'],
   [632,'M','丸ノ内線','Marunouchi Line','#ed483d'],[808,'Z','半蔵門線','Hanzomon Line','#9b79c7']
  ]){
   g.fillStyle=c;g.beginPath();g.arc(x,98,34,0,Math.PI*2);g.fill();
   g.fillStyle='#fff';g.beginPath();g.arc(x,98,26,0,Math.PI*2);g.fill();
   t(k,x,96,32,47,ink);t(jp,x+90,79,31,95);t(en,x+90,123,18,95)
  }
  t('←',168,96,66,71);t('↗',999,96,66,65);r(587,32,2,134,'#aeadac');
  r(1040,6,114,186,'#ffd942');t('出口',1097,56,42,104,ink);t('西改札',1097,111,31,110,ink);
  t('West Gate',1097,154,18,113,ink)
 })
}
export function drawWestConcourse({tools,surface,flat,steel,board,h}){
 const {panel,box,quad,solid,finish}=tools('東西線 西改札前コンコース');
 const skin=surface(384,384,(g,r,t,grad)=>{
  r(0,0,384,384,grad(0,0,36,384,['#706961','#aca292','#c3b9aa','#a1988c','#837c73']));
  for(let y=0;y<384;y++){
   r(0,y,384,1,Math.cos(y*3.72+Math.sin(y))>.3?'#462f1912':'#fffff218')
  }
  for(let y=0;y<384;y+=64){r(0,y,384,1.2,'#514e4a');r(0,y+1,384,1,'#eeeae294')}
  r(0,0,384,384,grad(0,0,384,0,['#43383154','#fff4d52c','#41362c30']));
  r(0,0,2,384,'#403832')
 });
 const canopy=dark=>surface(512,448,(g,r,t,grad)=>{
  const shades=dark?['#262b31','#46484b','#454447','#292c2d']:['#b3b1aa','#d4d3c9','#deddd3','#bebbb6'];
  r(0,0,512,448,grad(0,0,512,0,shades));
  for(let x=0;x<512;x+=128)r(x,0,1.4,448,'#262629b5');
  for(let y=0;y<448;y+=112)r(0,y,512,1.5,'#1f2021d6');
  for(const x of [64,320]){
   r(x,24,14,401,'#101516');
   for(const y of [53,358]){
    r(x-1,y-2,16,13,'#525358');r(x+1,y,12,9,'#fffce4')
   }
  }
 });
 const rock=surface(384,384,(g,r,t,grad)=>{
  r(0,0,384,384,'#a7a59e');
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const l=167+(i*19+j*13+i*j*9)%16;
   r(48*i+1,48*j+1,47,47,'rgb('+l+','+l+','+(l-3)+')')
  }
  for(let j=0;j<4500;j++)r((j*174.783)%384,(j*j*71.858)%384,1.3,1.3,j%2?'#28221c19':'#fffced29');
  r(0,0,384,384,grad(0,0,384,0,['#51596c2b','#ecfbff31','#66708523']))
 });
 // Recess the lights into the joint pattern just beneath the generic strips.
 const span=(a,b,n,s,y,m,c,v)=>quad([a,h+y,s],[b,h+y,s],[b,h+y,n],[a,h+y,n],c,m,(b-a)/5.2,(s-n)/v);
 const light=canopy(false),dark=canopy(true);
 span(-79,-12,-400.88,-383.25,.007,rock,W,5.2);
 span(-79,-12,-400.96,-393.5,3.225,light,W,4.55);
 span(-79,-15,-393.5,-383.25,3.225,dark,W,5.12);
 span(-15,-12,-393.5,-383.25,3.225,light,W,5.12);
 span(-27.75,-15,-383.25,-382.02,3.225,dark,W,5.12);
 for(const x of [-78.9,-63.1,-49.2,-35.3,-22,-12.1])
  box(x,h+3.177,-392.09,.146,.091,17.63,K,flat);
 for(const z of [-400.75,-393.5,-383.27])box(-45.5,h+3.17,z,67,.1,.135,K,flat);
 // The long north edge has stone panels lit from the ceiling reveal.
 panel(-47,h+1.64,-400.975,64,3.28,0,W,skin,46);
 box(-47,h+.087,-400.924,64,.173,.085,0x4b4b47,flat);
 const glass=surface(320,320,(g,r,t,grad)=>{
  r(0,0,320,320,grad(0,0,0,320,['#525d5e','#819595','#44575b','#4d5357','#c8d3ca','#b0c2bd']));
  for(let x=0;x<320;x+=80){r(x,0,3,320,'#27353776');r(x+23,0,29,320,'#c9f1fb0c')}
  r(0,65,320,5,'#d5e9e578');r(0,175,320,2,'#dce6e721');
  r(0,186,320,5,'#dadfd5');r(0,191,320,125,'#cbdfdf72');
  r(0,0,320,320,grad(0,0,320,100,['#d9efff04','#d9efff2c','#f1f5e704']))
 });
 // A separate opaque material captures frosted panels without needing
 // alpha sorting through the station's multiple floor levels.
 const edge=x=>-381.73-.0505*(x+62.7)-.142;
 for(let j=0;j<16;j++){
  const x=-62.51+j*1.67,z=edge(x);
  panel(x+.835,h+1.636,edge(x+.835),1.681,3.272,Math.PI+.0505,W,j<9?glass:skin);
  box(x,h+1.61,z,.077,3.22,.092,0x394444,steel)
 }
 const ad=warm=>surface(288,432,(g,r,t,grad)=>{
  r(0,0,288,432,grad(0,0,194,432,warm?['#454581','#a99fc7','#ffcfaa','#8c4e40']:['#112964','#008bbb','#a1f5ef','#eeefe1']));
  if(warm){
   r(0,282,288,150,'#b16d56');
   for(const [x,y,rad,c] of [[166,231,48,'#ffe9db'],[166,231,35,'#985d4d'],[132,280,69,'#ead0ac'],[132,234,66,'#fff0dd'],[132,223,53,'#553533']]){
    g.fillStyle=c;g.beginPath();g.arc(x,y,rad,0,Math.PI*2);g.fill()
   }
   r(66,227,132,52,'#fff3e9');t('Coffee',144,103,50,235)
  }else{
   for(let i=0;i<10;i++){
    const x=i*31,y=167+(i*i*37)%107;
    r(x,y,29,346-y,'#13326c');for(let k=y+6;k<335;k+=14)r(x+6,k,4,6,'#e5ffff')
   }
   t('TOKYO',144,89,58,239);t('大手町',144,139,28,155)
  }
  t('O T E M A C H I',144,386,22,224,warm?'#fff':'#15274c')
 });
 const coffee=ad(true),blue=ad(false);
 for(const [x,z,m] of [[-77,-385,coffee],[-54,-385,blue],[-39,-385,null],[-25,-385,coffee],[-71,-397,null],[-57,-397,coffee],[-43,-397,null],[-29,-397,blue],[-17.95,-385,blue]]){
  const w=1.08;
  solid(x,z,w+.074,w+.074);
  box(x,h+1.612,z,w,3.224,w,W,skin);
  box(x,h+.067,z,w+.018,.134,w+.018,0x67635d,flat);
  if(!m)continue;
  box(x,h+1.648,z,w+.061,1.67,w+.061,0x212025,flat);
  for(const a of [0,H,Math.PI,-H])panel(x+.577*Math.sin(a),h+1.648,z+.577*Math.cos(a),.983,1.536,a,W,m)
 }
 function hang(x,z,w,a,front,back){
  const X=Math.sin(a),Z=Math.cos(a);
  box(x,h+2.758,z,X ? .128 : w+.08,.625,X?w+.08:.128,K,flat);
  panel(x+.069*X,h+2.758,z+.069*Z,w,.55,a,W,front);
  panel(x-.069*X,h+2.758,z-.069*Z,w,.55,a+Math.PI,W,back);
  for(const s of [-1,1])box(x+w*.415*s*Z,h+3.144,z-w*.415*s*X,.041,.236,.041,K,flat)
 }
 hang(-38.6,-389.72,4.22,H,board('千代田線・都営三田線','Chiyoda Line / Mita Line','C11'),board('東西線　西改札','Tozai Line / West Gate','T09','↗'));
 hang(-23.16,-393.82,4.11,0,board('丸ノ内線・半蔵門線','Marunouchi / Hanzomon Line','M18','→'),
  board('東西線　西改札','Tozai Line / West Gate','T09'));
 const black=surface(480,192,(g,r,t,grad)=>{
  r(0,0,480,192,grad(0,0,466,192,['#292931','#383435','#15191c','#33363a']));
  for(let x=0;x<480;x+=80)r(x,0,2,192,'#11171c');
  t('O T E M A C H I   T O W E R',237,95,24,402,'#e1dfd8')
 });
 panel(-22.1,h+1.82,-400.89,8.1,2.38,0,W,black);
 finish()
}
