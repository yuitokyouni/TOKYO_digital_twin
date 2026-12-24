# 駅からオフィスまでの地下動線を照合する

次の担当が最初に確認するのは、初めて来た人が改札を出て、どこで何を見て曲がるか。[比較・修正手順](README.md) と [案件表](issues.json) を最新版で読み、対象の版、案件ID、順路と帰路を決める。過去の `verified` は当時記録した範囲の検査結果。現地との完全な一致は意味しない。

## 比較担当が修正担当に渡すもの

1. **駅から両端を確定する。** [JR東京駅](https://www.jreast.co.jp/estation/stations/1039.html)の「地下京葉」と地下の構内図、[二重橋前駅](https://www.tokyometro.jp/station/nijubashimae/yardmap/index_print.html)の構内図と出口一覧を開く。鉄道会社・改札の内外・改札名・出口番号・接続先の館と階を併記する。京葉地下丸の内口と丸の内地下南口、二重橋前駅と丸の内二重橋ビルはそれぞれ別地点。
2. **位置と接続を別々に照合する。** PLATEAUの地物ID・外形・街路を地上の基準にする。離れた二つの角で館内図の向きを合わせ、同一直線上にない第三の目印で左右の反転を検出する。駅構内図と各階平面図では、通れる開口、分岐の順序と昇降先を確認する。館ごとに階を記録し、同じB1でも段差を調べる。[PLATEAUの東京駅周辺実証](https://www.mlit.go.jp/plateau/use-case/uc23-05/)は別途、地下街と周辺7棟のLOD4を整備した。手元の地上データに地下が含まれるとは限らない。地下を使う前に対象棟・収録階・座標系・標高基準を確認し、略図から実距離を求めない。
3. **分岐ごとに記録する。** 「出発階・進行方向｜手前で見える目印｜左・直進・右の行先｜階段・ES・EVと到着階｜逆方向の見え方｜資料URL・階・区画番号｜3D視点ID」。同じ進行方向の写真と描画を並べ、向き、目線、画角を固定する。昔の写真や他階の写真で今の内装を確定しない。Google画像は自動取得・転載しない。
4. **根拠を分ける。** 公式図で確認した接続、利用者の現地説明、モデルの短縮や推定、画面と歩行で検査した事項を分ける。未確認の枝は候補として残す。案内板・現在地・3Dの壁と床・歩行判定のすべてで、同じ分岐と到着方向を使う。

## 照合例

### 丸ビルと三菱商事ビル

- **資料**　[三菱商事アクセス](https://www.mitsubishicorp.com/jp/ja/about/global/japan/tokyo/pdf/access.pdf)、[丸ビル各階](https://www.marunouchi.com/building/marubiru/floorguide/)、[マルキューブ平面図](https://www.marunouchispacemedia.jp/e/pdf/spaces/1/maru_bill-floor.pdf)の1・3ページ、[吹き抜け写真](https://www.marunouchispacemedia.jp/e/images/pages/spaces/1/main02-marucube.jpg)を合わせる。東京駅側、仲通り側、南側の入口を区別する。平面図の赤枠はイベント利用範囲。
- **現地説明と検査**　`niju5` から階段を上がると左が三菱商事の入口、右がジャックポット。直進して `mcB1` から `maruB1` へ抜ける人がオフィス玄関をくぐるのは誤り。1階に入り、2階の踊り場で隣のエスカレーターに乗り継いで3階回廊へ。帰りに地下への下り口と各地上出口を確認する。段数や通路長は推定。

### 明治安田ヴィレッジ

- **資料**　[アクセス](https://www.meijiyasuda-v.jp/access/)、[B2各店](https://www.meijiyasuda-v.jp/shop/floor/99)、[アトリウムの説明](https://www.meijiyasuda-v.jp/about/)と[公式写真](https://www.meijiyasuda-v.jp/theme/village/assets/img/about/photo-atrium.jpg)を使う。吹き抜けの軸は仲通りと日比谷通りを結ぶ。西向きで旧館は左。
- **現地説明と検査**　北口は駐車場と歩行者扉を分け、白く低い通路、右手の創業支援施設、その奥の昇降設備、さらに奥のガラス屋根の順に見る。昇降設備に正対して右にX字のエスカレーター、左の広い側に中央を空けたEV扉2基ずつ。入口まで吹き抜けを延ばす、逆に奥まで平天井にする、昔の2階の装飾を1階に写す、いずれも誤り。EV扉の描画だけでは乗降の確認にならない。

### 京葉地下丸の内口で11番と7番を区別する

- **改札を背にして検査**　[JR京葉線構内図](https://www.jreast.co.jp/estation/stations/img/floormap/1039_b4-b2.png)と[現地案内板](https://cdn-ak.f.st-hatena.com/images/fotolife/a/arukun109/20240807/20240807140154.jpg)を合わせる。左は4番・[国際フォーラム](https://www.t-i-forum.co.jp/img/visitors/facilities/square/131-12-access-02.pdf)。すぐ右手が11番・東京ビルTOKIA。正面のスロープを上がった先の右折が大名小路地下・12番方面、直進が馬場先通り側。二つの右折を一つにまとめない。地上視点は `#tokia11`。地上階段の位置は推定。旧URL `#tokia7` と内部の接続キー `tokia7` は互換用に残す。[歩行記録](https://note.com/kuroda0805/n/n0477258f8865)で往復の向きを照合する。
- **階移動**　[協和キリンの案内1〜3](https://www.kyowakirin.co.jp/about_us/domestic_offices/headoffice_and_branches/barrier_free_access/index.html)ではEVでB2からB1へ上がり、降りて右へ進む。館内に入るまでに一部吹き抜けがある。[11番の現地写真](https://cdn-ak.f.st-hatena.com/images/fotolife/a/arukun109/20240807/20240807135806.jpg)では正対して左にエスカレーター2本、右に階段。B1の館内入口と地上に出る外階段を区別する。
- **資料の食い違い**　[J.P.モルガンの来社略図](https://www.jpmorgan.co.jp/content/dam/jpm/global/documents/japan-office-map.pdf)は7番を示す。[東京マラソン図2ページ](https://www.marathon.tokyo/participants/pdf/map.pdf#page=2)の地上と地下、[各入口の写真](https://www.ekimeguri.com/lines/jr-e/sobu/3.html)で、11番は4番の向かいのTOKIA側、7番は5番の向かいの旧三菱UFJ側と分かる。[送迎案内](https://avancer-lien.jp/access/)は7番の工事閉鎖を明記。通行可否は更新時に再確認し、[建物竣工予定](https://www.bk.mufg.jp/news/news2026/pdf/news0401_2.pdf)を再開日とみなさない。二重橋前駅7番（`#niju7`）は別の行幸地下通路。

### 京葉線からパークビルを経て明治安田へ

- **公式図**　[ブリックスクエア](https://www.marunouchi.com/building/bricksquare/floorguide/?floor=B1)でB1Fを選び、地図の番号と下の店舗一覧を突き合わせる。図の右が北、上が仲通り側、下がJR側。[三菱一号館美術館の地下経路D・E](https://mimt.jp/access/)で両側の階移動、[入居企業の案内図](https://www.ypole.co.jp/wp/wp-content/uploads/2023/09/YoshimotoPole_map_230919.pdf)でJR出口12と二重橋前駅3番側が街区の東西にほぼ向かい合うことを確認。館内には曲がり角がある。
- **歩く順序**　大名小路地下を北へ進み、左の出口12からB2→B1。右にスターバックス（区画10）、左に折れてすぐ右折し、右にローソン（11）、続いて同じ右側にまんてん鮨（04）。鮨店はT字の右折手前。右折して下り、B2踊り場の左から仲通りをくぐり、明治安田を経て駅3番側へ。T字の反対は別館。逆から来たとき別館側の下りは新東京ビル・丸の内二重橋ビル方面。JR出口12とは別の枝。
- **混同注意**　丸の内地下南口からの公式経路DはKITTEのJPローソンで曲がり、EVでB2に下りるバリアフリー経路。パークビルのローソン（区画11）とは別店。EV経路だけで通常の階段経路を決めない。店舗の間口、角度、距離、EV位置の細部は実測していない。

### 丸の内二重橋ビルからB5へ

[東京メトロの出口一覧](https://www.tokyometro.jp/station/nijubashimae/index.html)でB5が丸の内二重橋ビルにつながることを確認する。B5は出口番号。[B1案内図](https://tosho-clinic.com/oshirase/kyujitsu_ent.pdf)の上は西。[連絡口写真](https://fng.or.jp/koukyo/2018/12/10/b5/)と[入居者の案内](https://www.fccj.or.jp/article/access-contact)で、駅側からは上ってB1のEV前に着く順を確認する。モデルでは `#nijuSquare` から西へ進み、右折してEV前、左折してB5の下り。日比谷通りの駅通路に出て北へ進むと明治安田側へ戻れる。上階への乗降は検査対象外。

## モデルと案内図の座標例

[南部の座標変換](../../client/world/southFrame.js)と[共通の歩行範囲](../../client/world/southDistrict.js)を先に読む。南部は `brickWay` の座標で連続して歩く。`keiyoGate` は (51, 0)、`tokyoSouth` は (−13.75, −133.5) を室内の (x, z) に加える。旧保存地点は `toSouth`、明治安田B2は `fromYasuda` を通す。東が +x、南が +z、yaw は北が0、東が π/2。いずれも街区に沿った向きで、真北とのずれは14度。

下表の左の座標は歩行空間のメートル、右は [地下の投影処理](../../client/sim/undergroundAtlas.js) の `grid('brickWay', x, z)` が返す街区上の位置。画面のピクセル、緯度経度、現地の実測距離には使えない。

| 分岐・開口 | 南部の (x, z) | 街区に投影した (x, z) |
| --- | --- | --- |
| 京葉地下丸の内口 改札 | 47, 0 | 123, 393 |
| 11番方面の地上接続 | 37, −19.6 | 103, 359.6 |
| 改札から直進後、大名小路へ右折 | −13.75, 0 | 0, 393 |
| 出口12へ左折する通路の中心 | −13.75, −28 | 0, 293 |
| 出口12の西側の開口 | −18, −28 | −6, 293 |
| スターバックス先の左折 → 右折 | −56, −28 → −56, −20 | −48, 293 → −48, 317 |
| まんてん鮨の先のT字 | −90, −20 | −84, 317 |
| 明治安田B2へ左折 | −90, −43.3 | −84, 272.4 |
| 馬場先通りの分岐 | −90, 0 | −84, 393 |
| 丸の内二重橋ビル B5連絡口 | −169, 19 | −215.27, 425 |

たとえば出口12の開口は `tokyoSouth` の (−4.25, 105.5)。B5の駅側は `niju3` の (2.73, 100)。同じ開口を両側から投影し、座標が一致するかを調べる。案内図では短縮した通路が斜めになる場合があるため、視線も `mapPosition` で変換する。現在地を経路線へ吸い付けると、分岐の前後で隣の枝へ飛ぶ。

## 修正担当以外の再検査

変更前後で別の出力先を使う。Node 24と `@napi-rs/canvas` を用意し、プロジェクトのルートで次を両版で実行する。街路の視点は `client/world/walkViews.js`、駅は `client/sim/access.js`、別場面の階は `scripts/audit/levels.mjs` を参照する。

```sh
work=$(mktemp -d)
node scripts/audit/render.mjs --routes --out "$work/street" maruNear maruWest maruSouth maruDown maruStairs meiji office lifts liftreturn passage atrium atriumReverse
node scripts/audit/interiors.mjs "$work/metro"
node scripts/audit/levels.mjs "$work/levels" maru maruF2 maru3 keiyoGate tokyoSouth brickWay yasudaB2
node tests/underground.mjs
node scripts/audit/walk.mjs "$work/street/blocks.json"
npm test && npm run build && npm run validate && git diff --check
```

- [ ] `levels.mjs` の出力先の `positions.json` で同じカメラ位置・yaw・投影座標を照合する。[地図の検査](../../tests/underground.mjs)は床と経路、扉、方位、3段階の表示、5棟との対応を検査する。店舗の開閉や現地の距離までは分からない。
- [ ] 出発地点から実際に往復。踊り場の中央・両端・正面壁から左に折れ、矢印の先に開口が見える。到着先への直接表示だけでは不可。
- [ ] 分岐の手前・中央・直後で案内図を開き、現在地が先の通路に飛ばず、視線と進路、上り下り、改札内外を区別できる。共有URLと保存再開でも確認。
- [ ] 縦横の画面で標識が照明・柱・他の文字に隠れない。逆向きの案内も判読できる。散歩専用、夏の街路、北口の低天井と奥の吹き抜けを維持。
- [ ] `issues.json` に比較資料、視点、実施した検査、未確認範囲を残す。画素変化や自動テスト合格だけで `verified` にしない。公開を担当する人は、許可範囲と版の競合を確認する。
