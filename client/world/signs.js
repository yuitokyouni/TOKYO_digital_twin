// A single canvas atlas for stone nameplates, wayfinding and shop fascias.
// 4 columns, 12 rows. The signs are typeset at runtime, without photographic assets.
export const sites=[
 ['東京常盤橋タワー','TOKYO TORCH','#20282b','#d9c4a0'],
 ['丸の内オアゾ','oazo','#292f31','#fff5db'],
 ['新丸ビル','SHIN-MARUNOUCHI BUILDING','#3a3026','#ecd7b2'],
 ['三井住友銀行','SMBC','#053f32','#fafdf3'],
 ['丸の内トラストタワー','MARUNOUCHI TRUST TOWER','#363537','#f2e5c7'],
 ['大手町タワー','THE OTEMACHI TOWER','#292e2c','#ede1cb'],
 ['パレスホテル東京','PALACE HOTEL TOKYO','#161c27','#e0bb76'],
 ['大手町プレイス','OTEMACHI PLACE','#25282b','#f5f0e6'],
 ['大手町ビル','OTEMACHI BUILDING','#c3bfb5','#252c30'],
 ['読売新聞東京本社','読売新聞','#252526','#f0e9dc'],
 ['大手町ワン','Otemachi One','#292c2d','#eed6a9'],
 ['東京サンケイビル','THE SANKEI BUILDING','#445362','#eff9ff'],
 ['星のや東京','HOSHINOYA TOKYO','#1f2325','#f4dca6'],
 ['日本経済新聞社','日本経済新聞社','#202731','#f7f7ee'],
 ['経団連会館','KEIDANREN KAIKAN','#696561','#fff7e0'],
 ['丸善・丸の内本店','MARUZEN','#101b2a','#f9d268'],
 ['大手町郵便局','JP 郵便局','#cb311b','#fffffb'],
 ['アマン東京','AMAN','#1b1b19','#f7f0db'],
 ['オーテモリ','OOTEMORI','#19332c','#efebd7'],
 ['みずほ銀行','MIZUHO','#11265c','#fff'],
 ['大手町の森','OTEMACHI FOREST','#34372b','#ffffed'],
 ['大手町ビル内郵便局','JP 郵便局','#ce3317','#fff'],
 ['読売大手町ホール','YOMIURI OTEMACHI HALL','#3b3635','#fcd898'],
 ['大手町仲通り','OTEMACHI NAKADORI','#303d3b','#f8f8ee'],
 ['三井物産','MITSUI & CO.','#303a40','#fff'],
 ['フォーシーズンズホテル東京大手町','FOUR SEASONS','#222528','#ffe9c5'],
 ['大手町ファーストスクエア','Otemachi First Square','#314b58','#ffffff'],
 ['丸の内仲通り','MARUNOUCHI NAKADORI','#273027','#fcf5e8'],
 ['大手町仲通り','OTEMACHI NAKADORI','#273027','#fcf5e8'],
 ['大手町駅','Otemachi Sta.','#10233e','#fafcfe'],
 ['大手町パークビル','OTEMACHI PARK BUILDING','#2e3031','#efd9c2'],
 ['大手町フィナンシャルシティ','OTEMACHI FINANCIAL CITY','#2b333a','#fff'],
 ['丸の内永楽ビル','MARUNOUCHI EIRAKU BUILDING','#343237','#ebdfc7'],
 ['日本生命丸の内ガーデンタワー','NISSAY MARUNOUCHI GARDEN TOWER','#242d2e','#f8efde'],
 ['丸の内二丁目ビル','MARUNOUCHI 2-CHOME BLDG.','#26292c','#e5dabe'],
 ['明治生命館','MEIJI SEIMEI KAN','#60564c','#fff1ce'],
 ['丸の内パークビル','MARUNOUCHI PARK BUILDING','#34332a','#feecda'],
 ['丸の内二重橋ビル','MARUNOUCHI NIJUBASHI BUILDING','#1c2d36','#fcfcf3'],
 ['東京ビル TOKIA','TOKYO BUILDING TOKIA','#504740','#fff4e7'],
 ['国際ビル','KOKUSAI BUILDING','#222427','#eedab2'],
 ['新東京ビル','SHIN-TOKYO BUILDING','#2a3539','#f2f7fa']
];
export function signAtlas(texture){
 return texture(3072,2304,g=>{
  const serif='Georgia,"Times New Roman","Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP",serif';
  const sans='Arial,"Hiragino Kaku Gothic ProN","Noto Sans CJK JP",sans-serif';
  sites.forEach(([jp,en,bg,fg],i)=>{
   g.save();g.translate(i%4*768,(i>>2)*192);g.fillStyle=bg;g.fillRect(0,0,768,192);
   const grad=g.createLinearGradient(0,0,40,192);
   grad.addColorStop(0,'#ffffff21');grad.addColorStop(.42,'#fff1');grad.addColorStop(.47,'#0000');grad.addColorStop(1,'#0003');
   g.fillStyle=grad;g.fillRect(0,0,768,192);
   const word=(t,x,y,size,w,weight='normal',face=serif,col=fg)=>{
    g.font=weight+' '+size+'px '+face;g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#0006';g.fillText(t,x+2,y+3,w);g.fillStyle=col;g.fillText(t,x,y,w);
   };
   const rule=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
   if(i===3){
    g.save();g.transform(1,0,-.32,1,0,0);rule(95,50,68,95,'#bada43');rule(95,102,68,43,'#80b234');g.restore();
    word('SMBC',271,103,91,227,'bold');word(jp,565,100,67,314,'bold',sans)
   }else if(i===1){
    word('丸の内',190,98,54,164);word('oazo',483,81,182,368,'normal',sans);rule(313,164,340,4,'#c05732')
   }else if(i===15){
    rule(25,20,718,3,fg);rule(25,169,718,3,fg);
    word('MARUZEN',384,97,118,660,'bold')
   }else if(i===16||i===21){
    word('JP',151,93,145,175,'italic bold',sans);word('郵便局',477,98,107,393,'bold',sans);rule(228,37,5,118,fg)
   }else if(i===19){
    word('MIZUHO',218,110,92,350,'bold');
    g.strokeStyle='#ec3949';g.lineWidth=9;g.beginPath();g.moveTo(79,66);g.bezierCurveTo(150,25,287,25,368,66);g.stroke();
    word(jp,569,102,78,310,'bold',sans)
   }else if(i===17||i===18||i===25){
    word(i===17?'A M A N':i===18?'O O T E M O R I':'F O U R   S E A S O N S',384,89,i===17?136:84,661,'normal',i===18?sans:serif);
    if(i!==18)word(i===17?'T O K Y O':'T O K Y O    A T    O T E M A C H I',384,158,23,560)
   }else if(i===9||i===13||i===8){
    word([...en.replace('OTEMACHI BUILDING',jp)].join(' '),384,92,105,676,'bold')
   }else if(i===7||i===10||i===5||i===0){
    if(i===7){rule(35,41,42,109,'#b9996c');rule(88,41,25,109,'#e1d9c6')}
    word(en,i===7?429:384,80,i===10?90:77,i===7?583:675,'normal',i===7?sans:serif);
    word(jp,i===7?430:384,149,35,550)
   }else{
    word(jp,384,75,81,698,'bold',i===2?serif:sans);
    word(en,384,150,32,678,'normal',sans)
   }
   g.restore()
  })
 },false)
}
