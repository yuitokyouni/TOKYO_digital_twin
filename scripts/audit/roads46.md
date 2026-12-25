# 日比谷通りの信号、中央分離帯、標識

提供写真を目視で照合し、灯器の筐体、庇、支柱、標識の文字と図柄、草を自作。Google 画像の自動取得・転載なし。道路は既存の PLATEAU グリッドに従う。柱の設置点・寸法、草種・密度、矢印角度は推定。実際の経路案内には使わない。

| 画角 | 確認できた内容 | 模型上の判断 |
|---|---|---|
| `#wadakuraRoutes` | [関東地方整備局の交差点一覧 2番](https://www.ktr.mlit.go.jp/ktr_content/content/000926461.pdf#page=2)で和田倉門は国道1号・日比谷通り。[大丸有マップ](https://www.tokyo-omy-council.jp/map-on/map_point_02/04_07.html)で行幸通りは都道404号。 | 添付の交差点、地下階段、2段の標識から和田倉門側の歩道を選んだ。柱は (-203.77, -67.42) 。2023年度の Room 504（Stairs 5、2461009）の上端付近。D1との対応は推定で、開口・地下動線の追加や変更なし。 |
| `#kandabashiGuide` | [首都高・神田橋](https://www.shutoko.jp/driving/route/entrance-exit/kandabashi/)でETC専用入口、[三井住友銀行の資料](https://www.smbc.co.jp/news/pdf/j20150703_01.pdf)で東館の位置を確認。 | 写真で右手に黒い低層部、その奥に縦長の石柱が見える。銀行会館から東館を望む北行車線と推定し中央分離帯 (-221.40, -250.00) から張り出した。600m は写真の表記で、ランプの新設や入口までの距離の計測はしていない。 |
| `#hibiyaMedian` | 分離帯ポリゴンと横断歩道・待機域を照合。 | 横断部、短い島、標識根元を避ける。PC は8,232地点に各2枚、スマホは4,135地点に各1枚の草。草の衝突判定は追加しない。 |
| `#wadakuraHead` | D3付近を含む既存の信号柱、停止線と2方向の点灯周期を維持。 | 写真に合わせて薄い灯器、円形レンズ、庇、背面の金具、支持腕を立体化。WebGL標準画質でLEDの粒を描き、CPU・軽量画質では単色レンズ。 |

従来の汎用大型案内板4枚を撤去。追加した2本の柱には当たり判定あり。

## 再確認

- `node tests/wadakura.mjs` で信号柱、横断口、道路標識、草の配置と軽量版の密度を確認。`node tests/mobileCompare.mjs` で地上の衝突判定4,330件の座標と寸法が両画質で一致。
- `node scripts/audit/render.mjs --routes --out /tmp/roads46 wadakuraHead hibiyaMedian kandabashiGuide wadakuraRoutes wadakuraD3 wadakuraPolice` で地上の経路と6画角の足元を検査。旧版と比較する際は `--source` に旧版のディレクトリを指定し、両方で同じ `--views` JSON を使う。今回は各ビューの `eye` を1.58mで固定。
