# Luna Catch! 🌙

[**ブラウザで遊ぶ**](https://garashia.github.io/luna-catch/) · [工房を開く](https://garashia.github.io/luna-catch/?v=4#studio) · [ドールの造形と生成コード](DOLLS.md) · [物理演算と実機の資料](PHYSICS.md)

月と星のクレーンに、オリジナルドールが8体。Mazat で顔や服を作り替え、狙った姿でキャッチできます。獲得後のドールはコレクションで回して鑑賞できます。

![ももね、そらみ、みつ、すみれ、しずく、こべに、こはく、るり](assets/lineup.webp)

## 遊び方

1. ガラスの中のドール、または操作盤の点を選ぶと、アームがその場所へ移動します。レバーやキーでも自由に動かせます。
2. 操作盤の水色の照準を見ながら奥行きを調整します。ピンクが手前、青が奥の列です。縦画面ではアームに合わせて視点が左右に動きます。
3. アームが落ち着いたら **CATCH**。つかむ位置がずれると、持ち上げてから途中で手を離すこともあります。
4. 左手前の取り出し口に落ちると獲得。何回でも無料で遊べます。

| 操作 | マウス・タッチ | キーボード |
| --- | --- | --- |
| 前後左右に移動 | レバーやガラス面をドラッグ | 矢印キー、WASD |
| つかむ | 黄色い CATCH | スペース |
| 正面と斜め上を切り替え | 視点変更 | C |
| 工房・遊び方などを閉じる | × | Esc |

## ドール工房

1. **ドール工房** で配置を選びます。上段が手前、下段が奥の景品です。ドラッグで回転、顔アップで拡大できます。
2. **Mazat で編集** を押すと、その子の編集用プロジェクトが日本語版の [Mazat](mazat/README.md) で開きます。瞳、目尻、髪型、体型、衣装や配色を変更できます。ゼロから作るには **＋ 新規** を選びます。
3. エディタの **景品にする** でプレビューに戻ります。Chibi 体型はクレーンに合わせてゲーム内でさらに頭身を縮め、腕を下げたポーズで表示します。VRMファイル自体の体型は変えません。
4. 工房の **このドールを景品にする** を押すと選択中の1枠に保存されます。他の枠の未確定の変更は工房を閉じると消えます。**初期の姿に戻す** で元の景品に戻せます。

**編集には WebGL 2 と通信が必要です。** 初回は髪や衣装など、選択した素材を GitHub の Mazat リポジトリから読み込みます。「ももね」の初回編集で約29 MBを取得しました。ブラウザキャッシュや選んだ素材によって変わります。ゲーム本体と8体の景品はこのサイトから配信します。

### 持ち込みと保存

- **編集データを保存** で Mazat の `.avatar.json` を取得できます。工房の **ファイルを開く** から再編集できます。Mazat 内の **VRM出力** ではリグ付きの VRM 1.0 を書き出せます。
- VRoid Studio などの `.vrm` やバイナリ形式の `.glb` は完成モデルとして直接読み込めます。顔や服の再編集には、作成に使ったエディタのプロジェクトを保管してください。VRM 0.x と 1.0 に対応し、ファイルは各32 MiBまで、画像は内蔵の PNG・JPEG のみです。外部ファイル参照、Draco、Meshopt、KTX2、アニメーションの再生には対応していません。
- 持ち込むモデルは自分が使用できるものを選んでください。取り込んだファイルはこのブラウザの IndexedDB に、配置・獲得履歴と音設定は localStorage に保存します。サーバーへのモデル送信や端末間同期は行いません。サイトデータを消すと記録も消えます。
- カウンターは獲得済みの枠数です。獲得済みのドールは、景品を入れ替えたあともコレクションに残ります。以前の工房で保存した ZIP・設定 JSON と獲得履歴は旧モデルで表示します。旧設定を Mazat の編集形式に自動変換する機能はありません。

## 技術構成

| ファイル | 内容 |
| --- | --- |
| [Mazat](mazat/) · [連携](src/mazat-bridge.js) | 既存のエディタを同一オリジンのフレームで開き、プロジェクトとVRMを受け渡す |
| [景品](src/figures.js) · [保存](src/prize-store.js) | 景品データの共有・読み込みと端末内の保存 |
| [モデル読込](src/prize-load.js) · [頭身](src/chibi.js) · [質感](src/figure-paint.js) | three-vrm と GLTFLoader でポーズを固定し、筐体に合わせたサイズと半光沢の素材を設定 |
| [ベイク](tests/bake-prizes.cjs) · [復元](src/prize-stock.js) | 起動時の通信量を減らすため、8体の静止形状とテクスチャを軽量化 |
| [studio.js](src/studio.js) | 景品枠の選択、回転プレビュー、コレクション |
| [scene.js](src/scene.js) · [claw.js](src/claw.js) | トゥーン調の筐体とアーム、伸縮するコイル、星空の背面パネル、ボールプール、カメラ |
| [panel.js](src/panel.js) | 操作盤専用の光源とカメラ、環境マップ、クリアコート、金属リング、照準画面 |
| [physics.js](src/physics.js) | Ammo.js 版 Bullet。接触点と保持力の上限、つり下げ部の揺れ、獲得判定、補充 |
| [audio.js](src/audio.js) | Web Audio で合成するモーター音、操作音、獲得ジングル |
| [main.js](src/main.js) | ゲーム進行、タッチ・キー入力、保存 |

造形やプリントの参考資料は [ドール制作ノート](DOLLS.md)、実機の動作や Bullet の参考資料は [物理演算ノート](PHYSICS.md) にまとめています。髪・耳・飾りと布は見た目のための形状です。物理演算では頭・胴・足を球で近似するため、飾りと爪が重なって見える場合があります。

描画の参考にした Three.js の資料は [MeshToonMaterial](https://threejs.org/docs/pages/MeshToonMaterial.html)、[MeshPhysicalMaterial](https://threejs.org/docs/pages/MeshPhysicalMaterial.html)、[物理と描画の同期](https://threejs.org/manual/pages/physics.html) です。

## ローカル起動

WebAssembly、ES モジュール、import map に対応するブラウザを使用します。WebGL 2 が有効なら、筐体、ドール、操作盤すべてをリアルタイムに3D描画します。ゲームの起動にビルドは不要です。ルートで以下を実行し、[ローカル版](http://127.0.0.1:8060/)を開いてください。ファイルを直接開くとモジュールや WASM が読み込めない場合があります。

```sh
python3 -m http.server 8060 --bind 127.0.0.1
```

### WebGL 2 を使えない場合

自動で [軽量表示](src/compact.js) に切り替わります。[CPU 描画](src/portrait.js) では[景品の形状とテクスチャ](src/prize-portrait.js)を使い、手元で生成した姿を回して見られます。筐体と操作盤はあらかじめ本作の 3D モデルから描画した素材を使用します。照明の映り込み、爪の開閉の中間状態、視点の切り替えを簡略化しています。どちらの表示でも同じ Bullet の物理演算で遊べます。

## テスト

Node.js 20 以降を推奨します。物理テストは配信する WASM をそのまま読み込み、8体連続獲得、空振り、途中落下、可動域、リセット、表示と爪先の当たり判定の一致を検査します。

```sh
npm ci
npm test
```

ブラウザテストは上記ローカルサーバーを起動した状態で別の端末から実行します。スマートフォン幅での景品選択、獲得、再読み込み、コレクション、音、空振り、照準画面の操作を確認します。

```sh
npx playwright install chromium
npm run test:browser
CPU=1 npm run test:browser
node tests/export.cjs
node tests/mazat.cjs
```

軽量表示用の素材は同じサーバーの起動中に `node tests/bake.cjs`、8体の一覧画像は `node tests/lineup.cjs` で再生成できます。

## 配信とライセンス

GitHub Pages の `main` ブランチ直下から配信します。サブパスでも動くように、配信ファイルのパスはすべて相対指定です。

| 同梱物 | 入手元とライセンス |
| --- | --- |
| Three.js r180、本体とアドオン5種 | [Three.js](https://github.com/mrdoob/three.js/tree/r180) · [MIT](vendor/three-LICENSE) |
| Mazat 1.1.0 · キャラクター編集と8体のベース素材 | [Maravilla Labs](https://github.com/maravillalabs/mazat) · [MIT と関連ライセンス](mazat/NOTICES.txt) |
| @pixiv/three-vrm 3.5.2 | [pixiv](https://github.com/pixiv/three-vrm) · [MIT](vendor/three-vrm-LICENSE) |
| Ammo.js、WebAssembly バイナリ | [Three.js r180 同梱版](https://github.com/mrdoob/three.js/tree/r180/examples/jsm/libs) · [zlib](vendor/ammo-LICENSE) |
| Culori 4.0.2 · 色の変換と調整 | [Culori](https://github.com/danburzo/culori) · [MIT](vendor/culori-LICENSE) |
| fflate 0.8.2 · ZIP書き出しと設定の読み戻し | [fflate](https://github.com/101arrowz/fflate) · [MIT](vendor/fflate-LICENSE) |
| Tween.js 25.0.0 · 正面への回転と獲得ポーズ | [Tween.js](https://github.com/tweenjs/tween.js) · [MIT](vendor/tween-LICENSE) |
| canvas-confetti 1.9.3 · 星や紙吹雪の演出 | [canvas-confetti](https://github.com/catdad/canvas-confetti) · [ISC](vendor/confetti-LICENSE) |
| Fredoka 700 ラテン文字 | [Fontsource](https://fontsource.org/fonts/fredoka) · [SIL OFL](assets/fredoka-LICENSE) |
| M PLUS Rounded 1c 800 日本語、画面用にサブセット化 | [Fontsource](https://fontsource.org/fonts/m-plus-rounded-1c) · [SIL OFL](assets/rounded-LICENSE) |
