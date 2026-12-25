// I08 / Y18 and the public routes to H08 and C09. Drawn from the B1/B2
// plans and transfer photographs listed in scripts/audit/underground.md.
// No photographic textures. Gate fronts delimit the unpaid concourse.
import {drawHibiyaExits} from './hibiyaExits.js';
import {hib,y18,flights,hibFloor} from '../sim/hibiya.js';
const {PI,sin,cos}=Math,Q=PI/2,W=0xffffff,black=0x1f2226,smoke=0x4c5256,steel=0xb1b4b6;
const lines={
 I:['都営三田線','Toei Mita Line','#1064b4','08'],
 Y:['有楽町線','Yurakucho Line','#c99a49','18'],
 H:['日比谷線','Hibiya Line','#92989d','08'],
 C:['千代田線','Chiyoda Line','#0e9e6d','09']
};
export function drawHibiya({box,panel,beam,quad,block,slab,inked,paving,light,dots,tactile,wall,ceiling}){
 const h=3.12,{forum,park,turn,elbow,h08,c09}=hib;
 const tile=inked(576,384,(g,r)=>{
  const bg=g.createLinearGradient(0,0,0,384);
  ['#a9a59e','#eeece6','#dfdcd5','#e2dfd7','#b3b0a9'].forEach((c,i)=>bg.addColorStop(i/4,c));
  r(0,0,576,384,bg);
  for(let i=0;i<8;i++){r(0,i*48,576,1.2,'#37373366');r(0,i*48+1.2,576,1,'#fff9')}
  for(let i=0;i<6;i++)r(i*96,0,1,384,'#57575765')
 });
 const stone=inked(512,512,(g,r)=>{
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   const x=i*64,y=j*64,k=(17*i+31*j+i*j)%11;
   r(x,y,64,64,'#7a7067');r(x+1,y+1,63,63,'rgb('+(208+k)+','+(202+k)+','+(191+k)+')');
   r(x+1,y+1,63,1,'#fff8')
  }
  for(let j=0;j<8000;j++)r(j*337.13%512,j*j*17.54%512,1,1,j%2?'#100c0814':'#ffffff38');
  for(const x of [75,414]){
   const fade=g.createLinearGradient(x-72,0,x+72,0);
   ['#ffffff00','#fff6dc45','#ffffff00'].forEach((c,i)=>fade.addColorStop(i/2,c));r(x-72,0,144,512,fade)
  }
 });
 const enamel=inked(96,256,(g,r)=>{
  const bg=g.createLinearGradient(0,0,0,256);
  ['#595b5c','#939695','#e2e2d7','#bbbdb9','#939999','#b5bbba','#505456'].forEach((v,i)=>bg.addColorStop(i/6,v));
  r(0,0,96,256,bg);for(let i=0;i<256;i+=3)r(0,i,96,1,'#ffffff15')
 });
 const notice=inked(384,512,(g,r,t)=>{
  r(0,0,384,512,'#f5f2e9');r(0,0,384,51,'#294149');t('日比谷駅　構内案内',20,25,25,350,'white');
  for(let i=0;i<9;i++)for(let j=0;j<6;j++)r(14+59*j,75+i*33,54,28,'#d6d1c6');
  for(const [i,color] of ['#2678b2','#c8a04c','#969da4','#259875'].entries()){
   const top=130+i*63;
   r(22+i*28,top,310-i*28,7,color);r(22+i*28,top-26,7,26,color);
   r(12+92*i,402,82,10,color);for(let j=0;j<6;j++)r(12+92*i,425+j*12,60+((j+i)*7)%23,4,'#737571')
  }
 });
 function circle(g,x,y,r,c){g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=c;g.fill()}
 const cache=new Map();
 function cached(k,w,h,draw){
  if(!cache.has(k))cache.set(k,inked(w,h,draw));return cache.get(k)
 }
 // Enamel wayfinding panels use a separate face on the return approach.
 function directions(items){
  return cached(JSON.stringify(items),items.length*416,116,(g,r,t)=>{
   items.forEach(([arrow,code,label,en],i)=>{
    const x=i*416,a=lines[code],yellow=code==='exit',fg=yellow?'#1f2022':'#f8f9fa';
    r(x,0,416,116,yellow?'#f7d34b':'#29353b');r(x,0,2,116,'#d3d5d2');
    t(arrow,x+41,57,72,74,fg,'center');
    if(a){circle(g,x+122,57,40,a[2]);circle(g,x+122,57,28,'#fcfcf7');t(code,x+122,58,38,47,'#16262d','center')}
    const pad=a?174:89;
    t(label||a[0],x+pad,39,42,404-pad,fg);
    t(en||a[1],x+pad,85,23,404-pad,yellow?'#423a23':'#d3dee0')
   })
  })
 }
 function sign(x,z,a,y,w,rows,reverse){
  const depth=.115,broad=Math.abs(sin(a))>.5,ht=w/rows.length*116/416,Y=y+2.94-ht/2;
  box(x,Y,z,broad?depth:w+.045,ht+.055,broad?w+.045:depth,smoke,light);
  for(const [ang,info] of [[a,rows],[a+PI,reverse]]){
   if(info)panel(x+.06*sin(ang),Y,z+.06*cos(ang),w,ht,ang,W,directions(info))
  }
  for(const s of [-1,1])box(x+s*w*.4*cos(a),y+3.03,z-s*w*.4*sin(a),.038,.18,.038,steel)
 }
 function post(x,z,r,y=0,pale=false){
  const shades=pale?[0xaba9a2,0xdfdcd1,0xf5f2eb,0xdedbd5,0xb5b3ac]:
   [0x21201e,0x333130,0x484542,0x302c2b,0x232122];
  for(let j=0;j<20;j++){
   const a=j*PI/10;
   for(const [base,height,c,R] of [[0,.112,black,r+.012],[.112,h-.112,shades[j%5],r]]){
    panel(x+R*sin(a),y+base+height/2,z+R*cos(a),2.01*R*Math.tan(PI/20),height,a,c,light)
   }
  }
  block(x,z,2*r,2*r)
 }
 function floor(l,r,a,b,y=0,tone=0xfff8f0){
  const w=r-l,d=b-a,x=(l+r)/2,z=(a+b)/2;
  slab(x,y,z,w,d,tone,stone,w/3.84,d/3.84);
  slab(x,y+h,z,w,d,0xf3f4f4,ceiling,w/2.24,d/2.8,true)
 }
 function strip(l,r,z,y=0){
  slab((l+r)/2,y+3.088,z,r-l,.32,smoke,light,1,1,true);
  slab((l+r)/2,y+3.074,z,r-l-.065,.217,0xfffef8,light,1,1,true)
 }
 function finish(x,z,w,a,y=0,m=tile,color=W){
  panel(x,y+h/2,z,w,h,a,color,m,w/4.68,1);
  panel(x+sin(a)*.014,y+.079,z+cos(a)*.014,w,.158,a,smoke,light)
 }
 function side(x,a,b,s,y=0,m=tile,color=W){finish(x,(a+b)/2,b-a,s*Q,y,m,color)}
 function end(l,r,z,s,y=0,m=tile){finish((l+r)/2,z,r-l,s>0?0:PI,y,m)}
 function warning(x,z,w,d,y=0){
  slab(x,y+.026,z,w,d,W,dots,w/.3,d/.3)
 }
 function guide(x,a,b,y=0){slab(x,y+.018,(a+b)/2,.315,b-a,W,tactile,1,(b-a)/.32)}
 function across(l,r,z,y=0){
  quad([l,y+.019,z-.157],[l,y+.019,z+.157],[r,y+.019,z+.157],[r,y+.019,z-.157],W,tactile,1,(r-l)/.32)
 }
 const readout=inked(128,128,(g,r,t)=>{
  r(0,0,128,128,'#172236');circle(g,64,64,55,'#2969be');circle(g,64,64,45,'#78aaf9');t('IC',64,66,58,98,'white','center')
 });
 const glass=inked(224,352,(g,r,t)=>{
  const bg=g.createLinearGradient(0,0,112,352);
  ['#333b3c','#a6baba','#506466','#829790','#444c4b'].forEach((c,i)=>bg.addColorStop(i/4,c));r(0,0,224,352,bg);
  r(0,30,224,7,'#e8ffed74');r(0,146,224,4,'#fff7');
  r(0,155,224,30,'#eef8ef9e');r(8,210,134,69,'#233743');r(15,215,118,57,'#67859b');
  r(0,281,224,14,'#d6d6cd');r(20,0,16,352,'#ffffff1a')
 });
 function gate(x,z,a,y,code,name,en,span,depth){
  // u runs rightward in the arriving passenger's view; v points out
  // from the fare boundary. Even at a grazing angle the machines have depth.
  const front=cos(a),sideways=sin(a),east=Math.abs(sideways)>.5;
  const at=(u,v)=>[x+front*u+sideways*v,z-sideways*u+front*v];
  function part(u,b,v,w,t,d,c,m=light){
   const [X,Z]=at(u,v);box(X,y+b,Z,east?d:w,t,east?w:d,c,m)
  }
  function plate(u,b,v,w,t,c,m=light){
   const [X,Z]=at(u,v);panel(X,y+b,Z,w,t,a,c,m)
  }
  const dark=code==='I',metro=code==='Y',wide=span>=10;
  const eastGate=metro&&x>=y18.central,jr=x===y18.jr,ev=metro&&z===345;
  const machineCount=ev?2:eastGate?4:code==='C'?3:wide&&z!==park?7:5;
  const n=(machineCount-1)/2,pitch=ev?1.46:metro?1.035:wide?.929:.876;
  const [cx,cz]=at(0,-depth/2);
  const w=east?depth:span,d=east?span:depth;
  floor(cx-w/2,cx+w/2,cz-d/2,cz+d/2,y,dark?0xbabdbf:0xf1efee);
  const [bx,bz]=at(0,-depth);
  finish(bx,bz,span,a,y,dark?wall:tile);
  for(const s of [-1,1]){
   const [tx,tz]=at(s*span/2,-depth/2);
   // The first bay looking into the paid hall has a handrail
   // rather than an opaque return wall beside the public path.
   if(metro&&s<0&&!ev){
    const edge=at(-span/2,-depth*.68);
    finish(...edge,depth*.64,a-s*Q,y);
    for(let j=0;j<=4;j++)part(-span/2,.565,-depth*.36*j/4,.046,1.13,.052,steel);
    for(const b of [.09,1.11])part(-span/2,b,-depth*.18,.058,.052,depth*.36,steel)
   }else finish(tx,tz,depth,a-s*Q,y);
   part(s*span*.32,1.13,-depth+.054,.95,2.26,.093,0x717a7d);
   plate(s*span*.32,1.12,-depth+.11,.9,2.19,0xc7c8c3);
   plate(s*span*.32,1.79,-depth+.123,.53,.16,black);
   part(s*span*.31,1,-depth+.14,.09,.32,.06,steel)
  }
  if(ev){
   part(0,1.56,-depth+.3,4,3.12,.6,smoke);
   for(const k of [-1,1])plate(k*.47,1.17,-depth+.61,.926,2.34,W,enamel);
   plate(0,2.59,-depth+.61,2.1,.256,W,directions([['↑','Y','ホームゆき','Elevator']]));
   for(const k of [-1,1])part(k*.71,.52,-2.18,.35,1.04,1.15,0x858482)
  }else if(eastGate){
   part(-1.26,h/2,-4.45,.65,h,.7,W,tile);
   part(-1.26,.091,-4.45,.69,.18,.74,smoke);
   for(let j=0;j<6;j++)part(-1.26,.53+j*.47,-4.45,.659,.018,.71,steel);
   part(1.84,1.56,-5.97,2.32,3.12,1.8,0xaaa9a3);
   plate(1.21,1.595,-5.05,1.04,1.1,W,jr?cached('coffee',256,256,(g,r,t)=>{
    r(0,0,256,256,'#262821');circle(g,128,128,77,'#fff');circle(g,128,128,72,'#126f58');
    t('COFFEE',128,130,30,125,'#fff','center')
   }):notice);
   // A deep landing behind the barrier, lit display and recesses.
   // All lettering and surface finishes are procedural.
   part(-.35,2.685,-depth+.75,2.36,.87,1.46,0x817e78);
   plate(-.35,2.49,-depth+1.5,2.19,.28,W,directions([['↓','Y','ホーム','Platforms']]));
   for(const k of [-1,1]){
    part(-.35+k*1.09,1.135,-depth+.74,.18,2.27,1.49,0xa09b90);
    for(let j=0;j<6;j++)part(-.35+k*.73,.502,-6.77-.39*j,.037,1.004,.037,steel);
    part(-.35+k*.73,1.02,-7.76,.053,.057,2.13,smoke)
   }
   plate(-.35,1.135,-depth+.09,2,2.27,W,cached('landing',256,300,(g,r)=>{
    const fade=g.createLinearGradient(0,0,0,300);
    ['#626364','#828982','#454f4c','#414745','#2f373a'].forEach((c,i)=>fade.addColorStop(i/4,c));
    r(0,0,256,300,fade);r(16,53,224,9,'#fffaec');
    for(let j=0;j<6;j++)r(0,191+17*j,256,3,'#aaa693')
   }));
   part(-2.52,1.33,-6.37,.19,2.44,1.67,0x3b3e3f);
   for(let j=0;j<4;j++)part(-2.39,1.11+j*.29,-6.37,.08,.094,1.34,0xdef0eb);
   part(1.82,.23,-5,.79,.46,.17,0x545044);
   part(1.82,.565,-5,.79,.158,.17,0x706e60);
   for(let j=0;j<2;j++){
    const p=1.87+j*.588;
    part(p,1.17,-3.95,.544,2.17,.59,0xd9d9d5);
    plate(p,1.48,-3.63,.459,1.18,W,glass);
    part(p,.33,-3.63,.442,.249,.035,0x898882)
   }
   const [tx,tz]=at(.21,-4.52);
   slab(tx,y+.022,tz,5.48,.3,W,tactile,17,1);
   part(2.5,1.51,-2.4,.84,3.02,3.95,0xefede4);
   part(2.22,2.32,-2.4,.57,.114,3.93,0xaaa8a2);
   part(2.04,2.245,-2.4,.12,.04,3.83,0xfffff7);
   part(2.01,.921,-2.38,.21,.123,3.25,0xbda97b);
   for(const v of [-1.52,-2.68]){
    part(2.06,1.69,v,.11,1.38,1.09,0xffe665);
    part(1.99,1.36,v,.11,.62,.62,0x777972);
    part(1.93,1.47,v,.04,.23,.41,0x122330);
    part(1.92,1.48,v,.04,.18,.344,0x6892a4);
    part(1.93,1.23,v,.05,.054,.215,black);
    part(1.92,1.19,v,.04,.016,.221,0xffd66d)
   }
  }else if(metro){
   // White, square tiled piers flank a recessed landing on the Y18 side.
   for(const k of [-1,1]){
    part(k*2.14,1.56,-3.74,.67,3.12,.73,0xede9df,tile);
    part(k*2.14,.085,-3.74,.71,.17,.78,smoke);
    for(let j=0;j<7;j++)part(k*1.45,.53,-4.05-j*.65,.06,1.06,.061,steel);
    part(k*1.45,1.08,-5.98,.072,.058,4.12,black);
    for(let j=0;j<7;j++){
     part(k*1.27,1.36-j*.19,-6-j*.32,.124,.097,.37,0x656c6a)
    }
   }
   plate(0,1.43,-depth+.05,2.61,2.86,W,wall);
   part(0,2.71,-3.54,3.58,.49,.17,smoke);
   plate(0,2.71,-3.45,3.52,.47,W,directions([['↑','Y','和光市方面','for Wakoshi'],['↑','Y','新木場方面','for Shin-kiba']]));
   part(.29,1.56,-5.37,1.54,3.12,.64,0xc9c9c1);
   plate(.29,1.62,-5.04,1.23,1.64,W,notice)
  }else{
   const nsh=dark?1:2;
   for(let i=0;i<nsh;i++)plate((i-.5)*1.24,1.51,-depth+.035,1.15,1.52,W,notice);
   if(dark){
    part(1.16,1.22,-depth+.22,1.09,2.44,.36,0x7c8380);
    plate(1.16,1.25,-depth+.415,1,2.32,0xc7c9c4);
    plate(1.16,1.68,-depth+.43,.15,.056,0x374454)
   }
  }
  for(let j=0;j<depth;j+=2.7)part(0,h-.056,-j-.4,span-.34,.062,.184,0xfffdf3);
  // Steel frame, opaque rail, recessed fare window in the end bay.
  const jamb=n*pitch+.64, margin=span/2-jamb;
  for(const s of [-1,1]){
   const u=s*(jamb+margin/2);
   part(u,.416,-.38,margin,.832,.21,smoke);
   const broad=s>0&&dark&&wide;
   part(u,2.66,-.38,margin,.92,.25,broad?0x696e6d:0x94938c);
   if(broad){
    for(let j=-1;j<=1;j++)plate(u+margin*j/3,1.52,-.31,margin/3,1.41,W,glass);
    for(let j=0;j<=3;j++)part(u+margin*(j/3-.5),1.50,-.253,.051,1.48,.115,0x3d4746);
    part(u,.84,-.25,margin,.082,.53,0xb7bcae);
    plate(span/2-.86,2.403,-.244,1.48,.295,W,cached('office',432,72,(g,r,t)=>{
     r(0,0,432,72,'#222c34');t('ご案内   Information',216,37,38,398,'white','center')
    }))
   }else{
    for(let j=-4;j<=4;j++)part(u+margin*j/9,1.06,-.31,.038,.64,.042,steel);
    part(u,1.387,-.3,margin,.065,.065,steel)
   }
   // Narrow gates still carry a two-language header. Size the clear
   // span for that whole sign, independently of the number of lanes.
   const pier=eastGate?2.67:Math.max(jamb,code==='C'?2.57:code==='H'?2.76:3.48);
   const [tx,tz]=at(s*pier,.47);
   if(eastGate){
    block(tx,tz,.6,.46);
    part(s*pier,1.56,.4,.46,3.12,.47,W,tile);
    part(s*pier,.072,.4,.49,.144,.5,steel);
    if(jr)plate(s*pier,1.50,.65,.42,1.23,W,cached('stairNotice',168,492,(g,r,t)=>{
     r(0,0,168,492,'#fffdf4');
     for(let j=0;j<30;j++)for(const x of [0,156])r(x,j*16,12,16,j%2?'#141615':'#ffd543');
     for(const [i,t1] of ['この改札は','階段のみ','です','　','EVご利用は','別の改札へ'].entries())
      t(t1,84,65+i*62,30,140,i===1?'#b43d39':'#303439','center')
    }))
   }else post(tx,tz,wide?.34:.23,y,!dark);
   if(s>0&&dark)plate(s*pier,1.52,.822,.35,.52,W,notice);
   if((code==='C'||code==='H')&&s<0){
    const color=lines[code][2];
    plate(-pier,1.54,.713,.38,1.42,W,cached('post-'+code,200,730,(g,r,t)=>{
     r(0,0,200,730,'#f7f6f1');r(0,0,200,113,'#1f374b');t('Metro',100,56,42,163,'white','center');
     t('日比谷駅',100,211,42,186,'#152739','center');t('Hibiya',100,287,41,172,'#152739','center');
     circle(g,100,448,84,color);circle(g,100,448,62,'white');
     t(code,100,418,48,88,'#172736','center');t(lines[code][3],100,475,53,104,'#172736','center');
     r(0,595,200,135,color)
    }))
   }
   if(metro&&s>0&&!eastGate){
    plate(pier,1.69,wide?.817:.708,.47,1.53,W,cached('Y18',225,732,(g,r,t)=>{
     r(0,0,225,732,'#f7f6f1');r(0,0,225,146,'#1f374b');t('Metro',112,75,48,185,'#fff','center');
     t('有楽町駅',112,244,47,212,'#192331','center');t('Yurakucho',112,320,38,205,'#192331','center');
     circle(g,112,478,86,lines.Y[2]);circle(g,112,478,63,'white');t('Y',112,449,51,90,'#20303a','center');t('18',112,507,52,90,'#20303a','center');
     r(0,634,225,98,lines.Y[2])
    }))
   }
  }
  const stripe=dark?0x4c4b49:0xe5e4dd;
  slab(x,y+.007,z,east?3.7:span,east?span:3.7,stripe,paving,w/4.5,d/4.5);
  for(let j=-n;j<=n;j++){
   const u=j*pitch,entry=eastGate||ev||(metro?j>=1||j===-n:j%3!==0);
   const accent=eastGate&&j===n?0xffdd36:dark?0xcd346b:metro?0xcc3168:0xd99a31;
   part(u,.15,-.814,.305,.3,1.654,0x2f3030);
   part(u,.24,-.08,.29,.24,.21,0x62686c);

   part(u,.514,-.855,.345,.702,1.663,W,enamel);
   part(u,.837,-.89,.369,.15,1.65,0x202427);
   part(u,.925,-.87,.342,.055,1.51,0x505354);
   part(u,.599,-.022,.301,.439,.113,entry?accent:0x3c4344);
   part(u,.797,.009,.287,.196,.1,0x101b20);
   part(u,.351,-.022,.225,.085,.074,0x25272a);
   part(u,.917,-.07,.312,.063,.129,0x495258);
   part(u,.635,-.08,.334,.23,.14,0x393d3e);
   if(!entry)plate(u,.618,.04,.20,.154,W,cached('stop',142,100,(g,r)=>{
    r(0,0,142,100,'#32373c');circle(g,71,50,46,'#c0324a');r(39,41,64,18,'#fff')
   }));
   const [xx,zz]=at(u,-.296);
   slab(xx,y+.958,zz,.217,.218,W,readout);
   plate(u,.80,.061,.235,.132,W,cached('reader'+entry,140,80,(g,r,t)=>{
    r(0,0,140,80,'#101419');t(entry?'↑':'−',70,40,77,123,entry?'#79ed68':'#ff5060','center')
   }));
   if(eastGate){
    part(u,.863,-.991,.385,.039,1.34,0xbebfb8);
    part(u,.709,-.991,.36,.024,1.348,0xe9eae4);
    part(u,.939,-.597,.344,.018,.267,accent);
    for(const s of [-1,1]){
     part(u+.145*s,.651,.044,.019,.484,.046,0xd2d5cd);
     part(u+.156*s,.913,-.191,.034,.037,.441,0xebeadf)
    }
    plate(u,.8,.072,.269,.17,W,cached('ENTRY',132,94,(g,r,t)=>{
     r(0,0,132,94,'#102228');
     for(let j=0;j<5;j++)r(58-j*8,8+j*8,16+j*16,9,'#72ffdf');
     r(58,39,16,45,'#72ffdf')
    }));
    plate(u,.575,.044,.265,.24,W,cached('ic'+j,112,111,(g,r,t)=>{
     r(0,0,112,111,j===n?'#f7da33':'#cf497f');t('IC',56,36,55,98,'#fff','center');
     t(j===n?'きっぷ':'専用',56,81,30,94,'#fff','center')
    }))
   }
   if(j<n){
    for(const s of [-1,1])part(u+pitch/2+s*(pitch-.365)/4,.57,-.93,(pitch-.375)/2,.389,.078,metro?(eastGate?(j===n-1?0x303836:0xd14273):entry?0x3a3635:0xc23367):entry?0x953458:0x292e34);
    const [px,pz]=at(u+pitch/2,-.86);
    slab(px,y+.013,pz,east?1.98:.428,east?.428:1.98,0x2c2f31,paving,.14,.38)
   }
  }
  // Keep fare boundaries closed; these public passages do not imply access to a platform.
  block(cx,cz,w,d);
  const [wx,wz]=at(0,1.74);
  warning(wx,wz,east?.31:span,east?span:.31,y);
  const title=cached(code+name,1152,128,(g,r,t)=>{
   const [ja,eng,col,id]=lines[code];
   if(eastGate){
    r(0,0,1152,128,'#fffcf2');r(19,16,99,96,'#147488');t('M',68,62,74,86,'white','center');
    t(name,142,41,46,567);t(en,143,89,28,558);
    t(ja,747,39,48,235);t(eng,748,88,26,238);
    circle(g,1061,62,54,col);circle(g,1061,62,37,'#fff');t('Y',1061,65,49,59,'#202328','center');return
   }
   r(0,0,1152,128,dark?'#f5f6f2':'#fffef9');r(0,113,1152,12,dark?'#168263':col);
   circle(g,53,57,46,col);circle(g,53,57,33,'#fff');t(code,53,44,32,60,'#171e23','center');t(id,53,74,26,62,'#22252e','center');
   t(ja,122,36,47,326);t(eng,123,88,27,340);r(469,14,2,83,'#818582');
   t(name,499,38,48,631);t(en,500,88,27,620)
  });
  const size=code==='C'?4.16:wide?5.97:4.84;
  part(0,2.54,-.18,size+.09,size/9+.08,.24,smoke);
  plate(0,2.54,-.05,size,size/9,W,title);
  for(const s of [-1,1])part(s*size*.395,2.983,-.18,.048,.28,.047,smoke)
 }
 // GML public concourses and stairs, rectified to the local axes. See
 // scripts/audit/y18.md for the registration and limits of this section.
 function drawY18(){
  const bot=hibFloor(210,340);
  const yMap=cached('yMap',432,420,(g,r,t)=>{
   r(0,0,432,420,'#f7f3ec');r(0,0,432,52,'#263e46');t('有楽町駅　構内案内',16,26,28,399,'white');
   for(let i=0;i<5;i++){r(34+78*i,78,67,79,'#d8d6d1');r(34+78*i,203,67,59,'#dad9d5')}
   r(34,117,8,133,'#2263a2');r(35,174,359,8,'#bf9039');
   for(let i=0;i<4;i++){const x=83+i*91;r(x,150,9,36,'#bf9039');circle(g,x+4,148,8,'#a47722')}
   for(let i=0;i<4;i++)for(let j=0;j<8;j++)r(18+i*99,290+j*13,64+(i+j)*2,6,j===0?'#c19738':'#a8a8a1')
  });
  const toJR=[['↑','Y','JR有楽町駅方面','JR Yurakucho Sta.'],['↑','exit','D4–D6 方面','Towards exits']];
  const toI=[['↑','I'],['↑','','日比谷方面','For Hibiya']];
  function cabinet(x,z,s,y){
   box(x,y+1.43,z,1.91,1.91,.09,smoke,light);
   panel(x,y+1.45,z+.051*s,1.79,1.77,s>0?0:PI,W,yMap)
  }
  function desk(x,z,y,label){
   const mat=cached('desk'+label,624,96,(g,r,t)=>{
    r(0,0,624,96,'#26424c');t(label,312,49,41,606,'white','center')
   });
   for(let i=-1;i<=1;i++){
    panel(x+i*1.12,y+1.52,z-.05,1.1,1.51,PI,W,glass);
    box(x+i*1.12,y+.84,z-.1,1.126,.07,.19,steel,light)
   }
   panel(x,y+2.47,z-.062,3.34,.436,PI,W,mat)
  }
  // West throat. Looking back along this lane, the Toei gate is visible
  // beyond the rail to the left. The public lane continues past the office.
  floor(10,19.6,330,334);floor(19.6,127,330,335);
  end(10,127,330,1);side(19.6,334,335,1);
  end(19.6,69,335,-1);end(86,127,335,-1);
  end(13.456,19.6,334,-1);
  for(let j=0;j<40;j++){
   const x=10.94+j*2.91;
   strip(x-.82,x+.82,331.77);
   if(j%6===0)cabinet(x,330.05,1,0)
  }
  panel(6.5,1.54,330.028,2.78,1.4,0,W,cached('fares',550,268,(g,r,t)=>{
   r(0,0,550,268,'#f6f5e9');r(0,0,550,42,'#203245');t('有楽町線　路線案内',15,20,25,500,'white');
   r(28,138,492,9,'#bc9641');
   for(let i=0;i<11;i++){
    const x=33+i*48;circle(g,x,142,11,'#b89242');circle(g,x,142,6,'#ffffff');
    r(x-3,77+(i%2)*91,6,34,'#888575')
   }
   t('← 和光市',22,239,25,188);t('新木場 →',423,239,25,105)
  }));
  desk(25.5,335,0,'駅事務室　Station Office');
  for(const x of [42,54,95,111]){
   box(x,1.12,334.96,1.19,2.24,.069,0xa6a7a4,light);
   box(x,1.08,334.91,.12,.08,.069,steel,light)
  }
  guide(5.54,332,337.37);across(5.54,140,332);
  for(const z of [332,337.37])warning(5.54,z,.6,.6);
  sign(8,332,-Q,0,3.49,toJR,[['↖','H'],['↑','I']]);
  sign(35,332.5,-Q,0,4.15,toJR,toI);
  floor(69,86,335,345);side(69,335,345,1);side(86,335,345,-1);
  end(69,74,345,-1);end(82,86,345,-1);
  gate(78,345,PI,0,'Y','エレベーター専用改札','Elevator Gate',8,4.78);
  guide(78,332,343.26);warning(78,332,.64,.64);
  for(const z of [335.8,338.75,341.7,344.65])strip(69.45,85.55,z);
  for(const x of [72.5,83.5])post(x,337,.47,0,true);
  sign(76,332.5,-Q,0,4.25,[['↑','Y','中央改札','Central Gate'],['→','Y','エレベーター','Elevator']],toI);
  // Wide landing. Leave a clear line along the north wall and a second
  // through route behind the structural core from the B1 plan.
  floor(127,146,331,346);floor(146,155,331,335);floor(146,155,338,346);floor(155,195,331,346);
  side(127,330,331,-1);side(127,335,346,1);
  end(127,195,331,1);end(127,195,346,-1);
  side(146,335,338,-1);side(155,335,338,1);
  end(146,155,335,-1);end(146,155,338,1);
  for(let i=0;i<22;i++){
   const x=128.5+3.08*i;
   for(const z of [332.8,340.1,344.5])strip(x-.89,x+.89,z);
   if(i%4===1){
    cabinet(x,331.05,1,0);
    post(x,343.4,.52,0,true);if(x>155)post(x,336.55,.48,0,true)
   }
  }
  guide(140,332,340);across(140,194.7,340);
  for(const z of [332,340])warning(140,z,.64,.64);
  sign(136,332.9,-Q,0,3.64,[['↗','Y','中央改札','Central Gate'],['↗','exit','D4–D6 方面','Towards exits']],toI);
  sign(160,340,-Q,0,4.14,toJR,[['↗','I'],['↗','','日比谷方面','For Hibiya']]);
  // 4.64 m tread run and 2.56 m drop. Handrails and stationary
  // escalator pair are separated from the walkable middle stair.
  const arm=flights[4],left=arm.start,right=left+arm.n*arm.step;
  side(left,331,337.3,-1);side(right,333,337.3,1,bot);
  side(left,345.9,346,-1);side(right,345.9,348,1,bot);
  for(let j=0;j<arm.n;j++){
   const x=left+arm.step*(j+.5),y=-j*.16;
   slab(x,y,344.3,arm.step,3.2,0x35373b,light);
   panel(x+arm.step*.5,y-.08,344.3,3.2,.16,Q,0x232427,light);
   slab(x+.126,y+.005,344.3,.027,3.2,0xe1bd36,light)
  }
  for(const z of [342.81,344.3,345.79]){
   for(const s of [-1,1]){
    const u=z+s*.083;
    const face=[[left,-.17,u],[right,bot-.17,u],[right,bot+.99,u],[left,.99,u]];
    quad(...(s>0?face:face.reverse()),W,enamel,1,1)
   }
   quad([left,.99,z-.083],[left,.99,z+.083],[right,bot+.99,z+.083],[right,bot+.99,z-.083],steel,light)
   beam([left,1.02,z],[right,bot+1.02,z],.09,black);
   for(const [x,y,s] of [[left,0,-1],[right,bot,1]]){
    beam([x,y+1.02,z],[x+.53*s,y+1.02,z],.09,black);
    beam([x+.53*s,y+1.02,z],[x+.71*s,y+.81,z],.09,black);
    box(x+.46*s,y+.45,z,.51,.9,.165,steel,enamel)
   }
  }
  quad([left,h,345.9],[left,h,342.7],[right,h+bot,342.7],[right,h+bot,345.9],W,ceiling,1,2);
  quad([left,-.16,345.9],[left,h,345.9],[right,h+bot,345.9],[right,bot-.16,345.9],W,tile);
  floor(right,226,333,348,bot);
  end(right,226,333,1,bot);end(right,226,348,-1,bot);
  side(226,333,344.5,-1,bot);
  for(const x of [204,214,223]){
   for(const z of [336,343])post(x,z,.467,bot,true);
   for(const z of [334,340,346])strip(x-3.6,x+2.25,z,bot)
  }
  sign(193,340,-Q,0,4.66,toJR,toI);
  sign(201.5,340,Q,bot,4.54,toI,[['↗','Y','中央改札','Central Gate'],['↗','exit','D4–D6 方面','Towards exits']]);
  across(right+.4,210,340,bot);guide(210,340,347,bot);
  for(const z of [340,347])warning(210,z,.66,.66,bot);
  // East. Gates face the JR side. Facing either of them, go LEFT
  // (south) into the long public lane, then continue west to the stairs.
  floor(226,284,344.5,349.5,bot);floor(252,261,338.5,344.5,bot);
  floor(284,302,338.5,351,bot);side(226,348,349.5,1,bot);
  side(261,338.5,344.5,-1,bot);side(284,349.5,351,1,bot);side(302,338.5,351,-1,bot);
  end(226,284,349.5,-1,bot);end(284,302,351,-1,bot);
  end(252,261,338.5,1,bot);end(284,302,338.5,1,bot);
  end(226,248.4,344.5,1,bot);end(261,280.4,344.5,1,bot);
  for(const x of [y18.central,y18.jr]){
   const jr=x===y18.jr;
   gate(x,y18.east,Q,bot,'Y',jr?'JR有楽町駅方面改札':'中央改札',jr?'JR Yurakucho Sta. District Gate':'Central Gate',6,10);
   for(const z of [339.5,342.3])strip(x+.55,x+8.87,z,bot);
   guide(x+5,341.5,347,bot);across(x+1.74,x+5,341.5,bot);
   for(const z of [341.5,347])warning(x+5,z,.6,.6,bot)
  }
  for(let j=0;j<25;j++){
   const x=227+j*3;
   strip(x-.98,x+.98,346.8,bot);
   if(j%5===1)cabinet(x,x<284?349.45:350.95,-1,bot)
  }
  across(210,300,347,bot);
  sign(234,347,Q,bot,4.1,toI,toJR);
  sign(256,347,Q,bot,4.1,[['↑','I'],['→','Y','中央改札','Central Gate']],toJR);
  sign(277,347,Q,bot,4.18,[['↑','Y','中央改札','Central Gate'],['↑','I']],toJR);
  sign(293,347,Q,bot,4.34,[['↑','I'],['→','Y','JR有楽町駅方面改札','JR Yurakucho Sta. Gate']]);
  for(const z of [340,343,349.6])strip(294,301.7,z,bot);
  for(const x of [288,298]){
   const m=cached('info'+x,408,270,(g,r,t)=>{
    r(0,0,408,270,'#e9e7dd');r(0,0,408,48,'#665431');t('有楽町線　Yurakucho Line',13,24,27,383,'#fff');
    for(let i=0;i<7;i++)for(let j=0;j<8;j++)r(11+49*j,64+27*i,43,21,i%2?'#c3c4b8':'#d1d1c3')
   });
   box(x,1.51+bot,338.553,2.12,1.45,.092,smoke,light);
   panel(x,1.51+bot,338.606,2.035,1.35,0,W,m)
  }
  for(const x of [295,300])post(x,342,.425,bot,true);
  panel(301.975,bot+1.55,347,3.6,.52,-Q,W,directions([['↶','I'],['↶','Y']]))
 }
 // Central crossing. The black sign is offset from the clear line of
 // walking, masking only a portion of the opposite gate on approach.
 floor(-10,0,330,342,0,0xfaf9f8);floor(0,10,330,342);
 for(const s of [-1,1]){
  const l=s<0?-10:3.25,r=s<0?-3.25:10;
  end(l,r,330,1);end(l,r,342,-1);
  if(s<0)for(let j=-1;j<=1;j++){
   const x=s*(6.42+j*1.34);
   box(x,1.46,330.056,1.30,1.85,.1,smoke,light);
   panel(x,1.46,330.114,1.21,1.72,0,W,notice)
  }
  for(const x of s>0?[4.25]:[4.25,8.6])post(x*s,341.24,.35,0,s>0);
 }
 for(let j=0;j<6;j++){
  const z=331+2*j;strip(-9.92,-.11,z);strip(.11,9.92,z)
 }
 slab(-.95,.007,336,1.48,12,0x6b7072,paving,.35,2.48);
 guide(2.48,330,342);across(-8.26,8.26,337.37);warning(2.48,337.37,.63,.63);
 gate(-10,forum,Q,0,'I','東京国際フォーラム方面改札','Tokyo International Forum Gate',12,5.28);
 gate(10,y18.west,-Q,0,'Y','日比谷方面改札','Hibiya Gate',8,9.6);
 drawY18();
 // A timetable cabinet and a small staffed booth break the dark gate frontage.
 box(-9.21,.925,332.95,.48,1.85,.61,0x20473e,light);
 panel(-8.957,1.25,332.95,.55,.785,Q,W,notice);
 block(-9.21,332.95,.48,.61);
 box(-9.12,2.02,332.95,.26,.48,.74,black,light);
 panel(-8.973,2.02,332.95,.70,.438,Q,W,cached('board',300,192,(g,r,t)=>{
  r(0,0,300,192,'#233249');t('三田線　Mita Line',18,26,28,268,'white');
  for(let j=0;j<7;j++){
   r(12,56+j*18,277,14,j%2?'#5892bf':'#c5dfeb');
   for(let i=0;i<8;i++)r(20+33*i,59+j*18,21,6,'#273c5f')
  }
 }));
 const both=[['←','H'],['←','C'],['↑','I']];
 sign(-6.03,336,Q,0,6.22,both,[['→','H'],['→','C'],['↑','Y']]);
 sign(6.03,337.8,-Q,0,5.22,[['↑','Y'],['→','H'],['→','C']],both);
 function pylon(x,z){
  const w=1.32;
  box(x,1.45,z,.62,2.90,w,black,light);
  box(x,.073,z,.656,.146,w+.04,smoke,light);
  block(x,z,.66,w+.04);
  for(const s of [-1,1]){
   const info=cached('sign'+s,360,648,(g,r,t)=>{
    r(0,0,360,648,'#172126');
    const arr=s>0?'←':'→',back=s>0?'→':'←';
    for(const [i,code] of (s>0?['I','H','C']:['Y','H','C']).entries()){
     const y=58+i*95;
     t(i===0?'↑':arr,38,y,57,61,'#fff','center');circle(g,101,y,29,lines[code][2]);
     t(code,101,y,37,43,'#fff','center');t(lines[code][0],143,y-15,34,204,'white');t(lines[code][1],143,y+23,18,204,'#d9dee4')
    }
    r(0,300,360,348,'#f6d138');r(0,501,360,3,'#392f1d');
    t(arr,49,396,76,85,'#161b1e','center');t('出口   Exit',116,338,25,156);
    t('A0–A14',116,395,50,229);t('B1・B2',116,457,46,229);
    t('出口   Exit',27,533,23,150);t('B5–B7',27,594,50,219);t(back,297,588,70,91)
   });
   panel(x+s*.314,1.51,z,1.16,2.09,s*Q,W,info)
  }
 }
 pylon(-.95,334.46);
 post(-.95,339.65,.428);
 const home=[['↑','','二重橋前駅','Nijubashimae'],['↑','exit','B5–B7','Exit']];
 const onward=[['↑','H'],['↑','C']];
 sign(0,327.32,PI,0,5.75,[['←','Y'],['↑','','日比谷線・千代田線','Hibiya / Chiyoda'],['→','I']],home);
 sign(0,344.2,0,0,5.7,[['←','I'],['↑','','二重橋前駅','Nijubashimae'],['→','Y']],onward);
 // South from the change at Y18: keep the second Toei gate on the right.
 // The through line remains uninterrupted past both fare gates.
 const keepLeft=cached('left',240,144,(g,r,t)=>{
  r(0,0,240,144,'#faf9f4');t('ここでは',120,26,24,217,'#17212d','center');
  t('左側通行',120,75,46,220,'#17212d','center');t('Keep left here',120,120,21,218,'#304555','center')
 });
 floor(-3.25,3.25,342,465);floor(-7,-3.25,374,386);
 for(const [a,b] of [[342,374],[386,465]]){
  side(-3.25,a,b,1,0,tile,0xf6faff);
  for(const [y,c] of [[.55,0x78a7c3],[.98,0x97bbcc],[1.4,0xe4d1b1],[1.81,0xbbccb2]])
   panel(-3.23,y,(a+b)/2,b-a,.043,Q,c,light);
 }
 for(const [a,b] of [[342,364.4],[367.6,417.385],[420.215,448],[452,465]])side(3.25,a,b,-1);
 for(const z of [374,386])end(-7,-3.25,z,z===374?1:-1);
 gate(-7,park,Q,0,'I','日比谷公園方面改札','Hibiya Park Gate',12,5);
 guide(2.48,342,462.66);across(1.35,2.48,462.66);guide(1.35,462.66,464.6);warning(2.48,462.66,.55,.55);warning(1.35,462.66,.55,.55);across(-5.26,2.48,381.26);warning(2.48,381.26,.62,.62);
 slab(-.95,.006,403.5,1.48,123,0x6c737a,paving,.34,26);
 for(let i=0;i<19;i++){
  const z=345.23+i*6.36;
  if(z<455&&Math.abs(z-park)>3.35&&Math.abs(z-turn)>3.48){
   post(-.95,z,.386);
   if(i%3===1)for(const s of [-1,1])panel(-.95,1.55,z+s*.394,.396,.238,s>0?0:PI,W,keepLeft);
  }
  if(i%4===0&&z<440&&Math.abs(z-366)>4&&Math.abs(z-418.8)>4){
   for(const k of [-1,1]){
    const p=z+1.32*k;
    box(3.218,1.53,p,.045,1.76,1.305,smoke,light);
    panel(3.19,1.53,p,1.226,1.666,-Q,W,notice)
   }
  }
 }
 for(let j=0;j<41;j++){
  const z=343.5+3*j;
  for(const x of [-2.09,1.59]){
   slab(x,3.097,z,.303,3,smoke,light,1,1,true);
   slab(x,3.084,z,.238,2.948,0xfffffc,light,1,1,true)
  }
  if(j%4===1&&Math.abs(z-380)>5&&Math.abs(z-418.8)>1.6)box(0,2.99,z,6.49,.24,.45,0xe6e5dd,light)
 }
 for(const z of [375.4,378,381,384.6])strip(-7,-3.25,z);
 const toMita=[['↑','I'],['↑','Y']];
 sign(0,371.4,PI,0,5.24,[['↑','H'],['↑','C'],['→','I']],toMita);
 sign(0,388.4,0,0,5.26,[['←','I'],['↑','Y']],onward);
 sign(0,361,PI,0,5.8,[['←','exit','出口 B2','Exit'],['↑','I'],['↑','H']],toMita);
 sign(0,369.6,0,0,5.8,[['↑','I'],['↑','Y'],['→','exit','出口 B2','Exit']]);
 sign(0,413,PI,0,5.8,[['←','exit','出口 B1','Exit'],...onward],toMita);
 sign(0,423.8,0,0,5.8,[...toMita,['→','exit','出口 B1','Exit']],onward);
 sign(0,444.4,PI,0,6.22,[['←','H'],['←','exit','A0–A8','出口  Exit'],['↑','exit','A9–A14','出口  Exit'],['↑','C']],toMita);
 // Continuous floor height for walking, stepped geometry with matching
 // risers. Back faces of the steps are hidden in both directions.
 function stair(f){
  const {start,n,y,s,at,w,axis,step=.32,rise=.16}=f,wide=axis==='z',stop=start+n*step,y2=y+n*s*rise;
  const a=wide?0:Q;
  const pt=(u,v,t)=>wide?[at+u,v,t]:[t,v,at-u];
  const tread=(u,v,t,b,d,c,m=light,U=1,V=1)=>{
   const [x,,z]=pt(u,v,t);slab(x,v,z,wide?b:d,wide?d:b,c,m,U,V)
  };
  for(let i=0;i<n;i++){
   const t=start+i*step,base=y+s*i*rise,Y=base+(s>0?rise:0);
   tread(0,Y,t+step/2,w,step,0x969696,paving,wide?1:.08,wide?.08:1);
   const [x,,z]=pt(0,Y,t+(s<0?step:0));
   panel(x,Y-rise/2,z,w,rise,a+(s>0?PI:0),0x72706b,light);
   tread(0,Y+.004,t+(s<0?step-.049:.049),w,.036,0x32363d);
   for(const k of [-1,1])tread(k*(w/2-.42),Y+.005,t+step/2,.132,.061,0xf1c655)
  }
  for(const k of [-1,1]){
   const u=k*w/2;
   const pts=[pt(u,y-.16,start),pt(u,y2-.16,stop),pt(u,y2+h,stop),pt(u,y+h,start)];
   quad(...(k<0?pts.reverse():pts),W,tile,(stop-start)/4.68,1);
   for(const l of [.73,.976]){
    const b=u-.135*k;
    beam(pt(b,y+l,start),pt(b,y2+l,stop),.06,steel);
    for(const [t,bottom,offset] of [[start,y,-.32],[stop,y2,.32]]){
     beam(pt(b,bottom+l,t),pt(b,bottom+l,t+offset),.06,steel);
     beam(pt(b,bottom+l,t),pt(u,bottom+l-.1,t),.047,smoke)
    }
   }
  }
  for(const [t,Y] of [[start-.38,y],[stop+.38,y2]])tread(0,Y+.021,t,w,.59,W,dots,wide?w/.3:2,wide?2:w/.3);
  // The roof follows the incline. The stair-end bulkheads stay above the sightline.
  quad(pt(-w/2,y+h,start),pt(w/2,y+h,start),pt(w/2,y2+h,stop),pt(-w/2,y2+h,stop),W,ceiling,2,3);
  for(let i=1;i<n;i+=6){
   const t=start+step*i,Y=y+i*s*rise;
   const [x,,z]=pt(0,Y,t);
   box(x,Y+h-.11,z,wide?w-.45:.17,.08,wide?.17:w-.45,0xfffffa,light)
  }
 }
 for(const f of flights)stair(f);
 // Left branch. A short rise, a right turn, then the long flight to H08.
 const landing=hibFloor(elbow,turn),lower=hibFloor(elbow,h08);
 floor(3.25,4.2,448,452);floor(6.44,13.25,448,452,landing);
 end(3.25,4.2,448,1);end(3.25,4.2,452,-1);
 end(6.44,9.5,448,1,landing);end(12.5,13.25,448,1,landing);end(6.44,8.75,452,-1,landing);
 strip(6.7,13.2,449.45,landing);strip(6.7,13.2,451.65,landing);
 across(2.48,3.86,450);warning(2.48,450,.64,.64);
 across(6.85,11.83,450,landing);warning(11.83,450,.64,.64,landing);
 side(13.25,448,455,-1,landing);side(13.25,458,463.5,-1,landing);side(8.75,452,463.5,1,landing);
 floor(8.75,13.25,452,463.5,landing);guide(11.83,450,462.94,landing);
 const mid=hibFloor(elbow,467);
 floor(8.75,13.25,466.7,468.2,mid);strip(8.95,13.05,467.45,mid);
 for(const s of [-1,1]){
  side(elbow+s*2.25,466.7,468.2,-s,mid);
  for(const dy of [.73,.976])beam([elbow+s*2.115,mid+dy,467.02],[elbow+s*2.115,mid+dy,467.88],.06,steel)
 }
 sign(elbow,453.16,PI,landing,3.85,[['↑','H'],['←','exit','A7','Exit']],[['←','I'],['↑','exit','A8','Exit']]);
 for(const z of [453,456,459,462])strip(8.9,13.18,z,landing);
 panel(13.21,landing+1.62,450,4-.12,.363,-Q,W,directions([['←','exit','A8','出口 Exit'],['→','H'],['→','exit','A0–A7','出口  Exit']]));
 floor(8.75,13.25,471.4,472,lower);side(8.75,471.4,472,1,lower);
 floor(5,13.25,472,480,lower);side(13.25,471.4,474,-1,lower);side(13.25,478,480,-1,lower);
 end(5,8.75,472,1,lower);end(5,13.25,480,-1,lower);
 for(const z of [472.8,475.7,478.9])strip(5.35,13.02,z,lower);
 guide(11.83,472,477.38,lower);across(6.74,11.83,477.38,lower);
 warning(11.83,477.38,.62,.62,lower);
 gate(5,h08,Q,lower,'H','日比谷公園方面改札','Hibiya Park Gate',8,2.64);
 panel(10.49,lower+1.74,479.976,3.97,.548,PI,W,directions([['→','H'],['←','exit','A6 地上行EV','Street elevator']]));
 sign(11,472.44,0,lower,4.28,[['↑','I'],['↑','Y'],['↑','exit','A7・A8','Exit']],[['→','H'],['←','exit','A6','Exit']]);
 // Through branch: dip beneath the crossing and come back up to C09 B1.
 end(-3.25,-2.25,465,-1);end(2.25,3.25,465,-1);
 sign(0,457.4,PI,0,3.88,[['←','C'],['←','exit','A9–A14','出口  Exit']],toMita);
 // The down and up staircases each have a flat intermediate landing.
 for(const [a,b] of [[466.76,467.72],[486.24,487.2]]){
  const y=hibFloor(0,(a+b)/2);
  floor(-2.25,2.25,a,b,y);strip(-2.13,2.13,(a+b)/2,y);
  for(const s of [-1,1]){
   side(2.25*s,a,b,-s,y);
   for(const dy of [.73,.976])beam([s*2.115,y+dy,a],[s*2.115,y+dy,b],.06,steel)
  }
 }
 const dip=hibFloor(0,476),top=hibFloor(0,495);
 floor(-2.25,2.25,469.48,484.48,dip);
 for(const k of [-1,1])side(2.25*k,469.48,484.48,-k,dip);
 for(let z=471;z<484;z+=3)strip(-2.13,2.13,z,dip);
 guide(1.35,469.96,484,dip);
 floor(-2.25,2.25,488.96,489,top);floor(-6.5,3.25,489,501,top);
 for(const k of [-1,1])side(k*2.25,488.96,489,-k,top);
 end(-6.5,-2.25,489,1,top);end(2.25,3.25,489,1,top);
 side(-6.5,489,494,1,top);side(-6.5,498,514,1,top);side(-6.5,520,526,1,top);
 side(3.25,489,501,-1,top);end(-.5,3.25,501,-1,top);
 floor(-6.5,-.5,501,526,top);side(-.5,501,526,-1,top);end(-6.5,-.5,526,-1,top);
 for(let z=490.5;z<501;z+=3)strip(-6.32,3.1,z,top);
 for(const x of [-4.56,2.43])post(x,491.73,.364,top,true);
 post(-1.45,498.45,.42,top,true);
 guide(1.35,489.56,496,top);across(-4.76,1.35,496,top);
 for(const x of [1.35,-4.76])warning(x,496,.63,.63,top);
 guide(-4.76,496,524.26,top);across(-6.1,-4.76,c09,top);warning(-4.76,c09,.63,.63,top);
 sign(-.45,493.12,PI,top,4.9,[['↗','C'],['→','exit','A10','Exit']],toMita);
 panel(1.36,top+1.58,500.98,3.52,.5,PI,W,directions([['→','C'],['→','exit','改札','Gate']]));
 const pattern=inked(512,320,(g,r)=>{
  r(0,0,512,320,'#edeae1');
  for(let i=0;i<32;i++)for(let j=0;j<16;j++){
   const x=i*16,y=j*20;
   r(x,y,16,1,'#bcb4a9');r(x,y,1,20,'#bcb4a9');
   if(Math.sin(i*.38)+Math.cos(j*.37)<.53)continue;
   g.fillStyle=(i+j)%2?'#693440':'#973b4d';g.beginPath();g.moveTo(x,y);g.lineTo(x+16,y+20);g.lineTo(x+16,y);g.fill()
  }
 });
 panel(-.52,top+1.47,511,18,2.59,-Q,W,pattern,4,1);
 for(let z=502;z<526;z+=3)strip(-6.16,-.8,z,top);
 for(const z of [505,512,522])panel(-6.47,top+1.59,z,1.32,1.76,Q,W,notice);
 sign(-3.5,510,PI,top,4.14,[['→','C'],['→','exit','改札','Gate']],toMita);
 gate(-6.5,c09,Q,top,'C','日比谷交差点方面改札','Hibiya Crossing Gate',6,4.68);
 panel(-3.5,top+1.55,525.97,3.2,.48,PI,W,directions([['','','この先は再現範囲外','End of model']]));
 drawHibiyaExits({box,panel,beam,block,light,sign,floor,strip,side,end,warning,guide,across,cached,enamel,glass,landing,lower,top})
}
