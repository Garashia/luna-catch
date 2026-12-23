# Luna Catch! 🌙

[**ブラウザで遊ぶ**](https://garashia.github.io/luna-catch/) · [工房を開く](https://garashia.github.io/luna-catch/?v=3#studio) · [ドールの造形と生成コード](DOLLS.md) · [物理演算と実機の資料](PHYSICS.md)

月と星のクレーンに、オリジナルドールが8体。顔や服を作り替え、狙った姿でキャッチできます。獲得後のドールはコレクションで回して鑑賞できます。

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

上部の杖のボタンから開き、手前・奥の計8枠から変更先を選びます。プレビューは左右にドラッグして回せます。

- **表情** では8つの見本から選び、目の形、口、眉、チークを個別に変更できます。
- **微調整** では目の大きさ、間隔、高さ、口の高さ、瞳の光、瞳と肌の色を調整できます。「全身を見る」と「顔アップ」で表示を切り替えます。
- **ヘア** では髪型、前髪、髪飾り、髪色を選べます。
- **衣装** では服の形、ポーズ、メインの色とさし色を調整します。
- **配色・出力** では髪色をもとに、ミルキー、ベリー、夜空、レトロの4案を作ります。色見本は左から髪、瞳、服、差し色の順です。「配色を戻す」でこのタブを開いたときの配色に戻せます。
- 表情・ヘア・衣装のランダム生成は独立しています。「全体を戻す」は選択中の1体を初期設定に戻します。
- **このドールを景品にする** で、表示中の1枠を保存します。他の枠の下書きは工房を閉じると消えます。

「ZIPで保存」で、編集中のドールを端末に書き出せます。静止モデル `doll.glb` には顔のテクスチャを内蔵しています。リグやアニメーションは付いていません。背景透過の正面画像 `portrait.png` は1024×1024、設定ファイル `design.json` には名前や配色などが入ります。別の端末でも「設定を開く」から ZIP または JSON を選ぶと、現在の枠に読み込めます。設定の処理はブラウザ内で完結します。

旧版の獲得数とカスタム設定を引き継ぎ、全ドールを新しい造形で表示します。過去の画像自体は保存していません。

カウンターは獲得済みの景品枠数です。同じ枠でも名前や見た目が異なると別のドールとして記録し、同じ設定なら獲得数を増やします。ドールの設定、履歴、音のオン・オフはブラウザの localStorage に保存されます。サイトデータを消すと記録も消えます。端末間での自動同期はありません。

## 技術構成

| ファイル | 内容 |
| --- | --- |
| [face.js](src/face.js) · [harmony.js](src/harmony.js) | 目や口の描画、顔の編集項目、配色生成 |
| [export.js](src/export.js) · [design.js](src/design.js) | GLB・PNG・設定の書き出し、ZIP・JSONの読み込み |
| [dolls.js](src/dolls.js) | 球面に沿う毛束、顔の描画、服のひだ、ポーズを生成。近接陰影を頂点色に焼き込み、半光沢の素材で描画 |
| [studio.js](src/studio.js) | 顔と衣装の生成画面、回転プレビュー、コレクション |
| [scene.js](src/scene.js) · [claw.js](src/claw.js) | トゥーン調の筐体とアーム、伸縮するコイル、星空の背面パネル、ボールプール、カメラ |
| [panel.js](src/panel.js) | 操作盤専用の光源とカメラ、環境マップ、クリアコート、金属リング、照準画面 |
| [physics.js](src/physics.js) | Ammo.js 版 Bullet。接触点と保持力の上限、つり下げ部の揺れ、獲得判定、補充 |
| [audio.js](src/audio.js) | Web Audio で合成するモーター音、操作音、獲得ジングル |
| [main.js](src/main.js) | ゲーム進行、タッチ・キー入力、保存 |

造形やプリントの参考資料は [ドール制作ノート](DOLLS.md)、実機の動作や Bullet の参考資料は [物理演算ノート](PHYSICS.md) にまとめています。髪・耳・飾りと布は見た目のための形状です。物理演算では頭・胴・足を球で近似するため、飾りと爪が重なって見える場合があります。

描画の参考にした Three.js の資料は [MeshToonMaterial](https://threejs.org/docs/pages/MeshToonMaterial.html)、[MeshPhysicalMaterial](https://threejs.org/docs/pages/MeshPhysicalMaterial.html)、[物理と描画の同期](https://threejs.org/manual/pages/physics.html) です。

## ローカル起動

WebAssembly、ES モジュール、import map に対応するブラウザを使用します。WebGL 2 が有効なら、筐体、ドール、操作盤すべてをリアルタイムに3D描画します。配信に必要なファイルは同梱しており、ビルドや外部 CDN は不要です。ルートで以下を実行し、[ローカル版](http://127.0.0.1:8060/)を開いてください。ファイルを直接開くとモジュールや WASM が読み込めない場合があります。

```sh
python3 -m http.server 8060 --bind 127.0.0.1
```

### WebGL 2 を使えない場合

自動で [軽量表示](src/compact.js) に切り替わります。[CPU 描画](src/portrait.js) では同じドールの立体形状と顔のプリントを使い、手元で生成した姿を回して見られます。筐体と操作盤はあらかじめ本作の 3D モデルから描画した素材を使用します。照明の映り込み、爪の開閉の中間状態、視点の切り替えを簡略化しています。どちらの表示でも同じ Bullet の物理演算で遊べます。

## テスト

Node.js 20 以降を推奨します。物理テストは配信する WASM をそのまま読み込み、8体連続獲得、空振り、途中落下、可動域、リセット、表示と爪先の当たり判定の一致を検査します。

```sh
npm ci
npm test
```

ブラウザテストは上記ローカルサーバーを起動した状態で別の端末から実行します。スマートフォン幅での生成、獲得、再読み込み、コレクション、音、空振り、照準画面の操作を確認します。

```sh
npx playwright install chromium
npm run test:browser
CPU=1 npm run test:browser
node tests/export.cjs
```

軽量表示用の素材は同じサーバーの起動中に `node tests/bake.cjs`、8体の一覧画像は `node tests/lineup.cjs` で再生成できます。

## 配信とライセンス

GitHub Pages の `main` ブランチ直下から配信します。サブパスでも動くように、配信ファイルのパスはすべて相対指定です。

| 同梱物 | 入手元とライセンス |
| --- | --- |
| Three.js r180、本体とアドオン4種 | [Three.js](https://github.com/mrdoob/three.js/tree/r180) · [MIT](vendor/three-LICENSE) |
| Ammo.js、WebAssembly バイナリ | [Three.js r180 同梱版](https://github.com/mrdoob/three.js/tree/r180/examples/jsm/libs) · [zlib](vendor/ammo-LICENSE) |
| Culori 4.0.2 · 色の変換と調整 | [Culori](https://github.com/danburzo/culori) · [MIT](vendor/culori-LICENSE) |
| fflate 0.8.2 · ZIP書き出しと設定の読み戻し | [fflate](https://github.com/101arrowz/fflate) · [MIT](vendor/fflate-LICENSE) |
| Tween.js 25.0.0 · 正面への回転と獲得ポーズ | [Tween.js](https://github.com/tweenjs/tween.js) · [MIT](vendor/tween-LICENSE) |
| canvas-confetti 1.9.3 · 星や紙吹雪の演出 | [canvas-confetti](https://github.com/catdad/canvas-confetti) · [ISC](vendor/confetti-LICENSE) |
| Fredoka 700 ラテン文字 | [Fontsource](https://fontsource.org/fonts/fredoka) · [SIL OFL](assets/fredoka-LICENSE) |
| M PLUS Rounded 1c 800 日本語、画面用にサブセット化 | [Fontsource](https://fontsource.org/fonts/m-plus-rounded-1c) · [SIL OFL](assets/rounded-LICENSE) |
