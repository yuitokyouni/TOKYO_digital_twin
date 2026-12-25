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

## B1b　PLATEAU による地下構造の復元（準備）

2023年度 PLATEAU 地下街原典には階段・踊り場・エスカレーターの立体形状が含まれる。現 `data/plateau` は床面のみ抽出のため、設備形状の追加抽出をユーザー側で用意予定。確認対象：

- **Room 143（M11候補）**：4区間の階段、3踊り場、高低差 5.391 m、途中約90°方向転換。現 M11 の 90° 視線変化と対応する可能性。
- **Room 506（M10候補）**：エスカレーター設備と重なる斜面。
- **M9**：原典との対応は未確定。

出口番号との対応は推定として扱う。復元形状が入り次第、階段・踊り場・方位を原典から再構成する。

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
node --expose-gc scripts/audit/continuity.mjs stationM9   # 通常歩行のみの1/60s計測
node scripts/audit/underground-graph.mjs mermaid          # 接続グラフ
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
