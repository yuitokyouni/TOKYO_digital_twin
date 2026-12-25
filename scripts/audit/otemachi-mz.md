# 大手町駅の丸ノ内線・半蔵門線

## 位置の根拠

[東京メトロ構内立体図の2ページ目](https://www.tokyometro.jp/info/files/202611_otemachi_toilet_close.pdf)では丸ノ内線の東京寄りに大手町二丁目方面改札、池袋寄りに鎌倉橋方面改札がある。丸ノ内線のホームはB2、下で交差する半蔵門線のホームはB4。階名は交通事業者の表記に従う。ビル側は[大手町ビル店](https://www.marunouchi.com/tenants/6015/)の表記に従いB2とした。

- PLATEAU 2023 の室654では、南北の通路から東へ入る箇所の両端が模型の座標で (2.07, −553.97)、(2.26, −549.33) 付近。開口の中央に合わせた既存の大手町二丁目方面改札の推定位置 (5, −551.6) を維持した。この点はホーム中心を表さない。
- 同じコンコースの北側候補は室28。両端に階段111と676があり、室の南北範囲はおよそ −695 から −669。地図の細い点線は両路線の向きと上下関係を読めるようにした概略で、軌道の測量値・歩行経路・ホーム端ではない。鎌倉橋方面改札と半蔵門線ホームはこの区画の歩行範囲外。丸ノ内線は1番線の南端から大手町二丁目方面改札までを[乗換写真に基づき追加](otemachi-station.md)した。
- 室369の西下り階段は z ≈ −573 にある。[改札からビルへの写真](https://i-cure.store/ootemachi-biru-access/)と[スターバックス横の階段](https://medcare-tora.com/access/)を手掛かりにモデル化した上り階段とは別に扱う。改札を背にスターバックス、その右の上り階段、さらに右の水平通路の順。階段の幅・段数・高さ、店舗間口、廊下の奥行き、照明、広告・什器は推定。階段上と通路奥は途中までの再現。
- [半蔵門線10号車側から千代田線へ](https://norikaemap.com/otemachi/0705/)の区画は独立した改札内通路。別の動線である[7号車側の皇居方面改札](https://norikaemap.com/otemachi/0711/)と重ねない。絶対座標が未確定のため、地上図には載せずローカル平面図のみ表示する。エスカレーターは自動運転しない。

## 確認

- 改札正面は `#oteMarunouchi`、中央の柱は `#oteNicho`。背を向けた視点が `#oteStarbucks`、店頭が `#oteCoffeeFront`、階段の右側が `#oteBuilding`。
- 左折して千代田線に向かう改札内区画は `#oteZC`。改札外通路の `#oteKokyo`、`#oteHanzomon` は従来の位置に残る。
- 画像確認用のコマンドは以下。テストで改札・店頭への視線、経路の高低差、地図の表示、改札外と改札内の往復を確認する。

```sh
node scripts/audit/rail.mjs /tmp/ote-mz '^(oteMarunouchi|oteNicho|oteStarbucks|oteCoffeeFront|oteBuilding)$'
node scripts/audit/oteZC.mjs /tmp/ote-mz
node tests/rail.mjs
node tests/oteZC.mjs
```
