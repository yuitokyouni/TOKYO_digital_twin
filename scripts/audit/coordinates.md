# 座標系の棚卸しと接続誤差の監査（A）

地上・地下・建物内部の座標を PLATEAU の街区グリッド（[survey.js](../../client/sim/survey.js) の14°回転、x東・z南、平面直角座標系IX / EPSG:6677）に統一した状態を点検する。描画・歩行判定・現在地・案内図は同じグリッドを参照する。本監査は読み取り専用で、座標を編集しない。レンダラも起動しない。

```sh
node scripts/audit/coordinate-inventory.mjs   # 一覧をJSONで出力
node tests/coordinates.mjs                     # 予算に対する合否（npm test に含む）
```

## 評価を二つに分ける

接続誤差と原典に対する位置のずれは別の指標である。混同しない（[地下README §3](../../data/plateau/README.md)）。

1. **模型内部の接続誤差（modelClosure）**。一つの物理的な境界を二つの場面が各自の座標系で登録している。両側の接続判定の中心をグリッドへ写し、距離を測る。模型の自己整合性の確認であり、現地精度ではない。
2. **原典に対する位置のずれ（sourceDeviation）**。模型と、抽出した PLATEAU の床との距離。実在する床（東京駅・大手町の改札外通路 `tokyoOte`）だけで評価する。他施設には対応する実測床がないので算出しない。

## フレーム登録（推定と実測の区別）

| evidence | 意味 | 例 | status |
|---|---|---|---|
| `surveyed` | 地上グリッド基準（建物輪郭・道路面） | `street` | reference |
| `surveyed-fit` | 相似変換＋保留点検査（[floorFrame](../../client/sim/registration.js)） | 丸ビル5階 | floorの validation（unverified/review/checked）。原点高は推定 |
| `plateau-floor` | 原典の地下床を切り出し水平合わせ | `tokyoOte` | review（高さ未校正） |
| `atlas-interp` | 手調整の区分線形（区間長は実測でない） | `niju1/niju3`, `keiyoB3/B4`, `yasudaB2`, `tokyoB1`, `kitteB1`, `shinmaruB1`, `stationNorthB1` ほか | **estimated** |

現状20フレーム。実測系7、推定系13。`atlas-interp` は [undergroundAtlas.js](../../client/sim/undergroundAtlas.js) の `grid()`、丸ビルは [maruFrame.js](../../client/sim/maruFrame.js)。

## 接続誤差（棚卸し結果）

場面をまたぐ継ぎ目27件を列挙した。閾値 `maxIndependentSeamM ≤ 5 m` を [tests/coordinates.mjs](../../tests/coordinates.mjs) で監視する。

- **独立シーム（両側が別々の点で、なお一致すべき継ぎ目）**
  - `tokyoB1`（京葉線連絡） **3.98 m**
  - `shinmaruB1`（新丸ビルB1） **1.54 m**
  - `rail/stationNorth`（stationNorthB1↔原典床 tokyoOte） **0.40 m**（README §3 記載値）
  - `metro/niju1`・`metro/niju3` 0 m（出口あずまやを地上グリッドに直接配置。地下側との独立検証点なし）
- **共有座標のタイ（片方の点をもう片方が共有。構造上0 m で、計測上の一致ではない）**：`b5`、`passage/brickWay`、`passage/yasudaB2`。一覧では `independent:false` として明示する。
- **丸ビル内部**：境界中心の閉合は約0 m、到着インセット最大0.11 m（[landing-report](landing-report.mjs) の厳密値を要約として引用）。
- **地上入口のインセット（class `inset`）**：歩行時に少し内側へ立つための量（最大3.77 m=KITTE）。接続誤差ではないので誤差予算から除外し、別に表示する。

## 原典に対する位置のずれ（tokyoOte のみ）

[register_rail](../../scripts/plateau/register_rail.md) の一回限りの剛体位置合わせから引用。

- 八重洲側の共通床縁の最近点距離：p10/p30/p40/p50 = 0.12 / 0.27 / 0.56 / **2.4951 m**
- 位置合わせに使わなかった M12 候補と第37版開口の差：**4.411 m**（独立検証点）
- 高さ：**未検証**。相対高と原典高の基準が未照合のため。`heightM:null` を維持する。

いずれも現地の絶対精度ではない。年度間で整備範囲・形状に差がある。

## 推定で補った通路・改札

- 改札10か所（[gates.json](../../scripts/plateau/gates.json)）はすべて推定。PLATEAU に改札属性はない。一覧では全件 `class:estimated`。案内図の凡例で推定と明示する。
- `atlas-interp` の通路は区間長が実測でない（README §3 "spans are NOT measured"）。大手町タワー通路など原典で連続しない部分の接続は図上の破線。

## 次への申し送り

- 本監査は水平のみ。鉛直の継ぎ目（相対高 vs 原典高）は tokyoOte で未検証。基準面を一つ決めるまで誤差予算を設けない。
- `tokyoB1` の 3.98 m が最大の独立シーム。京葉線連絡通路の目的側シーム点（現状は links.js の arrive）を実測床側の点に寄せられるか、B の移行で再評価する。
- B の移行計画は [coordinates-migration.md](coordinates-migration.md)。
