# Digital Twin Tokyo

開発の起点は GitHub の最新の `main`。ベータ版の確認先は [Vercel](https://tokyo-digital-twin.vercel.app/)。作業の前と統合の直前に差分を確認する。配信は手動で、統合済みの版を検査し、配信後に地図の β 識別子と照合する。閲覧制限を維持する。ChatGPT Sites 版は通常の確認・配信対象から外す。古い作業コピーで `main` を上書きしない。

ベータ版では、分岐の順序、改札の内外、階、向き、距離、逆方向の歩行を外観の調整より優先する。[3駅の照合](../../scripts/audit/station-alignment.md) と `npm run stations:check` で現状を確認する。模型内部で同じ座標を共有する接続点と、現地の位置の裏付けを区別する。

夏の大手町・丸の内を徒歩で巡る。運転・得点・競争は入れない。最初に README.md と scripts/audit/README.md、scripts/audit/issues.json を読む。Node.js 24 で `npm run build` と `npm run validate` を実行し、[静的版の確認手順](../../docs/vercel.md) に従う。`npm run dev` は Worker 向け。

- 変更は地点ごとに別ブランチに分ける。候補の公式写真や図面、PLATEAU の建物 ID、同じ方向の描画を照合する。Google の写真を収集・転載しない。資料画像・秘密情報・実際の保存データをコミットしない。
- 生成済みの地理データの上に client/world の個別モデルを設ける。外観を直したら入口と当たり判定も確認。明治安田ヴィレッジの北口からは低い通路の先で吹き抜けが開く。
- 地下は [照合手順と座標例](../../scripts/audit/underground.md) を読む。京葉地下丸の内口のすぐ右は11番（旧リンク #tokia7 も維持）。正面に進んで右折した先の左側が出口12。丸の内二重橋ビルのB5は日比谷通り側の出口。館ごとに進行方向と到着階を記録する。
- 南部の共通座標は client/world/southFrame.js、床と歩行判定は southDistrict.js、案内図への投影は client/sim/undergroundAtlas.js。地図用に別の経路を手描きせず、tests/underground.mjs と実際の往復歩行で位置・向き・接続を確認する。
- npm test、npm run build、npm run validate、git diff --check と同一視点での比較を行う。別担当が歩行を再確認する。推定・未確認箇所、再現用のリンクと結果を案件表に残す。
- 公開は競合を確認した担当者が行う。外部の作業コピーから本番へ自動反映しない。

- 1階は [店舗と入口の調査手順](../../scripts/audit/storefronts.md) に沿って営業時期、入居階、入口の通りと向きを照合する。案件表を更新し、storefronts の pair で同一視点の画像と歩行検査を別担当に渡す。
