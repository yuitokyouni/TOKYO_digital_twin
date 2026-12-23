import * as T from '../lib/three.js';
import {Batch, texture, reflectedCity, curtainWall, looks} from './city.js';
import {bays,officeGlazing,streetGlazing,honedStone} from './facade.js';

// PLATEAU supplies the footprints, setbacks and heights. The cladding, lights,
// shop windows and canopies are procedural. Keep a stable look across builds.
function hash(s) {
  let h = 2166136261;
  for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

function ring(points) {
  const p = points.filter(([x,z], i) => {
    const prev = points[(i + points.length - 1) % points.length];
    return x !== prev[0] || z !== prev[1];
  });
  let area = 0;
  for (let i=0; i<p.length; ++i) {
    const [x,z] = p[i], [u,v] = p[(i+1) % p.length];
    area += x*v - u*z;
  }
  return area < 0 ? p.reverse() : p;
}

// Earcut handles the concave roof terraces as well as the top floor.
// The x,z plane has its positive normal pointing down, so reverse each face.
function roof(batch, p, holes, y, color) {
  const offset = batch.p.length/3, tint = new T.Color(color);
  const vectors = r => r.map(([x,z]) => new T.Vector2(x,z));
  const faces = T.ShapeUtils.triangulateShape(vectors(p),holes.map(vectors));
  for (const loop of [p,...holes]) for (const [x,z] of loop) {
    batch.p.push(x,y,z);
    batch.n.push(0,1,0);
    batch.uv.push(0,0);
    batch.c.push(tint.r,tint.g,tint.b);
  }
  for (const [a,b,c] of faces)
    batch.i.push(offset+a,offset+c,offset+b);
}

// Only print names supplied with the buildings. No invented tenants.
function nameplates(buildings) {
  const names = [...new Set(buildings.filter(b=>b.name && !b.far && b.h>=7)
    .sort((a,b)=>b.h-a.h).map(b=>b.name))].slice(0,96);
  const rows = Math.ceil(names.length/4);
  const cells = new Map();
  if (!rows) return {cells};
  const atlas = texture(2048,64*rows,g => {
    names.forEach((name,i) => {
      const col=i%4, row=Math.floor(i/4);
      const light = hash(name)%4 === 0;
      g.save();
      g.translate(512*col,64*row);
      g.fillStyle = light?'#e6e0d1':'#202a30';
      g.fillRect(0,0,512,64);
      g.fillStyle = light?'#393530':'#d2ac6f';
      g.fillRect(8,5,496,1);
      g.fillRect(8,57,496,1);
      g.fillStyle = light?'#282724':'#ffefd7';
      g.textAlign='center'; g.textBaseline='middle';
      g.font = '600 36px "Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP",serif';
      g.fillText(String(name),256,33,464);
      g.restore();
      cells.set(name,[col/4+.002,1-(row+.97)/rows,(col+1)/4-.002,1-(row+.03)/rows]);
    });
  },false);
  const material = new T.MeshBasicMaterial({map:atlas,vertexColors:true});
  material.name='Building names';
  return {cells,material};
}

function edges(p) {
  return p.map(([x,z],i) => {
    const [u,v] = p[(i+1)%p.length];
    const w = Math.hypot(u-x,v-z);
    return {x:(x+u)/2,z:(z+v)/2,w,nx:(v-z)/w,nz:(x-u)/w};
  });
}

// Build in tangent/normal coordinates. Even an oblique frontage gets a
// level canopy, lit soffit, projecting piers and flush sliding glass doors.
function frontage(batch,side,look,top,entry,cell,low,style) {
  const {shell,labels,clad}=batch;
  const {x,z,nx,nz,w}=side;
  const [stone,dark,,trim]=look;
  const X=(a,d)=>x+nz*a+nx*d, Z=(a,d)=>z-nx*a+nz*d;
  const strip=(a,d,width,y0,y1,c,k=1) =>
    shell.wall(X(a,d),Z(a,d),nx,nz,width,y0,y1,c,k);
  function project(a,width,d,y0,y1,c) {
    strip(a,d,width,y0,y1,c);
    for (const t of [-1,1]) {
      const v=a+t*width*.5;
      shell.wall(X(v,d*.5),Z(v,d*.5),nz*t,-nx*t,d,y0,y1,c,.78);
    }
  }
  const pitch = w/Math.max(2,2*Math.round(w/17));
  const pier = Math.min(.85,pitch*.13);
  for (let i=pitch; i<w-.01; i+=pitch) {
    const a=i-w*.5;
    if (entry && Math.abs(a)<5.2) continue;
    if (low && w<22) strip(a,.055,pier,.12,top,stone);
    else {
      // A shallow, faceted pilaster: the angled cheeks catch the sun.
      const rW=style===1 ? pier*.64 : pier*.32;
      const d=style===1?.42:.31;
      clad.wall(X(a,d),Z(a,d),nx,nz,rW*1.36,.12,top,stone,1.15,0,0,1,3);
      for(const t of [-1,1]) {
        const l=rW*.48,h=Math.hypot(l,d);
        shell.wall(X(a+t*rW*.92,d*.5),Z(a+t*rW*.92,d*.5),
          (nx*l+t*nz*d)/h,(nz*l-t*nx*d)/h,h,.12,top,stone,.68);
      }
      if(!low||style===1)strip(a,d+.017,rW*1.37,.15,.52,dark);
    }
  }
  if(!entry) {
    // Folded canvas shades mark the shop bays along Naka-dori.
    if(!(Math.abs(x+106)<15 && z>50 && w>16))return;
    const n=Math.max(1,Math.round(w/9));
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5),r=Math.min(3.99,w/n*.43);
      const c=j%3===0?0x3d2922:0x263332;
      shell.face(X(u-r,1.28),top-.86,Z(u-r,1.28),X(u+r,1.28),top-.86,Z(u+r,1.28),
        X(u+r,0),top-.38,Z(u+r,0),X(u-r,0),top-.38,Z(u-r,0),.351*nx,.936,.351*nz,c);
      shell.face(X(u+r,1.28),top-.86,Z(u+r,1.28),X(u-r,1.28),top-.86,Z(u-r,1.28),
        X(u-r,0),top-.38,Z(u-r,0),X(u+r,0),top-.38,Z(u+r,0),-.351*nx,-.936,-.351*nz,c,.68);
      strip(u,1.28,r*2,top-1.13,top-.86,c);
      strip(u,1.30,r*2,top-1.12,top-1.09,trim);
    }
    return;
  }

  const span = Math.min(style===1?9.6:11,w*.8), awning=top-.54;
  const lintel = awning-1.08;
  project(0,span,.28,lintel,awning,dark);
  for (const sign of [-1,1]) {
    project(sign*(span*.5-.2),.4,.35,.12,lintel,dark);
    strip(sign*(span*.5-.2),.38,.07,.23,lintel,trim);
    strip(sign*1.32,.10,.095,.12,lintel,trim);
  }
  strip(0,.10,.065,.12,lintel,dark);
  strip(0,.13,span,.12,.20,trim);
  strip(0,.32,span,lintel,lintel+.08,trim);
  if (cell) labels.wall(X(0,.32),Z(0,.32),nx,nz,Math.min(span-.65,8),
    lintel+.10,awning-.05,0xffffff,1,...cell);
  // Brass finger plates, paired handles and a small inset lift directory.
  for(const t of [-1,1]){
    strip(.21*t,.176,.056,.86,1.70,trim,1.42);
    strip(.27*t,.18,.048,.86,1.70,dark);
  }
  const r=span*.5+.34, d=style===1?1.62:2.34;
  project(0,2*r,d,awning,awning+.28,dark);
  strip(0,d+.03,2*r,awning+.07,awning+.22,trim);
  // Top and underside, including two recessed strips of warm light.
  function lid(y,l,h,up,c,k=1) {
    const a=up>0?h:l, b=up>0?l:h;
    shell.face(X(-r,a),y,Z(-r,a), X(r,a),y,Z(r,a),
      X(r,b),y,Z(r,b), X(-r,b),y,Z(-r,b),0,up,0,c,k);
  }
  if(cell&&w>17) {
    const a=span*.5+.84;
    project(a,1.45,.22,.28,2.52,dark);
    strip(a,.24,1.38,2.39,2.43,trim);
    labels.wall(X(a,.25),Z(a,.25),nx,nz,1.35,2.055,2.32,0xffffff,1,...cell);
    for(let j=0;j<5;j++)strip(a-.14,.24,1-j*.1,.92+j*.18,.96+j*.18,trim);
  }
  lid(awning+.28,0,d,1,stone);
  lid(awning,0,d,-1,dark);
  for (const q of [.46,d-.3]) lid(awning-.025,q,q+.095,-1,0xffdfa0,2.6);
}

// A rounded return around a measured exterior corner. It sits outboard of
// the original wall, joining its two reveals with a folded metal profile.
function cornerReturns(clad,p,walls,y,top,look,style,low) {
  const [stone,dark,,trim]=look;
  for(let j=0;j<p.length;j++) {
    const left=walls[(j+p.length-1)%p.length],right=walls[j];
    if(left.w<7||right.w<7 || left.nx*right.nz-left.nz*right.nx<.55)continue;
    const [x,z]=p[j], span=style===1?1.25:.68, d=style===1?.39:.27;
    const start=Math.atan2(left.nz,left.nx);
    const turn=Math.atan2(left.nx*right.nz-left.nz*right.nx,left.nx*right.nx+left.nz*right.nz);
    if(turn>2.36)continue;
    const n=low?3:5;
    const outer=(t)=>[x+d*Math.cos(start+t*turn),z+d*Math.sin(start+t*turn)];
    const face=(a,b,c,k)=>{
      const dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz);
      clad.wall((a[0]+b[0])*.5,(a[1]+b[1])*.5,dz/w,-dx/w,w,y,top,c,k*1.24,0,0,1,Math.max(1,Math.round((top-y)/2.05)));
    };
    const end=(s,t,q)=>[x+s.nx*q-t*s.nz*span,z+s.nz*q+t*s.nx*span];
    const base=end(left,-1,d),tail=end(right,1,d);
    const col=style===2?trim:stone;
    face(end(left,-1,0),base,dark,.65);
    face(base,outer(0),col,.9);
    for(let i=0;i<n;i++)face(outer(i/n),outer((i+1)/n),col,1.06);
    face(outer(1),tail,col,.93);
    face(tail,end(right,1,0),dark,.72);
  }
}

// Shared vertical brise-soleil and spandrel fins cast real shadows without
// splitting the base polygon into thousands of separate window meshes.
function fins(shell,s,y,top,style,look,low) {
  const {x,z,nx,nz,w}=s;
  const [stone,dark,,trim]=look;
  const n=Math.round(w/(style===1?9:style===2?6:8));
  const depth=style===2?.44:.31, size=style===1?.52:.17;
  for(let k=1;k<n;k++){
    const a=w*(k/n-.5),u=x+nz*a,v=z-nx*a;
    shell.wall(u+depth*nx,v+depth*nz,nx,nz,size,y,top,style===2?trim:stone);
    for(const t of [-1,1])shell.wall(u+depth*.5*nx+t*nz*size*.5,v+depth*.5*nz-t*nx*size*.5,
      t*nz,-t*nx,depth,y,top,dark);
  }
  if(!low) {
    for(let k=y+15;k<top-3;k+=16) {
      shell.wall(x+nx*.23,z+nz*.23,nx,nz,w-.9,k,k+.18,trim);
      shell.wall(x+nx*.08,z+nz*.08,nx,nz,w-.9,k-.18,k,dark);
    }
  }
}

function drawBuilding(batch,b,cell,low) {
  const base=ring(b.p), h=Math.min(b.h,b.cutAt??Infinity);
  if (base.length<3 || !(h>0)) return;
  const seed=hash(b.id || b.name || base[0]);
  const look=looks[seed%looks.length], [stone,dark,tint]=look;
  const {shell,lobby}=batch;
  const tiers=[[0,base]];
  for (const [y,points] of b.sections || []) {
    if (y>tiers[tiers.length-1][0] && y<h) {
      const p=ring(points);
      if (p.length>=3) tiers.push([y,p]);
    }
  }
  const style=b.h<24 ? 1 : b.h<58 ? ((seed>>>4)%3)+1 : [0,2,3,0][(seed>>>7)%4];
  // Keep ornament on long street-facing planes. Small recesses and the
  // outer skyline retain their source geometry but use a single tiled quad.
  for (let i=0; i<tiers.length; ++i) {
    const [bottom,p]=tiers[i], top=tiers[i+1]?.[0] ?? h;
    // Courtyard normals point into the empty space. Only the surveyed base
    // tier carries holes; each upper tier has its own independent outline.
    const holes=i ? [] : (b.holes||[]).map(h=>ring(h).reverse()).filter(h=>h.length>=3);
    const walls=edges(p);
    const exterior=walls.length;
    const type=i===0 && (tiers.length>1 || h<b.h) && top<44 ? 1+seed%3 : style;
    if(!b.far && h>=13)cornerReturns(batch.clad,p,walls,bottom+.15,top,look,type,low);
    const glass=batch.facades[type];
    const lobbyH=!i&&!b.far&&top>=5.2?Math.min(top-.59,5.12+seed%4*.33):0;
    const curb=bottom+lobbyH;
    const cut=top===h && h<b.h;
    const crown=b.far||cut?0:Math.min((top-curb)*.12, h>=60?1.45:.64);
    const entries=[];
    if (lobbyH) {
      for (const s of walls.filter(e=>e.w>=12).sort((a,b)=>b.w-a.w)) {
        if (entries.every(t=>t.nx*s.nx+t.nz*s.nz<.55)) entries.push(s);
        if (entries.length===(cell ? (low?2:3) : 1)) break;
      }
    }
    for (const h of holes) walls.push(...edges(h));
    for (let j=0;j<walls.length;j++) {
      const s=walls[j];
      const {x,z,nx,nz,w}=s;
      if (lobbyH) {
        shell.wall(x,z,nx,nz,w,0,.24,dark);
        shell.wall(x,z,nx,nz,w,lobbyH-.30,lobbyH,stone);
        // Reserve a quieter lobby for the actual entrance, with cafe or
        // boutique glazing continuing along the remainder of a long frontage.
        const entry=entries.includes(s);
        const store=Math.abs(x+106)<13 && z>50?1:(seed+j)%4;
        const display=(a,len,row)=>{
          const u=(seed%2)*.5,v=(3-row)/4;
          const count=Math.max(.09,Math.round(len/1.64)/12);
          lobby.wall(x+a*nz,z-a*nx,nx,nz,len,.24,lobbyH-.30,0xfffcfa,1,
            u,v+.002,u+count,v+.248);
        };
        const pane=(a,len,row)=>{
          // Continue the window of the cafe behind the tables in Naka-dori.
          if(Math.abs(x+97)>3 || nx>-.9 || z>230 || z<138) {
            display(a,len,row);return;
          }
          const at=(z-164)/nx;
          const left=Math.max(a-len*.5,at-6.5), right=Math.min(a+len*.5,at+6.5);
          if(right-left<4){display(a,len,row);return}
          if(left>a-len*.5+.01)display((a-len*.5+left)/2,left-a+len*.5,row);
          display((left+right)*.5,right-left,0);
          if(right<a+len*.5-.01)display((right+a+len*.5)/2,a+len*.5-right,row);
        };
        if(entry && w>24) {
          const half=(w-11)*.5;
          pane(0,11,2);
          pane(-(half+11)*.5,half,store);
          pane((half+11)*.5,half,(store+1)%4);
        } else pane(0,w,entry?2:store);
        if (j<exterior && w>=8) frontage(batch,s,look,lobbyH,entry,cell,low,type);
      }
      const n=Math.max(1,Math.round((top-curb-crown)/(h>50?3.93:3.58)));
      const light=.90+nx*.12+nz*.09;
      const u=(seed%bays[type])/bays[type], v=((seed>>>5)%6)/6;
      const width=Math.max(.1,Math.round(w/[1.56,3.04,1.93,2.97][type]));
      if (top-curb-crown<1.9 || w<.72) {
        shell.wall(x,z,nx,nz,w,curb,top-crown,stone);
      } else {
        glass.wall(x,z,nx,nz,w,curb,top-crown,tint,light*(bottom ? .91 : .68),
          u,v,u+width/bays[type],v+n/6,light*1.13);
      }
      if (crown) shell.wall(x,z,nx,nz,w,top-crown,top,stone,.66,0,0,1,1,1.2);
      if (!b.far && w>=9 && top-curb>8) {
        shell.wall(x+nx*.06,z+nz*.06,nx,nz,w,top-crown-.32,top-crown,dark);
        if (lobbyH) shell.wall(x+nx*.08,z+nz*.08,nx,nz,w,curb,curb+.45,dark);
        if (!low && top-curb>22 && (h>62 || type===1)) {
          const y=top-crown;
          shell.wall(x+nx*.09,z+nz*.09,nx,nz,w,y+.11,y+.21,dark);
          if (h>62) {
            for (const q of [.49,.82,1.15])
              shell.wall(x+nx*.09,z+nz*.09,nx,nz,w,y+q,y+q+.13,dark);
          }
        }
        if(j<exterior && w>17 && top-curb>9 && (!low||type===2||type===1&&w>37))
          fins(shell,s,curb+.45,top-crown,type,look,low);
      }
    }
    // Seal exposed terraces at the transition to the measured upper mesh.
    roof(shell,p,holes,top,0x849099);
    if (cut) for(const {x,z,nx,nz,w} of walls){
      shell.wall(x+.09*nx,z+.09*nz,nx,nz,w+.06,top-.52,top+.12,stone,.51,0,0,1,1,1.05);
      shell.wall(x+.11*nx,z+.11*nz,nx,nz,w+.06,top-.58,top-.46,dark);
    }
  }
}

// The bridge is rendered by a second call. Reuse its district's textures.
const shared=new WeakMap();
function finishes(scene) {
  const env=reflectedCity();
  const upper=bays.map((_,i)=>{
    const m=curtainWall(officeGlazing(i),env); m.name='Curtain walls'; return m;
  });
  const retail=curtainWall(streetGlazing(),env,true);
  retail.name='Lobbies';
  const metal=new T.MeshLambertMaterial({vertexColors:true});
  metal.name='Architecture';
  const stoneMat=new T.MeshLambertMaterial({vertexColors:true,map:honedStone()});
  stoneMat.name='Honed stone';
  const set={upper,retail,metal,stoneMat};
  shared.set(scene,set);return set;
}
export function plateauTowers(scene,buildings,low=false,materials=null) {
  if (!buildings.length) return materials;
  const {upper,retail,metal,stoneMat}=materials||shared.get(scene.parent||scene)||finishes(scene.parent||scene);
  const {cells,material}=nameplates(buildings);
  const labels=new Batch(),clad=new Batch();
  // Spatial grouping allows GPU frustum culling. The CPU fallback subdivides
  // these static meshes into its own smaller spatial bins at capture time.
  const districts=new Map();
  for (const b of buildings) {
    if (!b.p || b.p.length<3) continue;
    const [x,z]=b.p[0];
    const key=Math.floor(x/360)+','+Math.floor(z/360);
    if (!districts.has(key)) districts.set(key,{shell:new Batch(),lobby:new Batch(),
      facades:upper.map(()=>new Batch()),labels,clad});
    drawBuilding(districts.get(key),b,cells.get(b.name),low);
  }
  for (const group of districts.values()) {
    group.shell.flush(scene,metal);
    group.lobby.flush(scene,retail);
    group.facades.forEach((batch,i)=>batch.flush(scene,upper[i]));
  }
  if (material) labels.flush(scene,material);
  clad.flush(scene,stoneMat);
  return {upper,metal,retail,stoneMat};
}
