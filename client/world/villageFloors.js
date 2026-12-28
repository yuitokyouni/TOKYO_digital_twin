// Meiji Yasuda Village B1 (restaurants) and 3F (office lobby, shops), built
// only inside the walkable village stack. Building metres from the block
// centre, like villageStairs.js. Tenants follow the official floor guide
// (2026-12); their positions, the corridors, the Century Court stub, the
// stairs and every finish are interpretations.
import * as T from '../lib/three.js';
import {facadeTools,surface} from './marunouchi.js';
import {frontage} from './frontage.js';
import {finishes} from './villageInterior.js';
import {lifts,liftWall,clearGlass,treads,escalatorFlight} from './villageStairs.js';
import {origin,lot,lobby as LB,b1,f3,express as EX,rise,seamX,west,flightB} from './villageLayout.js';
const {PI,abs,sin,cos}=Math,H=PI/2,white=0xffffff,ink=0x25292d,brass=0xb9975f,walnut=0x5a3b2a,steel=0x9ea7ab;

function sign(name,w,h,draw){return surface('village-'+name,w,h,draw)}
function painted(name,lines,bg='#2b2f33',fg='#f6f3e8',w=896,h=224){
 return sign(name,w,h,(g,W,Hh,r)=>{
  r(0,0,W,Hh,bg);r(14,14,W-28,2,'#b9a070');r(14,Hh-16,W-28,2,'#b9a070');
  g.textAlign='center';g.textBaseline='middle';
  lines.forEach(([text,size,color,dy,font],i)=>{
   g.fillStyle=color||fg;g.font=(size>=48?'600 ':'')+size+'px '+(font||'"Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif');
   g.fillText(text,W/2,dy,W-60)
  })
 })
}
const liftFloor=(label)=>sign('lift-indicator-'+label,512,128,(g,w,h,r)=>{
 r(0,0,w,h,'#19232b');g.textBaseline='middle';
 g.font='bold 77px Arial,sans-serif';g.fillStyle='#f6ffdc';g.fillText(label,label.length>1?60:91,66);
 g.beginPath();g.moveTo(22,86);g.lineTo(49,36);g.lineTo(76,86);g.fill();
 g.font='39px "Yu Gothic",sans-serif';g.fillText('エレベーター',218,46,280);
 g.font='29px Arial,sans-serif';g.fillText('E L E V A T O R S',220,95,280)
});

function kitFor(scene,record,title){
 const kit=facadeTools(scene,record,title,origin.x,origin.z,0);
 const {box,quad,panel}=kit;
 const {lathe,slab,opal,door}=frontage(kit,surface);
 const dim=surface('village-floor-shade',128,128,(g,w,h,r)=>{
  const t=g.createRadialGradient(64,64,4,64,64,64);t.addColorStop(0,'#14100cd8');t.addColorStop(.55,'#16131190');t.addColorStop(1,'#15121000');
  r(0,0,128,128,t)
 });
 dim.transparent=true;dim.depthWrite=false;dim.opacity=.55;
 const lit=new T.MeshBasicMaterial({vertexColors:true});
 const plane=(x,y,z,w,d,m,c=white,u=1,v=1)=>quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,m,u,v);
 const ceiling=(x,y,z,w,d,m,c=white,u=1,v=1)=>quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],c,m,u,v);
 const shade=(x,z,w,d,y)=>plane(x,y,z,w,d,dim);
 const spot=(x,y,z,w=.26,d=.26)=>{box(x,y-.03,z,w+.09,.05,d+.09,0x8e8f8a);box(x,y-.045,z,w,.02,d,0xfff6d8,lit)};
 // Wall piece with a stone face on one or both sides; records its footprint.
 const wall=(x1,x2,z1,z2,y,h,mat=null,c=0xdedbd4,u=3.5,v=3.3)=>{
  const x=(x1+x2)/2,z=(z1+z2)/2,w=x2-x1,d=z2-z1;
  kit.box(x,y+h/2,z,w,h,d,c,mat||undefined,mat?u:0,mat?v:0);kit.solid(x,z,w,d)
 };
 return {...kit,lathe,slab,opal,door,lit,dim,plane,ceiling,shade,spot,wall,surface}
}

// A restaurant frontage on a corridor wall. facing: +1 when the shop lies
// north of the corridor (front faces south), -1 when it lies to the south.
function restaurant(k,{u0,u1,v,facing,y,h,name,en,style}){
 const {box,panel,beam,plane,lit,opal,spot,shade,solid}=k;
 const w=u1-u0,x=(u0+u1)/2,a=facing>0?0:PI,n=facing;        // n: outward normal sign (+z south)
 const at=d=>v+n*d;
 const palettes={japanese:['#f4ead2','#2c2622','#9b2b23'],chinese:['#8f1d1d','#f5dfa6','#3d1211'],steak:['#1d1b1a','#d8b56e','#4a2a1b'],soba:['#e9e2d0','#2d2a26','#2f4d3a']};
 const [bg,fg,accent]=palettes[style]||palettes.japanese;
 const fascia=painted('fascia-'+name,[[name,60,fg,88],[en,26,fg,146]],bg,fg);
 // Interior seen through the glazing: warm wall, counter and pendant lights.
 const inner=sign('interior-'+style,768,384,(g,W,Hh,r,R)=>{
  const t=g.createLinearGradient(0,0,0,Hh);
  [[0,style==='steak'?'#1a1512':'#5a4634'],[.5,style==='steak'?'#4a3524':'#b08a62'],[1,'#2a211b']].forEach(([s,c])=>t.addColorStop(s,c));
  r(0,0,W,Hh,t);
  for(let i=0;i<9;i++){const x=40+i*84;r(x,22,3,170,'#2a2420');const l=g.createRadialGradient(x+2,50,2,x+2,50,70);l.addColorStop(0,'#ffe9b7cc');l.addColorStop(1,'#ffd89000');r(x-68,-20,140,140,l);r(x-14,44,32,8,'#fff2c7')}
  r(0,230,W,8,'#3b2a1e');r(0,238,W,90,style==='chinese'?'#6b1f1f':'#6f5033');
  for(let i=0;i<11000;i++)r(R()*W,R()*Hh,1.2,1,R()>.5?'#ffffff10':'#00000018')
 });
 // Two glazed bays and a central recessed door.
 box(x,y+h+.33,at(-.18),w,.62,.38,accent);
 panel(x,y+h+.33,at(.02),Math.min(w-.6,6.5),.58,a,white,fascia);
 for(const u of [u0+.06,u1-.06]){box(u,y+h/2,at(-.16),.12,h,.34,walnut)}
 for(const s of [-1,1]){
  const cx=x+s*(w/4+.45),bw=w/2-.9-.9;
  box(cx,y+h/2,at(-.55),bw+.2,h,.1,accent);
  panel(cx,y+h/2,at(-.5),bw,h-.4,a,white,inner,bw/4.6,1);
  panel(cx,y+h/2,at(-.1),bw,h-.4,a,0xd9e4e3,clearGlass(surface));
  box(cx,y+.14,at(-.12),bw+.3,.28,.2,walnut);
  box(cx,y+h-.17,at(-.12),bw+.3,.1,.2,walnut);
  for(let j=-1;j<=1;j++)box(cx+j*bw/3,y+h/2,at(-.1),.045,h-.4,.05,0x3a3028)
 }
 // Door bay, 1.8 m, recessed .55 m with a threshold mat and a menu stand.
 box(x,y+h/2,at(-.9),1.8,h,.1,0x2a2420);
 panel(x,y+h/2,at(-.84),1.7,h-.2,a,0xc9d6d3,clearGlass(surface));
 for(const s of [-1,1])box(x+s*.9,y+h/2,at(-.45),.1,h,.95,walnut);
 box(x,y+.012,at(-.45),1.7,.024,.9,0x4e4a44);
 box(x+1.25,y+.55,at(.3),.42,1.1,.05,0x2d2a28);box(x+1.25,y+.28,at(.3),.5,.04,.34,0x2d2a28);
 panel(x+1.25,y+.78,at(.33),.36,.5,a,white,painted('menu-'+name,[['MENU',36,'#f7f0dc',48],[name,30,'#f7f0dc',110],['LUNCH 11:00–15:00',22,'#d8c79c',170]],'#1f1d1b'));
 solid(x+1.25,at(.3),.5,.34);
 if(style==='japanese'||style==='soba'){
  // Noren over the door.
  for(let j=0;j<3;j++)panel(x-.56+j*.56,y+h-.65,at(-.74),.52,.72,a,j%2?0x4b3a7e:0x5e4a96);
  beam([x-.9,y+h-.3,at(-.76)],[x+.9,y+h-.3,at(-.76)],.04,0x3a2d22);
  box(x-1.3,y+h-.9,at(-.2),.26,.44,.26,0xe5c489,lit)
 }
 if(style==='chinese'){
  for(const s of [-1,1])box(x+s*1.1,y+h-.55,at(-.2),.3,.46,.3,0xe8352d,lit)
 }
 spot(x,y+h+.63,at(.6));shade(x,at(.45),2.6,1.2,y+.005);
}

export function basement(scene,record){
 const k=kitFor(scene,record,'明治安田ヴィレッジ B1');
 const {box,quad,beam,solid,panel,lathe,slab,opal,lit,plane,ceiling,shade,spot,wall,finish}=k;
 const {floor,stone,metal,ceiling:tile}=finishes(surface);
 const {doors}=lifts(surface);
 const y=b1.y,top=b1.ceiling,low=b1.low;
 const {hall,court,M,E,stair}=b1;
 const {N,S,far,start,end,front,back,bank}=LB;
 const bankWest=bank.center-bank.width/2,bankEast=bank.center+bank.width/2,hw=.2;
 // --- Escalator and lift hall. The ceiling keeps both wells open.
 plane((hall.u0+hall.u1)/2,y,(hall.v0+hall.v1)/2,hall.u1-hall.u0,hall.v1-hall.v0,floor,white,6,2.1);
 for(const [x1,x2,z1,z2] of [[hall.u0,hall.u1,hall.v0,front],[hall.u0,hall.u1,back,hall.v1],[hall.u0,end,front,back],[start,hall.u1,front,back]])
  ceiling((x1+x2)/2,top,(z1+z2)/2,x2-x1,z2-z1,tile,white,(x2-x1)/5.95,(z2-z1)/3.98);
 for(const x of [-15,-12,-9,-6,-3,0,3,6])spot(x,top,-40.2,.3,.3);
 wall(hall.u0,hall.u1,N-hw,N,y,top-y,stone);                      // north
 wall(far-hw,far,N,S,y,top-y,stone);                              // west
 for(const [a,b] of [[far,court.u0],[court.u1,bankWest],[M.u1,hall.u1]])wall(a,b,S,S+hw,y,top-y,stone);
 wall(hall.u1,hall.u1+hw,N,E.v0,y,top-y,stone);                   // east, north of the corridor
 liftWall(k,S,doors,liftFloor('B1'),-rise);
 // Wells: dark skirting where the trusses meet the floor, comb guards.
 for(const [u0,u1,lane] of [[end-1.4,end+.2,LB.laneN],[start-.2,start+1.4,LB.laneS]]){
  box((u0+u1)/2,y+.07,lane,u1-u0,.14,1.45,0x55595d);
 }
 for(const s of [-1,1])box(start+.1,y+.52,LB.laneS+s*.72,1.3,1.02,.06,0xbfc7cc);
 for(const s of [-1,1])box(end-.1,y+.52,LB.laneN+s*.72,1.3,1.02,.06,0xbfc7cc);
 // Hanging directory and an illuminated floor sign at the foot of the X.
 const hang=(x,z,w,text,facing,yy=top-.55)=>{
  box(x,yy,z,.12,.52,w,ink);panel(x+facing*.07,yy,z,w,.46,facing>0?H:-H,white,text);
  for(const t of [-1,1])box(x,yy+.42,z+t*(w/2-.2),.03,.34,.03,0x4a5055)
 };
 const bA=painted('b1-directory',[['B1  レストラン  →',52,'#f7f3e8',70],['1F  北口 ・ アトリウム  ↑',44,'#dfd6bf',140]],'#2c3136');
 const bB=painted('b1-back',[['↑  1F  北口通路',52,'#f7f3e8',70],['エレベーター ・ お手洗い',44,'#dfd6bf',140]],'#2c3136');
 hang(-2.6,-42.2,3.6,bA,1);hang(5.6,-42.2,3.6,bB,-1);
 panel(hall.u1-.02,y+2.1,-44,3.8,1.4,-H,white,painted('b1-plate',[['B1F',96,'#f8f3e7',72],['レストランフロア  RESTAURANTS',34,'#cfc5a8',165]],'#1d2124'),1,1);
 box(hall.u1-.08,y+1.4,-44,.08,2.9,4.1,0x3b4044);
 for(const [x,z] of [[-16.2,-44],[-10.5,-39.5],[-.5,-39.6],[4.8,-44]])shade(x,z,5,4,y+.004);
 // --- Corridor towards the restrooms, south of the lifts.
 plane((M.u0+M.u1)/2,y,(M.v0+M.v1)/2,M.u1-M.u0,M.v1-M.v0,floor,white,1.3,2.5);
 ceiling((M.u0+M.u1)/2,low,(M.v0+M.v1)/2,M.u1-M.u0,M.v1-M.v0,tile,white,.9,2.5);
 wall(M.u0-hw,M.u0,M.v1,M.v0,y,low-y,stone);wall(M.u1,M.u1+hw,M.v1,M.v0,y,low-y,stone);
 wall(M.u0,M.u1,M.v1-hw,M.v1,y,low-y,stone);
 for(const z of [-35.5,-32.2,-29])spot((M.u0+M.u1)/2,low,z);
 // Doors seen from the corridor: a faces the walker (PI on the end wall,
 // H on the west wall). Dark frames, pale leaves and a sign over each.
 const restDoor=(x,z,a,label,color)=>{
  const nx=Math.sin(a)*.05,nz=Math.cos(a)*.05,along=a===PI?[1,0]:[0,1];
  box(x,y+1.1,z,along[0]*1.14+.1,2.26,along[1]*1.14+.1,0x3d4246);
  box(x+nx,y+1.05,z+nz,along[0]*.96+.06,2.08,along[1]*.96+.06,0xe9e4d8);
  box(x+nx*2+along[1]*.0,y+1.02,z+nz*2,along[0]*.06+.08,.18,along[1]*.06+.08,steel);
  panel(x+nx*1.6,y+2.5,z+nz*1.6,1.1,.34,a,white,painted('rest-'+label,[[label,40,'#f5f1e7',112]],color))
 };
 restDoor(M.u0+1.05,M.v1-hw-.04,PI,'男性用',"#3b5c88");restDoor((M.u0+M.u1)/2,M.v1-hw-.04,PI,'女性用',"#a03c5a");restDoor(M.u1-1.05,M.v1-hw-.04,PI,'多目的トイレ',"#2f6e52");
 // Smoking room beside the restrooms (11:00–23:00 per the station guide).
 restDoor(M.u0+.03,M.v1+2.2,H,'喫煙室',"#55595d");
 panel(M.u0+.04,y+1.5,M.v1+4.5,1.2,.9,H,white,painted('smoke',[['喫煙室',44,'#f2efe6',54],['11:00 – 23:00',34,'#cfc5a8',130]],'#2a2d30'));
 panel(M.u1-.03,y+2.2,M.v0-.9,1.2,.7,-H,white,painted('to-rest',[['お手洗い  ↓',40,'#f2efe6',56],['喫煙室',30,'#cfc5a8',118]],'#2c3136'));
 // --- Stub to the Century Court entrance in the Seimei Kan basement.
 plane((court.u0+court.u1)/2,y,(court.v0+court.v1)/2,court.u1-court.u0,court.v1-court.v0,floor,white,.7,1.8);
 ceiling((court.u0+court.u1)/2,low,(court.v0+court.v1)/2,court.u1-court.u0,court.v1-court.v0,tile,white,.5,1.8);
 wall(court.u0-hw,court.u0,court.v0,west.v0,y,low-y,stone);wall(court.u1,court.u1+hw,court.v0,court.v1,y,low-y,stone);
 wall(court.u0,court.u1,court.v1,court.v1+hw,y,low-y,stone);
 westHall(k,{floor,stone,tile,low,y});
 {
  const x=(court.u0+court.u1)/2,z=court.v1-.02;
  box(x,y+1.6,z,2.5,3.2,.12,0x3b2a20);
  for(const s of [-1,1]){panel(x+s*.6,y+1.3,z-.07,1.1,2.5,PI,0xd4b47a,clearGlass(surface));box(x+s*.18,y+1.15,z-.1,.04,.9,.04,brass)}
  panel(x,y+2.85,z-.08,2.3,.52,PI,white,painted('century',[['センチュリーコート丸の内',44,'#f3e7c8',74],['CENTURY COURT MARUNOUCHI   B1F',24,'#d8c48f',148]],'#2a1f17'));
  for(const s of [-1,1])lathe(x+s*1.1,z-.5,[[y+.02,.2],[y+.08,.2,0x4e3a2b],[y+1.05,.08,0x6b4f38],[y+1.12,.16,0xf3dfb5,opal],[y+1.3,.001,0x6b4f38]],8);
  for(const s of [-1,1])solid(x+s*1.1,z-.5,.4,.4);
  spot(x,low,z-1.4);shade(x,z-.7,2.4,1.4,y+.005)
 }
 panel(court.u0+.04,y+2.3,S+1.2,1.6,.5,H,white,painted('to-century',[['センチュリーコート  ↑',36,'#f2efe6',66]],'#2c3136'));
 // --- Restaurant corridor under the north wing.
 plane((E.u0+E.u1)/2,y,(E.v0+E.v1)/2,E.u1-E.u0,E.v1-E.v0,floor,white,6.8,.94);
 ceiling((E.u0+E.u1)/2,low,(E.v0+E.v1)/2,E.u1-E.u0,E.v1-E.v0,tile,white,4.8,1);
 for(let x=9.5;x<E.u1;x+=3.3)spot(x,low,(E.v0+E.v1)/2);
 wall(E.u1,E.u1+hw,E.v0-hw,E.v1+hw,y,low-y,stone);
 wall(E.u0,E.u1,E.v0-hw,E.v0,y,low-y,stone);
 for(const [a,b] of [[E.u0,stair.u0],[stair.u1,E.u1]])wall(a,b,E.v1,E.v1+hw,y,low-y,stone);
 const en={'春夏秋冬 銀座ハゲ天':'TEMPURA  HAGETEN','土佐料理 祢保希':'TOSA CUISINE  NEBOKE','中国料理 煌蘭':'CHINESE CUISINE  KORAN','瓢嘻 丸の内店':'JAPANESE  HYOKI','ウルフギャング・ステーキハウス':'WOLFGANG\u2019S STEAKHOUSE'};
 const styles={'春夏秋冬 銀座ハゲ天':'japanese','土佐料理 祢保希':'soba','中国料理 煌蘭':'chinese','瓢嘻 丸の内店':'japanese','ウルフギャング・ステーキハウス':'steak'};
 for(const [name,side,u0,u1] of b1.shops)
  restaurant(k,{u0,u1,v:side==='north'?E.v0:E.v1,facing:side==='north'?1:-1,y,h:low-y-.95,name,en:en[name],style:styles[name]});
 // Stair down to the B2 food hall. The flight is drawn but roped off.
 {
  const x=(stair.u0+stair.u1)/2,w=stair.u1-stair.u0,depth=stair.v1-stair.v0;
  for(let i=0;i<12;i++){const z=stair.v0+.5+i*.46;box(x,y-.2-i*.24,z,w-.1,.4,.46,0xb3b5b0);box(x,y+.004-i*.24,z-.21,w-.12,.008,.04,0x3d4245)}
  for(const s of [-1,1])wall(x+s*(w/2),x+s*(w/2)+s*hw,stair.v0,stair.v1,y-3.2,low-y+3.2,stone);
  box(x,y+1.2,stair.v1,w+.4,low-y-1.2,.2,0xdedbd4,stone,2,2);
  for(const s of [-1,1]){box(x+s*(w/2-.08),y+1.52,stair.v0+2.2,.05,.95,3.6,steel);box(x+s*(w/2-.08),y+1.1,stair.v0+.3,.04,.6,.04,steel)}
  for(const s of [-1,1])lathe(x+s*.72,stair.v0+.25,[[y+.02,.18],[y+.05,.18,0x23262a],[y+.92,.03,0x7d8488],[y+1,.05,brass],[y+1.02,.001,brass]],8);
  beam([x-.72,y+.9,stair.v0+.25],[x+.72,y+.9,stair.v0+.25],.035,0xa83a3a);
  box(x,y+2.42,stair.v0+.1,2.2,.5,.08,ink);
  panel(x,y+2.42,stair.v0+.05,2.1,.44,PI,white,painted('to-b2',[['↓  B2  丸の内 FOOD HALL',40,'#f7f3e8',60],['階段　Stairs',28,'#cfc5a8',124]],'#2c3136'));
  solid(x,stair.v0+.25,w,.5)
 }
 // Posters and a vending corner east of the stair; stair up to Naka-dori.
 for(const [x,label,bg] of [[32,'明治安田ヴィレッジ 丸の内','#1f3a2e'],[34.6,'丸の内 FOOD HALL  B2','#3a2a1f']])
  panel(x,y+1.65,E.v1-.01,1.8,1.3,PI,white,painted('poster-'+x,[[label,40,'#f5efe0',70],['INFORMATION',24,'#c9bf9f',150]],bg));
 {
  const x=E.u1-.02,z=(E.v0+E.v1)/2;
  box(x-.6,y+.95,z,.62,1.9,1.1,0x2a2d31);panel(x-.92,y+1.2,z,1,1.3,-H,white,painted('vending',[['DRINKS',40,'#f7f2e3',60],['自動販売機',32,'#dfe6ff',130]],'#1e5a9c'));
  solid(x-.6,z,.62,1.1);
  for(let i=0;i<10;i++){box(x+1.0+i*.3,y+.12+i*.25,z-1.0,.3,.25,2.6,0xb3b5b0)}
  for(const s of [-1,1])box(x+1.5,y+1.9,z+s*1.35,3.2,1.6,.08,0xcfccc3);
  panel(x-.04,y+2.5,z,3.6,.5,-H,white,painted('to-naka',[['↑  1F  丸の内仲通り  レストランゾーン入口',34,'#f7f3e8',60],['Naka-dori entrance',24,'#cfc5a8',124]],'#2c3136'));
  for(const s of [-1,1])lathe(x-.15,z+s*.9,[[y+.02,.18],[y+.05,.18,0x23262a],[y+.92,.03,0x7d8488],[y+1,.05,brass],[y+1.02,.001,brass]],8);
  beam([x-.15,y+.9,z-.9],[x-.15,y+.9,z+.9],.035,0xa83a3a);
 }
 finish()
}

export function officeLobby(scene,record){
 const k=kitFor(scene,record,'明治安田ヴィレッジ 3F');
 const {box,quad,beam,solid,panel,lathe,slab,opal,lit,plane,ceiling,shade,spot,wall,finish}=k;
 const {floor,stone,metal,ceiling:tile}=finishes(surface);
 const {doors}=lifts(surface);
 const glass=clearGlass(surface);
 const y=f3.y,top=f3.ceiling,{lobby:room,gate,shops,doors:side}=f3,{door}=EX;
 const hw=.2,B=lot.B;
 // --- Through the reveal: floor and side walls up to the lobby.
 plane((door.x0+door.x1)/2,y,(door.z+B)/2,door.x1-door.x0,B-door.z+.2,floor,white,.6,.3);
 ceiling((door.x0+door.x1)/2,y+3.3,(door.z+B)/2,door.x1-door.x0,B-door.z+.2,tile,white,.5,.3);
 for(const x of [door.x0,door.x1])box(x,y+1.65,(door.z+B)/2,.12,3.3,B-door.z+.2,0xcfcac1,stone,1,3.3);
 // --- Lobby floor, ceiling and perimeter.
 const cx=(room.u0+room.u1)/2,cz=(room.v0+room.v1)/2,W=room.u1-room.u0,D=room.v1-room.v0;
 plane(cx,y,cz,W,D,floor,white,W/4.2,D/4.2);
 ceiling(cx,top,cz,W,D,tile,white,W/5.95,D/3.98);
 for(let x=room.u0+2.6;x<room.u1;x+=4)for(const z of [-12.4,-8.6,-4.8])spot(x,top,z,.3,.3);
 // North: glazing over the atrium, interrupted by the door bay.
 for(const [a,b] of [[room.u0,door.x0],[door.x1,room.u1]]){
  const x=(a+b)/2,w=b-a;
  if(w<.5){wall(a,b,B,B+hw,y,top-y,stone);continue}
  box(x,y+.22,B+.1,w,.44,.2,0x46525a);box(x,top-.2,B+.1,w,.4,.2,0x46525a);
  panel(x,y+(top-y)/2,B+.14,w,top-y-.84,0,0xcfe2e4,glass,w/1.6,1);
  for(let j=0;j<=Math.round(w/1.62);j++)box(a+j*w/Math.round(w/1.62),y+(top-y)/2,B+.12,.08,top-y,.1,0x3d4a52);
  solid(x,B+.1,w,.24)
 }
 wall(room.u1,room.u1+hw,B,room.v1,y,top-y,stone);               // east
 wall(room.u0-hw,room.u0,B,room.v1,y,top-y,stone);               // west
 // --- Shops along the east wall: convenience store and café behind glass.
 const shopFront=(name,v0,v1,palette,label)=>{
  const z=(v0+v1)/2,d=v1-v0,x=room.u1-.01,[bg,fg,accent]=palette;
  box(x-.02,y+3.15,z,.1,.6,d,accent);
  panel(x-.08,y+3.15,z,Math.min(d-.3,6),.52,-H,white,painted('shop-'+name,[[name,46,fg,80],[label,24,fg,150]],bg));
  const inside=sign('shopin-'+name,768,384,(g,Wd,Hd,r,R)=>{
   r(0,0,Wd,Hd,'#e9e6dc');
   for(let i=0;i<5;i++){const u=24+i*150;r(u,80,120,250,'#d4cfc3');for(let j=0;j<5;j++){r(u+6,96+j*46,108,34,['#b24a3e','#3e7d9a','#d8b545','#6a9c5a','#e3e0d8'][(i+j)%5]);r(u+6,126+j*46,108,4,'#9d978c')}}
   r(0,0,Wd,34,'#f7f6f1');r(0,330,Wd,54,'#9c9790');
   for(let i=0;i<4;i++){const l=g.createRadialGradient(100+i*190,18,2,100+i*190,18,120);l.addColorStop(0,'#ffffffc8');l.addColorStop(1,'#ffffff00');r(0,0,Wd,160,l)}
  });
  panel(x-.6,y+1.45,z,d-.3,2.9,-H,white,inside,d/5,1);
  panel(x-.14,y+1.45,z,d-.2,2.9,-H,0xdde8e8,glass);
  for(let j=0;j<=Math.round(d/1.5);j++)box(x-.12,y+1.45,v0+.1+j*(d-.2)/Math.round(d/1.5),.06,2.9,.06,0x4b5257);
  box(x-.12,y+.12,z,.1,.24,d,0x4b5257);
  // Open doorway in the middle of the front with a floor mat.
  box(x-.3,y+.01,z,.7,.02,1.6,0x3f3b36);
  solid(x-.6,z+(d/2+1.2)/2,.2,d/2-1.2);solid(x-.6,z-(d/2+1.2)/2,.2,d/2-1.2);
  spot(x-1,top,z,.3,.3)
 };
 shopFront(shops[0][0],shops[0][1],shops[0][2],['#1d4f9b','#ffffff','#2d6dc9'],'NATURAL LAWSON');
 shopFront(shops[1][0],shops[1][1],shops[1][2],['#7a2d2a','#f6e9d4','#9c3b36'],'CAFÉ de CRIÉ');
 // --- Clinic and salon doors on the west wall, with a floor directory.
 for(const [name,v0,v1] of side){
  const z=(v0+v1)/2,x=room.u0+.02;
  box(x+.05,y+1.1,z,.1,2.2,v1-v0,0xe8e4dc);box(x+.08,y+2.3,z,.12,.22,v1-v0+.2,0x4b5257);
  panel(x+.11,y+1.15,z,v1-v0-.2,2.1,H,0xcfdede,glass);
  box(x+.16,y+1.05,z+.35,.03,.02,.5,steel);
  panel(x+.12,y+2.65,z,v1-v0+.4,.5,H,white,painted('door-'+name,[[name,36,'#f3efe5',58],['3F',26,'#cfc5a8',125]],'#2c3136'));
  spot(x+.9,top,z,.3,.3)
 }
 panel(room.u0+.06,y+1.75,-10.0,1.6,2.1,H,white,painted('directory3',[['明治安田生命ビル',40,'#f7f3e8',48],['3F  オフィスロビー ・ ラウンジ',30,'#f7f3e8',112],['15F–30F  明治安田生命',28,'#d6ccb0',170],['7F–14F  テナントオフィス',28,'#d6ccb0',218],['4F  明治安田ホール 丸の内',28,'#d6ccb0',266],['B2F–3F  ショップ & レストラン',28,'#d6ccb0',314]],'#1f2428',640,768));
 // --- Free lounge: planters, benches and low tables in the middle.
 const leaf=sign('plant',256,384,(g,Wd,Hd,r,R)=>{
  for(let i=0;i<1500;i++){const a=R()*2*PI,t=R()**.6;g.fillStyle=['#2f5a32','#4a7b3c','#6c9a48','#8db65a'][Math.floor(R()*4)];g.beginPath();g.ellipse(128+105*t*cos(a),200+160*t*sin(a),3+R()*5,7+R()*8,a,0,2*PI);g.fill()}
 });
 leaf.alphaTest=.5;leaf.side=T.DoubleSide;
 const planter=(x,z,s=1)=>{
  lathe(x,z,[[y+.02,.36*s],[y+.08,.36*s,0x3b3f42],[y+.62*s,.33*s,0xdcd8cf],[y+.64*s,.25*s,0x3a2f24],[y+.65*s,.001,0x3a2f24]],12);
  for(let i=0;i<5;i++){const a=i*1.26,X=x+.08*cos(a),Z=z+.08*sin(a);panel(X,y+.64*s+.55*s,Z,.9*s,1.1*s,a,white,leaf);panel(X,y+.64*s+.55*s,Z,.9*s,1.1*s,a+H,0xd5e2b8,leaf)}
  solid(x,z,.8*s,.8*s);shade(x,z,1.5*s,1.5*s,y+.004)
 };
 for(const [x,z,s] of [[12,-12.6,1],[16.5,-13.2,.8],[24,-13.1,1],[28.5,-12.2,.8],[10.5,-6.2,.9],[27.6,-5.8,1]])planter(x,z,s);
 const bench=(x,z,a,len)=>{
  const cx2=cos(a),sx2=sin(a);
  slab(x,y+.44,z,abs(cx2)*len+abs(sx2)*.6,.12,abs(sx2)*len+abs(cx2)*.6,.08,0x9b7a52);
  slab(x,y+.3,z,abs(cx2)*len+abs(sx2)*.5,.16,abs(sx2)*len+abs(cx2)*.5,.06,0x3a3d41);
  solid(x,z,abs(cx2)*len+abs(sx2)*.6,abs(sx2)*len+abs(cx2)*.6);shade(x,z,abs(cx2)*len+abs(sx2)*.6+1,abs(sx2)*len+abs(cx2)*.6+1,y+.004)
 };
 bench(14.5,-9.6,0,3.2);bench(20.5,-9.6,0,3.2);bench(17.5,-7.2,0,4.2);bench(24.8,-8.9,H,3.2);
 for(const [x,z] of [[17.5,-11.2],[22.6,-6.6]]){
  lathe(x,z,[[y+.02,.3],[y+.06,.3,0x3a3d41],[y+.68,.05,0x3a3d41],[y+.72,.5,0xcfc2a8],[y+.75,.5,0xe8dcc4],[y+.76,.001,0xe8dcc4]],12);
  solid(x,z,1,1);shade(x,z,1.6,1.6,y+.004)
 }
 panel(cx,y+2.9,room.v0+.3,2.8,.5,0,white,painted('lounge',[['ラウンジ  LOUNGE',44,'#f3e9d2',72],['どなたでもご利用いただけます',26,'#d9d0b8',150]],'#2e3f35'));
 // --- Reception, security gates and the office lift halls beyond.
 const gz=gate.v;
 slab(11.3,y+.56,gz-.4,4.2,1.12,1.0,.14,0x3b2f27);slab(11.3,y+1.13,gz-.4,4.3,.06,1.1,.1,0xe8dfcf);
 solid(11.3,gz-.4,4.3,1.1);shade(11.3,gz-.4,5.2,2,y+.004);
 panel(11.3,y+2.75,gz+.3,3.2,.5,PI,white,painted('reception',[['受付  RECEPTION',44,'#f3e9d2',72],['ご来館の方はこちらへ',26,'#d9d0b8',150]],'#1f2428'));
 box(11.3,y+2.75,gz+.36,3.3,.56,.08,ink);
 for(let i=0;i<5;i++){
  const x=gate.u0+i*(gate.u1-gate.u0)/4;
  box(x,y+.5,gz,.25,1.0,1.4,0xd9dadb);box(x,y+1.01,gz,.27,.03,1.42,0x2f8c6e,lit);
  if(i<4){box(x+.9,y+.62,gz,1.1,.08,.04,0x4a5257);box(x+.9,y+.62,gz,1.1,.7,.025,0xa9c9cc,glass)}
 }
 solid((gate.u0+gate.u1)/2,gz,gate.u1-gate.u0+.3,1.4);
 for(const [a,b] of [[room.u0,gate.u0-.15],[gate.u1+.15,room.u1]]){
  const x=(a+b)/2,w=b-a;
  box(x,y+.22,gz,w,.44,.14,0x46525a);panel(x,y+1.65,gz,w,2.4,PI,0xcfe2e4,glass,w/1.6,1);box(x,y+2.9,gz,w,.1,.14,0x46525a);
  solid(x,gz,w,.14)
 }
 panel(cx,y+3.3,gz-.1,4,.5,PI,white,painted('gates',[['オフィス入館ゲート',40,'#f3efe6',66],['入館証をかざしてください',26,'#d2cab2',150]],'#2c3136'));
 // Lift halls behind the line: scenery, lit from a cove.
 const hz0=gz+.1,hz1=4;
 plane(cx,y,(hz0+hz1)/2,W,hz1-hz0,floor,white,W/4.2,(hz1-hz0)/4.2);
 ceiling(cx,top,(hz0+hz1)/2,W,hz1-hz0,tile,white,W/5.95,(hz1-hz0)/3.98);
 wall(room.u0-hw,room.u0,hz0,hz1,y,top-y,stone);wall(room.u1,room.u1+hw,hz0,hz1,y,top-y,stone);
 wall(room.u0,room.u1,hz1,hz1+hw,y,top-y,stone);
 for(const [x0,x1,label] of [[9,19,'7F – 14F'],[20.5,30.5,'15F – 30F']]){
  const x=(x0+x1)/2,wd=x1-x0;
  box(x,y+1.6,hz1-.3,wd,3.2,.4,0xe4e1da,stone,2,3.2);
  for(let j=0;j<4;j++){const u=x0+.9+j*(wd-1.8)/3;box(u,y+1.25,hz1-.52,1.7,2.5,.06,0x3b4247);panel(u,y+1.25,hz1-.56,1.57,2.38,PI,white,doors);box(u,y+2.68,hz1-.55,1.74,.12,.1,0x7d868a)}
  panel(x,y+3.0,hz1-.52,2.6,.42,PI,white,painted('bank-'+x0,[[label,40,'#f7f3e8',52],['オフィスエレベーター',26,'#cfc5a8',118]],'#1f2428'))
 }
 for(const x of [10,17,24,30])spot(x,top,1.2,.3,.3);
 finish()
}

// West hall of B1: the top of the pair of escalators from B2. The flights
// are the same builder as the B2 scene uses, so both halves match at the seam.
function westHall(k,{floor,stone,tile,low,y}){
 const {box,panel,beam,quad,solid,lathe,lit,plane,ceiling,shade,spot,wall,surface}=k;
 const {u0,u1,v0,v1}=west,f=flightB,hw=.2,mid=(f.laneUp+f.laneDown)/2;
 const base=f.base,high=base+rise,shaft=base-.01;
 // Floor around the well, ceiling, walls.
 for(const [x1,x2,z1,z2] of [[f.start,u1,v0,v1],[u0,f.start,v0,mid-1.95],[u0,f.start,mid+1.95,v1]])
  plane((x1+x2)/2,y,(z1+z2)/2,x2-x1,z2-z1,floor,white,(x2-x1)/4.2,(z2-z1)/4.2);
 ceiling((u0+u1)/2,low,(v0+v1)/2,u1-u0,v1-v0,tile,white,(u1-u0)/5.95,(v1-v0)/3.98);
 for(const x of [-33,-29,-25,-21])spot(x,low,v0+1);
 for(const x of [-33,-29,-25,-21])spot(x,low,v1-1);
 wall(u0-hw,u0,v0,v1,y,low-y,stone);
 wall(u0,u1,v0-hw,v0,y,low-y,stone);
 wall(u0,u1,v1,v1+hw,y,low-y,stone);
 // Shaft down to the B2 landing: pale walls, the B2 plate and a rim.
 const w0=u0,w1=f.start,n=mid-1.95,m=mid+1.95;
 plane((w0+w1)/2,shaft,(n+m)/2,w1-w0,m-n,floor,0xe5dbd2,2.4,1);
 for(const [z,a] of [[n+.012,0],[m-.012,Math.PI]])panel((w0+w1)/2,(shaft+y)/2,z,w1-w0,y-shaft,a,white,stone,2.4,1.3);
 panel(w0+.012,(shaft+y)/2,(n+m)/2,m-n,y-shaft,H,white,stone,1,1.3);
 panel(w1-.012,(shaft+high-.6)/2,(n+m)/2,m-n,high-.6-shaft,-H,white,stone,1,1.1);
 const rim=(x1,x2,z1,z2)=>box((x1+x2)/2,y-.2,(z1+z2)/2,x2-x1,.42,z2-z1,white,stone,2,.42);
 rim(w0-.12,w0,n-.12,m+.12);rim(w1,w1+.12,n-.12,m+.12);rim(w0,w1,n-.12,n);rim(w0,w1,m,m+.12);
 for(const x of [-33,-28])box(x,shaft+3.2,(n+m)/2,.9,.05,.26,0xfff6dc,lit);
 // The flights, lit from the lane side of the northern rail.
 const config={start:f.start,end:f.end,lip:f.lip,top:f.top,base,high,glass:clearGlass(surface),step:treads(surface),C:mid,alloy:0xa2abb9,edge:0x414855};
 const tools={box,panel,beam,quad,shade};
 escalatorFlight(tools,config,f.laneUp,true,0,1);
 escalatorFlight(tools,config,f.laneDown,true,0,-1);
 quad([f.end,y+.006,f.laneUp+.6],[f.start,y+.006,f.laneUp+.6],[f.start,y+.006,f.laneDown-.6],[f.end,y+.006,f.laneDown-.6],0xd7cfc2,lit);
 for(const s of [-1,1])box(f.start+.1,y+.52,mid+s*(.73+.72),1.3,1.02,.06,0xbfc7cc);
 // Signs: hanging at the hall mouth for walkers coming from the lifts,
 // and a plate at the top combs for riders arriving from B2.
 box(u1-.6,low-.55,(v0+v1)/2,.12,.52,3.4,ink);
 panel(u1-.53,low-.55,(v0+v1)/2,3.3,.46,H,white,painted('b1-to-b2',[['←  B2  丸の内 FOOD HALL ・ 二重橋前駅',40,'#f7f3e8',70],['エスカレーター  Escalators to B2',30,'#dfd6bf',140]],'#2c3136'));
 panel(u1-.67,low-.55,(v0+v1)/2,3.3,.46,-H,white,painted('b1-court',[['センチュリーコート  →',40,'#f7f3e8',70],['お手洗いはエレベーターホール南',30,'#dfd6bf',140]],'#2c3136'));
 box(f.start+2.2,y+2.3,v0+.25,2.3,.52,.1,ink);
 panel(f.start+2.2,y+2.3,v0+.31,2.2,.46,0,white,painted('b1-arrive',[['B1  レストラン',44,'#f7f3e8',66],['1F  北口  ↑　エレベーター →',28,'#dfd6bf',140]],'#2c3136'));
 shade(f.start+1.2,(v0+v1)/2,3,4,y+.004)
}

// Vertex animation for every driven tread material in a scene (material
// userData.escalator, distinct from the Keiyo belts), using the comb positions
// stored on the material. Steps slide along the flight and wrap at both combs.
export function escalatorMotion(scene,speed){
 const lanes=[];
 scene.traverse(o=>{
  const belt=o.material?.userData?.escalator;
  if(!belt||!o.geometry?.attributes?.position)return;
  const attr=o.geometry.attributes.position;
  lanes.push({...belt,attr,base:attr.array.slice()})
 });
 return function(t){
  for(const {x0,y0,x1,y1,pitch,travel,attr,base} of lanes){
   const dir=Math.sign(x1-x0),run=abs(x1-x0),lift=(y1-y0)/run;
   const cycle=travel*speed*t/pitch,shift=(cycle-Math.floor(cycle))*pitch,v=attr.array;
   for(let j=0;j<base.length;j+=3){
    const along=(base[j]-x0)*dir+shift;
    const u=Math.min(run,Math.max(0,along));
    v[j]=x0+dir*u;
    v[j+1]=Math.min(y1+.007,Math.max(y0,base[j+1]+shift*lift));
   }
   attr.needsUpdate=true
  }
 }
}
