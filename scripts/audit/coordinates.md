# 座標系の棚卸しと接続誤差の監査（A）

地上・地下・建物内部の座標を PLATEAU の街区グリッド（[survey.js](../../client/sim/survey.js) の14°回転、x東・z南、平面直角座標系IX / EPSG:6677）に統一した状態を点検する。描画・歩行判定・現在地・案内図は同じグリッドを参照する。本監査は読み取り専用で、座標を編集しない。レンダラも起動しない。比較に使う座標はすべてモデル定義（各 scene の `links`、`passageLinks`、`streetLinks`、`metroExits`、`maruFrame`）から取得する。

```sh
node scripts/audit/coordinate-inventory.mjs   # 一覧をJSONで出力
node tests/coordinates.mjs                     # 3種の誤差・接続台帳・分類を検査（npm test に含む）
```

## 接続誤差の測り方（重要な修正）

旧版は到着位置 `arrive` を目的側として使っていた。`arrive` は移動後に内側へ立たせるインセットで、接続判定の中心ではない。本版は [tests/underground.mjs](../../tests/underground.mjs) 52〜75行目と同じく、**逆方向リンクの接続中心**どうしを各自の座標系で写して比較する。例：

- 丸ビルB1 ↔ 東京駅地下中央口（`niju3↔tokyoB1`）= **0 m**
- 行幸地下通路 ↔ 新丸ビルB1（`niju3↔shinmaruB1`）= **0.00017 m**
- 新丸ビルB1 ↔ 東京駅地下北側（`shinmaruB1↔stationNorthB1`）= **0.60 m**

接続位置を故意に10 m動かすと該当境界の閉合が約10 m変化し、`tests/coordinates.mjs` が失敗する（検知を回帰で担保）。

## 3種類の誤差を分離する

混同しない。性質も基準も異なる。

1. **PLATEAU年度間の位置合わせ誤差（yearRegistrationM）**。2023年度床→2025年度床の剛体位置合わせ残差。八重洲側の共通床縁の最近点距離 p10/p30/p40/p50 = 0.12 / 0.27 / 0.56 / **2.4951 m**。[register_rail](../../scripts/plateau/register_rail.md) の一回限りの計算。同一資料内の再現性で、現地精度ではない。
2. **現在の模型と原典の誤差（sourceDeviationM）**。実在床のある `tokyoOte` のみ。位置合わせに使わなかった M12 候補と第37版開口の差 = **4.411 m**（独立検証点）。高さは**未検証**（`heightM:null`。相対高と原典高の基準が未照合）。
3. **模型内部の接続誤差（modelClosureM）**。一つの境界を両側が各自の座標系と逆方向接続中心で登録した距離。最大の場面間シームは `shinmaruB1↔stationNorthB1` の **0.60 m**。丸ビル内部19継ぎ目は [landing-report](landing-report.mjs) が別に厳密評価（境界中心の閉合ほぼ0、到着インセット最大0.11 m）。

## フレーム登録（推定・実測の基準）

独立性や分類は**座標の一致では判定しない**。フレームの evidence（位置付けの根拠）で判定する。

| evidence | 意味 | status | 高さ |
|---|---|---|---|
| `plateau-ground` | 地上グリッド（建物輪郭・道路面） | reference | ground-datum |
| `plateau-floor` | 原典の地下床を抽出し水平合わせ（`tokyoOte`） | review | unverified |
| `control-fit` | 相似変換＋保留点検査（丸ビル各階） | floor の validation | estimated |
| `atlas-interp` | 手調整の区分線形（区間長は実測でない） | **estimated** | estimated |

現状20フレーム。実測由来（ground/floor/fit）7、推定（atlas）13。シームの surveyed/estimated/mixed も両側の evidence から決める（片側でも atlas なら estimated、原典床×atlas は mixed）。

## 接続の台帳（全数・監査済み・未検証）

モデル定義から全リンクを列挙し、逆方向で対にする。

| 区分 | 数 |
|---|---|
| 宣言されたリンク総数 | 143 |
| 物理境界（重複排除後） | 90 |
| 監査済み | 80 |
| ├ 場面間シーム | 65 |
| ├ 地上扉（地上入口と地下扉の距離） | 15 |
| └ 丸ビル内部（landing-report が担当） | 19 |
| 未検証 | 10 |

地上扉と地下扉の距離は全件掲載し、大小で分類しない（最大 `stationNorthB1→stationM9` 66.98 m、最小 `maruB1→maruDown` 0.04 m）。大きい値は地上出口と地下扉の登録差であり、インセットではない。

### 未検証10件（監査対象から漏れていた接続を含む）

| 境界 | 理由 |
|---|---|
| tokyoMetro↔tokyoB1（2方向） | ホームが水平投影を持たない場面 |
| tokyoB1→niju7 / →maruB1 | 逆方向接続中心が未登録（maruB1 側は landing-report） |
| stationConcourse→jrSouth | 逆方向接続中心が未登録 |
| stationNorthB1→oazoB1 / →tokyoOte | 逆方向接続中心が未登録 |
| tokyoSouth→southDome | 逆方向接続中心が未登録 |

## 推定で補った通路・改札

改札10か所（[gates.json](../../scripts/plateau/gates.json)）はすべて推定。PLATEAU に改札属性はない。`atlas-interp` の通路は区間長が実測でない（README §3 "spans are NOT measured"）。

## 次への申し送り

- 本監査は水平のみ。鉛直の継ぎ目は `tokyoOte` で未検証。基準面を決めるまで誤差予算を設けない。
- 未検証10件のうち、ホーム（tokyoMetro）以外は逆方向接続中心を宣言すれば監査対象に入る。
- B の移行計画は [coordinates-migration.md](coordinates-migration.md)。再集計値を反映済み。
