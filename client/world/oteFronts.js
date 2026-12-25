// OOTEMORI B2 east side. The shop interiors are pictorial, with the frames,
// lintels and fittings in relief inside the existing 30 cm collision strip.
export function drawFronts({tools,ink,flat,steel,h}){
 const stone=ink(512,96,(g,r,t,grad)=>{
  r(0,0,512,96,grad(0,0,0,96,['#ae9277','#ebd4b8','#d5ba9d']));
  for(let i=0;i<128;i++)r((i*73)%512,i*49%96,40+i%60,1,i%5?'#8c62311e':'#fffad031')
 });
 for(const [z,label,cafe] of [[-422.4,'COSTA COFFEE',true],[-478.5,'tameals otemachi',false]]){
  const f=tools(label,6,z,-Math.PI/2);
  // Front elevation in cm from the north jamb. Depth increases towards the aisle.
  const X=x=>(x-640)/100;
  function trim(x,y,w,a,d,c,m=flat,back=2){
   f.box(X(x),h+y/100,(d+back)/200,w/100,a/100,(d-back)/100,c,m)
  }
  const show=ink(1280,280,(g,r,t,grad)=>{
   const wash=(x,y,w,a,...colors)=>r(x,y,w,a,grad(x,y,x,y+a,colors));
   function lamp(x,y){
    r(x-1,0,2,y,'#251917');
    const light=g.createRadialGradient(x,y,3,x,y,69);
    light.addColorStop(0,'#fff6b6');light.addColorStop(.24,'#ffbd578c');light.addColorStop(1,'#ec702000');
    r(x-69,y-69,138,138,light);
    g.beginPath();g.arc(x,y,8,0,Math.PI*2);g.fillStyle='#fffce0';g.fill()
   }
   function bottles(x,y,n){
    for(let i=0;i<n;i++,x+=14){
     const w=i%3===0?11:9,a=18+i*7%12,c=['#976024','#693517','#463e21','#35231e','#c87a34'][i%5];
     r(x-1,y-a-1,w+2,a+1,'#fff5a7');r(x,y-a,w,a,c);r(x+3,y-a-10,4,11,c);
     r(x+1,y-13,w-2,9,i%3?'#f1cd8e':'#b34721');r(x+1,y-a,1,a,'#fff9bf85')
    }
    r(x-n*14-3,y,n*14+4,6,'#2b1710');r(x-n*14-3,y+6,n*14+4,2,'#ffd478')
   }
   wash(0,0,1280,280,'#160f11','#976648','#4f301f','#221b19');
   if(cafe){
    // Bivaco. Housewares in timber boxes behind the round display stand.
    wash(36,0,588,280,'#fffcec','#f7f8ec','#ffffee','#e3d6bb');
    for(let i=0;i<5;i++){
     const y=56+i*37;
     r(211,y,394,4,'#bd874d');
     for(let j=0;j<8;j++){
      const x=211+49*j;
      r(x,y-33,3,34,'#ba8a55');
      for(let k=0;k<3;k++){
       const a=9+(i*11+j*13+k*7)%19;
       r(x+5+14*k,y-a,10,a,['#d09276','#92a48a','#eac576','#714b31','#dcd4bc'][(k+j*2+i)%5])
      }
     }
    }
    for(const x of [231,296,406,500,543])lamp(x,32);
    r(50,0,134,280,'#d7d1c5');r(50,90,126,11,'#b1aca3');
    t('bivaco',125,72,22,95,'#29221d');
    r(72,68,12,11,'#29221d');r(76,72,4,4,'#fffee2');
    g.beginPath();g.moveTo(69,68);g.lineTo(78,61);g.lineTo(87,68);g.fillStyle='#29221d';g.fill();
    for(const x of [242,524]){
     r(x-4,148,8,120,'#574736');r(x-42,150,84,5,'#5a4839');
     for(let i=0;i<7;i++){
      const u=x-36+i*10,a=58+i*11%35;
      r(u,156,9,a,['#272524','#b88c7c','#675549'][i%3]);r(u,167,9,5,'#fbd9a2');
      r(u+3,156+a,3,7,'#413b34')
     }
     r(x-27,266,54,5,'#403a33')
    }
    for(let j=0;j<4;j++){
     const y=244-j*26;
     for(let i=0;i<8;i++)r(350+i*13,y-21+i%4,11,22,['#918773','#d88582','#bb9158','#738269'][(j+i)%4]);
     r(341,y,118,5,'#fffdfa')
    }
    // COSTA. Amber rear wall, coffee machines and a rounded, fluted counter.
    wash(663,0,563,280,'#ffbc70','#ff6d2f','#e95429','#ffcf8d');
    r(688,51,125,83,'#a82924');r(688,131,130,6,'#ffe9ab');
    for(let x=725;x<=1010;x+=92)lamp(x,34);
    for(const x of [747,884]){
     r(x-32,133,62,49,'#2a2022');r(x-32,133,63,16,'#b8aea3');
     r(x-25,135,16,10,'#2e2025');r(x+1,139,20,3,'#fef4c1');
     for(let i=0;i<3;i++)r(x-26+i*18,119,14,14,'#fff7e9');
     r(x-11,163,17,15,'#863136');r(x-12,162,19,3,'#ffefc7')
    }
    r(684,182,263,92,'#8d4226');
    for(let i=0;i<43;i++)r(685+6*i,183,4,84,grad(0,180,0,275,['#b65b2a','#f4a95b','#c86839']));
    r(943,182,6,92,'#ce8042');r(965,172,37,65,'#e79136');r(969,176,29,9,'#573428');
    wash(1020,0,211,280,'#431728','#701b30','#4b1424');
    r(1036,81,168,3,'#34101d');r(1036,83,3,197,'#34101d');r(1203,83,3,197,'#34101d');
    for(let i=0;i<36;i++){
     const a=i*Math.PI/18;
     r(1118+68*Math.cos(a),147+68*Math.sin(a),4,4,'#f4cfb8')
    }
    for(const [x,y,a] of [[1099,143,-.31],[1140,137,-.85],[1121,166,.52]]){
     g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.ellipse(0,0,19,25,0,0,Math.PI*2);
     g.fillStyle='#efceb0';g.fill();g.strokeStyle='#56172e';g.lineWidth=3;g.stroke();
     g.beginPath();g.moveTo(0,-25);g.bezierCurveTo(-7,-4,7,4,0,25);g.stroke();g.restore()
    }
   }else{
    wash(0,0,1280,280,'#100f11','#231b19','#0e1113');
    for(let i=0;i<6;i++){
     const x=150+i*75;
     g.save();g.beginPath();g.moveTo(x,196);g.lineTo(x,78);
     g.bezierCurveTo(x+19,73,x+6,41,x+31,41);
     g.bezierCurveTo(x+56,41,x+41,73,x+62,78);g.lineTo(x+62,196);
     g.closePath();g.strokeStyle='#c89853';g.lineWidth=6;g.stroke();g.clip();
     wash(x,40,62,160,'#342012','#512717','#f0a54d','#673821');
     if(i%2)lamp(x+30,97);
     bottles(x+2,174,4);r(x,111,62,2,'#fbc067');g.restore()
    }
    for(const x of [40,618,686,1140])r(x,16,89,4,'#ffae58');
    wash(697,53,478,190,'#150f10','#85411f','#251411','#151518');
    wash(724,94,202,126,'#f6c160','#814126','#271a1a');
    for(const x of [758,871,1115])lamp(x,82);
    for(const y of [132,183])bottles(928,y,17);
    wash(710,197,470,82,'#4b2b1b','#241a17','#100f0e');
    for(const y of [205,235,263])r(721,y,449,2,'#94653c');
    r(731,160,170,120,'#15141a');r(735,170,165,4,'#794d32')
    for(const x of [202,355,506]){
     r(x-2,151,4,91,'#47392a');
     for(let i=0;i<95;i++){
      const a=i*2.4,d=24*Math.sin(i*1.4),y=i%74;
      r(x+Math.cos(a)*d*(.2+y/90),139+y,5,9,['#74854a','#263722','#4b5b31','#16261c'][i%4])
     }
    }
   }
   r(0,0,1280,280,grad(0,0,72,280,['#13121763','#c6d9ff12','#efc27d00','#0c0c1145']))
  });
  f.panel(0,h+1.4,.018,12.8,2.8,0,0xffffff,show);
  const dark=0x282429,brass=0xc5995f;
  trim(640,302,1280,52,21,0xffffff,stone);
  trim(640,275,1280,6,24,dark);
  for(let x=80;x<1280;x+=140)trim(x,303,1,48,22,0x957b67);
  for(const x of [30,646,1250]){
   trim(x,164,60,327,29,dark);
   for(let i=1;i<7;i++)trim(x,i*47,60,1,30,0x414044)
  }
  function sign(text,x,y,w,bg){
   const plate=ink(512,64,(g,r,t)=>{
    r(0,0,512,64,bg);t(text,256,32,40,455,'#fff6dc')
   });
   plate.map.name='ote-bay-'+(text==='TAMEALS'?label:text);
   f.panel(X(x),h+y/100,.254,w,w/8,0,0xffffff,plate)
  }
  if(cafe){
   trim(342,264,558,24,22,dark);sign('bivaco',342,264,1.52,'#282429');
   trim(399,116,109,4,17,0xfff5dd);trim(399,89,120,5,20,0xfff5dd);
   trim(399,35,128,5,22,0xfff7e2);trim(399,17,109,29,18,0xb18658);
   trim(833,274,308,7,19,0xaeb6be,steel);
   trim(1046,84,7,14,14,0xb6a999,steel);
   trim(1059,81,26,4,19,0xc7c5ba,steel);
   trim(824,100,265,6,23,0xffedc4);trim(824,96,266,2,22,0xffd18d);
   trim(868,263,3,19,23,0x483129);trim(902,263,3,19,23,0x483129);
   const costa=ink(384,160,(g,r,t)=>{
    for(const [color,k] of [['#843b29',6],['#fffbee',0]]){
     t('COSTA',192+k,55+k,113,368,color);t('COFFEE',192+k,133+k,50,250,color)
    }
   });
   costa.map.name='ote-bay-COSTA COFFEE';costa.alphaTest=.35;
   f.panel(X(885),h+2.36,.254,1.44,.6,0,0xffffff,costa)
  }else{
   trim(942,258,530,28,23,0x211e20);sign('TAMEALS',949,258,1.64,'#211e20');
   for(const x of [106,611,702,1200])trim(x,136,12,271,16,0x1a191c);
   trim(370,79,455,4,12,brass);trim(370,6,455,11,13,0x151416);
   for(const x of [736,819,902])trim(x,111,8,220,15,0xc5351e);
   for(const y of [7,124,219])trim(819,y,174,7,16,0xbd3019);
   for(const x of [810,828])trim(x,108,3,37,24,0xf5d193,steel,16);
   trim(1046,86,256,5,12,brass);
   for(const x of [202,355,506]){
    trim(x,15,26,26,24,0xbba792);trim(x,32,32,10,27,0xd1c3a4);
    trim(x,39,35,4,28,0xf1dbb0)
   }
   // Bowed oak staves, iron hoops and menu cards.
   for(const x of [964,1142]){
    for(let i=0;i<8;i++){
     const width=58-Math.abs(i-3.5)*2;
     for(let j=-3;j<=3;j++)trim(x+j*width/7,5+i*10,width/7,10,29-j*j*.7,j%2?0x58321f:0x704526)
    }
    for(const y of [11,30,59,73])trim(x,y,56,4,30,0x2f2926);
    trim(x,81,58,4,29,brass);trim(x,92,16,18,20,0xffe4ad)
   }
  }
  f.solid(0,.15,12.8,.30);f.finish()
 }
}
