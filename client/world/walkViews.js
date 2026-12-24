// Viewpoints are in the same metric frame as scripts/plateau/geo.py.
// Angles in radians: yaw is clockwise from local north, elevation is positive up.
import {metroExits} from './nijubashi.js';
import {bearing,scenic,doors,inside,outside,onPaving,onRoad} from './realLayout.js';
const {sin,cos,PI,round}=Math;
export const views={};
const add=(id,label,x,z,yaw,elevation=0)=>views[id]={id,label,x,z,yaw,elevation};
add('club','日本工業倶楽部会館',-29.6,-172.45,.016,.365);
add('clubdoor','日本工業倶楽部会館 正面玄関',-29.4,-191.9,.035,.184);
add('tokioWorks','東京海上 新本店工事・仲通り',-100.35,-118.75,-1.433,.30);
add('tokioTimber','東京海上 仲通り側 足場',-102,-115,-1.31,.69);
add('tokioWide','東京海上 行幸通り・日比谷通り',-218,-49,.816,.54);
add('urban','アーバンネット大手町ビル',53.2,-569.04,2.266617,.37);
add('urbanFront','アーバンネット大手町ビル 正面',63,-568,2.23,.23);
add('shinSouth','新丸ビル 行幸通り側',-49.7,-62.1,.28,.58);
add('shinNorth','新丸ビル 北側',-47,-179,PI,.34);
add('shinEast','新丸ビル 東京駅側',3.8,-119.5,-PI/2,.285);
add('shinWest','新丸ビル 仲通り側',-98.7,-119.5,PI/2,.23);
add('fire','丸の内消防署',-437,-682,-.08,.21);
add('taxi','行幸通り',-84.5,1.5,.60,-.02);
add('station','東京駅 丸の内口',30,-5,PI*.5+.03,.09);
for(const [id,{label,foot,tilt}] of Object.entries(scenic)){
 if(!foot)continue;
 const {x,z,yaw}=foot;
 add(id,label,x,z,yaw,({meiji:.158,nakadori:.24,garage:.14,escalator:.155,startup:.087})[id]??(tilt||.04))
}
for(const p of Object.values(doors))add(p.id,p.label,p.x,p.z,p.yaw,.08);
add('escalator','明治安田ヴィレッジ 1F',-160.5,270.365,-PI/2,-.03);
add('otemachi','大手町ビル',-105,-494,-.027,.27);
add('nakadori','丸の内仲通りビル',-145.15,249,.09,.21);
add('atrium','明治安田ヴィレッジ アトリウム',-132,286,-1.58,.294);
add('passage','北口からアトリウムへ',-161.8,278.3,-2.39,.28);
add('office','北口 1F通路',-161.8,262,Math.PI,.04);
add('express','仲通り側 3F直通エスカレーター',-126,285,-2.10,.23);
add('forum','東京国際フォーラム',96,421,-2.27,.19);
add('kaikan','東京會舘 正面玄関',-198,527,.045,.23);
add('kaikanwest','東京會舘 西側',-247,481,1.57,.26);
add('plaza','東京国際フォーラム 地上広場',111,423,-2.85,.21);
add('lifts','エレベーター乗り場',-169.06,270.93,-2.48,-.043);
add('liftreturn','エレベーターホール 西側',-177.15,272.38,1.761,-.048);
add('westhall','日比谷通りからの眺め',-199.5,285.4,1.57,.41);
add('escalatorside','X字エスカレーター',-172.75,274.24,-.27,.16);
add('lifthall','エレベーターホール',-166.3,272.69,-1.49,-.034);
add('sankei','東京サンケイビル',-1,-622,-1.521,0.217);
add('sankeiNear','東京サンケイビル 広場',-16,-624,-1.505,0.19);
add('sankeiHigh','東京サンケイビル 上層部',-1,-622,-1.52,0.93);
add('yomiuri','読売新聞東京本社',-143,-566,-0.045,0.238);
add('yomiuriNear','読売新聞東京本社 正面',-142,-583.8,-0.045,0.158);
add('maru2','丸の内二丁目ビル',-114.39,183.64,1.58214,0.19);
add('maru2near','丸の内二丁目ビル 入口',-100.51,183.51,1.582,0.095);
add('maru2Happ','丸の内二丁目ビル 仲通り側',-101.29,176,1.584,0.055);
add('maru2Le','丸の内二丁目ビル 路面店',-101.56,191.55,1.58,0.05);
add('maru2Bac','丸の内二丁目ビル 南角',-102,222.6,1.58,0.04);
add('policeWest','丸の内警察署',-224.9,750,1.5924,0.245);
add('policeHibiya','丸の内警察署 日比谷通り側',-260,749.2,1.5924,0.29);
add('brick','丸の内ブリックスクエア',-104.1,379.44,0.777,0.235);
add('brickStreet','一号館広場 入口',-103.7,375.1,0.979,0.222);
add('brickClose','時計の渡り廊下',-97.16,372.91,0.796,0.252);
add('brickCourt','広場から仲通りへ',-70.24,345.71,-2.35,0.178);
add('hanahiro','HANAHIRO CQ',-101.7,369.4,0.471,0.092);
add('robuchon','ラ ブティック ドゥ ジョエル・ロブション',-95.41,377.15,1.136,0.1);
add('glassPlaza','東京国際フォーラム ガラス棟',80,505,1.192,0.69);
add('hallEntrance','ホールA 入口',101,437.5,-1.57,0.19);
add('babasakiEast','馬場先通りからフォーラムへ',136,380,-2.67,0.33);
add('notice','明治安田ヴィレッジ 北口の掲示',-159.42,253.24,3.14,-0.28);
add('maruNear','丸ビル 東京駅側玄関',-5.01,56,-1.57,0.12);
add('cross3b','日比谷通り・丸の内3rd',-208.3,251.75,-1.046,0.075);
add('garb','GARB Tokyo',-113.62,143.896,-1.570796,0.192);
add('beams','BEAMS PLUS',-113.62,160.76,-1.570796,0.192);
add('caban','CABaN',-113.62,169.192,-1.570796,0.192);
add('tumi','TUMI',-113.62,186.056,-1.570796,0.192);
add('kaneko','金子眼鏡店',-113.62,202.92,-1.570796,0.192);
add('pagliaccio','パリアッチョ',-113.62,219.784,-1.570796,0.192);
for(const p of metroExits)add(p.id,p.label,p.x,p.z,p.yaw,.04);
add('moatFront','皇居外苑・石垣',-244.4,298.65,-1.53,0.103);
add('villageWest','明治安田ヴィレッジ 日比谷通り側',-244.8,263.25,1.958,0.5);
add('villageTower','明治安田生命ビル',-244.4,263.13,1.898,0.57);
add('lowGlass','明治安田ヴィレッジ 低層棟',-243.62,262.34,1.79,0.368);
add('seimeikan','明治生命館',-246,326,1.565,0.296);
add('atriumReverse','アトリウム 皇居側',-167.3,282.35,-1.61,0.31);
// Additional office facades and repeat inspection positions.
add('finEast','フィナンシャルシティ 東側',14.32,-681.52,-1.1813,0.54);
add('finSouth','サウスタワー',-63,-655,0.1107,0.27);
add('finAtrium','フィナンシャルシティ アトリウム',12.43,-746.18,-1.8865,0.22);
add('finNorth','ノースタワー',10,-780,-1.5338,0.28);
add('finAvenue','大手町仲通り',-110,-720,0.0132,0.16);
add('finLobby','グランキューブ',-242.11,-761.89,1.5123,0.21);
add('finCubeEast','グランキューブ 東側',-104,-737,-0.5619,0.27);
add('mcHibiya','三菱商事ビル 日比谷通り側',-210,86.4,1.31,0.17);
add('mcSouth','三菱商事ビル 南側',-143,121,-0.7,0.46);
add('mcGranite','三菱商事ビル 上層',-225,108,1.28,0.61);
add('nakaBuilding','丸の内仲通りビル 東面',-103.35,171.3,-1.56,.18);
add('mc231a','三菱商事ビル 231 PLACE',-110,77.2,-1.553,.19);
add('mcNaka','三菱商事ビル 仲通り側',-103,87.8,-1.49,.14);
add('mcNakaDoor','三菱商事株式会社 玄関',-112,90,-1.55,.16);
add('mcPlaque','三菱商事株式会社 軒下',-117.9,90.19,-1.553,.31);
add('nykRolex','郵船ビル 旧ロレックス窓口',-105,48.6,-1.56,.17);
add('nykRolexDoor','郵船ビル 仲通り南端',-110.5,48.6,-1.56,.28);
add('nykEntry','郵船ビル 行幸通り側',-179.1,4.8,3.09,0.143);
add('nykHibiya','郵船ビル 日比谷通り側',-241,-21,2.24,0.47);
add('nykMiyake','郵船ビル 仲通り側',-104.3,37.6,-1.19,0.17);
add('park','丸の内パークビル 東側',10,287,-1.555,0.235);
add('parkNorth','丸の内パークビル 北東角',21,247,-2.39,0.413);
add('parkEastDoor','丸の内パークビル 石造回廊',-5,282,-1.526,0.214);
add('parkLamp','旧八重洲ビルのアーチ',-9.52,288.6,-0.86,0.21);
add('parkSouthEast','丸の内パークビル 高層部',27,389,-0.758,0.646);
add('kdNE2','経団連会館・北東',-219,-826,-2.41,.62);
add('jaSE','JAビル・南東',-320,-699,-.42,1.02);
add('jaSouth','JAビル',-334,-695,-0.07486,0.42);
add('jaPair','JAビルと経団連会館',-315,-687,0.15935,0.99);
add('keidanren','経団連会館・東面',-215,-743,-1.40565,0.45);
add('keidanrenSouth','経団連会館',-264,-698,-0.1892,0.32);
add('otemonDoor','大手門タワー・ENEOSビル',-387.47,-447.95,1.54883,0.19);
add('otemonNorth','大手門タワー・北面',-346,-492,3.10935,0.16);
add('hotoria','ホトリア広場・西',-382,-491,1.5708,0.075);
add('hotoriaEast','ホトリア広場・東',-304,-493,-1.60851,0.035);
add('hotoriaGarden','ホトリア広場・北',-383,-533,2.63999,-0.05);
add('stream','ホトリア広場の小川',-377.8,-540,2.93,-0.14);
add('lab','3×3 Lab Future',-364,-493,3.08,0.15);
add('parkDoor','大手町パークビル',-208,-529.23,-1.5764,0.16);
add('parkGarden','ホトリア広場',-405.37,-539.49,1.8705,0.19);
add('parkStone','大手町パークビル 東側',-239.47,-531.73,-1.8242,0.15);
add('oneDoor','Otemachi One タワー',-211.11,-634.55,-1.4568,0.21);
add('oneConnection','Otemachi One 南口',-314,-577,0.0159,0.29);
add('oneForest','三井物産ビル・西庭',-427,-637,1.5708,0.21);
add('oneTwin','Otemachi One 全景',-425.48,-564.79,1.0294,0.615);
add('tokiaTower','東京ビル TOKIA',-7.2,292,1.68,0.683);
add('tokiaSouth','東京ビル 南西角',32,372,0.741,0.538);
add('tokiaWest','東京ビル 西側',62.5,371.2,0.573,0.582);
add('tokiaWide','大名小路から東京ビルへ',-9.4,243,2.116,0.528);
add('mufg','MUFG本館 建替地',10.3,291.35,1.58,0.006);
add('maruWest','丸ビル 仲通り側',-99.4,80,PI/2,.21);
add('maruSouth','丸ビル 丸の内2nd側',-80,114,0,.275);
add('maruDown','仲通り 地下入口',-94.2,61.1,PI,-.07);
add('maruNaka','丸ビル 仲通り側全景',-105,74,PI/2,.14);
add('maruStairs','丸の内2nd 地下入口',-67,113.4,0,-.06);
add('forumSteps','フォーラム 京葉線連絡口',111,444.5,0,-.06);
add('stationEnd','東京駅 丸の内南口南側',127,165,.935,.25);
add('stationTrack','東京駅 南端と高架',171,178,-.32,.265);
add('hatobus','はとバスのりば付近',148.5,196,1.53,.076);
add('southRoad','東京駅南側の車道',123,127,2.24,.025);
add('tokiaRail','東京ビル 線路側',168,300,-1.57,.66);
add('tokia11','東京ビル 11番方面',103,365.8,0,-.14);
views.tokia7=views.tokia11; // previously shared URL
add('stationDoor','東京駅 丸の内南口',110,98.88,PI/2,.18);
add('jpMorgan','東京ビル 東面',148.4,257,-PI/2,.046);
add('kitteSide','KITTE 駅側',169,171,-1.37,.202);
add('kitteEntry','KITTE 正面',66,124.85,PI,.29);
add('yurakuchoEast','東京交通会館 北側',189.44,655.77,1.3858,.04);
add('kotsuGarage','東京交通会館 駐車場前',193.84,648.25,2.2585,.04);
add('yurakuchoOverpass','有楽町・旧高架下',228,642.64,1.62,.05);
add('otemonFoot','大手門タワー 足元',-386.18,-477.28,1.8483,.04);
add('sankeiNorth','東京サンケイビル 北面',-87.84,-650.91,3.1905,.04);
add('maruNorth','丸ビル 行幸通り側',-49,2.4,PI,.45);
add('maruSide','丸ビル 丸の内2nd側 館名板',-49,110,0,.45);
add('maruFacing','丸ビル 東京駅側正面',6,56,-PI/2,.134);
add('maruRoad','丸ビル 都道402号から',1.22,68.91,248*PI/180-2*PI,5*PI/180);
add('forestRoad','大手町の森 永代通りから',-100.36,-393.37,45*PI/180,4*PI/180);
add('stationCloser','東京駅 丸の内駅前広場',74.84,19.75,1.1641,.04);
export const viewOrder=[
 'yurakuchoEast','kotsuGarage','yurakuchoOverpass','otemonFoot','sankeiNorth','stationCloser','maruFacing','maruRoad','forestRoad',
 'maruNaka','mcNaka','mcNakaDoor','nykRolex','maruNorth','maruSide','shinEast','shinSouth','urban','tokioWorks',
 'stationDoor','kitteSide','kitteEntry','jpMorgan',
 'stationEnd','stationTrack','hatobus','tokiaRail','tokia11',
 'maruWest','maruSouth','maruDown','maruStairs','forumSteps',
 'club','station','maruNear','mcHibiya','mc231a','nykEntry','park','parkSouthEast','tokiaTower','mufg','brick','hanahiro','robuchon','garden','maru2','kaneko','tumi','walk','nakadori',
 'meiji','garage','startup','escalator','lifthall','escalatorside','atrium','passage','express',
 'niju3','niju1','cross3b','moatFront','villageWest','atriumReverse','forum','glassPlaza','hallEntrance','babasakiEast','kaikan','policeWest',
 'otemachi','parkDoor','parkGarden','stream','hotoria','otemonDoor','lab','jaSouth','jaPair','keidanrenSouth','kdNE2','oneDoor','oneForest','oneTwin','finAtrium','finSouth','finNorth','finLobby','finAvenue','sankei','yomiuri','forest','fire','taxi','clubdoor'
];
import {gridToGeo as geographic} from '../sim/survey.js';
export {geographic};
// Outdoor panoramas checked on 2026-12-24. A missing pano must not fall
// through to the nearest restaurant or station, so omit 'viewpoint' on pins.
const roadComparisons=[
 {id:'maruRoad',pano:'Zs7bWmyIdxvdNNA1TM0zDQ',date:'2026年11月',heading:262,pitch:5,fov:75,
  near:(x,z)=>x>=-13&&x<=6&&z>=44&&z<=71},
 {id:'forestRoad',pano:'fevvbkvQy8fxJYQW6Hw1vQ',date:'2026年11月',heading:59,pitch:4,fov:80,
  near:(x,z)=>x>=-102&&x<=-52&&z>=-499&&z<=-391}
];
export const comparisonAt=({x,z})=>roadComparisons.find(p=>p.near(x,z));
export function mapAt({x,z}){
 const {lat,lon}=geographic(x,z);
 return 'https://www.google.com/maps/search/?'+new URLSearchParams({api:'1',query:lat.toFixed(6)+','+lon.toFixed(6)})
}
export function streetView({x,z,yaw,elevation=0},fov=80){
 const ref=comparisonAt({x,z});
 if(ref)return 'https://www.google.com/maps/@?'+new URLSearchParams({api:'1',map_action:'pano',pano:ref.pano,heading:ref.heading,pitch:ref.pitch,fov:ref.fov});
 const {lat,lon}=geographic(x,z);
 const heading=(360+(yaw+bearing)*180/PI%360)%360;
 const params=new URLSearchParams({api:'1',map_action:'pano',viewpoint:lat.toFixed(6)+','+lon.toFixed(6),heading:heading.toFixed(1),pitch:(elevation*180/PI).toFixed(1),fov:round(Math.min(100,Math.max(10,fov)))});
 return 'https://www.google.com/maps/@?'+params
}
export function viewHash({x,z,yaw,elevation=0}){
 return '#at/'+[x,z,yaw,elevation].map((n,i)=>n.toFixed(i<2?2:4)).join('/')
}
export function parseView(hash){
 if(!hash.startsWith('#at/'))return null;
 const values=hash.slice(4).split('/');
 if(values.length!==4||values.some(s=>!s.trim()||!Number.isFinite(+s)))return null;
 const [x,z,yaw,elevation]=values.map(Number);
 if(outside(x,z,.28)||inside(x,z,.28)||Math.abs(yaw)>1e5||Math.abs(elevation)>1.4)return null;
 return {x,z,yaw,elevation}
}
// Only relocate to walkable ground. A map tap on a building or road uses a
// nearby footway. Custom interiors are accessible through dedicated links.
export function sidewalkNear(p,blocked=()=>false){
 for(let r=0;r<=112;r+=r<10?1:2){
  const steps=Math.max(1,Math.ceil(r*3.6));
  for(let j=0;j<steps;j++){
   const a=j*2*PI/steps,x=p.x+sin(a)*r,z=p.z+cos(a)*r;
   if(onPaving(x,z)&&!onRoad(x,z)&&!outside(x,z,.32)&&!inside(x,z,.36)&&!blocked(x,z,.33))return {x,z,yaw:r?-a:0}
  }
 }
 return null
}
