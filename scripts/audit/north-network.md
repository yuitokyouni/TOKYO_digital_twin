# 東京駅北側の地下通路と地上出口

[変更前の PR #5](https://github.com/yuitokyouni/TOKYO_digital_twin/pull/5) では、地下から見える階段と地上から下りる階段が違う場所にあり、M9 では一歩で約 67 m 移動していた。地上の階段上端5か所は動かさず、各階段の下端を地下の接続点にした。改札外の動線を組み直し、隣接4場面とも同じ水平座標で接続した。場面の読み替え自体は残る。通路形状は推定で、実地の経路案内には使えない。

![地上位置を固定した前後の平面図](north-network.svg)

## 何を根拠にしたか

- [東京メトロ 東京駅構内図](https://www.tokyometro.jp/station/yardmap_img/figure_yardmap_tokyo_all.jpg)、[駅の防災資料](https://www.tokyometro.jp/station/toppdf/disaster_prevention_tokyo.pdf#page=2)、[浸水時の案内](https://www.tokyometro.jp/station/toppdf/tokyo.pdf#page=3) で、北改札側の分岐、丸ノ内線と JR 地下北口、新丸ビル方面の関係を照合した。図ごとの向きと縮尺が異なるため、図上のピクセルをメートルには換算していない。
- [東京都交通局 東京駅周辺図](https://www.kotsu.metro.tokyo.jp/bus/areamap/pdf/terminal_tokyo.pdf#page=1) で地上の側を確認した。[現地の出口記録](https://note.com/kuroda0805/n/n7df50e140161) と [北口からの写真](https://shouohkai.or.jp/kenshinplaza/img/access_tokyoeki.pdf#page=1) は補助資料。M9 は地上に出る階段、新丸ビル B1 は館内の連絡口として分けた。案内板の文言は模型用。
- [国土交通省 Project PLATEAU の加工データと出典](../../data/plateau/equipment/README.md) のうち2023年度の床縁、階段、内壁を使用。[室の接触図](north-contacts.svg) で室143と670の接点を参照し、M11 の折れを x=41.74 付近に置いた。対応は候補。原典の4斜面・3踊り場・高低差5.3914 m の再現は未了。M10 は室506付近を回る階段として表現し、エスカレーターとエレベーターの経路は未実装。M9 に対応する設備は未特定。内壁に自動で開口を作る処理はない。

## 平面の合わせ方と限界

[北側通路の定義](../../client/sim/northPlan.js) の分岐点を通路ごとに共有し、矩形の和から床・歩行域・地図を作る。触知案内と照明も同じ中心線を使う。地上5点と地下4点をまとめて拘束する。新丸ビルの接続位置は x=−10.05 に移して通路の担当範囲を変更した。オアゾと地下中央口は境界近くの地図変換を等倍にした。歩行中は次フレームの座標を逆側の扉に写すので、扉中央に吸い寄せられない。以前の位置が壁になった保存データは、同階の近い通路に戻す。

![対象123室の水平投影と中心線](north-footprint.svg)

[重なりの検査](north-footprint.mjs) は登録後の x,z に対し、室内の環の偶奇で穴を扱い、室どうしは和集合にする。各線分を 25 cm 以下に等分し中点の判定を長さで加重した。初案の 494.24 m 中 247.36 m が対象内。南北の主通路を西に寄せ、M9 の回廊、M10・M11 の折れとギャラリーの位置を直した後は 508.17 m 中 424.30 m（83.5%）が対象内。[オアゾ入口の分岐](../../docs/oazo-link.md) で南へ戻る迂回を解消した現在は **506.47 m 中 429.34 m（84.8%）** が対象内。5 cm で再計測すると 429.53 m。

対象外 77.13 m のうち約 23.52 m は別集団の室363・503の投影に含まれる。残りも他の階・室を含めた床の有無は判定していない。幅、壁、改札内外、上下の重なりはこの比率に含まれない。分岐の順番、曲がり方、通路幅、階段の長さは現地未確認。地上と地下の高さの原点も未照合で、地上の相対高 3.8 m を実測高とみなさない。

2026-12-26：改札内B1（グランスタ東京）の追加に合わせ、ロータリーから南へ x=100.5 を z=−116.88 まで下り、東へ x=141 の改札前広場（141〜148.9）に至る経路 `jrGate`（幅 6 m）を足した。JR 丸の内地下北口の改札線は x=148.4。経路と幅は推定で、上の2図は再生成済み（`node scripts/audit/north-network.mjs`、`node scripts/audit/north-footprint.mjs --svg > scripts/audit/north-footprint.svg`）。

## 検証

60 Hz、3.45 m/s で前進し、切替の直前と直後の1フレームを測った。変更前は 8813e59 での再計測値。変更後の値は通常歩幅 0.0575 m に対する概数。扉中心間の距離や階段の全長とは異なる。

|出口|変更前の下り / 上り（m）|変更後の水平移動（両方向）|
|---|---:|---:|
|M8|4.262 / 3.709|0.057〜0.058 m|
|M9|67.564 / 67.025|0.057〜0.058 m|
|M10|43.983 / 43.421|0.057〜0.058 m|
|M11|14.026 / 13.297|0.057〜0.058 m|
|M12|2.237 / 1.457|0.057〜0.058 m|

- 各出口を上端まで往復。M11 の角は自分で曲がる。M12 で起きていた上り時の180°反転と再入場は再発せず。
- 地上5か所と新丸ビル・地下中央口・オアゾ・JR地下北口方面の4か所を、中央と左右 1 m で往復。54試行で切替時の水平視線と地図矢印の変化は 0°。その後90フレームも監視。地下中央口に入る片側では、境界を越えて約 3.4 m 先の柱で止まる。正面の中央は通れる。駅側から高さ3通り・左右3通りの計81本で、描画された壁による開口の遮りも検査した。
- 途中で座標を指定せず、前進と方向転換で M9↔M8、M10↔M11、M11↔M12 を往復。模型上の往復距離は 336.75、225.08、307.54 m。自動歩行試験は屋外読込済みの状態。初回読込の待ち時間、端末ごとのフレームレート、全方向の見え方までは保証しない。

## 地下全体の同時調整

[境界の台帳](coordinates.md) の全95境界から未検証6件を除き、場面間71件と地上扉18件を同時に評価。丸ビル内部19件は別検査。各端点の丸め前の座標を使い、各投影の平行移動量を未知数にして、両端の補正後の差の二乗和を最小化した。地上・原典床・丸ビル系・北側9境界の両端を固定し、同じ投影の別名と各階をまとめて8群を調整した。接続点を共有するだけで差が0の53件は、独立した観測ではない。地上扉の奥行きを含み得る差も一律に目的関数へ入れた場合の試算。

|指標|現状|同時に平行移動した案|
|---|---:|---:|
|可動17境界の RMS|1.430 m|1.215 m|
|全89境界の RMS|0.629 m|0.536 m|
|全89境界の最大値|3.172 m|3.245 m|

**試算した平行移動は不採用。** 14境界が悪化し、KITTE と隣接通路の接続は約 0 m から 1.07 m ずれる。次は丸の内南口の2扉が同一の地上点を参照する理由を点検し、扉の実位置と意図した後退量を分ける。北側の次の現地確認は M9 階段下から新丸ビルへの折れ、M10 の設備別経路、JR 方面のギャラリー東端。

## 再現手順

GitHub のデータだけで次の検査ができる。図の整合性は npm test に含む。

```sh
npm run plateau:check
node scripts/plateau/check-equipment.mjs
node scripts/audit/north-footprint.mjs
node scripts/audit/network-fit.mjs
node --expose-gc scripts/audit/north-walk.mjs
node --expose-gc scripts/audit/continuity.mjs stationM9
node scripts/audit/north-network.mjs
node scripts/audit/north-footprint.mjs --svg > scripts/audit/north-footprint.svg
npm test
npm run build
npm run validate
```

追加で描画と地上の障害物を含める場合は、既存の描画環境（@napi-rs/canvas）で以下を実行する。

```sh
node scripts/audit/station27.mjs /tmp/north-views
node scripts/audit/render.mjs --routes --out /tmp/north-street stationM8 stationM9 stationM10 stationM11 stationM12
node --expose-gc scripts/audit/north-walk.mjs /tmp/north-street/blocks.json
node --expose-gc scripts/audit/walk.mjs /tmp/north-street/blocks.json
```
