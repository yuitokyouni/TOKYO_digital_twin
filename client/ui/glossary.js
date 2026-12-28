// Japanese → English terms for the destination search. Labels stay Japanese;
// the terms found in a label become English tags, so a visitor can type
// "Keiyo Line" or "Tokyo Station" and the result shows which terms matched.
// Tags are matched longest-first from the left, so put the specific term
// (京葉地下丸の内口) and the general one (丸の内) both here.
export const terms=[
 // Stations, lines, gates and exits
 ['東京駅丸の内駅舎','Tokyo Station Marunouchi Building'],['丸の内駅舎','Marunouchi Station Building'],
 ['東京駅','Tokyo Station'],['大手町駅','Otemachi Station'],['二重橋前駅','Nijubashimae Station'],
 ['日比谷駅','Hibiya Station'],['JR有楽町駅','JR Yurakucho Station'],['有楽町駅','Yurakucho Station'],['竹橋駅','Takebashi Station'],
 ['京葉線','Keiyo Line'],['武蔵野線','Musashino Line'],['丸ノ内線','Marunouchi Line'],['東西線','Tozai Line'],
 ['千代田線','Chiyoda Line'],['半蔵門線','Hanzomon Line'],['三田線','Mita Line'],['有楽町線','Yurakucho Line'],['日比谷線','Hibiya Line'],
 ['京葉地下丸の内口','Keiyo Underground Marunouchi Exit'],['京葉地下八重洲口','Keiyo Underground Yaesu Exit'],
 ['丸の内地下中央口','Marunouchi Underground Central Exit'],['丸の内地下北口','Marunouchi Underground North Exit'],
 ['丸の内北口','Marunouchi North Exit'],['丸の内中央口','Marunouchi Central Exit'],['丸の内南口','Marunouchi South Exit'],['八重洲口','Yaesu Exit'],
 ['改札内のりかえ','Transfer inside the gates'],['改札内','Inside the gates'],['改札外','Outside the gates'],
 ['大手町二丁目方面改札','Otemachi 2-chome Gate'],['皇居・二重橋方面改札','Imperial Palace / Nijubashi Gate'],['皇居方面改札','Imperial Palace Gate'],
 ['大手門方面改札','Otemon Gate'],['日比谷通り方面改札','Hibiya-dori Gate'],['行幸通り方面改札','Gyoko-dori Gate'],
 ['日比谷公園方面改札','Hibiya Park Gate'],['日比谷交差点方面改札','Hibiya Crossing Gate'],['東京国際フォーラム方面改札','Tokyo International Forum Gate'],
 ['日比谷方面改札','Hibiya Gate'],['JR有楽町駅方面改札','JR Yurakucho Gate'],['東京駅方面改札','Tokyo Station Gate'],
 ['サンケイ前交差点方面改札','Sankei Crossing Gate'],['大手町方面改札','Otemachi Gate'],['丸の内方面改札','Marunouchi Gate'],
 ['中央改札','Central Gate'],['西改札','West Gate'],['東改札','East Gate'],['改札','Ticket gate'],
 ['1・2番線','Tracks 1-2'],['3・4番線','Tracks 3-4'],['1番線','Track 1'],['番線','Track'],['ホーム','Platform'],['中間階','Mezzanine'],
 ['1番出口','Exit 1'],['3番出口','Exit 3'],['5a・5b','Exits 5a/5b'],['7番','Exit 7'],['11番','Exit 11'],['12番','Exit 12'],['3番方面','Exit 3'],
 ['C10','C10'],['C2b','C2b'],['D6','D6'],['I09','I09'],['T09','T09'],['Z08','Z08'],['C11','C11'],['M12','M12'],['B5','B5'],
 ['のりかえ','Transfer'],['乗換通路','Transfer passage'],['乗り換え','Transfer'],['乗換','Transfer'],['乗り継ぎ','Transfer'],
 ['地下連絡通路','Underground passage'],['地下連絡路','Underground passage'],['地下連絡口','Underground entrance'],['地下入口','Underground entrance'],
 ['地下商業通路','Underground shopping passage'],['地下通路','Underground passage'],['連絡通路','Connecting passage'],['連絡階段','Connecting stairs'],['連絡口','Connection'],
 ['行幸地下ギャラリー','Gyoko Underground Gallery'],['行幸地下通路','Gyoko Underground Passage'],['自由通路','Free passage'],
 ['北通路','North Passage'],['中央通路','Central Passage'],['南通路','South Passage'],['動く歩道','Moving walkway'],
 ['動輪の広場','Driving Wheel Plaza'],['駅前広場','Station plaza'],['駅前','Station front'],['駅側','Station side'],
 ['エスカレーター','Escalator'],['エレベーターホール','Elevator hall'],['エレベーター乗り場','Elevator'],['エレベーター','Elevator'],['EV','Elevator'],
 ['階段ホール','Stair hall'],['階段','Stairs'],['踊り場','Landing'],['上り口','Way up'],['下り口','Way down'],['上り','Up'],['下り','Down'],['上がる','Up'],
 ['はとバスのりば','Hato Bus stop'],['はとバス','Hato Bus'],['トイレ','Restroom'],['案内柱','Sign pillar'],['案内','Signs'],['広告柱','Ad pillar'],
 // Streets, areas and the palace
 ['丸の内仲通り','Marunouchi Naka-dori'],['大手町仲通り','Otemachi Naka-dori'],['仲通り','Naka-dori'],['行幸通り','Gyoko-dori'],
 ['日比谷通り','Hibiya-dori'],['永代通り','Eitai-dori'],['大名小路','Daimyo-koji'],['馬場先通り','Babasaki-dori'],['永楽小径','Eiraku-komichi'],
 ['都道402号','Route 402'],['神田橋','Kandabashi'],['皇居外苑','Imperial Palace Outer Garden'],['皇居','Imperial Palace'],['大手門','Otemon Gate'],
 ['和田倉濠','Wadakura Moat'],['大手濠','Ote Moat'],['石垣','Stone wall'],['濠','Moat'],['二重橋','Nijubashi'],['将門塚','Masakado-zuka'],
 ['大手町二丁目','Otemachi 2-chome'],['丸の内二丁目','Marunouchi 2-chome'],['丸の内2nd','Marunouchi 2nd'],['丸の内3rd','Marunouchi 3rd'],
 ['大手町','Otemachi'],['丸の内','Marunouchi'],['有楽町','Yurakucho'],['日比谷公園','Hibiya Park'],['日比谷','Hibiya'],['八重洲','Yaesu'],['常盤橋','Tokiwabashi'],
 ['横断歩道','Crosswalk'],['並木道','Tree-lined street'],['中央分離帯','Median'],['交差点','Intersection'],['信号','Signal'],['予告標識','Road sign'],['歩道','Sidewalk'],
 ['金融街','Financial district'],['線路側','Trackside'],['線路','Tracks'],
 // Buildings
 ['丸の内ビルディング','Marunouchi Building'],['丸ビル','Marunouchi Building'],['新丸の内ビルディング','Shin-Marunouchi Building'],['新丸ビル','Shin-Marunouchi Building'],
 ['丸チカ','Maruchika'],['マルキューブ','Marucube'],['KITTE','KITTE'],['JPタワー','JP Tower'],['東京中央郵便局','Tokyo Central Post Office'],
 ['丸の内オアゾ','Marunouchi OAZO'],['オアゾ','OAZO'],['丸善','Maruzen'],['丸の内本店','Marunouchi main store'],
 ['東京国際フォーラム','Tokyo International Forum'],['フォーラム','Forum'],['ガラス棟','Glass Building'],['ホール棟','Hall Building'],['ホールA','Hall A'],
 ['三菱一号館美術館','Mitsubishi Ichigokan Museum'],['一号館広場','Ichigokan Plaza'],['丸の内ブリックスクエア','Marunouchi Brick Square'],['ブリックスクエア','Brick Square'],
 ['丸の内パークビル','Marunouchi Park Building'],['大手町パークビル','Otemachi Park Building'],['パークビル','Park Building'],
 ['明治安田ヴィレッジ','Meiji Yasuda Village'],['明治安田生命ビル','Meiji Yasuda Life Building'],['明治安田','Meiji Yasuda'],['明治生命館','Meiji Seimei Kan'],
 ['東京ビルディング','Tokyo Building'],['東京ビル','Tokyo Building'],['TOKIA','TOKIA'],['丸の内二重橋ビル','Marunouchi Nijubashi Building'],['二重橋ビル','Nijubashi Building'],
 ['新東京ビル','Shin-Tokyo Building'],['新国際ビル','Shin-Kokusai Building'],['旧国際ビル','Kokusai Building'],['新日石ビル','Shin-Nisseki Building'],['旧帝劇ビル','Former Teigeki Building'],
 ['三菱商事ビル','Mitsubishi Corporation Building'],['三菱商事株式会社','Mitsubishi Corporation'],['三菱商事','Mitsubishi Corporation'],['231 PLACE','231 PLACE'],
 ['郵船ビル','Yusen Building (NYK)'],['丸の内仲通りビル','Marunouchi Nakadori Building'],['丸の内二丁目ビル','Marunouchi 2-chome Building'],
 ['丸の内三井ビル','Marunouchi Mitsui Building'],['岸本ビル','Kishimoto Building'],['三菱ビル','Mitsubishi Building'],
 ['日本工業倶楽部会館','Industry Club of Japan'],['三菱UFJ信託銀行本店','Mitsubishi UFJ Trust Bank HQ'],['MUFG本館','MUFG Main Building'],
 ['丸の内永楽ビル','Marunouchi Eiraku Building'],['永楽ビル','Eiraku Building'],['iiyo!!','iiyo!!'],['丸の内テラス','Marunouchi Terrace'],['丸テラ広場','Marutera Plaza'],
 ['みずほ丸の内タワー','Mizuho Marunouchi Tower'],['みずほ銀行','Mizuho Bank'],['銀行会館','Bankers Association Building'],
 ['三井住友銀行本店','SMBC Head Office'],['三井住友銀行東館','SMBC East Building'],['日本生命丸の内ガーデンタワー','Nissay Marunouchi Garden Tower'],['ガーデンタワー','Garden Tower'],
 ['東京海上','Tokio Marine'],['パレスホテル東京','Palace Hotel Tokyo'],['パレスビル','Palace Building'],
 ['大手門タワー','Otemon Tower'],['ENEOS','ENEOS'],['大手センタービル','Ote Center Building'],['Otemachi One','Otemachi One'],['三井物産ビル','Mitsui & Co. Building'],
 ['JAビル','JA Building'],['経団連会館','Keidanren Kaikan'],['大手町ファーストスクエア','Otemachi First Square'],
 ['大手町タワー','Otemachi Tower'],['OOTEMORI','OOTEMORI'],['大手町の森','Otemachi Forest'],['森のプラザ','Forest Plaza'],['大手町ビル','Otemachi Building'],
 ['読売新聞東京本社ビル','Yomiuri Shimbun Building'],['読売会館','Yomiuri Kaikan'],['東京サンケイビル','Tokyo Sankei Building'],['日比谷サンケイビル','Hibiya Sankei Building'],
 ['KDDI大手町ビル','KDDI Otemachi Building'],['星のや東京','Hoshinoya Tokyo'],['大手町フィナンシャルシティ','Otemachi Financial City'],['フィナンシャルシティ','Financial City'],
 ['グランキューブ','Grand Cube'],['ノースタワー','North Tower'],['サウスタワー','South Tower'],['ウエストタワー','West Tower'],['イーストタワー','East Tower'],
 ['大成大手町ビル','Taisei Otemachi Building'],['大手町野村ビル','Otemachi Nomura Building'],['新大手町ビル','Shin-Otemachi Building'],['アーバンネット大手町ビル','Urbannet Otemachi Building'],
 ['NTTデータ大手町ビル','NTT DATA Otemachi Building'],['NTT丸の内ビル','NTT Marunouchi Building'],['NTTドコモビジネス大手町','NTT DOCOMO Business Otemachi'],
 ['大手町プレイス','Otemachi Place'],['銭瓶町ビルディング','Zenigamecho Building'],['常盤橋タワー','Tokiwabashi Tower'],['Torch Tower','Torch Tower'],['TOKIWAブリッジ','TOKIWA Bridge'],
 ['旧気象庁庁舎','Former JMA Building'],['大手町合同庁舎第3号館','Otemachi Government Building No. 3'],['東京消防庁本部庁舎','Tokyo Fire Department HQ'],
 ['丸の内消防署','Marunouchi Fire Station'],['丸の内警察署','Marunouchi Police Station'],['日経ビル','Nikkei Building'],['KKRホテル東京','KKR Hotel Tokyo'],['丸紅ビル','Marubeni Building'],
 ['朝日生命大手町ビル','Asahi Life Otemachi Building'],['日本ビルヂング','Nippon Building'],['変電所棟','Substation'],
 ['東京會舘','Tokyo Kaikan'],['東京交通会館','Tokyo Kotsu Kaikan'],['第一生命日比谷ファースト','Dai-ichi Life Hibiya First'],['第一生命館','Dai-ichi Seimei Kan'],['日比谷ファースト','Hibiya First'],['DNタワー21','DN Tower 21'],
 ['丸ノ内ホテル','Marunouchi Hotel'],['丸の内北口ビルディング','Marunouchi North Exit Building'],['日本生命丸の内ビル','Nissay Marunouchi Building'],['サピアタワー','Sapia Tower'],
 ['丸の内トラストタワー','Marunouchi Trust Tower'],['鉄鋼ビルディング','Tekko Building'],['丸の内中央ビル','Marunouchi Central Building'],
 ['グラントウキョウ','GranTokyo'],['グランルーフ','GranRoof'],['パシフィックセンチュリープレイス丸の内','Pacific Century Place Marunouchi'],
 ['丸の内センタービル','Marunouchi Center Building'],['新丸の内センタービル','Shin-Marunouchi Center Building'],
 ['SusHi Tech Square','SusHi Tech Square'],['日本生命日比谷ビル','Nissay Hibiya Building'],['日生劇場','Nissay Theatre'],['日比谷三井タワー','Hibiya Mitsui Tower'],['東京ミッドタウン日比谷','Tokyo Midtown Hibiya'],
 ['東京宝塚ビル','Tokyo Takarazuka Building'],['シアタークリエ','Theatre Creation'],['東宝日比谷ビル','Toho Hibiya Building'],['日比谷シャンテ','Hibiya Chanter'],['東宝日比谷プロムナードビル','Toho Hibiya Promenade Building'],
 ['ザ・ペニンシュラ東京','The Peninsula Tokyo'],['糖業会館','Togyo Kaikan'],['ニッポン放送','Nippon Broadcasting'],['蚕糸会館','Sanshi Kaikan'],['旧有楽町ビル','Yurakucho Building'],['旧新有楽町ビル','Shin-Yurakucho Building'],
 ['ビックカメラ','Bic Camera'],['X-PRESS有楽町','X-PRESS Yurakucho'],['ヒューリックスクエア東京','Hulic Square Tokyo'],['有楽町センタービル','Yurakucho Center Building'],['有楽町マリオン','Yurakucho Marion'],
 ['有楽町イトシア','Yurakucho Itocia'],['イトシアプラザ','Itocia Plaza'],['有楽町電気ビル','Yurakucho Denki Building'],['有楽町金田ビル','Yurakucho Kaneda Building'],['日比谷マリンビル','Hibiya Marine Building'],
 ['広田ビル','Hirota Building'],['慶楽傳順ビル','Keiraku Denjun Building'],['TS日比谷ビル','TS Hibiya Building'],['Orchid Squareビル','Orchid Square Building'],['ダイハツ有楽町ビル','Daihatsu Yurakucho Building'],
 ['紫ビル','Murasaki Building'],['タチバナ日比谷ビル','Tachibana Hibiya Building'],['吉川ビル','Yoshikawa Building'],['美宝ビル','Biho Building'],['MJ有楽町1.3ビル','MJ Yurakucho 1.3 Building'],
 ['ナビール日比谷','Navire Hibiya'],['日比谷頴川ビル','Hibiya Eikawa Building'],['千代田ビル','Chiyoda Building'],['小谷ビル','Kotani Building'],['松井ビル','Matsui Building'],['スクワール日比谷ビル','Square Hibiya Building'],
 ['福石ビル','Fukuishi Building'],['有南ビル','Yunan Building'],['九重会館ビル','Kokonoe Kaikan Building'],['有楽町店舗ビル','Yurakucho Tenpo Building'],
 ['丸の内消防署有楽町出張所','Marunouchi Fire Station Yurakucho Branch'],['旧都庁第三庁舎','Former Tokyo Government Building No. 3'],
 ['和田倉門','Wadakura Gate'],['国道1号','Route 1'],['都道404号','Route 404'],['Tokyo Innovation Base','Tokyo Innovation Base'],['丸仲WALK','Marunaka WALK'],['TOKYO創業ステーション','Tokyo Startup Station'],['Citi','Citi'],['PwC','PwC'],['AMT','AMT'],
 ['よいまち','Yoimachi'],['タリーズコーヒー','Tully\'s Coffee'],['カンファレンスセンター','Conference Center'],['C6a','C6a'],['C2','C2'],['銀の鈴','Gin no Suzu (Silver Bell)'],['待ち合わせ場所','Meeting point'],['スクエア ゼロ','Square Zero'],['デリゾーン','Deli zone'],['スイーツ','Sweets'],['レストランフロア','Restaurant floor'],['レストラン','Restaurant'],['オフィスロビー','Office lobby'],['乗り口','Boarding point'],['下る','Down'],['上がる','Up'],['北口ロビー','North entrance lobby'],
 ['ホトリア','Hotoria'],['3×3 Lab Future','3x3 Lab Future'],['グランスタ東京','Gransta Tokyo'],['京葉ストリート','Keiyo Street'],['動輪','Driving wheel'],
 // Shops and tenants
 ['スターバックス','Starbucks'],['ナチュラルローソン','Natural Lawson'],['ローソン','Lawson'],['ドトール','Doutor'],['ミスターミニット','Mister Minit'],['COSTA COFFEE','COSTA COFFEE'],
 ['ビームス ハウス','BEAMS HOUSE'],['BEAMS PLUS','BEAMS PLUS'],['ビームス','BEAMS'],['BEAMS','BEAMS'],['ジャックポット','Jackpot'],['丸亀製麺','Marugame Seimen'],['相馬庵','Somaan'],
 ['FOOD HALL','FOOD HALL'],['CRISP SALAD WORKS','CRISP SALAD WORKS'],['Suage','Suage'],['o/sio','o/sio'],['豚専門 清水','Shimizu (pork)'],['魚料理 渋谷 吉成本店','Yoshinari (seafood)'],
 ['焼鶏 あきら','Akira (yakitori)'],['焼肉 天 がむしゃら','Ten Gamushara (yakiniku)'],['らぁ麺 すぎ本','Sugimoto (ramen)'],['まんてん鮨','Manten Sushi'],['薬局','Pharmacy'],
 ['カドー','CADEAU'],['CADEAU','CADEAU'],['ビストロ ドゥーブル','Bistro Double'],['BISTRO DOUBLE','Bistro Double'],['金子眼鏡店','Kaneko Optical'],['豊岡鞄','Toyooka Kaban'],
 ['イッセイ ミヤケ','ISSEY MIYAKE'],['ISSEY MIYAKE','ISSEY MIYAKE'],['ロレックス','Rolex'],['ROLEX','Rolex'],['HANAHIRO CQ','HANAHIRO CQ'],['byebyeblues','byebyeblues'],['CABaN','CABaN'],['GARB Tokyo','GARB Tokyo'],
 ['ロブション','Robuchon'],['TUMI','TUMI'],['バンク・オブ・インディア','Bank of India'],['中国農業銀行','Agricultural Bank of China'],['中国工商銀行','ICBC'],
 ['bivaco mio mio','bivaco mio mio'],['tameals','tameals'],['EHONS','EHONS'],['imperfect','imperfect'],['LORANS','LORANS'],['タワービジョン','Tower Vision'],
 // Generic places inside and around buildings
 ['オフィスエントランス','Office entrance'],['正面玄関','Main entrance'],['玄関','Entrance'],['入口','Entrance'],['正面','Front'],
 ['北口','North entrance'],['南口','South entrance'],['西口','West entrance'],['東口','East entrance'],['出口','Exit'],
 ['吹き抜け','Atrium'],['アトリウム','Atrium'],['空中通路','Skywalk'],['貫通通路','Through passage'],['館内通路','Indoor passage'],['店舗通路','Shop passage'],['通路','Passage'],['回廊','Corridor'],
 ['広場','Plaza'],['中庭','Courtyard'],['西庭','West garden'],['庭','Garden'],['テラス','Terrace'],['屋上','Rooftop'],['塔屋','Tower top'],['時計','Clock'],['渡り廊下','Bridge corridor'],
 ['列柱','Colonnade'],['ピロティ','Pilotis'],['庇','Canopy'],['館内','Inside'],['路面店','Street-level shops'],['店舗','Shops'],['店先','Storefront'],['店前','Shop front'],
 ['駐車場','Parking'],['受付','Reception'],['銘板','Plaque'],['社名板','Nameplate'],['館名板','Building sign'],['掲示','Notice'],['展示ケース','Display case'],['展示窓','Display window'],['展示','Exhibit'],
 ['ショーウィンドー','Show window'],['家具','Furniture'],['書棚','Bookshelves'],['ギャラリー','Gallery'],['ラウンジ','Lounge'],['カフェ','Cafe'],['花屋','Florist'],['ATM','ATM'],['自動ドア','Automatic door'],
 ['分岐','Fork'],['曲がり角','Corner'],['右折','Turn right'],['左折','Turn left'],['突き当たり','End of passage'],['ベンチ','Bench'],['植栽','Planting'],['壁面緑化','Green wall'],
 ['石段','Stone steps'],['水際','Waterside'],['眺め','View'],['全景','Full view'],['上層部','Upper floors'],['上層','Upper floors'],['高層部','High-rise'],['低層棟','Low-rise wing'],['低層','Low-rise'],
 ['建替地','Redevelopment site'],['北東角','Northeast corner'],['南西角','Southwest corner'],['北西角','Northwest corner'],['南東角','Southeast corner'],['南角','South corner'],['角','Corner'],
 ['北側','North side'],['南側','South side'],['東側','East side'],['西側','West side'],['東面','East face'],['北面','North face'],['南面','South face'],['西面','West face'],
 ['東京駅側','Tokyo Station side'],['皇居側','Palace side'],['濠側','Moat side'],['仲通り側','Naka-dori side'],['向かい','Across the street'],['近景','Close-up'],['比較','Comparison'],
 ['軒下','Under the eaves'],['壁灯','Wall lamp'],['ガラス階段','Glass stairs'],['ステンドグラス','Stained glass'],['ガラス','Glass'],['光の帯','Light band'],['円柱','Column'],['丸柱','Round column'],['柱列','Colonnade'],
 ['曲線','Curved'],['斜め','Diagonal'],['X字','X-shaped'],['3F直通','Direct to 3F'],['西端','West end'],['中央','Center'],['北','North'],['南','South'],['東','East'],['西','West'],
 ['美術館','Museum'],['劇場','Theatre'],['ホテル','Hotel'],['消防署','Fire station'],['警察署','Police station'],['郵便局','Post office'],['庁舎','Government building'],
 ['会館','Hall'],['本店','Head office'],['本館','Main building'],['別館','Annex'],['新聞','Newspaper'],['銀行','Bank'],['支店','Branch'],['ホール','Hall'],
 ['ビルディング','Building'],['ビル','Building'],['タワー','Tower'],['線','Line'],['駅','Station'],['階','Floor'],['推定','Estimated'],['部分再現','Partial']
];

const byLength=[...terms].sort((a,b)=>b[0].length-a[0].length);
const first=new Map();
for(const t of byLength){const c=t[0][0];if(!first.has(c))first.set(c,[]);first.get(c).push(t)}

// English tags for a Japanese label, in label order, longest term first.
export function tagsFor(label){
 const tags=[];
 for(let i=0;i<label.length;){
  const candidates=first.get(label[i]);
  const hit=candidates?.find(([ja])=>label.startsWith(ja,i));
  if(hit){if(!tags.includes(hit[1]))tags.push(hit[1]);i+=hit[0].length}
  else i++
 }
 return tags
}

// Case, width and kana folding for matching: "ｵｱｿﾞ", "オアゾ" and "おあぞ"
// compare equal, and spaces, middle dots and dashes are ignored.
export function fold(s){
 return s.normalize('NFKC').toLowerCase()
  .replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60))
  .replace(/[\s\u3000・･\-–—‐()（）、,.。「」'"]/g,'')
}
