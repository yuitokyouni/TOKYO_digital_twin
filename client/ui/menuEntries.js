// Menu entries shared by the walk menu (game.js) and the destination search.
// Pure data: labels and, for the Marunouchi Building spots, local coordinates.
// Keeping them out of game.js lets tests/search.mjs check every label.
const PI=Math.PI;
// Marunouchi Building 1F spots: [label, x, z, yaw] in the maru scene frame.
export const maruViews={
 maruCube:['丸ビル 1F 吹き抜け',-8.2,-8.45,PI],
 maruBeams:['ビームス ハウスと階段',0,-4.5,1.98],
 maruSteps:['丸ビル B2への階段前',9,-3,PI],
 maruInner:['丸ビル 1F 館内通路',0,13,2.95],
 maruOffice:['オフィスエントランス',9,15.5,PI/2],
 maruEscalator:['丸ビル 1F 奥のエスカレーター',4,19,PI]
};
// Marunouchi OAZO and Maruzen (menu section "丸の内オアゾ・丸善 丸の内本店").
export const oazoLabels={
  oazoDoor:'東京駅側の正面',oazoHall:'1F　アトリウム',maruzenGate:'丸善　正面入口',maruzenMain:'1F　メイン通路',
  maruzenBooks:'1F　書棚の間',maruzenEhons:'2F　EHONS',maruzenLounge:'3F　窓辺のラウンジ',maruzenGallery:'4F　ギャラリー',
  oazoBridge:'3F　空中通路',oazoSquare:'〇〇広場',oazoLink:'B1　地下入口',oazoNorth:'東京駅から地下へ'
};
// Keiyo Line, Brick Square B1, Meiji Yasuda B2 and the Marunouchi passages.
export const passageLabels={
  keiyoTurn:'京葉線の上り口から店舗前へ',keiyoTransfer:'京葉線からの連絡通路',keiyoGlass:'ステンドグラス横の下り',keiyoWc:'京葉地下八重洲口 トイレ前',keiyoStreetUp:'グランスタ東京 京葉ストリートエリアへの上り',
  keiyoFront:'京葉地下丸の内口 正面',keiyoLeft:'改札外　3番方面',keiyoRight:'改札外　八重洲口方面',keiyoYaesu:'京葉地下八重洲口',keiyoMezz:'B3　1・2番線の階段脇',keiyoUp:'B3　改札階への上り',keiyoForum:'国際フォーラム前',keiyoArch:'丸の内方面の自由通路',keiyoIsland:'B4　1・2番線',keiyoOut:'改札を出て歩く',parkTurn:'12番 パークビル入口',
  parkB1:'パークビル B1',parkSuage:'Suage　丸柱の角',parkCoffee:'スターバックス前',parkPillar:'光の帯の円柱',parkBench:'曲線ベンチの前',parkGallery:'斜めの店先',parkUp:'一号館広場への上り',parkUpper:'1F 踊り場',parkLawson:'ローソン前',parkOsio:'o/sio',parkShimizu:'豚専門 清水',parkFish:'魚料理 渋谷 吉成本店',
  parkDining:'ブリックスクエア 店舗通路',parkAkira:'焼鶏 あきら',parkTen:'焼肉 天 がむしゃら',parkSugimoto:'らぁ麺 すぎ本',
  yasudaFood:'丸の内 FOOD HALL',yasudaCrisp:'CRISP SALAD WORKS',yasudaMarugame:'相馬庵・丸亀製麺',
  parkDown:'明治安田への下り',yasudaB2:'B2 左折・仲通り地下連絡口',yasudaDoor:'明治安田生命ビル B2',
  parkFork:'二重橋ビルへの下り',babasaki:'馬場先通りの分岐',shinTokyo:'新東京ビル B1',nijuLink:'仲通りの階段',nijuSquare:'丸の内二重橋ビル B1',nijuLift:'二重橋ビル EV前',nijuB5:'B5への下り',artRoad:'大名小路の分岐',artReturn:'京葉線への突き当たり',artWest:'右折して新東京ビル方面',parkSplit:'パークビルと新東京ビルの分岐',tokiaLink:'東京ビル 11番方面'
};
// Tokyo Station to Otemachi Station (railViews without a label fall back to railName).
export const oteLabels={
  oteM18Platform:'丸ノ内線 1番線から東西線へ',oteM18Brick:'丸ノ内線 階段上の曲がり角',
  oteM18Ads:'丸ノ内線 改札内の広告柱',oteM18Exit:'大手町二丁目方面改札から出る',
  oteLanding:'OOTEMORI入口　柱を回り込む踊り場',oteTozaiHall:'吹き抜けから東西線へ',
  oteAtmTurn:'みずほ銀行前から右の下り口へ',oteSouthDown:'東西線方面の下り階段',
  oteWestGlass:'東西線 西改札内の通路',oteWestLift:'東西線 ホーム行きエレベーター前',
  oteWestDown:'東西線 3・4番線への階段',oteWestPlatform:'東西線 3・4番線 西改札側',
  oteMarunouchi:'丸ノ内線・半蔵門線　大手町二丁目方面改札',
  oteNicho:'大手町二丁目方面改札　中央の案内柱',
  oteStarbucks:'大手町二丁目方面改札前　スターバックス',
  oteCoffeeFront:'スターバックス 大手町ビル店と階段',
  oteBuilding:'大手町ビル　地下2階通路',
  oteKokyo:'半蔵門線 皇居方面改札から三田線へ',
  oteLawson:'皇居方面改札　ナチュラルローソン前',
  oazoArcade:'オアゾ B1　地下店舗街から大手町へ',oazoMetro:'オアゾ　東西線への下り階段',oazoReturn:'大手町駅からオアゾへ',
  oteC2North:'大手町駅　C2 出口方面',oteC2Turn:'C2b への左折',oteC2Passage:'C2b・C2c　地下通路',
  oteC2Rise:'C2b　経団連会館への上り',oteConference:'大手町カンファレンスセンター B1',oteJA:'JAビル B1　入口',
  oteC6a:'C6a　大手町パークビル方面',oteParkB1:'大手町パークビル B1',oteYoimachi:'よいまち',oteTullys:'タリーズコーヒー　大手町パークビル店',
  oteC2bSign:'半蔵門線　C2b 案内柱の手前',
  oteC2b:'C2b 分岐から千代田線・三田線へ',
  oteHibiyaDori:'千代田線 日比谷通り方面改札前',
  oteGlass:'千代田線 ガラス沿いの通路',
  oteChiyoda:'千代田線 大手門方面改札の外から',
  oteChiyodaInside:'千代田線 大手門方面改札の内側',
  oteTransfer:'改札内のりかえ　千代田線から東西線へ',
  oteTozaiTip:'東西線 ホーム西端の階段',
  oteNorthFlight:'丸ノ内線方面　階段とエスカレーター',oteThreshold:'大手町ビルから丸ノ内線改札へ',
  oteBoulevard:'東西線から丸ノ内線へ　吹き抜けの手前',
  oteEntryStairs:'東西線から OOTEMORI への階段',oteMizuho:'みずほ銀行 ATM　東西線側',
  oteCosta:'COSTA COFFEE',oteBivaco:'bivaco mio mio',oteTameals:'tameals 大手町',
  oteArt:'連絡通路から東西線方面を見る',oteVision:'森のプラザ　タワービジョン',
  oteDining:'OOTEMORI B2　店舗通路',oteGarden:'大手町タワー B1　森を望むベンチ',
  oteBStairs:'OOTEMORI B2　大手町タワーB1へ上がる',
  oteToNiju:'三田線 大手町駅から二重橋前駅へ',
  oteD6:'大手町駅 I09　D6 方面の分岐',
  oteD6Side:'D6　駅の通路から入口を見る',
  oteD6Passage:'D6　ガーデンタワーへのスロープ',
  oteD6Landing:'D6　ガーデンタワーの上り口',
  oteD6Lift:'D6　地上行きエレベーター前',
  oteD6Return:'D6　三田線へ戻る',
  oteMitaD1:'大手町駅 I09　行幸通り方面改札',
  oteMita:'大手町駅 I09　三田線 大手町方面改札',
  oteMitaExit:'大手町方面改札からドトールを見る',
  oteShops:'大手町駅　ミスターミニットとドトール'
};
