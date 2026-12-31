# 駅構内を現地と突き合わせるループ

地上の建物は、同一視点で写真と描画を並べ、差分を [案件表](issues.json) に残して直す手順で品質を上げてきた。駅構内にはこの手順がなく、改札・階段・出口の位相を照合する検査（[3駅の照合](station-alignment.md)）だけだった。ここでは京葉線ルートの5場面（南口ドーム、B1 地下通路、京葉地下丸の内口 B2、中間階 B3、ホーム B4）に同じループを通す。

[参考画像台帳と品質評価](visual-quality.md)も使用する。`npm run visual:coverage` で11比較視点の資料不足を確認し、実際に位置・階・向きを照合した画像のみ台帳に記録する。

## 基準になる資料

| 資料 | 使える範囲 | 注意 |
| --- | --- | --- |
| [JR東日本 東京駅構内図](https://www.jreast.co.jp/estation/stations/1039.html)（[1F](https://www.jreast.co.jp/estation/stations/img/floormap/1039_1f.png)・[京葉線 B2–B4](https://www.jreast.co.jp/estation/stations/img/floormap/1039_b4-b2.png)） | 改札の内外、階段と出口の位置関係、番線の並び | 寸法は読めない。改札内の唯一の公的な平面資料 |
| PLATEAU 地下街モデル LOD4（[2023年度](https://www.mlit.go.jp/plateau/use-case/uc23-05/)・2025年度 東京駅 B1 地下通路） | 公共通路の床の輪郭と室の区分。[抽出済み](../../data/plateau/README.md) | LOD4.0 は室の立体だけで、階段・柱・付属物を含まない。JR 改札内とホームは対象外 |
| 国交省 [東京駅周辺 屋内電子地図](https://www.mlit.go.jp/report/press/tochi_fudousan_kensetsugyo17_hh_000001_00007.html)（G空間情報センター、2021年1月更新） | 通路・階段・トイレの位置、勾配つきの歩行ネットワーク。東西1km×南北2km | 改札内は含まない。[利用にはユーザー登録が要る](https://search.ckan.jp/datasets/www.geospatial.jp__ckan__dataset:mlit-indoor-tokyo-r2)。原本は未取得（[station27.md](station27.md)） |
| 現地の写真 | 天井・柱・壁・床の材質と色、案内板の文言と位置、什器 | 撮影者が自分で撮る。リポジトリには入れない。他人の写真や地図サービスの画像は収集・転載しない |

改札内の見た目は、構内図と現地写真の二つにしか根拠がない。だから写真のない場面は「推定」のまま、案件表でもそう記録する。

## 1. 比較視点

視点は [station-views.json](station-views.json) にある。各視点に、場面、座標、向き、撮り方、見るべき項目がある。描画は次で出す。

```sh
npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100
work=$(mktemp -d)
node --expose-gc scripts/audit/station-views.mjs "$work"
```

`$work/index.html` に視点ごとの描画、撮り方、確認項目、アプリで同じ視点を開く `#in/...` の文字列が並ぶ。`$work/contact.jpg` は一覧。視点が壁の中にあると `WALL` と出て終了コードが 1 になる。

## 2. 写真の撮り方

1. アプリで `#in/...` を開き、模型の中でその視点に立ち、どこを見ているかを覚える。
2. 現地で同じ位置に立つ。目安は index.html の「撮り方」。
3. 目の高さ（約 1.6 m）、水平、横位置の 16:9。確認項目に挙がる案内板と床が入るように。
4. 寸法の基準として、点字ブロック（1 枚 30 cm）か改札機が写っていると、幅と高さを後で読める。
5. ファイル名は視点の id（`gateFront.jpg` など）にして `$work/photos/` に置く。撮影日時をメモする。駅や施設の撮影規則に従い、人の顔が写ったものは使わない。

もう一度 `station-views.mjs` を回すと、index.html に描画と写真が並ぶ。

## 3. 差分を書く

描画と写真を同じ視点で見比べ、確認項目ごとに「違い」を観察できる言葉で書く。良い例と悪い例。

- 良い：「柱は丸断面で白いタイル張り。模型は角柱で灰色の無地」「発車標は改札の上に 2 枚並ぶ。模型は 1 枚で位置が左に寄る」「天井は格子状の吸音板で、照明は 2 列。模型は平天井で照明 1 列」
- 悪い：「もっとリアルに」「雰囲気が違う」

書く先は [案件表](issues.json)。1 場面 1 件で、`id` は場面名、`source` に構内図と「利用者撮影の写真（非収録）」、`found` に差分、`check` に直した後に確認する基準、`views` に station-views の id を書く。状態は candidate → review → verified で、verified にするときは `checked` に何をどの視点で確認したかを残す。

この審査役は人でも、画像を読める言語モデルでもよい。モデルを使うなら、生成ではなく「二枚の差分を項目ごとに列挙する」ことだけを頼む。想像で形を補わせない。

## 4. 直して、描画して、歩く

1. 修正は `client/world/` の該当ファイル。寸法を変えたら当たり判定（`contains`、`block`）とリンクの位置も同時に見る。
2. `station-views.mjs` を回し、修正前の `$work` と並べる。
3. `node --expose-gc tests/guide.mjs`。自動歩行が丸の内南口から京葉線 B4 に着くこと、途中で 0.25 秒以上止まらないこと、旋回が毎秒 3 ラジアンを超えないことを検査する。
4. `npm test && npm run build && npm run validate && git diff --check`。

## 場面ごとの状態

| 場面 | 視点 | 根拠 | 状態 |
| --- | --- | --- | --- |
| 南口ドーム 1F | domeHall、domeToB1 | 構内図、[鹿島の駅舎記録](https://www.kajima.co.jp/tech/tokyo_station/album/dome.html)、利用者提供のストック写真と地下入口の写真（非収録） | review。柱・緑の鉄骨・壁色・地下入口の屋根と案内を修正。柱の寸法と入口の距離は推定のまま |
| B1 地下通路（動輪の広場・大名小路） | plazaDown、passageSouth、artJunction | PLATEAU 2025 B1 通路 25 室、構内図、利用者提供の投稿写真（非収録） | review。動輪の展示を修正。通路の柱・壁・床は写真の位置が特定できず未修正 |
| 京葉地下丸の内口 B2 | gateFront、gateInside | 構内図、PLATEAU 2023、断面図 | 改札の配置は照合済み。B3 への斜路を断面図どおり2層分・西下りに改訂。仕上げは推定 |
| 中間階 B3 | mezzanine、toTracks34 | 構内図、断面図 | 斜路を断面図どおりに改訂（全て西下り）。仕上げは推定 |
| ホーム B4 | platformWest、platformEast | 構内図、[乗換写真](https://1rankup.jp/tokyoeki/keiyo-line.html)を位置の参考 | 島式 2 本の配置のみ。ホームドア・柱・天井は推定 |

写真が届いた場面から順に、状態の欄を更新する。各描画で visual-review.template.json が生成されるので、修正前後の画像を同一視点で確認して別名レビューに記入する。目標品質の合格には visual:verify と従来の検査が必要であり、写真の存在だけでは合格しない。
