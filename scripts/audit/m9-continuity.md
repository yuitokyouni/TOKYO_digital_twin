# 東京駅北側の連続歩行

**現行の実装と検査は [北側の接続図・歩行試験・全体調整](north-network.md) を参照。** M8〜M12 の地上位置を固定し、北側の地下形状を変更した。以下は変更前の設計メモと計測記録。旧数値と図は比較のため残す。

## 地下連続化（B1）　旧設計メモ

目標：地上・地下・建物内部を物理的に連続させ、ワープなしで歩けるデジタルツイン。M9 の地下ジオメトリ再構成は**保留**し、まず計測の修正（B1a）、PLATEAU による地下構造復元の準備（B1b）、地下全体のトポロジー・座標統合（B1c）を進める。形状変更・main マージ・公開は保留。

## B1a　切替の瞬間と、その後の歩行を分けて測る

[歩行検査](continuity.mjs)は実際のゲームのブックマークから前進し、最初の場面切替の前後1フレームを比較する。下りはそのまま90フレーム（1.5秒）進む。上りは同じ地上位置からもう一度下り、最初のB1到着点で逆リンクの向きに合わせて折り返す。切替後90フレームの間に戻らなければ地上の階段上端まで前進を続ける。接近中の上限は600フレーム。毎フレームの強制転送は使わない。

| 模型の出口 | 下りの水平移動 | 上りの水平移動 | 視線変化 下り／上り | 上りで地上の階段上端に到達 |
|---|---:|---:|---:|---|
| M8 | 4.262 m | 3.709 m | 0°／0° | 到達 |
| M9 | 67.564 m | 67.025 m | 0°／0° | 到達 |
| M10 | 43.983 m | 43.421 m | 0°／0° | 到達 |
| M11 | 14.026 m | 13.297 m | 90°／90° | 到達 |
| M12 | 2.237 m | 1.457 m | 0°／180° | 13フレーム後にB1へ戻る |

M12上りの2.252 mは**再入場時**の水平移動。最初に地上へ出る時点では1.457 m。通常の歩行は1フレーム約0.058 m以内で、5出口すべてに不連続が残る。高さは街路と地下の基準を未照合のため `heightVerified:false`。M9の3.795 mというローカル高さの差を物理的な落差とみなさない。

[往復の回帰テスト](../../tests/continuity.mjs)はこの版の不具合も含めた計測結果を保存する。修正時は前後の軌跡を確認して基準を更新する。描画処理、車両と屋外の静的障害物は標準テストから外す。別途、静的障害物4,226件を与えた場合も同じ数値を確認した。ゲームの地形と判定は変更していない。

M9の模型上端は (−6.53, −163.50)、下り切替点は (−6.53, −154.06)、地上への復帰位置は (−6.53, −154.63)。復帰位置と上端は8.87 m離れている。

## B1b　室143の下り階段と境界

![東京駅北側の地下の床と模型の階段上端、室境界の高低差](north-contacts.svg)

[階段の集計](stair-profile.mjs)は室143の床を水平な踊り場で区切り、高い辺から低い辺へ進む順で設備4106535の各部材を照合する。方位は模型の −z を0°とする時計回り。踊り場の長さは区間長に含めていない。

| 下り順 | 水平距離 | 方位 | 下り終わりの床の高さ |
|---|---:|---:|---:|
| Run 4 | 3.2825 m | 271.3304° | 1.1325 m |
| Run 3 | 3.6007 m | 271.3338° | −0.5775 m |
| Run 2 | 3.2997 m | 271.3360° | −2.1450 m |
| Run 1 | 1.1685 m | 1.1410° | −2.7000 m |

最初の3区間は −x、最後は −z に進む。最後の踊り場で**右へ89.805°**折れる。原典の床の上端2.6914 mからの落差は5.3914 m。設備の最高点は2.8575 m。室143がM11かは未確定で、踊り場の曲がりはゲームの場面切替時に視線を突然90°変える根拠にならない。

室143と670は幅3.5004 mの仮想境界を共有する。両端で床の平面位置は一致するが、室143の床は −2.700 m、室670の床と閉鎖面下端は −2.430 m。27 cmの差は原典の表現上の差を含む可能性があり、実際の段差として採用しない。室506と670は床の縁が最短8.8383 m離れている。エスカレーター2245085の4部材は全て親室の指定がない。室670への帰属を撤回した。

## B1c　室の隣接と通行可否を分ける

[抽出元と再生成方法](../../data/plateau/equipment/README.md)・[床縁の判定](floor-contacts.mjs)・[照合結果を出力するコード](underground-reconstruct.mjs)。対象は2023年度の「B1F_丸の内線東京駅コンコース（仮）」のグループIDに属する123室に固定した。別階や隣室を名前の部分一致で加えない。対象外でもM12候補の室503は比較用に残す。

1. 全736室の中で、座標が一致する仮想境界（ClosureSurface）は358面、192組。対象内は**45組、2室以上の連結成分12組、孤立67室**。最大の成分は14室。室143の成分は143と670だけ。連結成分には孤立室を含めて出力する。
2. 床の内環19件を復元し、床が両側にあるほぼ平行な辺を抽出する。角度差2°以内、両端の隙間15 cm以内、重なりの許容2 mm、共通区間10 cm以上。区間の1割・中央・9割の位置で両側1 cmの内外を検査する。分割された辺の幅は合算しない。面積0.002 m²以下の環は除く。
3. 設備の壁・柱と、123室の内壁（InteriorWallSurface）2,280面を別々に調べる。辺から両側20 cmに隙間の半分を加えた帯で面を切り、連続して残る最大幅を計る。設備は床の最低値+5 cmから最高値+1.90 m、内壁は各端の高い側の床を基準に同様に検査する。障害物の面の穴は保守的に塞いで扱う。両端で高さの差が5 cm以内、残る幅が90 cm以上なら比較候補とする。各しきい値は調査用で、通行の安全やバリアフリーを保証しない。
4. 158区間のうち、幅不足28、設備による遮り2、内壁面の要確認85、高さの要確認13、比較候補30。複数の問題がある場合はこの順で分類し、個々の高さと壁のIDも残す。仮想境界の45組中、床縁を検出できない4組も報告に残す。
5. 共有面が一致しない組で幅90 cm以上の床縁を検出したのは**47組**。すべて要確認。全条件を満たす30区間は21組に対応し、すべて既存の45組にも含まれる。比較候補だけのグラフは2室以上の成分10組、孤立92室。現段階で追加採用は0組。仮想境界だけのグラフと合算しない。

### 出口ごとの照合

下表の差は、模型のB1到着点から、候補室の最も低い床で検出した境界線分までの水平最短距離。開口が未確認の縁も含む。出口番号は仮説であり、差をそのまま追加する通路長や部屋の移動量に使わない。

| 模型 | 原典の候補 | 到着点と境界の差 | 判断 |
|---|---|---:|---|
| M8 | 117と74 | 7.815 m | 床高は一致するが両側に内壁面 |
| M9 | 未割当 | 算出不可 | 上端から最寄りの階段・踊り場・ES頂点まで水平36.171 m |
| M10 | 506と505 | 34.176 m | 床高は一致するが両側に内壁面 |
| M11 | 143と670 | 17.271 m | 共有面あり、床高差27 cm |
| M12 | 503と363 | 対象外 | 所属は双方ともTemp。上りの再入場を別途解消する必要あり |

室506 → 505 → 174 → 670とたどる仮説では、505と174の境界だけが今回の比較条件を満たす。174と670の境界には内壁面と27 cmの床高差がある。室の内壁面が実際の全面閉鎖を表すかは未確認。通行可否・改札内外・進行方向は全て未判定のままとする。次は駅の構内図と現地の開口を照合し、根拠のある接続だけを配置の制約に使う。室725も原典の「B1F_三田線日比谷駅コンコース（仮）」という名称だけで大手町側から移動しない。

## B1c　地下全体のトポロジーと座標の統合（設計）

M9 専用通路を作る前に、`stationNorthB1` と隣接する新丸ビル・オアゾ・東京駅・大手町方面を一体で扱う。

1. **接続グラフ**（実施済み・可視化）：`scripts/audit/underground-graph.mjs`。ノード＝歩行空間、エッジ＝物理境界。`node scripts/audit/stair-profile.mjs                     # 室143の下り順・踊り場・境界
node scripts/audit/north-contacts.mjs                    # 比較図を再生成
node scripts/audit/underground-graph.mjs mermaid` で GitHub 上に描画可能な図を出力。全体は `all`。
2. **区別**：PLATEAU由来（plateau-floor）、確認済み地上（plateau-ground）、推定（atlas-interp）をノード色とエッジ種別で区別。現状クラスタ18ノードで PLATEAU由来は tokyoOte のみ、地上グリッドが street、他は推定。
3. **制約保持**：接続関係・分岐順序・階・左右関係を制約として保持する（グラフのエッジ属性に順次付与）。
4. **制約付き最適化**：原典のない区間の通路長・配置・回転を、固定点（地上入口・PLATEAU床）と制約（接続・分岐・階）の下で推定する。
5. **単一座標定義**：描画・衝突判定・歩行・現在地・地図を同一の座標定義から生成する。

**不採用の方針**：シーン境界の瞬間移動を地下深部へ移して残差を数m以内に収める案は採らない（ツギハギが残るため）。シーン分割読み込みは維持してよいが、境界での瞬間移動自体を解消する。

## 接続グラフの要点（現状）

`underground-graph.mjs` の出力より。地上出口（stationNorthB1→street）のリンク中心間の水平距離と方位差。上記の実歩行の1フレームの変化や、原典の床縁までの距離とは定義が異なる。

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
node scripts/audit/stair-profile.mjs                     # 室143の下り順・踊り場・境界
node scripts/audit/north-contacts.mjs                    # 比較図を再生成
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
