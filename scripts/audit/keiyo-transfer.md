# 東京駅の在来線改札内から京葉線へ

丸の内北口・中央口からは改札内で右に折れ、南通路の案内をたどる。丸の内南口からは改札を入って左へ進む。合流後は南通路を東へ進み、八重洲南口の改札を出る前に右へ。グランスタ東京の京葉ストリートエリアから下り、動く歩道3区間を通ってもう一度下りる。B2で右へ進み、B3の中間階からB4の両ホームへ分かれる。途中で京葉地下丸の内口・八重洲口の改札を出る必要はない。

## 位置と再現範囲

- [JR東日本 東京駅構内図](https://www.jreast.co.jp/estation/stations/1039.html)の[地上1階](https://www.jreast.co.jp/estation/stations/img/floormap/1039_1f.png)と[京葉線](https://www.jreast.co.jp/estation/stations/img/floormap/1039_b4-b2.png)で改札の内外、折れる方向、階とホームの順番を確認した。[JR東日本メディア](https://media.jreast.co.jp/articles/905)と[乗換写真の16〜27](https://1rankup.jp/tokyoeki/keiyo-line.html)を、下りと動く歩道の順序、側道、吊り案内の参考にした。写真は収録していない。
- [新規の通路](../../client/world/keiyoTransfer.js)は南通路と同じ座標で、東が +x、南が +z。地上の改札内通路と南通路はグリッド (149.5, 60.38) で接続。京葉線B2の北壁に改札内の連絡口を設けた。`keiyoGate` の (160, −8) が `brickWay` の (211, −8)、`jrSouth` の (137.98225, 279.12) に対応する。双方の中心を地図に投影すると (281.98225, 378)。接続誤差0 mは模型内部での一致で、実際の位置精度は未確認。
- 動く歩道は各区間53 m、京葉線方面2列、逆方向1列と側道を設けた。下りは各4.8 m。これらの寸法、位置、運転方向、速度、B1相当の中間高、店舗の表現は模型上の仮定。PLATEAUから設備の位置を特定したものではない。標高は合わせておらず、B2への切替では現地の高さを推定せずに各場面の床面を基準にする。
- 1F合流点とB2では境界からの横位置、歩幅、視線を保つ。地図はB2側が圧縮表示。切替前後に見える相手側の一部は簡略描画。丸の内南口の既存の入出場操作は別で、両側の判定中心は1.61 m離れている。地上ホーム、新幹線への乗換、八重洲南口の先、運賃処理、列車への乗車は未実装。

## B1 の動く歩道と側道

利用者提供の画面と現地写真3枚、壁際の隙間に関する申告を照合した。京葉線側から在来線側を向くと、左が西、右が東。西側は手すりと壁の間を金属板で塞ぎ、広告面を床上1.40〜2.68 mの位置に移した。広告面は幅3.84 mの自作図柄で、東の壁と柱は従来の配置を維持した。右の歩行幅は柱の前で約3.23 m。寸法は模型上の推定で、PLATEAUの[床との比較](station-alignment.md)でも設備位置は未確定。

- `#keiyoWalkNorth` は第3区間の在来線方面入口。`#keiyoWalkAisle` はその右の通路。`#keiyoWalkSouth` は最初の区間を逆向きに見る位置。
- 歩行検査では3区間とも西の隙間を10 cm間隔で調べ、東の点字ブロックの両側を行きと帰りで計382 m歩く。歩道上の速度と案内、右の通路で足を止めたときの静止、端部と重なる旧保存地点からの復帰も確認する。

## 検証を再現する

`node --expose-gc scripts/audit/keiyo-walk.mjs --json` は実際のゲームの歩行処理を60 Hzで実行する。開始地点は各改札の内側。曲がり角で視線を変え、移動中は W キーを押し続ける。地上からの入出場は別途 `scripts/audit/walk.mjs` で確認する。

| 改札内の起点 | 京葉線 | 往復フレーム数 | B2境界の地図上の最大1歩 |
| --- | --- | ---: | ---: |
| 南口 | 3・4番線 | 18,068 | 0.097 m |
| 南口 | 1・2番線 | 18,124 | 0.097 m |
| 中央口 | 1・2番線 | 22,193 | 0.085 m |
| 北口 | 3・4番線 | 24,999 | 0.081 m |

B2開口部は薬局前を含む7か所を両側から計14本の視線で確認。移動中は前後の速度・視線・横位置の保持、停止中は動く歩道9列の方向と側道3区間の静止を検査する。`node scripts/audit/station27.mjs /tmp/station` で一人称の画像を描画できる。

- `#in/jrSouth/125/-16/1.5708/0` は八重洲南口の手前。
- `#in/jrSouth/138/43/3.14159/0` は最初の動く歩道。
- `#in/keiyoGate/160/0/0/0` はB2から在来線へ戻る向き。

## 断面図による階層の改訂（2026-12-26）

[mirai-report.com「東京駅（概説・その２）」](https://mirai-report.com/blog-entry-133.html)の断面図（京葉線工事誌に基づく）では、地下駅は改札口コンコース、機械室、改札内コンコース、ホームの4層で、改札階から改札内コンコースへのエスカレーターは機械室の階をまたぐ2層分、ホームへは1層分。延伸スペースと横須賀線シールドは皇居側（西）にあり、斜路は全て同じ向きに傾く。模型はこれに合わせ、`keiyoLayout.js` の斜路を「斜路ごとの高さと走行長」で持つように改め、B2–B3 を高さ 9.6 m・走行長 19.2 m の4本（40 m 間隔）、B3–B4 を高さ 4.8 m・走行長 9.6 m の5本×2島とし、全て西へ下る向きにした。`stationOffsets` は B3 が −9.6 m、B4 が −14.4 m。階の呼び名は JR 構内図の B2・B3・B4 を維持する。斜路の位置と本数は断面図の模式的な描き方からの推定で、現地の寸法ではない。

## 京葉地下八重洲口で曲がる場所

[東京ステーションシティの平面図](https://www.tokyostationcity.com/information/pdf/stationyard_b1.pdf)の右側で、改札内の通路の折れ方と、右隅に斜めに付く京葉地下八重洲口を確認できる。店舗案内ではこの階をB1と表記する。模型では既存の階名とホームからの接続を維持し、改札階をB2としている。

- ホーム側から上がったら、正面は[Disney Fantasy Shop by Belle Maison](https://www.gransta.jp/mall/other_mall/disneyfantasyshop/)、左隣は[Keiyo Drug](https://www.gransta.jp/mall/other_mall/keiyodrug/)、右隣は券売機。利用者提供の写真に合わせて、青いシャッターが閉まった場面を描いた。左折して「出口・のりかえ　連絡通路」へ進む。[上りの連続写真](https://1rankup.jp/tokyoeki/ke-s.html)のとおり、ステンドグラスの横を上がり、動く歩道3区間の先で[もう一度上がる](https://1rankup.jp/img/t-ke-s-13.jpg)と1Fの京葉ストリートエリアに着く。[旧看板が写る写真](https://1rankup.jp/img/t-ke-s-14.jpg)は上り口の位置の参考にした。新幹線発車標は行先の表示例で時刻表には連動しない。
- 逆向きは[最後の下り](https://1rankup.jp/img/t-c-ke-15.jpg)で左に階段、中央にエスカレーター3基、右壁に[福沢一郎原画《天地創造》](https://creare-art.com/artworks/aw100001/)。5 m × 9 m の枠に、模型用に描いた抽象柄を配置した。[下り口](https://1rankup.jp/img/t-c-ke-16.jpg)から進むと、左手に薬局、青い店、券売機、改札が並ぶ。右手にホーム方面の下りと[トイレ](https://toilet-pedia.com/jt01/)がある。男女入口と多機能扉の前までを再現。店舗・個室の内部や機器操作は含めない。
- 丸の内口側の昇降機は[地下動線の手順書](underground.md#京葉線ホームから出口12まで2026年12月25日の歩行報告)の歩行報告に合わせ、3・4番線西端の昇降機とB3から丸の内口への2本組は乗り口が改札側を向かず、脇を通り過ぎて折り返して乗る配置にした。八重洲口側と1・2番線西端は未確認。
- 改札の3通路は構内図と[2018年の機器記録](https://allnfc.app/jp/gatelist/2d808b1f/816e59be_4a5855eb.html)に合わせた。現行の台数、運用方向は未確認。模型では全通路を双方向に使える。開口幅、最後の上り口から店舗までの距離、移した隣の階段位置、柱や掲示の配置は推定。

確認用の視点はホーム側から順に `#keiyoTurn`、`#keiyoFantasy`、`#keiyoSmallGate`、`#keiyoTransfer`、`#keiyoStreetUp`。逆方向の下りは `#keiyoGlass`、トイレは `#keiyoWc`、改札外からは `#keiyoYaesu`。位置と方向は `client/world/brickWay.js` 参照。 `node tests/keiyo.mjs` で店舗とガラスへの視線、改札の開口、動く歩道から1Fまでの上りの回数を確認する。 `node tests/keiyoMap.mjs` は3段階の表示と案内経路の歩行判定を検査する。


## 薬局前と1Fの店並び（2026年12月再確認）

地下では[薬局と青い店を正面から見た写真](https://norikae-annai.jp/photo/tst-450.webp)と[通路を向いた写真](https://norikae-annai.jp/photo/tst-451.webp)、提供された営業中の写真を照合した。側壁の先にえんじ色の枠と曲面看板が続く。従来の模型でこの間を塞いでいた幅3.2 mの壁は撤去し、階段側から店先へ向けて通路を緩やかに広げた。壁の傾き、看板の曲率、商品棚の寸法は推定。改札階と連絡通路の両場面で同じ形状を使い、境界の薬局側でも地図上の横位置が一致するようにした。

1Fの基準方向は京葉線から上がり、八重洲南口へ向かう向き。[2022年の改称発表](https://www.jr-cross.co.jp/info/items/75a3f954c70d82462eb29ef759e35ebc034c3ba5.pdf)で旧エキュート京葉ストリートがグランスタ東京の京葉ストリートエリアになったことを確認した。

- [旧1F図](https://www.tokyostationcity.com/en/information/pdf/stationyard_1f.pdf)で左手は手前から T’sたんたん、雑貨、ユニクロ。[国内ユニクロ出退店情報](https://www.fastretailing.com/jp/ir/monthly/pdf/shop2026.pdf)では旧グランスタ東京店は2026年7月31日閉店、[丸の内地下北口改札内店](https://shop.jr-cross.co.jp/eki/spot/detail?code=1010296)は8月5日開店。
- [2026年8月1日の構内図の右上](https://www.tokyostationcity.com/information/pdf/stationyard_1fb1.pdf)と[グランスタ公式ガイド9ページ](https://saas.actibookone.com/content/detail?param=eyJjb250ZW50TnVtIjoxODk2NDN9&detailFlg=0&pNo=9)を照合。左側は後継店名が図に載っていないため、模型では無記名のパネルと施設案内を置いた。空室かどうかや壁の実際の仕上げは未確認。
- 右手は[ブッツサンドウィッチ](https://www.gransta.jp/mall/gransta_tokyo/butz_sandwich/)、[サカナバッカ](https://www.gransta.jp/mall/gransta_tokyo/sakana_bacca/)から[NewDays＋HANAGATAYA](https://www.gransta.jp/mall/gransta_tokyo/nd_hanagataya_keiyostreet/)までの店舗を抜粋。間口、内装、案内板は模式表現。全店の配置を再現したものではない。

再現用の視点は `#keiyoTransfer`（薬局横から階段）、`#in/keiyoGate/164.47/-5.9/1.6/0.026`（薬局正面）、`#in/jrSouth/140.84/271.9/2.963/0.06`（逆方向）、`#in/jrSouth/136.14/21.1/-0.06/0.036`（上り口）、`#in/jrSouth/137.7/17.6/1.33/0.048`（右手の店舗）。`tests/keiyo.mjs` で旧壁の位置、店先の見通しと走行時の棚の余裕を確認する。
