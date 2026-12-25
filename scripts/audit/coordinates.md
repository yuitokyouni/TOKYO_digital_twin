# 座標系の棚卸しと接続誤差の監査（A）

地上・地下・建物内部の座標を PLATEAU の街区グリッド（[survey.js](../../client/sim/survey.js) の14°回転、x東・z南、平面直角座標系IX / EPSG:6677）に統一した状態を点検する。描画・歩行判定・現在地・案内図は同じグリッドを参照する。本監査は読み取り専用で、座標を編集しない。レンダラも起動しない。比較座標はすべてモデル定義から取得する。

```sh
node scripts/audit/coordinate-inventory.mjs   # 一覧をJSONで出力
node tests/coordinates.mjs                     # 完全性・ID対応・誤差・10m検知を検査（npm test に含む）
```

## 場面一覧は共通定義から取得（B0）

場面の集合は [client/sim/scenes.js](../../client/sim/scenes.js) の `levels`（＝game.js が使う定義）と `b1Links` から列挙する。以前の手書き部分集合でオアゾ全5階・southDome・jrSouth・tokyoOte・stationConcourse が漏れていた問題を解消。現在28場面＋地上グリッドを対象。

## 接続のペアは距離に依存しない固有IDで対応

逆方向リンクは「同じ frame ペアで互いの場面を指し、各自の接続中心（`arrive`）が相手の扉に一致する」構造条件で対応付ける。1対1の frame ペアは一意、複数（エスカレーター束）は `arrive` で特定する。座標が大きくずれても対応は保たれ、閉合が増えるだけで未検証へは落ちない。`tests/underground.mjs` 52〜75行と同じ両側接続中心の比較。

10mずらす実験（`tests/coordinates.mjs` で回帰）：
- 東京駅地下北側 ↔ 大手町連絡通路（stationNorthB1↔tokyoB1）→ 最大シーム **10.0 m** に増加、検知成功。
- 丸ビルB1 ↔ 東京駅地下中央口（tokyoB1↔maruB1）→ 最大シーム **19.9 m** に増加、検知成功（以前は未検証へ逃げて合格していた）。

重複と欠落の修正：
- 京葉線関係（keiyo:true）とオアゾ（oazo:true）の別名リンクを二重計上しない。
- オアゾ全5階・southDome・jrSouth・stationConcourse を収録。
- `tokyoSouth` は brickWay フレームの別名として扱い、重複計上しない。

## 接続台帳（全数・監査済み・未検証）

| 区分 | 数 |
|---|---|
| 宣言リンク総数 | 189 |
| 物理境界（重複排除後） | 94 |
| 監査済み | 88 |
| ├ 場面間シーム | 71 |
| ├ 地上出口（地上出口と地下扉の距離） | 17 |
| └ 丸ビル内部（landing-report が担当） | 19 |
| 未検証 | 6 |

### 未検証6件と理由

| 境界 | 理由 |
|---|---|
| tokyoMetro↔tokyoB1（2方向×2） | ホームが水平投影を持たない場面 |
| brickWay→niju3 | 八重洲地下街側の別名境界（相互の逆リンクが別frameペア） |
| brickWay→forumB1 | 片側のみ（forumB1 からの逆リンク未登録） |

## 位置差・方位差のランキング（上位）

地上出口は `streetReturn()` の復帰インセットを除外し、生の歩道座標と比較。M9・M10・M11 は同じ階段断面で位置と方位を比較する。

| 境界 | 位置差 | 方位差 | 種別 |
|---|---:|---:|---|
| stationNorthB1→stationM9 | **66.46 m** | 180° | 地上出口 |
| stationNorthB1→stationM10 | **42.84 m** | 180° | 地上出口 |
| stationNorthB1→stationM11 | **13.86 m** | 90° | 地上出口 |
| southDome→stationDoor（丸の内南口↔JR） | 3.17 m | 90° | 地上出口 |
| stationNorthB1→stationM8 | 3.09 m | 180° | 地上出口 |
| brickWay→southDome | 2.65 m | 0° | 場面間 |
| kitte→kitteEntry | 2.24 m | 180° | 地上出口 |
| southDome→jrSouth | 1.61 m | 0° | 場面間 |
| stationNorthB1→stationM12 | 0.90 m | 180° | 地上出口 |
| shinmaruB1→stationNorthB1 | 0.60 m | 0° | 場面間 |
| stationNorthB1→tokyoOte（大手町連絡通路） | 0.40 m | 0° | 場面間(原典床) |
| stationNorthB1↔oazoB1 | 0 m | — | 場面間 |

**M9〜M11 の数十mが最優先**。地下通路を圧縮したため地上出口と地下扉が大きく離れ、地下から地上へ出た瞬間に現在地が飛ぶ。南口の 3.17 m は改札奥行き・階段長を含む可能性があり個別確認要。

## 3種類の誤差を分離

1. **PLATEAU年度間の位置合わせ誤差**（yearRegistrationM）。2023→2025 床の剛体位置合わせ残差。八重洲 p50 = **2.4951 m**。同一資料内の再現性。
2. **現在の模型と原典の誤差**（sourceDeviationM）。`tokyoOte` のみ。現模型と原典床から再計算する独立検証点は**未実装**（`recomputedM:null`）。高さは**未検証**。
3. **第37版の比較記録**（legacyV37M）。M12候補と第37版開口の差 **4.411 m**。歴史的記録で、2と混同しない。
4. **模型内部の接続誤差**（modelClosureM）。最大の場面間シーム **2.65 m**（brickWay↔southDome）。

## フレーム分類（独立性は座標一致で判定しない）

evidence で判定。`control-fit` でも独立検証点が0件なら **unverified**。丸ビル各階は held-out 検査が0件のため現状 unverified。実測由来（surveyed）は地上グリッドと tokyoOte の2件。

## 推定で補った通路・改札

改札10か所はすべて推定（PLATEAUに改札属性なし）。`atlas-interp` の通路は区間長が実測でない。

## B1以降の移行順（再提出）

[coordinates-migration.md](coordinates-migration.md) 参照。最優先は **M9〜M11 の地上出口と地下扉の約66m不連続**（現在地が飛ぶ問題に直結）。次に未検証6件の解消、鉛直基準の照合。0.60m級のシームは後回し。
