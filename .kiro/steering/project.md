# Digital Twin Tokyo

夏の大手町・丸の内を徒歩で巡る。運転・得点・競争は入れない。最初に README.md と scripts/audit/README.md、scripts/audit/issues.json を読む。Node.js 24 で npm run dev を使う。

- 変更は地点ごとに別ブランチに分ける。候補の公式写真や図面、PLATEAU の建物 ID、同じ方向の描画を照合する。Google の写真を収集・転載しない。資料画像・秘密情報・実際の保存データをコミットしない。
- 生成済みの地理データの上に client/world の個別モデルを設ける。外観を直したら入口と当たり判定も確認。明治安田ヴィレッジの北口からは低い通路の先で吹き抜けが開く。
- npm test、npm run build、npm run validate、git diff --check と同一視点での比較を行う。別担当が歩行を再確認する。推定・未確認箇所、再現用のリンクと結果を案件表に残す。
- 公開は競合を確認した担当者が行う。外部の作業コピーから本番へ自動反映しない。
