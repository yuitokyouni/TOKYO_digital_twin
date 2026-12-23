// Original window backgrounds for Marunouchi Brick Square. The architecture,
// plate glass, street reflections and signs are separate from these interiors.
// Retail references: https://www.marunouchi.com/tenants/9114/ and /tenants/9102/
const {sin,cos,PI,floor}=Math;
function studio(g,w,h,r,R){
 const oval=(x,y,a,b,col,theta=0)=>{
  g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,theta,0,2*PI);g.fill()
 };
 const poly=(c,...points)=>{
  g.fillStyle=c;g.beginPath();for(const p of points)g.lineTo(...p);g.closePath();g.fill()
 };
 const stroke=(c,size,...points)=>{
  g.strokeStyle=c;g.lineWidth=size;g.beginPath();for(const p of points)g.lineTo(...p);g.stroke()
 };
 function gradient(x,y,a,b,colors,side=false){
  const t=g.createLinearGradient(x,y,side?x+a:x,side?y:y+b);
  colors.forEach((c,i)=>t.addColorStop(i/(colors.length-1),c));r(x,y,a,b,t)
 }
 function glow(x,y,a,col='#ffde9077'){
  const t=g.createRadialGradient(x,y,0,x,y,a);t.addColorStop(0,col);t.addColorStop(1,'#ffcb7000');
  r(x-a,y-a,a*2,a*2,t)
 }
 function finish(){
  for(let i=0;i<16500;i++)r(R()*w,R()*h,1+R(),1,R()>.5?'#fef0d915':'#2212070f');
  const t=g.createRadialGradient(w/2,h/2,155,w/2,h/2,w*.61);
  t.addColorStop(0,'#26120300');t.addColorStop(.66,'#2612030e');t.addColorStop(1,'#2612036b');
  r(0,0,w,h,t)
 }
 function lights(points){
  for(const [x,y,a] of points){
   glow(x,y,a*8);oval(x,y,a+3,a*.31,'#382718');oval(x,y+1,a,a*.23,'#fff6dc')
  }
 }
 return {oval,poly,stroke,gradient,glow,lights,finish}
}

function florist(g,w,h,r,R){
 const {oval,poly,stroke,gradient,glow,lights,finish}=studio(g,w,h,r,R);
 gradient(0,0,w,h,['#a98d71','#f1deb9','#fff1ca','#b39b72','#e4ccac']);
 poly('#5e685c',[0,0],[168,98],[168,459],[0,612]);
 poly('#504e43',[1024,0],[855,99],[855,458],[1024,595]);
 gradient(166,99,695,352,['#8e765f','#ece2c9','#aba084']);
 for(let i=0;i<=8;i++){
  const x=166+i*86;
  r(x,99,5,356,'#84745f');r(x+5,103,2,344,'#fff8e9');
  if(i>1&&i<6){
   gradient(x+11,128,64,258,['#87927f','#c7ccae','#5a6454']);
   r(x+12,266,64,4,'#ede4cb')
  }
 }
 gradient(0,451,w,189,['#9f8a70','#f7e1c4']);
 for(let i=-6;i<=6;i++)stroke('#6b584542',1,[477+i*79,451],[477+i*159,h]);
 for(const y of [465,489,525,585])r(0,y,w,1,'#80624e61');
 for(const s of [0,1]){
  g.save();if(s){g.translate(w,0);g.scale(-1,1)}
  for(let j=0;j<3;j++){
   const x=17+51*j;
   stroke('#e2d2ad',7,[x,x*.6],[x,604-x*.89]);
   stroke('#353c36',3,[x+5,x*.6],[x+5,604-x*.89]);
  }
  for(const y of [185,306,404])stroke('#ecd6ae',7,[0,y*1.55-90],[165,y]);
  g.restore()
 }
 for(const [x,y] of [[160,23],[880,23],[340,55],[725,55]])stroke('#6a5b50',4,[x,0],[x<500?415:610,102]);
 lights([[99,32,22],[370,38,19],[667,37,19],[939,32,22],[209,85,12],[793,85,12]]);
 for(const x of [416,483,559]){
  const y=x===483?197:161;
  r(x-1,66,2,y-66,'#7a5a37');
  glow(x,y,85,'#fff1bde0');oval(x,y,21,23,'#ffefb6');oval(x-3,y,14,21,'#fffbe2');r(x-6,y-24,12,5,'#966d32')
 }
 // Branches recede into the display before the urns and cut-flower bundles.
 const greens=['#18301f','#284b32','#446124','#607840','#87964a','#707f50','#a3ac6c'];
 function leaf(x,y,size,angle,tone){
  g.save();g.translate(x,y);g.rotate(angle);
  g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(size*.6,-size*.48,size,0);
  g.quadraticCurveTo(size*.42,size*.54,0,0);g.fillStyle=tone;g.fill();
  stroke('#e9fac938',.85,[0,0],[size*.85,0]);g.restore()
 }
 function sprays(x,y,height,n){
  for(let j=0;j<n;j++){
   const dx=(R()-.5)*height*.84,dy=height*(.56+R()*.5);
   const u=x+dx*.2,v=y-dy*.54;
   stroke('#4d4522',1+R()*2,[x,y],[u,v],[x+dx,y-dy]);
   for(let i=0;i<12;i++){
    const t=R(),side=R()<.5?-1:1,X=u+(x+dx-u)*t,Y=v+(y-dy-v)*t;
    const a=X+side*R()*56,b=Y-10-R()*35;
    stroke('#3d4a25',1.2,[X,Y],[a,b]);
    for(let k=0;k<3;k++)leaf(a,b,9+R()*18,PI*(R()*1.3-.96),greens[floor(R()*7)])
   }
  }
 }
 const palettes=[
  ['#ad886b','#ebdcbc','#fff7dd'],['#9c213a','#e45561','#ff9493'],
  ['#a66945','#f59e6c','#ffd6a2'],['#69647d','#aea4d2','#f0d5fb'],
  ['#bd8691','#f5b4bc','#ffe8e4'],['#9c651c','#f5bd44','#ffeb98']
 ];
 function bloom(x,y,s,k){
  const [a,b,c]=palettes[k],q=R()*PI;
  oval(x+1,y+2,s,s*.89,a);
  for(let j=0;j<10;j++){
   const t=j*.628+q;oval(x+s*.63*cos(t),y+s*.55*sin(t),s*.48,s*.32,j%3?b:c,t)
  }
  for(let j=0;j<7;j++){
   const t=j*.897+q;oval(x+s*.29*cos(t),y+s*.25*sin(t),s*.38,s*.207,j%2?c:b,t+1.4)
  }
  oval(x,y,s*.21,s*.17,k===0?'#d4b23b':a)
 }
 function bouquet(x,y,s,k,n=19){
  oval(x+9*s,y+5*s,57*s,12*s,'#3c231e64');
  const rim=y-79*s;
  for(let i=0;i<80;i++){
   const angle=PI*1.35*R()-PI*1.16;
   const xx=x+68*s*cos(angle)*R(),yy=rim-50*s+49*s*sin(angle)*R();
   stroke('#52603a',1.6*s,[x+(R()-.5)*30*s,y-13*s],[xx,yy]);
   leaf(xx,yy,s*(18+29*R()),angle,greens[floor(R()*7)])
  }
  const shade=['#454844','#a6a79c','#d7d3bc','#7a7a6f','#d3c7a4','#454943'];
  gradient(x-31*s,rim,62*s,79*s,shade,true);
  oval(x,y,31*s,5*s,'#636457');oval(x,rim,32*s,6*s,'#313921');
  for(let i=0;i<8;i++)stroke('#c3d3a471',1.8*s,[x+(R()-.5)*53*s,rim],[x+(R()-.5)*48*s,y-9*s]);
  for(let i=0;i<n;i++){
   const t=R()*2*PI,d=Math.sqrt(R()),X=x+57*s*cos(t)*d,Y=rim-47*s+43*s*sin(t)*d;
   bloom(X,Y,s*(7+R()*12),R()<.24?0:k)
  }
  for(let j=0;j<23;j++){
   const a=R()*PI*2;
   leaf(x+s*51*cos(a),rim-45*s+s*44*sin(a),s*(14+R()*22),a+R()-.5,greens[floor(R()*7)])
  }
 }
 sprays(239,420,273,12);sprays(792,461,315,15);
 for(const [x,y,s,k] of [[342,399,.68,2],[411,403,.72,1],[577,404,.89,5],[667,410,.82,0]])bouquet(x,y,s,k);
 gradient(267,407,439,70,['#e2cd97','#7d6a48','#b19b74']);
 r(264,404,445,9,'#fbefd1');
 gradient(43,469,303,142,['#554836','#806647','#3b3428']);
 gradient(646,459,344,164,['#715736','#a68455','#44311d']);
 for(let i=0;i<12;i++)r(665+i*26,461,2,151,'#3e271c85');
 sprays(89,476,297,8);sprays(961,550,354,8);
 for(const [x,y,s,k] of [[95,464,1.36,0],[202,458,1.07,4],[299,459,1,2],[714,452,1.26,0],[836,443,1.59,4],[922,453,1.12,5],[81,594,1.39,3],[229,598,1.18,0],[338,582,1.04,1],[694,576,1.14,2],[814,612,1.4,1],[962,604,1.6,0]])bouquet(x,y,s,k,31);
 for(const [x,y] of [[181,289],[703,320],[940,251]])glow(x,y,115,'#ffefb137');
 finish()
}

function bakery(g,w,h,r,R){
 const {oval,poly,stroke,gradient,glow,lights,finish}=studio(g,w,h,r,R);
 gradient(0,0,w,h,['#782325','#efb768','#a75535','#331815','#c39166']);
 // Deep red lacquer ceiling and recessed gold counter lighting.
 poly('#56201c',[0,0],[1024,0],[884,108],[128,108]);
 for(let i=-4;i<=4;i++)stroke('#d85a3b65',3,[512+i*160,0],[512+i*99,108]);
 r(0,111,w,291,'#280e0d');r(0,105,w,5,'#f5bd75');
 lights([[39,14,19],[280,19,13],[542,19,14],[779,19,14],[968,14,18],[185,77,9],[407,79,9],[619,78,9],[835,75,9]]);
 function baguette(x,y,a,s=1){
  g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);
  const t=g.createLinearGradient(-12,0,12,0);
  ['#863817','#d58a3a','#ffe3a0','#cb752e','#783012'].forEach((c,i)=>t.addColorStop(i/4,c));
  oval(0,0,11,67,t);
  for(let i=0;i<6;i++){
   const v=i*19-47;oval(0,v,9.5,3.4,'#88421dcc',-.68);oval(1,v+1.75,8,2.8,'#ffe2a9',-.68)
  }
  for(let i=0;i<64;i++)oval(R()*13-6.5,R()*96-55,.8,.8,'#fff8c08c');
  g.restore()
 }
 function pastry(x,y,s,type){
  g.save();g.translate(x,y);g.scale(s,s);
  oval(2,1,26,5,'#1b090566');
  if(type===0){
   for(let i=-3;i<=3;i++){
    const a=-i*.19;
    oval(i*6,-13+i*i*.9,5.1,13-i*i*.7,'#8b3816',a);
    oval(i*6+.6,-15+i*i*.9,4.2,10-i*i*.5,'#e18b36',a);
    oval(i*6-1,-20+i*i*1.09,2.7,4.8-i*i*.24,'#ffdc72',a)
   }
  }else if(type===1){
   const t=g.createLinearGradient(0,-29,0,1);
   ['#ffd57d','#da8b3c','#84330e','#f6a84a'].forEach((c,i)=>t.addColorStop(i/3,c));
   oval(0,-13,21,15,t);
   for(let i=-1;i<=1;i++)oval(i*10,-21+i*i,1.8,6,'#ffe2a7',.59)
  }else if(type===2){
   r(-19,-23,38,23,'#69220e');r(-19,-21,38,14,'#ad4f21');
   oval(0,-21,20,5,'#562214');r(-15,-24,27,1.5,'#d59767')
  }else{
   oval(0,-9,21,9,'#b26820');oval(0,-14,20,7,'#ffde93');
   for(let k=0;k<7;k++)oval(k*4.2-13,-19-R()*5,4.5,5,k%2?'#b61a25':'#eb4532')
  }
  g.restore()
 }
 function tag(x,y,s){
  g.save();g.translate(x,y);g.scale(s,s);r(-1,-1,36,18,'#20150c');r(0,0,34,16,'#f0dec1');
  for(let k=0;k<3;k++)r(4,4+k*3,13+R()*14,1,'#745949');
  g.restore()
 }
 for(const [x,W] of [[10,205],[235,251],[505,170],[697,309]]){
  gradient(x,119,W,270,['#791416','#c42521','#5c1210'],true);
  for(let j=0;j<4;j++){
   const y=126+j*65;
   gradient(x+9,y,W-18,54,['#efb965','#b25524','#731e13','#4f1f10']);
   r(x+10,y,W-20,4,'#ffe9b8');
   for(let i=0;i<floor((W-19)/38);i++){
    const a=x+29+i*38;
    if(x===505){
     r(a-11,y+13,23,39,'#661818');r(a-10,y+17,20,4,'#c18c64');r(a-6,y+26,13,8,'#f6d184')
    }else pastry(a,y+50,.79+.06*R(),(i+j+floor(x/21))%3)
   }
   r(x+5,y+53,W-10,9,'#2c1710');r(x+6,y+53,W-12,2,'#e89042');
   tag(x+31,y+49,.57);tag(x+W-59,y+49,.54)
  }
  glow(x+W*.5,144,136,'#ffd5874a')
 }
 for(const [x,y] of [[83,358],[176,349],[893,361]]){
  for(let k=-3;k<=3;k++)baguette(x+10*k,y+R()*32,k*.114,.89+R()*.36);
  gradient(x-47,y+31,94,89,['#662d15','#ac6034','#39150a'],true);
  for(let j=0;j<15;j++)r(x-48,y+33+j*6,96,2,'#ca864ab3')
 }
 // Angled glazing over two lit levels, each tray has its own assortment.
 poly('#351c17',[0,491],[208,342],[880,342],[1024,460],[1024,h],[0,h]);
 poly('#f2c082',[29,460],[217,351],[861,351],[997,460]);
 gradient(37,460,950,105,['#fff1b6','#edb569','#995327']);
 for(let j=0;j<3;j++){
  const scale=.82+j*.19,len=142*scale,y=389+j*65;
  for(let k=-2;k<=2;k++){
   const x=544+k*(len+7),type=(j*2+3*k+10)%4;
   r(x-len*.5,y-19,len,27,'#533322');r(x-len*.5+2,y-17,len-4,18,'#ab713b');
   for(let i=-1;i<=1;i++)pastry(x+scale*45*i,y-6+R()*3,scale*.98,type);
   r(x-len*.5,y+3,len,4,'#f7c87c');tag(x+len*.21,y+3,scale*.76)
  }
 }
 r(31,467,957,12,'#48241a');r(34,477,952,4,'#fff0b5');
 stroke('#16181a',7,[13,539],[181,318],[891,318],[1009,540]);
 stroke('#c18365',2,[16,540],[182,321],[888,321],[1007,541]);
 for(const x of [180,406,652,890]){
  const dx=(x-540)*.35;
  poly('#e1f0ee30',[x,322],[x+35,322],[x+dx+58,546],[x+dx,546]);
  stroke('#342420',3,[x,321],[x+dx,552])
 }
 gradient(0,550,w,90,['#281110','#92140e','#bb2521','#831612']);
 r(0,551,w,7,'#211511');r(0,561,w,3,'#da9953');
 for(let i=0;i<24;i++)r(4+i*44,576,5,78,'#52090b53');
 for(const [x,y] of [[95,264],[364,358],[755,393],[882,255]])glow(x,y,101,'#ffb45744');
 finish()
}

export function brickDisplays(surface){
 return {
  flowers:surface('brick-hanahiro-interior',1024,640,florist),
  bread:surface('brick-robuchon-interior',1024,640,bakery)
 }
}
