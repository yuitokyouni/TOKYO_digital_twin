// Public side of the Hibiya transfer. The six approaches end underground.
// A short rail or shut doors mark the limit of the model, not a street link.
// Sources and placement uncertainty: scripts/audit/hibiya-station.md.
import {hibFloor} from '../sim/hibiya.js';
const {PI,sin,cos}=Math,Q=PI/2,white=0xffffff,steel=0xb3babc,dark=0x26353d;
export function drawHibiyaExits(k){
 const {box,panel,beam,block,light,sign,floor,strip,side,end,warning,guide,across,cached,enamel,glass,landing,lower,top}=k;
 // Recessed metal door sets and the fare machine bank share a front plane.
 // Local u goes right as seen by a visitor. v is positive into the public hall.
 function bay(x,z,a,y){
  const point=(u,b,v)=>[x+cos(a)*u+sin(a)*v,y+b,z-sin(a)*u+cos(a)*v];
  const along=Math.abs(sin(a))>.5;
  const part=(u,b,v,w,h,d,color,m=light)=>box(...point(u,b,v),along?d:w,h,along?w:d,color,m);
  const face=(u,b,v,w,h,m)=>panel(...point(u,b,v),w,h,a,white,m);
  return {point,part,face}
 }
 const limit=cached('endOfModel',482,94,(g,r,t)=>{
  r(0,0,482,94,'#27353b');r(0,89,482,5,'#ebc156');
  t('この先は再現範囲外',241,31,36,455,'white','center');
  t('End of model',241,69,22,455,'#cedbdd','center')
 });
 function fascia(id,en){
  return cached('exit-'+id,640,116,(g,r,t)=>{
   r(0,0,640,116,'#f4ce49');r(0,0,8,116,'#ffe994');
   t(id,19,60,86,159,'#181d25');
   t('出口',194,36,43,124);t('Exit',197,83,28,124);r(315,17,2,82,'#846f2a');
   t(en,335,61,38,287)
  })
 }
 function portal(x,z,a,y,w,id,label,style='rail'){
  const {point,part,face}=bay(x,z,a,y);
  part(0,2.664,-.08,w,.65,.18,dark);
  face(0,2.664,.025,w-.085,.57,fascia(id,label));
  const lift=style==='lift',door=style!=='rail';
  if(door){
   part(0,1.17,-.08,w,2.34,.18,0x404646);
   for(const s of [-1,1]){
    const span=w*.39;
    face(s*(span/2+.012),1.158,.025,span,2.296,lift?enamel:glass);
    part(s*w*.411,1.16,.036,.065,2.32,.083,steel);
    if(!lift)part(s*.105,1.06,.075,.034,.81,.057,steel)
   }
   if(lift){
    part(w*.457,1.16,.039,.12,.52,.069,steel);
    part(w*.457,1.18,.08,.076,.076,.021,0xe8d557);
    part(0,2.25,.044,.47,.12,.035,dark)
   }
  }else{
   for(const s of [-1,1])part(s*(w/2-.063),1.17,-.078,.12,2.34,.16,steel);
   for(let j=-2;j<=2;j++)part(j*(w-.21)/4,.503,.018,.046,1.006,.047,steel);
   for(const b of [.13,.98])beam(point(-w/2,b,.018),point(w/2,b,.018),.057,steel)
  }
  face(0,door?1.49:.755,.12,Math.min(w-.17,1.52),.30,limit)
 }
 // B2 turns south. The return half of the stair above the intermediate
 // landing is outside the public mesh. Keep it off the B1 floor mask.
 floor(3.25,6.4,364.4,367.6);
 end(3.25,6.4,364.4,1);end(3.25,4.6,367.6,-1);side(6.4,364.4,367.6,-1);
 strip(3.38,6.3,365.2);across(2.48,5.5,366);warning(2.48,366,.63,.63);
 guide(5.5,366,367.23);warning(5.5,366,.55,.55);
 sign(5.44,366.68,PI,0,1.72,[['↑','exit','B2','Exit']],[['←','I']]);
 const b2top=hibFloor(5.5,375);
 for(const [a,b,y] of [[370.47,371.47,hibFloor(5.5,371)],[374.49,375.8,b2top]]){
  floor(4.6,6.4,a,b,y);side(4.6,a,b,1,y);side(6.4,a,b,-1,y);
  strip(4.7,6.3,(a+b)/2,y)
 }
 end(4.6,6.4,375.8,-1,b2top);portal(5.5,375.55,PI,b2top,1.8,'B2','地上方面');
 // B1 is a separate stair across the public aisle, south of the park gate.
 const b1top=hibFloor(15,418.8);
 for(const [l,r,y] of [[3.25,4.5,0],[9.16,10.66,hibFloor(10,418.8)],[13.89,15.3,b1top]]){
  floor(l,r,417.385,420.215,y);
  end(l,r,417.385,1,y);end(l,r,420.215,-1,y);strip(l+.06,r-.06,418.8,y)
 }
 side(15.3,417.385,420.215,-1,b1top);
 portal(15.1,418.8,-Q,b1top,2.83,'B1','地上方面');
 sign(3.35,418.8,-Q,0,2.52,[['↑','exit','B1','Exit']],[['←','H'],['→','I']]);
 across(2.48,4.1,418.8);warning(2.48,418.8,.63,.63);
 // H08 upper landing. Turning left from the stairs leads back to I08.
 // A8 is straight ahead, A7 branches east before the landing.
 floor(9.5,12.5,440,448,landing);
 side(9.5,440,448,1,landing);side(12.5,440,448,-1,landing);end(9.5,12.5,440,1,landing);
 for(const z of [441,444,447])strip(9.6,12.4,z,landing);
 guide(11.83,441.38,450,landing);warning(11.83,441.33,.58,.58,landing);
 portal(11,440.2,0,landing,3,'A8','地上方面');
 sign(11,446.14,PI,landing,2.62,[['→','I'],['↑','H']],[['↑','exit','A8','Exit']]);
 floor(13.25,19.45,455,458,landing);side(19.45,455,458,-1,landing);
 for(const z of [455,458])end(13.25,19.45,z,z===455?1:-1,landing);
 for(const z of [455.5,457.5])strip(13.42,19.28,z,landing);
 across(11.83,18.29,456.5,landing);warning(11.83,456.5,.61,.61,landing);
 portal(19.28,456.5,-Q,landing,3,'A7','ホテル方面','glass');
 sign(14.6,456.5,-Q,landing,2.46,[['↑','exit','A7','Exit']],[['→','I'],['←','H']]);
 // Street elevator lobby on the B2 side. The car does not travel.
 floor(13.25,24,474,478,lower);floor(20,24,469.8,474,lower);
 side(20,469.8,474,1,lower);side(24,469.8,478,-1,lower);
 end(13.25,20,474,1,lower);end(13.25,24,478,-1,lower);end(20,24,469.8,1,lower);
 for(const z of [470.7,473])strip(20.1,23.9,z,lower);
 for(const z of [474.83,477.17])strip(13.45,23.7,z,lower);
 across(11.83,22,476,lower);guide(22,471,476,lower);
 for(const x of [11.83,22])warning(x,476,.64,.64,lower);
 warning(22,471.27,1.64,.31,lower);
 sign(15.54,476,-Q,lower,2.65,[['↖','exit','A6 地上行EV','Street elevator']],[['↑','H'],['→','I']]);
 portal(22,470,0,lower,2.62,'A6','地上行EV','lift');
 block(22,470,2.62,.27);
 const turn=bay(22,477.965,PI,lower);
 turn.face(0,1.59,.024,3.42,.48,cached('fromA6',770,108,(g,r,t)=>{
  r(0,0,770,108,'#29353b');t('→',52,54,77,81,'white','center');
  t('日比谷線改札・三田線方面',116,34,47,615,'white');t('Hibiya Line gate / Toei Mita Line',116,82,29,609,'#dae4e6')
 }));
 for(const [z,wall] of [[474.14,474],[477.86,478]]){
  beam([13.6,lower+.83,z],[19.6,lower+.83,z],.048,steel);
  for(let x=13.6;x<19.7;x+=1.5)beam([x,lower+.83,z],[x,lower+.83,wall],.038,steel)
 }
 // A10 is on the west side of the C09 transfer hall after the underpass.
 floor(-15.4,-6.5,494,498,top);
 end(-15.4,-6.5,494,1,top);end(-15.4,-6.5,498,-1,top);side(-15.4,494,498,1,top);
 for(const z of [494.8,497.2])strip(-15.2,-6.7,z,top);
 across(-14.46,-4.76,496,top);warning(-14.46,496,.62,.62,top);
 sign(-8.7,496,Q,top,2.52,[['↑','exit','A10','Exit']],[['←','I'],['→','C']]);
 portal(-15.2,496,Q,top,4,'A10','日比谷公園');
 // Ticket machines to the left of the Toei park gate when facing west.
 const machines=bay(-5.09,385.87,PI,0);
 const board=cached('mitaTickets',660,118,(g,r,t)=>{
  r(0,0,660,118,'#f1f3f0');r(0,109,660,9,'#2875b0');
  t('きっぷうりば',18,55,52,317);t('Tickets',396,53,39,229)
 });
 machines.part(0,1.3,0,3.18,2.6,.23,0x525961);machines.face(0,2.27,.13,3.03,.54,board);
 block(-5.09,385.61,3.18,.78);
 for(let j=-1;j<=1;j++){
  machines.part(j,1.14,.17,.94,1.62,.37,steel,enamel);
  machines.part(j,1.4,.36,.75,.62,.038,dark);
  machines.part(j,1.4,.39,.62,.46,.04,0x7bb0c6);
  machines.part(j,1.4,.413,.49,.039,.012,white);
  machines.part(j,1.003,.43,.94,.095,.36,0x565d64);
  machines.part(j,.79,.36,.46,.17,.046,0x232c32);
  machines.part(j,.762,.39,.29,.023,.036,0x88d3be)
 }
}
