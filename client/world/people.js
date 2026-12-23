// Original commuter models. Profiles in millimetres. Local +Y is up, -Z forward.
// A single indexed skinned mesh per person, shared between matching outfits.
import * as T from '../lib/three.js';
const {sin,cos,abs,PI,max,min}=Math, sides=[-1,1];
const wardrobe=[
 // jacket    trousers  shirt     hair      skin      tie/scarf
 [0x263951,0x223247,0xe7eff9,0x201c1b,0xe0aa87,0x953846],
 [0xdbc8ac,0x544239,0xfff9ef,0x39261f,0xe2ac8d,0x854631],
 [0x626e7a,0x364353,0xedf5ff,0x5a5554,0xe0b093,0x263d60],
 [0x223037,0x263337,0xe5beae,0x281d1b,0xe4b195,0xcbb392],
 [0x9abbd0,0x27394f,0xe8f4fc,0x231d1b,0xb5795a,0x2a4253],
 [0x94514e,0x333237,0xf5efe8,0x352927,0xd9a188,0xcfb792],
 [0xd2bd99,0x52453b,0xf9f3dc,0x524b42,0xc28b6b,0x663b2a],
 [0xf4eee4,0x5c7589,0xf8e7de,0x211a18,0xe8ae93,0x9d4942]
];
const tones=new Map(),specs=new Map(),actors=new WeakMap();
const cloth=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
function shape(index,close){
 const id=index*2+Number(close);
 if(specs.has(id))return specs.get(id);
 const [coat,pants,shirt,hair,skin,tie]=wardrobe[index];
 const lady=index%2===1, long=index===1||index===6;
 const polo=index===4||index===7,hw=lady?163:index===2?209:191, sw=hw-1, sep=lady?81:90;
 const pos=[],rgb=[],ids=[],weights=[],tris=[],bones=[];
 let joint;
 function bone(name,parent,x,y,z){
  joint=bones.length;
  bones.push({name,parent,pivot:new T.Vector3(x*.001,y*.001,z*.001)});
 }
 function vertex(x,y,z,c,v=1){
  if(!tones.has(c))tones.set(c,new T.Color(c));
  const t=tones.get(c);
  rgb.push(v*t.r,v*t.g,v*t.b);ids.push(joint,0,0,0);weights.push(1,0,0,0);
  pos.push(x*.001,y*.001,z*.001);return pos.length/3-1;
 }
 function face(c,points,shade=1){
  const seq=points.map(([x,y,z,v=1])=>vertex(x,y,z,c,v*shade));
  for(let i=2;i<seq.length;i++)tris.push(seq[0],seq[i-1],seq[i]);
 }
 const pow=(n,k)=>Math.sign(n)*abs(n)**k;
 // Curved closed sections. Common vertices keep normals continuous around each profile.
 function form(c,rows,n=close?14:7,k=1,deform=null){
  if(!close)n=n>7?7:5;
  let prev=null;
  for(let r=0;r<rows.length;r++){
   const [y,w,d,z=0,x=0,shade=1]=rows[r],loop=[];
   for(let i=0;i<n;i++){
    const a=i*2*PI/n,s=sin(a),t=cos(a);
    let p=[x+w*pow(s,k),y,z-d*pow(t,k),shade];
    if(deform)p=deform(p,s,t,r);
    loop.push(vertex(p[0],p[1],p[2],c,p[3]));
   }
   if(prev)for(let i=0;i<n;i++){
    const j=(i+1)%n;
    tris.push(prev[i],loop[i],loop[j],prev[i],loop[j],prev[j]);
   }
   if(!prev&&(close||n===7))for(let j=2;j<loop.length;j++)tris.push(loop[0],loop[j-1],loop[j]);
   prev=loop;
  }
  if(close||n===7)for(let j=2;j<prev.length;j++)tris.push(prev[0],prev[j],prev[j-1]);
 }
 function oval(c,x,y,z,w,h,d,v=1,n=8){
  form(c,[[-.98,.19],[-.62,.79],[0,1],[.62,.79],[.98,.19]].map(([t,r])=>[y+t*h,r*w,r*d,z,x,v]),n);
 }
 function arc(c,points,w,v=1,n=5){
  const axis=new T.Vector3(0,0,1);
  let prev;
  for(let i=0;i<points.length;i++){
   const p=new T.Vector3(...points[i].slice(0,3)),r=w*(points[i][3]??1);
   const a=new T.Vector3(...points[max(0,i-1)].slice(0,3));
   const b=new T.Vector3(...points[min(points.length-1,i+1)].slice(0,3)).sub(a).normalize();
   if(abs(b.dot(axis))>.95)axis.set(1,0,0);
   const u=axis.clone().cross(b).normalize(),q=b.clone().cross(u);
   axis.copy(q);const loop=[];
   for(let j=0;j<n;j++){
    const t=j*2*PI/n,l=p.clone().addScaledVector(u,cos(t)*r).addScaledVector(q,sin(t)*r);
    loop.push(vertex(l.x,l.y,l.z,c,v));
   }
   if(prev)for(let j=0;j<n;j++){
    const k=(j+1)%n;tris.push(prev[j],prev[k],loop[k],loop[k],loop[j],prev[j]);
   }
   prev=loop;
  }
 }
 bone('hips',null,0,937,0);
 form(pants,[[820,132,75,7,0,.62],[850,sep+59,91,5],[956,146,93,0]],close?14:7,.89);
 bone('spine','hips',0,1015,0);
 // Vented fitted jacket. More ease in the hem of the longer coats.
 const hem=long?811:lady?915:polo?942:882,waist=hw*(lady?.84:index===2?.89:.832),base=long?203:lady?179:186;
 const body=[[hem,base,137,1,0,.75],[hem+6,base+1,138,1,0,.96],
  [965,base-11,127,1],[1070,waist,112,-1,0,.92],[1145,waist+3,110,-4,0,.95],
  [1240,hw-11,119,-9],[1305,hw-3,126,-9,0,1.09],[1377,hw+6,111,1],
  [1404,hw+5,95,5,0,1.09],[1442,hw-61,79,5,0,1.15],[1478,62,60,3]];
 form(coat,close?body:body.filter((_,j)=>[0,3,6,8,10].includes(j)),close?28:10,.77,([x,y,z,v],a,t,j)=>{
  const ripple=sin(17*a+y*.016)*sin(y*.008)*1.7;
  return [x,y+(j<2?abs(a)*5:0),z-ripple*t,v*(.97+.035*ripple+.08*abs(t)-.13*abs(a)**6)];
 });
 form(skin,[[1443,59,58,2,0,.61],[1504,51,53,-6,0,.77],[1572,56,61,-8,0,.65]],close?12:7);
 form(shirt,[[1441,79,79,-1,0,.81],[1473,72,69,-3],[1494,64,62,-4]],close?16:8,.87);
 // Shirt front, sloping lapels and collar follow the front of the chest.
 for(const s of sides){
  if(polo)continue;
  face(shirt,[[0,1466,-83],[s*66,1466,-69],[s*86,1377,-112],[0,1367,-138]]);
  face(shirt,[[0,1367,-138],[s*86,1377,-112],[s*62,1296,-139],[0,1152,-128]]);
  const lapel=[[s*79,1449,-79],[s*154,1375,-89],[s*114,1369,-114],[s*64,1413,-102]];
  face(coat,lapel,1.68);
  face(coat,[[s*64,1415,-112],[s*148,1353,-102],[s*117,1296,-124],[s*59,1282,-140]],1.4);
  face(coat,[[s*59,1282,-140],[s*117,1296,-124],[s*8,1111,-120]],1.29);
  face(shirt,[[s*66,1476,-54],[s*14,1441,-109],[s*52,1365,-139],[s*81,1431,-93]],1.29);
  if(close){
   arc(coat,[[s*148,1353,-102],[s*117,1296,-124],[s*8,1111,-120]],1.15,1.88);
   // Flap pockets, side darts, rear shoulder seams and pinched waist.
   face(coat,[[s*58,1036,-115],[s*101,1040,-99],[s*147,1045,-67],[s*145,1017,-72],[s*95,1009,-102],[s*58,1005,-115]],1.17);
   arc(coat,[[s*58,1005,-115],[s*95,1009,-102],[s*145,1017,-72]],1.6,.49);
   arc(coat,[[s*81,1446,74],[s*(hw-38),1410,72],[s*hw,1376,43]],1.4,.57);
   arc(coat,[[s*(hw-57),1324,92,.4],[s*106,1226,94],[s*90,1108,97],[s*97,1044,101,.2]],1.4,.56);
   face(coat,[[s*101,hem+2,121],[s*106,hem+2,121],[s*99,1018,103]],.29);
  }
 }
 if(polo){
  form(coat,[[1435,83,76,-4],[1468,76,74,-2],[1490,68,68,-3]],12,.92);
  if(close)for(const h of [1384,1410,1436])oval(shirt,0,h,-111+.46*(h-1384),5,5,3);
 }else if(!lady){
  face(tie,[[0,1462,-87],[-17,1439,-106],[-10,1400,-128],[10,1400,-128],[17,1439,-106]],1.12);
  for(const s of sides){
   face(tie,[[0,1400,-128],[s*10,1400,-128],[s*14,1367,-140],[0,1367,-141]],s===1?.89:1.14);
   face(tie,[[0,1367,-141],[s*14,1367,-140],[s*19,1303,-143],[0,1303,-144]],s===1?.89:1.14);
   face(tie,[[0,1303,-144],[s*19,1303,-143],[s*23,1204,-137],[0,1156,-131]],s===1?.89:1.14);
  }
  face(shirt,[[-69,1301,-134],[-92,1313,-127],[-123,1306,-115],[-133,1299,-111],[-70,1295,-134]],.96);
  if(close)arc(coat,[[-62,1291,-136],[-96,1295,-126],[-137,1299,-108]],3.8,1.46);
 }
 if(close&&!polo){
  // Folds run from each armhole diagonally towards the centre seam.
  for(const side of sides){
   for(let r=0;r<2;r++){
    const x=(120-r*21)*side,y=1159-r*32;
    face(coat,[[x,y,92],[x*.68,y+1,101],[x*.21,y-29,107],[x*.72,y-9,102]],.79);
    face(coat,[[x,y,92],[x*.68,y+1,101],[x*.21,y-29,107],[x*.68,y+5,101]],1.26);
   }
  }
  arc(coat,body.map(([y,,d,z])=>[0,y,z+d+.5]),1.2,.49);
  arc(coat,[[0,1118,-118],[2,1068,-116],[2,965,-128],[14,hem,-137]],1.4,.46);
  for(const [y,z] of [[1117,-118],[1031,-118]])oval(0x181e29,0,y,z,7,7,3);
  oval(0xc5a878,-107,1385,-111,4.6,4.6,3);
  if(index===1||index===3)arc(0xe5c487,[[-40,1460,-84],[-10,1365,-140],[0,1357,-143],[10,1365,-140],[40,1460,-84]],1.4);
 }
 // The skull, jaw and forehead are distinct, including an inset at the eyes.
 bone('head','spine',0,1541,-16);
 const jaw=lady?52:index===2?68:61;
 const skull=[[1519,21,37,-55,0,.78],[1526,33,54,-49,0,.89],[1546,jaw,79,-27],[1567,jaw+7,85,-23],[1593,75,92,-17],[1611,77,93,-15],[1627,76,91,-13,0,.88],[1642,77,95,-11],[1670,77,95,-10],[1714,65,77,-6],[1736,37,44,-4]];
 form(skin,close?skull:skull.filter((_,j)=>[0,2,5,8,10].includes(j)),close?24:9,.9,([x,y,z,v],s,t,j)=>{
  if(t>0){
   z-=7*t*(1-t);
   if(j===5||j===6)z+=3.3*Math.exp(-((abs(x)-32)**2)/235);
  }
  return [x,y,z,v];
 });
 if(close){
  form(skin,[[1576,7,6,-113,0,.69],[1581,15,10,-114,0,.84],[1588,11,14,-114],[1603,7,11,-109],[1628,6,6,-105],[1641,9,4,-104]],10);
  for(const s of sides){
   oval(skin,78*s,1598,-3,12,29,15,.85);
   oval(0xb8725d,87*s,1599,-6,4,19,9,.82);
   if(lady)oval(0xeac783,83*s,1571,-6,4,6,4);
   oval(0x75402f,8*s,1580,-122,3,1.4,2);
   const a=[s*17,1611,-108],b=[s*31,1616,-105],c=[s*46,1614,-94],d=[s*31,1607,-105];
   face(0xe5d1c2,[a,b,c,d],.84);
   oval(0x351f19,s*31,1612,-105,4.7,4.8,2.2);
   oval(0xffead6,s*32,1613,-107,1.2,1.3,1.1);
   arc(hair,[a,[s*28,1616,-106],[s*38,1617,-102],[s*48,1614,-97,.3]],1.6);
   arc(hair,[[s*13,1627,-105,.5],[s*23,1630,-102],[s*36,1633,-97],[s*46,1632,-91,.8],[s*55,1629,-85,.1]],lady?2.3:3);
   arc(lady?0xb1544f:0xa45f51,[[0,1553,-109],[s*8,1554,-110],[s*21,1553,-105,.16]],2.7);
   arc(0x784233,[[0,1552,-112],[s*12,1552,-110],[s*21,1553,-105,.2]],1.3);
   if(index===2||index===5){
    arc(0x493b32,[[s*6,1618,-120],[s*22,1620,-119],[s*52,1620,-109],[s*55,1616,-107],[s*51,1598,-109],[s*17,1597,-119],[s*9,1601,-121],[s*6,1618,-120]],1.6);
    arc(0x493b32,[[s*52,1617,-108],[s*79,1619,-50],[s*80,1616,-1]],1.4);
   }
  }
  if(index===2||index===5)arc(0x493b32,[[-8,1613,-121],[0,1614,-124],[8,1613,-121]],1.6);
 }
 if(!close)for(const s of sides){
  face(hair,[[s*15,1615,-111],[s*44,1617,-103],[s*36,1608,-106],[s*21,1608,-111]]);
 }
 // Crown and tapered hairline. The front lifts off the forehead, the back meets the nape.
 const fringe=index%3===0?1:-1;
 const crown=[[1497,75,88,4,0,.6],[1558,80,97,1,0,.78],[1640,85,104,-3],
  [1699,84,104,-6,0,1.2],[1730,70,87,-8,fringe*4],[1752,46,61,-9,fringe*9],[1763,14,23,-15,fringe*10]];
 form(hair,close?crown:crown.filter((_,i)=>[0,2,3,5,6].includes(i)),close?28:10,.92,([x,y,z,v],s,t,r)=>{
  if(r<=2){
   const boundary=1529+67*(1+t)+max(0,t)*(index===2?33:9)+6*s*fringe;
   y=boundary+(1698-boundary)*[0,.27,.68][r];
   if(t<0&&r===0){x*=.8;z*=.69;}
   if(t<0&&r===1)z*=.86;
  }
  return [x,y,z,v*(1+.09*sin(32*s+r*.3))];
 });
 if(lady){
  if(index===3||index===7){
   if(close)oval(hair,0,1623,95,50,53,46,1.2);
   form(hair,[[1378,20,24,137,13],[1462,42,37,131,3],[1534,35,29,122],[1594,24,23,115]],close?12:6);
   if(close)form(tie,[[1570,29,26,118],[1581,29,26,117]],9);
  }else{
   form(hair,[[index===1?1400:1504,88,44,54],[1540,100,60,47],[1646,89,77,28],[1694,79,79,13]],close?16:7);
   if(close)for(const s of sides)arc(hair,[[s*66,1681,-54],[s*81,1625,-44],[s*83,1550,-21],[s*92,1497,8,.45]],17);
  }
 }
 if(index===6&&close){
  for(const s of sides){
   arc(hair,[[s*3,1565,-109],[s*16,1563,-106],[s*27,1557,-103,.27]],3.7);
   arc(hair,[[s*64,1582,-58,.1],[s*57,1544,-62,.68],[s*28,1524,-80],[0,1520,-92]],7);
  }
 }
 if(close){
  for(const s of sides)arc(hair,[[s*72,1674,-39],[s*78,1637,-34],[s*75,1605,-31,.55]],7);
  // Overlapping tapered locks swept back from a side part.
  for(let k=index===2?4:index===4?6:0;k<8;k++){
   const q=k/7;
   arc(hair,[[fringe*(-58+22*q),1683+q*38,-86+q*12,.68],
    [fringe*(-19+17*q),1676+q*71,-105+q*57],
    [fringe*(29+7*q),1665+q*78,-104+q*57],
    [fringe*(63+7*q),1667+q*56,-77+q*50,.93],
    [fringe*78,1661+q*40,-35+q*36,.51],[fringe*78,1639+q*25,6,.08]],10.4,1.08+(.48*k%1),6);
  }
  for(let j=-5;j<=5;j++){
   const u=j/6,t=Math.sqrt(1-u*u);
   arc(hair,[[u*39+9,1751,42*t,.35],[u*68+6,1716,93*t],[u*86,1669,103*t],[u*81,1605,98*t],[u*65,1550+32*u*u,73*t,.16]],3,1.63+sin(j*3)*.49);
  }
 }
 for(const s of sides){
  const x=sw*s,e=(sw+24)*s,w=(sw+21)*s;
  // The sleeve rolls over the shoulder. Elbows and knees overlap for the rigid CPU skinning path.
  bone('arm'+s,'spine',x,1369,4);
  const sleeve=[[1022,45,49,10,e, .77],[1048,51,55,8,e],[1082,54,55,5,e,.85],
   [1090,52,53,2,e,1.03],[1156,55,62,1,e],[1259,61,73,3,x+8*s],
   [1342,65,82,4,x],[1392,59,65,6,x-8*s],[1413,41,49,6,x-21*s],[1427,18,25,5,x-37*s]];
  form(coat,close?sleeve:sleeve.filter((_,j)=>[0,4,6,8].includes(j)),close?14:7,.89);
  bone('elbow'+s,'arm'+s,e,1057,8);
  const lower=[[806,44,44,-4,w,.69],[811,45,46,-4,w],[881,46,49,-1,w],
   [975,54,56,5,e],[1020,52,54,7,e],[1052,51,55,10,e,.87],[1081,39,43,12,e,.77]];
  form(coat,close?lower:lower.filter((_,j)=>[0,3,6].includes(j)),close?12:7,.92);
  form(shirt,[[788,39,40,-4,w],[811,41,44,-4,w]],close?10:6);
  if(close){
   for(let n=0;n<3;n++)oval(0x222632,w+s*(42+n),827+n*14,10,4,5,5);
   if(index===0&&s===-1){
    form(0x4c382e,[[775,31,32,-6,w],[793,34,35,-6,w]],10);
    oval(0xaca48e,w+s*32,781,-7,8,18,18);
    oval(0x232735,w+s*38,781,-7,4,15,15);
   }
   form(skin,[[696,19,38,-15,w-8*s],[712,23,43,-14,w-3*s],[736,23,42,-15,w],
    [764,22,31,-10,w],[793,27,30,-6,w, .87]],10);
   for(let k=0;k<4;k++){
    const a=-45+20*k,y=[658,652,656,665][k];
    arc(skin,[[w,708,a],[w-s*6,683,a+3],[w-s*21,y+5,a+6,.86],[w-s*35,y,a+11,.62],[w-s*43,y+9,a+12,.12]],10.4,.98-k*.04);
   }
   arc(skin,[[w-s*7,748,-35],[w-s*16,729,-58],[w-s*26,706,-59,.83],[w-s*31,696,-52,.32]],12.8,.92);
  }else form(skin,[[648,16,28,0,w-23*s],[706,26,43,-15,w],[792,23,30,-6,w]],6);
  if(s===-1&&(index===2||index===6)){
   const a=w+18;
   arc(0x4e3725,[[a,614,-66],[a,659,-46],[a,660,45],[a,614,70]],9);
   form(0x573e32,[[346,54,177,0,a],[354,56,179,0,a],[616,54,175,0,a],[620,53,174,0,a]],10,.26);
   if(close){
    form(0x3a2a25,[[495,57,178,0,a],[501,57,178,0,a]],12,.24);
    for(const j of [-1,1])oval(0xc5a777,a-57,500,j*103,4,22,11);
   }
  }
  const k=s*sep,kn=s*(sep-7);
  bone('hip'+s,'hips',k,928,0);
  const thigh=[[470,56,56,-6,kn,.84],[490,63,64,-7,kn],[537,64,67,-9,kn,1.08],
   [561,64,68,-7,kn,.92],[641,69,77,-1,kn],[758,78,92,3,k],[843,81,96,4,k,.82],[922,68,83,3,k-9*s,.63]];
  form(pants,close?thigh:thigh.filter((_,j)=>[0,4,6,7].includes(j)),close?14:7,.91);
  bone('knee'+s,'hip'+s,kn,508,-7);
  const calf=[[93,59,64,1,kn,.87],[108,61,67,0,kn],[131,57,60,2,kn,.69],[153,61,67,2,kn,1.04],
   [170,56,62,6,kn,.84],[237,54,61,9,kn],[349,62,73,10,kn],[430,62,68,2,kn],[488,62,64,-7,kn],[530,57,60,-9,kn]];
  form(pants,close?calf:calf.filter((_,j)=>[0,6,9].includes(j)),close?14:7,.87);
  if(close){
   arc(pants,calf.slice(1,-1).map(([y,,d,z])=>[kn,y,z-d]),1.7,1.26);
   arc(pants,calf.slice(1,-1).map(([y,,d,z])=>[kn,y,z+d]),1.4,1.2);
  }
  bone('foot'+s,'knee'+s,kn,90,0);
  const leather=index===6?0x66412e:0x231f1e;
  const sole=[[2,57,141,-55,kn,.64],[17,59,142,-56,kn],[23,58,140,-55,kn,1.07]];
  const upper=[[18,56,139,-56,kn,.68],[32,57,137,-55,kn],[46,56,132,-50,kn,1.25],
   [59,54,114,-34,kn],[77,53,86,-13,kn],[97,51,68,-2,kn],[121,46,55,1,kn]];
  const last=([x,y,z,v])=>[x+(z< -146?-s*(z+146)*.07:0),y+max(0,-z-161)*.25,z,v];
  form(0x151619,sole,close?16:7,.77,last);
  form(leather,close?upper:upper.filter((_,j)=>[0,2,5].includes(j)),close?16:7,.78,last);
  if(close)for(let j=0;j<4;j++){
   const q=j*7;
   arc(leather,[[kn-24,66+q,-114+q*1.54],[kn,71+q,-118+q*1.54],[kn+24,66+q,-114+q*1.54]],2.1,1.95);
  }
 }
 // The jacket hem follows the thigh underneath while the back remains on the spine.
 const left=bones.length;
 for(const d of sides)bone('hem'+d,'hips',sep*d,927,0);
 for(let i=0;i<pos.length;i+=3){
  const j=i/3*4;
  if(ids[j]===1&&pos[i+1]<.974)ids[j]=left+(pos[i]>0?1:0);
  if(ids[j]===2)pos[i+1]-=.011;
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 geo.setIndex(tris);geo.computeVertexNormals();
 const descriptor={geo,bones};specs.set(id,descriptor);return descriptor;
}

export function commuter(index,shadow){
 index=((Math.trunc(index)%wardrobe.length)+wardrobe.length)%wardrobe.length;
 const {geo,bones}=shape(index,index===0),root=new T.Group(),bonesByName={},orig={};
 const mesh=new T.SkinnedMesh(geo,cloth);
 mesh.castShadow=true;mesh.receiveShadow=true;
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.22);
 const rig=[];
 for(const {name,parent,pivot} of bones){
  const b=new T.Bone();b.name=name;orig[name]=pivot;b.position.copy(pivot);
  if(parent)b.position.sub(orig[parent]);
  (parent?bonesByName[parent]:mesh).add(b);bonesByName[name]=b;rig.push(b);
 }
 mesh.bind(new T.Skeleton(rig));
 root.add(mesh,shadow(.68,.54,true));
 root.scale.setScalar([1,.943,.986,.93,1.037,.92,1.019,.968][index]);
 actors.set(root,{mesh,index,b:bonesByName,close:index===0,offset:(root.id*.617)%6.28});
 gait(root,0,0,index===0?0:50);
 return root;
}

export function gait(person,phase=0,strength=0,distance=50,speed=1.4){
 const a=actors.get(person);if(!a)return;
 const {mesh,index,b,offset}=a,near=index===0||distance<(a.close?11:8.8);
 if(near!==a.close){
  a.close=near;mesh.geometry=shape(index,near).geo;
  delete mesh.userData.cpuPos;
 }
 const s=min(1,max(0,strength)),run=s*min(1,max(0,(speed-2)/3.4));
 const t=performance.now()*.001+offset,still=1-s,breath=sin(2.05*t)*still;
 const cycle=sin(phase),sway=cos(phase),lean=s*.061+run*.16;
 b.hips.rotation.set(0,cycle*s*.081+.042*still,-sway*.048*s-.027*still);
 b.hips.position.x=.021*s*sway+.013*still;
 b.spine.rotation.set(-lean-.04+.008*breath,-cycle*(s*.195+run*.127)-.148*still,.069*sway*s+.066*still);
 b.head.rotation.set(.78*lean-.025+.024*breath,.116*cycle*s+still*(.12*sin(.78*t)+.042),-.032*sway*s-.052);
 let floor=Infinity;
 for(const d of sides){
  const swing=d*cycle,forward=d*sway;
  // Swing leg folds and recovers before heel strike. Support leg extends under the hip.
  const knee=-s*(.081+.73*max(0,forward)**1.6+.19*max(0,swing)**2)-run*(.17+.64*max(0,forward));
  const hip=s*(.422*swing+.108+.135*max(0,forward)) +run*(.265*swing+.166) +still*(d===1?.065:-.083);
  const toe=.115*s*min(0,swing)+.17*s*max(0,swing)**4-.29*s*max(0,forward)*max(0,-swing)-run*.25*max(0,forward);
  b['hip'+d].rotation.set(hip,0,d*(.062*still+.012*s));
  b['hem'+d].rotation.x=.52*hip-.37*lean;
  b['knee'+d].rotation.x=knee;
  b['foot'+d].rotation.set(toe-hip-knee,-d*(.113*still+.045*s),-d*.051*still);
  // Lowest toe/heel projection fixes the sole to approximately street height.
  const shin=hip+knee;
  const y=.928-.420*cos(hip)+.007*sin(hip)-.418*cos(shin)-.007*sin(shin)
    -.088*cos(toe)+.055*sin(toe)-.141*abs(sin(toe));
  floor=min(floor,y);
  const bag=d===-1&&(index===2||index===6);
  b['arm'+d].rotation.set(-s*swing*(bag?.21:.343)-run*(.21*swing+.37)-.164+d*.064*still+.021*breath,-d*(.148+.026*still),d*(.077+.051*run));
  b['elbow'+d].rotation.set(.282+s*(bag?.024:.161-.14*swing)+run*(.86-.12*swing)+d*.055*still,-d*.14,-d*.123);
 }
 b.hips.position.y=.940-floor-.006*s+.041*run*max(0,-cos(phase*2));
}
