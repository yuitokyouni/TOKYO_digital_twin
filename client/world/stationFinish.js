// Finishes shared by the paid 1F passages of Tokyo Station: panelled ceilings
// with light troughs and downlights, rows of backlit poster cases, black
// overhead sign bands, exit signs and map boards, kiosks let into the walls,
// vending machines, and the Shinkansen transfer gates as closed recesses with
// their green (JR East) or blue (JR Central) pillar signs. All artwork is
// drawn here; the posters are original designs, not reproductions. Counts,
// spacings and dimensions are model estimates (scripts/audit/station-finish.md).
const {PI,abs,sin,cos,hypot,min,max,round,floor}=Math,H=PI/2;
const white=0xffffff;
export const tone={alu:0xc9cdcf,ink:0x1b1e22,cream:0xfff6dc,east:0x1f8a4c,central:0x1b84cd,granite:0xbdb6ab,yellow:0xe4bd36,steel:0xaeb4b8,soffit:0xd9cfbf};

// The callers pass their own facade tools: box/panel/quad/beam from
// facadeTools, their canvas `ink`, the collision `block` and an unlit
// vertex-colour material. Panels face the direction a: 0 → +z, PI → −z,
// H → +x, −H → −x, and their texture reads correctly from that side.
export function finishKit({box,panel,quad,beam,ink,block,lit}){
 const normal=a=>[sin(a),cos(a)];
 const grad=(g,x0,y0,x1,y1,stops)=>{const f=g.createLinearGradient(x0,y0,x1,y1);for(const [p,c] of stops)f.addColorStop(p,c);return f};
 const disk=(g,x,y,d,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,d,0,2*PI);g.fill()};
 const operatorColour=op=>op==='central'?tone.central:tone.east;
 const operatorHex=op=>op==='central'?'#1b84cd':'#1f8a4c';

 // ---------------------------------------------------------------- artwork
 const posters=[0,1,2,3,4,5].map(i=>ink(512,768,(g,r,t,R)=>{
  if(i===0){
   r(0,0,512,768,grad(g,0,0,0,768,[[0,'#1b3e73'],[.45,'#8fc3e3'],[.46,'#2d6f9c'],[1,'#17405e']]));
   disk(g,360,250,64,'#ffe9a8');
   for(let k=0;k<40;k++)r(R()*512,360+R()*380,30+R()*90,2,'#ffffff55');
   r(0,560,512,208,'#f7f1e4');t('冬の海辺へ',256,620,64,460,'#1d3557');t('Winter Seaside  /  特急でゆく週末',256,692,26,470,'#44546a')
  }else if(i===1){
   r(0,0,512,768,grad(g,0,0,0,768,[[0,'#d8ecf7'],[.5,'#9ccbe0'],[1,'#3f7d4f']]));
   g.fillStyle='#4f7b66';g.beginPath();g.moveTo(0,420);g.lineTo(130,230);g.lineTo(230,380);g.lineTo(330,200);g.lineTo(512,430);g.lineTo(512,768);g.lineTo(0,768);g.fill();
   g.fillStyle='#ffffff';g.beginPath();g.moveTo(300,236);g.lineTo(330,200);g.lineTo(362,240);g.fill();
   r(0,590,512,178,'#ffffffd9');t('高原の夏',256,648,66,440,'#1f4d33');t('Summer Highlands  /  日帰りでも',256,720,26,470,'#3d6650')
  }else if(i===2){
   r(0,0,512,768,'#f6e9d2');
   const cols=['#b9402f','#2c4a6b','#8a6a3a','#c9a44a','#4b7a4b','#6b3f5c','#d2743a','#3b3b3b','#9b2d3d'];
   for(let j=0;j<3;j++)for(let k=0;k<3;k++){
    const x=56+k*140,y=140+j*150;
    r(x,y,120,100,cols[j*3+k]);r(x+12,y+12,96,76,'#fff5e2');r(x+22,y+24,76,20,'#e4b45a');r(x+22,y+52,52,10,'#9c4b3a')
   }
   r(0,600,512,168,'#b9402f');t('駅弁フェア',256,650,70,440,'#fff5e2');t('Ekiben Fair  /  期間限定',256,722,28,460,'#ffe1b5')
  }else if(i===3){
   r(0,0,512,768,grad(g,0,0,512,768,[[0,'#101a33'],[1,'#263d7a']]));
   r(126,120,260,470,'#0b1222');r(138,132,236,446,'#1f6fd6');r(160,170,192,22,'#ffffffcc');
   for(let k=0;k<5;k++)r(160,220+k*62,192,42,'#ffffff22');
   t('乗りかえ案内',256,660,52,440,'#ffffff');t('Route Finder  /  アプリで検索',256,722,26,460,'#cfe0ff')
  }else if(i===4){
   const cols=['#e4572e','#f3a712','#29335c','#669bbc','#a8c686','#8d5b4c'];
   for(let k=0;k<6;k++)r(k*86,0,86,560,cols[k]);
   r(0,460,512,308,'#fffdf7');t('週末パス',256,560,74,440,'#29335c');t('Weekend Pass  /  乗り降り自由',256,640,28,470,'#4a4a4a');
   r(170,690,172,34,'#e4572e');t('おトクに',256,707,22,160,'#ffffff')
  }else{
   r(0,0,512,768,grad(g,0,0,0,768,[[0,'#2a1136'],[.6,'#6b2e62'],[1,'#f2b27a']]));
   for(let k=0;k<70;k++)r(R()*512,R()*430,2,2,'#fff6d6');
   r(0,470,512,70,'#1d1d2b');for(let k=0;k<8;k++)r(16+k*62,486,44,36,'#ffe9a8');r(0,540,512,8,'#aaaaaa');
   t('夜行で旅へ',256,640,66,440,'#ffffff');t('Night Journey  /  秋の臨時列車',256,712,26,470,'#ffe1c4')
  }
 }));
 const screen=ink(512,768,(g,r,t)=>{
  r(0,0,512,768,'#06080c');r(24,24,464,720,'#0d1d3a');r(40,60,432,300,'#1c4f9c');
  t('次は',256,150,44,300,'#cfe3ff');t('東京',256,250,96,380,'#ffffff');r(40,400,432,6,'#6fa8ff');
  t('Tokyo  Station',256,470,40,400,'#dfe9ff');for(let k=0;k<4;k++)r(60,520+k*50,392,34,'#13305e');
  t('案内表示  Information',256,720,22,400,'#8fb3e8')
 });
 const panels={};
 const panelTex=kind=>panels[kind]??=ink(1024,1024,(g,r,t,R)=>{
  const [base,joint,fleck]=kind==='warm'?['#d6cdbd','#b6ad9d','#efe8da']:['#e9e8e3','#c9c8c2','#f7f7f3'];
  r(0,0,1024,1024,joint);
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)r(i*256+2,j*512+2,252,508,base);
  for(let k=0;k<2400;k++)r(R()*1024,R()*1024,2,1,k%2?fleck:'#00000012')
 });
 const granite=ink(512,512,(g,r,t,R)=>{
  r(0,0,512,512,'#bdb6ab');
  for(let k=0;k<14000;k++)r(R()*512,R()*512,1+R()*2,1+R()*2,k%3?'#8f877b55':'#f3efe866');
  for(const x of [0,256])r(x,0,1,512,'#9b948a');for(const y of [0,256])r(0,y,512,1,'#9b948a')
 });
 const dots=ink(128,128,(g,r)=>{
  r(0,0,128,128,'#e6bd23');
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){disk(g,14+i*25,14+j*25,8,'#aa821f');disk(g,12+i*25,12+j*25,7,'#f8dc57')}
 });
 const vinyl=ink(256,256,(g,r,t,R)=>{
  r(0,0,256,256,'#d8d1c5');for(let k=0;k<900;k++)r(R()*256,R()*256,2,2,k%2?'#b9b1a3':'#efe9dd');
  r(0,0,256,1,'#b4ab9d');r(0,0,1,256,'#b4ab9d')
 });
 const bottles=ink(512,768,(g,r,t,R)=>{
  r(0,0,512,768,'#1b4f7a');r(18,18,476,520,'#0b2238');
  const cols=['#e63946','#f4a261','#2a9d8f','#e9c46a','#8ecae6','#ffffff','#6a994e','#bc6c25'];
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
   const x=34+i*58,y=40+j*124,c=cols[(i*3+j)%8];
   r(x,y+20,36,84,c);r(x+8,y+4,20,22,c);r(x+6,y+50,24,28,'#ffffffaa')
  }
  for(let j=0;j<4;j++)r(18,150+j*124,476,4,'#5f7f99');
  r(18,560,476,180,'#e8edf2');r(60,590,180,110,'#2b2f33');r(300,590,150,40,'#3b6ea5');
  t('つめたい・あたたかい',250,735,22,380,'#ffffff')
 });
 const exitTex={};
 const exitSignTex=arrow=>exitTex[arrow]??=ink(512,176,(g,r,t)=>{
  r(0,0,512,176,'#13a24d');r(24,24,96,128,'#ffffff');r(36,36,72,104,'#13a24d');
  disk(g,150,52,16,'#ffffff');r(136,70,30,44,'#ffffff');r(118,88,22,10,'#ffffff');r(160,110,34,10,'#ffffff');r(128,112,12,36,'#ffffff');
  t(arrow+' 出口',340,66,64,250,'#ffffff');t('EXIT',340,132,42,200,'#ffffff')
 });
 const mapTex=ink(1024,736,(g,r,t)=>{
  r(0,0,1024,736,'#f4f2ec');r(0,0,1024,90,'#1b1e22');t('東京駅 構内図    Tokyo Station Map',512,46,44,900,'#ffffff');
  for(let k=0;k<10;k++){const x=150+k*66;r(x,130,40,560,'#cfd3d6');t(String(k+1),x+20,112,24,40,'#3b4046')}
  for(const [y,name] of [[200,'北通路'],[400,'中央通路'],[600,'南通路']]){r(110,y-28,820,56,'#ffe066');t(name,512,y,30,200,'#5b4a00')}
  r(60,120,50,590,'#ffe066');r(930,120,50,590,'#ffe066');
  t('丸の内口',85,105,22,100,'#5b4a00');t('八重洲口',955,105,22,100,'#5b4a00');
  r(840,130,80,250,'#9bd1a4');t('新幹線',880,255,26,80,'#1f5a2b');
  disk(g,512,600,16,'#e63946');t('現在地',512,650,26,120,'#e63946')
 });
 const hoseTex=ink(256,320,(g,r,t)=>{
  r(0,0,256,320,'#f3f2ee');r(0,0,256,14,'#d62828');r(0,306,256,14,'#d62828');r(0,0,10,320,'#d62828');r(246,0,10,320,'#d62828');
  disk(g,128,70,22,'#d62828');t('消火栓',128,170,52,200,'#d62828');t('FIRE HYDRANT',128,235,22,200,'#8a8a86');r(104,268,48,20,'#4a4d50')
 });
 const norenTex=ink(768,256,(g,r,t)=>{
  r(0,0,768,256,'#1d2d55');for(let k=1;k<3;k++)r(k*256-3,0,6,256,'#f4f1e6');
  t('そば',128,130,86,200,'#f4f1e6');t('うどん',384,130,86,220,'#f4f1e6');t('天ぷら',640,130,86,220,'#f4f1e6')
 });
 const ledCache={};
 function ledTex(op){
  return ledCache[op]??=ink(1536,384,(g,r,t)=>{
   const rows=op==='central'?[['のぞみ','--:--','新大阪','14'],['ひかり','--:--','岡山','16'],['こだま','--:--','名古屋','18']]:
    [['はやぶさ','--:--','新函館北斗','21'],['とき','--:--','新潟','22'],['かがやき','--:--','金沢','23']];
   r(0,0,1536,384,'#0f1113');r(0,0,1536,58,op==='central'?'#1b5fa6':'#1f6f43');
   t(op==='central'?'東海道・山陽新幹線　Tokaido / Sanyo Shinkansen':'東北・上越・北陸新幹線　Tohoku / Joetsu / Hokuriku Shinkansen',768,29,30,1400,'#ffffff');
   for(const [x,s] of [[200,'列車名  Train'],[520,'時刻  Time'],[900,'行先  Destination'],[1330,'番線  Track']])t(s,x,90,24,300,'#d9d4c2');
   rows.forEach(([a,b,c,d],i)=>{const y=150+i*68;t(a,200,y,40,320,'#ffb14a');t(b,520,y,40,220,'#f3f0e4');t(c,900,y,40,520,'#f3f0e4');t(d,1330,y,40,120,'#f3f0e4')});
   t('行先表示例  Sample display, not a timetable',768,360,20,900,'#6f7680');
   for(let y=60;y<384;y+=4)r(0,y,1536,1,'#0000004d')
  })
 }
 function pillarTex(op,label,en,lines,linesEn){
  return ink(320,1600,(g,r,t)=>{
   const c=operatorHex(op);r(0,0,320,1600,c);r(0,0,320,8,'#ffffff55');
   t('新幹線',160,120,78,290,'#ffffff');t(label+'のりかえ口',160,215,56,300,'#ffffff');
   t('Shinkansen',160,290,34,290,'#eaf3ff');t(en+' Transfer',160,335,30,300,'#eaf3ff');
   r(40,390,240,3,'#ffffff99');
   disk(g,160,520,70,'#ffffff');r(90,520,140,110,'#ffffff');r(110,540,100,40,c);r(118,600,28,14,c);r(174,600,28,14,c);
   let y=720;for(const p of lines.split('・')){t(p,160,y,34,290,'#ffffff');y+=48}
   t(linesEn,160,y+40,18,300,'#eaf3ff')
  })
 }
 const backs={};
 function kioskBack(kind){
  return backs[kind]??=ink(1024,512,(g,r,t,R)=>{
   if(kind==='soba'){
    r(0,0,1024,512,'#e9e6dc');for(let i=0;i<1024;i+=64)r(i,0,1,512,'#cfcbc0');for(let j=0;j<512;j+=32)r(0,j,1024,1,'#cfcbc0');
    r(0,330,1024,182,'#b9bcbd');r(0,330,1024,6,'#e5e7e8');for(let i=40;i<1024;i+=160)r(i,350,110,80,'#8e9395');
    r(80,40,860,250,'#1d1f22');t('かけそば　　天ぷらそば　　きつねうどん',510,110,40,820,'#f6f0dc');t('ざるそば　　かき揚げ　　いなり',510,180,40,820,'#f6f0dc');t('お品書き',510,250,28,300,'#e9c46a')
   }else if(kind==='souvenir'){
    r(0,0,1024,512,'#5b4a3c');
    for(let j=0;j<4;j++){
     const y=30+j*120;r(0,y+96,1024,10,'#d9c7ab');
     for(let i=0;i<13;i++){const x=12+i*78,c=['#c8343c','#2f5d8a','#e2b04a','#4e8a5f','#efe5d5','#8c5a9e'][floor(R()*6)];r(x,y+16,62,78,c);r(x+10,y+30,42,22,'#fff8ea');r(x+14,y+60,34,6,'#fff8ea')}
    }
   }else{
    r(0,0,1024,512,'#f4ece0');r(0,0,1024,70,'#2b2b2b');t('お弁当・おにぎり',512,36,34,500,'#fff3d6');
    for(let j=0;j<3;j++){
     const y=100+j*130;r(0,y+104,1024,8,'#c9b89b');
     for(let i=0;i<9;i++){const x=22+i*112,c=['#e9d7b8','#d9a46b','#b8c99a','#e5bcbc'][floor(R()*4)];r(x,y+30,90,70,c);r(x+8,y+40,74,18,'#8a5a3a');r(x+8,y+66,50,12,'#f6f0dc')}
    }
   }
  })
 }
 function fasciaTex(name,en,kind){
  return ink(1536,192,(g,r,t)=>{
   const bg=kind==='soba'?'#2b1f16':kind==='souvenir'?'#5b2333':'#3a2e24';
   r(0,0,1536,192,bg);r(0,176,1536,16,'#d9b36a');
   t(name,768,76,84,1300,'#fff6e2');t(en,768,150,34,1300,'#e9d3a6')
  })
 }
 function clockTex(){
  return ink(256,256,(g,r,t)=>{
   disk(g,128,128,124,'#f4f4f0');disk(g,128,128,116,'#ffffff');
   for(let k=0;k<12;k++){const a=k*PI/6;r(128+96*sin(a)-3,128-96*cos(a)-3,6,6,'#1b1e22')}
   r(124,40,8,92,'#1b1e22');r(124,124,8,70,'#1b1e22');disk(g,128,128,8,'#1b1e22')
  })
 }

 // ---------------------------------------------------------------- ceilings
 function ceilingPanels(x0,x1,z0,z1,y,kind='white'){
  quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],white,panelTex(kind),(x1-x0)/2.4,(z1-z0)/2.4)
 }
 // Recessed fluorescent troughs: a pale housing just below the ceiling and
 // a bright diffuser. `housing` darkens them for warm, lowered ceilings.
 function troughs(x0,z0,x1,z1,y,{len=2.4,pitch=3.6,width=.3,start=.9,housing=0xc9ccce}={}){
  const L=hypot(x1-x0,z1-z0),dx=(x1-x0)/L,dz=(z1-z0)/L,along=abs(dz)<.5;
  for(let s=start+len/2;s+len/2<=L+.01;s+=pitch){
   const px=x0+dx*s,pz=z0+dz*s;
   box(px,y-.05,pz,along?len:width,.1,along?width:len,housing,lit);
   box(px,y-.105,pz,along?len-.14:width-.08,.014,along?width-.08:len-.14,0xfffaf0,lit)
  }
 }
 function downlights(x0,x1,z0,z1,y,pitch=2.4){
  const nx=max(1,round((x1-x0)/pitch)),nz=max(1,round((z1-z0)/pitch));
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const x=x0+(i+.5)*(x1-x0)/nx,z=z0+(j+.5)*(z1-z0)/nz;
   box(x,y-.006,z,.3,.012,.3,0xb4b2ab,lit);box(x,y-.016,z,.2,.012,.2,tone.cream,lit)
  }
 }
 function soffit(x0,x1,z0,z1,y0,y1,col=tone.soffit,cove=null){
  box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,col,lit);
  if(cove){
   const [cx,cz,w,d]=cove==='n'?[(x0+x1)/2,z0+.08,x1-x0-.2,.06]:cove==='s'?[(x0+x1)/2,z1-.08,x1-x0-.2,.06]:
    cove==='w'?[x0+.08,(z0+z1)/2,.06,z1-z0-.2]:[x1-.08,(z0+z1)/2,.06,z1-z0-.2];
   box(cx,y0-.012,cz,w,.02,d,0xfff5d2,lit)
  }
 }

 // ---------------------------------------------------------------- walls
 function posterRow(x0,z0,x1,z1,a,{y=2.0,pitch=1.22,screens=true,start=0,first=0}={}){
  const L=hypot(x1-x0,z1-z0),dx=(x1-x0)/L,dz=(z1-z0)/L,[nx,nz]=normal(a),along=abs(dz)<.5;
  let k=first;
  for(let s=start+pitch/2;s+.56<=L;s+=pitch,k++){
   const px=x0+dx*s,pz=z0+dz*s,isScreen=screens&&k%7===3;
   const w=isScreen?.98:1.06,h=isScreen?1.46:1.52;
   box(px+nx*.045,y,pz+nz*.045,along?w:.09,h,along?.09:w,isScreen?0x1c1f22:tone.alu,lit);
   panel(px+nx*.095,y,pz+nz*.095,w-.1,h-.1,a,white,isScreen?screen:posters[k%6]);
   if(!isScreen)box(px+nx*.07,y+h/2-.028,pz+nz*.07,along?w-.16:.05,.022,along?.05:w-.16,tone.cream,lit)
  }
  return k
 }
 function band(x,z,a,w,y,ceil,front,back=front,h=.72){
  const [nx,nz]=normal(a),along=abs(nz)>.5;
  box(x,y,z,along?w:.17,h,along?.17:w,tone.ink,lit);
  panel(x+nx*.09,y,z+nz*.09,w,h,a,white,front);
  panel(x-nx*.09,y,z-nz*.09,w,h,a+PI,white,back);
  const top=y+h/2,rod=ceil-top;
  if(rod>.05)for(const k of [-1,1]){
   const ox=along?k*w*.38:0,oz=along?0:k*w*.38;
   box(x+ox,top+rod/2,z+oz,.04,rod,.04,0x9fa5a8,lit)
  }
 }
 function bandTex(jp,en,jp2='',en2='',arrow='↑',arrow2='',accent=null){
  return ink(2048,240,(g,r,t)=>{
   r(0,0,2048,240,'#1b1e22');
   if(accent)r(0,228,2048,12,accent);
   const split=jp2?1120:2048,cx=arrow?(split+140)/2:split/2,wide=split-(arrow?300:120);
   if(arrow)t(arrow,110,120,150,180,'#ffffff');
   t(jp,cx,86,90,wide,'#ffffff');t(en,cx,180,44,wide,'#e4e6e8');
   if(jp2){
    r(split,30,3,180,'#5a6066');
    const c2=(split+2048)/2-(arrow2?40:0),w2=2048-split-180;
    t(jp2,c2,86,58,w2,'#ffffff');t(en2,c2,176,34,w2,'#e4e6e8');
    if(arrow2)t(arrow2,1980,120,120,110,'#ffffff')
   }
  })
 }
 function exitSign(x,y,z,a,arrow='←'){
  const [nx,nz]=normal(a),along=abs(nz)>.5;
  box(x+nx*.035,y,z+nz*.035,along?.46:.07,.16,along?.07:.46,0x13a24d,lit);
  panel(x+nx*.075,y,z+nz*.075,.44,.15,a,white,exitSignTex(arrow))
 }
 function mapBoard(x,y,z,a){
  const [nx,nz]=normal(a),along=abs(nz)>.5;
  box(x+nx*.03,y,z+nz*.03,along?1.72:.06,1.26,along?.06:1.72,0x2b2f33,lit);
  panel(x+nx*.065,y,z+nz*.065,1.6,1.15,a,white,mapTex)
 }
 function hoseCabinet(x,y,z,a){
  const [nx,nz]=normal(a),along=abs(nz)>.5;
  box(x+nx*.05,y,z+nz*.05,along?.78:.1,.98,along?.1:.78,0xd62828,lit);
  panel(x+nx*.105,y,z+nz*.105,.74,.94,a,white,hoseTex);
  box(x+nx*.06,y+.62,z+nz*.06,.12,.12,.12,0xff3b3b,lit)
 }
 function clock(x,y,z,a){
  const [nx,nz]=normal(a),along=abs(nz)>.5;
  box(x+nx*.05,y,z+nz*.05,along?.62:.1,.62,along?.1:.62,0x1b1e22,lit);
  panel(x+nx*.105,y,z+nz*.105,.56,.56,a,white,clockTex())
 }
 // Vending machines side by side, backs to the wall whose inner face faces a.
 function vending(x,z,a,count=2){
  const [nx,nz]=normal(a),along=abs(nz)>.5,[tx,tz]=along?[1,0]:[0,1];
  for(let k=0;k<count;k++){
   const o=(k-(count-1)/2)*1.08,px=x+tx*o+nx*.4,pz=z+tz*o+nz*.4;
   box(px,.915,pz,along?1.0:.76,1.83,along?.76:1.0,k%2?0xe7ecef:0x2c6fae,lit);
   panel(px+nx*.385,1.02,pz+nz*.385,.94,1.42,a,white,bottles);
   box(px,.05,pz,along?1.0:.76,.1,along?.76:1.0,0x2a2d30,lit);
   block(px,pz,along?1.0:.76,along?.76:1.0)
  }
 }

 // --------------------------------------------------------- wall recesses
 // Local frame of a recess: u runs along the wall, v goes into the recess.
 // The wall's inner face faces a; `wall` is its z (a = 0 / PI) or x (a = ±H).
 function frame(a,wall){
  const along=abs(sin(a))<.5,s=along?-cos(a):-sin(a);
  const W=(u,v)=>along?[u,wall+s*v]:[wall+s*v,u];
  const dir={room:a,deep:a+PI,plus:along?H:0,minus:along?-H:PI};
  const B=(u,y,v,wu,h,wv,col,mat=lit)=>{const [x,z]=W(u,v);box(x,y,z,along?wu:wv,h,along?wv:wu,col,mat)};
  const P=(u,y,v,w,h,face,col,mat=lit,ru=1,rv=1)=>{const [x,z]=W(u,v);panel(x,y,z,w,h,dir[face],col,mat,ru,rv)};
  const Q=(u0,u1,v0,v1,y,col,mat=lit,ru=1,rv=1)=>{
   const p=(u,v)=>{const [x,z]=W(u,v);return [x,y,z]};
   quad(p(u0,v0),p(u1,v0),p(u1,v1),p(u0,v1),col,mat,ru,rv)
  };
  const L=(u0,y0,v0,u1,y1,v1,r,col)=>{const [x0,z0]=W(u0,v0),[x1,z1]=W(u1,v1);beam([x0,y0,z0],[x1,y1,z1],r,col)};
  return {B,P,Q,L,W,s,along}
 }
 // A shallow shop in the wall: kind is 'soba', 'souvenir' or 'bento'.
 function kiosk(a,wall,u0,u1,depth,kind,name,en,ceil=3.57){
  const {B,P,Q}=frame(a,wall),w=u1-u0,uc=(u0+u1)/2,h=min(3.05,ceil-.52);
  Q(u0,u1,0,depth,.004,white,vinyl,w/1.2,depth/1.2);
  Q(u0,u1,0,depth,h,0xf3eee4,lit);
  for(let k=0;k<max(2,round(w/2));k++)B(u0+(k+.5)*w/max(2,round(w/2)),h-.012,depth*.5,.22,.014,.22,0xfff2cf,lit);
  P(u0+.01,h/2,depth/2,depth,h,'plus',0xd9d2c4,lit);
  P(u1-.01,h/2,depth/2,depth,h,'minus',0xd9d2c4,lit);
  P(uc,h/2,depth-.01,w,h,'room',white,kioskBack(kind),w/4,1);
  B(uc,(h+ceil)/2,.17,w,ceil-h,.34,0x3a2e24,lit);
  P(uc,(h+ceil)/2,-.005,w-.1,ceil-h-.06,'room',white,fasciaTex(name,en,kind));
  B(uc,h+.03,.25,w,.06,.15,0xe8c57a,lit);
  const cd=kind==='soba'?1.0:1.25;
  B(uc,.5,cd,w-1.1,1.0,.65,kind==='souvenir'?0x7b6553:0x5a4636,lit);
  B(uc,1.01,cd,w-1.05,.04,.7,0xe7dfd0,lit);
  if(kind!=='soba')B(uc,1.33,cd-.05,w-1.3,.6,.5,0xd5e6ec,lit);
  else{B(uc,2.52,.6,w-.9,.5,.02,0x1d2d55,lit);P(uc,2.52,.585,w-.9,.5,'room',white,norenTex)}
  B(uc,.08,.02,w,.16,.04,0x5b5752,lit)
 }
 // Signboards of the transfer gates. JR East: black band, white text and a
 // green pictogram on a lit white plate. JR Central: lit white box with black
 // text, a blue pictogram and blue end stripes, after the real signs.
 const pictogram=(g,r,x,y,size,colour,plate='#ffffff')=>{
  const k=size/100;
  g.fillStyle=plate;g.beginPath();g.roundRect?g.roundRect(x,y,size,size,size*.12):g.rect(x,y,size,size);g.fill();
  g.fillStyle=colour;g.beginPath();g.ellipse(x+50*k,y+58*k,34*k,24*k,0,PI,2*PI);g.fill();
  r(x+16*k,y+58*k,68*k,26*k,colour);
  r(x+24*k,y+44*k,52*k,9*k,plate);r(x+28*k,y+70*k,16*k,6*k,plate);r(x+56*k,y+70*k,16*k,6*k,plate)
 };
 function headerTex(op,label,en,lines,tracks){
  return ink(2048,220,(g,r,t)=>{
   if(op==='central'){
    r(0,0,2048,220,'#fbfbf7');r(0,0,2048,10,'#1b5fb0');r(0,210,2048,10,'#1b5fb0');
    for(const x of [0,1990])r(x,10,58,200,'#1b5fb0');
    pictogram(g,r,80,38,144,'#1b5fb0');
    t(lines+'のりば（'+label+'のりかえ口）',1000,86,84,1560,'#15171a');
    t('Tōkaidō, Sanyō Shinkansen Tracks  ('+en+' Transfer)',1000,166,42,1560,'#2b2f33')
   }else{
    r(0,0,2048,220,'#1b1e22');r(0,210,2048,10,'#1f8a4c');
    t('↑',96,110,120,120,'#ffffff');
    t('新幹線 '+label+'のりかえ口',560,78,88,720,'#ffffff');t('Shinkansen '+en+' Transfer',560,160,42,720,'#e4e6e8');
    r(960,30,3,160,'#5a6066');
    t(lines+'のりば',1500,78,46,1000,'#ffffff');t('Tracks '+tracks+'   '+'Tōhoku · Yamagata · Akita · Hokkaidō · Jōetsu · Hokuriku',1500,160,30,1000,'#e4e6e8')
   }
  })
 }
 // Full wrap of a round sign column; the lettering sits in the middle of
 // the texture, which faces the passage.
 function columnTex(op,label,en,lines,tracks){
  return ink(2048,1536,(g,r,t)=>{
   const central=op==='central',bg=central?'#1b7fcb':'#1f8a4c',gold='#f3d38a';
   r(0,0,2048,1536,bg);
   const c=1024;
   if(central){
    t('新幹線 '+label+'のりかえ口',c,250,118,1100,'#ffffff');
    t('Shinkansen '+en+' Transfer',c,372,66,1100,gold);
    t('新干线'+label+'换乘口   신칸센 '+(label==='南'?'남쪽':label==='北'?'북쪽':'중앙')+' 갈아타는 곳',c,452,40,1100,'#ffffff');
    t('東海道・山陽新幹線',c,620,112,1100,gold);
    t('Tōkaidō・Sanyō Shinkansen',c,718,56,1100,'#ffffff');
    pictogram(g,r,c-90,860,180,'#1b7fcb')
   }else{
    t('新幹線',c,190,150,900,'#ffffff');t(label+'のりかえ口',c,330,130,1000,'#ffffff');
    t('Shinkansen '+en+' Transfer',c,428,54,1000,'#ffffff');
    t('新干线'+label+'换乘口　신칸센 '+(label==='南'?'남쪽':'북쪽')+' 갈아타는 곳',c,490,38,1000,'#e8f3ea');
    const parts=lines.replace('（長野経由）','(長野経由)').split('・');
    t(parts.slice(0,4).join('・'),c,600,56,1000,'#ffffff');t(parts.slice(4).join('・'),c,668,56,1000,'#ffffff');
    t('Tōhoku・Yamagata・Akita・Hokkaidō',c,730,34,1000,'#e8f3ea');t('Jōetsu・Hokuriku (via Nagano) Shinkansen',c,774,34,1000,'#e8f3ea');
    pictogram(g,r,c-90,860,180,'#1f8a4c')
   }
   // Notices stuck beside the lettering.
   for(const [x,y,head] of [[280,560,'#d62828'],[1560,560,'#1b5fb0'],[300,980,'#2a7d2e']]){
    r(x,y,200,280,'#f6f4ee');r(x,y,200,42,head);for(let k=0;k<6;k++)r(x+20,y+70+k*32,160,10,'#c9c5bb')
   }
  })
 }
 function liftPlateTex(op,label,en){
  return ink(768,1152,(g,r,t)=>{
   r(0,0,768,1152,'#ffffff');
   if(op==='central'){
    pictogram(g,r,214,70,340,'#1b5fb0');t(label+'のりかえ口',384,520,74,660,'#15171a');t(en+' Transfer',384,600,40,660,'#2b2f33');
    r(60,700,648,330,'#1b5fb0');t('東海道・山陽',384,790,70,600,'#ffffff');t('新幹線のりば  →',384,890,66,600,'#ffffff');t('Tōkaidō · Sanyō Shinkansen',384,980,34,600,'#dbe8ff')
   }else{
    pictogram(g,r,214,70,340,'#1f8a4c');t(label+'のりかえ口',384,520,74,660,'#15171a');t(en+' Transfer',384,600,40,660,'#2b2f33');
    r(60,700,648,330,'#1b5fb0');t('東海道・山陽',384,790,70,600,'#ffffff');t('新幹線  →',384,890,70,600,'#ffffff');t('Tōkaidō · Sanyō Shinkansen',384,980,34,600,'#dbe8ff')
   }
  })
 }
 const noticeTex=kind=>ink(512,384,(g,r,t)=>{
  if(kind==='qr'){r(0,0,512,384,'#f07d16');t('QR Ticket',256,70,62,460,'#ffffff');r(60,130,392,170,'#ffffff');t('Scan → Tap',256,215,44,360,'#f07d16');t('Need both tickets through',256,340,26,460,'#ffffff')}
  else if(kind==='ic'){r(0,0,512,384,'#ffffff');r(0,0,512,70,'#1b5fb0');t('ここまでICをご利用',256,36,40,480,'#ffffff');t('きっぷを先に入れて',256,130,42,460,'#15171a');t('ICをタッチ',256,190,42,460,'#15171a');r(70,240,180,100,'#d9e6f5');r(300,240,150,100,'#5ac56a');t('IC',375,292,48,120,'#ffffff')}
  else{r(0,0,512,384,'#ffffff');r(0,0,512,70,'#1b5fb0');t('ここまで切符でご利用',256,36,40,480,'#ffffff');t('かさねて投入',256,150,46,460,'#15171a');r(110,220,290,110,'#d9e6f5');r(150,250,110,50,'#ffffff');r(270,250,110,50,'#ffffff')}
 });
 function tracksTex(op,lines,tracks){
  const central=op==='central',col=central?'#1b5fb0':'#1f8a4c';
  return ink(2048,256,(g,r,t)=>{
   r(0,0,2048,256,'#ffffff');r(0,0,2048,8,col);r(0,248,2048,8,col);
   t('↑',90,128,150,150,col);pictogram(g,r,180,48,160,col,'#ffffff');
   t(lines+'のりば',900,80,76,1000,col);t((central?'Tōkaidō, Sanyō':'Tōhoku, Jōetsu, Hokuriku')+' Shinkansen Tracks',900,170,40,1000,'#2b2f33');
   const nums=tracks.replace('〜','-').split('-').map(Number);
   let x=1440;for(let n=nums[0];n<=nums[1];n++){r(x,58,120,140,col);t(String(n),x+60,128,86,110,'#ffffff');x+=136}
  })
 }
 function wideLed(op){
  return ink(2048,640,(g,r,t)=>{
   const central=op==='central';
   const rows=central?[['のぞみ','--:--','新大阪','14','16両'],['のぞみ','--:--','博多','15','16両'],['ひかり','--:--','岡山','16','16両'],['こだま','--:--','名古屋','17','16両'],['のぞみ','--:--','新大阪','18','16両'],['こだま','--:--','静岡','19','16両']]:
    [['はやぶさ','--:--','新函館北斗','20','10両'],['やまびこ','--:--','仙台','21','17両'],['とき','--:--','新潟','22','12両'],['かがやき','--:--','金沢','23','12両'],['なすの','--:--','郡山','20','17両'],['あさま','--:--','長野','21','12両']];
   r(0,0,2048,640,'#0d0f12');r(0,0,2048,72,central?'#f4f4f0':'#1f6f43');
   const hc=central?'#15171a':'#ffffff';
   for(const [x,s] of [[260,'列車名  Train'],[640,'発車  Dep.'],[1040,'行先  Destination'],[1440,'番線  Track'],[1800,'両数  Cars']])t(s,x,36,30,360,hc);
   rows.forEach(([a,b,c,d,e],i)=>{const y=130+i*84;t(a,260,y,46,380,'#ffb14a');t(b,640,y,46,300,'#f3f0e4');t(c,1040,y,46,520,'#f3f0e4');t(d,1440,y,46,160,'#f3f0e4');t(e,1800,y,38,200,'#9dd7ff')});
   t('行先表示例 　Sample display, not a timetable',1024,620,20,900,'#6f7680');
   for(let y=76;y<640;y+=4)r(0,y,2048,1,'#0000004d')
  })
 }
 // A round sign column wrapped in one texture whose middle faces the room.
 function signColumn(cx,cz,a,r,y0,y1,tex,N=28){
  for(let j=0;j<N;j++){
   const f0=-PI+2*PI*j/N,f1=f0+2*PI/N;
   const p=(f,y)=>[cx+r*sin(a+f),y,cz+r*cos(a+f)];
   quad(p(f0,y0),p(f1,y0),p(f1,y1),p(f0,y1),white,tex,1/N,1,j/N,0)
  }
  quad([cx-r,y1,cz-r],[cx+r,y1,cz-r],[cx+r,y1,cz+r],[cx-r,y1,cz+r],0xd8dadb,lit)
 }
 // Shinkansen transfer gates as a closed recess: granite floor, an optional
 // flight (JR Central concourses sit about a metre higher), gate machines
 // with the operator's colour, wide departure boards, a lit header, wrapped
 // sign columns and lit plates at the mouth. Walkers stay in the passage:
 // the recess is outside every room footprint.
 function transferGate(a,wall,u0,u1,op,{label='南',en='South',lines='東北・山形・秋田・北海道・上越・北陸（長野経由）新幹線',
  linesEn='Tohoku / Joetsu / Hokuriku Shinkansen',tracks='20〜23',steps=0,ceil=3.55,depth}={}){
  const {B,P,Q,L,W}=frame(a,wall),w=u1-u0,uc=(u0+u1)/2,central=op==='central',colour=operatorColour(op);
  const rise=.155,tread=.31,top=steps*rise,flightStart=1.9,flightEnd=flightStart+steps*tread;
  depth??=flightEnd+6.6;
  // Floors, flight, tactile guidance.
  Q(u0,u1,0,steps?flightStart:depth,.004,white,granite,w/3,(steps?flightStart:depth)/3);
  if(steps){
   for(let i=0;i<steps;i++){
    const h=(i+1)*rise;
    B(uc,h/2,flightStart+(i+.5)*tread,w,h,tread,tone.granite,lit);
    B(uc,h-.006,flightStart+i*tread+.035,w-.08,.012,.07,tone.yellow,lit)
   }
   Q(u0,u1,flightEnd,depth,top+.004,white,granite,w/3,(depth-flightEnd)/3);
   Q(u0+.2,u1-.2,flightStart-.65,flightStart-.05,.012,white,dots,(w-.4)/.33,2);
   Q(u0+.2,u1-.2,flightEnd+.1,flightEnd+.7,top+.012,white,dots,(w-.4)/.33,2);
   for(const u of [uc-1.4,uc+1.4,u0+.08,u1-.08]){
    L(u,.95,flightStart-.35,u,.95+top,flightEnd+.35,.035,tone.steel);
    for(const [v,y] of [[flightStart-.35,0],[flightEnd+.35,top]])B(u,y+.5,v,.04,1,.04,tone.steel,lit)
   }
  }
  const gv=depth-2.4;
  Q(uc-.16,uc+.16,0,steps?flightStart-.7:gv-1.3,.012,white,dots,1,(steps?flightStart-.7:gv-1.3)/.33);
  if(steps)Q(uc-.16,uc+.16,flightEnd+.75,gv-1.3,top+.012,white,dots,1,(gv-1.3-flightEnd-.75)/.33);
  // Ceiling, walls.
  Q(u0,u1,0,depth,ceil,white,panelTex('white'),w/2.4,depth/2.4);
  const nl=max(2,round(w/2.4));
  for(let k=0;k<nl;k++)for(const v of [depth*.25,depth*.5,depth*.78]){
   const [x,z]=W(u0+(k+.5)*w/nl,v);box(x,ceil-.006,z,.3,.012,.3,0xb4b2ab,lit);box(x,ceil-.016,z,.2,.012,.2,tone.cream,lit)
  }
  P(u0+.01,ceil/2,depth/2,depth,ceil,'plus',0xe9e6df,lit);
  P(u1-.01,ceil/2,depth/2,depth,ceil,'minus',0xe9e6df,lit);
  P(uc,ceil/2,depth-.01,w,ceil,'room',0xeeebe4,lit);
  B(uc,.08,depth-.03,w,.16,.06,0x5b5752,lit);
  // Departure boards and the track sign on the back wall.
  const boards=w>11?3:2,bw=min(4.4,(w-1)/boards-.3),by=top+2.5;
  for(let k=0;k<boards;k++){
   const bu=uc+(k-(boards-1)/2)*(bw+.3);
   B(bu,by,depth-.12,bw+.08,bw*.3125+.08,.2,0x14171a,lit);P(bu,by,depth-.23,bw,bw*.3125,'room',white,wideLed(op))
  }
  B(uc,top+1.56,depth-.1,min(w-1,8),.46,.16,0xffffff,lit);P(uc,top+1.56,depth-.19,min(w-1,8)-.06,.42,'room',white,tracksTex(op,lines,tracks));
  // Gate machines.
  const n=min(8,floor((w-2.6)/1.22));
  for(let k=0;k<n;k++){
   const gu=uc+(k-(n-1)/2)*1.22;
   B(gu,top+.5,gv,.36,1.0,2.0,0xc9cdcf,lit);
   B(gu,top+1.03,gv,.38,.06,2.02,0xd9dcdd,lit);
   for(const s of [-1,1]){
    B(gu,top+1.09,gv+s*.78,.4,.1,.44,colour,lit);
    B(gu,top+1.13,gv+s*.55,.3,.012,.26,0x9fdcff,lit);
    B(gu+.19*s,top+.6,gv,.014,.5,1.9,colour,lit);
    B(gu,top+.82,gv+s*1.0,.2,.14,.02,0x1b1e22,lit);B(gu,top+.82,gv+s*1.012,.16,.1,.006,0x6fe0b0,lit)
   }
   if(k<n-1){B(gu+.61,top+.55,gv,.03,.46,.9,colour,lit);B(gu+.61,top+.15,gv,.05,.3,.4,0x6b7275,lit)}
  }
  const first=uc-(n-1)/2*1.22-.18,last=uc+(n-1)/2*1.22+.18;
  for(const [p,q] of [[u0+.05,first-.05],[last+.05,u1-.05]])if(q-p>.2){
   B((p+q)/2,top+.6,gv,q-p,1.1,.05,0xd3e1e6,lit);B((p+q)/2,top+1.14,gv,q-p,.05,.07,tone.steel,lit)
  }
  // Header at the mouth, notice boards under it, lit plates on the side walls.
  const hh=central?.78:.72;
  B(uc,ceil-.04-hh/2,.3,w,hh,.22,central?0xfbfbf7:tone.ink,lit);
  P(uc,ceil-.04-hh/2,.185,w-.1,hh-.06,'room',white,headerTex(op,label,en,lines,tracks));
  if(central)for(const [k,kind] of [[-1,'qr'],[0,'ic'],[1,'ticket']]){
   const u=uc+k*2.0;if(u-.55<u0+.5||u+.55>u1-.5)continue;
   B(u,ceil-.08-hh-.45,.3,1.1,.82,.06,0xffffff,lit);P(u,ceil-.08-hh-.45,.265,1.06,.78,'room',white,noticeTex(kind));
   B(u,ceil-.08-hh-.02,.3,.03,.06,.03,tone.steel,lit)
  }
  const plate=liftPlateTex(op,label,en);
  for(const [u,side,d] of [[u0+.02,'plus',.12],[u1-.02,'minus',-.12]]){
   B(u+d/2,2.3,1.55,abs(d),2.4,1.6,0xfdfdfa,lit);
   P(u+d,2.3,1.55,1.54,2.34,side,white,plate)
  }
  // Wrapped sign columns at the mouth.
  const tex=columnTex(op,label,en,lines,tracks);
  for(const u of [u0+.95,u1-.95]){const [cx,cz]=W(u,.95);signColumn(cx,cz,a,.6,0,ceil,tex)}
  return {top,depth}
 }

 return {posters,screen,granite,dots,vinyl,panelTex,ledTex,pillarTex,headerTex,bandTex,exitSignTex,
  ceilingPanels,troughs,downlights,soffit,posterRow,band,exitSign,mapBoard,hoseCabinet,clock,vending,frame,kiosk,transferGate,signColumn}
}
