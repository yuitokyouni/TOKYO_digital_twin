# 日比谷駅の改札外通路と出口方面の分岐

第43版の `niju3` を起点に、改札外を通って三田線から日比谷線・千代田線に向かう経路を補った。今回歩けるのは地下の分岐から案内板のある終点まで。改札内・ホーム・地上への乗継やエレベーターの昇降は含まない。各終点には「この先は再現範囲外」と表示した。現地の通行止めを表す柵ではない。

## 改札を正面に見た位置関係

[東京メトロの日比谷駅構内図](https://www.tokyometro.jp/station/hibiya/yardmap/index_print.html)の[全体図](https://www.tokyometro.jp/station/yardmap_img/figure_yardmap_hibiya_all.jpg)、[東京都交通局の日比谷駅案内](https://www.kotsu.metro.tokyo.jp/subway/stations/hibiya.html)、提供写真、[乗換写真](https://wadattsu261.com/content/hibiya-metrohibiyaline-toeimitaline-transfer-information/)を照合した。画像の転載はなく、建具や表示は自作。

- 三田線の2改札はどちらも南北の改札外通路の西側。北の東京国際フォーラム方面改札と向かい合うのは有楽町線の日比谷方面改札。南の日比谷公園方面改札では西を向くと左手に券売機が来る。通路を横切る改札は設けない。有楽町線を正面に見て左から抜ける従来の経路を維持した。
- 南へ歩くと左に出口B2方面、右に三田線日比谷公園方面改札、左に出口B1方面の順。B1、B2の出口番号と地下の階数を区別する。[都営の工事案内](https://www.kotsu.metro.tokyo.jp/pickup_information/news/pdf/2024/sub_i_2024122711850_h_01.pdf)で閉鎖の対象となったB3・B4・D1は通行ルートに含めていない。
- 日比谷線へは左に上って右へ折れ、A8・A7方面の分岐から2連の階段を下り、右手が日比谷線日比谷公園方面改札。向かいのA6方面は曲がって[地上行きエレベーター](https://www.station-ev-information.tokyo/hibiya_hibi_mita/)前まで。A7は[ホテル方面](https://tokyo-marunouchi.jp/ja/facilities/726)とした。
- 千代田線へは分岐を直進し、左に折れて右手の階段を下る。低い通路から上り、右手にA10方面への分岐、その先の右手に千代田線日比谷交差点方面改札。改札の横を通過できる。A10の行先は[出口別の現地写真](https://1rankup.jp/hibiya/exit-guide.html)も参照。

[三田線から千代田線への乗換写真](https://xn--cck0a4ah6349a9b5a.com/archives/67071)、[日比谷線への乗換写真](https://xn--cck0a4ah6349a9b5a.com/archives/67085)、[逆方向を含む写真](https://wadattsu261.com/content/hibiya-metrochiyodaline-toeimitaline-transfer-information/)を照合した。写真の距離案内には改札の先も含まれる可能性がある。形状を合わせる絶対距離には使わない。

## 寸法と未確認事項

国土交通省 PLATEAU の[2023年度地下街モデルの抽出データ](../../data/plateau/README.md)を加工した。[原典との比較](station-alignment.md)に検査方法を記録。室番号は当リポジトリ内の抽出順。路線名や出口番号との対応は推定。

- 出口B2（室89候補）は南寄りの2区間、出口B1（室136候補）は東寄りの2区間まで。B2の折返し以降、B1上方の別室と地上への接続は未確認。
- 日比谷線方面の最初の上りは設備2768169に合わせて1.11 m。上がった後の右折と下りは写真に基づく。後半の下り3.20 mとA6・A7・A8の各終点は概略。
- 千代田線方面は2区間で3.46 m下り、水平通路から2区間で3.06 m上る。階段の傾斜下地と歩行面の端には差がある。踊り場の高さと床の接続を優先した。改札、柱、券売機、A10の絶対位置と段数は推定。改札の先にある模型終端は現地の壁を示さない。

## 再検査

- `npm run stations:check` で候補の床・階段との一致を再計算する。分岐の先で千代田線経路が室258の切り欠きを避けるよう、案内線を西側に寄せた。
- `node tests/underground.mjs` で歩行、階、出口6か所の往復、改札前の視線、矢印と物理的な移動の一致を調べる。地図の境界には区画の端をそのまま使用し、隣の階段に丸め込まない。曲がり角の壁や、日比谷線の改札裏が千代田線側へ伸びていないことも検査する。
- `scripts/audit/walk.mjs` では実装と同じ歩行処理を60 Hzで動かす。Wキーと視線の操作で、出口各方面と2改札を往復し、保存後の復帰とカメラ位置を確認する。
- `node scripts/audit/district.mjs /tmp/hibiya` で同じ座標から描画する。主な共有地点は `#hibiyaFork`、`#hibiyaH08`、`#hibiyaC09`、`#in/niju3/0/462/3.51659/-0.29`。
