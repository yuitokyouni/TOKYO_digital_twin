# 東京駅 改札内1Fの仕上げ　2026年12月25日

動画のフレームと比較して「作り込みが甘い」と指摘された改札内1F（南通路、京葉線連絡通路の東半分、北通路・中央通路、南通路への連絡通路）と、丸の内駅舎の貴賓玄関・石碑、両ドームの天井、丸の内南口のきっぷうりばを作り込んだ。歩ける範囲（床の判定、継ぎ目、ベルト、改札の操作）は変えていない。共通の部品は `client/world/stationFinish.js` にまとめ、場所ごとの配置は `jrSouth.js`、`keiyoTransfer.js`、`stationRooms.js`、`stationPavilion.js`、`southDome.js` が持つ。

## 資料

| 項目 | 資料 | 読み取った内容 |
|---|---|---|
| 構内の配置 | [東京ステーションシティ 構内MAP 1F/B1（2026年8月1日）](https://www.tokyostationcity.com/information/pdf/stationyard_1fb1.pdf) | 南通路の北側に階段、南側にエレベーターと長い土産店。東端はそば→JR東日本の南のりかえ口（20〜23）→土産・弁当→JR東海の南のりかえ口（14〜19）→八重洲南口。北通路東端にJR東日本の北のりかえ口、中央通路東端にJR東海の中央のりかえ口。グランスタ1Fの弁当・スイーツ・そば・グロサリーが各通路沿い |
| 動画のフレーム | 利用者提供（収録しない） | 南のりかえ口の黒い吊り案内帯と下がり天井、中央のりかえ口の御影石の段と青い丸柱、北のりかえ口のガラスのサイン壁と構内図の柱、広告枠が続く通路、下りエスカレーター脇の石枠の掲示、貴賓玄関、石碑、北ドームの鷲と干支、丸の内南口のきっぷうりば |
| 乗換の順序 | [1rankup.jp 京葉線→新幹線](https://1rankup.jp/tokyoeki/ke-s.html)、[京葉線への経路](https://1rankup.jp/tokyoeki/keiyo-line.html)、[構内図の解説](https://1rankup.jp/tokyoeki/floorplan.html)、[新幹線から在来線](https://1rankup.jp/tokyoeki/s-k.html) | 京葉ストリートを直進した正面に弁当店、JR東海の南のりかえ口が京葉線側に近く、JR東日本の南のりかえ口はその西。のりかえ口は改札内の八重洲側にあり、JR東海は青、JR東日本は緑 |
| 駅舎 | [鹿島 東京駅丸の内駅舎保存・復原 アルバム](https://www.kajima.co.jp/tech/tokyo_station/album/)、ja.wikipedia.org 東京駅丸ノ内本屋 | 貴賓玄関のポーチと小塔、ドーム天井の鷲8羽と干支（8面、残り4つは武雄温泉楼門） |

写真は閲覧して配置と材質の参考にしただけで、収集・転載していない。広告枠の図柄、売店の看板、発車標の表示例はすべて自作で、実在の広告や時刻ではない。

## 推定している箇所

- 新幹線のりかえ口の見た目は、利用者提供の現地写真7枚（南のりかえ口の緑の丸柱と黒帯、JR東海の青い丸柱と白い発光看板、「ここまでICをご利用」などの吊り札、改札機、発車標）に合わせた。丸柱の4か国語表記とピクトグラム、吊り札の文言は写真を読んで書き起こした自作で、寸法と台数は推定。
- 新幹線のりかえ口は通路の壁に設けた閉じた凹みとして描き、改札機の台数（北・南のJR東日本6台、中央・南のJR東海5〜6台）、凹みの奥行き、JR東海側の7段（約1.1 m）は動画と地図から推定。構内図ではJR東海の南のりかえ口の脇にきっぷうりばがあるが、壁の長さが足りず置いていない。
- 売店（そば処、土産・弁当、駅弁・おにぎり、駅弁、スイーツ、おみやげ）は構内図の種別だけを使った置き場で、店名・間口・奥行き3.2〜3.5 mは仮。
- 広告枠の間隔1.22 m、天井のライン照明とダウンライトの間隔、下がり天井の奥行き1.2〜1.3 m、黒い案内帯の位置と文言の組み合わせ、出口標識・構内図板・消火栓・AED・自販機・時計の位置は仮。
- 南通路の7・8、9・10番線の階段口は3・4番線と同じ寸法で描き、乗り口で止まる（ホームへは上がれない）。南通路の東端にある8段の小階段（1rankup t-c-ke-5）は床の判定を変えないため描いていない。
- 北通路のガラスのサイン壁（4.4×3.4 m）、構内図の柱と時計、中央のりかえ口の白い丸柱（半径0.43 m）の位置は動画のフレームからの推定。
- 貴賓玄関と石碑、ドームの鷲・干支、丸の内南口のきっぷうりばと原敬首相遭難現場のプレートは `stationPavilion.js` と `southDome.js` の担当分（下記の再検査で画像を確認）。

## 再検査

```sh
node scripts/audit/station27.mjs /tmp/station
node tests/keiyo.mjs && node tests/keiyoMap.mjs && node --expose-gc scripts/audit/keiyo-walk.mjs
node --expose-gc scripts/audit/north-walk.mjs && node tests/underground.mjs && node tests/continuity.mjs
node scripts/audit/render.mjs --out /tmp/station-street stationDoor stationEnd stationCentralDoor
```

静止画で日本語が□になるときは `scripts/audit/fonts.mjs` が登録する IPAゴシックか Noto Sans CJK JP が必要。`#stationNorth`、`#stationCentral` から改札を入って東端まで、`#southDome` から南通路を東へ京葉線まで歩き、案内帯・凹み・売店が通路に張り出していないこと、継ぎ目で飛ばないことを確認する。
