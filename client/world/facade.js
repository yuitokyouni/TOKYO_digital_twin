import {texture} from './city.js';

// These canvases are generated once locally. RGB is the material seen through
// each pane; alpha encodes reflectance, not transparency, in both renderers.
function atelier(g,seed) {
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const rect=(x,y,w,h,...colors)=>{
    const c=g.createLinearGradient(x,y,x,y+h);
    colors.forEach((color,i)=>c.addColorStop(i/(colors.length-1),color));
    box(x,y,w,h,c);
  };
  const vert=(x,y,w,h,...colors)=>{
    const c=g.createLinearGradient(x,y,x+w,y);
    colors.forEach((color,i)=>c.addColorStop(i/(colors.length-1),color));
    box(x,y,w,h,c);
  };
  const line=(x,y,X,Y,w,c)=>{
    g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);
    g.strokeStyle=c;g.lineWidth=w;g.stroke();
  };
  const spot=(x,y,w,h,c)=>{
    g.save();g.translate(x,y);g.scale(w,h);
    const grad=g.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,c);grad.addColorStop(1,'#ffb44600');
    box(-1,-1,2,2,grad);g.restore();
  };
  const oval=(x,y,w,h,c,a=0)=>{
    g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);
    g.fillStyle=c;g.fill();
  };
  function finish(w,h,mask) {
    const im=g.getImageData(0,0,w,h),p=im.data;
    for(let y=0,j=0;y<h;y++)for(let x=0;x<w;x++,j+=4) {
      const n=(random()-.5)*12;
      p[j]+=n;p[j+1]+=n;p[j+2]+=n;
      p[j+3]=mask(x,y);
    }
    g.putImageData(im,0,0);
  }
  return {random,box,rect,vert,line,spot,oval,finish};
}

// A different architectural rhythm, glazing, joint section and reveal for
// each of the glass, limestone, bronze and aluminium facade families.
export const bays=[16,8,12,8];
export function officeGlazing(style) {
  return texture(768,768,(g,w,h)=>{
    const {random,box,rect,vert,line,finish}=atelier(g,8829+style);
    const pitch=w/bays[style];
    const stone=style===1,bronze=style===2,silver=style===3;
    const jamb=[2,13,6,5][style],head=[4,17,5,9][style],sill=[108,103,102,91][style];
    const tint=['#38688a','#485964','#3c514e','#53778c'][style];
    const sky=['#96c2d8','#8f9b9d','#839890','#a4c9dc'][style];
    for(let y=0;y<h;y+=128)for(let x=0;x<w;x+=pitch) {
      g.save();g.translate(x,y);
      const lit=random()>.85;
      // Roller blinds, light strips and suspended ceilings behind the glass.
      rect(0,0,pitch,128,'#122033',lit?'#988462':'#354555',tint,'#263444');
      const drop=random()>.58?head+random()*61:head;
      if(drop>head) {
        rect(0,head,pitch,drop-head,'#404850',lit?'#e5d2ae':'#a6adb0');
        for(let v=head;v<drop;v+=2.8)box(0,v,pitch,1,'#24364560');
        box(0,drop,pitch,2,'#344551');
      }
      if(drop<head+7) {
        for(let m=0;m<3;m++){
          const span=pitch*(.66-m*.13);
          box((pitch-span)*.5,head+14+6*m,span,m?1:2,lit?'#fff2c1':'#bdd3d578');
        }
      }
      if(random()>.63)box(pitch*.67,head+8,3,sill-head-8,'#0715235e');
      // Distinct neighbouring reflected towers and local tint per pane.
      g.globalAlpha=.53;
      rect(0,head,pitch,sill-head,tint,sky,tint);
      g.globalAlpha=1;
      const edge=38+21*Math.sin(x*.018)+random()*6;
      box(0,edge,pitch,128-edge,'#1d324030');
      for(let j=edge;j<sill;j+=12)box(0,j,pitch,1,'#10283e60');
      box(0,head,pitch,sill-head,random()>.5?'#9ecbdf23':'#091a271b');
      rect(0,head,pitch,18,'#000e1ac0','#17233600');
      vert(jamb,head,12,sill-head,'#0611249a','#0d1a2900');
      // Spandrels carry shadow lines, joint gaps and stone or satin metal.
      if(stone) {
        rect(0,sill,pitch,128-sill,'#fbf4df','#c6bcaa','#aba08f');
        rect(0,0,pitch,18,'#8a7f70','#e7ddc6','#c1b7a1');
        box(0,6,pitch,1,'#4e473e80');
        vert(0,0,jamb,128,'#827765','#cfc5af','#e3d8bf','#857660');
        vert(pitch-jamb,0,jamb,128,'#867660','#d5cbb7','#a89f90');
        box(jamb,head,pitch-jamb*2,6,'#453c34');
        box(jamb,head,5,sill-head,'#514739');
        box(jamb+5,head,2,sill-head,'#9d9178');
        box(jamb,sill-3,pitch-2*jamb,3,'#191b18');
        box(jamb-5,sill,pitch-2*jamb+10,3,'#fffae9');
        box(jamb-5,sill+3,pitch-2*jamb+10,4,'#736955');
        box(pitch*.5,head,3,sill-head,'#3b3832');
        for(let k=0;k<6;k++)line(0,k*20,pitch,k*20+random()*10,1,'#8b653312');
      } else {
        rect(0,sill,pitch,128-sill,...(silver?['#667780','#e0e6e7','#a2acaf','#44515b']:
          bronze?['#121a1b','#394442','#293437','#10171f']:['#1e4159','#47718b','#28435d']));
        if(silver) {
          for(let r=5;r<30;r+=4) {
            box(0,sill+r,pitch,2,'#505f67');
            box(0,sill+r,pitch,1,'#f5f8f8');
          }
          box(pitch*.5,head,3,sill-head,'#38494f');
        }
        box(0,sill,pitch,2,'#1d2b35');
        box(0,0,pitch,head,'#222e38');
        box(0,0,pitch,1,'#d5e0e1');
        const colors=bronze?['#2e251d','#d6b98d','#907550','#322c28']:
          silver?['#344349','#f6f8f9','#bac8ce','#4b575d']:['#162534','#9aafbe','#1a2b38'];
        vert(0,0,jamb*2,128,...colors);
        box(jamb*2,0,bronze?4:1,128,'#11202b8c');
        if(bronze)box(pitch*.5,0,2,128,'#6e634e');
      }
      g.restore();
    }
    finish(w,h,(x,y)=>{
      const a=x%pitch,b=y%128;
      if(a<(stone?jamb:2*jamb)||stone&&a>pitch-jamb||b<head||b>sill)return 21;
      return [207,124,162,175][style]+17*Math.sin(x*.037);
    });
  });
}

// Four street-level interiors, each 18 m wide. Store contents, warm light
// pools and architectural reflections are baked into one mipmapped atlas.
export function streetGlazing() {
  return texture(1536,1536,(g,w,h)=>{
    const {random,box,rect,vert,line,spot,oval,finish}=atelier(g,7311);
    function plant(x,y,k) {
      g.save();g.translate(x,y);g.scale(k,k);
      for(let i=0;i<24;i++) {
        const u=(random()-.5)*67,v=-25-random()*94;
        line(0,-19,u,v,1.5,'#595935');
        oval(u,v,5+random()*7,14,['#324a34','#71804a','#8e9959','#475830'][i%4],u*.035);
      }
      vert(-16,-29,32,29,'#252722','#6c6456','#34332c');
      box(-18,-32,36,4,'#877765');
      g.restore();
    }
    function pendant(x,y,k) {
      line(x,0,x,y,1.8,'#302623');
      box(x-5,y-6,10,10,'#926231');
      spot(x,y+10,65*k,60*k,'#ffbe4db9');
      oval(x,y+9,13*k,13*k,'#ffde94');
      oval(x-2,y+8,9*k,10*k,'#fff7d8');
    }
    function shelves(x,y,b,t) {
      box(x-5,y-5,b+10,t+15,'#422c1c');
      rect(x,y,b,t,'#bf8347','#79502c');
      for(let j=0;j<4;j++) {
        const a=y+j*t/4;
        rect(x,a,b,t/4,'#fff2b2','#c69858','#693d22');
        for(let u=x+5;u<x+b-10;u+=8+random()*9) {
          const s=random()*17+8, c=['#342316','#87734d','#f0dbba','#424037','#93562d'][Math.floor(random()*5)];
          box(u,a+t/4-s,7,s,c);
          box(u+2,a+t/4-s-4,3,7,c);
          box(u,a+t/4-10,7,5,'#fbe4b268');
        }
        box(x,a,b,2,'#ffeeb7');
        box(x,a+t/4-4,b,4,'#603d24');
      }
      vert(x-5,y-4,6,t+10,'#170f0c','#c7a072','#563f28');
    }
    function cafe() {
      rect(0,95,768,208,'#241814','#694126','#432918');
      for(let k=0;k<3;k++) shelves(43+172*k,130,146,129);
      rect(25,236,516,57,'#fff3ce','#8b6845','#563f29');
      box(19,231,530,7,'#201813');
      for(let x=29;x<540;x+=6)box(x,243,2,48,'#573b28');
      for(const x of [104,243,383,524,664])pendant(x,105+x%18,1);
      for(const x of [115,355,598]) {
        oval(x,345,97,8,'#03060655');
        for(const d of [-1,1]) {
          const u=x+d*54;
          for(const y of [-1,1])line(u+y*13,299,u+y*18,344,4,'#281e1a');
          rect(u-19,268,38,40,'#a67145','#583925');
          box(u-20,304,40,6,'#2b231b');
        }
        box(x-4,283,8,59,'#25221d');oval(x,341,20,3,'#332a22');
        oval(x,284,47,5,'#2c2119');oval(x,281,47,5,'#c49b68');
        box(x+9,270,13,9,'#efe4c5');
        box(x-15,264,8,15,'#4c4f2b');
        spot(x,332,56,14,'#ffe28d48');
      }
      plant(713,330,1.4);
    }
    function atelierWindow(reverse) {
      rect(0,93,768,202,'#6e513b','#cbac86','#a6886a');
      for(let x=0;x<768;x+=88)box(x,100,2,196,'#593c2f69');
      for(const x of [70,260,477,665])spot(x,128,102,177,'#ffebadbf');
      // Display rails and fitted coats.
      for(const x of [38,512]) {
        if(reverse&&x===38) {
          // Backlit display niches with individually stitched bags.
          box(x,118,206,169,'#402d23');
          for(let j=0;j<3;j++)for(let k=0;k<2;k++) {
            const u=x+4+j*67,v=121+k*81;
            rect(u,v,62,77,'#f7e5c1','#bf956c','#7d5942');
            const c=['#232421','#895433','#493934','#79543a','#523c2b','#bf865d'][j+3*k];
            oval(u+30,v+38,12,17,c);oval(u+30,v+38,10,15,'#c09269');
            box(u+10,v+36,42,29,c);box(u+10,v+43,42,2,'#d4ad77');
            box(u+28,v+41,7,7,'#e7bd73');
          }
          continue;
        }
        for(const u of [x,x+210])box(u,155,4,158,'#342b26');
        box(x,155,214,4,'#554532');
        for(let j=0;j<8;j++) {
          const u=x+26+j*22;
          line(u,156,u,171,1,'#372622');
          line(u-16,181,u,169,2,'#72522e');
          line(u+16,181,u,169,2,'#72522e');
          const tone=['#1c2630','#d1b493','#947e6b','#646365','#313437','#e4d7c2','#624b40','#202831'][(j+(reverse?4:0)+x)%8];
          g.beginPath();g.moveTo(u,171);g.lineTo(u+15,179);g.lineTo(u+22,235);g.lineTo(u+14,237);
          g.lineTo(u+15,265+j%3*8);g.lineTo(u-16,265+j%3*8);g.lineTo(u-12,236);
          g.lineTo(u-22,234);g.lineTo(u-15,179);g.closePath();g.fillStyle=tone;g.fill();
          line(u-4,175,u+3,256,3,'#17151542');
        }
      }
      for(const x of [309,412]) {
        const y=x===309?205:241;
        rect(x-36,y,76,327-y,'#fcf2d7','#aa947c');
        box(x-36,y,6,327-y,'#5b4839');
        oval(x,y-42,15,21,'#362921');
        oval(x,y-42,12,18,'#d2b18b');
        vert(x-27,y-38,54,37,'#161618','#50332a','#1e1814');
        box(x-27,y-25,54,2,'#a67e4e');box(x-4,y-28,8,9,'#edbd6d');
      }
      plant(490,321,.86);
    }
    for(let row=0;row<4;row++) {
      g.save();g.translate(0,row*384);
      for(const offset of [0,768]) {
        g.save();g.translate(offset,0);
        g.beginPath();g.rect(0,0,768,384);g.clip();
        rect(0,0,768,384,'#2e241e','#ba9b77','#403934','#8c806d');
        rect(0,282,768,102,'#807260','#504843','#a59d8f');
        // Perspective ceiling coffers and reflections on the polished floor.
        for(let x=-448;x<1280;x+=130) {
          line(x,0,384+(x-384)*.55,110,3,'#3529237f');
          line(x,384,384+(x-384)*.55,282,2,'#3e322a6e');
        }
        for(const y of [40,72,93]) {
          box(0,y-3,768,6,'#503828');
          for(let x=35;x<768;x+=124) {
            box(x,y,69,3,'#ffe8ad');spot(x+32,y,54,11,'#ffd87994');
          }
        }
        if(row===0){
          cafe();
          if(offset===0) {
            rect(279,102,248,37,'#28221d','#171816');
            g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffdeb1';
            g.font='18px Georgia,serif';g.fillText('C O F F E E   &   T E A',403,122,236);
          }
          // Menu placard on the pavement side of the interior glass.
          rect(19,212,65,112,'#815c40','#312519');
          box(23,217,57,97,'#252925');
          g.textAlign='center';g.fillStyle='#efdcbc';g.font='13px Georgia,serif';
          g.fillText('Menu',52,235);
          for(let i=0;i<7;i++){
            box(31,246+i*8,17+random()*12,1,'#f4dda9');
            box(62,246+i*8,9,1,'#ffe7af');
          }
        }
        if(row===1)atelierWindow(offset!==0);
        if(row>=2) {
          const walnut=row===3;
          rect(0,104,768,182,...(walnut?['#71492f','#b28758','#513928']:['#8e8172','#dfcfb3','#aa9e86']));
          for(let x=0;x<768;x+=walnut?8:86) {
            if(walnut)vert(x,104,6,177,'#322316','#724424','#99693e');
            else box(x,104,1,178,'#4a413c66');
          }
          for(let x=58;x<768;x+=174) {
            spot(x,104,66,152,'#fff3c3bc');
            spot(x,288,40,82,'#ffdb9482');
          }
          for(const x of [24,627]) {
            vert(x,104,115,182,'#272727','#775f4a','#322f29');
            box(x+52,104,4,182,'#18130e');
            box(x+96,187,4,16,'#eccb8e');
          }
          if(offset===0) {
            rect(240,225,287,83,'#e7d9bf','#a5957b','#847560');
            box(229,222,309,7,'#493d30');box(248,302,271,4,'#ffda88');
            for(const x of [278,453]) {
              box(x,205,41,20,'#24221f');box(x+18,224,6,4,'#25221e');
            }
            for(const x of [198,561])plant(x,314,1.3);
          } else {
            for(const x of [237,518]) {
              rect(x-69,256,138,55,'#8e6850','#4e372b');
              rect(x-64,280,128,25,'#ab7e5f','#735140');
              for(const d of [-1,1])box(x+55*d,305,6,15,'#262626');
            }
            plant(378,324,1.65);pendant(224,126,1.36);pendant(513,148,1.19);
          }
        }
        g.restore();
      }
      // Reflected street trees and quiet reflections from the opposite block.
      rect(0,0,w,384,'#0f1e2d89','#566a711c','#2543562a','#172b3b76');
      for(let x=0;x<w;x+=66) {
        const top=118+48*Math.sin(x*.012);
        box(x,top,63,296-top,'#637c8b1e');
        for(let y=top;y<278;y+=32)box(x,y,65,3,'#bad7da31');
      }
      for(let x of [102,675,1294]) {
        const z=50+random()*68;
        line(x,284,x+7,z,10,'#29313258');
        for(let j=0;j<9;j++) {
          const u=x-100+random()*200,v=z-64+random()*85;
          line(x,185,u,v,3,'#343a3542');
          for(let k=0;k<110;k++)oval(u+random()*105-51,v+random()*69-34,
            3+random()*8,3+random()*7,k%3?'#18332d13':'#9daa5014');
        }
      }
      for(let i=0;i<12;i++) {
        const x=i*128;
        vert(x,0,128,384,'#a8ccdc1f','#accdd000','#19283935');
        box(x,0,6,384,'#10171d');box(x+6,0,2,384,'#b8bdaf');
        box(x+8,0,3,384,'#19212794');
        if(i%3===0)vert(x,0,13,384,'#202c34','#a7957b','#433b36','#0c151c');
      }
      rect(0,0,w,79,'#0a1119d9','#18212800');
      box(0,78,w,7,'#151f26');box(0,78,w,1,'#bea989');
      box(0,258,w,3,'#fff4d78a');box(0,264,w,1,'#e6f1ee96');
      rect(0,360,w,24,'#44525d','#12202c');
      box(0,360,w,2,'#bdc2b8');
      g.restore();
    }
    finish(w,h,(x,y)=>x%128<8||y%384>360?17:88+19*Math.sin(x*.047));
  });
}

// Honed stone with a narrow joint, a recessed edge and a polished highlight.
// The repeat pitch is fixed in metres even on multistorey return panels.
export function honedStone() {
  return texture(192,384,(g,w,h)=>{
    const {random,box,rect,vert,line,finish}=atelier(g,8841);
    vert(0,0,w,h,'#888888','#dedede','#ffffff','#f2f1ee','#d3d3d3','#989898');
    for(let j=0;j<190;j++){
      const x=random()*w,y=random()*h;
      line(x,y,x+random()*80,y+random()*8,random()*2,'#765f4c0d');
    }
    for(let j=0;j<3600;j++)box(random()*w,random()*h,random()*3,random()*2,'#5f5d5b29');
    box(0,0,2,h,'#715d55');box(2,0,3,h,'#f3f1ec');
    box(w-5,0,2,h,'#a09f96');box(w-2,0,2,h,'#625e57');
    rect(0,0,w,12,'#595a5c','#4b4846','#f8f8f6','#ffffff00');
    finish(w,h,()=>255);
  });
}
