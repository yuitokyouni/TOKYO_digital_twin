// Original menu illustrations. Neither the dishes nor panel order identify tenants.
export function gardenPosters(ink){
 const menus=[
  ['にぎり寿司','NIGIRI SUSHI','まぐろ・サーモン・白身','#b33526','#24333a'],
  ['醤油らーめん','SHOYU RAMEN','半熟味玉と焼豚','#97421b','#c8d6db'],
  ['海老天丼','TEMPURA','海老と季節の野菜','#996724','#742711'],
  ['カツカレー','KATSU CURRY','香り豊かなスパイス','#805331','#184865'],
  ['抹茶の甘味','MATCHA','白玉と小豆を添えて','#57743b','#b2c3bd']
 ];
 return menus.map(([jp,en,caption,accent,glaze],i)=>ink(256,384,(g,r,t,grad)=>{
  let seed=8231+i;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const oval=(x,y,w,h,c,a=0)=>{
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,2*Math.PI);g.fill()
  };
  const speckle=(x,y,w,h,count,colors,size)=>{
   for(let j=0;j<count;j++){
    const a=random()*6.283,p=Math.sqrt(random());
    oval(x+w*p*Math.cos(a),y+h*p*Math.sin(a),size,size*.53,colors[j%colors.length],a*3)
   }
  };
  const cream='#fff8de',greens=['#89ad44','#375526','#a5b94d'];
  const crumb=['#fcb943','#d67c23','#ffda80','#ad5918'];
  r(0,0,256,384,grad(0,0,14,384,['#f6f4ea','#ffffff','#fffcf4','#f1efe7']));
  r(26,27,63,1,accent);r(167,27,63,1,accent);
  t('丸 の 内',128,26,11,62,accent);
  t(jp,128,58,26,213,'#302721');t(en,128,83,11,162,accent);
  t(caption,128,319,14,207,'#493e34');
  r(38,342,180,1,'#beb5a4');t('日本生命丸の内ガーデンタワー',128,359,10,212,'#584d43');
  g.save();g.translate(128,199);
  for(let n=0;n<6;n++)oval(2,7,99+n,94+n,'#482e1711');
  oval(0,0,100,95,grad(-57,-94,63,90,['#dad7c8',glaze,'#1f2020']));
  oval(0,0,96,91,glaze);oval(0,0,90,85,'#ffeeb952');
  oval(0,0,89,84,grad(0,-84,0,84,['#161a1baa',glaze,'#fffeeb30']));
  if(i===0){
   g.rotate(-.31);
   for(let k=0;k<6;k++){
    const x=(k%3-1)*43,y=k<3?-34:33;
    oval(x+2,y+4,20,32,'#0008');oval(x,y,18,31,cream);
    oval(x,y-3,19,32,['#c83f36','#fa7d3e','#eee1c7'][k%3]);
    for(let j=-2;j<=2;j++)oval(x,y+j*10-4,14,1.4,'#fff9e884',-.39)
   }
   speckle(4,-2,27,5,24,greens,3)
  }else if(i===1){
   oval(0,0,86,81,'#8d4218');
   for(let j=0;j<48;j++){
    const a=random()*6.283;
    g.beginPath();g.ellipse(38*Math.cos(a),39*Math.sin(a),36,17,a,0,5);
    g.lineWidth=2;g.strokeStyle=j%2?'#f7d888':'#d99139';g.stroke()
   }
   for(const x of [-44,-17]){
    oval(x,-32,27,31,'#83422b');oval(x,-32,24,28,'#ecae78');
    oval(x,-32,19,23,'#b15a38');oval(x,-32,13,16,'#dc956b')
   }
   oval(41,-23,23,29,cream,.42);oval(39,-21,16,17,'#fc9e13');
   speckle(-28,33,36,22,78,greens,5)
  }else if(i===2||i===3){
   oval(0,0,85,80,cream);speckle(0,0,82,77,420,['#eddac0','#fff','#e3d9ca'],3);
   if(i===2){
    speckle(24,35,44,31,55,greens,6);
    for(const x of [-38,-8,22]){
     g.save();g.translate(x,-5);g.rotate(.4);
     for(const d of [-1,1])oval(4*d,-53,6,17,'#d44920',.37*d);
     oval(0,6,15,50,'#d78b28');speckle(0,6,15,50,104,crumb,4);
     g.restore()
    }
   }else{
    oval(3,25,76,54,'#7e3b13');speckle(4,32,63,40,75,['#9f501b','#b36024','#6e320e'],5);
    g.rotate(-.28);
    for(let k=-3;k<=3;k++){
     const x=k*19,h=34-k*k*1.55;
     oval(x,-7,10,h,'#793212');speckle(x,-9,7,h-2,45,crumb,3)
    }
    speckle(-32,-54,15,6,22,greens,2)
   }
  }else{
   speckle(31,24,43,47,172,['#541a21','#823738','#b5634e'],5);
   for(const [x,y] of [[-41,42],[-57,12],[-56,-19],[21,-53],[49,-34]]){
    oval(x,y+3,17,17,'#64523c64');oval(x,y,16,16,cream)
   }
   oval(-11,-9,44,42,grad(-37,-48,22,24,['#c9d676','#76972c','#425719']));
   speckle(-11,-9,40,38,130,['#2b400d70','#daea884d'],1.8);
   speckle(-3,-8,10,7,6,['#f0c755'],2)
  }
  g.restore()
 }))
}
