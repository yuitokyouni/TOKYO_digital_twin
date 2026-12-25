# 東京駅・大手町周辺の地下設備と室境界

[B1b の平面比較](north.svg)と[B1c で参照する室の組](2023-pairs.json)を、PR #3 の `32c0a11` に対して作成した。GitHub から取得したこのブランチだけで検査できる。ゲームの地形・衝突・転送先・案内図には反映していない。

![模型の階段上端、切替点、B1到着点を、PLATEAUの地下設備と比較](north.svg)

## 最初に実行する検査

リポジトリ直下で Node.js 24 を使う。外部ライブラリ、API キー、元の ZIP は不要。

```sh
npm run plateau:check
node scripts/plateau/check-equipment.mjs
node scripts/plateau/equipment-query.mjs 2023 room 143
node scripts/plateau/equipment-query.mjs 2023 name 4106535
node scripts/plateau/equipment-query.mjs 2023 name 2245085
node scripts/plateau/equipment-query.mjs 2023 near -6.53 -163.5 12
node scripts/plateau/equipment-query.mjs 2025 kind door
node scripts/plateau/equipment-query.mjs 2023 id inst_76e4d3ee-09d1-4b5f-9f08-0658224d209e --geometry
```

- `check-equipment` は出典の識別子、各ファイルの SHA-256、全頂点・面・穴・重複参照・室の所属、登録後の座標、室143の下り方向と高低差、共有面の再現を検査する。現地の歩行を保証する検査とは分けている。
- `room` は XML の親室が一致するか、設備と床の三次元の外接箱が重なるものを返す。別室の壁を拾う場合や、手すりのように床より上にある部材を取りこぼす場合がある。設備名が分かったら `name` で全件を取得する。
- `near X Z R` は高さを問わず水平半径 R m に**頂点**がある設備を探す。面との最短距離は計算しない。全検索で `--geometry` を末尾に付けると頂点・面を含む JSON になる。室と設備の対応、出口番号の割り当ては自動確定しない。
- [比較図の再生成](../../../scripts/plateau/equipment-plan.mjs) は現時点の模型定義から階段上端・下りの切替点・B1到着点を取得する。破線は座標差を表す。地上への復帰点、実際の歩行距離、欠けた通路の長さとは区別する。

## 再構成の前に見る箇所

| 模型の対象 | 2023年度の原典で確認できること | 残る判断 |
|---|---|---|
| M11候補 | 室143の床は上端 h=2.6914 m、下端 h=−2.7000 m。設備名に 4106535 を含む14件は7形状。下りは Run 4 → 3 → 2 → 1、途中に踊り場3か所 | 90度の折れを踊り場で歩く動きと、切替時のカメラ反転は別に検査する。出口番号は未確定 |
| M10候補 | 室506の名称は Stairs 9。エスカレーター 2245085 の4部材が一部に重なる | 室全体の用途・乗降方向・地上との接続は未確定。名称の9はM9を示さない |
| M9 | 模型の階段上端 (−6.53, −163.50) から最寄りの階段・踊り場・ES頂点まで水平36.17 m | 対応設備を特定できていない。B1到着点への座標差から通路を作らない |
| M12候補 | 室503と363で2面が一致。原典の所属名は両方とも Temp | 既存の上り再入場が解消済みとは扱わない |
| 三田線側 | 室725の原典グループ名は「B1F_三田線日比谷駅コンコース（仮）」で、従来の大手町側という解釈と食い違う | 名称だけで改札・駅を付け替えず、位置と構内図で再確認する |

室143は床の水平な踊り場の高さで斜面を区切った。両端の辺の中点間の水平距離は下り順に約3.28、3.60、3.30、1.17 m。最初の3区間は街区座標の −x、最後は −z に向かう。これに踊り場の長さは含まれない。設備上端 h=2.8575 m と床上端は異なる。歩行面の基準を設備全体の最高点に置かない。

## 接続グラフに渡す情報

[2023-pairs.json](2023-pairs.json) には、異なる2室の `ClosureSurface` で外環と穴の三次元座標が同じ面を358組、室の組で192組収録した。座標は丸めずに原典で比較し、環の開始位置・向きと穴の列挙順だけを無視した。各要素は2つの室番号、面ごとの原典IDと0始まりの面番号を持つ。室143と670が共有する仮想境界は x=39.99〜43.49、z=−150.09〜−150.00 m 付近にある。

これは隣接候補であり、全件 `walkable: null`。閉鎖面が一致しても有効な開口幅、段差、改札内外、通行可否や方向は分からない。面の分割や座標が異なると一致しない。2025年度でこの条件に合う組は0件。経路の欠落とは判定できない。[Kiroの接続グラフ](../../../scripts/audit/underground-graph.mjs) のシーンIDとは階層が異なるので、対応を裏付けた室だけを関連付ける。

```sh
node scripts/plateau/equipment-query.mjs 2023 pairs > /tmp/plateau-room-pairs.json
node scripts/plateau/equipment-plan.mjs > /tmp/plateau-north.svg
```

## データの構造

[マニフェスト](manifest.json) の年度ごとに、設備は独立した gzip 圧縮 JSON 配列、室は [2023年度](2023-rooms.json) と [2025年度](2025-rooms.json) の索引に保存した。座標は原典 EPSG:6697 の緯度、経度、h。室番号は各年度の [床の抽出順](../README.md) で0から始まる。年度と GML ID を一緒に使う。

| 年度 | 収録範囲 | レコード数 | 面数 |
|---|---|---:|---:|
| 2023 | BuildingInstallation 6,393、IntBuildingInstallation 4,616、階段の Landing 名を持つ外床・外天井・壁面 1,240、ClosureSurface 764 | 13,013 | 713,804 |
| 2025 | IntBuildingInstallation 26、Door 26、Window 2、ClosureSurface 26 | 80 | 10,509 |

- 件数は原典の部材や面のレコード数。2023年のこのファイルには Door 要素がない。2025年の `EF_35` 22件は階段・傾斜路の分類、`EF_80` 1件は輸送機能の分類を保持した。EVの有無や台数は推定していない。
- `owner` は XML 内で包含する Room の ID。建物直下の設備は null。原典のグループと階の表記は「仮」なども保持した。全761室に索引があり、2023年の室207・291には既存の抽出で床環がない。
- `vertices` は部材内で共有する頂点表、`faces` は面ごとに外環、続いて穴を格納する。各環は頂点表の0始まりの添字。末尾の閉点は省略してある。面の識別には年度・要素ID・面番号を使う。53面で環に異なる頂点が3つ未満のため、`degenerateFaces` に面番号を記録した。描画・経路推定からは除外する。
- `duplicateOf` は同一年・同じ要素型で、面の列挙順だけを無視すると全環の座標列が一致するレコードの参照先。292件に付与した。階段は Run / Landing 名がある方を優先した。重複を描画する必要はないが、共有境界の照合では元の両室を維持する。
- [読込モジュール](../../../scripts/plateau/equipment.mjs) の `equipment(year)` と `rooms(year)` は街区座標 `[x,z,sourceH]` を返す。`equipment(year,{raw:true})` は原典の座標を返す。2023年だけ [登録値](../registration.json) で水平回転・移動を適用した。八重洲の年度間の床縁距離中央値2.4951 mは、各出口の絶対精度を示さない。h は原典のままで、ゲーム内の高さ基準との照合は未完了。

## 元のCityGMLから再生成する場合のみ

国土交通省 [Project PLATEAU](https://www.mlit.go.jp/plateau/) の[2023年度地下街モデルと千代田区2025年度版](../../../scripts/plateau/register_rail.md)を [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja) に基づき抽出・索引化・圧縮し、比較図と照合結果を作成した。[配布ZIPと原典SHA-256](../manifest.json) で版を固定。対象のメンバーは両年とも `udx/ubld/53394611_ubld_6697_op.gml`。他のメッシュ、周辺ビルの全館設備や全駅を網羅する資料ではない。

Python 3.10 以降の標準ライブラリで実行する。入力は ZIP またはその年度の展開済み GML。出力にはまだ存在しないディレクトリを指定する。gzip の実装差を避けるため照合する SHA-256 は展開後の JSON が対象。

```sh
python3 scripts/plateau/extract_equipment.py 2023.zip 2025.zip /tmp/plateau-equipment-rebuilt
diff -u data/plateau/equipment/manifest.json /tmp/plateau-equipment-rebuilt/manifest.json
```

## 東京駅B1の内壁と床の穴

[東京駅北側の実測データと模型の比較](../../../scripts/audit/m9-continuity.md)に使う `2023-b1-shell.json.gz` は、国土交通省 Project PLATEAU 2023年度の[地下街モデル](../manifest.json)を加工したもの（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）。原典メンバー・座標系・高さ・室の順序は上記と共通。グループ `grp_c9a88138-20bf-4f12-af26-9b588bc38bcc` の123室を対象とする。設備の壁・柱と、室の境界を表す内壁は異なる原典要素で、どちらも通行可否を単独では示さない。

`rooms[].holes` は各室の床リングのうち内環に当たる0始まりの番号を格納する。室174で17環、246と608で各1環。`walls` は原典の InteriorWallSurface のID、頂点と面を保持する。123内壁、2,280面、4,058頂点。各面の最初の環が外環。生座標から登録済みの街路グリッドへの変換は `b1Shell()` で一度だけ行う。

通常はNode.jsだけで検査できる。原典から再抽出するときはPython 3.10以降で下記を実行する。入力は指定の2023年度のZIPまたは展開したGMLで、メンバーのSHA-256が違えば停止する。照合するのは展開後のJSONのSHA-256。

```sh
python3 scripts/plateau/extract-b1-shell.py "$GML_2023" /tmp/2023-b1-shell.json.gz
node scripts/plateau/check-equipment.mjs
node scripts/audit/underground-reconstruct.mjs > /tmp/b1-report.json
node tests/underground-reconstruct.mjs
```

`closureGraph` は共有面だけ、`candidateGraph` は床・高さ・壁・柱を検査した結果だけを集計する。`extraFloorPairs` に共有面が一致しない室の組と区間番号、`contacts` に各端の位置と高さ、障害物、幅、判定を収録する。区間番号は同じ出力内で参照する。`additionalPairs` は既存の組に含まれず判定を通ったもの。模型のM8〜M12への対応仮説は `exits` から確認できる。いずれも経路探索やゲームへの自動追加には使用しない。
