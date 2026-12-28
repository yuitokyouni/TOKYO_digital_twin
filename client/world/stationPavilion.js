// Marunouchi's private central pavilion (貴賓玄関). The public Central Gate
// is in the adjacent wing. Proportions estimated from Kajima's album
// (ex_04 中央切妻御車寄せ / ex_05 御車寄せスロープ) and the elevation in
// Tokyo Station City's Marunouchi guide, p.1; the ribbed stone turrets,
// paired Tuscan columns, carved entablature, fan-motif iron gate, the
// 東京駅 stone and the pines follow the supplied video frames.
// Batch the relief with the station. Local +z projects toward the plaza.
import * as T from '../lib/three.js';

export function stationPavilion({s,w,wall,block,hip,arch,scene,texture}) {
  const front=-214, sides=[-1,1], {cos,sin,PI}=Math;
  const red=0xb5513f, deep=0x78352b, copper=0x764738, roof=0x37414a, slate=0x27303a;
  const stone=0xe9dbc7, light=0xfff3db, buff=0xccbca2, umber=0x97836c, shade=0x6f604e;
  const P=(x,y,z)=>[x,y,front+z];
  const box=(x,y,z,b,h,d,c)=>s.box(x,y,front+z,b,h,d,c);
  const brick=(x,y,z,b,h,d,c=red)=>wall.box(x,y,front+z,b,h,d,c);
  const panel=(x,y,z,b,h,c)=>s.panel(x,y,front+z,b,h,c);
  const shaft=(x,z,lo,hi,r,c,rt=r,n=10)=>s.beam(P(x,lo,z),P(x,hi,z),r,c,n,rt);
  const solid=(x,z,b,d)=>block(x,front+z,b,d);
  // A half round with a real soffit. rx and ry are the clear semi-axes.
  function curve(x,y,z,rx,ry,t,depth,c,lining,n=18) {
    const pt=(a,r,d)=>P(x+(rx+r)*cos(a),y+(ry+r)*sin(a),z-d);
    for(let j=0;j<n;j++) {
      const a=j*PI/n, b=(j+1)*PI/n;
      s.quad(pt(a,0,0),pt(a,t,0),pt(b,t,0),pt(b,0,0),c);
      s.quad(pt(a,0,0),pt(b,0,0),pt(b,0,depth),pt(a,0,depth),lining);
      s.quad(pt(a,t,depth),pt(b,t,depth),pt(b,t,0),pt(a,t,0),c);
    }
  }
  // Fill only above the arch, leaving the opening clear toward the rear.
  function spandrel(x,y,z,rx,ry,top,depth,c,n=12) {
    const pt=(t,d)=>P(x+rx*cos(t),y+ry*sin(t),z-d);
    for(let j=0;j<n;j++) {
      const a=j*PI/n,b=(j+1)*PI/n;
      s.quad(pt(b,0),pt(a,0),P(x+rx*cos(a),top,z),P(x+rx*cos(b),top,z),c);
      s.quad(pt(a,0),pt(b,0),pt(b,depth),pt(a,depth),buff);
    }
  }
  function sash(x,y,z,b,h,dim=false) {
    // Glazing sits inside the cast shadows of the lintels and jambs.
    panel(x,y,z+.009,b+.4,h+.45,dim?0x4c2924:0x913e2f);
    panel(x,y,z+.014,b+.28,h+.34,dim?0x352523:deep);
    panel(x,y-h/2-.181,z+.024,b+.44,.121,dim?0x422621:deep);
    panel(x,y,z+.027,b+.08,h+.12,0x1c2528);
    w.panel(x,y,front+z+.044,b-.07,h-.04,dim?0x283039:0x495960);
    w.panel(x,y+h*.29,front+z+.052,b-.07,h*.37,dim?0x344044:0x60747b);
    panel(x,y+h*.465,z+.058,b,.07*h,dim?0x241f1f:0x43413a);
    const trim=dim?umber:stone;
    panel(x,y,z+.068,.052,h,trim);
    for(const k of [-.27,-.08,.102,.302])panel(x,y+k*h,z+.073,b,k===.102?.078:.036,trim);
    for(const dir of sides) {
      box(x+dir*(b/2+.065),y,z+.102,.145,h+.14,.18,trim);
      box(x+dir*(b/2+.065),y+h/2-.09,z+.132,.242,.175,.23,trim);
    }
    box(x,y+h/2+.046,z+.14,b+.44,.17,.32,dim?shade:buff);
    box(x,y+h/2+.166,z+.165,b+.55,.09,.39,trim);
    box(x,y-h/2-.058,z+.133,b+.42,.142,.34,trim);
  }
  // Concentric recessed mouldings, without a vent grille across the oculus.
  function medallion(x,y,z,r,ornament=false) {
    const layers=ornament?[shade,buff,0x4b5948,0x706f52]:[copper,stone,buff,0x253038];
    for(const [j,color] of layers.entries()){
      const point=t=>P(x+cos(t)*r*(1-j*.123),y+sin(t)*r*(1-j*.123),z+.026*j);
      for(let a=0;a<16;a++)s.tri(P(x,y,z+.026*j),point(a*PI/8),point((a+1)*PI/8),color);
    }
    if(ornament){
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        s.beam(P(x,y,z+.086),P(x+r*.63*cos(a),y+r*.63*sin(a),z+.086),.026,0xb0a079,4);
      }
    }
  }
  function pediment(x,y,z,r,h,c) {
    s.tri(P(x-r,y,z),P(x+r,y,z),P(x,y+h,z),c);
    for(const dir of sides)s.beam(P(x,y+h,z+.03),P(x+r*dir,y,z+.03),.075,stone,5);
  }
  function balusters(x,y,z,count,dx,dz) {
    const b=Math.abs(dx)*count,d=Math.abs(dz)*count;
    for(const h of [.08,.87])box(x,y+h,z,b+.24,.16,d+.24,h>.7?stone:buff);
    for(let i=0;i<count;i++){
      const k=i+.5-count/2, a=x+dx*k,b=z+dz*k;
      shaft(a,b,y+.16,y+.39,.07,buff,.106,5);
      shaft(a,b,y+.39,y+.79,.106,stone,.046,5);
    }
  }
  // Ribbed stone dome with an urn finial on each porch pier. The frame
  // shows pale weathered stone rather than copper on these small turrets.
  function turret(x,z,y) {
    const pale=0xd8d2c3, rib=0xc2bbaa;
    box(x,y+.12,z,1.62,.24,1.62,stone);
    box(x,y+.36,z,1.3,.24,1.3,pale);
    box(x,y+.54,z,1.46,.12,1.46,light);
    shaft(x,z,y+.6,y+.9,.72,pale,.66,16);
    shaft(x,z,y+.9,y+1.2,.66,pale,.46,16);
    shaft(x,z,y+1.2,y+1.42,.46,pale,.18,16);
    for(let i=0;i<12;i++){
      const a=i*PI/6, c=cos(a), d=sin(a);
      s.beam(P(x+.7*c,y+.62,z+.7*d),P(x+.56*c,y+1.0,z+.56*d),.036,rib,4);
      s.beam(P(x+.56*c,y+1.0,z+.56*d),P(x+.19*c,y+1.42,z+.19*d),.03,rib,4);
    }
    shaft(x,z,y+1.42,y+1.5,.22,light,.22,10);
    shaft(x,z,y+1.5,y+1.66,.1,pale,.14,10);
    shaft(x,z,y+1.66,y+1.8,.14,pale,.05,10);
    shaft(x,z,y+1.8,y+1.88,.07,light,.07,8);
  }
  // Concave shoulder rising from the pediment base to the turret drum.
  function shoulder(dir,x0,x1,y0,y1,zf,zb,c) {
    let a=[x0,y0];
    for(let k=1;k<=6;k++){
      const t=k/6, b=[x0+(x1-x0)*t, y0+(y1-y0)*(1-cos(t*PI/2))];
      s.quad(P(dir*a[0],y0,zf),P(dir*b[0],y0,zf),P(dir*b[0],b[1],zf),P(dir*a[0],a[1],zf),c);
      s.quad(P(dir*a[0],a[1],zb),P(dir*b[0],b[1],zb),P(dir*b[0],y0,zb),P(dir*a[0],y0,zb),c);
      s.quad(P(dir*a[0],a[1],zf),P(dir*b[0],b[1],zf),P(dir*b[0],b[1],zb),P(dir*a[0],a[1],zb),light);
      a=b;
    }
  }
  function cupola(x,y,z,r) {
    // Copper cap and spire on the paired corner turrets.
    shaft(x,z,y,y+.2,r,copper,r+.07,16);
    shaft(x,z,y+.2,y+.73,r,0x765649,r*.84,16);
    shaft(x,z,y+.73,y+1.24,r*.84,0x916f55,.25,16);
    for(let i=0;i<10;i++){
      const a=i*PI/5;
      s.beam(P(x+cos(a)*r*.85,y+.726,z+sin(a)*r*.85),P(x+cos(a)*.26,y+1.24,z+sin(a)*.26),.025,copper,4);
    }
    shaft(x,z,y+1.24,y+1.47,.25,roof,.14,10);
    shaft(x,z,y+1.12,y+3.42,.06,slate,.04,6);
    shaft(x,z,y+3.38,y+3.66,.115,slate,.06,8);
  }

  // Recessed returns flank the high central arch. The lower arcade has
  // three open bays on either side with the windows set behind the columns.
  brick(0,9.86,-11.12,29.7,19.49,15.76);
  solid(0,-11.12,29.7,15.76);
  for(const dir of sides) {
    const bay=dir*7.9;
    brick(bay,13.03,-2.48,6.96,13.12,1.64);
    box(bay,18.4,-1.61,7.09,.69,.34,deep);
    panel(bay,17.61,-1.64,6.98,.6,0x8b3d2b);
    for(const k of [-1,1])panel(bay+k*3.08,12.29,-1.625,.84,10.64,0x903f2e);
    for(const [y,h,d,c] of [[6.79,.24,.26,stone],[12.29,.2,.24,stone],[17.99,.22,.3,buff],
      [18.84,.22,.5,copper],[19.13,.4,.64,0x99503c],[19.45,.22,.85,copper]]) {
      box(bay,y,-1.52,7.1,h,d,c);
    }
    box(bay,.61,-2.28,6.99,1.1,2.05,buff);
    solid(bay,-2.22,6.99,2.1);
    const pitch=2.14, face=-1.66;
    for(let j=-1;j<=1;j++){
      const x=bay+j*pitch;
      sash(x,10,face,1.09,3.2);
      sash(x,15.16,face,1.03,2.82);
      box(x,16.98,face+.145,1.44,.23,.35,stone);
      sash(x,3.07,-3.24,1.12,3.46,true);
      spandrel(x,4.45,face,pitch/2,1.16,6.56,1.55,red);
      curve(x,4.45,face+.08,1.025,1.12,.24,1.45,stone,umber,10);
      box(x,5.75,face+.08,.34,.52,.26,stone);
    }
    for(let j=-1.5;j<=1.5;j++) {
      const x=bay+j*pitch;
      box(x,1.59,face,.58,.94,.68,stone);
      shaft(x,face,2.05,4.26,.267,stone,.238);
      box(x,4.34,face,.69,.23,.67,light);
      box(x,4.19,face,.578,.094,.572,buff);
      s.quad(P(x-.08,5.036,face+.097),P(x+.08,5.036,face+.097),
        P(x+.285,6.48,face+.097),P(x-.285,6.48,face+.097),stone);
    }
    box(bay,6.54,face+.061,6.63,.19,.19,stone);
    balusters(bay,1.16,face,18,.352,0);
    // Banded brick towers with inset white stone heads and three lights.
    const tx=13.36*dir;
    brick(tx,9.6,-3,4.08,19.08,6);
    solid(tx,-2.92,4.08,6.34);
    box(tx,.67,-2.99,4.21,1.27,6.28,buff);
    for(const y of [1.44,2.58,3.7,4.82,5.94,7.08,8.22,9.36,10.5,11.64,12.78,13.92,15.06,16.2]){
      box(tx,y,-2.93,4.22,.18,6.12,stone);
    }
    brick(tx,9.04,.096,2.18,15.13,.19);
    for(const [y,h] of [[3.62,4.12],[9.61,3.34],[14.69,2.6]]){
      sash(tx,y,.19,1.17,h);
      if(y<12)pediment(tx,y+h/2+.21,.44,.93,.38,buff);
    }
    box(tx,16.99,-2.67,4.22,1.47,5.92,stone);
    curve(tx,16.09,.576,1.05,.44,.166,.37,stone,umber,10);
    box(tx,19.87,-2.61,4.06,4.39,5.68,0xe4d7c5);
    for(const y of [16.92,17.74,18.5,21.85])panel(tx,y,.369,4.04,.043,umber);
    panel(tx,21.81,.284,4.06,.37,0x9f927f);
    box(tx,18.15,-2.59,4.32,.47,5.86,light);
    for(let j=-1;j<=1;j++){
      const x=tx+j*1.19;
      sash(x,20.78,.23,.61,1.95);
      const z=-2.39+j*1.46;
      box(tx+dir*2.07,20.77,z,.16,2.12,1.15,light);
      box(tx+dir*2.17,20.77,z,.075,1.85,.83,0x52626c);
      box(tx+dir*2.21,20.77,z,.04,1.85,.058,stone);
    }
    for(let j=-1.5;j<=1.5;j++) {
      const x=tx+j*1.19;
      box(x,20.5,.428,.4,3.04,.47,light);
      box(x,18.92,.51,.58,.43,.58,stone);
      box(x,18.59,.46,.43,.28,.41,buff);
    }
    for(const [y,b,c] of [[22.13,4.48,deep],[22.38,4.76,copper],[22.64,5.1,slate]]) {
      box(tx,y,-2.5,b,.266,b+1.5,c);
    }
    cupola(tx,22.77,-1.01,1.49);
    // Windows in the short return visible on approach from the public gate.
    for(const y of [4,9.72,14.68]){
      box(dir*15.5,y,-2.36,.14,3.56,2.14,stone);
      box(dir*15.59,y,-2.36,.076,3.24,1.75,0x43515a);
      box(dir*15.64,y,-2.36,.04,3.2,.087,stone);
      for(const k of [-1,0,1])box(dir*15.64,y+.87*k,-2.36,.043,.073,1.72,stone);
    }
  }

  // A deep central niche. The upper round gable projects beyond the oculus.
  for(const dir of sides) {
    const x=3.53*dir;
    brick(x,10.19,-1.28,2.38,20.28,4.32);
    for(const y of [1.26,2.39,3.52,4.65,5.78,6.91,9.51,12.2,14.86,17.52]){
      box(x,y,-1.21,2.446,.151,4.36,stone);
    }
    box(x,15.86,.964,1.036,6.89,.192,stone);
    for(const y of [12.22,14.87,17.55])panel(x,y,1.075,1.04,.042,umber);
    box(x,12.13,.985,.94,.53,.182,buff);
    s.tri(P(x-.47,11.87,1.08),P(x+.47,11.87,1.08),P(x,11.43,1.08),buff);
    box(x,18.58,1.01,1.17,.22,.38,buff);
    box(x,19.38,.973,2.36,.87,.34,stone);
    for(const k of [-1,0,1])box(x+k*.81,19.87,1.135,.19,.64,.48,buff);
    medallion(x,18.95,1.23,.418,true);
    for(const [y,b,c] of [[20.26,2.59,deep],[20.51,2.84,copper],[20.74,3.06,0x59382f],[21.02,1.52,copper],[21.29,1.07,slate]]){
      box(x,y,-.57,b,.286,4.3,c);
    }
    box(dir*2.272,16.1,-1.39,.45,.39,3.22,buff);
    box(dir*2.275,15.75,-1.39,.32,.32,3.22,umber);
  }
  brick(0,8.61,-2.82,4.68,15.46,.97,deep);
  panel(0,15.94,-2.323,4.64,1.73,0x5e2c23);
  // Round-headed window with a fanlight directly over the porch pediment.
  {
    const wz=-2.334;
    panel(0,9.3,wz+.012,2.14,2.46,0x4c2924);
    w.panel(0,9.3,front+wz+.04,1.72,2.2,0x283039);
    w.panel(0,9.95,front+wz+.048,1.72,.8,0x344044);
    arch(0,10.4,front+wz+.04,.86,0x2c3540);
    panel(0,9.3,wz+.06,.05,2.2,umber);
    for(const k of [-.62,.1,.68])panel(0,9.3+k,wz+.062,1.72,.04,umber);
    for(let j=0;j<=6;j++){
      const a=j*PI/6;
      s.beam(P(.08*cos(a),10.4+.08*sin(a),wz+.064),P(.8*cos(a),10.4+.8*sin(a),wz+.064),.024,umber,4);
    }
    curve(0,10.4,wz+.07,.9,.9,.26,.42,stone,umber,14);
    for(const dir of sides)box(dir*1.02,9.3,wz+.11,.22,2.24,.34,stone);
    box(0,8.1,wz+.1,2.56,.2,.42,stone);
    box(0,11.46,wz+.13,.38,.52,.36,stone);
  }
  box(0,11.82,-2.15,2.75,.14,.419,umber);
  sash(0,13.1,-2.334,1.58,2.6,true);
  pediment(0,14.6,-2.06,1.0,.5,umber);
  spandrel(0,16.17,.08,2.34,.9,18.09,3.36,stone);
  curve(0,16.17,.23,2.34,.9,.188,.2,light,umber,12);
  brick(0,19.27,-1.6,4.68,2.36,3.36);
  arch(0,20.45,front+.08,2.52,red);
  curve(0,19.04,.15,1.33,1.33,.12,.15,buff,shade);
  for(let j=0;j<=6;j++){
    const a=j*PI/6;
    s.beam(P(1.36*cos(a),19.04+1.36*sin(a),.17),P(1.7*cos(a),19.04+1.7*sin(a),.17),.076,stone,4);
  }
  medallion(0,19.04,.191,.675);
  for(const dir of sides){
    box(dir*.63,19.04,.275,.25,.16,.21,stone);
    box(0,19.04+dir*.64,.275,.18,.29,.211,stone);
  }
  curve(0,20.45,1.02,2.13,2.13,.24,.96,red,deep,24);
  curve(0,20.45,1.16,2.16,2.16,.068,.18,stone,shade,24);
  curve(0,20.45,1.35,2.33,2.33,.35,1.36,0x9b4733,0x572f29,24);
  curve(0,20.45,1.52,2.53,2.53,.12,.2,0xcc7757,copper,24);
  curve(0,20.45,1.55,2.66,2.66,.16,2.02,copper,deep,24);
  curve(0,20.45,1.63,2.79,2.79,.086,2.15,slate,slate,24);
  shaft(0,.97,23.31,23.55,.41,roof,.38);
  shaft(0,.97,23.55,23.84,.23,slate,.34);
  shaft(0,.97,23.84,24.38,.34,roof,.04);

  // Separate steep roof, crest rail, paired dormers, and their flashings.
  hip(0,19.56,front-10.03,28.38,18.06,7.23,7.65,roof);
  for(let i=-9;i<=9;i++) {
    const x=i*.415;
    box(x,27.29,-10.03,.118,1.05,.144,slate);
  }
  box(0,27.75,-10.03,8.21,.17,.23,slate);
  for(const dir of sides){
    shaft(dir*3.82,-10.03,26.76,29.84,.07,slate,.033,6);
    const x=dir*4.11;
    brick(x,23.27,-5.99,1.58,1.93,2.96,deep);
    sash(x,23.42,-4.5,.79,1.17,true);
    hip(x,24.22,front-5.87,2.03,3.58,.73,.51,slate);
    shaft(x,-5.6,24.85,25.76,.1,slate,.045);
  }

  // Private doors sit behind the carriage porch, with grilles and a fan
  // motif. The floor, columns, parapet and coffered soffit all have depth.
  box(0,3.35,-2.242,4.47,4.91,.16,shade);
  box(0,2.93,-2.123,3.39,4.02,.29,0x282626);
  box(0,4.94,-1.952,3.97,.28,.46,umber);
  // Glazed double doors in the dark recess, and the ornamental iron gate
  // between the rear columns: bars, three rails, scroll tips and the fan
  // of radiating feathers over a stem, as in the supplied frame.
  for(const dir of sides){
    w.panel(dir*.78,3.05,front-1.955,.95,2.3,0x1d262c);
    w.panel(dir*.78,3.75,front-1.945,.95,.6,0x2b363d);
    for(const y of [2.2,3.0])panel(dir*.78,y,-1.94,.95,.05,0x4a4541);
  }
  box(0,2.9,-1.95,.08,3.8,.07,0x4a4541);
  {
    const iron=0x5a5e63, bright=0x84898f, gz=-1.45;
    for(let j=-10;j<=10;j++)box(.136*j,2.45,gz,.034,2.3,.034,iron);
    for(const y of [1.36,2.12,3.56])box(0,y,gz,2.92,.05,.05,iron);
    for(let j=-10;j<=10;j+=2)s.beam(P(.136*j,3.58,gz),P(.136*j+.075,3.74,gz),.017,iron,4);
    const fz=gz+.035, fy=2.2;
    for(let k=0;k<=12;k++){
      const t=PI*(.08+.84*k/12);
      s.beam(P(0,fy,fz),P(cos(t),fy+sin(t),fz),.024,bright,4);
    }
    for(const [r,lo,hi,n] of [[1.04,.08,.92,24],[.56,.16,.84,12]]){
      let prev;
      for(let k=0;k<=n;k++){
        const t=PI*(lo+(hi-lo)*k/n), p=P(r*cos(t),fy+r*sin(t),fz);
        if(prev)s.beam(prev,p,.022,bright,4);
        prev=p;
      }
    }
    box(0,1.78,fz,.05,.84,.05,bright);
    shaft(0,fz,3.24,3.4,.055,bright,.02,6);
  }
  box(0,5.98,2.54,7.91,.64,9.58,umber);
  box(0,5.69,2.54,6.48,.12,8.91,buff);
  for(let i=-1;i<=1;i++)box(0,5.575,2.42+i*2.59,4.91,.091,.27,buff);
  box(0,5.61,2.54,3.73,.09,7.52,stone);
  shaft(0,2.84,5.42,5.59,.33,shade,.47);
  shaft(0,2.84,5.23,5.43,.06,light,.27);
  for(const dir of sides){
    const x=3.26*dir;
    for(const z of [-1.81,6.42]){
      const ax=dir*(z<0?1.71:2.18);
      const col=z<0?umber:stone;
      box(ax,1.24,z,.64,.2,.64,buff);
      shaft(ax,z,1.34,1.5,.31,col,.27,12);
      shaft(ax,z,1.5,5.05,.26,col,.222,12);
      shaft(ax,z,5.05,5.12,.236,buff,.236,12);
      shaft(ax,z,5.12,5.36,.226,col,.33,12);
      box(ax,5.5,z,.66,.2,.66,buff);
    }
    box(x,6.48,3.87,1.29,.76,6.12,buff);
    box(x,6.85,3.87,1.43,.17,6.87,stone);
    balusters(dir*3.81,6.93,3.76,14,0,.414);
    box(dir*3.81,7.42,1.021,.31,1,.35,buff);
    box(dir*3.81,7.42,6.08,.31,1,.35,buff);
    brick(x,3.56,6.85,1.49,4.96,1.36);
    for(const y of [1.27,2.29,3.31,4.33,5.35])box(x,y,6.86,1.55,.23,1.43,stone);
    box(x,5.91,6.85,1.69,.52,1.58,buff);
    box(x,6.43,6.85,1.79,.54,1.71,stone);
    box(x,6.84,6.85,1.95,.27,1.91,umber);
    box(x,7.34,6.85,1.54,.85,1.64,buff);
    box(x,7.82,6.85,1.72,.19,1.74,light);
    turret(x,6.85,7.9);
  }
  box(0,6.44,6.96,5.31,.84,1.05,buff);
  panel(0,6.798,7.497,5.31,.086,shade);
  for(const dir of sides) {
    panel(3.26*dir,6.651,7.72,1.73,.114,shade);
    panel(3.26*dir,5.762,7.657,1.61,.077,umber);
    for(let j=-1;j<=1;j++)panel(3.26*dir+j*.494,7.387,7.688,.027,.686,umber);
  }
  for(let i=-3;i<=3;i++)box(i*.71,6.49,7.49,.027,.66,.041,umber);
  box(0,6.94,7.03,5.46,.24,1.38,light);
  box(0,7.35,6.95,5.14,.62,1.25,stone);
  box(0,7.63,7.12,5.22,.12,1.08,buff);
  box(0,7.07,7.16,5.05,.075,1.12,umber);
  for(let i=-13;i<=13;i++)box(i*.19,7.5,7.7,.1,.1,.1,stone);
  const frieze=texture(1024,128,(g,b,h)=>{
    g.fillStyle='#d9ccb5';g.fillRect(0,0,b,h);
    for(let j=0;j<700;j++){g.fillStyle=j%2?'#f3e9d633':'#8c7b6233';g.fillRect((j*131.7)%b,(j*37.3)%h,2,2)}
    g.strokeStyle='#9f8f74';g.lineWidth=3;g.lineCap='round';
    for(let k=0;k<14;k++){
      const x=36+k*73;
      for(let r=-3;r<=3;r++){g.beginPath();g.moveTo(x,96);g.quadraticCurveTo(x+r*9,70,x+r*17,38);g.stroke()}
      g.beginPath();g.arc(x,98,7,0,2*PI);g.fillStyle='#b6a68a';g.fill();
      g.beginPath();g.moveTo(x+22,100);g.quadraticCurveTo(x+36,78,x+50,100);g.stroke();
    }
    g.fillStyle='#b7a88e';g.fillRect(0,0,b,6);g.fillRect(0,h-6,b,6);
  });
  const relief=new T.Mesh(new T.PlaneGeometry(5.1,.5),new T.MeshLambertMaterial({map:frieze}));
  relief.name='Carriage porch frieze';
  relief.position.set(0,7.35,front+7.586);scene.add(relief);
  pediment(0,7.66,7.624,2.11,.85,buff);
  for(const dir of sides)shoulder(dir,2.11,2.62,7.69,8.32,7.6,7.0,buff);
  s.quad(P(-2.11,7.66,7.624),P(0,8.51,7.624),P(0,8.51,6.378),P(-2.11,7.66,6.378),umber);
  s.quad(P(0,8.51,7.624),P(2.11,7.66,7.624),P(2.11,7.66,6.378),P(0,8.51,6.378),umber);
  for(const dir of sides)s.beam(P(0,8.61,7.56),P(dir*2.19,7.72,7.56),.104,shade,6);

  // Raised forecourt and side approaches. Follow their extents with stair-
  // stepped collision strips, leaving the public gate and its forecourt free.
  box(0,.576,2.94,9.44,1.14,10.76,buff);
  box(0,1.145,2.94,9.5,.08,10.79,stone);
  // The CPU renderer has no shadow maps. Recesses and sheltered paving
  // use warmer, darker material values to retain depth in either renderer.
  box(0,1.185,2.43,8.6,.021,9.41,buff);
  box(0,1.19,2.2,7.27,.032,8.79,0xb6a588);
  for(let i=0;i<8;i++)box(0,1.212,-1.38+i*1.05,7.1,.011,.016,umber);
  solid(0,2.92,9.47,10.83);
  balusters(0,1.19,8.09,15,.353,0);
  for(const dir of sides){
    box(dir*2.78,1.64,8.09,.34,.93,.41,stone);
    const step=1.07;
    for(let j=0;j<8;j++){
      const x=4.75+j*step, x1=x+step, h=1.18-j*.14, hh=h-.14;
      const near=7.58-j*j*.064, next=near-(2*j+1)*.064;
      const a=P(x*dir,h,-1.23),b=P(x1*dir,hh,-1.23),c=P(x1*dir,hh,next),d=P(x*dir,h,near);
      if(dir>0)s.quad(a,d,c,b,stone);else s.quad(a,b,c,d,stone);
      s.quad(d,c,P(x1*dir,0,next),P(x*dir,0,near),buff);
      s.beam(d,c,.108,light,6);
      // Split the steepest part of the curve to keep the invisible margin
      // within one body radius. The covered area stays private.
      for(let k=0;k<2;k++) {
        const tip=near+(next-near)*(.25+.5*k);
        solid(dir*(x+(.25+.5*k)*step),(tip-1.23)/2,step/2,tip+1.23);
      }
    }
  }

  // The marker is a low stone to the right of the approach, not a banner
  // over the private doors. Redraw its inscription at the scale of the stone.
  // Dark grey granite with a rough face; the three characters are incised.
  const label=texture(512,144,(g,b,h)=>{
    g.fillStyle='#5b5955';g.fillRect(0,0,b,h);
    for(let j=0;j<2600;j++){
      g.fillStyle=j%3?(j%2?'#d9d3c92a':'#9a948a30'):'#24211e3a';
      g.fillRect((j*113.85)%b,(j*28.36)%h,1.6+(j%3),1.4);
    }
    g.textAlign='center';g.textBaseline='middle';
    g.font='bold 76px "Yu Mincho","Noto Serif CJK JP",serif';
    g.fillStyle='#8f8a80';g.fillText('東  京  駅',b/2-2,h/2-2);
    g.fillStyle='#1d1b19';g.fillText('東  京  駅',b/2,h/2);
  });
  const marker=new T.Mesh(new T.PlaneGeometry(2.58,.74),new T.MeshLambertMaterial({map:label}));
  marker.name='Marunouchi forecourt stone';
  marker.position.set(3.85,.963,front+11.91);scene.add(marker);

  // A low brick planting island, staggered Japanese black pines and hedges.
  // Vary the foliage deterministically without moving trees elsewhere.
  let seed=32331;
  const sample=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  const shoots=[];
  function tuft(x,y,z,a,h,d,hedge=false) {
    // Intersecting sprays at each branch tip and a solid hedge base.
    const pt=i=>P(x+a*.75*cos(i*PI/3),y,z+d*.75*sin(i*PI/3));
    if(hedge)for(let i=0;i<6;i++){
      s.tri(pt(i),P(x+.09,y+h*.72,z),pt(i+1),0x537432);
      s.tri(pt(i+1),P(x,y-h*.43,z),pt(i),0x28492c);
    }
    const angle=sample()*.84-.42;
    for(const k of [0,1,2]) {
      shoots.push([x,y+.074*sample(),z,(k===1?d:a)*(hedge?1.9:2.39),h*(hedge?1.35:2.01),angle+k*PI/3,
        hedge?0xd9e8a2:0xaec4b3]);
    }
  }
  function pine(x,z,h,bias) {
    const root=P(x,.7,z),top=P(x+bias,.7+h,z+.16);
    s.beam(root,top,.112,0x4c4234,6,.042);
    for(let i=0;i<7;i++){
      const k=.31+i*.112, a=i*2.46, r=(i===6?.09:.228+.04*sample())*h;
      const u=x+bias*k+r*cos(a),v=z+r*.51*sin(a)+.15, y=.7+h*k;
      s.beam(P(x+bias*(k-.13),y-.13*h,z+.16*k),P(u,y,v),.065,0x564136,5,.029);
      for(let j=-1;j<=1;j++) {
        tuft(u+j*h*.094,y+sample()*.13,v+sample()*.16,h*.167,h*.103,h*.132);
      }
    }
  }
  brick(0,.38,9.81,13.94,.67,4.1,0xa54e35);
  box(0,.744,9.81,13.93,.083,4.07,0x394738);
  solid(0,9.81,13.96,4.11);
  brick(0,.18,12.24,13.89,.288,.79,0xb14f30);
  solid(0,12.24,13.89,.79);
  // The 東京駅 stone rests on a granite plinth south of the axis; the low
  // front hedge is clipped back around it. Flagpoles stand on dark granite
  // bases at either end of the island.
  box(3.85,.861,11.53,2.62,.982,.718,0x5d5b58);
  box(3.85,.37,11.56,3.02,.2,.84,0xb3afa6);
  box(0,.99,10.67,13.5,.44,.62,0x3a6a35);
  box(0,.48,12.21,13.3,.3,.4,0x3a6a35);
  for(const dir of sides) {
    box(dir*7.06,.479,9.8,.247,.801,4.13,buff);
    box(dir*7.68,.49,10.9,.92,.68,.92,0x4a4845);
    box(dir*7.68,.86,10.9,.6,.07,.6,0x6b6762);
    solid(dir*7.68,10.9,.92,.92);
    shaft(dir*7.68,10.9,.86,12.4,.06,0xd7d8d3,.034,8);
    shaft(dir*7.68,10.9,12.38,12.56,.085,0xc9a24d,.02,8);
    pine(dir*5.81,9.51,dir<0?4.12:3.91,-dir*.207);
    pine(dir*2.37,9.09,2.36,dir*.19);
  }
  for(let i=-19;i<=19;i++){
    const x=i*.351;
    tuft(x,.873,10.67+sample()*.244,.51,.296+sample()*.142,.66,true);
    if(Math.abs(x-3.85)>1.75)tuft(x,.5,12.21,.43,.185+sample()*.12,.35,true);
  }

  const foliage=texture(256,128,(g,b,h)=>{
    for(let j=0;j<870;j++) {
      const a=sample()*PI*2,r=Math.sqrt(sample());
      const x=b*.5+cos(a)*r*110,y=h*.53+sin(a)*r*49;
      const value=Math.max(0,.83-y/h+sample()*.49);
      const R=Math.floor(15+68*value),G=Math.floor(57+88*value),B=Math.floor(24+31*value);
      g.fillStyle='rgb('+R+','+G+','+B+')';
      g.beginPath();g.ellipse(x,y,4+sample()*9,2+sample()*4,a*.35,0,2*PI);g.fill();
    }
  });
  const leaves=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
    map:foliage,side:T.DoubleSide,alphaTest:.39
  }),shoots.length);
  leaves.name='Carriage porch island foliage';
  const spray=new T.Object3D(),color=new T.Color();
  shoots.forEach(([x,y,z,b,h,angle,c],i)=>{
    spray.position.set(x,y,front+z);
    spray.rotation.set(.51*sample()-.21,angle,.41*sample()-.19,'YXZ');
    spray.scale.set(b,h,1);spray.updateMatrix();
    leaves.setMatrixAt(i,spray.matrix);
    leaves.setColorAt(i,color.set(c).multiplyScalar(.71+.43*sample()));
  });
  scene.add(leaves);
}
