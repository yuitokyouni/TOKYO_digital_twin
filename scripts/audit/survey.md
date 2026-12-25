# 別の建物を街区に合わせる手順

共通処理は `client/sim/survey.js` にある。新しい建物では基準点、階ごとの床形状、昇降設備の接続先を用意する。計算式を建物ごとに複製しない。

## 1. 資料と座標の向きを記録する

施設・階・地点の識別子、資料名・版と図中の位置、元の座標と単位、標高の基準、測定か推定か、対応先の識別子を記録する。左右が判別できる建物の角や柱、複数の階に共通するエレベーターの中心、出入口の敷居を優先する。店名は変更されるので補助情報とする。点を合わせる前に、扉の敷居と歩行者が現れる位置を区別する。

| 入力 | 変換 | 出力 |
|---|---|---|
| JGD2011の緯度・経度（度） | `toPlane(lat,lon)` | 第IX系の `{east,north}`（m） |
| 第IX系の東・北（m） | `fromPlane(east,north)` | `{lat,lon}` |
| 第IX系の東・北（m） | `planeToGrid(east,north)` | 街区の `{x,z}` |
| 街区の位置（m） | `gridToPlane(x,z)` | 第IX系の `{east,north}` |
| 元の屋外地図と同じ変換 | `gridToGeo(x,z)` と `geoToGrid(lat,lon)` | 緯度・経度と街区位置を相互変換 |

- EPSG:6677 の国内表記では X が北、Y が東。API には東を先に渡す。EPSG:6697 の CityGML が緯度・経度・標高の順なら、先頭2値を `toPlane` に渡し、標高は別に保存する。測地系や高さの基準が異なる資料は先にそろえる。関数は測地系や標高を変換しない。
- 既存の街区は北緯35.68145°、東経139.76450°が原点。`scripts/plateau/geo.py` と同じ縮尺近似と14°の回転を1回だけ適用する。旧位置を復元するため、第IX系の東・北から直接14°回す近似を挟まない。
- 建物内は右・下が正の図面座標 `(u,v)` にそろえる。街区の正方向は東寄り・南寄り。図面の上方向が北とは限らない。第IX系の点を直接フィットする場合も、東・南のように向きをそろえてから入力する。

## 2. 各階を合わせ、使っていない点で評価する

建物の片側に偏らない3点以上を選び、別の1点以上を検証用に取っておく。平行移動・回転・一様な縮尺を最小二乗で求める。例は単体テスト用の架空の点で、現地の数値ではない。

```js
import {fitSimilarity,gridToPlane,projectYaw} from './client/sim/survey.js';

const fit=fitSimilarity([
 {u:0, v:0, x:-80,z:100},
 {u:30,v:0, x:-80,z:40},
 {u:0, v:35,x:-10,z:100}
]);
const probe=fit.check({u:30,v:35,x:-10,z:40});
const p=fit.forward(7,16);
const q=fit.inverse(p.x,p.z);
const world=gridToPlane(p.x,p.z);
const yaw=projectYaw(fit.forward,7,16,0);
console.log(fit.scale,fit.rotation,fit.rms,fit.maxError,probe,p,q,world,yaw);
```

`rotation` と視線はラジアン。視線は図の上向きが0、右回りが正。`projectYaw` は位置の前後を同じ写像で変換する。区間ごとに向きが変わる場合にも使える。地上地図の描画側で北を上にする回転を加えるので、事前に二重に足さない。

`residuals` は入力順の残差で、`dx,dz` は予測値から基準値を引いた値、`error` はその距離。出力先が街区なら単位はm。`rms,maxError` は調整に使った点だけの集計。独立点での `check` 結果を分けて記録し、検証点がない場合は未検証と明記する。

配点が一直線、左右反転、点の取り違えは資料に戻って確認する。部分的に距離が圧縮された案内図は、全体を無理に変形させず、ずれの残る通路を敷居・曲がり角・踊り場ごとに測り直す。補間区間は推定として記録する。

## 3. つないで検査する

1. 同じ扉を共有する2場面では、敷居の両端を同じ向きにそろえて位置を比較する。階段やエスカレーターは上下端を別々に登録して勾配を確かめる。B1などの階名から床標高を決めない。
2. 進入方向と逆方向の双方で、床の高さ、視線、地図の現在地、壁への衝突、別の扉への誤移動を調べる。乗り継ぎで意図した旋回と、自動切替による視線のずれを分ける。従来の保存位置と共有URLからの復帰も検査する。
3. プロジェクト直下で `node tests/survey.mjs` を実行。座標計算と基準点検査の共通試験に加え、建物固有の入口・階段の対応と実際の往復をテストする。変換式の数値誤差と、現地に対する建物位置の誤差は別に報告する。

## 入力ひな形から階ごとの変換を検査する

[registration.example.json](registration.example.json) は架空の2階層を扱う入力例。施設の実測結果には使わない。プロジェクト直下で次を実行する。

```sh
node scripts/audit/register.mjs scripts/audit/registration.example.json
node tests/register.mjs
```

別の施設を登録する場合はひな形をコピーし、施設の情報と点をすべて差し替える。ファイル名を最後の引数に指定する。標準入力から読む場合はファイル名の代わりに `-` を使う。出力はJSONで、地図や公開データを直接書き換えることはない。

| 入力箇所 | フィールドと意味 |
|---|---|
| 施設 | `building` は施設ID、`heightDatum` は相対高0 mの基準面、`floors` は階の配列 |
| 資料 | `source` は資料・版、`year` は年を数値で指定し、不明なら `null`。`verification` は調査状態（例 `estimated`）。施設に設定し、階・地点で異なる値を上書きできる |
| 階 | `id` と `relativeHeightM`（基準面から上が正、下が負、不明なら `null`）。高さの確認状況が平面位置と異なる場合は `heightVerification` も指定 |
| 地点 | `controls` に調整用の点、`holdouts` に独立した検証用の点を並べる。各点で `id,u,v` と、`x,z`、`east,north`、`lat,lon` のいずれか1組を指定。図面座標、街区座標、IDの重複は階ごとに検査する |

出力の `transform` は図面原点を街区に移した位置 `origin`、一様な倍率 `scale`、回転角 `rotationRad` を含む。図面点を原点中心に回転し、倍率を掛けてから `origin` を足す。`controls` と `holdouts` には入力値、参照先の街区・平面直角座標、残差 `dxM,dzM,errorM` が入る。検証点は変換の計算には使わない。`controlRmsM` と `controlMaxM` は調整点のみ、`holdoutMaxM` は検証点のみの集計。

| 終了コード | 判定 |
|---|---|
| 0 | 全階で独立点があり、全点の平面残差が1 m以内（`pass`） |
| 2 | 1 mを超える点がある場合は `review`、独立点がない場合は `unverified`。両方に該当する場合は `review` を優先し、各階の `flags` に全理由を残す |
| 1 | 入力の不備。標準エラーに `invalid` と原因をJSONで出力する |

この判定は入力点の水平位置の整合性に限る。資料の独立性・鮮度、実測精度、階高、出入口のつながりは別に検証する。施設間で高さを照合する場合は両方の相対高の基準面を同じ標高系に合わせる。

### 歩行モデルに受け渡す

登録用のJSONから `floorFrame` 用の定義を組み立てられる。例はプロジェクト直下で Node.js の ES モジュールとして実行する。施設固有の地上基準面の標高を必ず確認し、例の 3 m を流用しない。

```js
import {readFileSync} from 'node:fs';
import {registerBuilding,frameSpec} from './scripts/audit/register.mjs';
import {floorFrame} from './client/sim/registration.js';

const data=JSON.parse(readFileSync('scripts/audit/registration.example.json','utf8'));
const report=registerBuilding(data);
const spec=frameSpec(report,3);
const building=floorFrame(spec);
console.log(building.position('B1',70,90,0,0));
```

`frameSpec` は各階の床をローカル高さ0 mで作る前提で、階の相対高を `origin` に設定する。階をまたいで同じ高さ軸を使うモデルでは、その軸の高さ0 mが基準面から何mに当たるかを `spec.levels[階ID].origin` に指定する。例のB1は相対高−4.2 m、基準面の標高が3 mなので床の標高は−1.2 mとなる。ブラウザーでは生成した定義と `floorFrame` を使い、Node.js の検査コマンドは読み込まない。

## 数値検算

第IX系の原点は北緯36°・東経139°50′。GRS80、中央子午線の縮尺係数0.9999で、[PROJの横メルカトル図法](https://proj.org/en/stable/operations/projections/tmerc.html) に基づく。テストの比較値は `pyproj.Transformer.from_crs(6668,6677,always_xy=True).transform(lon,lat)` で算出。組み込みの基準値を使うため、通常の試験やブラウザーにPythonは不要。

## 丸ビルでの適用と再検査

現地精度と歩行中の連続性を２つの検査に分けた。見取り図の寸法をそのまま次の施設に移さない。

```sh
node scripts/audit/maru-plans.mjs
node scripts/audit/landing-report.mjs > /tmp/maru-landings.json
node tests/landings.mjs
node scripts/audit/render.mjs --routes --out /tmp/registration-street maruNear maruWest maruSouth
node --expose-gc scripts/audit/walk.mjs /tmp/registration-street/blocks.json
node scripts/audit/levels.mjs /tmp/registration-levels maru maruF2 maru3 maruB2
node scripts/audit/interiors.mjs /tmp/registration-halls
```

### 図と外周

PLATEAU千代田区2025年度版の丸の内ビルディング（bldg_a98349a1-56c0-4ec4-b22c-abe49301bd04）と提供された1F・2F図を比較した。案内図の作成年は不明。上が仲通り、右が行幸通り、下が東京駅側。3隅で相似変換を推定し、残り1隅と階をまたぐ設備は変換に使わない。階によって外形が変わり、看板・記号の中心と設備中心も異なる。4隅の測量対応は未確認。[施設の各階案内](https://www.marunouchi.com/building/marubiru/floorguide/) で改訂と階別配置を再確認する。

| 比較 | 図からの推定差 | 扱い |
|---|---:|---|
| 1F・2Fの4隅目と外周 | 2.38 m・8.65 m | 外周の切欠きと方位を再確認 |
| 1Fと2Fの奥側エスカレーター記号 | 0.80 m | 位置関係の参考 |
| 1Fと2Fの中央EV記号 | 1.02 m | 店内の昇降設備や別のEVと区別 |
| 1Fの東京駅側開口と旧モデルのガラス扉 | 22.40 m | 同一の玄関か未確認。開口を自動移動しない |
| 同じ方法で仲通り側と2nd側 | 5.77 m・5.87 m | 現地寸法の取得候補 |

この差は現地測量との誤差を示さない。独立した現地の基準点は全階で未取得。3Fは同じ構造の座標を引き継ぎ、B1は地上・館内の受け口、B2は階段室の寸法から推定した。次回は東京駅側の開口の両端、柱の通り、1Fと2Fの同一EVの角、B1階段端の独立資料を優先する。

### 歩行と表示

1. 屋外の基準には既存の入館判定面を使う。建具と旧ブックマークの座標は別に残す。東京駅側は街区座標で建具 (−10.87546, 56)、判定 (−8.72, 56)、旧ブックマーク (−7.2, 56)。[歩道標高の再計算](../plateau/sample_walkway.md) による判定点の2.819471 mを1Fの仮標高にした。旧ブックマークでは2.813421 m、建具直下には該当面がない。各階の差はモデルの3.775 mを仮定し、メートル値と階名を別管理する。
2. 三つの街区側判定点と館内側の判定点を単純な相似変換で合わせた最大残差は1.98 m。丸ビル固有の補正は `client/sim/maruFrame.js` のみ。南の入口、奥の通路、丸チカの階段口と曲がり角を区間ごとに合わせた。3Dの室内は既存のローカル座標で保持し、地上・館内の表示と歩行距離に補正を使う。案内図の見え方と3D内の直線距離は異なりうる。
3. `client/sim/maruLinks.js` で接続を対にする。入口・階段・EVごとに両端の階と方向、開口幅、判定面と出現距離を設定。階段の前後の床と勾配をつなぎ、上り下りの両方で検査する。屋外階段は仲通り側で南、丸の内2nd側で北に下る。地上とB1は上端で同じ高さを持ち、階差は歩行で連続して解消する。両階段の原点、向き、幅、踏面と踊り場を `client/sim/streetWells.js` にまとめ、地面の開口・両場面の形状・歩行高さに共用した。EVは折り返しと階差を場面切替で処理する。マルキューブ側のEVの位置・接続はモデル上の仮定で、図中の中央EVとの一致は確認できていない。
4. `landingReport` に別棟の接続対、標高を返す関数、方向転換と階差を伴う箇所を渡す。丸ビルは19組38方向。各方向は中央から開口両端の手前29 cmまで計21点を検査。連続性の目標は水平0.20 m、意図した階差を差し引いた鉛直0.05 m、折返しを除く方位差3°。手動ボタンは近くから操作できるので、判定面からの歩行と別に扱う。実際の衝突判定、保存再開、URL復元は歩行テストで検査する。
5. 次の建物では共通の `floorFrame`、`connect`、`landingReport` を使用。各図で同じ3点以上と検証用の別点、階高、通行できる側を用意する。建物固有の通路短縮や回転補正を使う場合は、補正前の残差と根拠を残し、別の建物へ流用しない。
