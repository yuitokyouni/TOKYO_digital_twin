# 東京駅・大手町駅の改札外通路　2026年12月24日

## 実装と照合

旧版の無補正の範囲比較は下に保存した。今回は [八重洲側の共通部分による水平位置合わせ](../plateau/register_rail.md) を実行した。2023年度版の地下街736室から対象の床を選択し、2025年度版の東京駅B1通路25室を基準に変換。共通部分の最近点距離の中央値2.495mとM12付近での既存模型との差4.41mは別の指標であり、現地の絶対精度を表さない。室グループ名だけで階や路線を決めない。

- JR丸の内地下北口、M12付近の既存接続部から、大手町へ斜めに延びる室415、連絡階段154を経て東西線の東改札前へ。[東京駅](https://www.tokyometro.jp/station/yardmap_img/figure_yardmap_tokyo_all.jpg) と [大手町駅](https://www.tokyometro.jp/station/yardmap_img/figure_yardmap_otemachi_all.jpg) の構内図で分岐順を比較。中央改札・西改札、丸ノ内線・半蔵門線方面、千代田線・都営三田線方面に分岐する。[乗換の写真](https://wadattsu261.com/content/otemachi-tozai-marunouchi-chiyoda-hanzomon-mitaline-transfer-information/) も参照。
- 三田線の[改札の並び](https://wadattsu261.com/content/otemachi-toeimitahome-info/)を大手町方面、丸の内方面、行幸通り方面の順で室725の西側に配置。出口や地上口の再現は別作業。南端を既存の二重橋前駅側へ接続した。旧ブックマーク #otemachiMita も同じ通路に誘導。
- 大手町タワー通路など原典で連続しない部分を補った。主な推定接続は図上の破線、細かな段差・階段の踏面・改札面・什器・照明・案内の位置も概略。新規に歩けるのは改札外で、改札や店舗の奥は見える範囲の造作。全駅のホームや全地上出口は未実装。

### 三田線 大手町方面改札とドトール・ミスターミニット

[東京都交通局の店舗一覧](https://www.kotsu.metro.tokyo.jp/other/kanren/stores/otemachi.html) と [地下1階の配置図](https://www.kotsu.metro.tokyo.jp/other/kanren/stores/store/otemachi.png?2409=) で A は [ドトールコーヒーショップ 都営大手町店](https://shop.doutor.co.jp/doutor/spot/detail?code=1011194)、隣の F はミスターミニット。図の右が西高島平方面。改札を出て通路を挟み、正面からやや右手に A がある。店に向かって左が F。[交通局の写真](https://www.kotsu.metro.tokyo.jp/other/kanren/stores/store/otemachi_stores02.png) は比較のみ。黒い看板・黄の店頭掲示・カウンター等を自作した。

PLATEAUに店名を示す属性は確認できない。平面の斜辺とFとの位置関係を照合し、A を room_6234deaa-d8c7-4286-8f4c-91a2b6341717（抽出順553）、F を room_4a3ac15e-524e-43e9-a0a8-c0f4f130a2b5（137）と推定。店頭は街区座標 (−210.46, −353.45)、改札中心は (−218, −356.5)。扉の中心・内装・什器は推定、店内へ入れない。#oteMitaExit からの見通し、#oteDoutor からの正面、左右斜め、近景を検査。北側から隣店が透けたので境界壁を追加し、側面の天井・床を補正。

2026年12月25日、提供写真2点に合わせ、A の電飾、モーニングの掲示、メニュー台、ガラス戸とカウンター、F の回り込む青い看板、修理案内、鍵と靴用品の棚を作り直した。写真は配布物に含めていない。F の前面は角の見え方から、区画線より約0.85 m 通路側の (−209.16, −357.55) と仮定。看板・什器の寸法と印刷内容も概略。掲示価格は写真当時の表現。地図の「現在地周辺」には2店を別々に表示。#oteShops は2店の並び、#oteMinit は F の左斜めからの近景。

## 再検査の順序

1. Python 3、NumPy、SciPy、Shapely 2.1以降で `python3 scripts/plateau/rail.py /path/to/2023.zip` を実行。利用する原典と位置合わせの診断は上記手順に従う。出力は client/data/rail.js。新しい年版に室番号を流用しない。
2. `node scripts/audit/rail.mjs /tmp/rail` で各地点と地図3縮尺を出力。#tokyoJRNorth、#oteStairs、#oteEast、#oteCentral、#oteWest、#oteMarunouchi、#oteHanzomon、#oteChiyoda、#oteMita、#oteMitaMaru、#oteMitaD1 の階・改札前と矢印を比較。
3. `node tests/rail.mjs` で経路24,484点、描画三角形の重心と歩行面、店舗前の通行と進入制限を検査。通常の walk.mjs で駅間・分岐・階段の往復とドトールへの寄り道を歩行入力で確認。[有楽町駅の左通路](y18.md) も同時に再検査する。

## 旧版の記録　位置合わせ前の調査

国土交通省PLATEAUには建築物LOD1–3以外に地下街LOD4のデータがある。購入・取得前提の第三者モデルや、利用許諾を確認できない写真測量モデルは流用していない。次担当は以下から調査する。

- [UC23-05 地下街データ](https://www.mlit.go.jp/plateau/use-case/uc23-05/) / [CityGML ZIP（地下街・2023年度）](https://assets.cms.plateau.reearth.io/assets/f9/3d8356-9c45-4096-96b5-b52b02a166a4/13101_chiyoda-ku_ubld-mlit_2023_citygml_1_op.zip)：配布READMEのCC BY 4.0、地図情報レベル500、既存BIMを基にした整備、現況との相違の可能性を確認。現地照合に使えるが、現行施設配置を保証しない。
- [千代田区2025年度版](https://www.geospatial.jp/ckan/dataset/plateau-13101-chiyoda-ku-2025)：`udx/ubld/53394611_ubld_6697_op.gml`、地下街LOD4（東京駅_B1地下通路）。Room 25。
- JR東日本 [東京駅構内図](https://www.jreast.co.jp/estation/stations/1039.html)、東京メトロ [東京駅構内図](https://www.tokyometro.jp/station/toppdf/tokyo.pdf)、[大手町駅](https://www.tokyometro.jp/station/otemachi/index.html)、東京ステーションギャラリー [アクセス](https://www.ejrcf.or.jp/gallery/access.html)。実際の出入口・階数と改札内外の照合に利用。
- [東京都の大丸有地下空間3Dデジタルマップ（2020–2021年度）](https://shintosei.metro.tokyo.lg.jp/post_lp34_20270/) は点群等による公開ビューア向けモデル。PLATEAU [技術検証レポート](https://www.mlit.go.jp/plateau/file/libraries/doc/plateau_tech_doc_0075_ver01.pdf#page=86) に当時はデータ非配布と明記。閲覧による比較対象であり、未許可のメッシュを取得しない。同レポートのDT205は現地測量の出入口座標CSVだが、公開入手は未確認。
- G空間情報センター「東京駅屋内地理空間情報データ」、既存のRevitモデルの存在は確認。ファイルへのアクセスと再利用条件を確認できていない。Sketchfabの駅舎写真測量モデルも同様。

### 位置合わせ前の照合結果
独立したGMLを取得し、公開版と同じ `scripts/plateau/geo.py` の投影（14°、東・南方向）に統一して床面を計算した。

```sh
python3 scripts/plateau/indoor_bounds.py path/to/2023.zip
python3 scripts/plateau/indoor_bounds.py path/to/53394611_ubld_6697_op.gml
```

| データ | Rooms / Groups | grid x [m] | grid z [m] |
|---|---:|---:|---:|
| UC23-05 2023 | 736 / 48 | 133.315〜1942.742 | −78.227〜919.345 |
| 千代田区 2025 東京駅B1 | 25 / 1 | 303.250〜676.085 | −237.686〜244.717 |
| 現行地上モデルの東京駅2地物（地上の外形） | 2地物 | 108.96〜267.66 | −258.51〜163.20 |

2025の地下床面全体の最小xと地上外形の最大xに約35.59mの隔たりがある。2023の東京駅等のグループも一部の部屋の位置・形状・グループ対応が不明。地下通路は駅舎外部にも及ぶため、この範囲比較だけでは位置ずれの原因や補正量を断定できないが、安易に重ねると現在の公開版の入口に合わない。位置関係の原因を調べ、地上の複数の出口・階別案内・座標で登録するまでは、未校正のメッシュを公開版に読み込まない。

位置合わせ前の模型は公式の公開案内図・確認した建物の外形と既存の地上座標を使用した自作の形状である。Roomの輪郭、生データ及び写真は配信していない。位置の推定と、改札から駅内公共動線の往復試験を別々に記録する。
