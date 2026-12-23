import { stock, prepareRack } from './figures.js';
import { presets, choices } from './dolls.js';
import { normalize } from './face.js';
import { createGame, LIMITS } from './physics.js';
import { createStage } from './scene.js';
import { createPanel } from './panel.js';
import { studioUI } from './studio.js';
import { createAudio } from './audio.js';

const $ = (id) => document.getElementById(id);
const storeKey = 'lunaCatch.v1';
const audio = createAudio();
const clamp = (x, r = 1) => Math.min(r, Math.max(-r, x));
const valid = (cfg) =>
  cfg &&
  typeof cfg.name === 'string' &&
  ['hair', 'dress', 'iris', 'skin', 'accent'].every((k) => /^#[a-f0-9]{6}$/i.test(cfg[k])) &&
  Object.keys(choices).every(
    (k) => k === 'fringe' || (Number.isInteger(cfg[k]) && choices[k][cfg[k]]),
  );
// A v1 save included every slot, even untouched presets. Keep custom ink and
// prizes verbatim, but let pristine shop windows show the new sample dolls.
function restore(config, slot) {
  const preset = presets[slot];
  const fresh = { ...normalize(preset), figure: stock[slot] };
  if (!valid(config)) return fresh;
  const defaults = normalize(preset);
  if (!config.figure && Object.keys(defaults).every((k) => defaults[k] === config[k])) return fresh;
  if (config.fringe === undefined) {
    const legacy = {
      ...preset,
      skin: [
        '#ffe1ce',
        '#ffe8d9',
        '#ffd4b7',
        '#ffe8d9',
        '#ffe1ce',
        '#ffe1ce',
        '#d89370',
        '#ffe8d9',
      ][slot],
      expression: [0, 4, 2, 3, 0, 1, 5, 1][slot],
      hair: slot === 0 ? '#ff94b5' : preset.hair,
      iris: ['#b83f84', '#277ccf'][slot] ?? preset.iris,
    };
    if (Object.keys(config).every((key) => config[key] === legacy[key])) return fresh;
  }
  return normalize(config);
}
function load() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(storeKey));
  } catch {}
  return {
    enabled: saved?.enabled !== false,
    configs: presets.map((_, i) => restore(saved?.configs?.[i], i)),
    collection: Array.isArray(saved?.collection)
      ? saved.collection
          .filter((item) => valid(item?.config) && item.total > 0)
          .map((item) => ({ ...item, config: normalize(item.config) }))
      : [],
  };
}
const state = load();
let timer, noticeTimer;
function flash(text, delay = 1800) {
  clearTimeout(timer);
  $('status').textContent = text;
  timer = setTimeout(() => ($('status').textContent = ''), delay);
}
function sync(save = true) {
  const count = new Set(state.collection.map((rec) => rec.slot)).size;
  $('count').textContent = count + ' / 8';
  $('collection').setAttribute('aria-label', 'コレクション　獲得した枠 ' + count + ' / 8');
  $('sound').setAttribute('aria-pressed', state.enabled);
  $('sound').title = state.enabled ? '音を消す' : '音を出す';
  $('sound')
    .querySelector('use')
    .setAttribute('href', state.enabled ? '#loud' : '#mute');
  audio.enable(state.enabled);
  if (save)
    try {
      localStorage.setItem(storeKey, JSON.stringify(state));
      return true;
    } catch {
      $('notice').textContent = 'この環境では記録を保存できません';
      clearTimeout(noticeTimer);
      noticeTimer = setTimeout(() => ($('notice').textContent = ''), 3400);
    }
}
async function run() {
  const canvas = $('play'),
    stick = $('stick'),
    button = $('catch');
  document.querySelectorAll('.side').forEach((x) => (x.innerHTML = '<i></i>'.repeat(10)));
  $('studio').setAttribute('aria-label', 'ドール工房');
  const factory = window.Ammo({
    locateFile: (name) => new URL('vendor/' + name, document.baseURI).href,
  });
  const keys = new Set();
  let target = null,
    stickX = 0,
    stickZ = 0,
    overhead = false,
    slipped = false,
    queued = false,
    awaiting = -1;
  let dirty = true,
    elapsed = 0,
    last = 0,
    viewTime = 0,
    resizeFrame = 0;
  const guide = $('guide');
  const [A, missing] = await Promise.all([
    factory,
    prepareRack(state.configs),
    document.fonts.ready,
  ]);
  const supportsGL = canvas.getContext('webgl2', {
    antialias: true,
    powerPreference: 'high-performance',
  });
  const compact = supportsGL ? null : await (await import('./compact.js')).compactRenderer();
  const stage = (compact?.createStage ?? createStage)(canvas, state.configs);
  const panel = (compact?.createPanel ?? createPanel)($('controls'));
  const game = createGame(A, handle);
  const ui = studioUI(
    state,
    audio,
    (slot, cfg) => {
      state.configs[slot] = cfg;
      stage.replace(slot, cfg);
      const stored = sync();
      dirty = true;
      const doll = game.dolls[slot];
      target = [doll.x, doll.z];
      flash(cfg.name + ' をセットしました', 1460);
      return stored;
    },
    compact?.renderPortrait,
  );
  function setGuide(txt) {
    if (guide.textContent !== txt) guide.textContent = txt;
  }
  function handle(event, id) {
    audio.play(event);
    switch (event) {
      case 'drop':
        slipped = false;
        queued = false;
        stop();
        flash('', 1);
        setGuide('降下中…');
        button.setAttribute('aria-disabled', 'true');
        $('studio').disabled = true;
        break;
      case 'close':
        setGuide('つかんでるよ');
        break;
      case 'grab':
        setGuide('持ち上げ中！');
        break;
      case 'slip':
        slipped = true;
        setGuide('すべった…');
        flash('おしい！ すべっちゃった', 1650);
        break;
      case 'miss':
        if (!slipped) flash('もう少し中心をねらおう', 1480);
        setGuide('もう一度！');
        break;
      case 'win': {
        const config = { ...state.configs[id] };
        const i = state.collection.findIndex(
          (rec) =>
            rec.slot === id &&
            rec.config.figure === config.figure &&
            Object.keys(config).every((key) => config[key] === rec.config[key]),
        );
        const data = i >= 0 ? state.collection.splice(i, 1)[0] : { slot: id, config, total: 0 };
        data.total++;
        state.collection.unshift(data);
        sync();
        awaiting = id;
        setGuide('ゲット！');
        break;
      }
      case 'ready':
        $('studio').disabled = false;
        button.removeAttribute('aria-disabled');
        setGuide('レバーでねらおう');
        if (awaiting >= 0) {
          awaiting = -1;
          ui.collection(0, true);
        }
        break;
    }
  }
  function stop() {
    target = null;
    keys.clear();
    queued = false;
    stickX = stickZ = 0;
    game.move(0, 0);
    audio.motor(0);
  }
  function tryDrop() {
    if (ui.open() || game.phase !== 'aim') return;
    if (target) {
      queued = true;
      setGuide('位置合わせ中');
      return;
    }
    game.drop();
  }
  function rotateView() {
    overhead = !overhead;
    viewTime = 1.15;
    $('view').setAttribute('aria-pressed', overhead);
    $('view').querySelector('span').textContent = overhead ? '正面に戻す' : '視点変更';
  }
  function pressMenu(fn) {
    stop();
    audio.play('tap');
    fn();
  }
  $('studio').onclick = () => pressMenu(ui.studio);
  $('collection').onclick = () => pressMenu(ui.collection);
  $('help').onclick = () => pressMenu(ui.help);
  $('view').onclick = () => {
    audio.play('tap');
    rotateView();
  };
  $('sound').onclick = () => {
    state.enabled = !state.enabled;
    sync();
    audio.unlock();
    audio.play('tap');
  };
  button.onclick = tryDrop;
  // A single pointer can operate a control while the second presses CATCH.
  let joyId, glassDrag;
  function lever(e) {
    const rect = stick.getBoundingClientRect();
    const extent = Math.min(rect.width, rect.height) * 0.285;
    stickX = clamp((e.clientX - rect.left - rect.width / 2) / extent);
    stickZ = clamp((e.clientY - rect.top - rect.height * 0.415) / extent);
    if (Math.hypot(stickX, stickZ) < 0.125) stickX = stickZ = 0;
  }
  stick.onpointerdown = (e) => {
    if (game.phase !== 'aim' || joyId != null) return;
    target = null;
    queued = false;
    joyId = e.pointerId;
    stick.setPointerCapture(joyId);
    lever(e);
  };
  stick.onpointermove = (e) => {
    if (e.pointerId === joyId && game.phase === 'aim') lever(e);
  };
  stick.onlostpointercapture = (e) => {
    if (e.pointerId === joyId) {
      joyId = null;
      stickX = stickZ = 0;
    }
  };
  // Pointing to a light on the instrument also works when that slot is off screen.
  const overview = $('radar');
  overview.onpointerdown = (e) => {
    if (game.phase !== 'aim') return;
    const b = overview.getBoundingClientRect();
    const x = (((e.clientX - b.left) / b.width - 0.5) * 512) / 48;
    const z = (((e.clientY - b.top) / b.height - 0.5) * 256) / 65;
    const d = game.dolls.reduce((a, b) =>
      Math.hypot(x - a.x, z - a.z) < Math.hypot(x - b.x, z - b.z) ? a : b,
    );
    if (Math.hypot(x - d.x, z - d.z) < 0.76) target = [d.x, d.z];
    else target = [clamp(x, LIMITS.x), clamp(z, LIMITS.z)];
    queued = false;
    audio.play('tap');
  };
  canvas.onpointerdown = (e) => {
    if (game.phase !== 'aim' || glassDrag) return;
    const c = game.claw;
    glassDrag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      tx: c.railX,
      tz: c.railZ,
      dragged: false,
    };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    const d = glassDrag;
    if (!d || e.pointerId !== d.id || game.phase !== 'aim') return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    if (d.dragged || Math.hypot(dx, dy) > 6) {
      d.dragged = true;
      queued = false;
      target = [
        clamp(d.tx + dx / stage.unit, LIMITS.x),
        clamp(d.tz + (dy / stage.unit) * (overhead ? 1.14 : 1.65), LIMITS.z),
      ];
    }
  };
  canvas.onpointerup = (e) => {
    const d = glassDrag;
    if (!d || d.id !== e.pointerId || game.phase !== 'aim') return;
    if (!d.dragged) {
      const rect = canvas.getBoundingClientRect();
      const id = stage.pick(e.clientX - rect.left, e.clientY - rect.top);
      if (id !== -1) {
        target = [game.dolls[id].x, game.dolls[id].z];
        queued = false;
        audio.play('tap');
      }
    }
  };
  canvas.onlostpointercapture = () => (glassDrag = null);
  document.addEventListener('pointerdown', audio.unlock, { capture: true });
  window.addEventListener('keydown', (e) => {
    audio.unlock();
    if (ui.open() || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.code === 'Space') {
      if (e.target instanceof HTMLButtonElement && e.target !== button && e.target.dataset.tabbed)
        return;
      e.preventDefault();
      if (!e.repeat) tryDrop();
    } else if (e.code === 'KeyC') {
      if (!e.repeat) rotateView();
    } else if (
      ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(
        e.code,
      )
    ) {
      e.preventDefault();
      if (game.phase === 'aim') {
        keys.add(e.code);
        queued = false;
        target = null;
      }
    } else if (e.code === 'Tab')
      requestAnimationFrame(() => {
        if (document.activeElement instanceof HTMLButtonElement)
          document.activeElement.dataset.tabbed = 1;
      });
  });
  document.addEventListener('pointerdown', () => {
    document.querySelectorAll('[data-tabbed]').forEach((el) => delete el.dataset.tabbed);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', stop);
  document.addEventListener('visibilitychange', () => {
    stop();
    last = 0;
  });
  const resize = () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      stage.resize();
      panel.resize();
      ui.resize();
      dirty = true;
    });
  };
  new ResizeObserver(resize).observe($('glass'));
  window.addEventListener('resize', resize);
  const down = (a, b) => Number(keys.has(a) || keys.has(b));
  function animate(now) {
    const dt = last ? Math.min(0.18, (now - last) / 1000) : 1 / 60;
    last = now;
    if (ui.open() && !dirty) {
      audio.motor(0);
      ui.tick(dt);
      return;
    }
    elapsed += dt;
    let x = 0,
      z = 0;
    const claw = game.claw;
    if (game.phase === 'aim' && !ui.open()) {
      x = stickX + down('ArrowRight', 'KeyD') - down('ArrowLeft', 'KeyA');
      z = stickZ + down('ArrowDown', 'KeyS') - down('ArrowUp', 'KeyW');
      if (target) {
        const dx = target[0] - claw.railX,
          dz = target[1] - claw.railZ;
        if (Math.hypot(dx, dz) < 0.035) {
          target = null;
          x = z = 0;
          if (queued) game.drop();
        } else {
          x = dx / (3.35 * Math.max(0.058, dt));
          z = dz / (2.65 * Math.max(0.058, dt));
        }
      }
      const norm = Math.max(1, Math.hypot(x, z));
      x /= norm;
      z /= norm;
      game.move(x, z);
    }
    if (!ui.open()) game.step(dt);
    if (game.phase === 'aim') {
      const distance = Math.min(...game.dolls.map((d) => Math.hypot(claw.x - d.x, claw.z - d.z)));
      const matched = distance < 0.45 && !target;
      setGuide(queued ? '位置合わせ中' : matched ? 'つかむチャンス！' : 'レバーでねらおう');
    }
    audio.motor(
      ui.open()
        ? 0
        : game.phase === 'carry'
          ? 0.85
          : game.phase === 'return'
            ? 0.54
            : Math.hypot(x, z),
    );
    viewTime = Math.max(0, viewTime - dt);
    // Static controls can retain their last frame while waiting for input.
    const moving = Math.hypot(x, z) > 0.001 || game.phase !== 'aim' || !!target;
    if (moving || dirty) lastMotion = elapsed;
    if (dirty || elapsed - lastMotion < 0.58 || elapsed - lastPanel > 0.13) {
      panel.draw(game, elapsed, x, z, dt);
      lastPanel = elapsed;
    }
    if (dirty || viewTime > 0 || elapsed - lastMotion < 1.1 || elapsed - lastScene > 0.06) {
      stage.draw(game, elapsed, dt, overhead);
      lastScene = elapsed;
    }
    dirty = false;
  }
  let lastPanel = -1,
    lastScene = -1,
    lastMotion = 0;
  sync(false);
  animate(performance.now());
  $('loading').classList.add('done');
  if (missing) flash('読み込めなかった景品は代替の姿で表示中です', 5000);
  if (location.hash === '#studio') ui.studio();
  function frame(time) {
    animate(time);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
run().catch((error) => {
  console.error(error);
  $('loading').innerHTML =
    '<div>読み込みに失敗しました</div><p>通信状態と WebAssembly の設定を確認してください。</p><button class="primary">再読み込み</button>';
  $('loading').querySelector('button').onclick = () => location.reload();
});
