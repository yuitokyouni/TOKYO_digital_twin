# Digital Twin Tokyo ｜ 大手町・丸の内を歩く

東京駅周辺の歩行者向け3D街歩き。国土交通省 Project PLATEAU の千代田区2025年度版の建物・道路を利用する。外装、店舗、内装には推定を含む。現在地は仮想空間の座標で、実際のGPSやライブ交通は使用しない。WebGL 2 が使えない環境では Canvas 2D で描画する。

- 地名かメニューから地図を開く。地図タップで近くの歩道に移り、同じ向きのリンクをコピーできる。ストリートビューは別画面で近くの撮影位置を開く。
- 方向キーまたは WASD、Q・E か横ドラッグ、スマートフォンではスティックと横スワイプを使う。上下操作は既定で固定。C で目線と2種の追従視点を切り替える。F または画面の入口ボタンで4施設の1階に出入りできる。
- #club は日本工業倶楽部会館、#otemachi は大手町ビル、#forum は東京国際フォーラム、#kaikan は東京會舘、#fire は丸の内消防署、#taxi は行幸通り。#meiji は明治安田ヴィレッジの北口で、#startup と #escalator はその右手、北側のX字エスカレーターは #escalatorside、通路を直進した位置が #passage。#atrium はガラス屋根の東西アトリウム、#express は仲通りから左手にある3F直通。ヴィレッジの上階・地下は未実装。
- #station は東京駅、#nakadori は丸の内仲通りビル、#walk は丸仲WALK、#forest は大手町の森、#garden は三菱一号館美術館の中庭。#kitte、#maru、#palace、#hoshinoya は玄関前で、末尾に -lobby を付けると1階を開く。
- #villageWest は日比谷通り側、#seimeikan は明治生命館、#atriumReverse は西口方向、#moatFront は皇居の石垣。#brick はブリックスクエアの時計、#glassPlaza は国際フォーラムのガラス棟。#kaneko は仲通りビルの店頭。
- #maruNear は東京駅側から丸ビルに向く。前進して館内へ入り、後退で戻れる。#niju3 と #niju1 は二重橋前駅の3・1番出口。階段前で歩くか F を押すと、地下通路へ切り替わる。#niju3-lobby から南端まで進むと1番出口に出られる。地下は概略の再現で、現地の案内には使えない。
- #niju5 から5a・5bの階段を経由し、三菱商事ビル地下の #mcB1、丸ビル地下の #maruB1、丸ビル1階へ進める。#nijuHall は改札外。#nijuGate と #nijuSouthGate の改札から階段に進むと #nijuPlatform のホーム階へ移れる。列車の運行はない。
- #mcHibiya と #mc231a は三菱商事ビルの西と東、#nykHibiya は郵船ビル、#parkSouthEast は丸の内パークビル、#tokiaWide は東京ビル西側。#finAvenue は大手町仲通りの金融街、#parkDoor は大手町パークビル、#oneForest は三井物産ビルと Otemachi One の西庭。
- [大丸有の建物一覧](client/buildings.html) は起動後の /buildings.html で開く。初期表示は個別外観が未完の物件。名称や住所で絞り込み、対応する地物と資料を確認できる。建物一覧と収録した PLATEAU 全地物の2種類の CSV を出力できる。

## 開発と検証

Node.js 24 を使う。npm run dev は開発用で、本番の保存データとは分離されている。npm test で地図・経路・人物・歩行カメラ・保存APIの検査、npm run build と npm run validate で配信物の生成と検査を行う。外観の比較と修正の手順は [scripts/audit](scripts/audit/README.md)、地理データの加工と出典は [scripts/plateau](scripts/plateau/README.md) を参照。

| 場所 | 担当 |
| --- | --- |
| client/game.js | 歩行、入力、シーン、カメラ |
| client/world/realLayout.js、walkViews.js | 道路と街区、視点と緯度経度 |
| client/world/realCity.js、plateauTowers.js | 建物の統合と専用の外観 |
| client/world/avenue.js、realStreets.js | 舗装、街路樹、信号、街路標識 |
| client/world/interiors.js | 4施設の1階と家具の衝突 |
| client/sim/realTraffic.js | 通過車両、歩行者、交差点 |
| client/ui/realnav.js | 北を上にした地図とタップ選択 |
| client/render/cpu.js | WebGL 2 非対応時の描画 |
| client/data/progress.js、worker/index.js | 位置の保存、復元、利用者ごとの分離 |

街区のローカル座標は東が +X、南が +Z、北から時計回りに14度傾いている。配信は Worker、記録は D1 の DB バインディングを使う。/api/plateau の GET と PUT で1人1枠の位置・向き・室内を保存し、競合時は HTTP 409 を返す。旧データは読み込み互換を維持し、運転中の記録は近くの歩道へ復元する。端末用の識別キーをURLやログに含めない。SQLの追加は drizzle 以下で既存の番号に続ける。

Three.js のライセンスは client/lib/THREE-LICENSE.txt に収録。

## GitHub での開発

[公開中の街歩き](https://otemachi-drive-tokyo.yhase0826.chatgpt.site/) とソースを分けて管理します。このリポジトリの .openai/hosting.json はテンプレートです。本番のプロジェクトIDや認証情報、保存記録を追加しないでください。GitHub への push で本番は更新されません。

Node.js 24 で npm run dev を実行し、表示されたローカル URL を開きます。通常の起動とビルドには追加の npm パッケージは不要です。静止画比較をするときのみ npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100 を使用します。

Kiro でこのフォルダを開く場合は .kiro/steering/project.md と scripts/audit/issues.json を参照し、担当地点ごとのブランチで作業してください。
