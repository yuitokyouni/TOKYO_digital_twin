# 地下連続化（B1）　設計メモ

目標：地上・地下・建物内部を物理的に連続させ、ワープなしで歩けるデジタルツイン。M9 の地下ジオメトリ再構成は**保留**し、まず計測の修正（B1a）、PLATEAU による地下構造復元の準備（B1b）、地下全体のトポロジー・座標統合（B1c）を進める。形状変更・main マージ・公開は保留。

## B1a　計測の修正（実施済み）

`scripts/audit/continuity.mjs` のバグを修正した。

- **撤去**：毎フレーム `portal()` を呼ぶ処理（地上と地下を毎フレーム往復していた）。通常の歩行（W キー相当）のみで計測し、遷移は `walk()` 内の `passDoor` に任せる。
- **明示的な降下・上昇**：各方向を別々に操作し、目的地到達・遷移回数・交差後90フレーム（1.5秒）の前進と再入場の有無を検証する。
- **高さの共通基準**：地下シーンの `footY` はローカル原点0で、街路の鉛直基準と未照合。交差が基準の異なるシーン間をまたぐ場合、高さ差は `heightVerified:false`（未検証）として扱う。

### 再計測値（通常歩行のみ）

| 出口 | 下り位置不連続 | 上り位置不連続 | 視線変化 | 備考 |
|---|---:|---:|---:|---|
| M8 | 4.28 m | 3.71 m | 0° / 0° | |
| M9 | **67.55 m** | **67.02 m** | 0° / 0° | 単一遷移・再入場なし |
| M10 | 43.96 m | 43.42 m | 0° / 0° | |
| M11 | 14.02 m | 13.30 m | 90° / 90° | |
| M12 | 2.22 m | 2.25 m | 0° / **180°** | 上りで視線反転・**再入場あり**（連続例として不採用） |

ユーザー独立計測（M9 下り67.564/上り67.025、M12 下り2.237/上り1.457）と一致。高さ3.795m差は共通基準未照合のため未検証。M12 は完成例ではない。

## 座標の取り違えを訂正

M9 の `(-6.53, -154.63)` は**階段下部から地上シーンへ復帰する位置**であり、地上入口（階段上端）ではない。既存モデルの階段上端は `(-6.53, -163.5)`。両者は 8.87 m 異なる。固定すべきは地上入口の実位置であり、復帰位置ではない。以降この2点を区別する。

## B1b　PLATEAU による地下構造の復元（室143・670・設備4106535から着手）

PR #4 の設備形状（`data/plateau/equipment/`）を取り込んだ。`node scripts/plateau/check-equipment.mjs` 合格。室143（M11候補）の 4106535 階段を原典から読み出した。

### 室143の階段 4106535（下り順）

`node scripts/plateau/equipment-query.mjs 2023 name 4106535` と room 143 より。床の高低差 **5.3914 m**（上端 h=2.6914、下端 h=−2.7000）。踏面は床面で判定し、設備立体の最高点（h=2.8575）を歩行面にしない。

| 部材 | x [m] | z [m] | h [m] |
|---|---|---|---|
| Run 1（下端） | 40.0–43.5 | −150.1–−148.5 | −2.700–−1.988 |
| Landing 1 | 39.9–43.9 | −148.6–−144.4 | −2.154–−1.845 |
| Run 2 | 43.8–46.8 | −148.1–−144.3 | −2.011–−0.420 |
| Landing 2 | 46.8–48.7 | −148.1–−144.3 | −0.586–−0.278 |
| Run 3 | 48.6–52.0 | −148.0–−144.2 | −0.444–1.290 |
| Landing 3 | 51.9–54.4 | −148.0–−144.1 | 1.124–1.433 |
| Run 4（上端） | 54.3–57.4 | −147.9–−144.1 | 1.266–2.857 |

各区間の中点間の水平距離は下り順に **3.28 / 3.60 / 3.30 / 1.17 m**。Run 1–3 は −x 方向、Run 4 は −z 方向に向かう＝**途中で約90°折れる**。現 M11 の視線90°変化（計測 B1a）と整合する可能性が高い。踊り場3か所で折れを歩く動きと切替時のカメラ挙動は別に検査する。**出口番号（M11）は未確定**。

### 室670（室143の下部）

室143の Run 1／閉鎖面 8823248（x=40.0–43.5, z≈−150.09）で室670と境界を共有。室670はエスカレーター **2245085**（`inst_f90ad704…`、3747面）と、北へ z=−186 まで延びる壁群を持つ。階段を降りた先の地下空間（ES を含む）まで原典から追跡できる、というユーザーの発見を確認した。ただし共有境界は隣接候補であり通行可否ではない。

## B1c　2023-pairs.json × 接続グラフの照合（復元可能範囲の特定）

`scripts/audit/underground-reconstruct.mjs` を新設し、原典の室隣接192組（共有閉鎖面358面）を既存の接続グラフと照合した。**共有境界だけで通行可能とは判定しない**（全組 `walkable:null`）。

- **関心領域**：原典グループ「B1F_丸の内線東京駅コンコース（仮）」の124室。うち **45組**がこの領域内の隣接候補で、連結した部分グラフを成す（室143↔670 を含む）。これが原典から復元できる北西地下の範囲。
- **室↔シーン対応**：裏付けのある候補のみ登録。室143・670 → `stationNorthB1`（候補、出口番号未確定）。他の122室は対応未確定（`scenes:[null,null]`）として据え置き。名称だけで改札・駅・出口を付け替えない。
- **M9**：最寄りの階段・踊り場・ES頂点まで **36.17 m**（未割当）。対応設備を特定できるまで保留。B1到着点への座標差から通路を作らない。
- **三田線側（室725）**：原典グループ名「B1F_三田線日比谷駅コンコース（仮）」で、従来の大手町側解釈と食い違う。位置と構内図で再確認するまで名称で付け替えない。

復元の次段：45組の隣接候補と室143の階段形状を固定点（地上入口・PLATEAU床）と制約（接続・分岐順・階・左右）の下で配置する制約付き最適化（B1c 手順4）。原典のない区間のみ推定で補う。

## B1c　地下全体のトポロジーと座標の統合（設計）

M9 専用通路を作る前に、`stationNorthB1` と隣接する新丸ビル・オアゾ・東京駅・大手町方面を一体で扱う。

1. **接続グラフ**（実施済み・可視化）：`scripts/audit/underground-graph.mjs`。ノード＝歩行空間、エッジ＝物理境界。`node scripts/audit/underground-graph.mjs mermaid` で GitHub 上に描画可能な図を出力。全体は `all`。
2. **区別**：PLATEAU由来（plateau-floor）、確認済み地上（plateau-ground）、推定（atlas-interp）をノード色とエッジ種別で区別。現状クラスタ18ノードで PLATEAU由来は tokyoOte のみ、地上グリッドが street、他は推定。
3. **制約保持**：接続関係・分岐順序・階・左右関係を制約として保持する（グラフのエッジ属性に順次付与）。
4. **制約付き最適化**：原典のない区間の通路長・配置・回転を、固定点（地上入口・PLATEAU床）と制約（接続・分岐・階）の下で推定する。
5. **単一座標定義**：描画・衝突判定・歩行・現在地・地図を同一の座標定義から生成する。

**不採用の方針**：シーン境界の瞬間移動を地下深部へ移して残差を数m以内に収める案は採らない（ツギハギが残るため）。シーン分割読み込みは維持してよいが、境界での瞬間移動自体を解消する。

## 接続グラフの要点（現状）

`underground-graph.mjs` の出力より。地上出口（stationNorthB1→street）の位置不連続：

| 出口 | 位置差 | 視線差 |
|---|---:|---:|
| M9 | **66.5 m** | 0° |
| M10 | 42.8 m | 0° |
| M11 | 13.9 m | 90° |
| M8 | 3.1 m | 0° |
| M12 | 0.9 m | 0° |

M9 の 66.5 m が最大。これを PLATEAU 由来の階段形状と固定地上入口の下で、地下側の通路長・配置を作り直して解消するのが最終目標。

## 検査

```sh
node scripts/plateau/check-equipment.mjs                  # 原典の設備形状・室143・共有面の検査
node scripts/plateau/equipment-query.mjs 2023 name 4106535 # M11候補の階段部材
node --expose-gc scripts/audit/continuity.mjs stationM9   # 通常歩行のみの1/60s計測
node scripts/audit/underground-graph.mjs mermaid          # モデルの接続グラフ
node scripts/audit/underground-reconstruct.mjs            # 原典室隣接×接続グラフ（復元可能範囲）
npm test && npm run build && npm run validate
```

## 接続グラフ（北西クラスタ・自動生成）

```mermaid
graph LR
  brickWay["brickWay<br/>atlas-interp"]:::estimated
  niju3["niju3<br/>atlas-interp"]:::estimated
  tokyoB1["tokyoB1<br/>atlas-interp"]:::estimated
  southDome["southDome<br/>atlas-interp"]:::estimated
  street["street<br/>plateau-ground"]:::ground
  oazoB1["oazoB1<br/>atlas-interp"]:::estimated
  stationNorthB1["stationNorthB1<br/>atlas-interp"]:::estimated
  oazo1["oazo1<br/>atlas-interp"]:::estimated
  oazo2["oazo2<br/>atlas-interp"]:::estimated
  oazo3["oazo3<br/>atlas-interp"]:::estimated
  oazo4["oazo4<br/>atlas-interp"]:::estimated
  jrSouth["jrSouth<br/>atlas-interp"]:::estimated
  stationConcourse["stationConcourse<br/>atlas-interp"]:::estimated
  shinmaru["shinmaru<br/>estimated"]:::estimated
  shinmaruB1["shinmaruB1<br/>atlas-interp"]:::estimated
  stationNorth["stationNorth<br/>atlas-interp"]:::estimated
  stationCentral["stationCentral<br/>atlas-interp"]:::estimated
  tokyoOte["tokyoOte<br/>plateau-floor"]:::plateau
  brickWay -->|"0.0m"| niju3
  brickWay -->|"0.0m"| tokyoB1
  brickWay -->|"2.7m"| southDome
  brickWay ==>|"扉1 0.0m 180°"| street
  oazoB1 -->|"0.0m 7.016°"| stationNorthB1
  oazoB1 -->|"0.0m"| oazo1
  oazo1 ==>|"扉1 0.5m"| street
  oazo1 -->|"0.0m"| oazo2
  oazo2 -->|"0.0m"| oazo3
  oazo3 -->|"0.0m"| oazo4
  tokyoB1 -->|"0.0m"| stationNorthB1
  tokyoB1 -->|"0.0m"| niju3
  tokyoB1 -->|"0.0m 90.089°"| niju3
  southDome -->|"1.6m"| jrSouth
  southDome ==>|"扉1 3.2m 90°"| street
  southDome ==>|"扉2 3.2m 90°"| street
  jrSouth -->|"0.0m"| stationConcourse
  shinmaru ==>|"扉1 0.3m"| street
  shinmaru ==>|"扉1 0.4m"| street
  shinmaru -->|"0.0m"| shinmaruB1
  shinmaruB1 -->|"0.6m"| stationNorthB1
  shinmaruB1 -->|"0.0m"| niju3
  stationNorth -->|"0.0m"| stationConcourse
  stationNorth ==>|"扉1 0.0m"| street
  stationCentral ==>|"扉1 0.0m"| street
  stationCentral -->|"0.0m"| stationConcourse
  stationNorthB1 ==>|"M8 3.1m"| street
  stationNorthB1 ==>|"M9 66.5m"| street
  stationNorthB1 ==>|"M10 42.8m"| street
  stationNorthB1 ==>|"M11 13.9m 90°"| street
  stationNorthB1 -->|"0.4m"| tokyoOte
  stationNorthB1 ==>|"M12 0.9m"| street
  tokyoOte -->|"0.0m 2.337°"| niju3
  brickWay -. ?.->|"未検証"| niju3
  classDef plateau fill:#bfe3c0,stroke:#2d7d33;
  classDef ground fill:#cfe0ff,stroke:#2d5ba6;
  classDef fit fill:#fff2c0,stroke:#b58b00;
  classDef estimated fill:#eee,stroke:#999,stroke-dasharray:3 3;
```
