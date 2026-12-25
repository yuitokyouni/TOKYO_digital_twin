// Coordinates in the B1 station passage frame. The street-level building
// does not determine the widths of the underground walkways.
// References: https://www.moricli.jp/hours-access and
// https://www.tannpouki.jp/wp-content/uploads/2022/04/IMG_8897.jpg
import {lettering,paint} from './oazoCourt.js';
const W=0xffffff,dark=0x414544,trim=0x8b8b84,porcelain=0xe7e5dc;
const {PI,cos,sin}=Math,H=PI/2;

function passage(k,m){
 const {panel,box}=k;
 for(const s of [-1,1]){
  const x=4.5*s;
  panel(x,2.25,35.85,71.7,4.5,-s*H,0xe1dfd8,m.wall,15,1);
  box(x-s*.05,.155,35.85,.09,.31,71.7,trim,m.solid);
  box(x-s*.17,4.18,35.85,.34,.64,71.7,0xbdbab0,m.solid);
  box(x-s*.36,4.27,35.85,.07,.21,71.7,0xfffada,m.solid);
  for(let j=0;j<12;j++){
   const z=3+j*5.94;
   box(2.32*s,4.44,z,.31,.13,4.87,0xb5b4ab,m.solid);
   box(2.32*s,4.344,z,.25,.067,4.79,0xfffef3,m.solid);
   box(x-.039*s,2.01,z,.085,4.02,.068,trim,m.solid);
   if(j%3===1){
    box(x-s*.076,1.63,z,.12,1.68,2.12,dark,m.solid);
    panel(x-.15*s,1.63,z,2.03,1.58,-s*H,W,m.directory)
   }
  }
  // Guide tiles continue to the side of the directory, avoiding the
  // display's base. These are visual cues, not a surveyed tactile route.
  for(let j=0;j<4;j++)box(2.65*s+s*j*.073,.012,34,.039,.015,75,0xe9c877,m.solid)
 }
 for(let j=0;j<24;j++)box(0,4.407,1.51+j*2.97,8.34,.097,.066,trim,m.solid);
 for(const z of [12.5,38.5,57.5]){
  for(const s of [-1,1])box(s*1.72,3.95,z,.044,1.06,.046,trim,m.solid);
  box(0,3.24,z,4.46,.9,.17,dark,m.solid);
  panel(0,3.24,z+.092,4.4,.84,0,W,m.direction);
  panel(0,3.24,z-.092,4.4,.84,PI,W,m.back)
 }
 // Sightline through the transfer only. Match northB1's 3.34 m soffit,
 // twin light strips and pier spacing. The actual link remains at z=71.1.
 box(0,3.92,71.57,9,1.16,.23,dark,m.solid);
 panel(0,3.92,71.441,5,.9,PI,W,m.back);
 box(0,-.07,83.3,9,.14,23.2,0xd1cfc9,m.stone,5.6,5.6);
 box(0,3.41,83.3,9,.14,23.2,0xe4dfd9,m.ceiling,4.8,4.8);
 for(const s of [-1,1]){
  panel(4.5*s,1.67,83.3,23.2,3.34,-s*H,0xd9d7d2,m.wall,5,1);
  for(let i=0;i<4;i++){
   const z=74.6+5.8*i;
   box(s*2.15,3.29,z,.29,.068,3.7,0xfffff9,m.solid);
   if(i>1)box(s*3.38,1.67,z,.38,3.34,.38,porcelain,m.solid)
  }
 }
 panel(0,1.67,94.9,9,3.34,PI,0x999b96,m.wall,2,1)
}

function directory(k,m){
 const {panel,box,solid,quad}=k,z=-7.96;
 // Open bays flank a fixed glass screen. The identity letters and
 // turquoise band are independent so the corridor remains visible.
 const logo=paint(768,384,(g,r,t)=>{
  t('丸 の 内',214,49,50,281,'white');
  g.textAlign='center';g.font='205px Arial,sans-serif';g.fillStyle='white';g.fillText('o a z o',384,188,669);
  r(0,290,768,94,'#4e9693');r(0,292,768,3,'#8ebfbc')
 });
 logo.alphaTest=.3;
 for(const s of [-1,1]){
  for(const x of [.068,1.72])box(s*x,1.74,z,.055,3.48,.076,trim,m.solid);
  for(const j of [0,.09])box(s*1.72+s*j,1.73,z-.21,.051,3.46,.068,trim,m.solid);
  box(s*1.72,3.94,z,.061,.94,.069,trim,m.solid);
  box(s*4.36,1.72,z,.093,3.44,.124,trim,m.solid);
  panel(s*4.09,1.72,z,.56,3.44,0,0xa7cbca,m.glass);
  box(s*4.1,1.645,z,.56,.4,.036,0x518481,m.solid);
  solid(s*4.09,z,.61,.15)
 }
 box(0,3.53,z,8.82,.13,.38,dark,m.solid);
 box(0,3.58,z+.194,8.83,.04,.019,0xbdbdb5,m.solid);
 panel(0,1.73,z,3.41,3.46,0,0x8da7a7,m.glass);
 panel(0,2.125,z+.065,3.41,1.39,0,W,logo);
 solid(0,z-.068,3.52,.4);
 const x=.29,a=z+1.58,b=z+.61;
 box(x,.29,z+1.1,2.16,.58,.73,0xb1b1a9,m.solid);
 box(x,.095,z+1.1,2.22,.19,.78,dark,m.solid);
 const P=(s,q,dy=0)=>[x+s*1.25,(q?1.414:.492)+dy,q?b:a];
 quad(P(-1,0),P(1,0),P(1,1),P(-1,1),W,m.directory);
 for(const s of [-1,1]){
  k.beam(P(s,0),P(s,1),.062,porcelain);
  quad(P(s,0),P(s,1),P(s,1,-.945),P(s,0,-.052),0xb4b3ad,m.solid)
 }
 for(const q of [0,1])k.beam(P(-1,q),P(1,q),.062,porcelain);
 box(x,.941,b,2.49,.94,.049,0x94938c,m.solid);
 solid(x,z+1.1,2.58,1.04)
}

// THE CITY BAKERY, Marunouchi Oazo B1. The sign and the bakery case are
// based on shop and route photos. The display contents are illustrative.
// https://www.marunouchi.com/tenants/10283/
function bakery(k,m){
 const {box,panel,solid}=k;
 const goods=paint(768,384,(g,r,t,R)=>{
  r(0,0,768,384,'#563721');
  for(let j=0;j<3;j++)for(let i=0;i<6;i++){
   const x=128*i,y=128*j;
   r(x+2,y+27,124,78,'#b97c47');
   for(let v=0;v<5;v++){
    const u=x+24+(v%3)*36+(v>=3?13:0),b=y+48+(v>=3?27:0);
    g.fillStyle=['#a25b21','#e69737','#ffce75','#c47825'][R()*4|0];
    g.beginPath();g.ellipse(u,b,24,16,-.31,0,2*PI);g.fill();
    for(const w of [-1,0,1])r(u+w*8,b-9,2.6,11,'#f6cd8e')
   }
   r(x,y+108,128,12,'#35251b');r(x,y+121,128,6,'#c99e6e');
   r(x+38,y+90,52,25,'#f6eee0');r(x+45,y+95,36,4,'#685240');r(x+45,y+105,24,3,'#685240')
  }
 });
 const brand=paint(144,1024,(g,r,t)=>{
  r(0,0,144,1024,'#202123');
  for(const [i,c] of [...'CITY BAKERY'].entries())t(c,72,81+i*86,76,103,'#fffcf1')
 });
 box(9.43,1.84,-10,1.12,3.68,13.78,0x60432b,m.oak,5,4);
 panel(8.85,1.96,-10,12.8,2.17,-H,W,goods,2,1);
 box(8.24,.46,-10,1.23,.92,12.8,0x958276,m.oak,4.2,3.4);
 panel(7.61,1.41,-10,12.8,1.01,-H,W,goods,3,1);
 box(7.26,1.42,-10,.037,1.19,12.85,0xc2dfdc,m.glass);
 for(let i=0;i<=8;i++)box(7.25,1.46,-3.6-i*1.6,.07,1.21,.038,trim,m.solid);
 for(const y of [.86,1.406,2.01])box(7.46,y,-10,.58,.046,12.85,y<1?dark:0xffdea1,m.solid);
 box(8.47,3.9,-10,2.99,1.2,14,0x79604d,m.oak,3.8,4);
 box(7.12,3.23,-10,.25,.15,13.71,0xffe5b0,m.solid);
 for(const z of [-3.23,-16.77]){
  box(7.02,1.65,z,.5,3.3,.49,0x252526,m.solid);
  panel(7.02,1.75,z+.253,.394,2.86,0,W,brand);
  panel(6.76,1.75,z,.394,2.86,-H,W,brand)
 }
 const fascia=lettering('THE CITY BAKERY','','#2d2825','#fcf5dc');
 panel(6.96,3.78,-10,4.9,.91,-H,W,fascia);
 for(const z of [-3.05,-16.95])panel(8.48,1.67,z,2.88,3.34,0,0x8e725e,m.oak,1,1);
 solid(8.38,-10,3.24,14)
}
export function lower(k,m){
 const {box,panel}=k;
 passage(k,m);
 // Darker granite at the mall entrance, continuing under the directory.
 k.quad([-4.5,.006,7],[4.5,.006,7],[4.5,.006,0],[-4.5,.006,0],0xd0c9bd,m.stone,1.607,1.25);
 k.quad([-10,.006,0],[10,.006,0],[10,.006,-34],[-10,.006,-34],0xe0d8cc,m.stone,3.571,6.071);
 for(const s of [-1,1]){
  panel(s*10,2.25,-17,34,4.5,-s*H,0xeae6d9,m.wall,7,1);
  panel(s*7.25,2.25,0,5.5,4.5,PI,0xd9d4c9,m.wall);
  box(s*9.94,.118,-17,.11,.236,34,trim,m.solid);
  for(const x of [1.68,8.86])box(s*x,4.39,-17,.31,.2,34,0xfffce9,m.solid)
 }
 for(let i=0;i<11;i++){
  const z=-1.5-3*i;
  if(z< -9&&z> -19.5){
   box(-8.96,4.42,z,2.02,.085,.079,trim,m.solid);
   box(3,4.42,z,13.96,.085,.079,trim,m.solid)
  }else box(0,4.42,z,19.96,.085,.079,trim,m.solid);
  for(const x of [-3.34,3.34])box(x,4.343,z,.67,.094,.47,0xfffff5,m.solid)
 }
 for(let i=0;i<4;i++){
  const z=-2.18-1.9*i;
  box(-9.89,1.82,z,.19,2.37,1.82,dark,m.solid);
  panel(-9.774,1.82,z,1.71,2.26,H,W,m.directory)
 }
 directory(k,m);bakery(k,m);
 const up=lettering('↑  1F   丸善   〇〇広場','1F    MARUZEN   /   Atrium');
 box(-6,3.12,-8.69,3.76,.79,.15,dark,m.solid);
 panel(-6,3.12,-8.601,3.67,.7,0,W,up);
 panel(-6,3.12,-8.779,3.67,.7,PI,W,m.back);
 for(const x of [-7.6,-4.4])box(x,3.96,-8.69,.044,1.08,.049,trim,m.solid);
 panel(0,2.25,-34.01,20,4.5,0,0xebe6dd,m.wall,4,1);
 const end=lettering('大手町方面　再現範囲はここまで','End of model   /   Otemachi');
 panel(0,1.92,-33.95,5,.92,0,W,end);
 for(const s of [-1,1])panel(6.6*s,1.77,-33.95,2.58,1.86,0,W,m.directory);
 box(0,3.71,-.025,4.85,.95,.111,dark,m.solid);
 panel(0,3.71,-.09,4.77,.9,PI,W,m.back);
 panel(0,3.71,.04,4.77,.9,0,W,m.direction);
 for(const x of [-2,2])box(x,4.3,-.025,.044,.49,.049,trim,m.solid)
}
