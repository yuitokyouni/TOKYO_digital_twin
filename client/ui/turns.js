// Distances are internal model units, never walking distances for visitors.
// Join adjacent bends around a stair rail into one instruction.
export function turns(points){
 const segments=[];
 let length=0;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],size=Math.hypot(b.x-a.x,b.z-a.z);
  if(size>.01)segments.push({at:length,yaw:Math.atan2(b.x-a.x,a.z-b.z)});
  length+=size
 }
 const bends=[];
 for(let i=1;i<segments.length;i++){
  const {at,yaw}=segments[i],delta=yaw-segments[i-1].yaw;
  const angle=Math.atan2(Math.sin(delta),Math.cos(delta));
  if(Math.abs(angle)<.55)continue;
  const prev=bends.at(-1);
  if(prev&&at-prev.at<4.5&&prev.angle*angle>0){
   prev.angle+=angle;prev.end=at
  }else bends.push({at,end:at,angle})
 }
 return bends.filter(b=>Math.abs(b.angle)>1&&length-b.at>2.2)
  .map(b=>({from:length-b.at,to:length-b.end,right:b.angle>0,back:Math.abs(b.angle)>2.45}))
}
export function upcoming(bends,ahead){
 return bends?.find(b=>ahead-b.from<=12&&ahead>=b.to-1)
}
export function turnText(b,en){
 if(b.back)return b.right?(en?'Double back to the right':'右に折り返す'):(en?'Double back to the left':'左に折り返す');
 return b.right?(en?'Turn right':'右に曲がる'):(en?'Turn left':'左に曲がる')
}

// Only for the south dome walk, using the actual scene, sign and bend.
// The platform track is a model example, not a departure recommendation.
const forward='M12 21V3M5 10l7-7 7 7',down='M3 4h5v5h5v5h5v6M13 16l5 5 5-5';
const left='M20 21v-7q0-5-5-5H3M9 3L3 9l6 6';
const right='M4 21v-7q0-5 5-5h12M15 3l6 6-6 6';
const backRight='M4 21V10a7 7 0 0 1 14 0v9M13 14l5 6 5-6';
const backLeft='M20 21V10a7 7 0 0 0-14 0v9M1 14l5 6 5-6';
export function southCue(scene,zone,b,en,x,z){
 const turn=b?.back?(b.right?backRight:backLeft):(b?.right?right:left);
 const lines=(stage,english,japanese,sign,icon=forward)=>[en?english:japanese,sign,stage+' / 6   ·   '+(en?'Keiyo Line preview':'京葉線の予行'),icon,stage];
 if(scene==='southDome')return lines(1,'Go down to B1 toward Dorin no Hiroba','動輪の広場方面へ下りる','丸の内南口　→　B1 動輪の広場',down);
 if(scene==='brickWay'){
  if(z> -3&&x>68&&!b)return lines(4,'Go down to the B3 mezzanine','中間階まで下りる','京葉線　中間階 B3',down);
  if(zone.includes('改札内'))return lines(4,b?.back?turnText(b,en):'Head for the descent to the B3 mezzanine',b?.back?turnText(b,en):'中間階への下り口まで進む','京葉線　中間階 B3',b?.back?turn:forward);
  if(zone.includes('京葉地下丸の内口'))return lines(3,'Enter the Keiyo Underground Marunouchi Gate','京葉地下丸の内口の改札を通る','B2　京葉地下丸の内口');
  if(b&&!b.right&&!b.back)return lines(2,'Turn left at the end of the passage','突き当たりを左へ','京葉アートロード　→　馬場先通り',left);
  if(zone.includes('馬場先')||x> -12.75&&z> -3)return lines(3,'Continue toward the Keiyo ticket gates','京葉線の改札へ直進','京葉地下丸の内口');
  if(zone.includes('12番')||z> -28&&z< -13)return lines(2,'Pass Exit 12 and keep going','12番出口を通り過ぎて直進','12番　丸の内パークビル');
  return lines(2,'Keep straight toward the Keiyo Line','京葉線方面へ直進','動輪の広場　→　京葉アートロード')
 }
 if(scene==='keiyoB3'&&b?.right&&!b.back)return lines(5,'Turn right twice around the railing','下り切ったら手すりに沿って右に2回曲がる','中間階 B3　→　ホーム B4',backRight);
 if((scene==='keiyoB4'&&x> -80)||(scene==='keiyoB3'&&z< -9&&!b))return lines(6,'Continue down to the platform','ホームまで下りる','B4　京葉線ホーム',down);
 if(scene==='keiyoB3')return lines(5,b?turnText(b,en):'Follow the platform signs to B4',b?turnText(b,en):'ホームへの下り口へ','B3　→　B4　京葉線',b?turn:forward);
 if(scene==='keiyoB4')return lines(6,'Check the board for a train stopping at Maihama','舞浜に停まる列車と番線を発車標で確認','B4　京葉線ホーム　·　舞浜 Maihama','M4 13l5 5L21 5')
}
