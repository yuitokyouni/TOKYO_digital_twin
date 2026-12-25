# 大手町駅 C6a と大手町パークビルディング B1

半蔵門線の皇居方面改札から千代田線側の交差部を抜け、C5・C6 の黄色い案内を目印に西へ進む。最初の階段・エスカレーターの上で左の C6a へ曲がり、ビル側のエスカレーターを上る。B1 のガラス戸を抜けた先では左手にタリーズ、右手に 1F 行きエスカレーターが見える。

## 写真と図面

- [にしたん ART クリニック 東京丸の内本院の道順](https://nishitan-art.jp/branch/tokyo-marunouchi/access/)の半蔵門線の項に、[分岐の柱と床](https://nishitan-art.jp/images/branch/tokyo-marunouchi/tokyo-marunouchi_direction_7.jpg)、[C6a の黒い壁とガラス戸](https://nishitan-art.jp/images/branch/tokyo-marunouchi/tokyo-marunouchi_direction_8_2.jpg)、[B1 から次のエスカレーターを見る構図](https://nishitan-art.jp/images/branch/tokyo-marunouchi/tokyo-marunouchi_direction_24.jpg)がある。
- [2026 年 2 月の地下通路の写真](https://note.com/hito_horobe/n/n7d4e6852a850)を、C5・C6 方面の案内、左右の内照式掲示板、左寄りの点字ブロックと右のエスカレーターの参考にした。
- [シティグループの会場案内 2 ページ](https://www.fs.hub.hit-u.ac.jp/news-event/asset/event20171114.pdf#page=2)と[よいまちのフロアガイド](https://yoi-machi.com/floor-guide.html)で斜めの入口と区画 14 の位置を照合した。タリーズの[店舗情報](https://shop.tullys.co.jp/detail/1000945)と[外観写真](https://tabelog.com/tokyo/A1302/A130201/13205910/dtlphotolst/4/smp2/)を参照した。写真自体は配信データに使用していない。

## 再現範囲と検証

PLATEAU 2023 の room 164 のうち、最初の階段の傾斜と南の開口部を参照した。駅の床高を基準に最初の上りを 3 m とし、最上段の段差は傾斜に含めた。ビル側の上りの高さ、扉の向きと幅、店の寸法、店舗内や広告の意匠は推定。西へ続く C5・C6b 方面は見通しだけを描き、歩けるのは C6a から店先と 1F 行き乗り場の手前まで。タリーズ店内、エレベーター経路、他の店舗やオフィス、地上への接続は対象外。

- `node --expose-gc tests/yoimachi.mjs` で階段側とエスカレーター側からそれぞれ B1 まで往復し、手すり・ガラス戸・店先での衝突と床高を検証する。
- `node scripts/audit/rail.mjs /tmp/yoimachi 'oteC6a|oteParkB1|oteYoimachi|oteTullys'` で、入口から店先までの 4 視点とマップを出力できる。描画時は `@napi-rs/canvas` を使用する。
