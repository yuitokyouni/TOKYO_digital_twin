// Public passage between Maruchika B1 and the south side of Gyoko Gallery.
// The map gives the offset turns, not survey distances. The light stone,
// display frames and cornice are interpreted from a corridor reference.
// The prints below are original, schematic illustrations, not current exhibits.
const H=Math.PI/2,white=0xffffff,metal=0x695b47,brass=0xb29357;
const Y=2.88,roof=6,mid=(Y+roof)/2;
export function drawMaruGyoko({box,panel,beam,quad,block,slab,inked,paving,light,dots,tactile,wall,ceiling,board,oak}){
 // Partition the elbow instead of drawing three overlapping floors. Only
 // the six exposed perimeter runs have walls, with both landing edges open.
 const marble=inked(960,648,(g,r)=>{
  const wash=g.createLinearGradient(0,0,0,648);
  for(const [t,c] of [[0,'#8d8374'],[.075,'#d9ccba'],[.17,'#eee5d6'],[.81,'#dfd7c9'],[.91,'#eae3d9'],[1,'#a99b8a']])wash.addColorStop(t,c);
  r(0,0,960,648,wash);
  for(let j=0;j<6;j++)for(let i=0;i<4;i++){
   const x=240*i,y=108*j;
   r(x,y,240,108,(i*7+j*13)%5<2?'#6653370b':'#fffdf214');
   for(let k=0;k<62;k++)r(x+(k*29+j*47+i*5)%181,y+(k*37+i*41)%107,7+(k*23)%51,1,k%2?'#84736311':'#fff4ea37');
   r(x,y,240,1.6,'#92897e');r(x,y+1.6,240,1,'#fff8ee');r(x,y,1.3,108,'#9b9487')
  }
 });
 const cove=inked(512,32,(g,r)=>{
  const wash=g.createLinearGradient(0,0,512,0);
  for(const [t,c] of [[0,'#fcfcf5'],[.08,'#fffeee'],[.22,'#ede9df'],[.5,'#dcd9d1'],[.78,'#ede9df'],[.92,'#fffeee'],[1,'#fcfcf5']])wash.addColorStop(t,c);
  r(0,0,512,32,wash)
 });
 const stone=inked(768,768,(g,r)=>{
  const grad=g.createLinearGradient(0,0,768,0);
  for(const [offset,c] of [[0,'#f4eee3'],[.12,'#d8d4cb'],[.5,'#c5bfb4'],[.88,'#d8d4cb'],[1,'#f4eee3']])grad.addColorStop(offset,c);
  r(0,0,768,768,grad);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   const x=96*i,y=96*j;
   r(x,y,96,96,(i*7+j*3)%5<2?'#766e620d':'#fff5de10');
   r(x,y,96,1,'#978d81');r(x,y,1,96,'#aca69d')
  }
  for(let n=0;n<21000;n++)r((n*321.81)%768,(n*n*23.22)%768,1.7,1.05,n%2?'#79594916':'#fffcea31')
 });
 const room=(a,b,l,r)=>{
  const x=(a+b)/2,z=(l+r)/2,w=b-a,d=r-l;
  slab(x,Y,z,w,d,white,stone,1,d/6);
  slab(x,roof,z,w,d,white,cove,1,1,true)
 };
 room(162,168,-252,-236);room(168,173.66,-252,-244);room(173.66,179.66,-281.6,-244);
 // All offsets face into the passage; the guide strip is unobstructed.
 function side(x,z,angle,w){
  const s=Math.sin(angle),c=Math.cos(angle),alongX=Math.abs(s)<.1;
  const strip=(v,h,t,d,col,m=light)=>box(x+s*v,h,z+c*v,alongX?w:d,t,alongX?d:w,col,m);
  panel(x,mid,z,w,roof-Y,angle,white,marble,w/4.72,1);
  strip(.04,Y+.071,.142,.079,metal);
  strip(.057,Y+.14,.062,.09,0xfffef9);
  strip(.053,Y+.194,.042,.12,0x998976);
  strip(.06,roof-.124,.246,.123,0xc9bfae);
  strip(.23,roof-.202,.12,.39,0xd4c7b0);
  strip(.44,roof-.181,.078,.084,0x8d8068);
  strip(.47,roof-.132,.052,.13,0xfffdf2);
  strip(.52,roof-.203,.062,.102,0xe6dfcf);
  slab(x+s*.164,Y+.007,z+c*.164,alongX?w:.29,alongX?.29:w,0xafa494,paving,w/5.8,.1)
 }
 side(162,-244,H,16);side(168,-240,-H,8);
 side(167.83,-252,0,11.66);side(173.83,-244,Math.PI,11.66);
 side(173.66,-266.8,H,29.6);side(179.66,-262.8,-H,37.6);
 for(const [x,z,w,d] of [[165,-240,6,8],[170.83,-248,17.66,8],[176.66,-266.8,6,29.6]]){
  const along=w>d,run=along?w:d,n=Math.ceil(run/3.25);
  for(let j=0;j<n;j++)for(const k of [-1,1]){
   const u=(j+.5-n/2)*run/n,X=x+(along?u:k*1.61),Z=z+(along?k*1.74:u);
   box(X,roof-.026,Z,.174,.043,.174,0x857e75,light);
   box(X,roof-.054,Z,.126,.016,.126,0xfffcf3,light)
  }
 }
 const art=[
  ['行幸通り','#8eb4b4','#ded6be','#487473','#243d43'],
  ['一号館広場','#d6b099','#e3c591','#b06349','#672f25'],
  ['馬場先濠','#788ea2','#d5d7cd','#497082','#334555'],
  ['丸の内仲通り','#e2bc6e','#ead5a1','#a6945c','#564731']
 ].map(([title,sky,haze,facade,ink],i)=>inked(432,672,(g,r,t)=>{
  r(0,0,432,672,'#faf6ea');
  const grad=g.createLinearGradient(0,38,0,532);grad.addColorStop(0,sky);grad.addColorStop(1,haze);
  r(32,35,368,502,grad);
  g.fillStyle='#fff2c7';g.beginPath();g.arc(118+i*44,180-i*24,44,0,2*Math.PI);g.fill();
  for(let j=0;j<8;j++){
   const x=32+46*j,h=52+(i*44+j*39)%196;
   r(x,449-h,45,h,j%3?facade:ink);
   for(let y=456-h;y<438;y+=12)for(let u=0;u<4;u++)r(x+6+u*9,y,4.2,5.8,(j+u)%3?'#f8f1de8c':'#f6ddb467')
  }
  r(32,449,368,88,ink);
  for(let j=0;j<18;j++)r(38+(j*44)%201,457+j*4,52+(j*41)%97,1.9,haze);
  t(title,34,591,32,360,ink);t('M A R U N O U C H I    /    T O K Y O',35,632,14,308,ink);
  r(366,594,29,37,facade);t('0'+(i+1),380,613,17,27,'#fff','center')
 }));
 function frame(x,z,s,i){
  const y=Y+1.53,angle=s*H;
  box(x+s*.054,y,z,.107,1.88,1.235,metal,light);
  box(x+s*.111,y,z,.025,1.838,1.198,brass,light);
  panel(x+s*.13,y,z,1.137,1.77,angle,white,art[i%art.length]);
  for(const k of [-1,1]){
   box(x+s*.131,y,z+k*.58,.044,1.814,.021,0xddc38a,light);
   box(x+s*.131,y+k*.897,z,.044,.022,1.178,0xe7d5af,light)
  }
 }
 for(let j=0;j<7;j++){
  frame(173.66,-254.4-j*4.08,1,j);
  frame(179.66,-254.4-j*4.08,-1,j+2)
 }
 // Dark bronze directional panels on stone. Use the district board type
 // for overhead confirmations, a larger arrow at eye level on each turn.
 const north=['新丸ビル・行幸地下通路','Shin-Marunouchi Bldg. / Gyoko Gallery'];
 const south=['丸ビル・丸チカ','Marunouchi Bldg. / Maruchika'];
 function turn(x,z,angle,arrow,[ja,en]){
  const m=inked(1280,228,(g,r,t)=>{
   r(0,0,1280,228,'#272b2d');r(0,218,1280,5,'#c9aa69');
   const right=arrow==='→';
   t(arrow,right?1144:133,112,163,190,'#ffe4a1','center');
   t(ja,right?533:744,81,75,929,'#fffefa','center');
   t(en,right?533:744,161,37,937,'#e6ded4','center')
  });
  const side=Math.abs(angle)===H,dx=Math.sin(angle),dz=Math.cos(angle),h=Y+1.65;
  box(x+dx*.085,h,z+dz*.085,side?.14:4.53,.87,side?4.53:.14,0x9e835c,light);
  panel(x+dx*.16,h,z+dz*.16,4.46,.8,angle,white,m)
 }
 turn(165,-252,0,'→',north);turn(179.66,-248,-H,'←',north);
 turn(176.66,-244,Math.PI,'→',south);turn(162,-248,H,'←',south);
 board(176.66,-265.3,0,4.08,[['↑',...north]],[['↑',...south]],Y);
 // Rotate the east-west tile UVs with the path. At each corner switch to
 // a 2 x 2 warning square rather than crossing two parallel guide strips.
 slab(165,Y+.017,-241.84,.32,11.68,white,tactile,1,36.5);
 // Match the four brass ribs on the north landing, down to the spacing of
 // the join. Start with a warning block at the transition from yellow tile.
 for(let j=0;j<4;j++){
  const x=176.66+(j-1.5)*.069;
  slab(x,Y+.013,-264.96,.035,33.28,0x938165,light);
  slab(x,Y+.018,-264.96,.027,33.28,0xe3c997,light);
  slab(x-.008,Y+.019,-264.96,.006,33.28,0xffedc5,light)
 }
 const h=Y+.017;
 quad([165.32,h,-248.16],[165.32,h,-247.84],[176.34,h,-247.84],[176.34,h,-248.16],white,tactile,1,34.44);
 for(const x of [165,176.66])slab(x,Y+.021,-248,.64,.64,white,dots,2,2)
}
