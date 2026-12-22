// Saved progress, and the Python editors.
// server.py keeps progress in my-progress.json, so every browser on this
// computer shares it. Without server.py, it stays in this browser instead.
window.STORE = (() => {
  const KEY = 'usaco-prep', PARTS = ['solved', 'drafts', 'seen'];
  const fill = d => ({ solved: {}, drafts: {}, seen: {}, profile: null, ...d });
  const local = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  let data = fill(), mode = 'browser', waiting = null, sending = false, timer = 0;

  function notice(text) {
    let n = document.getElementById('notice');
    if (!text) return void n?.remove();
    if (!n) { n = document.createElement('p'); n.id = 'notice'; n.setAttribute('role', 'alert'); document.body.append(n); }
    n.textContent = text;
  }
  const DAMAGED = 'We can\'t read my-progress.json, so nothing new is being saved. Fix the file, or empty it to start over, then reload this page.';
  const read = () => fetch('/progress', { cache: 'no-store' });
  const join = (a, b) => { // b is newer
    const out = { ...a, ...b };
    PARTS.forEach(k => { if (a[k] || b[k]) out[k] = { ...a[k], ...b[k] }; });
    return out;
  };

  // Only the changes are sent. If that fails, we keep them and try again.
  async function send() {
    clearTimeout(timer);
    if (!waiting || sending || mode !== 'file') return;
    const batch = waiting; waiting = null; sending = true;
    try {
      const body = JSON.stringify(batch);
      const r = await fetch('/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: body.length < 60000 });
      if (r.status === 500) { mode = 'damaged'; notice(DAMAGED); return; }
      if (!r.ok) throw new Error('save');
      notice('');
    } catch {
      waiting = join(batch, waiting || {});
      notice('Your latest work isn\'t saved yet. Open "Start USACO Prep" again and keep this page open. It will save by itself.');
      timer = setTimeout(send, 3000);
      return;
    } finally { sending = false; }
    if (waiting) send();
  }
  function change(c, wait = 0) {
    if (mode === 'browser') { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} return; }
    waiting = join(waiting || {}, c);
    clearTimeout(timer); timer = setTimeout(send, wait);
  }

  async function open() {
    const old = local();
    let r = null;
    try { r = await read(); } catch {}
    if (r?.status === 500) { mode = 'damaged'; notice(DAMAGED); return; }
    let file = null;
    if (r?.ok) try { file = await r.json(); } catch {}
    if (!file) { data = fill(old); return; }
    mode = 'file'; data = fill(file);
    if (!old) return;
    // Move progress from before the file existed. A file with progress wins.
    if (!Object.keys(file).length) { data = fill(old); waiting = old; await send(); if (waiting || mode !== 'file') return; }
    localStorage.removeItem(KEY);
  }

  // Another browser may have saved something while this one was in the background.
  async function refresh() {
    if (mode !== 'file' || waiting || sending) return;
    try {
      const r = await read(); if (!r.ok) return;
      const now = fill(await r.json());
      if (waiting || sending) return;
      const flat = d => JSON.stringify([...PARTS.map(k => Object.entries(d[k]).sort()), Object.entries(d.profile || {}).sort()]);
      if (flat(now) !== flat(data)) { data = now; dispatchEvent(new Event('progress')); }
    } catch {}
  }
  addEventListener('focus', refresh);
  document.addEventListener('visibilitychange', () => { if (document.hidden) send(); else refresh(); });
  addEventListener('pagehide', send);

  const put = (part, id, value) => { if (value === null) delete data[part][id]; else data[part][id] = value; };
  return {
    ready: open(),
    inFile: () => mode === 'file',
    solved: c => !!data.solved[c],
    solve(c) { if (!data.solved[c]) { put('solved', c, Date.now()); change({ solved: { [c]: data.solved[c] } }); } },
    seen: id => !!data.seen[id],
    see(id) { if (!data.seen[id]) { put('seen', id, Date.now()); change({ seen: { [id]: data.seen[id] } }); } },
    recent: days => [...Object.values(data.solved), ...Object.values(data.seen)].filter(t => t > Date.now() - days * 864e5).length,
    profile: () => data.profile,
    setProfile(p) { data.profile = p; change({ profile: p }); },
    draft: c => data.drafts[c],
    setDraft(c, t) { put('drafts', c, t); change({ drafts: { [c]: t } }, 500); }
  };
})();

window.EDITOR = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const tidy = s => s.replace(/\r/g, '').split('\n').map(l => l.trimEnd()).join('\n').trim();
  // Judges ignore extra spaces and blank lines, so we do too.
  const same = (a, b) => a.split(/\s+/).filter(Boolean).join(' ') === b.split(/\s+/).filter(Boolean).join(' ');

  // host: where to put it. o: { cpid, code, sample, onLine, tests, onSolved, label }
  function mount(host, o) {
    const saved = o.tests ? STORE.draft(o.cpid) : null;
    const resetText = o.code ? 'Reset code' : 'Clear code';
    host.innerHTML = `
      <div class="ide${o.tests ? ' own-code' : ''}">
        <div class="ide-code"><textarea aria-label="${esc(o.label)}"></textarea></div>
        <div class="ide-bar">
          <button type="button" class="btn small" data-a="run">Run</button>
          ${o.tests ? '<button type="button" class="btn small tag" data-a="check">Check my answer</button>' : ''}
          <button type="button" class="btn small ghost" data-a="stop" hidden>Stop</button>
          <button type="button" class="btn small ghost" data-a="reset">${resetText}</button>
        </div>
        <div class="ide-io">
          <label>Input<textarea class="in" spellcheck="false" rows="4">${esc(o.sample[0].trimEnd())}</textarea></label>
          <div class="outbox"><span>Output</span><pre class="out" aria-live="polite" tabindex="0">Press Run to see the output.</pre></div>
        </div>
        ${o.tests ? '<div class="grade" aria-live="polite"></div>' : ''}
      </div>`;
    const $ = q => host.querySelector(q), area = $('.ide-code textarea'), out = $('.out');
    area.value = saved ?? o.code;

    let cm = null;
    if (window.CodeMirror) {
      cm = CodeMirror.fromTextArea(area, {
        mode: 'python', lineNumbers: true, indentUnit: 4, viewportMargin: Infinity, inputStyle: 'contenteditable',
        extraKeys: { Tab: c => c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection('    ', 'end'), 'Shift-Tab': c => c.indentSelection('subtract'), Esc: c => c.getInputField().blur(), 'Cmd-Enter': () => run(), 'Ctrl-Enter': () => run() }
      });
      cm.getInputField().setAttribute('aria-label', o.label);
    } else { area.rows = Math.max(10, o.code.split('\n').length + 1); area.className = 'plain-code'; }
    const get = () => cm ? cm.getValue() : area.value;
    const set = t => { if (cm) cm.setValue(t); else area.value = t; };

    let marked = null, wrong = null;
    const mark = n => {
      if (!cm) return;
      if (marked !== null) cm.removeLineClass(marked, 'background', 'cm-here');
      marked = n; if (n !== null) cm.addLineClass(n, 'background', 'cm-here');
    };
    const markError = n => {
      if (!cm) return;
      if (wrong !== null) cm.removeLineClass(wrong, 'background', 'cm-bad');
      wrong = n && n <= cm.lineCount() ? n - 1 : null;
      if (wrong !== null) cm.addLineClass(wrong, 'background', 'cm-bad');
    };
    if (o.tests) {
      const keep = () => STORE.setDraft(o.cpid, get());
      if (cm) cm.on('change', keep); else area.oninput = keep;
    }
    if (cm && o.onLine) cm.on('cursorActivity', () => { if (cm.hasFocus()) o.onLine(cm.getCursor().line); });
    cm?.on('focus', PY.warm);

    let busy = false, stopped = false;
    const working = on => {
      busy = on;
      host.querySelectorAll('[data-a=run],[data-a=check],[data-a=reset]').forEach(b => { b.disabled = on; });
      $('[data-a=stop]').hidden = !on;
    };
    const wait = () => PY.loaded ? 'Running...' : 'Getting Python ready. The first time takes a few seconds...';
    const showError = err => {
      const e = PY.explain(err);
      markError(err.line);
      return `<b class="bad">${esc(e.title)}</b>${e.tip ? `<span class="tip">${esc(e.tip)}</span>` : ''}`;
    };

    async function run() {
      if (busy) return;
      working(true); markError(null); out.textContent = wait();
      const code = get(), input = $('.in').value + '\n';
      const r = await PY.run(code, input);
      working(false);
      const text = tidy(r.out);
      out.innerHTML = esc(text) + (r.err ? (text ? '\n' : '') + showError(r.err) : text ? '' : '<i>Your code ran, but it didn\'t print anything.</i>');
    }

    async function check() {
      if (busy) return;
      const grade = $('.grade'), code = get();
      working(true); stopped = false; markError(null);
      grade.innerHTML = `<p>${wait()}</p><ol class="tests">${o.tests.map((_, n) => `<li>${n + 1}</li>`).join('')}</ol><div class="why"></div>`;
      const tiles = [...grade.querySelectorAll('li')], head = grade.querySelector('p');
      let pass = 0, first = null;
      for (let n = 0; n < o.tests.length; n++) {
        let [input, want] = o.tests[n], note = '';
        if (input.gen) { // a huge test: Python makes the input, so we don't have to store it
          note = input.note;
          const made = await PY.run(input.gen + '\nimport sys; sys.stdout.write(data)', '');
          if (stopped) break;
          if (made.err) { first ??= { n, r: { out: '', err: { type: 'Offline' } }, input: '', want }; break; }
          input = made.out;
        }
        const r = await PY.run(code, input);
        if (stopped) break;
        if (r.err?.type === 'Offline') { first = { n, r, input, want, note }; break; }
        const ok = !r.err && same(r.out, want);
        tiles[n].className = ok ? 'ok' : 'no';
        tiles[n].innerHTML = `${n + 1} <small>${ok ? 'pass' : r.err?.type === 'TimeLimit' ? 'too slow' : r.err ? 'error' : 'wrong'}</small>`;
        if (ok) pass++; else first ??= { n, r, input, want, note };
        if (!ok && n === 0) break; // like USACO: the first test must pass before you see the rest
      }
      working(false);
      if (stopped) { head.textContent = 'Stopped.'; return; }
      if (pass === o.tests.length) {
        head.innerHTML = `<b class="good">All ${pass} tests passed.</b> These are our tests, so submit it on <a href="${o.link}">usaco.org</a> to be sure.`;
        STORE.solve(o.cpid); o.onSolved?.();
        return;
      }
      head.innerHTML = first.r.err?.type === 'Offline' ? '' : first.n === 0 ? '<b>The first test failed</b>, so we stopped there. Get that one working first.' : `<b>${pass} of ${o.tests.length} tests passed.</b> In a real contest, you would get points for those.`;
      const cut = s => s.length > 400 ? s.slice(0, 400) + '\n...' : s;
      grade.querySelector('.why').innerHTML = first.r.err ? `<p>${showError(first.r.err)}</p>${first.r.err.type === 'Offline' ? '' : `<details><summary>Show the input for test ${first.n + 1}${first.note ? `: ${first.note}` : ''}</summary><pre>${esc(cut(first.input))}</pre></details>`}`
        : `<details ${first.input.length < 200 ? 'open' : ''}><summary>Look at test ${first.n + 1}${first.note ? `: ${first.note}` : ''}</summary><div class="diff"><div>Input<pre>${esc(cut(first.input))}</pre></div><div>Expected<pre>${esc(cut(first.want))}</pre></div><div>Your output<pre>${esc(cut(tidy(first.r.out)) || '(nothing)')}</pre></div></div></details>`;
    }

    // Reset asks once, right on the button, because it throws away typed code.
    let sure = 0;
    host.querySelector('.ide-bar').onclick = e => {
      const b = e.target.closest('button'), a = b?.dataset.a;
      if (a === 'run') run();
      if (a === 'check') check();
      if (a === 'stop') { stopped = true; PY.stop(); }
      if (a === 'reset') {
        if (get() !== o.code && !sure) { b.textContent = 'Click again to erase'; sure = setTimeout(() => { sure = 0; b.textContent = resetText; }, 3000); return; }
        clearTimeout(sure); sure = 0; b.textContent = resetText;
        set(o.code); markError(null); if (o.tests) STORE.setDraft(o.cpid, null);
        $('.in').value = o.sample[0].trimEnd(); out.textContent = 'Press Run to see the output.';
        if (o.tests) $('.grade').innerHTML = '';
      }
    };
    return { mark, set, get, focusLine: n => { cm?.scrollIntoView({ line: n, ch: 0 }, 60); mark(n); }, refresh: () => cm?.refresh() };
  }
  return { mount, esc };
})();
