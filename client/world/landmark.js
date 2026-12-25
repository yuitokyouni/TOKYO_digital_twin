import {canvasTexture} from '../render/texture.js';
import {stationPavilion} from './stationPavilion.js';
import {stationThresholds} from './stationRooms.js';
import {stationViaduct} from './stationViaduct.js';
// Brick station, ramparts and moat. Y is up. Geometry is batched by surface,
// keeping the many stone courses, windows and roof seams in a few draw calls.
import * as T from '../lib/three.js';

export function landmarks(world, register, real=false) {
  let scene=new T.Group();
  scene.rotation.y=-Math.PI/2;scene.scale.x=real?1.16:.56;
  const tx=real?128:151,tz=real?-9:180,scale=scene.scale.x;
  scene.position.set(tx-219,0,tz);world.add(scene);
  const block=(x,z,w,d)=>register(tx-219-z,tz+x*scale,d,w*scale);
  const tau = 2 * Math.PI, sin = Math.sin, cos = Math.cos;
  let seed = 62109;
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
  const colors = new Map();
  const getColor = c => {
    if (typeof c !== 'number') return c;
    if (!colors.has(c)) colors.set(c, new T.Color(c));
    return colors.get(c);
  };
  const hue = (c, s) => getColor(c).clone().multiplyScalar(s);
  class Batch {
    constructor(tile = 0) { this.pos = []; this.col = []; this.uv = []; this.tile = tile; }
    vertex(p, c) {
      this.pos.push(...p);
      this.col.push(c.r, c.g, c.b);
      if (this.tile) this.uv.push((p[0] + p[2]) / this.tile, p[1] / this.tile);
    }
    tri(p, q, r, c) {
      c = getColor(c);
      this.vertex(p, c); this.vertex(q, c); this.vertex(r, c);
    }
    quad(p, q, r, s, c) { this.tri(p, q, r, c); this.tri(p, r, s, c); }
    box(x, y, z, w, h, d, c) {
      const l = x - w/2, r = x + w/2, b = y - h/2, t = y + h/2, f = z+d/2, a = z-d/2;
      const A=[l,b,f], B=[r,b,f], C=[r,t,f], D=[l,t,f], E=[l,b,a], F=[r,b,a], G=[r,t,a], H=[l,t,a];
      this.quad(A,B,C,D,c); this.quad(F,E,H,G,c);
      this.quad(E,A,D,H,c); this.quad(B,F,G,C,c);
      this.quad(D,C,G,H,c); this.quad(E,F,B,A,c);
    }
    panel(x,y,z,w,h,c) {
      this.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c);
    }
    beam(a,b,r,c,n=5,rt=r) {
      const dir = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
      const axis = new T.Vector3(Math.abs(dir.y) > .95 ? 1 : 0, Math.abs(dir.y) > .95 ? 0 : 1, 0);
      const u = dir.clone().cross(axis).normalize(), v = dir.clone().cross(u);
      let prevA, prevB;
      for(let i=0;i<=n;i++){
        const t = tau*i/n, p = u.clone().multiplyScalar(cos(t)).addScaledVector(v,sin(t));
        const A=[a[0]+p.x*r,a[1]+p.y*r,a[2]+p.z*r], B=[b[0]+p.x*rt,b[1]+p.y*rt,b[2]+p.z*rt];
        if(i) this.quad(prevA,A,B,prevB,c);
        prevA=A; prevB=B;
      }
    }
    mesh(name, texture = null, basic = false) {
      const g = new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));
      g.setAttribute('color',new T.Float32BufferAttribute(this.col,3));
      if (this.tile) g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
      if(!basic) g.computeVertexNormals();
      const Material = basic ? T.MeshBasicMaterial : T.MeshLambertMaterial;
      const m = new T.Mesh(g,new Material({vertexColors:true,side:T.DoubleSide,map:texture}));
      m.name = name; scene.add(m);
      this.pos.length = this.col.length = this.uv.length = 0;
      return m;
    }
  }
  function texture(w,h,paint,repeat=false){
    const el=document.createElement('canvas'); el.width=w; el.height=h;
    paint(el.getContext('2d'),w,h);
    const t=canvasTexture(el);
    t.colorSpace=T.SRGBColorSpace; t.anisotropy=4;
    if(repeat) t.wrapS=t.wrapT=T.RepeatWrapping;
    return t;
  }
  const brick=texture(512,512,(g,w,h)=>{
    g.fillStyle='#ecd1b9';g.fillRect(0,0,w,h);
    for(let y=0;y<32;y++)for(let x=-1;x<14;x++){
      const s=rand()*24;
      g.fillStyle='rgb('+Math.floor(255-s/1.7)+','+Math.floor(243-s)+','+Math.floor(233-s)+')';
      g.fillRect(w*(x+(y%2)*.5)/14,y*16,w/14-1.1,14.95);
    }
    for(let i=0;i<2200;i++){g.fillStyle='rgba(110,80,60,.095)';g.fillRect(rand()*w,rand()*h,rand()*4,1.4);}
  },true);
  const station=new Batch(), masonry=new Batch(6.1), windows=new Batch();
  const s=station, w=windows, wall=masonry;
  const granite=0xe8d9bc, light=0xfff3d8, taupe=0xa48f74, red=0xb85539, darkRed=0x81382b;
  const zinc=0x465561, slate=0x283946, trim=0x687e86, black=0x142331, gold=0xc79347;
  const front=-219;
  // A rectangular hip roof. The raised seam along the ridge catches the sun.
  function hip(x,y,z,W,D,ht,ridge,mat=slate) {
    const a=[x-W/2,y,z+D/2],b=[x+W/2,y,z+D/2],c=[x+W/2,y,z-D/2],d=[x-W/2,y,z-D/2];
    const l=[x-ridge/2,y+ht,z],r=[x+ridge/2,y+ht,z];
    s.quad(a,b,r,l,mat); s.tri(b,c,r,mat); s.quad(c,d,l,r,mat); s.tri(d,a,l,mat);
    s.beam(l,r,.18,trim,6);
    for (const [p,q] of [[a,l],[b,r],[c,r],[d,l]])s.beam(p,q,.105,trim,5);
  }
  function arch(x,y,z,r,c,thickness=0) {
    let a,b;
    for(let i=0;i<=10;i++){
      const t=i*Math.PI/10;
      const p=[x+r*cos(t),y+r*sin(t),z],q=[x+(r-thickness)*cos(t),y+(r-thickness)*sin(t),z];
      if(i){ if(thickness) s.quad(a,p,q,b,c); else s.tri([x,y,z],a,p,c); }
      a=p; b=q;
    }
  }
  function roundel(x,y,z,r){
    for(const [scale,c,depth] of [[1,granite,0],[.83,taupe,.02],[.7,black,.04]]){
      let a;
      for(let i=0;i<=16;i++){
        const t=i*tau/16, p=[x+r*scale*cos(t),y+r*scale*sin(t),z+depth];
        if(i) s.tri([x,y,z+depth],a,p,c);
        a=p;
      }
    }
    for(let j=-1;j<=1;j++)s.panel(x,y+j*r*.29,z+.07,r*1.13,.085,trim);
  }
  function pane(x,b,z,W,H,crown,scale=1){
    const t=.18*scale, mid=b+H/2, side=W/2;
    const glass = hue(0x305065,.76+rand()*.39);
    s.panel(x,mid,z+.03,W+.44*scale,H+.28,darkRed);
    s.panel(x,mid,z+.065,W+.15,H+.08,black);
    w.panel(x,mid+.03,z+.08,W-.2,H-.22,glass);
    // Blue sky at the top, dark interiors below, brass sash at the transom.
    w.panel(x,b+H*.72,z+.095,W-.23,H*.4,hue(glass,1.39));
    s.panel(x,mid,z+.105,.092*scale,H,zinc);
    s.panel(x,b+H*.61,z+.117,W,.12*scale,slate);
    s.panel(x,b+H*.28,z+.117,W,.07*scale,slate);
    if(crown){
      arch(x,b+H,z+.082,side+.095,black);
      arch(x,b+H,z+.131,side+.28,granite,.23);
      for(let j=-1;j<=1;j++)s.beam([x,b+H,z+.142],[x+side*sin(j*.77),b+H+side*cos(j*.77),z+.142],.037,trim,3);
      s.panel(x,b+H,z+.147,W,.13,zinc);
      s.panel(x,b+H+side+.155,z+.16,.44*scale,.41*scale,light);
    } else {
      s.box(x,b+H+.115,z+.14,W+.58,.2,.43,granite);
      s.panel(x,b+H-.12,z+.16,W+.48,.19,taupe);
    }
    for(const d of [-1,1]){
      s.panel(x+d*(side+t*.75),mid,z+.128,t,H+.08,granite);
      s.panel(x+d*(side+.13),b+H-.02,z+.152,.42,.24,light);
    }
    s.box(x,b-.076,z+.155,W+.69,.2,.5,granite);
    s.panel(x,b-.244,z+.026,W+.62,.145,darkRed);
  }
  function masonryBand(x,W,z,obstacle=block,door=null){
    const depth=19;
    // The public openings are cut from both the envelope and the
    // obstacle registration. The private royal entrance stays solid.
    const [u,U]=door?[door[0]-door[1]/2,door[0]+door[1]/2]:[0,0];
    function split(m,y,h,w,d,c){
      if(!door)return m.box(x,y,z-depth/2,w,h,d,c);
      if(y-h/2>=4.12){
        if(door[0]!==-93)return m.box(x,y,z-depth/2,w,h,d,c);
        // The upper masonry and cornices form the outer shell, not a
        // solid block slicing through the restored North Dome.
        const t=.39+(d-depth)/2;
        m.box(x,y,z-.39+t/2,w,h,t,c);
        for(const side of [-1,1])m.box(x+side*(w/2-.31),y,z-9.79,.62,h,18.84,c);
        return
      }
      // Short jambs at the doorway. Behind them the interior widens to
      // the full concourse. A 19 m slot here used to hide the entire hall.
      const outer=z+(d-depth)/2,inner=z-.44;
      function piece(l,r,f,b){if(r>l)m.box((l+r)/2,y,(f+b)/2,r-l,h,f-b,c)}
      const setback=m===wall?0:.048;
      piece(x-w/2,u+setback,outer,inner);
      piece(U-setback,x+w/2,outer,inner);
      const span=door[0]===-93?10:4.25;
      piece(x-w/2,door[0]-span,inner,z-depth);
      piece(door[0]+span,x+w/2,inner,z-depth);
    }
    if(door){
      split(wall,2.12,4.24,W,depth,W===65.5?0xb5513f:red);
      split(wall,11.93,15.38,W,depth,W===65.5?0xb5513f:red);
    }else wall.box(x,9.87,z-depth/2,W,19.5,depth,W===65.5?0xb5513f:red);
    const main=W===65.5;
    if(main)split(s,.722,1.384,W+.28,depth+.35,0xa59d91);
    else split(s,1.1,1.98,W+.28,depth+.35,taupe);
    for(const [y,h,dx,c] of [[2.08,.22,.52,granite],[6.64,.19,.51,granite],[7.08,.37,.65,light],[7.45,.15,.5,granite],[12.22,.23,.52,granite],[12.72,.17,.49,granite],[17.91,.31,.52,granite],[18.52,.21,.55,taupe],[18.92,.46,.86,granite],[19.38,.51,1.14,zinc]]){
      split(s,main&&y===2.08?1.441:y,h,W+dx,depth+dx,c);
    }
    for(const d of [-1,1]){
      const v=x+d*(W/2-.60);
      s.box(v,9.72,z+.11,1.07,18.51,.38,darkRed);
      s.box(v,9.72,z+.23,.83,18.52,.32,red);
      for(const y of [1.79,6.98,12.37,18.32])s.box(v,y,z+.34,1.21,.61,.42,granite);
      for(let i=0;i<13;i++)s.panel(v,2.57+i*1.21,z+.413,.74,.39,granite);
    }
    for(let k=0;k<W/1.08-1;k++)s.panel(x-W/2+.64+k*1.08,18.37,z+.34,.36,.42,granite);
    for(const side of [-1,1]){
      for(let floor=0;floor<3;floor++)for(let j=0;j<4;j++){
        const y=[4.23,9.81,15.22][floor], zz=z-2.85-j*4.52;
        s.box(x+side*(W/2+.03),y,zz,.17,3.86,2.15,granite);
        s.box(x+side*(W/2+.13),y,zz,.11,3.45,1.86,black);
        s.box(x+side*(W/2+.21),y,zz,.05,3.42,.14,zinc);
      }
    }
    if(door){
      const lining=door[0]===-93?.15:.4;
      for(const i of [-1,1]){
        const jamb=door[0]+i*(door[1]/2-lining/2+.025);
        s.box(jamb,2.155,z-.14,lining+.04,4.27,.93,0x817568);
        s.box(jamb,2.14,z+.33,lining+.08,4.28,.094,0xd5c9b6);
      }
      s.box(door[0],4.129,z-.095,door[1],.29,.88,0x887c6b);
      obstacle((u+x-W/2)/2,z-depth/2,u-x+W/2,depth);
      obstacle((U+x+W/2)/2,z-depth/2,x+W/2-U,depth);
      obstacle(door[0],z-depth/2-2,door[1],depth-4);
    }else obstacle(x,z-depth/2,W,depth);
  }
  // The long front bays between the imperial pavilion and rotundas.
  // Rectangular woodwork at each storey, not three stacked Roman arches.
  function wingBay(x,z,W,level,variation){
    const stone=0xe9dbc7,base=[1.73,7.81,13.59][level],height=[3.65,3.51,2.12][level];
    const y=base+height/2,top=base+height,r=W/2,t=level===2?.105:.138;
    const glass=hue(0x495960,variation*.26+.87);
    s.box(x,y,z+.071,W+.35,height+.21,.139,0x68372d);
    w.panel(x,y,z+.147,W,height,glass);
    w.panel(x,y+height*.313,z+.152,W,height*.353,hue(glass,1.4));
    for(const direction of [-1,1]){
      s.box(x+direction*(r+.05),y,z+.203,t,height+.19,.188,stone);
      s.panel(x+direction*(r-.044),y,z+.174,.058,height,0xfff2d9);
      s.box(x+direction*(r+.07),top-.125,z+.23,.261,.24,.235,stone);
    }
    s.box(x,y,z+.194,.081,height,.073,stone);
    const rails=level===2?[.29,.72]:[.18,.35,.53,.72,.87];
    for(const v of rails)s.panel(x,base+height*v,z+.222,W,v===.72?.088:.039,0xeaddc5);
    s.box(x,base-.09,z+.2,W+.47,.17,.415,stone);
    s.panel(x,base-.21,z+.04,W+.56,.102,0x642f28);
    s.box(x,top+.048,z+.203,W+.47,.169,.4,0xc7b79f);
    s.box(x,top+.16,z+.226,W+.62,.093,.475,stone);
    if(level===1){
      const r=W*.58;
      s.tri([x-r,top+.19,z+.298],[x,top+.51,z+.298],[x+r,top+.19,z+.298],stone);
      for(const side of [-1,1]){
        s.beam([x,top+.527,z+.30],[x+side*r,top+.24,z+.30],.068,light,4);
        s.box(x+side*(r-.107),base-.32,z+.224,.243,.32,.25,0xb8a68a)
      }
    }
  }
  function wingTower(x,z,values){
    const Z=z+1.42;
    wall.box(x,9.63,Z-2.5,5.46,19.26,5,0xb5513f);
    block(x,Z-2.5,5.46,5);
    s.box(x,.81,Z-.07,5.82,1.46,.65,0xa59d91);
    for(let floor=0;floor<3;floor++){
      for(const d of [-1,1])wingBay(x+d*1.05,Z,1.28,floor,values[floor]);
      for(let j=0;j<6;j++){
        const y=[1.97,7.86,13.26][floor]+j*.77;
        for(const d of [-1,1])s.box(x+d*2.391,y,Z-.451,.7,.21,1.42,0xe4d8bc);
      }
    }
    for(const y of [1.46,6.66,7.06,12.34,17.67,18.27])s.box(x,y,Z-.25,5.75,.236,1.17,granite);
    s.box(x,19.79,Z-2.61,5.67,3.25,5.76,0xe6d8be);
    for(let j=-2;j<=2;j++){
      s.box(x+j*.98,19.73,Z+.339,.5,1.49,.155,0x8e806a);
      w.panel(x+j*.98,19.78,Z+.433,.36,1.27,0x35414b);
      s.box(x+j*.98,18.91,Z+.38,.64,.13,.28,light)
    }
    for(const [y,W,c] of [[20.81,5.79,granite],[21.17,6.15,0x9b826a],[21.44,6.69,slate]]){
      s.box(x,y,Z-2.61,W,.28,6.41,c)
    }
    hip(x,21.56,Z-2.61,6.83,6.95,3.25,.61,0x39434d);
    s.beam([x,24.7,Z-2.61],[x,25.6,Z-2.61],.54,slate,8,.212);
    s.beam([x,25.48,Z-2.61],[x,27.5,Z-2.61],.081,0x393d41,6,.035)
  }
  function wing(x,width,count,z){
    const long=Math.abs(x)===48,door=real&&x===-48;
    masonryBand(x,width,z,block,door?[-23.5,3.85]:null);
    hip(x,19.52,z-9.5,width+1.57,20.33,3.98,width-6);
    const step=(width-2.13)/count,side=Math.sign(x);
    for(let j=0;j<count;j++){
      const u=x+(j-(count-1)*.5)*step,entry=door&&Math.abs(u+23.5)<3.1;
      if(!long){
        pane(u,2.34,z,1.92,3.2,true);
        pane(u,7.94,z,2.02,3.67,false);
        pane(u,13.39,z,1.92,3.27,true);
        continue
      }
      const values=[entry ? .5 : rand(),rand(),rand()];
      const tower=Math.abs(Math.abs(u)-41.21)<1;
      if(tower){wingTower(u,z,values);continue}
      // Split each limestone course around the recessed window reveal.
      for(let i=0;i<7;i++){
        const y=2.06+.672*i;
        if(entry){
          if(y>5.61)s.box(u,y,z+.091,step,.148,.179,0xe7d8c0);
          else for(const side of [-1,1]){
            const edge=u+side*step/2,stop=-23.5+side*(y<3.25?1.87:1.76);
            if((edge-stop)*side>0)s.box((edge+stop)/2,y,z+.074,Math.abs(edge-stop),.143,.162,0xe6d9c2)
          }
          continue
        }
        if(y>5.72){s.box(u,y,z+.081,step,.141,.172,0xe6d9c2);continue}
        const half=(step-2.23)/2;
        for(const d of [-1,1])s.box(u+d*(step-half)*.5,y,z+.081,half,.141,.172,0xe6d9c2)
      }
      if(!entry)wingBay(u,z,1.96,0,values[0]);
      wingBay(u,z,1.86,1,values[1]);
      wingBay(u,z,1.99,2,values[2]);
      const v=u+side*step/2;
      if(Math.abs(v)<79.8&&Math.abs(Math.abs(v)-41.21)>3){
        s.box(v,12.53,z+.122,.93,10.57,.29,0x863a30);
        s.box(v,12.51,z+.267,.558,9.84,.209,granite);
        for(const h of [7.76,11.94,17.21])s.box(v,h,z+.268,.801,.304,.375,light);
      }
      if(j%3===1){
        s.box(u,20.32,z-2.31,2.12,1.71,2.68,zinc);
        roundel(u,20.53,z-.946,.688);
        s.box(u,21.26,z-2.31,2.31,.27,2.82,slate)
      }
    }
  }
  // South wing and low circular end. Elevation and roof references:
  // https://www.kajima.co.jp/tech/tokyo_station/album/
  // https://kyouka3kodemari55.blog.fc2.com/blog-entry-2.html
  // Only this wing turns with the street. The dome, entrance and the rest
  // of the station keep their world coordinates. The rotunda is circular,
  // so lengthen the row of bays between the two instead of shearing it.
  function southWing(){
    const oldSeed=seed;
    const cx=126.04, cz=-228, rx=132.85-cx, R=rx*scale;
    const batches=[s,w,wall],startAt=batches.map(m=>m.pos.length);
    // Approximate centreline in metres from the back of the south dome to
    // the rotunda. The west face stays clear of the tactile strip and curb.
    const X=161,Z=144,run=X-132,rise=Z-106.25,L=Math.hypot(run,rise);
    const dx=run/L,dz=rise/L;
    const a=real?cx-L/scale:105.35,b=123.75,x=(a+b)/2,z=front+(real?-.68:.5);
    const bays=real?11:5;
    // Intersect each rotated footprint with horizontal strips. One large
    // axis-aligned bounding box would also block the diagonal pavement.
    function footprint(u,v,width,depth){
      if(!real)return block(u,v,width,depth);
      const low=(u-width/2-cx)*scale,high=low+width*scale;
      const left=cz-v-depth/2,right=left+depth;
      const south=high*dz-left*dx;
      for(let n=low*dz-right*dx;n<south;n+=.25){
        const end=Math.min(n+.25,south);
        const l=Math.max((low-end*dz)/dx,(left+n*dx)/dz);
        const r=Math.min((high-n*dz)/dx,(right+end*dx)/dz);
        if(r>l)register(X+(l+r)/2,Z+(n+end)/2,r-l,end-n);
      }
    }
    masonryBand(x,b-a,z,footprint);
    hip(x,19.52,cz,b-a+1.03,20.2,4.13,b-a-5);
    // Finely divided sashes with stone lintels and a shaded reveal.
    // Express the tangent and depth in metres to avoid stretching on the curve.
    function bay(X,Z,angle,y,h,width,detail){
      const p=(u,v,d)=>[X+(u*cos(angle)+d*sin(angle))/scale,v,Z-u*sin(angle)+d*cos(angle)];
      const panel=(u,v,d,l,H,c,mesh=s)=>mesh.quad(p(u-l/2,v-H/2,d),p(u+l/2,v-H/2,d),p(u+l/2,v+H/2,d),p(u-l/2,v+H/2,d),c);
      panel(0,y,.026,width+.56,h+.48,darkRed);
      panel(0,y,.05,width+.36,h+.28,granite);
      panel(0,y,.08,width+.08,h+.07,black);
      panel(0,y,.1,width,h,0x314456,w);
      panel(0,y+h*.24,.11,width,h*.46,0x557084,w);
      panel(0,y,.119,.085,h,granite);
      for(let j=-1;j<=1;j++)panel(0,y+h*j/4,.128,width,.065,granite);
      panel(0,y-h/2-.16,.15,width+.63,.17,light);
      if(detail){
        panel(0,y+h/2+.15,.16,width+.76,.17,light);
        s.tri(p(-width*.61,y+h/2+.22,.154),p(width*.61,y+h/2+.22,.154),p(0,y+h/2+.6,.154),granite);
      }else panel(0,y+h/2+.18,.151,.36,.41,light);
    }
    for(let j=0;j<bays;j++){
      const u=real?a+(j+.5)*(118.8-a)/bays:a+1.83+j*2.90;
      for(const [y,h] of [[4.23,3.19],[9.81,3.47],[15.21,3.21]])bay(u,z,0,y,h,1.66,y>5);
      s.box(u+1.45,12.56,z+.27,.32,10.56,.45,granite);
      s.box(u,20.78,z-2.54,1.74,1.65,2.92,zinc);
      s.panel(u,20.62,z-1.067,1.09,1.05,black);
      hip(u,21.53,z-2.54,2.11,3.11,.61,.6);
    }
    // Corner tower with a bell-shaped ridge, paired oculi and a finial.
    const tower=121.38,face=z+1.38;
    wall.box(tower,10.1,face-2.91,5.24,20,5.82,0x9f452e);
    footprint(tower,face-2.91,5.24,5.82);
    for(const [y,h] of [[.81,1.44],[2,.26],[3,.16],[4.15,.16],[5.31,.16],[6.76,.3],[7.3,.22],[12.44,.23],[15.87,.24],[16.74,.2],[17.71,.19],[18.32,.21],[19.32,.47],[19.91,.48]]){
      s.box(tower,y,face-2.91,5.41,h,5.98,y<1?taupe:granite);
    }
    for(const d of [-1,1]){
      for(const [y,h] of [[4.18,3.3],[9.81,3.26],[14.36,2.2],[17.61,1.48]]){
        bay(tower+d*1.13,face+.09,0,y,h,1.38,y===14.36);
        bay(tower+2.7,face-2.91+d*1.31,tau/4,y,h,1.38,y===14.36);
      }
    }
    const tc=face-2.91;
    s.box(tower,20.25,tc,5.99,.31,6.65,slate);
    const edge=(i,h,r)=>[tower+(i<2?-r:r),h,tc+((i+1)%4<2?-r:r)];
    for(let i=0;i<4;i++){
      for(const [h,H,r,l] of [[20.4,21.8,3,1.63],[21.8,23.06,1.63,.97],[23.06,24.7,.97,.57]]){
        s.quad(edge(i,h,r),edge((i+1)%4,h,r),edge((i+1)%4,H,l),edge(i,H,l),zinc);
        s.beam(edge(i,h,r),edge(i,H,l),.078,trim,4);
      }
    }
    roundel(tower,21.62,tc+2.53,.6);
    s.beam([tower,24.64,tc],[tower,25.46,tc],.69,slate,10,.17);
    s.beam([tower,25.42,tc],[tower,26.79,tc],.078,trim,6,.025);
    // Two ranks of high windows under the flared eaves. Geometry follows
    // the same circular plan as the narrow collision strips.
    const pt=(t,y,r)=>[cx+r*sin(t)/scale,y,cz+r*cos(t)];
    const strip=(i,N,h,H,r,l,c,m=s)=>{
      const A=tau*i/N,B=tau*(i+1)/N;
      m.quad(pt(A,h,r),pt(B,h,r),pt(B,H,l),pt(A,H,l),c);
    };
    wall.box((b+cx)/2,7.3,cz,cx-b,14.4,R*2,red);
    footprint((b+cx)/2,cz,cx-b,2*R);
    if(real){
      // The inner semicircle lies within the straight wing. Slice the
      // circle directly in world coordinates, independent of its rotation.
      for(let j=-32;j<32;j++){
        const r=R*Math.sqrt(1-(Math.min(Math.abs(j),Math.abs(j+1))/32)**2);
        register(X,Z+R*(j+.5)/32,2*r,R/32);
      }
    }else for(let j=0;j<18;j++)block(cx+rx*(j+.5)/18,cz,rx/18,2*R*Math.sqrt(1-(j/18)**2));
    for(let j=0;j<30;j++)strip(j,60,.11,14.53,R,R,0xae5137,wall);
    for(const [y,h] of [[.76,1.33],[1.55,.24],[2.36,.21],[3.47,.17],[4.6,.17],[5.73,.17],[6.76,.34],[7.46,.24],[12.98,.21],[14.19,.32]]){
      const c=y<1?taupe:granite;
      s.box((b+cx)/2,y,cz,cx-b,h,2*R+.137,c);
      for(let j=0;j<30;j++)strip(j,60,y-h/2,y+h/2,R+.07,R+.07,c);
    }
    for(let j=0;j<=8;j++){
      const t=j*tau/16,[X,,Z]=pt(t,0,R+.083);
      bay(X,Z,t,4.11,3.73,1.51,false);
      bay(X,Z,t,10.04,3.83,1.61,true);
      if(j===8)continue;
      const A=t+tau/32;
      for(const [y,h,r,c] of [[1.45,13.62,.44,0x94402d],[1.92,12.97,.36,0xb45639],[11.82,13.43,.28,granite],[12.93,13.19,.52,light]]){
        const P=(u,v)=>pt(A+u/R,v,R+(c===granite?.32:h>13.4?.24:.29));
        s.quad(P(-r,y),P(r,y),P(r,h),P(-r,h),c);
      }
    }
    // Swept apron and ribbed copper cupola.
    const profile=[[14.34,R+.74,slate],[14.61,R+.79,slate],[14.97,R+.18,zinc],[15.7,R-.75,zinc],[16.8,4.84,zinc],[17.06,4.56,slate],[17.29,4.58,0x55332c],[17.96,4.7,0x533530],[18.64,4.58,0x694741],[19.42,4.06,0x775249],[20.17,3.12,0x79574f],[20.86,1.73,0x705048],[21.37,.48,0x654944],[22.22,.14,slate]];
    for(let i=0;i<48;i++)for(let k=1;k<profile.length;k++){
      const [y,r]=profile[k-1],[h,l,c]=profile[k];
      strip(i,48,y,h,r,l,c);
      if(!(i%2))s.beam(pt(tau*i/48,y,r),pt(tau*i/48,h,l),.053,k<6?trim:0x392929,3);
    }
    s.beam([cx,22.14,cz],[cx,23.02,cz],.13,slate,8,.04);
    for(let j=0;j<bays;j++)for(const [y,h] of [[4.23,3.19],[9.81,3.47],[15.21,3.21]])
      bay(a+(j+.5)*(b-a)/bays,z-19,tau/2,y,h,1.62,y>5);
    if(real)batches.forEach((m,i)=>{
      for(let j=startAt[i];j<m.pos.length;j+=3){
        const along=(m.pos[j]-cx)*scale,across=cz-m.pos[j+2];
        m.pos[j]=(Z+along*dz-across*dx-tz)/scale;
        m.pos[j+2]=tx-219-(X+along*dx+across*dz);
      }
    });
    // These windows belong to the unrotated part along the railway.
    for(const [start,end,Z,n] of [[15.25,80.75,front-19,14],[80.5,105.5,-233.11,5]]){
      for(let j=0;j<n;j++)for(const [y,h] of [[4.23,3.19],[9.81,3.47],[15.21,3.21]]){
        if(start===80.5&&y<7)continue;
        bay(start+(j+.5)*(end-start)/n,Z,tau/2,y,h,1.62,y>5);
      }
    }
    // Preserve the random sequence of the rest of the city.
    seed=oldSeed;
    for(let i=0;i<18;i++)rand();
  }
  // Public Central Gate, immediately north of the central royal entrance.
  // JR East station plan and photos: https://www.jreast.co.jp/estation/stations/1039.html
  // https://www.ekimeguri.com/lines/jr-e/sobu/1.html (small grey arch canopy).
  function centralEntrance(){
    const x=-23.5,z=front,t=1/scale;
    // The little arch at the public door is lower and much narrower than
    // the imperial porch. Hoop positions are in world metres like the room.
    const p=(a,r,d)=>[x+t*r*cos(a),3+r*sin(a),z+d],ivory=0xf2eee1;
    const N=28;
    for(let j=0;j<N;j++){
      const a=j*Math.PI/N,b=(j+1)*Math.PI/N;
      s.quad(p(a,1.83,.02),p(b,1.83,.02),p(b,1.83,3.3),p(a,1.83,3.3),0xabb4b6);
      s.quad(p(a,1.775,.02),p(b,1.775,.02),p(b,1.775,3.3),p(a,1.775,3.3),0x788285);
      for(const d of [.52,1.86,3.18]){
        s.quad(p(a,1.81,d),p(b,1.81,d),p(b,1.59,d),p(a,1.59,d),ivory);
        s.quad(p(a,1.59,d-.155),p(b,1.59,d-.155),p(b,1.59,d),p(a,1.59,d),0xd6d4c8);
      }
      for(const [r,R,d,c] of [[2.19,1.92,.345,granite],[1.92,1.51,.358,0x51443a],[1.89,1.78,3.314,slate],[1.78,1.7,3.32,ivory],[1.7,1.59,3.334,0x59584f],[1.59,1.53,3.35,ivory],[1.31,1.23,.62,0xeae4d7],[1.23,0,.634,0x194830]]){
        s.quad(p(a,r,d),p(b,r,d),p(b,R,d),p(a,R,d),c)
      }
    }
    for(const side of [-1,1]){
      const u=x+side*t*1.8;
      for(const d of [.6,3.1]){
        s.box(u,1.5,z+d,.155*t,3,.155,ivory);
        s.box(u,.13,z+d,.187*t,.26,.187,0x9ca6a7);
        s.box(u,2.87,z+d,.26*t,.16,.21,0xbec7c6);
        block(u,z+d,.19*t,.19)
      }
      s.box(u,2.98,z+1.65,.19*t,.17,3.32,ivory);
      s.box(u+side*.12,3.11,z+1.74,.48,.111,3.44,0xe8e7de);
      s.box(x+side*1.744,3.295,z+.228,.69,.183,.42,granite)
    }
    // Small green round-headed panel is recessed at the inner arch.
    // Small downlights set into the vault and a strip on each springing.
    for(const d of [1.08,2.48]){
      s.beam([x,4.78,z+d],[x,4.701,z+d],.105,0x424748,12);
      w.box(x,4.697,z+d,.127,.022,.142,0xfff9df)
    }
    for(const side of [-1,1]){
      w.box(x+side*1.41,3.236,z+1.89,.07,.077,2.86,0xffedc5);
      for(const d of [.6,3.1])for(const y of [.27,2.53,2.84])
        s.box(x+side*t*1.8,y,z+d,.2,.068,.237,y===.27?0x756c61:0xeae4cd);
    }
    const name=texture(768,260,(g,W,H)=>{
      g.fillStyle='#18442e';g.fillRect(0,0,W,H);g.fillStyle='#fffef1';g.textAlign='center';
      g.font='italic bold 66px sans-serif';g.fillText('JR',W/2,63);
      g.font='bold 77px "Noto Sans CJK JP",sans-serif';g.fillText('丸の内中央口',W/2,148);
      g.font='44px sans-serif';g.fillText('Marunouchi Central Entrance',W/2,201,W*.96);
      g.font='32px "Noto Sans CJK JP",sans-serif';g.fillText('丸之内中央入口    마루노우치 중앙 입구',W/2,246,W*.92);
    });
    const label=new T.Mesh(new T.PlaneGeometry(1.94*t,.653),new T.MeshBasicMaterial({map:name}));
    label.position.set(x,3.391,z+.661);scene.add(label);
    s.box(x,3.019,z+.585,3.36,.085,.18,0x757067);
    // Recess and continuous right-hand guide path, across the grate.
    s.box(x,.052,z+1.57,3.26,.128,3.24,0xaba9a3);
    // Bevel the change to the paving instead of a raised, blunt edge.
    s.quad([x-1.63,.116,z+3.19],[x+1.63,.116,z+3.19],[x+1.63,.006,z+3.96],[x-1.63,.006,z+3.96],0xaeaaa4);
    for(let i=0;i<5;i++)s.box(x,.118,z+.21+i*.17,3.55*t,.02,.052,0x626466);
    const guideY=d=>.135-.11*Math.max(0,Math.min(1,(d-3.19)/.77));
    const guide=(d,j,y=0)=>[x+(1.24+j)*t,guideY(d)+y,z+d];
    for(const [a,b] of [[-.01,3.19],[3.19,3.96],[3.96,7]]){
      w.quad(guide(a,-.154),guide(a,.154),guide(b,.154),guide(b,-.154),0xd4aa3b);
    }
    for(let i=0;i<23;i++)for(const j of [-1.5,-.5,.5,1.5]){
      s.box(x+(1.24+j*.07)*t,.146,z+.16+i*7/23,.032*t,.018,.253,0xffdb78)
    }
  }
  function entrance(x,z,width){
    const kw=width/3;
    for(let k=-1;k<=1;k++){
      const u=x+kw*k;
      if(!(real&&x===-93&&k===0))s.panel(u,2.24,z+.38,kw-.21,4.26,black);
      arch(u,4.26,z+.38,(kw-.21)/2,black);
      arch(u,4.22,z+.43,kw/2,granite,.23);
      for(let j=-1;j<=1;j++){
        if(!(real&&x===-93&&k===0))w.panel(u+j*kw*.237,2.11,z+.415,kw*.211,3.34,j===0?0x17242d:0x29424e);
        if(!(real&&x===-93&&k===0))s.panel(u+j*kw*.237,3.53,z+.45,kw*.223,.079,gold);
      }
    }
    const half=width*.5;
    for(let i=0;i<4;i++){
      const u=x-half+kw*i;
      s.box(u,3.12,z+1.66,.71,6.04,.72,granite);
      s.box(u,.66,z+1.66,1.01,1.21,1.12,taupe);
      s.box(u,1.28,z+1.66,1.08,.24,1.12,light);
      s.box(u,5.82,z+1.66,1.14,.58,1.18,granite);
      s.box(u,6.09,z+1.66,1.45,.21,1.39,light);
    }
    s.box(x,6.23,z+1.21,width+2.12,.44,2.61,slate);
    s.box(x,6.56,z+1.21,width+2.42,.34,2.74,trim);
    s.box(x,6.76,z+1.21,width+2.51,.105,2.79,granite);
    if(x===93||real&&x===-93){
      for(let i=0;i<4;i++)block(x-half+kw*i,z+1.66,1.01,1.12);
      if(x===93)block(x,z+.19,width,.38);
      else for(const side of [-1,1])block(x+side*(width+kw)/4,z+.19,(width-kw)/2,.38);
      const sign=texture(960,144,(g,W,H)=>{
        g.fillStyle='#242c2f';g.fillRect(0,0,W,H);
        g.fillStyle='#fffef1';g.textAlign='center';g.font='bold 70px "Noto Sans CJK JP",sans-serif';
        g.fillText(x<0?'丸の内北口':'丸の内南口',W/2,72);
        g.font='37px sans-serif';g.fillText(x<0?'Marunouchi North Exit':'Marunouchi South Exit',W/2,121);
      });
      const panel=new T.Mesh(new T.PlaneGeometry(5.3,.93),new T.MeshBasicMaterial({map:sign}));
      panel.position.set(x,x<0?4.68:5.52,z+2.39);scene.add(panel);
    }else block(x,z+1,width+1,2.21);
  }
  function dome(x){
    const z=-214.11, center=z-11.2;
    masonryBand(x,25,z,block,real&&x===-93?[x,3.62]:null);
    for(let i=-2;i<=2;i++){
      const u=x+i*4.46;
      if(Math.abs(i)===2)pane(u,2.13,z,2.03,3.47,true);
      pane(u,7.71,z,2.22,3.48,true);
      pane(u,13.16,z,2.2,3.37,true);
      if(i!==2) {
        s.box(u+2.23,12.43,z+.176,.83,10.84,.49,granite);
        s.box(u+2.23,12.42,z+.273,.62,10.17,.34,light);
      }
    }
    entrance(x,z,12);
    if(!real||x!==-93)hip(x,19.56,center,26,23,2.1,4,zinc);
    const shape=[[19.34,12.6,zinc],[19.99,13.3,granite],[20.32,13.6,slate],[20.75,12.94,trim],
      [21.11,12.64,zinc],[23.6,12.21,slate],[25.74,11.38,zinc],[27.57,10.18,slate],
      [29.10,8.76,zinc],[30.38,6.7,zinc],[31.15,4.38,trim],[31.52,2.23,slate],[32.08,2.07,zinc]];
    const ring=(i,t)=>[x+shape[i][1]*sin(t),shape[i][0],center+shape[i][1]*cos(t)];
    for(let j=0;j<16;j++){
      const a=tau*(j-.5)/16,b=a+tau/16;
      for(let k=1;k<shape.length;k++){
        s.quad(ring(k-1,a),ring(k-1,b),ring(k,b),ring(k,a),shape[k][2]);
        if(k>=4)s.beam(ring(k-1,a),ring(k,a),j%2?.129:.073,j%2?0x9caeb0:trim,4);
      }
    }
    for(let j=-2;j<=2;j++){
      const a=j*.565, u=x+11.42*sin(a), f=center+11.42*cos(a);
      s.box(u,23.29,f,2.19,3.13,2.64,slate);
      roundel(u,23.46,f+1.342,1.015);
      s.box(u,25.01,f,2.48,.26,2.86,trim);
      hip(u,25.13,f,2.59,2.9,.934,1,zinc);
    }
    s.beam([x,31.93,center],[x,33.11,center],1.93,granite,12);
    s.beam([x,33.08,center],[x,34.7,center],2.18,slate,12,.16);
    s.beam([x,34.53,center],[x,37.28,center],.153,trim,6,.061);
    for(let i=0;i<8;i++){
      const a=tau*i/8;s.beam([x+1.94*cos(a),31.97,center+1.94*sin(a)],[x+1.94*cos(a),33.06,center+1.94*sin(a)],.144,zinc,4);
    }
    for(const sign of [-1,1]){
      const u=x+sign*11.63;
      s.box(u,20.84,z-1.32,1.75,3.27,1.81,granite);
      s.box(u,22.49,z-1.32,2.02,.43,2.02,light);
      s.beam([u,22.69,z-1.32],[u,25.84,z-1.32],1.28,slate,4,.03);
    }
  }
  wall.box(0,8.96,front-8,33,17.8,15,red);
  for(const sign of [-1,1]){
    wing(48*sign,65.5,14,front);if(sign===1)southWing();else wing(sign*119.1,27.5,6,front+.5);
    dome(sign*93);
    for(let i=0;i<6;i++)rand();
    for(const p of [122.24]){
      if(sign===1&&p===122.24){for(let i=0;i<3;i++)rand();continue}
      const x=p*sign,z=front+1.08;
      wall.box(x,9.74,z-1.58,5.48,19.23,3.16,red);
      block(x,z-1.58,5.48,3.16);
      for(const f of [4.69,9.67,14.78])pane(x,f-1.79,z,2.59,3.26,true);
      for(const f of [2.03,7.08,12.28,18.88])s.box(x,f,z-.66,5.77,.42,1.72,granite);
      s.box(x,19.71,z-1.67,5.98,.43,4.87,zinc);
      hip(x,19.87,z-1.67,6.44,5.13,2.87,2);
    }
  }
  stationPavilion({s,w,wall,block,hip,arch,roundel,scene,texture});
  // Preserve the seeded sequence used by the landscape after the station.
  for(let i=0;i<18;i++)rand();
  if(real){centralEntrance();stationThresholds(world)}
  if(real)stationViaduct(world,register);
  else for(let j=0;j<4;j++){
    const z=-246-j*8.77;
    s.box(0,12.62,z,323,1.57,7.81,0x8b9999);
    hip(0,13.4,z,324,8.01,1.71,321,0x667680);
    for(let k=-12;k<=12;k++)s.box(k*13,6.52,z,.6,13,.6,0x718187);
  }
  masonry.mesh('Tokyo Station • red brick',brick);
  station.mesh('Tokyo Station • masonry and zinc');
  windows.mesh('Tokyo Station • glass',null,true);

  // Imperial Palace. The western horizon is kept open over the water.
  scene=new T.Group();scene.rotation.y=Math.PI;scene.position.set(real?-52:0,0,real?294:180);
  scene.scale.z=real?2.085:1.82;world.add(scene);
  // Project the masonry along the horizontal axis of *each* face. The
  // thickness of a battered wall must not shear the joints on the face.
  class Rampart extends Batch {
    quad(a,b,c,d,tint){
      const end=this.uv.length;
      super.quad(a,b,c,d,tint);
      const longZ=Math.abs(a[2]-b[2])>Math.abs(a[0]-b[0]);
      const roof=a[1]===c[1];
      let i=end;
      for(const p of [a,b,c,a,c,d]){
        const z=p[2]*scene.scale.z;
        this.uv[i++]=(longZ?z:p[0])/this.tile;
        this.uv[i++]=(roof?(longZ?p[0]:z):p[1])/this.tile
      }
    }
  }
  const Yw=-1.12, rail=new Batch(), garden=new Batch(), stone=new Rampart(8.4);
  const guard=0x41483e;
  rail.box(196.18,-.62,0,.44,1.62,451,0x726f62);
  rail.box(196.05,.195,0,.68,.29,451,0xb0ada0);
  for(let j=-55;j<=55;j++){
    const z=j*4;
    rail.box(196.09,.84,z,.33,1.12,.33,0x8d8e82);
    rail.box(196.09,1.42,z,.4,.11,.41,0xb2b4a5);
  }
  for(let i=0;i<3;i++)rail.beam([196.1,.552+i*.338,-225],[196.1,.552+i*.338,225],i===2?.055:.034,guard,6);
  rail.mesh('Moat railing');
  const stoneTex=texture(512,512,(g,W,H)=>{
    g.fillStyle='#3f4746';g.fillRect(0,0,W,H);
    for(let j=0;j<10;j++){
      let x=-70;
      while(x<512){
        const d=53+rand()*57, y=j*51.2, a=rand()*11;
        const q=135+Math.floor(rand()*80);
        g.fillStyle='rgb('+q+','+(q-3)+','+(q-12)+')';
        g.beginPath();g.moveTo(x+1,y+6);g.lineTo(x+4+a,y+.8);
        g.lineTo(x+d-8,y+1);g.lineTo(x+d-1,y+9);
        g.lineTo(x+d-2,y+43);g.lineTo(x+d-5-a,y+50);
        g.lineTo(x+4,y+50);g.lineTo(x+2,y+42);g.closePath();g.fill();
        g.fillStyle='rgba(255,255,229,.15)';g.fillRect(x+a+4,y+1,d-a-12,2.2);
        x+=d;
      }
    }
    for(let i=0;i<12000;i++){
      g.fillStyle=rand()<.5?'rgba(255,255,242,.14)':'rgba(15,27,28,.19)';
      g.fillRect(rand()*W,rand()*H,rand()*4,.6+rand()*1.5);
    }
  },true);
  // End this bank at the turn into Wadakura moat (world z=-176).
  const edge=real?470/2.085:235;
  stone.quad([231,Yw,-235],[231,Yw,edge],[234,4.63,edge],[234,4.63,-235],0xa9b2a4);
  garden.box(262,4.42,(edge-235)/2,56,.46,235+edge,0x598248);
  garden.box(234.35,4.76,(edge-235)/2,1.06,.28,235+edge,0x728d3e);
  // Babasaki moat faces the garden across the water, without a corner turret.
  const poly=new T.IcosahedronGeometry(1,0), unit=poly.getAttribute('position');
  const greens=[0x365f3d,0x446e3a,0x557e35,0x457449,0x356043,0x295641];
  function tuft(x,y,z,a,b,d,color){
    const pt=i=>[x+unit.getX(i)*a,y+unit.getY(i)*b,z+unit.getZ(i)*d];
    for(let i=0;i<unit.count;i+=3) {
      const hi=(unit.getY(i)+unit.getY(i+1)+unit.getY(i+2))/3;
      garden.tri(pt(i),pt(i+1),pt(i+2),hue(color,.71+rand()*.32+hi*.32));
    }
  }
  function pine(x,z,h){
    const y=4.58;
    const skew=rand()*1.24-.62;
    const trunk=0x554f40;
    garden.beam([x,y,z],[x+skew,y+h,z+.63],.31,trunk,6,.085);
    for(let i=0;i<5;i++){
      const ang=i*2.4,side=i===4?.15:(.22+rand()*.18)*h;
      const xx=x+cos(ang)*side+skew,zz=z+sin(ang)*side+.44,yy=y+h*(.49+i*.128);
      garden.beam([x+skew*.5,yy-h*.17,z+.25],[xx,yy,zz],.125,trunk,4,.05);
      const green=greens[Math.floor(rand()*greens.length)];
      tuft(xx,yy,zz,h*.32,h*.167,h*.31,green);
      tuft(xx-.78,yy+.37,zz-.85,h*.21,h*.128,h*.25,hue(green,1.12));
    }
  }
  // The old overhanging tufts spanned the bend. The last ~40 m are
  // planted on the return by wadakuraMoat, at the scale of the wall.
  for(let j=-228;j<=(real?205:228);j+=7.95){
    pine(237.6+rand()*4,j+rand()*1.74,4.31+rand()*5.33);
    for(let k=0;k<2;k++){
      const h=5.8+rand()*6.13;
      tuft(255+rand()*7,4.67+h*.5,j+rand()*6,10.2,h,9.8,greens[Math.floor(rand()*6)]);
    }
    for(let i=0;i<4;i++)tuft(234.4+rand()*.5,4.83,j+i*2.17,1.21,.62+rand()*.61,1.82,0x658939);
  }
  poly.dispose();
  const fort=stone.mesh('Imperial ramparts',stoneTex),trees=garden.mesh('Babasaki moat trees');
  // Draw only the opposite bank mirrored through the water level under a
  // translucent, slowly scrolling field of blue-green ripple highlights.
  const ripple=texture(512,512,(g,W,H)=>{
    g.fillStyle='#40838a';g.fillRect(0,0,W,H);
    for(let i=0;i<2700;i++){
      g.fillStyle=rand()>.78?'rgba(176,224,216,.41)':'rgba(34,81,90,.31)';
      const x=rand()*W, y=rand()*H, d=rand()*22+.4;
      g.fillRect(x,y,rand()*1.6+1,d);
      if(y+d>H)g.fillRect(x,y-H,1,d);
    }
  },true);
  ripple.repeat.set(3.9,14.8);
  const water=new T.Mesh(new T.PlaneGeometry(44,462),new T.MeshBasicMaterial({
    map:ripple,transparent:true,opacity:.68,depthWrite:true,color:0xf0ffff
  }));
  water.name='Imperial moat';water.rotation.x=-Math.PI/2;water.position.set(217,Yw,0);
  water.onBeforeRender=()=>{ripple.offset.x=(performance.now()*.000018)%1;};
  scene.add(water);
  for(const m of [fort,trees]){
    const reflection=new T.Mesh(m.geometry,new T.MeshBasicMaterial({
      color:0x829ca5,vertexColors:true,side:T.DoubleSide
    }));
    reflection.name=m.name+' • reflection';
    reflection.scale.y=-1;reflection.position.y=2*Yw;
    scene.add(reflection);
  }
}
