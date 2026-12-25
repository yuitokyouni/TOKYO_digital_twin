# KITTE 丸の内 1F–B1 接続（第27版）

## 確認資料・根拠（2026-12-24照合）

- [施設公式1F案内](https://marunouchi.jp-kitte.jp/shop/floor/floor-1f.jsp)、[平面図](https://marunouchi.jp-kitte.jp/shop/caimage/photo?id=6279&m=960&r=100)。JR東京駅側入口、アトリウム、地上の13ショップ、主エスカレーターとその右側の横向きの設備の位置を照合した。
- [施設公式B1案内](https://marunouchi.jp-kitte.jp/shop/floor/floor-b1f.jsp)、[平面図](https://marunouchi.jp-kitte.jp/shop/caimage/photo?id=6872&m=960&r=100)。JR東京駅側入口から入ると左側に東京シティアイ、右側にローソン。ラーメン店02–06は斜め方向に並び、中央の07区画を挟んで食堂が並ぶ。01、07、12は古い画像の店名ではなく現在の公式一覧を採用した。
- [東京シティアイ運営者の現地写真](https://www.jtbcom.co.jp/article/chiiki/948.html)、[JNTOの施設写真](https://www.jnto.go.jp/projects/regional-support/casestudy/3858.html)。駅前地下広場からの直接アクセス、白系の床と光天井、シティアイの開放的なガラス面、黒い格子天井、白い曲面受付を参考とした。
- [1Fアトリウム・テラス平面図](https://www.tokyocity-i.jp/wp-content/uploads/2024/10/fcfda07dc6f44b913c92e5cd4f88a885.pdf)。既存の吹き抜けと13店舗の並びを維持。
- 参考：ラーメン激戦区開業時の[報道写真](https://www.ryutsuu.biz/store/l030440.html)。白い床・照明、ガラス店頭、のれんと飲食カウンターのある通路の雰囲気に限り参照。写真・地図の画像データは実装／リポジトリへ転載していない。

## 座標、歩行、範囲

座標は既存PLATEAU外形の駅前入口 `kitteGate`、既存モデルの局所座標軸を利用。`kitteGrid(x,z)=kittePoint(2.8*x,-1.67+3.2*(z-11.6))`。縮尺2.8/3.2は圧縮モデルの暫定値で、地下の測量結果ではない。B1 JR側入口 (4.3,11.6) は地上グリッド (76.934365,131.265611)、入館側を向く局所yaw=0。東京駅アートロードの東側連絡口へ接続する。

- `#kitte-lobby` の (0,8.3) から右へ。1F横向きエスカレーター頭部 (5.20,7.50)、下部 (12.45,7.50)。高さ0から−3.6（推定）。2本の歩路はz=6.85,8.15。直進でx=13.40の下り終点を越えると `kitteB1` に移り、逆向きは同じ踊り場から1Fへ戻る。
- B1では (13.9,9.9) を通って (4.3,9.9) へ曲がり、(4.3,11.6) の開口を通過して東京駅へ。逆方向も接続。同じB1広場からラーメン激戦区と食堂通路を周回できる。
- テナント名と配置順は公式案内に基づくが、間口や看板意匠、店内設備、通路幅、エスカレーターの昇降方向と勾配は概略。上階へ向かう従来の設備は見た目のみ。B1店舗内部、案内所内部、東京ビル・有楽町方面口、地下B2以下は未実装。

## 再検査

```sh
node tests/kitteShops.mjs
node tests/kitteFloors.mjs
mkdir -p "$work/source"
git archive HEAD client | tar -x -C "$work/source" # 旧ソースに対して実行
node scripts/audit/kitte.mjs "$work/old" --before --source "$work/source"
node scripts/audit/kitte.mjs "$work/new"
```

旧版の保持された13店舗／アトリウムは同じ視点（entry, atrium）で描画。新階段の正面・片側からの見下ろし・下からの逆視点・着地後の案内、B1の駅出入り・シティアイ・店頭・逆階段を描画した。最初の画像では駅側開口と上り階段に屋外背景の青が露出し、情報センターが板状の面に見えた。これらを閉じた地下通路と受付の自作形状に修正。また1F階段の案内板を奥へ移し、BURDIGALAの既存看板との重なりを減らした。

旧1Fの2996点歩行検査、新しい階段・両レーン往復・駅側入口とB1食堂周回の3696点検査を通過。床下面を抜ける動線、手すり横断、旧上り設備の歩行を禁止。検査では地上と地下の接続先、保存・復元、および統合された実ブラウザの動作を別担当で確認する。
