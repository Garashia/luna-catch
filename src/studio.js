import * as T from 'three';
import { Tween, Easing } from '../vendor/tween.js';
import { create as confetti } from '../vendor/confetti.js';
import { loadDesign } from './design.js';
import { normalize } from './face.js';
import { sculptKey, makeDoll, disposeDoll, presets, makeFaceTexture } from './dolls.js';
import { renderPortrait } from './portrait.js';
import { figureFor, preload, stock, stageFile, persist, forget, releaseUnused } from './figures.js';
import { openMazat } from './mazat-bridge.js';
import { lightScene } from './scene.js';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s) => document.getElementById(s);
const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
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
        (canvas.height - side) / 2 + (zoom > 1 ? side * (model.figure ? 0.138 : 0.07) : 0),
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
    } else if (!cfg.figure && paintId !== paint) {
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
    cam.position.set(
      0,
      zoom > 1 ? (cfg.figure ? 0.56 : 0.405) : 0.61,
      Math.max(5.67, 4.95 / cam.aspect) / zoom,
    );
    cam.lookAt(0, zoom > 1 ? (cfg.figure ? 0.49 : 0.325) : 0.12, 0);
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
    releaseUnused(state);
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
      <div><b>${icon('wand')}</b><p><strong>ドール工房で着せ替え</strong>Mazat で顔や服を変えたり、VRM・GLB を読み込んだりできます。獲得した姿はコレクションに残ります。右上の数字は獲得した景品枠の数です。記録はこのブラウザに保存されます。</p></div>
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
  function studio() {
    zoomed = false;
    const drafts = state.configs.map((c) => ({ ...c }));
    show(
      'studio',
      icon('wand') + 'ドール工房',
      `
      <div class="creator">
        <section class="picture">
          <div class="pager">${arrows}</div>${viewer}
          <label class="name">名前<input id="name" maxlength="12" type="text" autocomplete="off"></label>
        </section>
        <section class="rack">
          <div class="pickLabel"><strong>景品の位置</strong><button id="resetStock">初期の姿に戻す</button></div>
          <div id="slots"></div>
          <div class="openRow">
            <button id="editMazat">${icon('wand')}<span>Mazat で編集</span></button>
            <button id="newMazat">＋ 新規</button>
          </div>
          <div class="transfer"><button id="readModel">ファイルを開く</button><button id="projectFile">編集データを保存</button></div>
          <input type="file" id="assetFile" accept=".vrm,.glb,.json,.zip" hidden>
          <p id="rackMsg" role="status"></p>
        </section>
      </div>
      <button id="save" class="primary">このドールを景品にする</button>`,
    );
    const msg = $('rackMsg'),
      picker = $('assetFile'),
      save = $('save');
    const live = () => modal.open && msg.isConnected;
    let working = false;
    function busy(value) {
      working = value;
      for (const el of sheet.querySelectorAll('button, input')) el.disabled = value;
      if (!value) refreshActions();
    }
    function refreshActions() {
      const project = figureFor(config)?.project;
      $('editMazat').disabled = !project || !!portrait;
      $('newMazat').disabled = !!portrait;
      $('projectFile').disabled = !project;
      $('editMazat').title = project ? '顔・髪型・衣装を編集' : '編集用のプロジェクトがありません';
    }
    const slots = [];
    function redraw(i) {
      const b = slots[i];
      b.replaceChildren();
      const d = drafts[i];
      if (stock.includes(d.figure)) {
        const pic = document.createElement('img');
        pic.src = new URL('../assets/figures/' + d.figure + '.webp', import.meta.url).href;
        pic.alt = '';
        b.append(pic);
      } else {
        b.append(renderPortrait(d, 0, 0.03, 128));
      }
      const name = document.createElement('span');
      name.textContent = d.name;
      b.append(name);
      b.style.setProperty('--doll', d.hair + '55');
      b.setAttribute('aria-label', (i < 4 ? '手前' : '奥') + ((i % 4) + 1) + ' ' + d.name);
    }
    function choose(i) {
      if (working) return;
      slot = (i + 8) % 8;
      config = drafts[slot];
      $('name').value = config.name;
      $('number').textContent = (slot < 4 ? '手前' : '奥') + '　' + ((slot % 4) + 1) + ' / 4';
      slots.forEach((b, k) => b.setAttribute('aria-pressed', k === slot));
      msg.textContent = figureFor(config)?.project
        ? '顔・髪・衣装を編集できます。ファイルは VRM、GLB、.avatar.json に対応。'
        : 'VRM・GLB は完成モデルです。再編集には .avatar.json を開いてください。';
      if (portrait)
        msg.textContent =
          '軽量表示中です。VRM・GLB は読み込めます。Mazat の編集には WebGL 2 が必要です。';
      if (config.figure && !figureFor(config))
        msg.textContent = 'モデルを読み込めないため代替の姿で表示中です。';
      refreshActions();
      room.front();
      preview();
    }
    drafts.forEach((d, i) => {
      const b = document.createElement('button');
      b.id = 'slot-' + i;
      b.onclick = () => choose(i);
      $('slots').append(b);
      slots.push(b);
      redraw(i);
    });
    $('name').oninput = (e) => {
      config.name = e.target.value;
      slots[slot].lastChild.textContent = config.name;
    };
    $('prev').onclick = () => choose(slot - 1);
    $('next').onclick = () => choose(slot + 1);
    const zoom = document.createElement('button');
    zoom.id = 'zoom';
    zoom.onclick = () => {
      zoomed = !zoomed;
      preview();
    };
    $('showcase').append(zoom);
    async function load(job) {
      if (working) return;
      busy(true);
      msg.textContent = 'モデルを準備中…';
      try {
        const next = await job();
        if (!live()) {
          releaseUnused(state);
          return;
        }
        if (!next) {
          msg.textContent = '編集内容を変更せずに戻りました。';
          return;
        }
        busy(false);
        drafts[slot] = next;
        redraw(slot);
        choose(slot);
        msg.textContent = 'プレビューを更新しました。下のボタンでこの枠に保存できます。';
      } catch (e) {
        if (live())
          msg.textContent = /[ぁ-んァ-ン一-龠]/.test(e.message)
            ? e.message
            : '読み込めません。画像を含む VRM・GLB か編集データを選んでください。';
      } finally {
        if (live()) busy(false);
      }
    }
    async function useFile(blob, project, name) {
      const figure = await stageFile(blob, project);
      return { ...config, figure, name: name?.trim().slice(0, 12) || config.name };
    }
    async function edit(project) {
      if (portrait)
        throw Error('Mazat での編集には WebGL 2 が必要です。VRM・GLB の読み込みは利用できます。');
      const result = await openMazat(project);
      if (result && live()) return useFile(result.blob, result.project, result.project.name);
    }
    $('editMazat').onclick = () =>
      load(() =>
        edit({ ...figureFor(config).project, name: config.name.trim() || presets[slot].name }),
      );
    $('newMazat').onclick = () => load(() => edit(null));
    $('projectFile').onclick = () => {
      const project = {
        ...figureFor(config).project,
        name: config.name.trim() || presets[slot].name,
      };
      const link = document.createElement('a');
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' }),
      );
      link.download = project.name.replace(/[^\wぁ-んァ-ヶー一-龠-]/gu, '_') + '.avatar.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    };
    $('readModel').onclick = () => picker.click();
    picker.onchange = () => {
      const [file] = picker.files;
      picker.value = '';
      if (!file) return;
      load(async () => {
        if (file.size > 48 * 1024 * 1024)
          throw Error('ファイルが大きすぎます。VRM・GLB は32 MBまでです。');
        if (/\.json$/i.test(file.name)) {
          const json = JSON.parse(await file.text());
          if (json.version === 1 && typeof json.base === 'string') return edit(json);
        }
        if (/\.(json|zip)$/i.test(file.name)) return loadDesign(file);
        return useFile(file, null, file.name.replace(/\.[^.]+$/, ''));
      });
    };
    $('resetStock').onclick = () =>
      load(async () => {
        await preload(stock[slot]);
        return { ...normalize(presets[slot]), figure: stock[slot] };
      });
    save.onclick = async () => {
      if (working) return;
      config.name = config.name.trim() || presets[slot].name;
      busy(true);
      msg.textContent = '保存中…';
      try {
        const prev = state.configs[slot].figure;
        await persist(config.figure);
        if (!live()) {
          forget(config.figure, state).catch(() => {});
          return;
        }
        const stored = onSave(slot, { ...config });
        close();
        if (stored && prev !== config.figure) forget(prev, state).catch(() => {});
      } catch {
        if (live()) {
          busy(false);
          msg.textContent =
            'この端末に保存できませんでした。ブラウザの保存容量を確認してください。';
        }
      }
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
    const showPrize = async (i) => {
      item = (i + records.length) % records.length;
      const data = records[item];
      config = data.config;
      $('prizeName').textContent = config.name;
      $('number').textContent = item + 1 + ' / ' + records.length;
      $('times').textContent = '獲得数 × ' + data.total;
      if (config.figure && !figureFor(config)) {
        room.detach();
        $('times').textContent = '読み込み中…';
        try {
          await preload(config.figure);
        } catch {
          if (config === data.config && $('times'))
            $('times').textContent = 'この端末にモデルがありません';
          return;
        }
        if (!open() || config !== data.config || !$('times')) return;
        $('times').textContent = '獲得数 × ' + data.total;
      }
      room.front();
      preview();
      releaseUnused(state, config.figure);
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
