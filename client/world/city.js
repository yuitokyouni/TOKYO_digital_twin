import {canvasTexture} from '../render/texture.js';
import * as T from '../lib/three.js';
import {hotel} from './hotels.js';
import {metro} from './metro.js';
import {signAtlas} from './signs.js';

// Façade geometry is baked in world space and batched by district.  Only
// the glass reflection changes with the eye point.
function generator(seed){
  return () => {seed = (Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296};
}
function texture(w,h,painter,repeat=true){
  const c=document.createElement('canvas'); c.width=w;c.height=h;
  const g=c.getContext('2d'); painter(g,w,h);
  const t=canvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
  t.anisotropy=4;
  return t;
}
function reflectedCity(){
  const t=texture(1024,512,(g,w,h)=>{
    const r=generator(848), sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#408bd7');sky.addColorStop(.38,'#96cdea');
    sky.addColorStop(.62,'#f4f7f6');sky.addColorStop(1,'#495d6b');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    for(let i=0;i<21;i++){
      let x=r()*1024,y=45+r()*210,rad=24+r()*50;
      for(let j=-1;j<=1;j++){
        g.save();g.translate(x+j*1024,y);g.scale(1,.25);
        const cloud=g.createRadialGradient(0,0,0,0,0,rad*2);
        cloud.addColorStop(0,'rgba(255,255,255,.58)');cloud.addColorStop(1,'rgba(255,255,255,0)');
        g.fillStyle=cloud;g.fillRect(-rad*2,-rad*2,rad*4,rad*4);g.restore();
      }
    }
    let sun=g.createRadialGradient(407,48,2,407,48,106);
    sun.addColorStop(0,'#fffcdc');sun.addColorStop(.34,'rgba(255,247,221,0.52)');sun.addColorStop(1,'rgba(255,248,232,0)');
    g.fillStyle=sun;g.fillRect(298,0,220,160);
    for(let row=0;row<3;row++){
      let x=-20;
      while (x<w){
        const wid=24+Math.floor(r()*69),y=148+row*53+Math.floor(r()*133),p=5+Math.floor(r()*6);
        g.fillStyle=['#8aa5b5','#5d7487','#324e68'][row];g.fillRect(x,y,wid,h-y);
        g.fillRect(x+wid*.25,y-7,wid*.54,8);
        g.fillStyle='rgba(213,234,245,.16)';g.fillRect(x,y,wid*.71,h-y);
        g.fillStyle='rgba(26,42,64,.42)';g.fillRect(x,y,wid,3);
        for(let j=y+4;j<h;j+=p){
          g.fillStyle=r()>.5?'rgba(19,39,65,.2)':'rgba(224,234,235,.24)';
          g.fillRect(x,j,wid,2);
        }
        for(let k=x+4;k<x+wid;k+=6){
          g.fillStyle='rgba(14,32,49,.28)';g.fillRect(k,y,1,h-y);
        }
        x+=wid+Math.floor(r()*19);
      }
    }
    g.fillStyle='#273b50';g.fillRect(0,389,w,h-389);
    for(let i=0;i<750;i++){
      g.fillStyle=r()>.6?'#ffe6ac':'#adc1ca';g.fillRect(r()*w,376+r()*96,4,1.7);
    }
  });
  t.wrapT=T.ClampToEdgeWrapping;
  return t;
}

// A pane's alpha stores reflectivity. Each slab has an opaque base, and
// replacement painting keeps opaque metal and clear panes on one atlas.
function glassAtlas(retail){
  return texture(1024,1024,(g,w,h)=>{
    const r=generator(retail?159:12);
    function panel(x,y,b,a,c,opacity=1){
      g.clearRect(x,y,b,a);g.globalAlpha=opacity;g.fillStyle=c;g.fillRect(x,y,b,a);g.globalAlpha=1;
    }
    if(retail){
      for(let i=0;i<4;i++)for(let j=0;j<2;j++){
        const x=256*i,y=512*j;
        const grad=g.createLinearGradient(0,y,0,y+512);
        grad.addColorStop(0,'#142634');grad.addColorStop(.35,'#716359');grad.addColorStop(.64,'#43505a');grad.addColorStop(1,'#1b303d');
        panel(x,y,256,512,grad,.44);
        panel(x,y+104,256,5,'#45423f',.25);
        if(i%2===1){
          panel(x+94,y+108,92,305,j?'#bea581':'#a69479',.27);
          for(let k=0;k<11;k++) panel(x+95+8*k,y+108,3,305,'#645a50',.24);
        }else{
          panel(x+29,y+199,121,197,'#384550',.4);
          for(let k=0;k<9;k++)panel(x+29,y+201+21*k,121,2,'#a49783',.37);
          panel(x+144,y+132,74,112,'#ddd2b3',.17);
          panel(x+152,y+140,58,50,'#716e5e',.25);
        }
        panel(x,y+395,256,98,'#3b4b54',.55);
        for(let k=0;k<3;k++){
          panel(x+14+k*90,y+87,55,5,'#ffefc1',.13);
          panel(x+23+k*90,y+119,37,3,'#ffdd93',.16);
          panel(x+34+k*90,y+141,21,2,'#e8c88e',.16);
        }
        panel(x,y+248,256,4,'#ccdae0',.24);
        panel(x,y+262,256,3,'#b4cad8',.27);
        panel(x,y,256,14,'#1e2b35',.12);panel(x,y+490,256,22,'#1c2732',.12);
        panel(x,y,7,512,'#12222e',.1);panel(x+7,y,3,512,'#9da9ad',.08);
      }
      return;
    }
    for(let i=0;i<16;i++)for(let j=0;j<8;j++){
      const x=64*i,y=j*128, tone=Math.floor(39+r()*23),op=.67+r()*.31;
      const base=g.createLinearGradient(0,y,0,y+116);
      base.addColorStop(0,'rgb('+tone+','+(tone+30)+','+(tone+49)+')');
      base.addColorStop(.74,'rgb('+(tone+21)+','+(tone+52)+','+(tone+67)+')');
      base.addColorStop(1,'rgb('+(tone+5)+','+(tone+26)+','+(tone+43)+')');
      panel(x,y,64,128,base,op);
      if(r()>.73){
        const drop=10+Math.floor(r()*68);
        panel(x+2,y+7,61,drop,'#96a9b0',op*.74);
        for(let s=0;s<drop;s+=3)panel(x+2,y+7+s,61,1,'#738a94',op*.75);
      }
      if(r()>.67){
        panel(x+8,y+27,47,2,'#b4c5ba',.56);
        panel(x+14,y+36,35,1,'#b0c2bc',.5);
      }
      if(r()>.7) panel(x+36,y+13,6,83,'#354e5f',op*.84);
      panel(x,y+95,64,2,'#233d51',.35);
      panel(x,y+97,64,28,'#486574',.44);
      panel(x,y+100,64,3,'#5c798a',.5);
      panel(x,y+124,64,4,'#263d4f',.16);
      panel(x,y,64,3,'#8c9ba2',.1);
      panel(x,y+4,64,3,'#273d48',.23);
      panel(x,y,2,128,'#1d303f',.09);
      panel(x+2,y,1,128,'#a1b5bd',.11);
    }
  });
}
function curtainWall(atlas,env,retail=false){
  const mat=new T.MeshBasicMaterial({map:atlas,vertexColors:true});
  mat.userData.skyline=env;
  mat.customProgramCacheKey=()=> 'otemachi-glass-v3';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.citySky={value:env};
    shader.uniforms.isLobby={value:retail?1:0};
    const vary='varying vec3 cityPos; varying vec3 facadeN;\n';
    shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ncityPos=(modelMatrix*vec4(position,1.0)).xyz; facadeN=normal;');
    shader.fragmentShader=vary+'uniform sampler2D citySky;uniform float isLobby;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 v=normalize(cityPos-cameraPosition);
      vec3 rr=reflect(v,facadeN);
      float fres=1.0-abs(dot(v,facadeN));
      vec2 glassUV=vec2(.5+atan(rr.x,-rr.z)*.15915494, .34+.735*rr.y+min(.065,cityPos.y*.0015));
      glassUV+=vec2(.0044,.0029)*(diffuseColor.a-.71);
      vec3 reflected=texture2D(citySky,glassUV).rgb;
      float amount=diffuseColor.a*(.63+.32*fres*fres-.11*isLobby);
      diffuseColor.rgb=mix(diffuseColor.rgb,reflected,amount)+.028*diffuseColor.a;
      diffuseColor.a=1.0;
    `);
  };
  return mat;
}

const palette=new Map();
function rgb(c){
  if(!palette.has(c))palette.set(c,new T.Color(c));return palette.get(c);
}
class Batch{
  constructor(){this.p=[];this.n=[];this.c=[];this.uv=[];this.i=[]}
  face(ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz,nx,ny,nz,tint,bright=1,u=0,v=0,U=1,V=1,top=bright){
    const offset=this.p.length/3;
    this.p.push(ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz);
    this.n.push(nx,ny,nz,nx,ny,nz,nx,ny,nz,nx,ny,nz);
    this.uv.push(u,v,U,v,U,V,u,V);
    const {r,g,b}=rgb(tint);
    this.c.push(r*bright,g*bright,b*bright,r*bright,g*bright,b*bright,r*top,g*top,b*top,r*top,g*top,b*top);
    this.i.push(offset,offset+1,offset+2,offset,offset+2,offset+3);
  }
  wall(x,z,nx,nz,w,a,b,c,k=1,u=0,v=0,U=1,V=1,top=k){
    const dx=w*.5*nz,dz=-w*.5*nx;
    this.face(x-dx,a,z-dz,x+dx,a,z+dz,x+dx,b,z+dz,x-dx,b,z-dz,nx,0,nz,c,k,u,v,U,V,top);
  }
  cube(x,z,w,d,y0,y1,c,k=1){
    const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2;
    this.wall(x,r,0,1,w,y0,y1,c,k);
    this.wall(x,l,0,-1,w,y0,y1,c,k);
    this.wall(a,z,-1,0,d,y0,y1,c,k);
    this.wall(b,z,1,0,d,y0,y1,c,k);
    this.face(a,y1,r,b,y1,r,b,y1,l,a,y1,l,0,1,0,c,k);
    this.face(a,y0,l,b,y0,l,b,y0,r,a,y0,r,0,-1,0,c,k*.68);
  }
  flush(scene,mat){
    if(!this.i.length)return;
    const g=new T.BufferGeometry();
    for(const [attr,array,size] of [['position',this.p,3],['normal',this.n,3],['color',this.c,3],['uv',this.uv,2]])
      g.setAttribute(attr,new T.Float32BufferAttribute(array,size));
    g.setIndex(this.i);g.computeBoundingSphere();
    const mesh=new T.Mesh(g,mat);mesh.name='Otemachi / '+mat.name;
    scene.add(mesh);
  }
}

// clockwise outward face normal, tangent, and plane origin
function sides(x,z,w,d,callback){
  callback(0,1, x,z+d/2, w,0);
  callback(1,0, x+w/2,z, d,1);
  callback(0,-1,x,z-d/2, w,2);
  callback(-1,0,x-w/2,z, d,3);
}

// cladding, shadow reveal, glass filter, canopy highlight
const looks=[
  [0xe4e1d7,0x36495b,0xcbe0f7,0x9eabb5],
  [0x788997,0x243849,0xc7dfee,0xd2c7aa],
  [0xdacbb4,0x5b534e,0xe9edeb,0xb58b53],
  [0xaebbbf,0x274153,0xb9ebff,0xdfe2dc],
  [0xb2a185,0x263931,0xb9ebe4,0xd5ac6b],
  [0xb1b6c3,0x354155,0xceedff,0xf7f8ef],
  [0x6a727c,0x1c293d,0xb4d3f9,0xa6b1bc],
  [0xe1ddd6,0x524d49,0xcadad9,0xe4bb82]
];
import {lots} from './layout.js';
import {marunouchi} from './marunouchi.js';
export function city(scene,block){
  const rng=generator(1949),env=reflectedCity();
  const metal=new T.MeshLambertMaterial({vertexColors:true});
  const up=curtainWall(glassAtlas(false),env);
  const low=curtainWall(glassAtlas(true),env,true);
  const sign=new T.MeshBasicMaterial({map:signAtlas(texture),vertexColors:true});
  metal.name='Architecture';up.name='Curtain walls';low.name='Lobbies';sign.name='Shopfronts';
  let shell,glass,lobby,labels;
  const start=()=>{shell=new Batch();glass=new Batch();lobby=new Batch();labels=new Batch()};
  const finish=()=>{shell.flush(scene,metal);glass.flush(scene,up);lobby.flush(scene,low);labels.flush(scene,sign)};
  function band(x,z,w,d,y,t,c,ext=0,k=1){
    shell.cube(x,z,w+2*ext,d+2*ext,y,y+t,c,k);
  }
  function floorGlass(x,z,w,d,level,top,filter,far=false){
    const n=Math.max(1,Math.round((top-level)/3.8)),v=Math.floor(rng()*8)/8;
    sides(x,z,w,d,(nx,nz,px,pz,span)=>{
      const light=nx>0?.97:nz>0?1.04:nx<0?.77:.68;
      let u=Math.floor(rng()*16)/16;
      glass.wall(px,pz,nx,nz,span,level,top,filter,light*(far?.68:.61),u,v,u+Math.round(span/1.76)/16,v+n/8,light*1.06);
    });
  }
  function lobbyFloor(x,z,w,d,base,kind,primary,index){
    const [stone,dark,filter,brass]=looks[kind];
    const green=kind===4, lowTop=green?7.0:kind===3?6.0:5.62;
    band(x,z,w,d,.085,.28,dark,.05);
    band(x,z,w,d,lowTop-.2,.68,dark,.43);
    band(x,z,w,d,lowTop+.47,.21,stone,.57);
    floorGlass(x,z,w-.10,d-.10,lowTop+.63,base,filter);
    band(x,z,w,d,base-.36,.64,stone,.22);
    band(x,z,w,d,base+.27,.14,dark,.10);
    sides(x,z,w,d,(nx,nz,px,pz,span,side)=>{
      const k=nx>0||nz>0?.98:.81;
      const place=(a,t)=>[px+nx*t+nz*a,pz+nz*t-nx*a];
      const part=(a,t,W,D,y,h,c,m=1)=>{
        const [xx,zz]=place(a,t);
        shell.cube(xx,zz,nx?D:W,nx?W:D,y,y+h,c,m);
      };
      const label=(a,t,W,y,h,id)=>{
        const [xx,zz]=place(a,t);
        const u=(id%4)/4,v=1-((id>>2)+1)/12;
        labels.wall(xx,zz,nx,nz,W,y,y+h,0xffffff,1,u+.0015,v+.003,u+.2485,v+.080);
      };
      lobby.wall(px,pz,nx,nz,span,.29,lowTop,0xf1ffff,k,0,.5*(side%2),Math.round(span/2.33)/4,.5*(side%2+1));
      const times=8, step=span/times;
      const colWidth=kind===2||kind===7?1.48:green?.86:.66;
      for(let i=1;i<times;i++){
        if(i===4)continue;
        const a=-span*.5+step*i;
        part(a,.21,colWidth,.64,.16,base-.23,stone);
        part(a,.24,colWidth+.15,.74,.16,.38,dark);
        part(a,.52,colWidth+.065,.11,lowTop-.06,.32,brass);
        if(kind===3||kind===5)part(a,.534,.088,.018,.64,base-1.1,dark,.86);
      }
      for(let t of [-1,1]){
        part(t*(span/2-.29),.16,.98,.89,.16,base-.42,stone);
        part(t*step*.8,.27,.49,.78,.18,lowTop,dark);
        part(t*step*.8,.675,.085,.038,.41,lowTop-.41,brass);
        const q=t*(step*2.5);
        // Tenant signs only on the two public approaches to the podium.
        const shop=({1:15,5:side===1?17:18,7:16,8:21,9:22,10:side===3?25:24})[index];
        if(shop!==undefined&&t===(side%2?1:-1)&&[0,1,3].includes(side)){
          part(q,.32,step*2.8,.55,3.61,.19,brass);
          part(q,.56,step*2.8,.33,3.78,1.88,dark);
          label(q,.747,7.65,3.84,1.75,shop);
          part(q,.94,step*2.85,1.68,5.7,.12,brass);
        }else if((kind+side)%3===1){
          part(q,1.1,step*2.89,2.21,4.82,.18,dark);
          part(q,2.21,step*2.89,.122,4.87,.125,brass);
          for(let n=-4;n<=4;n++)part(q+n*1.8,1.08,.14,2.1,4.72,.11,brass);
        }
        for(let i=0;i<3;i++){
          const a=t*(step*(1.5+i));
          part(a,.14,.116,.3,.22,3.38,stone,.78);
          part(a,.27,.34,.29,3.49,.10,0xffedc5);
        }
      }
      // Recessed front portal, double sliding doors and an overhanging metal awning.
      part(0,.19,step*1.53,.42,3.47,lowTop-3.47,dark);
      for(let i=-3;i<=3;i++)part(i*1.26,.168,.083,.26,.21,3.30,brass);
      part(0,.34,8.3,.32,3.38,.13,brass);
      part(0,1.2,step*1.78,2.76,4.98,.25,dark);
      part(0,2.55,step*1.79,.16,4.98,.237,brass);
      part(0,1.49,step*1.58,1.91,4.93,.05,0xfff4c8);
      label(0,.418,6.67,3.56,1.359,primary);
      const feature=(index===5?19:primary);
      if((index===5||index===3||index===9||index===1||index===7||index===13)&&side!==2){
        const sz=index===5?11.53:9.58;
        part(0,.58,sz+.35,.48,lowTop+1.31,2.39,dark);
        label(0,.831,sz,lowTop+1.405,2.22,feature);
      }
      // Bronze and stone identification panels at the foot of the colonnade.
      if(side%2||index===0||index===8){
        part(-step*.97,.67,3.17,.98,.16,1.66,stone);
        part(-step*.97,.66,3.31,1.04,1.825,.066,brass);
        label(-step*.97,1.18,3, .69,.744,primary);
      }
      for(let j=lowTop+4.4;j<base-.46;j+=3.68){
        part(0,.22,span,.56,j,.26,stone);
        part(0,.28,span,.48,j-.12,.12,dark);
      }
      if(kind===4||kind===3||kind===1){
        const n=Math.round(span/1.21);
        for(let j=1;j<n;j++){
          const a=(j/n-.5)*span;
          if(Math.abs(a)<5.92) continue;
          part(a,.171,.142,.49,lowTop+.68,base-lowTop-1,kind===4?0x766851:stone);
        }
      }
    });
  }
  function tower(x,z,w,d,y,top,kind,spire){
    const [stone,dark,filter,metalTop]=looks[kind];
    const dy=top-y,levels=Math.max(1,Math.round(dy/3.85));
    const level=dy/levels;
    floorGlass(x,z,w,d,y,top,filter);
    const pilasters=kind===2||kind===7||kind===4;
    const freq=kind===3||kind===7?2:kind===5?3:1;
    const darkBand=kind===4||kind===6||kind===1;
    const ledgeH=kind===3?.25:kind===7?.74:kind===5?.32:darkBand?.17:.47;
    for(let q=freq;q<levels;q+=freq){
      band(x,z,w,d,y+level*q-.01,ledgeH,darkBand?dark:stone,darkBand?.13:.23);
    }
    // Full-height external fins and warm-coloured, projecting corner spandrels.
    sides(x,z,w,d,(nx,nz,px,pz,span)=>{
      const m=Math.max(3,Math.round(span/(kind===3?2.24:kind===4?1.88:kind===5?3.06:pilasters?4.46:7.52)));
      for(let j=1;j<m;j++){
        const s=span*(j/m-.5);
        let a=kind===3?.124:kind===4?.19:pilasters?.77:kind===5?.18:.26;
        let b=kind===3?.39:pilasters?.52:.31;
        shell.cube(px+s*nz+.117*nx,pz-s*nx+.117*nz,nx?b:a,nx?a:b,y,top+.55,kind===4?0x988565:stone);
      }
    });
    for(const i of [-1,1]) for(const j of [-1,1]){
      const a=pilasters?1.09:kind===3?.45:.65;
      shell.cube(x+i*(w*.5-.053),z+j*(d*.5-.053),a,a,y-.11,top+.61,stone);
    }
    if(dy>42){
      const floor=Math.floor(levels*.58);
      band(x,z,w,d,y+level*floor-.7,1.48,dark,.42);
      band(x,z,w,d,y+level*floor-.7,.185,metalTop,.57);
      band(x,z,w,d,y+level*floor+.69,.214,metalTop,.50);
    }
    band(x,z,w,d,top-.19,1.03,stone,.49);
    band(x,z,w,d,top+.84,.22,dark,.39);
    band(x,z,w*.79,d*.72,top+.98,2.88,dark);
    for(let j=0;j<6;j++)band(x,z,w*.79,d*.72,top+1.4+.4*j,.087,stone,.1);
    band(x,z,w*.54,d*.48,top+3.82,1.45,stone);
    if(spire){
      const xx=x+w*.14;
      shell.cube(xx,z,.64,.64,top+5.10,top+12,dark);
      shell.cube(xx,z,.272,.272,top+11.9,top+18,stone);
      shell.cube(xx,z,.128,.128,top+17.91,top+23.3,metalTop);
      shell.cube(xx,z,.36,.36,top+23.24,top+23.77,0xfa4932);
    }
  }
  for(const {x,z,top,skin:kind,id:i,turn,w,d} of lots){
    if(typeof i==='string'){
      const place=i==='hoshinoya'||i==='palace'?hotel:marunouchi;
      place(scene,block,i,x,z,turn*Math.PI/2);continue
    }
    start();
    const base=kind===4?18.96:kind===2?15.82:kind===3?13.70:11.52;
    block(x,z,w+1.05,d+1.05);
    lobbyFloor(x,z,w,d,base,kind,i,i);
    if(i===1||i===7||i===37){
      tower(x-12.9,z,26.57,d-7.21,base+.398,top,kind,false);
      tower(x+14.6,z-.77,21.37,d-11.5,base+.399,top-13.5,(kind+3)%8,true);
    }else{
      const cut=kind===4||kind===3?6.2:kind===0?11.1:7.92;
      tower(x+(i%2-.5)*2.2,z+(i%3-1)*1.56,w-(i===5?2:cut),d-cut,base+.39,top,kind,[0,5,9,13].includes(i));
    }
    finish();
  }
  for(const [x,z,rot,exit] of [[-15.27,27,0,'A5'],[15.54,62,Math.PI,'C2b'],[-15.6,-66,0,'B1b'],[74.35,-76,-Math.PI/2,'C13b'],[-61,15.3,Math.PI/2,'A1']]){
    metro(scene,block,x,z,rot,exit);
  }
  start();
  function distant(x,z,i){
    const w=23+rng()*24,d=22+rng()*21,top=36+rng()*100;
    const [stone,dark,filter]=looks[i%8];
    floorGlass(x,z,w,d,0,top,filter,true);
    for(let k=1;k<top/8;k++)band(x,z,w,d,k*8,.65,i%2===0?stone:dark,.13);
    band(x,z,w,d,top,1.38,stone,.21);
    band(x,z,w*.68,d*.62,top+1.15,4.09,dark);
    if(i%3===2)shell.cube(x,z,.49,.49,top+4,top+19,stone);
  }
  for(let i=0;i<17;i++)distant(246+rng()*16,-220+i*50,i);
  for(let i=0;i<9;i++){
    distant(-216+49*i,599+rng()*43,2*i+1);
    distant(-234+50*i,-255-rng()*33,3*i);
  }
  finish();
}
export {Batch, texture, glassAtlas, reflectedCity, curtainWall, looks};
