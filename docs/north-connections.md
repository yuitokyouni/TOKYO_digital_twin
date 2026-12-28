# 東京駅からオアゾを通って大手町のビルへ

## 歩く順序

| 出発点 | たどる目印 | 到達点 |
| --- | --- | --- |
| `#oazoNorth` 東京駅・丸の内地下北口側 | [柱と店先のあるホール](oazo-link.md)、ガラスの地下入口、オアゾの案内板の脇、商業通路 | `#oazoMetro` 大手町駅への下り |
| `#oazoMetro` | 東西線の改札外、OOTEMORI、丸ノ内線・半蔵門線側、皇居方面改札付近、千代田線側 | C2 と C5・C6 方面の分岐 |
| `#oteC2North` 千代田線側 | C2b・C2c の案内、左折、2 段上って右折、長い連絡通路、左手の上り、経団連会館側から店舗通路を直進、左折 | `#oteJA` JA ビルの地下入口、1 階行きの手前 |
| `#oteC6a` C5・C6 方面 | 最初の上りの先で左へ、C6a の上り、ガラス戸 | `#oteTullys` [大手町パークビルディング B1 よいまち](yoimachi.md) |

地上の建物と線路側の列柱は[丸の内オアゾの外観](oazo-skyline.md)を参照。地下のビル側の行き止まりから地上への移動、オフィス内部、東銀座への延伸は含まない。

## 資料と模型の範囲

- [中央日本土地建物の写真付き経路図 4 ページ](https://www.chuo-nittochi.co.jp/business/rent/office/uploads/3662ed6ed20df81efad1650b3912238f4ef0082d.pdf#page=4)でオアゾ北端から大手町駅側への下りを確認した。従来の駅モデルで通路を塞いでいた末端部分を、両端の壁に合わせて接続し直した。
- [JA ビルの案内図](https://www.zenchu-ja.or.jp/wp_zenchu/wp-content/themes/ja_zenchu/images/jabuilding/map_print.pdf)にある C2b からの接続を、[写真付き道順 2〜3 ページ](https://www.zenshokyo.or.jp/cms/wp-content/uploads/2021/01/d0072ca9ee978b34b03c15df88bb3d69.pdf#page=2)と[通路の写真](https://ameblo.jp/abecankudan/entry-12873065762.html)で照合した。[大手町カンファレンスセンターの店舗情報](https://www.marunouchi.com/building/njk-occ/)を店頭の参考にした。
- PLATEAU の 2023 年度地下街データを既存の抽出処理で読み、区画 603 の高低差約 2.69 m と区画 288 の 3 m を、それぞれオアゾの下りと C2b の上りに使用した。階段・エスカレーターは段を描き、歩行面を斜面として扱う。自動搬送はしない。
- 幅や折れ点、柱の位置、各店の並びとディスプレイは推定を含む。駅の案内と建物入口の順序を優先した。模型内の経路は実地の最短経路やバリアフリー経路を保証しない。

## 確認方法

`node tests/northConnections.mjs` は東京駅側から JA ビル前まで方向を変えながら W キーを押し続けて往復する。部屋の切り替わり、水平・鉛直の連続性、障害物、床と踏み段の描画を検査する。`node tests/yoimachi.mjs` は C6a の両経路を検査する。保存位置と東京駅側の分岐は `node --expose-gc scripts/audit/north-walk.mjs` で確認できる。
