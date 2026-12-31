# Digital Twin Tokyo ｜ 大手町・丸の内を歩く

**[ベータ版を開く（Vercel・閲覧制限あり）](https://tokyo-digital-twin.vercel.app/)**　[大手町駅](https://tokyo-digital-twin.vercel.app/#oteTowerSplit) · [丸ノ内線から東西線へ](https://tokyo-digital-twin.vercel.app/#oteM18Platform) · [OOTEMORI](https://tokyo-digital-twin.vercel.app/#oteArt) · [京葉線連絡通路](https://tokyo-digital-twin.vercel.app/#keiyoWalkNorth) · [日比谷駅](https://tokyo-digital-twin.vercel.app/#hibiyaFork) · [建物一覧](https://tokyo-digital-twin.vercel.app/buildings.html)

開発は GitHub の `main` を起点にし、動作確認と配信には Vercel 版を使います。マージ後の配信は手動です。地図上部の `β` と7桁の識別子を `npm run build` の出力と照合できます。現在地は同じブラウザに1か所保存できます。[ビルド・検証・保存場所の移行](docs/vercel.md)

![大手町駅の森のプラザ、東京駅の京葉線連絡通路、日比谷駅の改札と乗換階段](docs/station-preview.jpg)

**ベータ版の検証**　分岐・階・向き・距離・帰路を先に確認します。[3駅とPLATEAUの比較結果](scripts/audit/station-alignment.md) は `npm run stations:check` で再計算できます。実際の駅での経路案内には使えません。

**座標照合**　[PLATEAUの床データ・室番号・再現手順](data/plateau/README.md) を参照。リポジトリ直下で `npm run plateau:check` を実行すると、地上と地下のデータをオフラインで確認できます。

東京駅周辺の歩行者向け3D街歩き。国土交通省 Project PLATEAU の千代田区2025年度版の建物・道路を利用する。外装、店舗、内装には推定を含む。現在地は仮想空間の座標で、実際のGPSやライブ交通は使用しない。WebGL 2 が使えない環境では Canvas 2D で描画する。

- 右上の虫眼鏡か `/` キーで行き先を検索できる。駅・改札・地下通路・建物・店舗を日本語か英語で探し、Enter か候補のタップで移動する。候補の英語は訳文ではなく、名称に含まれる用語の対訳（client/ui/glossary.js）。
- 検索結果の「案内」を押すと、現在地から歩く経路を床の青い線で示し、上部のカードに次の曲がり角・改札・階段と残り距離を出す。場面をまたぐ計画は各場面のリンクから立て、場面内の線はその場面の当たり判定で計算する。URL に `?guide=keiyoB4` のように付けると開いた直後から案内し、`&auto=1` を足すと案内が自分で歩く（キーかスティックの操作で止まる）。案内は模型内の経路で、現地の経路案内には使えない。
- 紹介ページは /keiyo.html。日本語が既定で、右上で英語に切り替えられる（`?lang=en` でも指定でき、選択はブラウザに保存）。京葉線の乗り換えを自動歩行で埋め込み、予約ボタンの先は `PREORDER_URL` の1か所で指定する（空のままなら無料の案内に向く）。
- 地名かメニューから地図を開く。地図タップで近くの歩道に移り、同じ向きのリンクをコピーできる。ストリートビューは別画面で近くの撮影位置を開く。
- 方向キーまたは WASD、Q・E か横ドラッグ、スマートフォンではスティックと横スワイプを使う。上下ドラッグか I・K で見上げ・見下ろし、H で水平に戻す。上下方向の反転・固定、視野と速度はメニューで選択。既定は 3.45 m/s、Shift を押す間は 6.4 m/s。C で目線と2種の追従視点を切り替える。F または画面の入口ボタンで4施設の1階に出入りできる。
- #club は日本工業倶楽部会館、#otemachi は大手町ビル、#forum は東京国際フォーラム、#kaikan は東京會舘、#fire は丸の内消防署、#taxi は行幸通り。#meiji は明治安田ヴィレッジの北口で、#startup と #escalator はその右手、北側のX字エスカレーターは #escalatorside、通路を直進した位置が #passage。#atrium はガラス屋根の東西アトリウム、#express は仲通りから左手にある3F直通。B2の通り抜けは #yasudaDoor から。北口のロビーからはX字エスカレーターでB1へ、アトリウムの直通エスカレーターで3Fへ乗り継げる（[下記](#明治安田ヴィレッジの-b11f3f)）。2Fは未実装。
- #station は東京駅、#nakadori は丸の内仲通りビル、#walk は丸仲WALK、#forest は大手町の森、#garden は三菱一号館美術館の中庭。#kitte、#maru、#palace、#hoshinoya は玄関前で、末尾に -lobby を付けると1階を開く。
- #villageWest は日比谷通り側、#seimeikan は明治生命館、#atriumReverse は西口方向、#moatFront は皇居の石垣。#brick はブリックスクエアの時計、#glassPlaza は国際フォーラムのガラス棟。#kaneko は仲通りビルの店頭。
- #maruNear は東京駅側から丸ビルに向く。前進して館内へ入り、後退で戻れる。#niju3 と #niju1 は二重橋前駅の3・1番出口。階段前で歩くか F を押すと、地下通路へ切り替わる。#niju3-lobby から南へ進み、黄色の1番出口案内を東に曲がると地上に戻れる。地下は概略の再現で、現地の案内には使えない。
- #niju5 から5a・5bの階段を経由し、三菱商事ビル地下の #mcB1、丸ビル地下の #maruB1、丸ビル1階へ進める。#nijuHall は改札外。#nijuGate と #nijuSouthGate の改札から階段に進むと #nijuPlatform のホーム階へ移れる。列車の運行はない。
- #mcHibiya と #mc231a は三菱商事ビルの西と東、#nykHibiya は郵船ビル、#parkSouthEast は丸の内パークビル、#tokiaWide は東京ビル西側。#finAvenue は大手町仲通りの金融街、#parkDoor は大手町パークビル、#oneForest は三井物産ビルと Otemachi One の西庭。
- [大丸有の建物一覧](client/buildings.html) は起動後の /buildings.html で開く。初期表示は個別外観が未完の物件。名称や住所で絞り込み、対応する地物と資料を確認できる。建物一覧と収録した PLATEAU 全地物の2種類の CSV を出力できる。

## ベータ版の駅を歩く

上のベータ版 URL の末尾に下記の `#` から始まる文字列を付けます。改札の通過には画面のボタンか F キーを使います。

| 場所 | 最初の視点 | 進み方と再現範囲 |
| --- | --- | --- |
| [東京駅から丸の内オアゾ](docs/oazo-link.md) | `#oazoNorth`、`#oazoArcade`、`#oazoMetro` | 地下北口側からオアゾ B1 の商業通路を通り、大手町駅の東西線側に下ります。 |
| [大手町駅から JA ビル](docs/north-connections.md)・[よいまち](docs/yoimachi.md) | `#oteC2Passage`、`#oteJA`、`#oteC6a`、`#oteTullys` | C2b 方面は JA ビルの地下入口、C6a 方面は大手町パークビルディングのタリーズ前まで歩けます。 |
| [丸の内北口ビルと周辺](docs/oazo-skyline.md) | `#oazoKitaguchi`、`#oazoPilotis` | 地上の線路側から列柱の間を通り、ガラスの入口前へ。 |
| [大手町駅](scripts/audit/otemachi-station.md) | `#oteM18Platform`、`#oteArt`、`#oteAtmTurn`、`#oteWestPlatform`、`#oteGarden` | 丸ノ内線1番線から OOTEMORI 地下2階を経て東西線西改札と3・4番線へ。ホームは階段付近のみで、改札や通路の一部は推定です。森のプラザのBエスカレーターでB1へ上がれます。1階への接続は未実装です。 |
| [東京駅の改札内](scripts/audit/keiyo-transfer.md) | `#stationNorth`、`#stationCentral`、`#southDome` | 南通路を東へ進み、八重洲南口手前で右折。動く歩道3区間の先で下り、B2からB3を通って京葉線の両ホームへ。 |
| [日比谷駅](scripts/audit/hibiya-station.md) | `#in/niju3/0/336/3.14159/0`、`#hibiyaFork`、`#hibiyaC09` | 三田線・有楽町線の改札前から日比谷線・千代田線の改札方面へ。出口B1・B2、A6・A7・A8・A10方面は地下の途中までです。 |

## 東京駅を歩く

- 改札内1F（南通路、京葉線連絡通路の東半分、北通路・中央通路）は下がり天井と広告枠、黒い案内帯、壁に食い込む売店、新幹線のりかえ口（北通路東端と南通路に JR東日本の緑、中央通路東端と南通路に JR東海の青、JR東海側は御影石の段を上がった先）で作り込んである。のりかえ口は改札機の手前で止まり、新幹線の改札内には入れない。売店名・間口・設備の位置は推定（[資料](scripts/audit/station-finish.md)）。
- 改札内B1はグランスタ東京（#granstaGate、#granstaDeli、#ginnosuzu、#granstaSweets、#squareZero、#granstaNorthGate）。丸の内地下中央口の改札を入った先がデリゾーン、東端が銀の鈴、北へ上がる通路の先がスクエア ゼロと丸の内地下北口。南通路と中央通路（#granstaUp の列）へはエスカレーターに乗って上がれる。店の並び・通路の長さ・エスカレーターの位置は推定（[資料](scripts/audit/gransta-b1.md)、[下記](#東京駅-改札内-b1グランスタ東京)）。
- #stationDoor のアーチを東へ進むと #southDome。南改札へ進んでボタンか F を押すと #jrSouth の南通路。地上の在来線ホームには上がれません。京葉線へは南通路から進めます。ドームの西側に戻り左右で駅前、直進で地下へ。
- #tokyoSouth は動輪の広場。北で #tokyoB1 の丸の内地下中央口、西で丸ノ内線の #tokyoMetro、丸ビル方面へ。南へ下り、右手の出口12を過ぎて #artReturn で左折すると #keiyoGate。京葉線は #keiyoB3、#keiyoB4 まで。
- #kitteSide は旧郵便局の斜めの面、#stationEnd は反対の歩道から見る駅舎、#hatobus は営業所とバス。#tokiaRail と #jpMorgan は東京ビルの東面。会社への受付経路は未確認。
- #maruWest と #maruSouth の地上入口は #maru-lobby へ。吹き抜けの #maruCube から #maruF2 の踊り場で横に乗り継いで #maru3 に上がれる。#maruDown と #maruStairs はB1へ。#maruJR から東京駅、#mcDoor と #jackpot は二重橋前へ続く通路沿い。
- 「視点をコピー」で屋内の階、現在地、向きを含むリンクを共有できる。南部の連絡通路は階段を歩いて上下する。駅や館の一部では場面が切り替わる。距離、改札の配置、通行規制や開放時間は現地の案内を優先。

## 京葉地下丸の内口から歩く

- #keiyoOut で改札を背にしたとき、左が4番の東京国際フォーラム（#forumB1、地上は #forumSteps）、すぐ右が11番の東京ビル TOKIA方面（#tokiaLink、地上は #tokia11）。旧リンク #tokia7 も互換性のため11番方面の同じ視点を開く。
- 明治安田方面へは正面に進み、#artRoad の分岐で右折する。#parkTurn で左の赤レンガの出口12から上がり、スターバックスの先で左、すぐ右へ。ローソンとまんてん鮨を右に見て、突き当たりを右折。#parkDown から下り、#parkLanding で左に曲がると #yasudaDoor を経て二重橋前駅3番側に出る。
- 逆に明治安田から #parkFork へ戻ると、左が出口12、右の下りが新東京ビル・丸の内二重橋ビル方面。#babasaki で京葉線は左。直進して上がり、#shinTokyo で右折して仲通りの下を抜けると #nijuSquare。#nijuLift のEV前から #nijuB5 を下ると日比谷通りの駅通路（#nijuB5Metro）に出る。B5は出口番号。EVの乗降と各社の受付までは再現していない。
- 地下の案内図では建物の輪郭に通路と現在地を重ねる。「周辺を拡大」「地下全体を見る」「標準に戻す」の順に切り替えられる。階や進行方向はモデル上のもの。現地の通行可否と所要時間は保証しない。

## 丸ビルと地下通路

- #maruBeams はビームス ハウスと階段。#maruSteps から前進するとB1を経て #maruB2 の階段ホールへ。#maruInner の奥に #maruEscalator と #maruOffice がある。店舗内の専用設備や4F以上、駐車場内は再現していない。
- 丸ビル1〜3階と二重橋前駅からの改札外通路ではメニューを開くと現在地の案内図を表示。ボタンで地上図へ切り替えられる。
- #nijuHall から北は #otemachiMita、途中の #niju7 で東へ階段を上がると #gyoko を通り #tokyoB1 に合流する。南へ進むと #hibiyaMita、手前を東へ曲がると #yurakuchoY の改札前。戻りも徒歩で通れる。駅間距離、階段・階層、地下接続部は概略。
- #yurakuchoEast、#kotsuGarage、#yurakuchoOverpass は東京交通会館北側から外堀通りへの経路。
- #maruRoad と #forestRoad は屋外画像の座標と方位に合わせた比較位置。撮影点と建物のずれが残るため、正面を見るには #maruFacing を使用。該当区域の外部リンクは撮影年月と方位を表示し、近傍の屋内へ移らないようパノラマIDだけを指定。画像が開けなければ併記した地図を利用する。

## 開発と検証

Node.js 24 を使います。リポジトリ直下で次のコマンドを実行し、[ローカルのベータ版](http://127.0.0.1:4173/) を開きます。ビルドと検証をまとめて実行する場合は `npm run build:vercel` を使えます。

```sh
npm run build
npm run validate
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist-vercel
```

`npm test` は地図・経路・人物・歩行カメラ・保存APIを検査します。`npm run dev` は Worker を使う開発用サーバーです。Vercel 版の保存と再開は上の静的サーバーで確認します。外観の比較と修正の手順は [scripts/audit](scripts/audit/README.md)、参考画像台帳・視覚品質の目標は [品質評価](scripts/audit/visual-quality.md)（`npm run visual:coverage`）、駅構内を現地写真と同一視点で比較する手順は [駅構内のループ](scripts/audit/station-loop.md)、地下の曲がり角と階移動の照合は [地下動線の手順書](scripts/audit/underground.md)、地理データの加工と出典は [scripts/plateau](scripts/plateau/README.md) を参照。

| 場所 | 担当 |
| --- | --- |
| client/game.js | 歩行、入力、シーン、カメラ |
| client/world/realLayout.js、walkViews.js | 道路と街区、視点と緯度経度 |
| client/world/realCity.js、plateauTowers.js | 建物の統合と専用の外観 |
| client/world/avenue.js、realStreets.js | 舗装、街路樹、信号、街路標識 |
| client/world/interiors.js | 4施設の1階と家具の衝突 |
| client/world/villageLayout.js、villageLevels.js、villageFloors.js | 明治安田ヴィレッジの B1・1F・3F、敷居とエスカレーターの継ぎ目、搬送と踏段の動き |
| client/world/granstaLayout.js、granstaLevels.js、granstaB1.js、client/ui/granstaMap.js | グランスタ東京 B1（改札内）の区画と改札線、1Fへのエスカレーター2組の継ぎ目、店舗・銀の鈴・スクエア ゼロ、案内図 |
| client/world/stationFinish.js | 東京駅改札内の共通部品：下がり天井とライン照明、広告枠、黒い案内帯、出口標識、売店の凹み、新幹線のりかえ口 |
| client/world/southFrame.js、southDistrict.js | 地下南部の共通座標、床の高さ、出入口と歩行範囲 |
| client/sim/undergroundAtlas.js、client/ui/parkMap.js | 地下の位置・方位を街区に合わせ、案内図を描画 |
| client/sim/realTraffic.js | 通過車両、歩行者、交差点 |
| client/ui/realnav.js | 北を上にした地図とタップ選択 |
| client/ui/search.js、glossary.js、menuEntries.js | 行き先検索の索引・日英の用語対訳・メニュー項目のラベル |
| client/sim/route.js、client/world/ribbon.js | 案内の経路探索（場面間の Dijkstra と場面内の格子 A*）と床の案内線 |
| client/render/cpu.js | WebGL 2 非対応時の描画 |
| scripts/build-vercel.mjs、scripts/vercel-progress.js | Vercel 版の生成とブラウザ内の保存・復元 |
| client/data/progress.js、worker/index.js | ChatGPT Sites 版の保存・復元と利用者ごとの分離 |

街区のローカル座標は東が +X、南が +Z、北から時計回りに14度傾いている。Vercel 版は静的ファイルのみを配信し、保存にはブラウザの localStorage を使う。ChatGPT Sites 版では配信に Worker、記録に D1 の DB バインディングを使う。/api/plateau の GET と PUT で1人1枠の位置・向き・室内を保存し、競合時は HTTP 409 を返す。旧データは読み込み互換を維持し、運転中の記録は近くの歩道へ復元する。端末用の識別キーをURLやログに含めない。SQLの追加は drizzle 以下で既存の番号に続ける。

Three.js のライセンスは client/lib/THREE-LICENSE.txt に収録。

### 建物の現在地と階の照合

丸ビルではメニューからB2〜3Fの階を切り替えられる。矢印は現在地と視線、別の階に出る十字は同じ平面位置を示す。見ている階を変えても歩行者は移動しない。B1からは地下全体の地図も開ける。形状・床標高・乗り場の配置は推定。[他の施設での座標合わせと丸ビルの検証結果](scripts/audit/survey.md) を参照。

## 明治安田ヴィレッジの B1・1F・3F

- 北口通路からロビー（#yasudaLobby）に入ると、X字エスカレーターの北側の列（#yasudaDown）でB1へ下り、南側の列（#yasudaUp）で1Fへ戻れる。乗り口に立つと自動で進み、歩けば追い越せる。2Fへ上がる2列には乗れない。
- B1（#yasudaB1）はエレベーターホールから東へレストラン通路（#yasudaB1Shops）、南へお手洗いと喫煙室、西へセンチュリーコートの入口と西ホール（#yasudaB1West）。西ホールの2列でB2の丸の内 FOOD HALL・二重橋前駅側へ下り、B2では低層棟エレベーターの西隣から上れる。B2との継ぎ目は地下案内図の同じ点に合わせてある。B2への階段と仲通り側の階段はロープで閉じている。
- アトリウムの直通エスカレーター（#yasudaExpress、街路側は #villageExpress）は北側の列で3Fの踊り場へ上がる。扉の先がオフィスロビー（#yasuda3F、#yasudaLounge）で、東の壁にナチュラルローソンとカフェ・ド・クリエ、西の壁に歯科とビューティーサロン。入館ゲートから先には進めない。南側の列（#yasuda3FDown）で1Fへ下りる。
- 3つの階（#village1、#villageB1、#village3）は地上と同じ街区座標で、ロビーの敷居（#villageLobby、#villageSide）とエスカレーターの中間で当たり判定だけが切り替わる。メニューの案内図に現在地と乗り口を表示する。店舗の並び、階高、踏段と手すりの寸法は推定。資料と再検査の手順は [scripts/audit/village.md](scripts/audit/village.md)。

## 東京駅 改札内 B1（グランスタ東京）

- 丸の内地下中央口（#tokyoB1 のJR改札の東）から東へ進むと #granstaGate でB1の改札内に入る。弁当と惣菜の店が両側に並ぶデリゾーン（#granstaDeli）を東へ抜けると、突き当たりが銀の鈴の待ち合わせ場所（#ginnosuzu）。八重洲地下中央口の改札は閉鎖中の飾りで、八重洲側には出られない。
- 銀の鈴から北へ、スイーツの店が並ぶ通路（#granstaSweets）を上がるとスクエア ゼロ（#squareZero）。北壁にステーション レストラン THE CENTRAL のレンガの正面、西の角にICカード専用のグランスタ地下北口（閉鎖中の飾り）。さらに北の連絡通路の先が丸の内地下北口の改札（#granstaNorthGate）で、ここを通ると改札外の地下広場（#stationNorthB1 の東端）に出る。改札外から入るときは地下広場の東端から東へ進む。
- 1Fへは2組のエスカレーターで上がる。デリゾーン東端の列は南通路（#jrSouth の中ほど）へ、スクエア ゼロ東端の列（#granstaUp）は中央通路（#stationConcourse の中ほど、中央のりかえ口の手前）へ出る。乗り口に立つと自動で進み、歩けば追い越せる。下りの列はそれぞれの1Fの乗り口から。
- B1は地上と同じ街区座標で、エスカレーターの中間と改札線で当たり判定だけが切り替わる。メニューの案内図は現在地の区画（デリゾーン・銀の鈴、スイーツ通路、スクエア ゼロ・丸の内地下北口）を切り替えて表示する。店の並び、通路の長さと幅、エスカレーターの位置、改札機の台数は公式フロアマップと動画の静止画からの推定。資料と再検査の手順は [scripts/audit/gransta-b1.md](scripts/audit/gransta-b1.md)。

## 丸の内仲通りの1階

- #mcNaka は三菱商事ビル、#mcPlaque は自動ドア前、#mc231a は右手の231 PLACE。執務室には入れません。
- #maruNaka から見て左が地下方面、右が丸ビル1階。#maruDown から前進すると南向きに下り、地下の歩道に続きます。
- #nykRolex は郵船ビルの旧サービス窓口の外観です。現在も看板があるかは未確認です。
- 建物一覧の /buildings.html?q=銀行 で所在地と確認できた階を検索できます。[調査と検査の手順](scripts/audit/storefronts.md) に沿って資料と現況を区別してください。

## GitHub での開発

最新の `main` から地点ごとのブランチを分け、検査した変更をプルリクエストで統合します。配信前に `main` の差分と Vercel の配信状況を確認し、並行作業の変更を取り込んで検査します。配信するのは `dist-vercel/` の中身です。β の識別子はクライアント内容の SHA-256 の先頭7桁で、Git のコミット番号とは別です。

通常の動作確認・更新は Vercel 版に一本化しました。ChatGPT Sites 版から保存場所を移す場合は [旧版からの移行手順](docs/vercel.md#旧版からの移行) を参照してください。`.openai/hosting.json` はテンプレートです。プロジェクトIDや認証情報、保存記録をリポジトリに追加しないでください。

通常の起動とビルドには追加の npm パッケージは不要です。静止画比較をするときのみ npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100 を使用します。

Kiro でこのフォルダを開く場合は .kiro/steering/project.md と scripts/audit/issues.json を参照し、担当地点ごとのブランチで作業してください。

マージ前に `npm test`、`npm run test:mobile-scene`、`npm run plateau:check`、`npm run build`、`npm run validate` を実行します。先頭の画像は `node --expose-gc scripts/audit/station-preview.mjs docs/station-preview.jpg` で再描画できます。画像は自作の3DモデルをCPUで描いたもので、地図サービスや施設の写真は含みません。
