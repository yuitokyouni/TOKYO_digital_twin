// Hibiya-dori, alongside the temporary Tokio Marine enclosure. Horizontal
// registration from PLATEAU 2023, installation 2236391 Run 4. The association
// with D3 is inferred from location, not an exit attribute in the survey.
// Exterior only: the surface model has no D3 concourse transfer.
import * as T from '../lib/three.js';
import {facadeTools,surface} from './marunouchi.js';

function enamel(){
 return surface('ote-d3-enamel',512,256,(g,w,h,r)=>{
  r(0,0,w,h,'#e9eeeb');r(9,8,246,68,'#06494d');r(261,8,242,68,'#16283d');
  const text=(s,x,y,size,limit,c='#172331')=>{
   g.fillStyle=c;g.font='bold '+size+'px sans-serif';g.textAlign='center';g.fillText(s,x,y,limit)
  };
  g.beginPath();g.moveTo(42,16);g.bezierCurveTo(41,26,30,38,14,43);
  g.lineTo(37,55);g.lineTo(40,69);g.lineTo(46,69);g.lineTo(48,55);
  g.lineTo(70,43);g.quadraticCurveTo(52,35,42,16);g.fillStyle='white';g.fill();
  r(263,8,68,68,'#0191b0');g.strokeStyle='white';g.lineWidth=5;g.beginPath();
  g.moveTo(273,58);g.bezierCurveTo(260,4,313,50,297,55);
  g.bezierCurveTo(281,50,334,4,321,58);g.stroke();
  text('都営地下鉄',160,42,26,161,'white');text('Toei Subway',160,65,16,152,'white');
  text('東京メトロ',418,42,26,153,'white');text('Tokyo Metro',418,65,16,152,'white');
  text('大手町駅',256,176,101,446);text('Otemachi Sta.',256,234,46,444)
 })
}
function steps(){
 return surface('ote-d3-steps',192,384,(g,w,h,r)=>{
  r(0,0,w,h,'#121a1d');
  for(let i=0;i<23;i++){
   const y=h-1-(1-(1-i/23)**1.84)*347;
   const shade=1-i/23;
   r(0,y-23,w,23,'rgba(109,118,116,'+shade+')');
   r(0,y-4,w,4,'rgba(220,212,192,'+shade+')');
   r(0,y-8,w,4,'rgba(20,28,29,'+shade+')')
  }
  const shade=g.createLinearGradient(0,0,w,0);
  for(const [t,c] of [[0,.8],[.28,.14],[.66,.18],[1,.86]])shade.addColorStop(t,'rgba(12,22,28,'+c+')');
  r(0,0,w,h,shade)
 })
}
const screen=new T.MeshBasicMaterial({color:0x647478,side:T.DoubleSide,transparent:true,opacity:.37,depthWrite:false});
export function oteD3(scene,block){
 const {box,panel,quad,beam,solid,finish}=facadeTools(scene,block,'大手町駅 D3 地上口',-200.637,-166.10,-.0224);
 const L=3.475,W=1.1,iron=0x3b4846,trim=0x737e79,pale=0xd0cec5,white=0xffffff;
 const granite=surface('ote-d3-stone',192,128,(g,w,h,r,R)=>{
  r(0,0,w,h,'#c4c2bb');r(0,0,w,1,'#9a9d99');r(0,0,1,h,'#90948e');
  for(let i=0;i<6000;i++)r(R()*w,R()*h,1,1,i%2?'#08191829':'#fffbea5e')
 },true);
 // Rear fascia faces up Hibiya-dori. White hoarding turns into the
 // back of the stair and closes the narrow space behind its inner jamb.
 box(1.91,1.66,-L+.055,1.46,3.32,.109,0xe3e6e5);
 box(1.91,1.66,L-.055,1.67,3.32,.109,0xe3e6e5);
 box(1.29,1.77,0,.08,3.16,2*L,0xd9deda);
 box(0,.701,-L+.09,2.56,1.14,.18,white,granite,1.26,.82);
 box(0,1.228,-L+.07,2.59,.22,.249,iron);
 box(0,.82,-L-.009,2.24,.39,.065,0x394446);
 for(let i=-3;i<=3;i++)box(i*.284,.819,-L-.052,.127,.182,.038,trim);
 box(0,1.222,-L-.064,2.17,.074,.039,0x8c443c);
 box(0,1.482,-L+.235,2.18,2.63,.092,0xe0e3df);
 for(let i=-2;i<=2;i++)box(i*.414,1.981,-L+.178,.014,1.58,.028,0xacb4b4);
 // Dark flat canopy, exposed joists and three stone supports on the street.
 box(0,2.918,0,2.84,.207,2*L+.38,iron);
 box(0,3.037,0,2.885,.051,2*L+.405,trim);
 for(let j=-3;j<=3;j++){
  box(0,2.78,j*1.083,2.54,.079,.1,0x57605f);
  box(-1.425,2.926,j*1.083,.038,.203,.065,0x76817e)
 }
 for(const s of [-1,1]){
  const u=s*(W+.09);
  box(u,.624,0,.18,.996,2*L,white,granite,1.045,.785);
  box(u,.218,0,.236,.161,2*L+.02,0x858c87);
  box(u,1.141,0,.242,.106,2*L+.02,iron);
  box(u,1.204,0,.205,.026,2*L,trim);
  for(const z of [-L+.16,-.14,L-.16]){
   box(u,1.972,z,.192,1.739,.247,white,granite,.47,1.041);
   box(u,2.754,z,.246,.143,.336,iron)
  }
  beam([s*1.029,.951,L-.06],[s*1.029,.951,L-.51],.052,trim);
  beam([s*1.029,.951,L-.51],[s*1.029,.152,L-1.93],.052,trim)
 }
 for(const s of [-1,1])box(s*.513,3.169,-L+.05,.069,.32,.098,iron);
 box(0,3.587,-L+.05,1.812,.93,.183,iron);
 panel(0,3.587,-L-.048,1.759,.89,Math.PI,white,enamel());
 box(0,2.602,L+.052,2.262,.496,.15,iron);
 panel(0,2.602,L+.134,2.208,.45,0,white,surface('ote-d3-front',512,112,(g,w,h,r)=>{
  r(0,0,w,h,'#e6eceb');r(408,6,98,100,'#ffca29');g.fillStyle='#1f2d30';
  g.textAlign='center';g.font='bold 62px sans-serif';g.fillText('大手町駅',201,64,358);
  g.font='bold 31px sans-serif';g.fillText('Otemachi Sta.',201,101,354);
  g.font='bold 58px sans-serif';g.fillText('D3',456,79,84)
 }));
 // The temporary protective screen stands above the concrete landing.
 for(let i=0;i<6;i++)box(-1.321,3.668,-L+i*2*L/5,.035,1.279,.041,0x8a9391);
 panel(-1.321,3.66,0,2*L,1.229,-Math.PI/2,white,screen);
 box(-1.321,4.277,0,.046,.045,2*L,0x858f90);
 quad([-W,.153,L],[W,.153,L],[W,.153,-L],[-W,.153,-L],white,steps());
 for(let j=-5;j<=5;j++)box(j*.184,.151,L+.113,.116,.012,.213,0xe6b748);
 // The continuous building boundary is x=-198. Keep the strip between
 // pavilion and hoarding closed while leaving the tactile path clear.
 solid(.656,0,3.9,2*L);
 finish()
}
