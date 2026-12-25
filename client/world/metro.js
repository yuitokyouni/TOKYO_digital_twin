import {canvasTexture} from '../render/texture.js';
// Street stair pavilion. The transit graphics, neighborhood diagram and stair shading
// share a single hand-drawn atlas per exit. Local +Z faces the pavement.
import * as T from '../lib/three.js';
const {PI,sin,cos,abs}=Math, atlasCache=new Map();
function atlas(exit){
 if(atlasCache.has(exit))return atlasCache.get(exit);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
 const c=canvas.getContext('2d'),ink='#0f2435',aqua='#0099c6',white='#f7fcfd';
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const label=(s,x,y,size,color=ink,weight=700,align='center')=>{
   c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
   c.font=weight+' '+size+'px Arial, "Hiragino Sans","Yu Gothic",sans-serif';c.fillText(s,x,y);
 };
 function metroM(x,y,size) {
  c.save();c.translate(x,y);c.scale(size/160,size/160);rect(0,0,160,160,aqua);
  c.beginPath();
  c.moveTo(8,117);
  c.bezierCurveTo(20,97,20,40,45,40);
  c.bezierCurveTo(67,40,99,112,80,112);
  c.bezierCurveTo(61,112,93,40,115,40);
  c.bezierCurveTo(140,40,140,97,152,117);
  c.strokeStyle=white;c.lineWidth=12;c.stroke();c.restore()
 }
 function ginkgo(x,y,size){
   c.save();c.translate(x,y);c.scale(size/160,size/160);
   c.fillStyle='#018338';c.beginPath();c.moveTo(80,4);
   c.bezierCurveTo(73,29,42,55,10,69);
   c.bezierCurveTo(17,85,29,103,67,108);c.lineTo(73,151);c.lineTo(87,151);c.lineTo(93,108);
   c.bezierCurveTo(131,103,143,85,150,69);
   c.bezierCurveTo(118,55,87,29,80,4);c.fill();c.restore();
 }
 const lines=[['M','18','#e93936'],['T','09','#00a9de'],['C','11','#009c67'],['Z','08','#947bc5'],['I','09','#0b77be']];
 if(exit[0]==='C')lines.unshift(...lines.splice(2,2));
 if(exit[0]==='B')lines.unshift(...lines.splice(1,1));
 function roundel(line,x,y,r) {
  const [letter,id,color]=line;
  c.beginPath();c.arc(x,y,r*.89,0,2*PI);c.fillStyle=white;c.fill();c.lineWidth=.22*r;c.strokeStyle=color;c.stroke();
  label(letter,x,y-r*.26,r*.85,ink,900);label(id,x,y+r*.43,r*.58);
 }
 rect(0,0,1024,1024,white);
 metroM(13,15,146);ginkgo(158,22,124);
 label('大手町駅',408,65,63);label('Otemachi Sta.',408,133,33,ink,600);
 lines.forEach((l,i)=>roundel(l,577+i*61,92,30));
 rect(857,11,155,154,'#ffcc05');label(exit,935,94,exit.length>2?71:88,'#11181e',800);
 // Blue, double-sided station blades and the pole-mounted lantern.
 rect(0,191,720,179,aqua);metroM(4,195,168);
 label('大手町駅',353,250,79,white);label('Otemachi Sta.',351,325,38,white);
 rect(547,205,159,150,'#ffcd11');label(exit,626,284,exit.length>2?72:88,ink,900);
 metroM(761,190,256);label('Tokyo Metro',889,415,30,white);
 rect(0,380,713,53,'#1c2834');label('地下鉄 のりば    Subway',355,408,41,white);
 // Below-grade illusion on an uninterrupted street slab. Successively narrower nosings.
 rect(0,450,390,574,'#09121a');
 for(let i=0;i<22;i++) {
   const u=i/22,j=1023-535*(1-(1-u)**1.68),depth=535*((1-u)**1.68-(1-(i+1)/22)**1.68);
   const g=c.createLinearGradient(0,j-depth,0,j);
   g.addColorStop(0,'#181c20');g.addColorStop(.43,'#586068');g.addColorStop(.88,'#7c807f');g.addColorStop(1,'#d9d7c9');rect(0,j-depth,390,depth,g);
   rect(0,j-depth,390,depth,'rgba(6,17,30,'+(.13+u*.82)+')')
 }
 let grad=c.createLinearGradient(0,0,390,0);
 grad.addColorStop(0,'rgba(0,10,16,.68)');grad.addColorStop(.23,'rgba(0,10,16,.03)');grad.addColorStop(.77,'rgba(0,10,16,.03)');grad.addColorStop(1,'rgba(0,10,16,.68)');rect(0,450,390,574,grad);
 // Stylized area map for the glass-covered wayfinding panel.
 rect(400,451,462,561,'#d7dfdf');rect(403,453,456,55,ink);label('大手町駅　周辺案内図',631,481,31,white);
 rect(402,510,458,337,'#e5e3d6');rect(402,510,88,337,'#75b9d8');rect(402,510,55,337,'#81b688');
 c.save();c.beginPath();c.rect(494,510,359,335);c.clip();c.translate(672,668);c.rotate(.22);
 for(let i=-3;i<3;i++){
   rect(i*71,-236,10,470,'#ffffff');rect(-245,i*78,490,12,'#ffffff');
   for(let j=-3;j<3;j++){
     rect(i*71+12,j*78+16,53,26,'#a7b4ba');rect(i*71+14,j*78+47,32,22,'#bac3bd');
   }
 }
 rect(-4,-210,7,485,'#00aee2');rect(-251,1,510,6,'#da4053');rect(-137,-240,8,475,'#00a764');c.restore();
 c.beginPath();c.arc(672,671,13,0,PI*2);c.fillStyle='#dd1919';c.fill();label('現在地',680,638,23);
 rect(402,845,458,165,white);lines.forEach((l,i)=>roundel(l,476+i*76,890,29));
 label('東京メトロ・都営地下鉄',631,953,27);label('Otemachi Station',631,986,19);
 rect(876,450,148,148,'#eeb52e');
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
   let x=889+i*24,y=462+j*24;
   c.beginPath();c.arc(x,y,7,0,2*PI);c.fillStyle='#c68921';c.fill();
   c.beginPath();c.arc(x-2,y-2,6,0,2*PI);c.fillStyle='#ffdc64';c.fill();
 }
 let t=canvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 atlasCache.set(exit,t);return t
}
const masonry=new T.MeshLambertMaterial({flatShading:true});
const glass=new T.MeshBasicMaterial({transparent:true,opacity:.32,color:0x71959d,depthWrite:false,side:T.DoubleSide});
export function metro(scene,block,x,z,rot=0,exit='A5') {
 const group=new T.Group();group.name='大手町駅 '+exit;group.position.set(x,.15,z);group.rotation.y=rot;scene.add(group);
 const steel=0xa7b5bc,black=0x1c292e,trim=0x4a565d,stone=exit[0]==='C'?0x626765:0x384047;
 const casing=exit[0]==='A'?0x51626c:0x2f373a;
 const boxes=[],panels=[],uv=[],windows=[];
 function box(a,b,d,w,h,l,color,rx=0){
   boxes.push({a,b,d,w,h,l,color,rx})
 }
 function panel(a,b,d,w,h,ry,src,floor=false,pane=false){
   const [left,top,W,H]=src,ca=cos(ry),sa=sin(ry);
   for(let i of [0,1,2,0,2,3]) {
     const f=i===1||i===2?1:0,r=i>=2?1:0,p=(f-.5)*w,q=(r-.5)*h;
     (pane?windows:panels).push(a+p*ca,b+(floor?0:q),d-p*sa-(floor?q:0));
     if(!pane)uv.push((left+W*f)/1024,1-(top+H*(1-r))/1024)
   }
 }
 const main=[1,1,1022,173],blue=[1,194,717,172],logo=[763,192,252,251],area=[401,452,460,561];
 const sub=[5,381,702,51],stair=[2,453,385,568],tactile=[878,453,143,142];
 // The split lintel, fascia and alternating roof reveal.
 box(0,3.18,-.31,4.04,.19,7.29,casing);
 box(0,3.298,-.31,4.065,.048,7.3,steel);
 box(0,3.09,-.31,3.8,.065,7.02,0xb9b5a7);
 box(0,2.876,3.189,3.967,.735,.27,black);
 panel(0,2.876,3.331,3.863,.637,0,main);
 box(0,2.768,-2.333,2.76,.25,.154,black);
 panel(0,2.768,-2.25,2.664,.198,0,sub);
 box(0,1.30,-3.703,3.596,2.6,.173,0x101c24);
 box(0,2.81,-3.71,3.69,.52,.146,trim);
 box(0,.61,-3.839,3.68,1.22,.16,stone);
 for(let j=0;j<5;j++)box(0,3.045,j*1.25-2.92,3.52,.04,.036,trim);
 for(let s of [-1,1]){
   let side=s*PI/2;
   for(let j=0;j<6;j++)box(1.697*s,.532,-3.101+j*1.116,.297,1.063,1.108,stone);
   box(1.702*s,1.087,-.329,.36,.072,6.79,0x899194);
   box(1.849*s,.072,-.329,.041,.144,6.79,black);
   box(1.762*s,2.89,-.31,.166,.405,7.13,casing);
   box(1.76*s,2.548,-.31,.064,.2,6.932,steel);
   for(let j=0;j<5;j++){
     let d=2.97-1.665*j;
     box(1.749*s,1.904,d,.164,1.73,.119,trim);
     box(1.839*s,1.905,d,.027,1.73,.112,steel)
   }
   panel(1.761*s,1.8,-.357,6.61,1.344,side,area,false,true);
   box(1.766*s,1.515,-.331,.067,.035,6.65,steel);
   box(1.861*s,2.782,.159,.14,.708,2.719,black);
   panel(1.936*s,2.782,.159,2.621,.621,side,blue);
   box(1.832*s,1.576,-2.774,.18,1.644,1.391,black);
   panel(1.943*s,1.576,-2.774,1.304,1.552,side,area);
   box(1.886*s,1.576,-2.774,.091,1.574,1.326,steel);
   box(1.51*s,1.527,3.06,.139,3.047,.235,trim);
   box(1.51*s,1.527,3.19,.125,3.047,.053,steel);
   box(1.173*s,3.014,-.3,.105,.048,5.58,0xfff8d6);
   // Handrail, level landing and descending section.
   box(1.315*s,.817,2.62,.052,.055,1.096,steel);
   box(1.315*s,.42,1.268,.056,.055,1.799,steel,-.454);
   box(1.315*s,.419,3.114,.052,.84,.055,steel);
   box(1.315*s,.425,2.159,.052,.849,.055,steel);
 }
 // Cyan four-sided pylon sign lifts the Metro emblem above traffic.
 box(1.734,3.685,2.536,.141,1.07,.17,trim);
 box(1.523,4.132,2.536,.952,.972,.952,black);
 box(1.523,4.637,2.536,.985,.053,.985,steel);
 for(let i=0;i<4;i++) {
   const ang=i*PI/2;panel(1.523+sin(ang)*.481,4.132,2.536+cos(ang)*.481,.884,.888,ang,logo)
 }
 panel(0,.021,-.729,3.137,5.944,0,stair,true);
 box(0,.011,2.64,3.069,.022,.792,0x777b7a);
 for(let k=0;k<9;k++)panel((k-4)*.331,.029,2.609,.33,.33,0,tactile,true);
 box(0,.012,3.471,3.058,.023,.95,0xaaa9a3);
 for(let k=-2;k<=2;k++)box(k*.073,.034,3.485,.043,.013,.893,0xe8ae29);
 // One instanced opaque batch, one backlit atlas, one glass batch.
 const solid=new T.InstancedMesh(new T.BoxGeometry(),masonry,boxes.length),obj=new T.Object3D(),color=new T.Color();
 for(let i=0;i<boxes.length;i++){
   const q=boxes[i];
   obj.position.set(q.a,q.b,q.d);obj.scale.set(q.w,q.h,q.l);obj.rotation.x=q.rx;obj.updateMatrix();
   solid.setMatrixAt(i,obj.matrix);solid.setColorAt(i,color.set(q.color))
 }
 solid.castShadow=solid.receiveShadow=true;group.add(solid);
 for(const pane of [false,true]) {
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pane?windows:panels,3));
   if(!pane)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   group.add(new T.Mesh(geo,pane?glass:new T.MeshBasicMaterial({map:atlas(exit)})))
 }
 block(x,z,abs(cos(rot))*3.82+abs(sin(rot))*7.56,abs(cos(rot))*7.56+abs(sin(rot))*3.82);
 return group;
}
