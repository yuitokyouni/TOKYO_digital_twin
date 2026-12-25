# 第43版の座標を照合する

このブランチには、東京駅・大手町駅の地下床の抽出データと、第43版の描画・歩行判定・現在地・案内図に使うコードを収録した。元の配布ZIPや外部のタイルサーバーなしで検査できる。地上の生成済みデータは既存の `client/data` と共用する。`data/plateau` は開発用で、サイトへの配信対象に含めない。

## まず確認するもの

リポジトリのルートで Node.js 24 を使用する。最初の3コマンドは外部パッケージ不要。

```sh
npm run plateau:check
npm run plateau:check -- 2023 725
node tests/rail.mjs
npm test
npm run build && npm run validate
```

2番目のコマンドは三田線大手町駅側の室について、GML ID と `[[x最小,x最大],[z最小,z最大],[原典h最小,原典h最大]]` を m 単位で表示する。室の範囲は変換後の床を囲む長方形で、歩ける領域や改札の実測位置を示すものではない。

| 用途 | 参照先 | 内容 |
|---|---|---|
| 地上の基準 | [tokyo.js](../../client/data/tokyo.js)・[skylines.js](../../client/data/skylines.js) | 千代田区2025年度の建物輪郭609件、建物ID608件、道路面1,069件、上層部26棟。加工方法は[地上の抽出手順](../../scripts/plateau/README.md)を参照 |
| 地下の原典から抽出した床 | [floors](floors/)・[manifest.json](manifest.json) | 2023年度の地下街736室、2025年度の東京駅B1地下通路25室。八重洲で一部重複。室は年度別に管理 |
| 水平位置合わせ | [変換手順](../../scripts/plateau/register_rail.md)・[計算結果](registration.json) | 2023年度の座標を2025年度の床に合わせて回転・平行移動。高さは変換に使わない |
| 歩ける床・壁・改札 | [rail.py](../../scripts/plateau/rail.py) → [rail.js](../../client/data/rail.js) | 2023年度の19室を参照して切り出し・除外・補間。`railLoops` は通行範囲、`railWalls` は壁、`railVertices` と `railFaces` は描画用。改札11か所（半蔵門線の皇居方面改札を含む）は[gates.json](../../scripts/plateau/gates.json)で別途推定 |
| 歩行・表示 | [判定と床高](../../client/sim/rail.js)・[描画と接続](../../client/world/railHall.js)・[案内図](../../client/ui/railMap.js) | `tokyoOte` の位置は地上グリッドと共通。`railFloor` はJR東京駅B1基準の相対高。改札裏の見える部分には入れない |
| 他施設との接続 | [地上入口](../../client/sim/links.js)・[地下投影](../../client/sim/undergroundAtlas.js)・[丸ビル](../../client/sim/maruFrame.js)・[階ごとの登録](../../client/sim/registration.js) | 各室のローカル座標を共通グリッドへ変換してから比較する。手で調整した区間や階の推定を記録する |

## 原典の区画を探す

`floors/*.json` は原典の `Room` ごとに `FloorSurface` の `posList` を出現順で抽出したもの。各レコードの `index` は年度別の0始まり、`id` は原典の `gml:id`。`rings` 内の各点は **[緯度, 経度, 高さm]**（EPSG:6697）。終点は始点の繰り返し。壁・天井・設備・部屋の属性や面の内外関係は省略している。配列のままGeoJSONの経緯度順で読まない。

| ファイル | 室番号 | 第40版の参照例 |
|---|---|---|
| [2023-000](floors/2023-000.json) | 0–200 | 64、137、154（連絡階段） |
| [2023-001](floors/2023-001.json) | 201–350 | 263（除外）、268、328、336 |
| [2023-002](floors/2023-002.json) | 351–623 | 358、363、369、415（連絡通路）、553、589 |
| [2023-003](floors/2023-003.json) | 624–735 | 636、654、677、682、686、725（三田線側） |
| [2025-000](floors/2025-000.json) | 0–23 | 位置合わせの基準 |
| [2025-001](floors/2025-001.json)・[2025-002](floors/2025-002.json) | 24 | 同じ室の続き。`firstRing` の順に連結 |

同じ室番号を年度間で対応させない。床の用途や改札の向きは[構内図との比較記録](../../scripts/audit/indoor-models.md)を参照。大手町タワー内の接続、店舗の対応付けや入口、改札・階段の細部には推定を含む。駅全体の測量や現地の通行保証には使えない。

## 座標の比較で混同しやすい点

1. [survey.js](../../client/sim/survey.js) の `geoToGrid` は北緯35.68145°、東経139.7645°を原点に14°回転した街区座標を返す。x は東寄り、z は南寄りが正。2023年度の床はここからさらに [register_rail.py](../../scripts/plateau/register_rail.py) の位置合わせを一度だけ適用する。2025年度の床と生成済みの `client/data/rail.js` に同じ補正を重ねない。平面直角座標系IX（EPSG:6677）には `gridToPlane(x,z)` で水平変換する。
2. **資料間のずれ**。八重洲側の床縁の最近点距離の中央値は 2.4951 m。位置合わせに使わなかったM12候補と第37版の開口目安の差は 4.411 m。いずれも現地に対する絶対精度ではない。
3. **模型内のつなぎ目**。`grid(room,x,z)` で両側の接続判定の中心を比較する。`arrive` は移動後に少し内側に立たせるための座標。東京駅側は [stationNorthB1](../../client/world/stationRooms.js) の (104.3, −138.2) と [tokyoOte](../../client/world/railHall.js) の (104.7, −138.2) で 0.40 m。二重橋前側は [niju3](../../client/game.js) の (0, −399.2) が (−209, −122.3) に変換され、`tokyoOte` 側と一致する。推定点を両端で共有すれば距離はゼロにもなる。独立した検証点の有無を別に記録する。
4. **高さと方位**。相対高と原典の高さの基準が一致するまで鉛直差は未検証とする。方位は双方の向きと座標の軸をそろえる。未確認の座標を0や実測扱いにしない。

## 地下の再生成

[抽出・復元](../../scripts/plateau/extract_floors.py) はPython標準ライブラリだけで動く。以下は Python 3.12、NumPy 2.3.5、SciPy 1.17.0、Shapely 2.2.0 で確認。復元するXMLは位置合わせ用の最小構成。元のCityGML全文は復元できない。`rail.py` は実行ディレクトリに書き出すため、別ディレクトリで比較する。

```sh
repo=$(pwd)
work=$(mktemp -d)
mkdir -p "$work/client/data"
python3 scripts/plateau/extract_floors.py restore "$work"
python3 scripts/plateau/register_rail.py "$work/2023.xml" "$work/2025.xml"
(cd "$work" && python3 "$repo/scripts/plateau/rail.py" 2023.xml)
cmp "$work/client/data/rail.js" client/data/rail.js
```

原典から抽出し直す場合は `python3 scripts/plateau/extract_floors.py --data "$work/rebuilt" extract /path/to/2023.zip /path/to/2025.zip` を実行し、`diff -r data/plateau/floors "$work/rebuilt"` で照合する。両年度のファイル末尾は `udx/ubld/53394611_ubld_6697_op.gml`。原典のGMLと加工済みファイルのSHA-256は [manifest.json](manifest.json) にある。

地図と歩行の検査には `@napi-rs/canvas@0.1.100` を使う。[検査環境](../../scripts/audit/README.md)を参照。

```sh
work=$(mktemp -d)
node scripts/audit/rail.mjs "$work/rail"
node scripts/audit/render.mjs --routes --out "$work/nav" club
node --expose-gc scripts/audit/walk.mjs "$work/nav/blocks.json"
```

## 出典と加工

国土交通省 Project PLATEAU「3D都市モデル 東京都中央区・千代田区（2023年度）」地下街モデル（[UC23-05](https://www.mlit.go.jp/plateau/use-case/uc23-05/)、実証事業者 JR東日本コンサルタンツ株式会社、[配布ZIP](https://assets.cms.plateau.reearth.io/assets/f9/3d8356-9c45-4096-96b5-b52b02a166a4/13101_chiyoda-ku_ubld-mlit_2023_citygml_1_op.zip)）および「[3D都市モデル 千代田区（2025年度）](https://www.geospatial.jp/ckan/dataset/plateau-13101-chiyoda-ku-2025)」（[配布ZIP](https://assets.cms.plateau.reearth.io/assets/d1/e11ec4-3ad6-4923-a441-32cbd7455dee/13101_chiyoda-ku_pref_2025_citygml_1_op.zip)）を加工。PLATEAU由来のデータは配布資料にある [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) を選択。抽出・分割、地上の簡略化、年度間の位置合わせ、ゲーム用の通路補間と施設の推定は本プロジェクトによる。配布元による現況の確認や推奨を示すものではない。
