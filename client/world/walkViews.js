import {kitteView} from './kitteLayout.js';
// Viewpoints are in the same metric frame as scripts/plateau/geo.py.
// Angles in radians: yaw is clockwise from local north, elevation is positive up.
import {metroExits} from './nijubashi.js';
import {bearing,scenic,doors,inside,outside,onPaving,onRoad} from './realLayout.js';
import {villageStreet} from './villageLayout.js';
const {sin,cos,PI,round}=Math;
export const views={};
const add=(id,label,x,z,yaw,elevation=0)=>views[id]={id,label,x,z,yaw,elevation};
add('club','日本工業倶楽部会館',-29.6,-176.05,.016,.329);
add('clubdoor','日本工業倶楽部会館 正面玄関',-29.4,-191.9,.035,.184);
add('tokioWorks','東京海上 新本店工事・仲通り',-100.35,-118.75,-1.433,.30);
add('kandabashiGuide','日比谷通り 神田橋入口の予告標識',-228.7,-238,.426,.316);
add('wadakuraRoutes','和田倉門 国道1号と都道404号',-206.42,-69.1,2.13,.398);
add('hibiyaMedian','日比谷通り 銀行会館前の中央分離帯',-219.3,-199.8,-.199,-.088);
add('wadakuraHead','大手町駅D3前の信号機',-206.25,-172.92,-2.77,.53);
add('wadakuraD3','日比谷通り 大手町駅D3脇の横断歩道',-209.4,-178,2.80,.13);
add('wadakuraSouth','日比谷通り 和田倉門方面の歩道',-203.75,-133.1,3.185,.115);
add('tokioTimber','東京海上 仲通り側 足場',-102,-115,-1.31,.69);
add('tokioWide','東京海上 行幸通り・日比谷通り',-218,-49,.816,.54);
add('urban','アーバンネット大手町ビル',53.2,-569.04,2.266617,.37);
add('urbanFront','アーバンネット大手町ビル 正面',63,-568,2.23,.23);
add('shinmaruEast','新丸ビル 東京駅側入口',-8.45,-102.1176,-PI/2,.08);
add('shinmaruWest','新丸ビル 仲通り側入口',-87.55,-102.1176,PI/2,.08);
add('stationOblique','東京駅 丸の内駅舎 北寄りから',89,-47,2.2278712625,.15);
add('stationPavilion','東京駅 中央部・御車寄せ',86,-9,PI/2,.29);
add('stationNorthFront','東京駅 丸の内北口外観',113,-116.88,PI/2,.04);
add('stationCentralFront','東京駅 丸の内中央口外観',116,-36.26,PI/2,.09);
add('oazo','丸の内オアゾ　東京駅から',137,-173,-.44,.28);
add('oazoDoor','丸の内オアゾ　正面',115,-195,.12,.40);
add('oazoKitaguchi','丸の内北口ビル　線路側',178,-360,-2.63,.35);
add('oazoPilotis','丸の内北口ビル　列柱と玄関',170,-333,-1.61,.19);
add('oazoNissay','日本生命丸の内ビル',115,-146,-.70,.58);
add('oazoCenter','新丸の内センタービル　永代通り側',127,-398,-2.60,.54);
add('oazoHotel','丸ノ内ホテル　曲面の客室棟',174,-210,-.60,.42);
add('oazoGlass','丸の内オアゾ　ガラスの庇',118,-202,0,.29);
add('stationNorthDoor','東京駅 丸の内北口入口',121.83,-116.88,PI/2,.12);
add('stationM12','東京駅 M12 地下入口',121.25,-143,-PI/2,-.04);
add('stationCentralDoor','東京駅 丸の内中央口入口',126.7,-36.26,PI/2,.08);
add('shinSouth','新丸ビル 行幸通り側',-49.7,-62.1,.28,.58);
add('shinFromClub','新丸ビル スタート地点から',views.club.x,views.club.z,-2.805,.287);
add('shinGarage','新丸ビル 北側駐車場口',-24.5,-181.65,-2.822,.285);
add('shinCorner','新丸ビル 北東ピロティ',-17.65,-164.5,-1.53,.148);
add('shinAvenue','新丸ビルと丸の内仲通り',-98.62,-177.50,2.918,.088);
add('shinNorth','新丸ビル 北側',-47,-179,PI,.34);
add('shinEast','新丸ビル 東京駅側',3.8,-119.5,-PI/2,.285);
add('shinWest','新丸ビル 仲通り側',-98.7,-119.5,PI/2,.23);
add('fire','丸の内消防署',-437,-682,-.08,.21);
add('taxi','行幸通り',-84.5,1.5,.60,-.02);
add('station','東京駅 丸の内口',30,-5,PI*.5+.03,.09);
for(const [id,{label,foot,tilt}] of Object.entries(scenic)){
 if(!foot)continue;
 const {x,z,yaw}=foot;
 add(id,label,x,z,yaw,({meiji:.158,walk:.26,nakadori:.24,garage:.14,escalator:.155,startup:.087})[id]??(tilt||.04))
}
for(const p of Object.values(doors))add(p.id,p.label,p.x,p.z,p.yaw,.08);
add('escalator','明治安田ヴィレッジ 1F',-160.5,270.365,-PI/2,-.03);
add('otemachi','大手町ビル',-105,-494,-.027,.27);
add('nakadori','丸の内仲通りビル',-145.15,249,.09,.21);
add('walkNorth','丸仲WALK 北口',-154.46,121,-PI+.03,.125);
add('walkSouth','丸仲WALK 南口',-157.7,242,0,.203);
add('walkTerrace','丸仲WALK テラス',-157.7,176,PI,.12);
add('nykGap','日比谷通り 郵船ビルと三菱商事ビルの間',-214.4,64.05,1.605,.17);
add('nykPassage','郵船ビル 南側の通路',-204.4,61.52,PI/2+.0107,.07);
add('nykEast','三菱商事ビル 北側の通路',-139.4,62.2,-PI/2+.0107,.09);
add('mcMedian','三菱商事ビル前 日比谷通り',-223.45,115.5,.01,.02);
add('kishimotoNear','日比谷通り 岸本ビル角',-207.6,236.78,-.65,-.135);
add('atrium','明治安田ヴィレッジ アトリウム',-132,286,-1.58,.294);
add('passage','北口からアトリウムへ',-161.8,278.3,-2.39,.28);
add('atriumSouth','アトリウム 南通路',-161.82,309.48,PI-.054,.053);
add('southLamp','明治生命館の壁灯と展示窓',-161.82,318.41,PI-.034,.065);
add('southCourt','センチュリーコート前・南口',-161.41,361.05,-PI+.436,.024);
add('southChair','南通路 家具のショーウィンドー',-161.9,361.73,.126,.086);
add('southGuide','馬場先通りから南口へ',-160.13,373.47,.034,-.081);
add('southGlass','南通路のガラス屋根',-161.8,353.8,PI,.953);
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
// Street side of the Meiji Yasuda Village thresholds (client/world/villageLayout.js).
for(const p of villageStreet)if(!p.hidden)add(p.key,p.label,p.stand[0],p.stand[1],p.yaw,p.key==='villageExpress'?.12:.02);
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
add('eitai','永代通りから大手門へ',-257.45,-379.1,-1.564,.257);
add('eitaiGuide','永代通り　大手門手前の方面案内',-278,-379,-1.573,.289);
add('eitaiWalk','三井住友銀行本店前の並木道',-254.4,-369.2,-1.531,.11);
add('oteSignal','日比谷通り　大手町交差点北側',-205.2,-395.1,-1.045,.171);
add('oteSignalBefore','日比谷通り　大手センタービル向かい',-206,-418,-1.28,.175);
add('oteCenter','大手センタービル　正面',-240.6,-449.4,-1.563,.178);
add('oteLobby','大手センタービル　玄関',-253.66,-449.88,-1.568,.107);
add('oteC10','大手町駅 C10　永代通り',-292.5,-405.6,1.35,0);
add('otemonSouth','大手門タワー　永代通り側',-346.68,-400.86,.54,.167);
add('otemonSign','大手門タワー　社名板',-328.45,-401.22,-.67,.162);
add('otemonEast','大手門タワー　東面',-303.1,-448.7,-1.567,.221);
add('oteMoat','皇居　大手濠の石垣と木立',-387.3,-457,-1.78,.051);
add('oteBank','大手濠　水際の歩道',-422,-468,-2.13,.014);
add('oteGate','皇居　大手門',-424,-386.3,-1.496,.087);
add('smbcMain','三井住友銀行本店ビル　日比谷通り側',-236,-343,-1.63,.14);
add('smbcEast','三井住友銀行本店東館　日比谷通りの玄関',-207.28,-342.85,1.76,0.139);
add('smbcWide','三井住友銀行東館　列柱と並木',-220,-345,1.879,0.286);
add('smbcNorth','三井住友銀行東館　ライジング・スクエア',-144.18,-367.58,3.438,0.17);
add('marutera','丸の内テラス　丸テラ広場',-108,-354.6,4.1,0.13);
add('maruteraE','丸の内テラス　仲通りの入口',-98,-339,4.17,0.21);
add('mizuho','みずほ丸の内タワー　南東角',-96.74,-191.4,-0.69,0.31);
add('mizuhoSign','みずほ丸の内タワー　仲通りの玄関',-106.199,-204.655,-1.32,0.028);
add('ginkoKaikan','銀行会館　日比谷通り側',-216.04,-180,0.65,0.33);
add('ginkoSign','銀行会館　銘板と植栽',-198.565,-209.608,1.423,-0.158);
add('wadakuraKoji','和田倉小径　仲通りから',-103.5,-278.32,-1.56,0.15);
add('mutb','三菱UFJ信託銀行本店　東京駅側',2.82,-237.35,-0.884,0.231);
add('mutbCafe','三菱UFJ信託銀行本店　仲通りのカフェ',-89.4,-209.8,0.64,0.18);
add('mutbCourt','三菱UFJ信託銀行本店　吹き抜けの庭',-80.65,-199.47,0.603,-0.274);
add('mutbSW','三菱UFJ信託銀行本店　南西角',-93,-192.5,0.54,0.36);
add('otemonDoor','大手門タワー・ENEOSビル',-387.47,-447.95,1.54883,0.19);
add('otemonNorth','大手門タワー・北面',-346,-492,3.10935,0.16);
add('hotoria','ホトリア広場・西',-382,-491,1.5708,0.075);
add('hotoriaEast','ホトリア広場・東',-304,-493,-1.60851,0.035);
add('hotoriaGarden','ホトリア広場・北',-383,-533,2.63999,-0.05);
add('stream','ホトリア広場の小川',-377.8,-540,2.93,-0.14);
add('lab','3×3 Lab Future',-364,-493,3.08,0.15);
add('firstSquare','大手町ファーストスクエア　日比谷通り側',-192.15,-487,2.36754,.304);
add('firstArc','大手町ファーストスクエア　曲面の庇',-188.66,-471.71,1.871,.37);
add('firstSouth','大手町ファーストスクエア　永代通り側',-121.5,-414.5,-.77405,.35);
add('parkSigns','大手町パークビル　日比谷通りの社名板',-229,-541,-1.525,.136);
add('parkPlaques','Citi・PwC・AMT',-236.95,-543.8,-2,.035);
add('tokiaGarden','東京ビル TOKIA　線路側の木立',146.59,266.17,-2.515,.102);
add('tokiaBench','東京ビル TOKIA　ベンチ',145.66,274.6,-2.49,-.04);
add('parkDoor','大手町パークビル',-208,-529.23,-1.5764,0.16);
add('parkGarden','ホトリア広場',-405.37,-539.49,1.8705,0.19);
add('parkStone','大手町パークビル 東側',-239.47,-531.73,-1.8242,0.15);
add('oneDoor','Otemachi One タワー',-211.11,-634.55,-1.4568,0.21);
add('masakado','将門塚　石段と植栽',-310.57,-569.98,-.047,.132);
add('masakadoSteps','将門塚　歩道から石段へ',-310.86,-576.15,-.047,-.076);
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
add('maruDown','仲通り 地下入口',-94.2,61.1,PI,-.115);
add('maruFlight','丸チカ　仲通り側の階段',-94.2,66.64,PI,-.59);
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
add('stationStone','東京駅 駅名碑と御車寄せ',105.5,-1,1.05,.06);
add('stationPorch','東京駅 貴賓玄関 車寄せ',108,-9,PI/2,.12);
add('stationPavilionNorth','東京駅 貴賓玄関 北側から',103,-30,2.05,.32);
add('jpMorgan','東京ビル 東面',148.4,257,-PI/2,.046);
add('kitteSide','KITTE 駅側',169,171,-1.37,.202);
add('kitteEntry','KITTE 駅前広場側入口',kitteView.x,kitteView.z,kitteView.yaw,.24);
add('kitteWatch','東京中央郵便局 時計下',50.2,118.32,-3.1143,.32);
add('postWide','東京中央郵便局 駅側から',59,108,-2.89,.18);
add('postNear','東京中央郵便局 入口',50,126,-3.1143,.1);
add('kittePlaza','KITTE 駅前広場から',98,109,-2.789,.18);
add('viron','VIRON 丸の内店',148.25,289.795,-1.517,.088);
add('vironCross','VIRON 線路側から',163.25,290.6,-1.517,.103);
add('pcm','TOKIA 南テラス',102.75,367.8,0,.114);
add('pcmCross','TOKIA 馬場先通りから',102.5,383.5,0,.097);
add('hibiyaMain','第一生命館 日比谷通り側',-223.1,682.83,1.592,.14);
add('hibiyaAcross','第一生命館 濠側から',-255.6,682.14,1.592,.405);
add('yurakuRail','JR有楽町駅　京橋口側の高架',151.4,644.88,-1.54,.11);
add('kotsuSquare','東京交通会館前　駅前広場',136,652.4,-2.59,-.04);
add('tib','Tokyo Innovation Base',183.6,646,.50,.13);
add('yurakuchoEast','東京交通会館 北側',189.44,655.77,1.3858,.04);
add('kotsuGarage','東京交通会館 駐車場前',193.84,648.25,2.2585,.04);
add('yurakuchoOverpass','有楽町・旧高架下',228,642.64,1.62,.05);
add('otemonFoot','大手門タワー 足元',-386.18,-477.28,1.8483,.04);
add('sankeiNorth','東京サンケイビル 北面',-87.84,-650.91,3.1905,.04);
add('maruNorth','丸ビル 行幸通り側',-49,2.4,PI,.45);
add('maruSide','丸ビル 丸の内2nd側 館名板',-49,110,0,.45);
add('maruFacing','丸ビル 東京駅側正面',6,56,-PI/2,.134);
add('maruRoad','丸ビル 都道402号から',1.22,68.91,248*PI/180-2*PI,5*PI/180);
add('maruCorner','丸ビル 行幸通りと大名小路の角',14,-8,-2.26,.46);
add('maruRibs','丸ビル 仲通りから高層部を見上げる',-104,12,2.12,.98);
add('maruBeamsStreet','丸ビル 仲通りのガラスとBEAMS',-98.7,62.65,1.55,.28);
add('maruSky','丸ビル 東京駅前から全景',60,-24,-2.12,.56);
add('forestRoad','大手町の森 永代通りから',-100.36,-393.37,45*PI/180,4*PI/180);
add('stationCloser','東京駅 丸の内駅前広場',74.84,19.75,1.1641,.04);
add('hibiyaNaka','日比谷ファースト 仲通り側',-108.9,685.47,-1.55,.37);
add('hibiyaNakaNear','仲通りの列柱',-122.05,685,-1.55,.23);
add('hibiyaApproach','第一生命館 玄関前',-219.55,682.9,1.592,.15);
add('kitteCanopy','KITTE 角の庇の下',88.67,134.35,-2.7633,.08);
add('kitteWalk','KITTE 郵便局前から',72,125,2.02,.15);
add('pcmWalk','東京ビル 南側歩道から',91,364,1.202,.082);
add('pcmShort','東京ビル 11番横から',111,365,-.91,.089);
add('hibiyaNorth','日比谷ファースト 北側',-165.04,647.51,-3.12035,.125);
add('hibiyaSouth','日比谷ファースト 南側',-166.72,726.05,.02124,.14);
add('hibiyaLobby','日比谷ファースト オフィス入口',-166.38,684.04,1.592,.04);
add('hibiyaPass','日比谷ファースト 貫通通路',-165.54,671,3.013,.025);
add('hibiyaBack','日比谷ファースト 北向き',-166.02,694,.19,.02);
add('hibiyaNorthWide','第一生命館 北側の列柱',-171.3,632.09,-3.12035,.17);
add('hibiyaSouthWide','第一生命館 南側の列柱',-173.08,737.2,.02124,.16);
add('hibiyaTurn','日比谷ファースト ゲート手前',-166.58,678.4,2.322,.012);
add('skyOverhead','東京駅前から空を見上げる',30,-5,1.6,1.35);
add('renren','TOKIA 人人人',147.1,333.6,-1.517,0.06);
add('renNear','人人人 入口近景',142.5,332.95,-1.517,0.075);
add('renOblique','人人人 歩道から',143.9,343.25,-0.61,0.09);
add('renCross','人人人 線路側から',158.4,336.7,-1.395,0.08);
add('byebye','TOKIA byebyeblues',146.75,314.8,-1.517,0.075);
add('byeNear','byebyeblues 入口近景',143.25,314.76,-1.517,0.11);
add('byeOblique','byebyeblues 歩道から',144.2,322.8,-0.69,0.09);
add('byeCross','byebyeblues 線路側から',160.7,315.8,-1.517,0.075);
add('kitteKabanFront','豊岡鞄・駅側比較',138.15092,172.98859,-2.339883,0.040000);
add('kitteKabanNear','豊岡鞄・歩道から',135.49230,175.56187,-2.339883,0.040000);
add('kitteKabanLeft','豊岡鞄・左斜め',131.89161,166.52168,3.033549,0.040000);
add('kitteKabanRight','豊岡鞄・右斜め',144.41024,179.45551,-1.430130,0.040000);
add('kitteKabanAcross','豊岡鞄・向かい側',153.24039,158.38353,-2.339883,0.040000);
add('shinTokyoLobb','新東京ビル JOHN LOBB',-108.00000,426.88000,1.551000,0.180000);
add('shinTokyoWest','新東京ビル 仲通り側',-114.00000,448.00000,1.540000,0.230000);
add('shinTokyoLobbOblique','新東京ビル 仲通り北西',-110.00000,436.00000,0.800000,0.180000);
add('shinTokyoPilot','新東京ビル 北西ピロティ',-107.50000,415.83000,1.550000,0.150000);
add('shinTokyoPilotIn','新東京ビル ピロティの下',-94.50000,416.07000,0.000000,0.400000);
add('shinTokyoNorth','新東京ビル 北側',-94.00000,404.00000,3.123000,0.150000);
add('shinTokyoPapas','新東京ビル PAPAS',6.00000,497.00000,-1.584000,0.120000);
add('shinTokyoPapasNear','新東京ビル PAPAS 歩道',-9.00000,497.00000,-1.584000,0.140000);
add('shinTokyoPapasOblique','新東京ビル 東南角',4.00000,514.00000,-0.920000,0.120000);
add('shinTokyoCafe','新東京ビル PAPAS CAFE',-25.80000,529.00000,0.015000,0.130000);
add('shinTokyoCafeNear','新東京ビル PAPAS CAFE 歩道',-25.65000,521.80000,0.015000,0.140000);
add('shinTokyoSouth','新東京ビル 南面',-56.00000,528.00000,0.015000,0.240000);
add('shinTokyoWide','新東京ビル 北西遠景',-121.00000,395.00000,2.407000,0.120000);
add('taiseiClock','大成大手町ビル 交差点の時計塔',-1.8,-364,0.79,0.47);
add('taiseiWest','大成大手町ビル 大手町駅前',29.3,-410,0.376,0.229);
add('taiseiAtrium','大成大手町ビル 北側アトリウム',26,-503,2.55,0.422);
add('centerAnnex','丸の内センタービル 永代通り',-1,-399.3,2.35,0.42);
add('centerWest','丸の内センタービル 大手町駅側',-0.53,-319,2.08,0.33);
add('centerSouth','丸の内センタービル オアゾ側',21,-241,0.97,0.26);
add('gardenTower','日本生命丸の内ガーデンタワー 和田倉濠側',-232,-163,-.99,.26);
add('wadakuraPolice','和田倉門外交番と和田倉濠',-219,-188,-1.15,.128);
add('wadakuraWater','和田倉濠 パレスホテル東京側',-246.2,-169.1,-.92,.05);
add('palacePath','パレスホテル東京とガーデンタワーの間',-316.5,-287,3.13,-.005);
add('gardenSales','日本生命丸の内ガーデンタワー 玄関',-239,-273.2,-1.54,.37);
add('gardenCorner','日本生命丸の内ガーデンタワー 日比谷通り側',-204.1,-236.8,-1.038,0.378);
add('gardenLobby','日本生命丸の内ガーデンタワー ピロティ',-235.3,-263.2,-0.732,0.238);
add('parkNorthTower','丸の内パークビル 北面・車寄せ側',-68,249,3.1,0.236);
add('parkNortheast','丸の内パークビル 大名小路・北東の隅塔',-5.5,237,-2.4,0.511);
add('parkWestTurn','丸の内パークビル 仲通り・北西角',-114,273,1.268,0.206);
add('parkDaimyo','丸の内パークビル 大名小路・南東角',-7.5,313.5,-0.727,0.246);
add('parkBrickGarden','丸の内パークビル 一号館広場・南面',-66.2,347,-0.2,0.29);
add('maru2South','丸の内二丁目ビル 南側',-77,253,0,0.22);
add('maru2North','丸の内二丁目ビル 北側',-86.5,116,2.825,0.187);
add('maru2SE','丸の内二丁目ビル 三菱ビル側',-53.5,248.5,-0.739,0.239);
add('maru2Parking','丸の内二丁目ビル 三菱ビルとの接続側',-61.3,126.3,-2.831,0.104);
add('maru2SW','丸の内二丁目ビル 南西角',-113.4,249,0.988,0.202);
add('mutbNE','三菱UFJ信託銀行本店 北東角',-1.72,-274.1,-2.314,0.318);
add('mutbNorth','三菱UFJ信託銀行本店 北面',-33.5,-275.41,-2.45,0.211);
add('iiyo','丸の内永楽ビル 南西角と壁面緑化',-98.2,-268.3,.884,.509);
add('iiyoTower','永楽ビルと三菱UFJ信託銀行本店 上層部',-102.45,-264.26,1.364,1.02);
add('cadeau','カドー 仲通りの角',-90.2,-281,1.23,.23);
add('bistroDouble','ビストロ ドゥーブル 永楽小径のテラス',-79.25,-277.78,1.485,.026);
add('eirakuKoji','永楽小径 大名小路側の植栽',-47.1,-274.33,1.506,.035);
add('mutbNW','三菱UFJ信託銀行本店 北西角',-88.2,-275.34,2.06,0.209);
add('mutbPorch','三菱UFJ信託銀行本店 玄関',-1.42,-248.17,-1.994,0.222);
add('mutbSouth','三菱UFJ信託銀行本店 南面',-57.8,-198.51,-0.163,0.284);
add('taiseiSouth','大成大手町ビル 永代通り・玄関',55.3,-398,-0.62,0.245);
add('centerLow','丸の内センタービル 低層棟',29.2,-366.1,2.19,0.39);
add('stationM8','東京駅 M8 駅前広場',29.4,-143.45,3.14159,-0.14);
add('stationM9','東京駅 M9 新丸ビル前',-6.53,-167.52,3.14159,-0.13);
add('stationM10','東京駅 M10 丸の内オアゾ前',24.45,-195.44,3.14159,-0.095);
add('stationM11','東京駅 M11 丸の内北口',59.1,-144,-1.5708,-0.145);
add('glassNorth','新丸ビル前のガラス階段',-6.12,-175.29,2.942,0.095);
add('stoneNorth','丸の内オアゾ前の石造上屋',19.14,-181.7,1.05,0.211);
add('plazaGlass','丸の内北口の駅前広場',47.6,-177.82,3.11,0.079);
add('shinCross','新丸ビル前から丸の内北口への横断歩道',-3.1,-148.91,1.48,-0.084);
add('shinCrossNorth','丸の内北口交差点 日本工業倶楽部側',-5.65,-190.7,2.79,-0.067);
add('kitteCross','KITTE前から丸の内南口への横断歩道',94.85,132.1,0.84,-0.074);
add('maruCross','丸ビル南東角からKITTE側',-6.66,89.8,2.21,-0.067);
add('shinArc','新丸ビル　東京駅側から北東角の曲面',-3.2,-168.07,-2.391,0.403);
add('shinArcWide','新丸ビル　北東の大庇',-0.06,-175.85,-2.397,0.436);
add('shinArcNear','新丸ビル　北東角から東京駅側の並び',-7.74,-165.06,-2.255,0.481);
add('shinArcUnder','新丸ビル　北東角の天井',-10,-166.37,-1.92,0.345);
add('shinArcEast','新丸ビル　東京駅側の庇',-9.63,-158.78,-2.858,0.367);
add('shinRoofArc','丸の内ハウス　曲面の円卓',-14.86,-160.55,0.44,-0.21);
views.shinRoofArc.eye=33.26;
add('shinRoofSeats','丸の内ハウス　テラス席',-12.62,-163.21,2.876,-0.165);
views.shinRoofSeats.eye=33.18;
add('shinRoofOver','丸の内ハウス　植栽とベンチ',-9.55,-148.91,0.2,-0.69);
views.shinRoofOver.eye=34.83;
add('shinRoofView','丸の内ハウス　東京駅方面',-8.39,-145.57,2.036,-0.24);
views.shinRoofView.eye=33.34;
add('shinArcUp','新丸ビル　北東角見上げ',-1.31,-169.44,-2.174,0.858);
add('shinArcPhoto','新丸ビル　大名小路から見上げ',-1.73,-167.34,-2.496,0.693);
add('shinArcSky','新丸ビル　低層のカーブとタワー',0.14,-170.61,-2.417,0.995);
add('towerNE','新丸ビル 北東角の二段の折れ',9.7,-173.9,-1.885,0.945);
add('towerSE','新丸ビル 行幸通りから塔屋へ',41,-30,-0.768,0.716);
add('towerFar','新丸ビル 駅前広場から',104,-12,-0.95,0.44);
add('towerCore','新丸ビル 北側の塔屋',6.8,-180.5,-2.25,0.97);
export const viewOrder=[
 'wadakuraD3','wadakuraSouth','wadakuraHead','hibiyaMedian','kandabashiGuide','wadakuraRoutes',
 'shinArcSky','towerSE','shinRoofSeats','shinRoofView','shinArcUnder','towerFar',
 'stationM9','stationM10','stationM8','stationM11','shinCross','kitteCross','maruCross',
 'parkNortheast','parkBrickGarden','maru2SE','maru2Parking','taiseiClock','taiseiSouth','taiseiAtrium','centerAnnex','centerSouth','mutbNE','mutbNorth','gardenTower','gardenLobby',
 'eitai','eitaiGuide','eitaiWalk','oteSignal','oteCenter','oteC10','otemonSouth','otemonEast','oteMoat','oteGate','smbcMain',
 'wadakuraPolice','wadakuraWater','palacePath','gardenSales',
 'smbcEast','smbcNorth','marutera','wadakuraKoji','mizuho','mizuhoSign','ginkoKaikan','ginkoSign','mutb','mutbCafe','mutbCourt',
 'shinFromClub','shinGarage','shinCorner','shinAvenue','skyOverhead','renren','byebye','kitteKabanNear','shinTokyoLobb','shinTokyoPilot','shinTokyoPapas','shinTokyoCafe',
 'yurakuRail','kotsuSquare','tib','yurakuchoEast','kotsuGarage','yurakuchoOverpass','otemonFoot','sankeiNorth','stationCloser','maruFacing','maruRoad','forestRoad',
 'maruCorner','maruRibs','maruBeamsStreet','maruSky',
 'walkNorth','walkSouth','walkTerrace','mcMedian','kishimotoNear','nykGap','nykPassage','nykEast',
 'maruNaka','mcNaka','mcNakaDoor','nykRolex','maruNorth','maruSide','shinEast','shinSouth','urban','tokioWorks',
 'oazo','oazoDoor','oazoGlass','oazoNissay','oazoHotel','oazoKitaguchi','oazoPilotis','oazoCenter','stationNorthDoor','stationM12','stationCentralDoor','shinmaruEast','shinmaruWest','stationDoor','stationStone','stationPorch','stationPavilionNorth','kitteSide','kitteEntry','kitteWatch','viron','pcm','hibiyaMain','hibiyaAcross','hibiyaNorth','hibiyaLobby','jpMorgan',
 'stationEnd','stationTrack','hatobus','tokiaRail','tokia11',
 'maruWest','maruSouth','maruDown','maruFlight','maruStairs','forumSteps',
 'club','station','maruNear','mcHibiya','mc231a','nykEntry','park','parkSouthEast','tokiaTower','tokiaGarden','tokiaBench','mufg','brick','hanahiro','robuchon','garden','maru2','kaneko','tumi','walk','nakadori',
 'meiji','garage','startup','escalator','lifthall','escalatorside','atrium','passage','atriumSouth','southLamp','southCourt','southChair','southGuide','southGlass','express',
 'niju3','niju1','cross3b','moatFront','villageWest','atriumReverse','forum','glassPlaza','hallEntrance','babasakiEast','kaikan','policeWest',
 'otemachi','firstSquare','firstArc','firstSouth','parkSigns','parkPlaques','parkDoor','parkGarden','stream','hotoria','otemonDoor','lab','jaSouth','jaPair','keidanrenSouth','kdNE2','masakado','masakadoSteps','oneDoor','oneForest','oneTwin','finAtrium','finSouth','finNorth','finLobby','finAvenue','sankei','yomiuri','forest','fire','taxi','clubdoor'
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
