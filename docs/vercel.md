# Digital Twin Tokyo を Vercel 向けにビルドする

この手順では手元に静的ファイルを作成します。Vercel のアカウントや API キーは不要です。既存の ChatGPT Sites 版は引き続き `npm run build` で生成できます。

## ローカルで確認する

リポジトリ直下で実行します。検証環境は Node.js 24 です。最後のコマンドは Python 3 を使うローカルサーバーの例です。

```sh
npm run build:vercel
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist-vercel
```

1. [京葉線のりば B2](http://127.0.0.1:4173/#in/jrSouth/137.45/264.8/0.015/0.09) を開き、メニューで「この場所を保存」を押します。
2. 同じブラウザで [大手町駅 D6 側](http://127.0.0.1:4173/#oteD6Side) を開いて再読み込みし、「続きから歩く」で京葉線のりば B2 に戻れるか確認します。
3. [建物一覧](http://127.0.0.1:4173/buildings.html?q=PwC) と地図の「視点をコピー」も確認します。地図の版番号は静的版のビルドログと比較します。保存処理が異なるため、同じコミットでも Sites 版とは番号が変わります。

静的版は `localStorage` に1か所だけ保存します。同じブラウザでも URL のドメインが変われば保存先が分かれます。ストレージの書き込みができない場合は、ページを開いている間だけ今回の記録を使えます。ChatGPT ログインとクラウド同期はありません。

既存のベータ版から場所を移すには、元の画面で「視点をコピー」を押し、リンクの `#` から後ろだけを静的版のトップページの URL に付けます。場所を確認してから静的版で保存してください。

## 初回デプロイ前の確認

- 準備ブランチ `prep/vercel-static-beta` では [Git 経由の自動デプロイ](https://vercel.com/docs/project-configuration/git-configuration) を無効にしています。他のブランチや手動デプロイには適用されません。
- 限定テストの場合は、最初のビルドを配信する前に [Vercel Authentication](https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication) の保護範囲に本番ドメインを含めます。検索エンジン向けの `noindex` だけでは閲覧者を制限できません。
- 配信する版に `vercel.json` が含まれることを確認します。ルートは `./`、Framework Preset は Other、ビルドは `npm run build:vercel`、出力は `dist-vercel` です。リポジトリ全体や既存の Worker 用の `dist` は配信しません。環境変数は不要です。
- 配信後は未ログインのウィンドウから本番ドメインとプレビュー URL の両方で閲覧制限を確認し、許可したアカウントで上の3項目を再検査します。
