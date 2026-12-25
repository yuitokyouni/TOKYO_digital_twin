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

## 追加されたKITTE・新丸ビル・東京駅北側
駅南口地下通路–KITTE B1、行幸地下通路–新丸B1、新丸B1–東京駅北側B1、北側B1–丸ノ内線東京駅改札外を同じ街区座標で登録。両端の座標差は約0、約0.00022m、0.6m（敷居の厚み）、0m。これらは**モデル内部の整合性**であり、実測精度ではない。北/中央ドーム側の投影も地上入口と改札内側との二点に合わせた。最新版の `tests/underground.mjs` が2703経路点×3縮尺で座標・矢印、床範囲を検査。

M12は北口広場側の地上階段から地下へ。上端は暫定 x116.3,z−143、下端遷移 x105.2,z−143（実測未確認）。地上の床を実際に切り、下端で切替。歩行、逆順、保存・復元を `walk.mjs` に追加した。大手町駅への延長では出口の実地番号、段差、進行方向、営業時間制約を公式情報で確定すること。写真の見た目だけで出口番号を当てない。

### 京葉地下丸の内口の改札外と中間階

[JRの地下京葉図](https://www.jreast.co.jp/estation/stations/img/floormap/1039_b4-b2.png)は上が丸の内側。[改札を正面から見た写真](https://josef1927.com/keiyo_line/Tokyo.G.html)、[ホーム乗車位置](https://wadattsu261.com/content/tokyo-keiyohome-no1-2-3-4-info/)、利用者提供の3枚を照合した。改札外の[歩行動画](https://www.youtube.com/watch?v=9-_HDFDfTSM)は0:04、0:12、0:22、0:30、0:37、0:43、0:55のプレビューで形状の順序のみ確認。画像・音声は収録していない。

- B2は改札を正面にして左側が3番方面、右側が八重洲改札の外までつながる。改札を出た目線とは左右が逆。改札機を横一列に拡大するとこの動線を失う。#keiyoFront と #keiyoOut を往復して検査する。
- #keiyoForum では、国際フォーラム側の階段、帯のある丸柱、点字ブロックの分岐と白い案内を一緒に見る。#keiyoArch で左側の一段高い床と手すり、右側の暗い壁、平天井から再び曲面天井に移る区間を確認。通路の長さは短縮した。
- #keiyoMezz はB3のタイル柱と番号帯、足元の誘導、上り口まで抜ける視線を確認する位置。#keiyoUp では側方の下り口と中央の上り口、#keiyoIsland ではホームから同じ開口を検査する。
- 3層の位置は client/world/keiyoLayout.js に集約した。B3の原点は丸の内口の基準から東へ28.4、B4はさらに89.6、上下は4.8ずつ。昇降部の両端から床・天井の開口、踏面、移動判定、階の境と地図を生成する。途中で階ごとの位置基準だけを変え、足元の高さと横位置、カメラの向きを引き継ぐ。
- 中央5か所と両島各5か所を配置。寸法、個々の機器の本数、運転方向、照明、発車表示はモデル上の設定。B2の1〜3番の地上出口、京葉線のエレベーター利用、在来線への改札内の長い乗換通路は未再現。CPU描画では踏段だけ静止し、自動搬送は共通。
- node tests/keiyo.mjs で両側の動線、床・手すり・踏段、段の動きを確認。node tests/keiyoMap.mjs で案内図の3縮尺と向き、地下全体図の経路を照合する。scripts/audit/walk.mjs は両島と両改札を通る一周、階段の途中反転、操作を離した後の自動搬送、改札外での国際フォーラム・東京ビル往復を検査する。
### 京葉線の館内案内図

丸の内側から改札へ向かう向きに合わせ、館内図は八重洲側が上。B2は改札の中央と左右の改札外通路を色分けし、国際フォーラム・東京ビルと、1〜3番方面を区別。1〜3番の地上接続は描いていない。B3の中央5か所と両脇10か所、B4の島式2面・4線は実装した通路と昇降部の座標を共有する。横線は階段、山形の印はモデル内のエスカレーターの運転方向。縦方向に距離を圧縮した模式図で、拡大時はほぼ等縮尺になる。

地下全体図では八重洲側の通路と各階の東端を同じ座標変換で投影する。階段の途中で階層が切り替わっても、その地図上の位置は連続する。地下の距離は推定であり現地の実測値ではない。

## 丸の内オアゾの地上入口と地下連絡口

東京駅側の様子は[現地の経路写真](https://www.moricli.jp/hours-access)、[公式フロアガイド](https://www.marunouchi.com/building/oazo/floorguide/)、[吹き抜けと連絡橋](https://ascii.jp/elem/000/004/265/4265306/3/)で比較した。駅前アーチは[外観の記録](oazo-exterior.md)を参照。駅から入ると右手に丸善、左に昇降口、奥に[〇〇広場](https://www.marunouchispacemedia.jp/e/pdf/spaces/4/oazo-floor.pdf)。広場は図の約14.4×12.4 mの範囲を基準に床を作った。壁画は独自の抽象図形。天井、床高、連絡橋の本数・位置、店舗の寸法は概略。

- 駅側の地上扉を原点とした。地下は同じ吹き抜けの平面位置を維持し、南の連絡通路だけに東京駅側の東西方向の差を配分する。両端の地上投影と移動前後の高さは別々に検査する。同じ建物でも図を回すときは目印の左右とカメラ方位も合わせる。
- 外の歩道から正面入口、東京駅のM12付近から地下入口の2経路を使える。各階の開口・乗り口・到着方向・歩行高度・館内図は同じ昇降機の両端に従う。途中で階を切り替えるときは位置と視線を保ち、シーンを作り直さない。床の穴と天井の穴は当たり判定だけでは検出できないので頭上にもレイを飛ばす。地上図に投影できる施設でも、館内図の描き方は各施設ごとに選ぶ。
- node tests/oazo.mjs で全5層の案内図、3,952地点、8組16列、上下の位置、頭上と階の境界を確認。scripts/audit/walk.mjs で地上から1F、地下から4F、吹き抜け側と書店側の各方向で入力を離したときの移動と帰路を検査する。


- 東京駅側から見た入口は https://www.tannpouki.jp/wp-content/uploads/2022/04/IMG_8897.jpg と https://www.tannpouki.jp/wp-content/uploads/2022/04/IMG_8896.jpg でガラス面と館名帯、手前の斜めのフロアガイド、左右の開口と右手の売場を照合。右手のパン店は公式 https://www.marunouchi.com/tenants/10283/ （B1F）と店舗外観 https://tabelog.com/tokyo/A1302/A130201/13274738/ を参照。商品、天井、照明・掲示位置、誘導タイル、幅員と距離は推定。改札を設けず駅寄りに平行な2本のライトを置き、東京駅側の天井高3.34mに接続。大手町方面は再現範囲の終わりを明記。
- B1の案内盤は左右通路、エスカレーターへの分岐を空けて z=-6.35 以北に収める。階段上や昇降口を横切る天井目地と灯具も分割。x=0,z=71.1→-4 から x=-6.9,z=-4 → -19 と、案内盤左右の x=±2.67,z=-3→-33 を5cm刻みで障害物検査。ビュー oazoLink、oazoLift のほか x0,z0.5 yaw0 仰角-.04、x2.95,z-5.1 yaw.93 で案内盤と売場を確認。実物の店舗棚やフロアガイドは転載せず、ゲーム内の目印として作図した。

### 丸善・丸の内本店

[hontoの公式フロア図](https://image.honto.jp/store_floormap/1/72000.jpg) と[店舗情報](https://honto.jp/store/detail_1572000.html)から、主通路のミュージアムゾーンと書棚、1階の正面入口とレジ、2階の絵本・文芸、3階の専門書・ラウンジ、4階の洋書・文具とギャラリーを区別した。図の上が線路側、図の右が東京駅側。店内の棚配置、寸法と階間の距離は近似で、実在の棚番との対応や在庫は表さない。2〜4Fの連絡橋側出入口はモデル内の経路を確保したもの。下り側の行先サインは上側の乗り場の手前に設置。

- [千代田区観光協会](https://visit-chiyoda.tokyo/app/spot/detail/323)、[日経](https://bookplus.nikkei.com/atcl/column/072200105/063000009/?FD=1421851125&SS=imgview)の玄関。発光柱、黒い2つの枠、Mの円板を分離し、店内へ通れるようにした。
- [レッツエンジョイ東京](https://www.enjoytokyo.jp/spot/l_00002146/)、[朝日新聞](https://book.asahi.com/jinbun/article/14497178)の書店内。白い左壁と黒い右の陳列棚、足元の低い台と平積み、通路の先のカウンターを別の形で描いた。表紙・背表紙は生成した図案。
- [EHONS](https://prtimes.jp/main/html/rd/p/000000026.000027516.html)、[cafe 1869](https://tabelog.com/tokyo/A1302/A130201/13215333/)、[Personal Lounge](https://rurubu.jp/andmore/article/21268)、[洋書の棚](https://note.com/mew_tomomi/n/nf0df9614ef51)を参考に各階の売場と什器を変えた。窓外は描き起こした概略景で、屋外モデルを直接眺める窓ではない。

館内図はB1から4Fまでの公共部、売場、昇降設備を実装と同じ座標で表示し、書棚は代表的な列のみ表示。B1の縦横比を変えたため、現在地マーカーの向きも同じ倍率で変換する。

node tests/maruzen.mjs で通路・店内動線等71,290点の判定を通過し、オアゾ建物と合わせて16視点を確認。

## 丸の内パークビル 地下1階

- ユーザー提供の現地写真2枚から、店を正面に見て左に2本のエスカレーター、その右の薄い石色の壁と黒い斜めの店構え、英字サイン、店頭の立て看板、奥のメニューボード・レジ・ショーケース、通路のピンクブラウン系の細かい六角タイルと誘導線、反対側のアーチと壁灯、ガラス扉、案内板の日英の行き先を反映した。
- 追加のB1・B2フロア図と本人の説明に合わせて、ローソン角〜一号館広場へのエスカレーター脇に連続した1/4円弧のベンチ。座面・背もたれ・背面の壁を32分割し、当たり判定と拡大地下図の軌跡にも同じ中心・半径を使った。エスカレーターはB1→1Fとその逆に1本ずつ24段の立体。上で反対列へ歩いて乗り換えられる。
- v35でエスカレーターの軸を修正した。館内図は上が西、右が北。JR東京駅から出口12を経て図の上を向くと、左から円柱と曲線ベンチ、昇降口、斜めのスターバックス。2列の乗り口はともに x=−58。上りは z=−28.36、下りは z=−30.12 とし、上端は x=−66.2、x=−67.92 で横移動できる。B1フロア図の上下とゲームの南北を取り違えないよう、扉を出たときの左右関係と乗降口の組を別々に検査する。
- 新しい写真から、ベンチ背面の明るいパネルに黒い円と唐草、足元の植栽、座面の木、独立したモザイク仕上げの柱に光の帯4本、同心円の天井照明と天井の装飾を反映。Suageのロゴ入りの柱とは別。案内図、当たり判定、描画は同じ中心座標を参照する。円柱周囲の歩行位置32点から半径方向の交点を検査し、前の版の保存位置が新しい柱と重なれば通路へ戻す。
- 図と写真からの推定は間口の傾き約45度、ベンチ背面半径3m、円柱半径0.99mと中心の位置、照明、エスカレーターの勾配、段数、左右の運転方向と速度。1F側は踊り場とガラス越しの背景までで、屋外の広場やスタバの店内には入れない。
- #parkCoffee がJR側からの全景、#parkPillar が円柱と照明、#parkBench が座面寄り、#parkUp が上り前、#parkUpper が踊り場、#parkGallery が振り返ったときのSuage。#parkLawson と #parkLawsonGlass はローソン正面とガラス側。#parkOsio、#parkShimizu、#parkFish はそれぞれの店頭。
- ローソンの木目・金属文字、左のガラスと右の開口、青いかごと棚、o/sioの青緑の建具・瓶・真鍮の金具、清水の曇りガラス・立て看板、吉成の格子・酒樽と窓の酒銘は提供写真を基準にした。店舗名と位置は公式の [ローソン](https://www.marunouchi.com/tenants/9002/)、[o/sio](https://www.marunouchi.com/tenants/10142/)、[清水](https://www.marunouchi.com/tenants/20056/)、[吉成](https://www.marunouchi.com/tenants/10149/) とB1階案内図で照合。店の奥行き、商品とメニュー、掲示物は概略。開店祝いの花など一時的な物は省略。
- node tests/parkCafe.mjs で本体の扉からローソンへの経路、全視点、斜め店舗面、円弧の座面、エスカレーター2本全48段の実体を垂直レイで検査し、床標高・移動速度・終端・上の折り返しも確認。node tests/underground.mjs で地下図と各経路を回帰確認。node scripts/audit/levels.mjs /tmp/oz/park brickWay で上記視点の描画を点検。
- 公式のB1店舗情報 https://www.marunouchi.com/tenants/9009/ とフロアガイド https://www.marunouchi.com/building/bricksquare/floorguide/ を参照。図上の曲線はユーザー提供のフロア図を基準とした。B1へのエスカレーターは https://sutamaru.com/tokyoeki-001/ 、店頭とメニューボードの写真は https://tabelog.com/tokyo/A1302/A130201/13090563/dtlphotolst/smp2/ および https://tblg.k-img.com/restaurant/images/Rvw/157094/157094333.jpg 、店外の座席の記述は https://kazuo60.exblog.jp/25158656/ 。撮影時期が異なるので個別商品や広告は概略。

## ブリックスクエア B1F 店舗配置の更新

- 公式 https://www.marunouchi.com/building/bricksquare/floorguide/ の B1F（https://www.marunouchi.com/building/bricksquare/floorguide/_payload.json のフロア番号、https://marunouchi.g.kuroco-img.app/v=1747662779/files/topics/85_ext_3_0.svg ）を基準とした。個別の公式店舗情報 https://www.marunouchi.com/tenants/20038/ （らぁ麺すぎ本）、https://www.marunouchi.com/tenants/10390/ （焼肉 天 がむしゃら）、https://www.marunouchi.com/tenants/10141/ （Suage）も照合。
- JR側から見て左の角にSuage、右にスタバ。曲がった先は左にo/sio、豚専門 清水、魚料理 渋谷 吉成本店、TAMA、右にローソン、まんてん鮨。正面のT字路はアネックス側から順に焼鶏 あきら、焼肉 天 がむしゃら、らぁ麺すぎ本、さらに二重橋前駅の連絡方向へ。店舗と拡大地下図は同じ11地点を共有。
- ユーザー追加写真1〜4をもとに大円柱、Suage両面のレンガと待ち席、焼肉 天の赤茶タイルと両側の角丸開口、すぎ本の白暖簾・ショーケース・メニュー台をモデル化。写真自体は貼り込まず。各店の正確な幅、圧縮した距離、奥行きと内装、他店の見た目は推定。三菱一号館美術館地下入口、トイレ、まんてん鮨脇への分岐は位置の目印のみ。店舗内には入れない。
- 新規視点 parkSuage / parkDining / parkTen / parkSugimoto / parkAkira。node tests/parkDining.mjs で11店舗の並び、円柱の11線のレイと衝突、待ち席とロープの衝突、JR側→角→T字路両端の10cm間隔での通行、全追加視点を検証。node tests/parkCafe.mjs、node tests/underground.mjs、node scripts/audit/levels.mjs /tmp/oz/dine brickWay も実施。

## 明治安田ヴィレッジ丸の内 B2F

[公式フロアガイド](https://www.meijiyasuda-v.jp/shop/floor/99)、[フードホール](https://www.meijiyasuda-v.jp/lp/foodhall/)、[カウンターの詳細図](https://www.meijiyasuda-v.jp/lp/foodhall/img/map.png)、提供写真⑤〜⑧、提供図⑨を照合。駅側を上にした全体図は北が右。詳細図では二重橋前駅が左で、店の間口とカウンターの奥行きに違いがある。

- 二重橋前駅3番出口からパークビルへ歩いたときの左手が01～08。01猿田彦珈琲、02 CRISP SALAD WORKS、03 La PASTA BAR、04有薫バル、05北新地とんかつ épais、06 Bulls Tokyo が共用の飲食空間。07十割そば鳥料理 相馬庵と08丸亀製麺は同じ側に個別の戸口と座席。反対側は低層棟EVの隣が10おむすび権米衛で、間隔を空けて09 TOKYO MIX CURRY。
- ③の正面の木製長卓・六角床・6枚のメニューディスプレイ・木製格子・立て看板、②の緑色タイルとステンレス厨房、中央の黒い格子天井・ファン・丸卓・緑化壁・木椅子、⑧の引戸や赤い看板を造形した。店頭の表記と料理は手続き的に描いた図案。全体図と拡大図でも店舗の向きと位置に同じ記述を使用。
- 既存の駅側・仲通り側の連絡口に合わせた模式的な寸法で、席数や設備の位置と案内表示、商品は概略。EV・トイレ・階段は入口までで動作や別階への接続はない。人や注文、厨房内は再現対象外。
- 主な視点は yasudaFood（03正面）、yasudaCrisp（02正面）、yasudaMarugame（07・08）。node tests/yasudaFoodHall.mjs の0.1m刻みの到達判定は54,010地点。全10店のカウンター前、共用席とEV、二重橋前駅から仲通り下までの連続歩行を確認した。node tests/underground.mjs で従来の3縮尺3,181点を検査。14視点の専用画像に加え、node scripts/audit/levels.mjs /tmp/oz/yasuda yasudaB2 にて他施設と合わせた描画を点検した。

### 複数施設の写真が混ざる場合

館・階・区画を先に確定し、駅から入ったときに最初に見える店、反対側の店、角を曲がって初めて見える店を記録する。写真の並びから隣店を決めない。今回の2枚の全体図は上が西、右が北。両館の専用図はその向きで表示し、地下全体図に切り替えるときは位置と方向を再投影する。B1ではSuageの柱とベンチの曲線、B2では低層棟エレベーターと共用客席を確認点にした。過去の保存位置に新しい椅子を置く場合は、同じ店の前の通路に復帰できることも検査する。

### 日比谷・有楽町の乗換通路（2026年12月24日）

- [東京メトロ構内図](https://www.tokyometro.jp/station/yardmap_img/figure_yardmap_hibiya_all.jpg)と提供された構内図・改札写真2枚を照合。南北通路を二重橋前から南に歩くと、右手に都営三田線の東京国際フォーラム方面改札、左手に有楽町線の日比谷方面改札がある。そのまま南に進むと右手に三田線の日比谷公園方面改札がある。三田線の2改札は別々に扱う。
- [三田線から有楽町線](https://xn--cck0a4ah6349a9b5a.com/archives/67100)の歩行記録と[有楽町線側からの写真](https://www.tannpouki.jp/東京メトロ有楽町線・有楽町駅から、都営三田線/)を参照。写真の35 mは案内板からの距離。改札面の間は約20 mと仮定した。暗い丸柱とピンクの改札機、白い柱と案内板をそれぞれ別の形状で描画。画像の貼り付けなし。
- 南の分岐から[日比谷線](https://xn--cck0a4ah6349a9b5a.com/archives/64019)へは左へ上がって右折、下りの先の右手にB2改札。[千代田線](https://xn--cck0a4ah6349a9b5a.com/archives/67116)へは直進し、一度下りて上がりB1へ。駅の通路はB5など既存の接続点を基準にした局所座標。PLATEAU屋内測量値は使用していない。正確な柱間、奥行き、段数、高低差は未確認。[工事の案内](https://www.kotsu.metro.tokyo.jp/pickup_information/news/pdf/2024/sub_i_2024122711850_h_01.pdf)を踏まえ、各地上出口の開通や通行は再現範囲に含めない。新設区間は改札外まで。
- 同じ座標と画角で修正前後を比較するには node scripts/audit/district.mjs を使う。westFront、eastFront、westNear、eastNear、acrossY18、westOblique、eastOblique、towardsHibiya、towardsC10 を比較し、片側から反対側を見たときと南北に通過するときの両方を確認する。改札移動後に視点も動く名前付きリンクだけでは比較を完結できない。
- node tests/hibiya.mjs で5か所の改札名を横49点×上下2段で確認する視線検査、改札境界、階段、3縮尺の現在地と方位、31,270地点の衝突を検査。scripts/audit/walk.mjs でゲームの歩行と折り返しを確認。次の現地確認は有楽町線側の柱位置、南の階段の段数と踊り場、各出口の開放範囲。

### アートロードから南を向いた突き当たり

- [京葉線へ向かう写真](https://www.tannpouki.jp/%E4%B8%B8%E3%81%AE%E5%86%85%E7%B7%9A%E3%83%BB%E6%9D%B1%E4%BA%AC%E9%A7%85%E3%81%8B%E3%82%89%E3%80%81jr%E4%BA%AC%E8%91%89%E7%B7%9A%E3%80%8C%E6%9D%B1%E4%BA%AC%E9%A7%85%E3%80%8D%E3%81%B8%E3%81%AE%E8%A1%8C/)の撮影方向を、[逆方向からの経路](https://note.com/kuroda0805/n/n0477258f8865)と[丸の内二重橋ビルまでの写真](https://ascii.jp/elem/000/004/143/4143250/)とで照合した。
- #artReturn で正面の灰色の壁と八角形の床を見たとき、左は京葉地下丸の内口。黄色い案内は右に新東京ビルと丸の内パークビルディングを示す。#artWest は右折後の西向き。#parkSplit で右に上がるとパークビル、左は新東京ビル。新東京ビル側で右折して仲通りの下を通ると丸の内二重橋ビルに出る。
- 写真の矢印や囲みは観察者による注記として扱い、現地の吊り看板に描き込まない。写真に写る案内の行き先と最終目的地は区別する。scripts/audit/walk.mjs で右折から両経路を通して歩き、同一シーンに留まってJR側に戻らないことも検査する。
