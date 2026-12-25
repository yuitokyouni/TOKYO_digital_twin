# Digital Twin Tokyo のベータ版を検証する

[ベータ版（Vercel）](https://tokyo-digital-twin.vercel.app/) が通常の確認先です。閲覧にはプロジェクトへのアクセス権が必要です。ローカルのビルドにアカウントや API キーは不要です。

## ローカルで確認する

リポジトリ直下で実行します。検証環境は Node.js 24 です。最後のコマンドは Python 3 を使うローカルサーバーの例です。

```sh
npm run build
npm run validate
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist-vercel
```

1. [京葉線のりば B2](http://127.0.0.1:4173/#in/jrSouth/137.45/264.8/0.015/0.09) を開き、メニューで「この場所を保存」を押します。
2. 同じブラウザで [大手町駅 D6 側](http://127.0.0.1:4173/#oteD6Side) を開いて再読み込みし、「続きから歩く」で京葉線のりば B2 に戻れるか確認します。
3. [建物一覧](http://127.0.0.1:4173/buildings.html?q=PwC) と地図の「視点をコピー」も確認します。地図の版番号は静的版のビルドログと比較します。保存処理が異なるため、同じコミットでも Sites 版とは番号が変わります。

静的版は `localStorage` に1か所だけ保存します。同じブラウザでも URL のドメインが変われば保存先が分かれます。ストレージの書き込みができない場合は、ページを開いている間だけ今回の記録を使えます。ChatGPT ログインとクラウド同期はありません。

## 旧版からの移行

通常の動作確認と更新は Vercel 版で行います。保存場所を移す場合だけ [旧 ChatGPT Sites 版](https://otemachi-drive-tokyo.yhase0826.chatgpt.site/) を開き、「視点をコピー」を押し、リンクの `#` から後ろだけを静的版のトップページの URL に付けます。場所を確認してから静的版で保存してください。

## マージ後の配信

1. GitHub の `main` と検査したコミットを照合します。マージだけでは Vercel 版は更新されません。
2. [Vercel Authentication](https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication) の保護範囲が本番ドメインを含む `All Deployments` であることを確認します。`noindex` は検索エンジン用の指定です。
3. リポジトリ直下の [vercel.json](../vercel.json) を使います。Framework Preset は Other、ビルドは `npm run build:vercel`（上のビルドと検証を順番に実行）、出力は `dist-vercel` です。環境変数は不要です。公開ディレクトリにリポジトリ本体や Worker 用の `dist` を指定しないでください。
4. 配信後、常用 URL と個別のデプロイ URL で権限のない閲覧者が入れないことを確認します。アクセス権のあるアカウントで地図上部の β 識別子をビルドログと照合し、上の3項目を再検査します。

## 旧版を再現する場合

従来の Worker と保存 API を検証するときは `npm run build:sites && npm run validate:sites` を使います。出力は `dist/` です。ローカルの `npm run dev` はこちらの保存方式を使います。いずれのコマンドも外部への配信は行いません。
