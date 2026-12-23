import * as T from 'three';
import { Tween, Easing } from '../vendor/tween.js';
import { create as confetti } from '../vendor/confetti.js';
import { harmonize, harmonyNames } from './harmony.js';
import { loadDesign, downloadDesign } from './design.js';

import { features, sliders, expressionNames, faceDefaults, normalize, paintFace } from './face.js';
import {
  sculptKey,
  makeFaceTexture,
  choices,
  palette,
  skins,
  randomize,
  makeDoll,
  disposeDoll,
  presets,
} from './dolls.js';
import { lightScene } from './scene.js';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s) => document.getElementById(s);
const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
const fields = {
  eyes: '目の形',
  mouth: '口',
  brows: '眉',
  shine: '瞳の光',
  cheeks: 'チーク',
  fringe: '前髪',
  style: '髪型',
  accessory: '髪飾り',
  outfit: '服の形',
  pose: 'ポーズ',
  skin: '肌',
  iris: '瞳',
  hair: '髪',
  dress: 'メイン',
  accent: 'さし色',
};
const parts = {
  face: ['eyes', 'mouth', 'brows', 'cheeks'],
  fine: ['shine', 'iris', 'skin', ...Object.keys(sliders)],
  hair: ['style', 'fringe', 'accessory', 'hair'],
  clothes: ['outfit', 'pose', 'dress', 'accent'],
  finish: [],
};

function previewRoom(portrait) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(25, 1, 0.05, 25);
  const r = portrait ? null : new T.WebGLRenderer({ antialias: true, alpha: true });
  const canvas = r?.domElement ?? document.createElement('canvas');
  if (r) lightScene(scene, r);
  let turn,
    zoom = 1,
    signature,
    paintId,
    model = null,
    angle = 0,
    spin = 0,
    dragging = false,
    pointer;
  function render() {
    if (!model) return;
    if (portrait) {
      const ctx = canvas.getContext('2d');
      const side = Math.min(canvas.width * 1.18, canvas.height) * zoom;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(
        portrait(model, angle, zoom > 1 ? 0.018 : 0.088, Math.min(zoom > 1 ? 504 : 384, side)),
        (canvas.width - side) / 2,
        (canvas.height - side) / 2 + (zoom > 1 ? side * 0.07 : 0),
        side,
        side,
      );
      return;
    }
    model.rotation.y = angle;
    r.render(scene, cam);
  }
  function display(cfg, el, scale = 1) {
    zoom = scale;
    if (portrait) {
      el.append(canvas);
      model = cfg;
      canvas.width = el.clientWidth * 1.5;
      canvas.height = el.clientHeight * 1.5;
      render();
      return;
    }
    const next = sculptKey(cfg),
      paint = JSON.stringify(cfg);
    if (!model || signature !== next) {
      if (model) {
        scene.remove(model);
        disposeDoll(model);
      }
      model = makeDoll(cfg);
      scene.add(model);
      signature = next;
    } else if (paintId !== paint) {
      const mat = model.children.find((m) => m.material.map).material;
      mat.map.dispose();
      mat.map = mat.emissiveMap = makeFaceTexture(cfg);
    }
    paintId = paint;
    el.append(canvas);
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    const w = el.clientWidth,
      h = el.clientHeight;
    r.setSize(w, h, false);
    cam.aspect = w / h;
    cam.position.set(0, zoom > 1 ? 0.405 : 0.61, Math.max(5.67, 4.95 / cam.aspect) / zoom);
    cam.lookAt(0, zoom > 1 ? 0.325 : 0.12, 0);
    cam.updateProjectionMatrix();
    render();
  }
  canvas.onpointerdown = (e) => {
    turn?.stop();
    turn = null;
    canvas.setPointerCapture(e.pointerId);
    dragging = true;
    pointer = e.clientX;
    spin = 0;
  };
  canvas.onpointermove = (e) => {
    if (dragging) {
      spin = (e.clientX - pointer) * 0.016;
      angle += spin;
      pointer = e.clientX;
      render();
    }
  };
  canvas.onlostpointercapture = () => {
    dragging = false;
  };
  function tick(dt) {
    if (turn) {
      if (!turn.update()) turn = null;
      return;
    }
    if (!dragging && Math.abs(spin) > 0.0008 && !reduced()) {
      angle += spin * dt * 30;
      spin *= Math.exp(-7 * dt);
      render();
    }
  }
  return {
    display,
    tick,
    front(animate = false) {
      turn?.stop();
      turn = null;
      spin = 0;
      if (animate && !reduced() && Math.abs(angle) > 0.001) {
        const motion = { y: Math.atan2(Math.sin(angle), Math.cos(angle)) };
        turn = new Tween(motion)
          .to({ y: 0 }, 360)
          .easing(Easing.Cubic.Out)
          .onUpdate(({ y }) => {
            angle = y;
            render();
          })
          .start();
      } else angle = 0;
    },
    present() {
      if (reduced()) return;
      const motion = { y: -0.63 };
      turn = new Tween(motion)
        .to({ y: 0 }, 840)
        .easing(Easing.Back.Out)
        .onUpdate(({ y }) => {
          angle = y;
          render();
        })
        .start();
    },
    detach() {
      turn?.stop();
      turn = null;
      canvas.remove();
      if (portrait) model = null;
      if (model) {
        disposeDoll(model);
        scene.remove(model);
        model = null;
      }
    },
  };
}
export function studioUI(state, audio, onSave, portrait) {
  const modal = $('modal'),
    sheet = $('sheet');
  let party,
    room,
    zoomed = true,
    tab = 'face',
    slot = 0,
    config,
    mode = '',
    item = 0;
  const open = () => modal.open;
  const close = () => modal.close();
  function clear() {
    party?.reset();
    party = null;
    room?.detach();
    sheet.replaceChildren();
    mode = '';
  }
  function show(kind, title, content) {
    clear();
    mode = kind;
    modal.className = kind;
    sheet.innerHTML = '<h2 id="heading">' + title + '</h2>' + content;
    modal.setAttribute('aria-labelledby', 'heading');
    if (!open()) modal.showModal();
    sheet.scrollTop = 0;
    if (!room && kind !== 'help') room = previewRoom(portrait);
  }
  modal.addEventListener('close', clear);
  $('dismiss').onclick = close;
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  function help() {
    show(
      'help',
      '遊び方',
      `
    <div class="guide">
      <div><b>1</b><p><strong>ドールをねらう</strong>レバーをドラッグするか、矢印キー・WASDで前後左右に移動。ドールか操作盤の点をタップすると、その位置へ移動します。</p></div>
      <div><b>2</b><p><strong>奥行きを合わせる</strong>操作盤の水色の照準を、手前のピンクか奥の青い点に合わせます。視点変更（Cキー）で上からも確認できます。</p></div>
      <div><b>3</b><p><strong>アームをおろす</strong>揺れが収まったら CATCH かスペースキー。中心からずれると途中ですべり落ちることも。何度でも挑戦できます。</p></div>
      <div><b>${icon('wand')}</b><p><strong>ドール工房で着せ替え</strong>顔や服を変えて景品にセット。獲得した姿はコレクションに残ります。右上の数字は獲得した景品枠の数です。記録はこのブラウザに保存されます。</p></div>
    </div><button class="primary" id="backToPlay">遊んでみる</button>`,
    );
    $('backToPlay').onclick = close;
  }
  const viewer =
    '<div id="showcase"><div id="preview"></div><button class="round" title="正面に戻す" aria-label="正面に戻す" id="front">' +
    icon('reset') +
    '</button></div>';
  const arrows =
    '<button aria-label="前へ" id="prev">' +
    icon('arrow') +
    '</button><span id="number"></span><button aria-label="次へ" id="next">' +
    icon('arrow') +
    '</button>';
  function preview() {
    const closeup = mode === 'studio' && zoomed;
    if ($('zoom')) {
      $('zoom').textContent = closeup ? '全身を見る' : '顔アップ';
      $('zoom').setAttribute('aria-label', closeup ? '全身を見る' : '顔を拡大');
    }
    room.display(config, $('preview'), closeup ? 1.6 : 1);
    $('front').onclick = () => {
      room.front(true);
      preview();
    };
  }
  function swatch(key) {
    const line = document.createElement('div');
    line.className = 'palette';
    const title = document.createElement('label');
    title.textContent = fields[key];
    title.htmlFor = 'color-' + key;
    const colors = key === 'skin' ? skins : palette;
    const colorInput = document.createElement('input');
    colorInput.type = 'color';
    colorInput.value = config[key];
    colorInput.id = title.htmlFor;
    colorInput.title = fields[key] + 'の色を選択';
    const swatches = document.createElement('div');
    swatches.className = 'swatches';
    function update(v) {
      config[key] = v;
      colorInput.value = v;
      for (const b of swatches.children) b.setAttribute('aria-pressed', b.dataset.color === v);
    }
    for (const color of colors) {
      const b = document.createElement('button');
      b.style.backgroundColor = color;
      b.dataset.color = color;
      b.setAttribute('aria-label', fields[key] + ' ' + color);
      b.onclick = () => {
        update(color);
        preview();
      };
      swatches.append(b);
    }
    colorInput.onchange = () => {
      update(colorInput.value);
      preview();
    };
    update(config[key]);
    line.append(title, swatches, colorInput);
    return line;
  }
  function presetButtons() {
    const grid = document.createElement('div');
    grid.id = 'expressions';
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', '表情の見本');
    expressionNames.forEach((label, i) => {
      const button = document.createElement('button'),
        sample = document.createElement('canvas');
      sample.width = 180;
      sample.height = 92;
      const ctx = sample.getContext('2d');
      ctx.scale(0.2, 0.2);
      ctx.translate(-150, -505);
      paintFace(ctx, {
        ...config,
        expression: i,
        ...faceDefaults(i),
        eyeSpace: 0,
        eyeLevel: 0,
        eyeSize: 0,
        lipLevel: 0,
      });
      button.id = 'expression-' + i;
      button.append(sample, label);
      button.onclick = () => {
        Object.assign(config, { expression: i }, faceDefaults(i));
        for (const key of parts.face) $('select-' + key).value = config[key];
        markPreset();
        preview();
      };
      grid.append(button);
    });
    return grid;
  }
  function markPreset() {
    const grid = $('expressions');
    if (!grid) return;
    [...grid.children].forEach((button, i) => {
      const base = faceDefaults(i);
      button.setAttribute(
        'aria-pressed',
        Object.keys(base).every((k) => base[k] === config[k]),
      );
    });
  }
  function range(key) {
    const label = document.createElement('label');
    label.className = 'adjust';
    const input = document.createElement('input'),
      value = document.createElement('output');
    input.type = 'range';
    input.min = -10;
    input.max = 10;
    input.id = 'adjust-' + key;
    input.value = value.textContent = config[key];
    input.setAttribute('aria-label', sliders[key]);
    value.htmlFor = input.id;
    let frame;
    input.oninput = () => {
      config[key] = Number(input.value);
      value.textContent = input.value;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (input.isConnected) preview();
      });
    };
    label.append(sliders[key], input, value);
    return label;
  }
  function finishUI(host) {
    const initial = { ...config };
    host.innerHTML = `
      <div class="themeTitle"><span>髪色に合わせた配色</span><button id="undoTheme">配色を戻す</button></div>
      <div id="themes"></div>
      <div class="files">
        <button id="exportDoll" class="secondary">ZIPで保存</button>
        <button id="readDoll" class="secondary">設定を開く</button>
        <input type="file" id="designFile" hidden accept=".zip,.json">
      </div>
      <p id="fileInfo" role="status">3Dモデル（GLB）・透過PNG・設定をまとめて保存。ZIPか設定JSONを開くと、この枠で編集できます。</p>`;
    const note = $('fileInfo');
    function apply(cfg) {
      for (const key of ['hair', 'iris', 'dress', 'accent']) config[key] = cfg[key];
      preview();
    }
    harmonyNames.forEach((name, i) => {
      const cfg = harmonize(initial, i),
        button = document.createElement('button'),
        row = document.createElement('span');
      button.id = 'theme-' + i;
      for (const key of ['hair', 'iris', 'dress', 'accent']) {
        const dot = document.createElement('i');
        dot.style.backgroundColor = cfg[key];
        row.append(dot);
      }
      button.append(row, name);
      button.setAttribute('aria-pressed', 'false');
      button.onclick = () => {
        for (const b of $('themes').children) b.setAttribute('aria-pressed', b === button);
        apply(cfg);
      };
      $('themes').append(button);
    });
    $('undoTheme').onclick = () => {
      for (const b of $('themes').children) b.setAttribute('aria-pressed', 'false');
      apply(initial);
    };
    $('exportDoll').onclick = async (e) => {
      const button = e.currentTarget;
      button.disabled = true;
      note.textContent = '3Dモデルと画像を準備中…';
      try {
        await downloadDesign({ ...config, name: config.name.trim() || presets[slot].name });
        note.textContent = 'ZIPにドールの3Dモデル、透過PNG、設定JSONをまとめました。';
      } catch (err) {
        console.error(err);
        note.textContent = '書き出しに失敗しました。通信状態を確認して再度お試しください。';
      } finally {
        button.disabled = false;
      }
    };
    const file = $('designFile');
    $('readDoll').onclick = () => file.click();
    file.onchange = async () => {
      if (!file.files[0]) return;
      try {
        const design = await loadDesign(file.files[0]);
        if (!file.isConnected) return;
        Object.assign(config, design);
        $('name').value = config.name;
        room.front();
        fieldsUI();
        preview();
        $('fileInfo').textContent = '読み込みました。景品にすると、この枠に保存されます。';
      } catch {
        note.textContent = '読み込めません。工房で保存したZIPか設定JSONを選んでください。';
      } finally {
        file.value = '';
      }
    };
  }
  function fieldsUI() {
    const host = $('fields');
    host.replaceChildren();
    host.className = tab;
    $('mix').hidden = tab === 'finish';
    for (const key of Object.keys(parts)) $(key).setAttribute('aria-pressed', tab === key);
    if (tab === 'finish') {
      finishUI(host);
      return;
    }
    $('random').innerHTML =
      tab === 'fine'
        ? icon('reset') + '位置と大きさを戻す'
        : icon('dice') + { face: '顔', hair: '髪', clothes: '服' }[tab] + 'をランダム生成';
    if (tab === 'face') host.append(presetButtons());
    for (const key of parts[tab]) {
      const options = choices[key] || features[key];
      if (options) {
        const line = document.createElement('label');
        line.textContent = fields[key];
        const list = document.createElement('select');
        list.id = 'select-' + key;
        options.forEach((value, i) => list.add(new Option(value, String(i))));
        list.value = config[key];
        list.onchange = () => {
          config[key] = Number(list.value);
          markPreset();
          preview();
        };
        line.append(list);
        host.append(line);
      } else host.append(sliders[key] ? range(key) : swatch(key));
    }
    markPreset();
  }
  function studio() {
    tab = 'face';
    zoomed = true;
    const drafts = state.configs.map((x) => ({ ...x }));
    show(
      'studio',
      icon('wand') + 'ドール工房',
      `
      <div class="creator">
        <section class="picture">
          <div class="pager">${arrows}</div>${viewer}
          <label class="name">名前<input type="text" id="name" maxlength="12" autocomplete="off"></label>
        </section>
        <section class="tools">
          <div class="tabs"><button id="face">表情</button><button id="fine">微調整</button><button id="hair">ヘア</button><button id="clothes">衣装</button><button id="finish">配色・出力</button></div>
          <div id="fields"></div>
          <div class="mix" id="mix"><button class="secondary" id="random"></button><button class="secondary" id="original" title="このドール全体を初期に戻す">全体を戻す</button></div>
        </section>
      </div>
      <button id="save" class="primary">このドールを景品にする</button>`,
    );
    function choose(i) {
      slot = (i + 8) % 8;
      config = drafts[slot];
      $('name').value = config.name;
      $('number').textContent = (slot < 4 ? '手前' : '奥') + '　' + ((slot % 4) + 1) + ' / 4';
      room.front();
      fieldsUI();
      preview();
    }
    $('name').oninput = (e) => (config.name = e.target.value);
    $('prev').onclick = () => choose(slot - 1);
    $('next').onclick = () => choose(slot + 1);
    const zoom = document.createElement('button');
    zoom.id = 'zoom';
    zoom.onclick = () => {
      zoomed = !zoomed;
      preview();
    };
    $('showcase').append(zoom);
    for (const key of Object.keys(parts))
      $(key).onclick = () => {
        if (tab === key) return;
        const isFace = (k) => k === 'face' || k === 'fine';
        if (isFace(key) !== isFace(tab)) zoomed = isFace(key);
        tab = key;
        fieldsUI();
        preview();
      };
    $('random').onclick = () => {
      if (tab === 'fine') {
        for (const key in sliders) config[key] = 0;
        fieldsUI();
        preview();
        return;
      }
      audio.play('dice');
      config = drafts[slot] = randomize(config, tab);
      fieldsUI();
      preview();
    };
    $('original').onclick = () => {
      drafts[slot] = normalize(presets[slot]);
      choose(slot);
    };
    $('save').onclick = () => {
      config.name = config.name.trim() || presets[slot].name;
      onSave(slot, { ...config });
      close();
    };
    choose(slot);
  }
  function collection(index = 0, won = false) {
    const records = state.collection;
    if (!records.length) {
      show(
        'help',
        icon('gift') + 'コレクション',
        '<div class="empty"><img alt="" src="assets/moon.svg"><strong>まだドールがいません</strong><p>キャッチしたドールを、ここでぐるっと眺められます。</p></div><button id="go" class="primary">クレーンに戻る</button>',
      );
      $('go').onclick = close;
      return;
    }
    show(
      won ? 'award' : 'album',
      won ? 'キャッチ成功！' : icon('gift') + 'コレクション',
      `
    <div class="shelf">${viewer}
      <h3 id="prizeName"></h3>
      <div class="pager">${arrows}</div>
      <p id="times"></p>
    </div>
    <button class="primary" id="again">もう一度遊ぶ</button>`,
    );
    const showPrize = (i) => {
      item = (i + records.length) % records.length;
      const data = records[item];
      config = data.config;
      $('prizeName').textContent = config.name;
      $('number').textContent = item + 1 + ' / ' + records.length;
      $('times').textContent = '獲得数 × ' + data.total;
      room.front();
      preview();
    };
    showPrize(index);
    $('prev').onclick = () => showPrize(item - 1);
    $('next').onclick = () => showPrize(item + 1);
    $('again').onclick = close;
    if (records.length === 1) for (const b of [$('prev'), $('next')]) b.disabled = true;
    if (won && !reduced()) {
      room.present();
      const layer = document.createElement('canvas');
      layer.className = 'celebrate';
      layer.setAttribute('aria-hidden', 'true');
      sheet.append(layer);
      layer.width = sheet.clientWidth;
      layer.height = sheet.clientHeight;
      party = confetti(layer, { resize: false, useWorker: false, disableForReducedMotion: true });
      for (const left of [true, false])
        party({
          particleCount: 39,
          spread: 68,
          angle: left ? 63 : 117,
          origin: { x: left ? 0 : 1, y: 0.72 },
          shapes: ['star', 'circle', 'square'],
          ticks: 135,
          scalar: 0.83,
          gravity: 0.88,
          startVelocity: 36,
          colors: [config.dress, config.accent, '#ff88ad', '#8b71eb', '#ffc542', '#8deddd'],
        });
    }
  }
  return {
    open,
    help,
    studio,
    collection,
    tick(dt) {
      room?.tick(dt);
    },
    resize() {
      if (open() && $('preview')) preview();
    },
  };
}
