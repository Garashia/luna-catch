// One locally hosted build of the upstream editor. Only its active frame may
// return a model, and nothing is persisted until the player confirms the slot.
export function openMazat(project) {
  const popup = document.createElement('dialog');
  popup.id = 'editorWindow';
  popup.innerHTML = `<div class="editorBar"><strong>Mazat</strong><span id="editorStatus" role="status">編集画面を準備中…</span><button id="leaveEditor">工房へ戻る</button></div>
    <iframe title="Mazat キャラクターエディタ" allow="fullscreen"></iframe>`;
  const frame = popup.querySelector('iframe');
  document.body.append(popup);
  popup.showModal();
  return new Promise((resolve) => {
    let result;
    const note = popup.querySelector('#editorStatus');
    const timer = setTimeout(() => (note.textContent = '通信状態を確認してください。'), 45000);
    function receive(event) {
      if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
      const msg = event.data;
      if (msg?.type === 'mazat-ready') {
        clearTimeout(timer);
        note.textContent = '編集後に「景品にする」を押してください';
        frame.contentWindow.postMessage({ type: 'mazat-open', project }, location.origin);
      } else if (
        msg?.type === 'mazat-prize' &&
        msg.blob instanceof Blob &&
        typeof msg.project?.name === 'string'
      ) {
        result = msg;
        popup.close();
      }
    }
    window.addEventListener('message', receive);
    popup.querySelector('button').onclick = () => popup.close();
    popup.onclose = () => {
      clearTimeout(timer);
      window.removeEventListener('message', receive);
      popup.remove();
      resolve(result);
    };
    frame.src = new URL('../mazat/index.html', import.meta.url).href;
  });
}
