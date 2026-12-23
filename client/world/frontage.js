// Street-facing shop interiors and profiled joinery. Each shop is a shallow
// three-dimensional display, with an independent backdrop, fittings and glass.
const {cos,sin,PI,floor,round,min,max,abs}=Math,H=PI/2,white=0xffffff;
function backdrop(surface){
 return surface('shops-interior',2048,384,(g,w,h,r,R)=>{
  function gradient(x,y,W,D,colors){
   const t=g.createLinearGradient(x,y,x,y+D);
   colors.forEach((c,i)=>t.addColorStop(i/(colors.length-1),c));r(x,y,W,D,t)
  }
  for(let j=0;j<8;j++){
   g.save();g.translate(256*j,0);g.scale(2/3,1);g.beginPath();g.rect(0,0,384,384);g.clip();
   const pale=j===2,brass=j===0;
   gradient(0,0,384,h,pale?['#333632','#e8cb9b','#d1b797','#e6d3b9','#696451']:['#161811','#6d543a','#b48c65','#62482f','#2e302a']);
   for(let i=0;i<24;i++)r(16*i,0,13,355,R()>.5?'#0d090a0a':'#ffc8860a');
   if(j===6||j===7){
    // The bakery uses bread racks, the furniture showroom uses timber battens.
    gradient(0,0,384,345,j===6?['#6e5144','#d9b87c','#aa6c3a']:['#6a5a4c','#ebd9b7','#c0a683']);
    if(j===6){
     for(let y of [110,184,258]){
      for(let i=0;i<12;i++){
       const x=17+i*32;
       g.fillStyle='#814523';g.beginPath();g.ellipse(x,y+18,32,13,-.8,0,2*PI);g.fill();
       g.fillStyle='#cc893e';g.beginPath();g.ellipse(x-4,y+16,29,11,-.8,0,2*PI);g.fill();
       for(let u=-1;u<=1;u++)r(x-8+u*8,y+11-u*8,10,3,'#f5cea1')
      }
      r(0,y+39,384,12,'#513d27');r(0,y+49,384,3,'#ffe4a1')
     }
    }else{
     for(let i=0;i<20;i++)r(i*19,61,7,260,'#70472d80');
     r(73,85,213,147,'#282822');r(80,91,199,134,'#e7e2cb');
     for(let i=0;i<3;i++){g.fillStyle=['#a44531','#bd9341','#354135'][i];g.beginPath();g.arc(132+53*i,158,36,0,2*PI);g.fill()}
    }
   }else if(j===5){
    // A glazed multi-storey lobby behind the central doors of the office buildings.
    gradient(0,0,384,336,['#9eb6c6','#d8e1dd','#f2dec4','#7d7461','#302e27']);
    for(let y of [0,104,192]){
     for(let i=0;i<16;i++){
      const x=i*24;
      r(x,y,2,99,'#5e5c56');r(x+3,y,1,99,'#e7e7e1');
      if(i%3===1)r(x+5,y+11,34,4,'#fffbed')
     }
     r(0,y+46,384,37,'#dbeef140');r(0,y+47,384,3,'#746a57');
     r(0,y+84,384,13,'#bcb7a9');r(0,y+97,384,7,'#635d53');
     r(0,y+91,384,2,'#fff4d6')
    }
    for(let x of [31,327]){
     const t=g.createLinearGradient(x,0,x+25,0);t.addColorStop(0,'#81796a');t.addColorStop(.55,'#e1dbcb');t.addColorStop(1,'#bba98e');
     r(x,0,25,345,t)
    }
   }else if(j===4){
    gradient(0,0,384,366,['#13171b','#525154','#292827','#17191a']);
    for(let k=0;k<3;k++)for(let i=0;i<4;i++){
     const x=i*93+15,y=k*91+58;
     r(x,y,83,87,'#66594d');gradient(x+2,y+3,79,81,['#e8d2b4','#75614d','#2d2826']);
     const col=['#2e2c2b','#262c30','#816347','#41413e'][(i+k)%4];
     r(x+28,y+22,30,25,'#101717');r(x+31,y+25,24,20,'#997f64');
     r(x+12,y+31,59,50,col);r(x+17,y+43,51,31,'#131817');r(x+20,y+46,45,25,col);
     r(x+32,y+48,18,4,'#b48e54');r(x+15,y+34,49,1,'#b19160');
     r(x+5,y+3,75,3,'#fff3c9')
    }
   }else if(j===1||j===3){
    for(let a=0;a<3;a++){
     const x=a*126+7;r(x,85,115,244,'#35291f');
     for(let b=0;b<5;b++){
      const y=88+b*47;
      gradient(x+3,y,109,44,['#fff5c6','#c28f58','#604024']);
      for(let k=0;k<9;k++){
       const sy=11+R()*20,dx=x+8+k*11;
       r(dx,y+42-sy,8,sy,['#202729','#79543e','#baaa87','#562c24','#282220'][floor(R()*5)]);
       r(dx+2,y+48-sy,4,4,'#e6d38b');if(j===3)r(dx+2,y+34-sy,4,9,'#352616')
      }
      r(x+5,y+2,104,2,'#fff9d4')
     }
    }
   }else{
    for(let i=0;i<2;i++){
     const x=22+177*i;
     r(x,70,158,241,'#302e27');gradient(x+6,76,146,226,pale?['#dfc29a','#fff4d6','#b19c82']:['#b98e56','#63412b','#2f231e']);
     g.strokeStyle=pale?'#ae7646':'#eed197';g.lineWidth=4;
     for(let k=0;k<6;k++){g.beginPath();g.ellipse(x+79,172,k*6+24,k*8+30,.41*i+.3,0,2*PI);g.stroke()}
     r(x+14,278,130,5,'#342a22');r(x+15,282,129,3,'#deb06d');
     r(x+45,248,65,29,brass?'#653320':'#5b5a4b');r(x+64,223,27,31,'#9b8065')
    }
   }
   gradient(0,316,384,68,['#312a23','#141919']);r(0,319,384,4,'#e8d1a0');
   for(let i=0;i<3;i++){
    const x=68+i*128,light=g.createRadialGradient(x,49,0,x,49,120);
    light.addColorStop(0,'#ffdf8c80');light.addColorStop(1,'#ffe6a100');r(x-120,0,240,175,light);
    r(x-22,39,44,3,'#fff4d1')
   }
   g.restore()
  }
 })
}
function merchandise(surface){
 const m=surface('shops-display',2048,384,(g,w,h,r,R)=>{
  const oval=(x,y,rx,ry,c,t=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,t,0,2*PI);g.fill()};
  for(let j=0;j<8;j++){
   g.save();g.translate(256*j,0);g.scale(2/3,1);g.beginPath();g.rect(0,0,384,384);g.clip();
   const gold='#bf9861',dark='#2b2721';
   if(j===7){
    for(let i=0;i<2;i++){
     const x=71+i*144,c=i?'#77422b':'#393f40';
     for(let t of [-1,1]){r(x+48+t*41,282,6,77,'#332c1d');r(x+48+t*43,218,4,67,'#583820')}
     oval(x+49,209,54,33,c);oval(x+49,282,58,16,c);r(x+1,279,99,11,c);
     oval(x+45,202,50,24,i?'#a25133':'#5a6061')
    }
   }else if(j===5){
    for(let i=0;i<9;i++){
     const x=95+i*24,y=92+52*sin(i*.78);
     r(x,0,1,y,'#a17d48');oval(x,y,8,11,'#ffd894');oval(x,y+1,6,8,'#fffbdd')
    }
    r(87,284,218,53,'#494135');r(89,283,215,3,'#f7e3bb');r(93,291,208,29,'#a18663');
    for(let i=0;i<22;i++)r(97+i*9,296,4,22,'#766145');
   }else if(j===4){
    for(let i=0;i<2;i++){
     const x=87+135*i,y=199+29*i;
     const c=i?'#1b2326':'#7f7465';
     r(x+21,y-41,34,46,'#1d1b17');r(x+24,y-36,28,41,'#706451');
     r(x-15,y+108,116,51,'#302f2c');r(x-15,y+106,116,5,'#e3d6b9');
     r(x,y,79,104,c);for(let n=0;n<9;n++)r(x+4+n*8,y+5,4,93,'#12181755');
     r(x+29,y+13,28,5,'#d1cebe');r(x+3,y+18,3,18,'#b79665')
    }
   }else if(j!==2){
    for(let i=0;i<2;i++){
     const x=59+i*188,y=232+13*i;r(x,y+8,9,125,dark);r(x+112,y+8,9,125,dark);r(x-6,y,133,12,gold);r(x-6,y,133,3,'#f9e3bd');
     r(x+8,y+18,105,65,j===3?'#55513f':'#58412e');
     for(let l=0;l<12;l++)r(x+9+l*8.8,y+18,2.1,65,'#c5a17665');
     if(j===0){r(x+16,y-24,85,24,'#e4c397');oval(x+57,y-47,33,25,'#baa06b');oval(x+57,y-66,18,8,'#473e25')}
     else if(j===1){
      for(let u=0;u<4;u++){r(x+8+u*26,y-37,22,37,'#243138');r(x+12+u*26,y-21,16,12,'#d3bb91')}
     }else{
      r(x+12,y-7,91,8,dark);
      for(let t=0;t<4;t++)oval(x+15+t*23,y-18,15,12,'#b66a2a',-.45);
      r(x+30,y-52,57,4,'#ead3ab')
     }
    }
   }else{
    r(32,116,320,4,gold);
    for(let k=0;k<7;k++){
     const x=61+k*43;
     r(x-1,116,2,25,gold);g.fillStyle=['#3b3932','#a67853','#e8dbc4','#72574e','#1d302d','#e3c396','#494136'][k];
     g.beginPath();for(let [u,v] of [[-29,156],[-7,136],[7,136],[30,155],[32,230],[20,238],[14,184],[23,288],[-19,288],[-15,187],[-22,230],[-33,228]])g.lineTo(x+u,v);
     g.fill();r(x,150,2,134,'#30241568');r(x+3,151,1,133,'#fffde365')
    }
   }
   const x=j%2?42:334;
   r(x-4,148,8,176,'#4c3824');
   for(let i=0;i<75;i++){
    const a=R()*6.28,o=R()*44;
    oval(x+sin(a)*o,192+cos(a)*o*1.46,11,3+R()*7,['#233a27','#2f4b32','#5f7644','#8c9963'][i%4],a)
   }
   r(x-19,278,38,62,'#775746');r(x-22,278,44,7,'#ab8868');
   for(let i=0;i<3;i++){
    const x=89+i*98,y=52+R()*40;
    r(x-1,0,2,y,'#3a2d24');oval(x,y+11,18,12,'#e3b562');r(x-19,y+12,38,4,'#fff6cd');
   }
   g.restore()
  }
 });
 m.alphaTest=.47;return m
}
function windowPane(surface){
 const m=surface('shops-pane',512,256,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,0,h);['#54778f','#c2dce1','#74888a','#364a52'].forEach((c,i)=>t.addColorStop(i/3,c));
  r(0,0,w,h,t);
  for(let j=0;j<4;j++){
   const x=j*128;r(x,0,4,h,'#081624');r(x+4,0,2,h,'#d5eced');
   r(x+7,0,3,h,'#f8fafb60');r(x+76,0,22,h,'#e1eef226');
   r(x,179,128,3,'#ddf2fa');r(x,184,128,2,'#cfe4ee');
   g.beginPath();g.moveTo(x+8,140);g.lineTo(x+125,64);g.lineTo(x+125,85);g.lineTo(x+8,161);g.fillStyle='#fffdf623';g.fill()
  }
  r(0,0,w,16,'#121d1e');r(0,48,w,5,'#243a43');r(0,h-15,w,15,'#1b2729')
 });
 m.name='Lobbies';m.transparent=true;m.opacity=.29;m.depthWrite=false;return m
}
export function frontage({box,quad,beam,panel},surface){
 const opal=surface('front-opal',32,32,(_,w,h,r)=>r(0,0,w,h,'#fff1c5'));
 const bronze=0x755c40,trim=0xb08c5b,ink=0x30322f;
 function lathe(X,Z,rings,sides=8,mat){
  for(let k=0;k<sides;k++){
   const a=2*PI*k/sides,b=2*PI*(k+1)/sides;
   const point=(i,t)=>[X+rings[i][1]*sin(t),rings[i][0],Z+rings[i][1]*cos(t)];
   for(let i=1;i<rings.length;i++){
    const m=rings[i][3]||mat;
    quad(point(i-1,a),point(i-1,b),point(i,b),point(i,a),rings[i][2]||white,m)
   }
  }
 }
 // Flat ends are fans of trapezoids, allowing a moulding to wrap a curved edge.
 function slab(X,Y,Z,w,h,d,r,col,m,span=5,levels=3){
  const l=Y-h/2,t=Y+h/2,arc=[],R=min(r,w*.49,d*.49);
  for(let i=0;i<4;i++)for(let j=0;j<=levels;j++){
   const a=i*H+j*H/levels;
   arc.push([X+(i<2?1:-1)*(w/2-R)+R*sin(a),Z+(i===0||i===3?1:-1)*(d/2-R)+R*cos(a)])
  }
  let u=0;
  for(let i=0;i<arc.length;i++){
   const [a,b]=arc[i],[c,e]=arc[(i+1)%arc.length],v=Math.hypot(a-c,b-e)/span;
   quad([a,l,b],[c,l,e],[c,t,e],[a,t,b],col,m,v,h/span,u,0);u+=v
  }
  for(let i=0;i<arc.length/2-1;i++){
   const pt=(j,y)=>[arc[j][0],y,arc[j][1]];
   const j=arc.length-1-i;
   quad(pt(i,t),pt(i+1,t),pt(j-1,t),pt(j,t),col);
   quad(pt(j,l),pt(j-1,l),pt(i+1,l),pt(i,l),col)
  }
 }
 function lantern(X,Y,Z,scale=1){
  const rings=[[-.65,.02],[-.48,.12,bronze],[-.43,.19,trim],[.31,.215,white,opal],[.36,.25,bronze],[.54,.09,bronze],[.6,.015,trim]];
  lathe(X,Z,rings.map(([y,r,c,m])=>[Y+y*scale,r*scale,c,m]),6)
 }
 function wallLamps(X,Z,a,W,y=2.74){
  const nx=sin(a),nz=cos(a);
  for(let t of [-1,1]){
   const U=X+nz*t*W,V=Z-nx*t*W;
   beam([U,y+.43,V],[U+nx*.55,y+.43,V+nz*.55],.084,bronze);
   lantern(U+nx*.48,y,V+nz*.48,.79)
  }
 }
 // Continuous glass skin, individual recesses and an offset display layer.
 function display(X,Z,W,D,top,style=0,sides=null){
  const back=backdrop(surface),goods=merchandise(surface),pane=windowPane(surface);
  const base=.27,offset=1.77,ht=top-base,center=(top+base)*.5;
  box(X,.216,Z,W,.13,D,0x8e7964);
  box(X,top-.085,Z,W,.16,D,0x393128);
  for(let j=0;j<4;j++){
   if(sides&&!sides.includes(j))continue;
   const a=j*H,nx=sin(a),nz=cos(a),width=j%2?D:W,depth=(j%2?W:D)*.5;
   const n=max(1,round((width-2*offset)/6.3)),span=(width-2*offset)/n;
   const at=(u,y,v)=>[X+nx*(depth-v)+nz*u,y,Z+nz*(depth-v)-nx*u];
   panel(...at(0,center,.012),width,ht,a,white,pane,n,1);
   for(let k=0;k<n;k++){
    const u=span*(k-(n-1)*.5),custom=typeof style==='function';
    const index=custom?style(j,at(u,center,0),k):j===0&&abs(u)<5.7?5:(k*3+j+style)%5;
    const band=index===5?.99:.79;
    panel(...at(u,center,offset),span+.015,ht,a,white,back,.124,1,index/8,0);
    panel(...at(u,base+ht*band*.5,.79),span*.96,ht*band,a,white,goods,.124,1,index/8,0);
    beam(at(u-span*.5,base,.035),at(u-span*.5,top,.035),.09,ink);
    beam(at(u,base,.035),at(u,top,.035),.061,ink);
    // Lit shelf and transom. The width varies by section.
    if(k%2===0&&index!==5){
     const p=at(u,.55,.48);
     box(...p,j%2?.74:span*.63,.5,j%2?span*.63:.74,index%2?0xb5a58e:0x554937)
    }
   }
   for(let t of [-1,1]){
    const u=t*(width*.5-.38);
    beam(at(u,base,.1),at(u,top,.1),.22,bronze)
   }
   beam(at(-width/2,top*.79,.01),at(width/2,top*.79,.01),.112,ink)
  }
 }
 // A swept stone arch with an inner reveal; local face angle uses the same
 // convention as the building panels (+Z facing south at zero radians).
 function arch(X,Y,Z,a,rx,ry,t,depth,col,N=10){
  const p=(u,y,r)=>[X+u*cos(a)+r*sin(a),Y+y,Z-u*sin(a)+r*cos(a)];
  const at=(i,h,d)=>p(-(rx+h)*cos(PI*i/N),(ry+h)*sin(PI*i/N),d);
  for(let i=0;i<N;i++){
   quad(at(i,0,depth),at(i+1,0,depth),at(i+1,t,depth),at(i,t,depth),col);
   quad(at(i,0,0),at(i+1,0,0),at(i+1,0,depth),at(i,0,depth),0x927755);
   quad(at(i,t,depth),at(i+1,t,depth),at(i+1,t,0),at(i,t,0),col)
  }
 }
 function door(X,Z,a,w,h){
  const p=(u,y,v)=>[X+u*cos(a)+v*sin(a),y,Z-u*sin(a)+v*cos(a)];
  const glass=windowPane(surface);
  panel(...p(0,h*.5+.1,.054),w,h,a,white,glass,.75,1);
  for(let k=-2;k<=2;k++){
   const u=k*w/4;
   beam(p(u,.15,.12),p(u,h+.1,.12),.088,k?bronze:trim)
  }
  for(let v of [.24,h*.78,h])beam(p(-w/2,v,.12),p(w/2,v,.12),.086,bronze);
  for(let t of [-1,1]){
   const u=t*.13;
   beam(p(u,.97,.26),p(u,1.89,.26),.052,trim);
   for(let y of [1,1.86])beam(p(u,y,.11),p(u,y,.28),.047,trim)
  }
 }
 return {lathe,slab,lantern,wallLamps,display,arch,door,opal}
}
