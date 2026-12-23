import * as T from 'three';
import { choices, palette, skins, randomize, makeDoll, disposeDoll, presets } from './dolls.js';
import { lightScene } from './scene.js';

const $ = (s) => document.getElementById(s);
const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
const fields = {
  expression: '表情',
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
  face: ['expression', 'style', 'accessory', 'hair', 'iris', 'skin'],
  clothes: ['outfit', 'pose', 'dress', 'accent'],
};

function previewRoom(portrait) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(25, 1, 0.05, 25);
  const r = portrait ? null : new T.WebGLRenderer({ antialias: true, alpha: true });
  const canvas = r?.domElement ?? document.createElement('canvas');
  if (r) lightScene(scene, r);
  let model = null,
    angle = 0,
    spin = 0,
    dragging = false,
    pointer;
  function render() {
    if (!model) return;
    if (portrait) {
      const ctx = canvas.getContext('2d');
      const side = Math.min(canvas.width * 1.15, canvas.height);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(
        portrait(model, angle, 0.105, Math.min(384, side)),
        (canvas.width - side) / 2,
        (canvas.height - side) / 2,
        side,
        side,
      );
      return;
    }
    model.rotation.y = angle;
    r.render(scene, cam);
  }
  function display(cfg, el, zoom = 1) {
    if (portrait) {
      el.append(canvas);
      model = cfg;
      canvas.width = el.clientWidth * 1.5;
      canvas.height = el.clientHeight * 1.5;
      render();
      return;
    }
    if (model) {
      scene.remove(model);
      disposeDoll(model);
    }
    model = makeDoll(cfg);
    scene.add(model);
    el.append(canvas);
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    const w = el.clientWidth,
      h = el.clientHeight;
    r.setSize(w, h, false);
    cam.aspect = w / h;
    cam.position.set(0, 0.61, Math.max(5.67, 4.5 / cam.aspect) / zoom);
    cam.lookAt(0, 0.12, 0);
    cam.updateProjectionMatrix();
    render();
  }
  canvas.onpointerdown = (e) => {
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
    if (!dragging && Math.abs(spin) > 0.0008) {
      angle += spin * dt * 30;
      spin *= Math.exp(-7 * dt);
      render();
    }
  }
  return {
    display,
    tick,
    front() {
      angle = spin = 0;
      render();
    },
    detach() {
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
  let room,
    tab = 'face',
    slot = 0,
    config,
    mode = '',
    item = 0;
  const open = () => modal.open;
  const close = () => modal.close();
  function clear() {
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
    room.display(config, $('preview'));
    $('front').onclick = () => room.front();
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
  function fieldsUI() {
    const host = $('fields');
    host.replaceChildren();
    $('face').setAttribute('aria-pressed', tab === 'face');
    $('clothes').setAttribute('aria-pressed', tab === 'clothes');
    $('random').innerHTML = icon('dice') + (tab === 'face' ? '顔をランダム生成' : '服をランダム生成');
    for (const key of parts[tab]) {
      if (choices[key]) {
        const line = document.createElement('label');
        line.textContent = fields[key];
        const list = document.createElement('select');
        list.id = 'select-' + key;
        choices[key].forEach((value, i) => list.add(new Option(value, String(i))));
        list.value = config[key];
        list.onchange = () => {
          config[key] = Number(list.value);
          preview();
        };
        line.append(list);
        host.append(line);
      } else host.append(swatch(key));
    }
  }
  function studio() {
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
          <div class="tabs"><button id="face">顔・ヘア</button><button id="clothes">お洋服</button></div>
          <div id="fields"></div>
          <div class="mix"><button class="secondary" id="random"></button><button class="secondary" id="original">初期に戻す</button></div>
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
    $('face').onclick = () => {
      tab = 'face';
      fieldsUI();
    };
    $('clothes').onclick = () => {
      tab = 'clothes';
      fieldsUI();
    };
    $('random').onclick = () => {
      audio.play('dice');
      config = drafts[slot] = randomize(config, tab);
      fieldsUI();
      preview();
    };
    $('original').onclick = () => {
      drafts[slot] = { ...presets[slot] };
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
    if (won) {
      for (let i = 0; i < 30; i++) {
        const dot = document.createElement('i');
        dot.style.cssText =
          'left:' +
          Math.random() * 100 +
          '%;animation-delay:' +
          Math.random() * 0.7 +
          's;transform:rotate(' +
          Math.random() * 160 +
          'deg);background:' +
          palette[i % 11];
        sheet.append(dot);
      }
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
