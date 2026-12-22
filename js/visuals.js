// The interactive picture on each topic page. Every visual has:
//   code    lines of Python shown beside it (java-topics.js has the Java)
//   fields  boxes where you can type your own numbers
//   build   turns those values into a list of frames
//   setup   draws the stage once
//   draw    updates the stage for one frame
// A frame is { line, say, vars, ...anything draw() needs }.
window.VISUALS = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const $$ = (el, q) => [...el.querySelectorAll(q)];
  const bad = msg => { throw new Error(msg); };
  function nums(text, lo, hi, min, max, what) {
    const a = text.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (a.some(n => !Number.isInteger(n) || n < lo || n > hi)) bad(`Use whole numbers from ${lo} to ${hi} for the ${what}.`);
    if (a.length < min || a.length > max) bad(`Use ${min === max ? min : `${min} to ${max}`} ${what}.`);
    return a;
  }

  const V = {};

  V['simulation'] = {
    title: 'Walk Bessie along the road',
    code: ['pos = 0', 'for d, steps in moves:', '    if d == "R":', '        pos += steps', '    else:', '        pos -= steps', 'print(pos)'],
    fields: [{ id: 'moves', label: 'Moves (R = right, L = left)', value: 'R4 L6 R3 R5' }],
    build({ moves }) {
      const list = moves.toUpperCase().match(/[LR]\s*\d+/g);
      if (!list || moves.replace(/[LR]\s*\d+|[\s,]/gi, '')) bad('Write moves like R4 L2: a letter, then a number.');
      if (list.length > 10) bad('Use 10 moves or fewer.');
      let pos = 0;
      const f = [{ line: 0, pos, m: -1, say: 'Bessie starts at 0. Her position is the state, the one thing we keep track of.' }];
      list.forEach((t, m) => {
        const d = t[0], s = +t.slice(1);
        pos += d === 'R' ? s : -s;
        if (Math.abs(pos) > 10) bad('That walks off the road. Stay between -10 and 10.');
        f.push({ line: d === 'R' ? 3 : 5, pos, m, say: `The move is ${d}${s}, so pos goes ${d === 'R' ? 'up' : 'down'} by ${s}. Now it is ${pos}.` });
      });
      f.push({ line: 6, pos, m: list.length, say: `No moves are left. The answer is ${pos}.` });
      f.forEach(x => { x.list = list; x.vars = { pos: x.pos }; });
      return f;
    },
    setup(el, f) {
      const ticks = Array.from({ length: 21 }, (_, i) => `<path d="M${40 + i * 28} 196v${i % 5 ? 8 : 16}" stroke="#fff" stroke-width="3"/>${i % 5 ? '' : `<text x="${40 + i * 28}" y="234" text-anchor="middle">${i - 10}</text>`}`).join('');
      el.innerHTML = `<div class="tokens">${f.list.map(t => `<span>${esc(t.replace(/\s/, ''))}</span>`).join('')}</div>
        <svg class="road" viewBox="0 0 640 246"><path d="M0 176h640v70h-640z" fill="#2c8f47"/><path d="M0 176h640v8h-640z" fill="#6cc46a"/>${ticks}
        <g class="mover"><path d="M0 192l-9 16h18z" fill="#ffd02e"/><g transform="translate(-72 60)">${ART.cow('', 0)}</g></g></svg>`;
    },
    draw(el, f) {
      el.querySelector('.mover').style.transform = `translateX(${320 + f.pos * 28}px)`;
      $$(el, '.tokens span').forEach((t, i) => { t.className = i === f.m ? 'on' : i < f.m ? 'past' : ''; });
    }
  };

  V['complete-search'] = {
    title: 'Which two cows fit in the truck?',
    code: ['best = 0', 'for i in range(n):', '    for j in range(i + 1, n):', '        total = w[i] + w[j]', '        if total <= limit:', '            best = max(best, total)', 'print(best)'],
    fields: [{ id: 'w', label: 'Cow weights', value: '3 8 6 12' }, { id: 'limit', label: 'Truck limit', value: '14' }],
    build({ w, limit }) {
      const a = nums(w, 1, 99, 2, 6, 'weights'), [lim] = nums(limit, 1, 200, 1, 1, 'limit');
      let best = 0; const pairs = [];
      const f = [{ line: 0, i: -1, j: -1, say: 'We haven\'t found any pair that fits, so best is 0.', best, pairs: [] }];
      for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
        const t = a[i] + a[j], fits = t <= lim, better = fits && t > best;
        if (better) best = t;
        pairs.push({ i, j, t, fits });
        f.push({ line: fits ? 5 : 4, i, j, best, pairs: pairs.slice(), total: t,
          say: `${a[i]} + ${a[j]} = ${t}. ${!fits ? 'That is too heavy, so we skip it.' : better ? 'It fits, and it is the best so far.' : 'It fits, but it doesn\'t beat the best.'}` });
      }
      f.push({ line: 6, i: -1, j: -1, best, pairs, done: true, say: best ? `We checked all ${pairs.length} pairs. The heaviest load that fits is ${best}.` : `We checked all ${pairs.length} pairs, and none of them fit.` });
      f.forEach(x => { x.a = a; x.vars = { ...(x.total ? { total: x.total } : {}), limit: lim, best: x.best }; });
      return f;
    },
    setup(el, f) {
      el.innerHTML = `<div class="herd">${f.a.map((n, i) => `<svg viewBox="0 0 160 122">${ART.cow(n, i)}</svg>`).join('')}</div><ol class="pairs" aria-label="Pairs checked"></ol>`;
    },
    draw(el, f) {
      $$(el, '.herd svg').forEach((s, i) => { s.classList.toggle('on', i === f.i || i === f.j); });
      el.querySelector('.pairs').innerHTML = f.pairs.map(p => `<li class="${!p.fits ? 'no' : p.t === f.best ? 'best' : ''}">${f.a[p.i]} + ${f.a[p.j]} = <b>${p.t}</b></li>`).join('');
    }
  };

  V['sorting'] = {
    title: 'Which sizes are within K of each other?',
    code: ['sizes.sort()', 'best = 0', 'for i in range(n):', '    count = 0', '    for j in range(i, n):', '        if sizes[j] - sizes[i] <= k:', '            count += 1', '    best = max(best, count)', 'print(best)'],
    fields: [{ id: 'sizes', label: 'Sizes', value: '7 2 14 5 9 4 15' }, { id: 'k', label: 'K', value: '3' }],
    build({ sizes, k }) {
      const a = nums(sizes, 1, 20, 2, 9, 'sizes'), [K] = nums(k, 0, 20, 1, 1, 'K');
      const order = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
      const at = []; order.forEach(([, i], p) => { at[i] = p; });
      const s = order.map(x => x[0]);
      const f = [{ line: -1, at: a.map((_, i) => i), lo: -1, hi: -1, vars: { k: K }, say: 'The sizes are all mixed up, so it is hard to see which ones are close.' },
        { line: 0, at, lo: -1, hi: -1, vars: { k: K }, say: 'After sorting, sizes that are close in value are also close together.' }];
      let best = 0, bl = 0, bh = 0;
      s.forEach((v, i) => {
        let j = i; while (j + 1 < s.length && s[j + 1] - v <= K) j++;
        const c = j - i + 1, win = c > best;
        if (win) { best = c; bl = i; bh = j; }
        f.push({ line: 7, at, lo: i, hi: j, vars: { k: K, count: c, best }, say: `Start at ${v}. Anything up to ${v + K} fits, which gives ${c}. ${win ? 'That is the best so far.' : `The best is still ${best}.`}` });
      });
      f.push({ line: 8, at, lo: bl, hi: bh, vars: { k: K, best }, say: `The biggest group has ${best}: ${s.slice(bl, bh + 1).join(', ')}.` });
      f.forEach(x => { x.a = a; });
      return f;
    },
    setup(el, f) {
      const n = f.a.length, top = Math.max(...f.a);
      el.innerHTML = `<div class="bars" style="--n:${n}">${f.a.map(v => `<div class="bar"><i style="height:${18 + 82 * v / top}%"><b>${v}</b></i></div>`).join('')}</div>`;
    },
    draw(el, f) {
      $$(el, '.bar').forEach((b, i) => {
        b.style.transform = `translateX(${f.at[i] * 100}%)`;
        b.classList.toggle('on', f.at[i] >= f.lo && f.at[i] <= f.hi && f.lo >= 0);
        b.classList.toggle('dim', f.lo >= 0 && (f.at[i] < f.lo || f.at[i] > f.hi));
      });
    }
  };

  V['sets-dictionaries'] = {
    title: 'Count who came to the barn',
    code: ['seen = set()', 'count = {}', 'for name in names:', '    seen.add(name)', '    count[name] = count.get(name, 0) + 1', 'print(len(seen))'],
    fields: [{ id: 'names', label: 'Names, in the order they arrive', value: 'Bessie Elsie Bessie Daisy Elsie Bessie' }],
    build({ names }) {
      const a = names.trim().split(/[\s,]+/).filter(Boolean);
      if (!a.length || a.length > 12) bad('Use 1 to 12 names.');
      if (a.some(x => x.length > 12)) bad('Keep each name to 12 letters or fewer.');
      const c = new Map();
      const f = [{ line: 1, at: -1, rows: [], say: 'The set and the dictionary both start empty.' }];
      a.forEach((n, i) => {
        const old = c.has(n);
        f.push({ line: 3, at: i, hit: n, rows: [...c.keys()].concat(old ? [] : n).map(k => [k, c.get(k) || 0]), say: old ? `${n} is already in the set, so nothing changes. Sets ignore duplicates.` : `${n} is new, so she goes into the set.` });
        c.set(n, (c.get(n) || 0) + 1);
        f.push({ line: 4, at: i, hit: n, up: true, rows: [...c], say: old ? `Look up ${n}, add 1, and her count is now ${c.get(n)}.` : `${n} isn't in the dictionary, so get gives 0. Add 1, and her count is 1.` });
      });
      f.push({ line: 5, at: a.length, rows: [...c], say: `${a.length} arrivals, but only ${c.size} different ${c.size === 1 ? 'cow' : 'cows'}.` });
      f.forEach(x => { x.names = a; x.vars = { 'len(seen)': x.rows.length }; });
      return f;
    },
    setup(el, f) {
      el.innerHTML = `<div class="tokens">${f.names.map(n => `<span>${esc(n)}</span>`).join('')}</div>
        <div class="stores"><div><h4>seen <small>set</small></h4><ul class="bag"></ul></div><div><h4>count <small>${LANG.id === 'java' ? 'map' : 'dictionary'}</small></h4><ul class="book"></ul></div></div>`;
    },
    draw(el, f) {
      $$(el, '.tokens span').forEach((t, i) => { t.className = i === f.at ? 'on' : i < f.at ? 'past' : ''; });
      el.querySelector('.bag').innerHTML = f.rows.map(([k]) => `<li class="${k === f.hit && !f.up ? 'on' : ''}">${esc(k)}</li>`).join('') || '<li class="none">empty</li>';
      el.querySelector('.book').innerHTML = f.rows.filter(r => r[1]).map(([k, v]) => `<li class="${k === f.hit && f.up ? 'on' : ''}"><span>${esc(k)}</span><b>${v}</b></li>`).join('') || '<li class="none">empty</li>';
    }
  };

  V['greedy'] = {
    title: 'Get every cow back on her feet',
    code: ['flips = 0', 'for r in range(n - 1, -1, -1):', '    for c in range(n - 1, -1, -1):', '        if grid[r][c] == 1:', '            flips += 1', '            flip_corner(r, c)', 'print(flips)'],
    fields: [{ id: 'grid', label: 'Grid rows (1 = tipped)', value: '0110 1011 0110 1100' }],
    extra: 'New grid',
    onExtra: () => ({ grid: Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => +(Math.random() < .5)).join('')).join(' ') }),
    build({ grid }) {
      const rows = grid.trim().split(/[\s,]+/), n = rows.length;
      if (n < 2 || n > 5 || rows.some(r => r.length !== n || /[^01]/.test(r))) bad('Use 2 to 5 rows of 0s and 1s, with as many digits in each row as there are rows.');
      const g = rows.map(r => [...r].map(Number)); let flips = 0;
      const snap = () => g.map(r => r.slice());
      const f = [{ line: 0, g: snap(), r: -1, c: -1, flips, say: 'Click any cow to flip everything from the top-left corner to her. Try to get them all standing, then press Play to see the greedy way.' }];
      for (let r = n - 1; r >= 0; r--) for (let c = n - 1; c >= 0; c--) {
        if (!g[r][c]) { f.push({ line: 3, g: snap(), r, c, flips, say: 'This cow is standing, so we must not flip this rectangle. Move on.' }); continue; }
        for (let i = 0; i <= r; i++) for (let j = 0; j <= c; j++) g[i][j] ^= 1;
        flips++;
        f.push({ line: 5, g: snap(), r, c, box: true, flips, say: 'This cow was tipped, and only this rectangle can still reach her. We are forced to flip it.' });
      }
      f.push({ line: 6, g: snap(), r: -1, c: -1, flips, say: `Every cow is standing. The fewest flips is ${flips}, because every flip was forced.` });
      f.forEach(x => { x.vars = { flips: x.flips }; });
      return f;
    },
    setup(el, f, api) {
      const n = f.g.length;
      el.innerHTML = `<div class="field" style="--n:${n}">${f.g.flatMap((row, r) => row.map((_, c) => `<button type="button" data-r="${r}" data-c="${c}"><svg viewBox="0 0 160 122" aria-hidden="true">${ART.cow('', r + c)}</svg></button>`)).join('')}</div>`;
      let mine = null;
      el.querySelector('.field').onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        if (!mine || api.index() !== 0) { mine = { g: api.first().g.map(r => r.slice()), n: 0 }; api.go(0); }
        const R = +b.dataset.r, C = +b.dataset.c;
        for (let i = 0; i <= R; i++) for (let j = 0; j <= C; j++) mine.g[i][j] ^= 1;
        mine.n++;
        const left = mine.g.flat().filter(Boolean).length, best = api.last().flips;
        api.show({ line: -1, g: mine.g, r: R, c: C, box: true, vars: { 'your flips': mine.n },
          say: left ? `You have used ${mine.n} ${mine.n === 1 ? 'flip' : 'flips'}. ${left} ${left === 1 ? 'cow is' : 'cows are'} still tipped.` : mine.n === best ? `All standing in ${mine.n}. That is the fewest possible!` : `All standing in ${mine.n} flips. It can be done in ${best}. Press Reset to try again, or Play to see how.` });
        if (!left) mine = null;
      };
      el.reset = () => { mine = null; };
    },
    draw(el, f) {
      $$(el, '.field button').forEach(b => {
        const r = +b.dataset.r, c = +b.dataset.c, down = f.g[r][c];
        b.classList.toggle('down', !!down);
        b.classList.toggle('on', r === f.r && c === f.c);
        b.classList.toggle('box', !!f.box && r <= f.r && c <= f.c);
        b.setAttribute('aria-label', `Row ${r + 1}, column ${c + 1}, ${down ? 'tipped' : 'standing'}. Flip from the top-left to here.`);
      });
    }
  };

  V['rectangles'] = {
    title: 'Drag the rectangles and watch the overlap',
    code: ['left   = max(ax1, bx1)', 'right  = min(ax2, bx2)', 'bottom = max(ay1, by1)', 'top    = min(ay2, by2)', 'width  = max(0, right - left)', 'height = max(0, top - bottom)', 'area   = width * height'],
    fields: [], live: true,
    state: { a: [2, 2, 11, 9], b: [7, 5, 17, 11] },
    build() {
      const { a, b } = this.state;
      const left = Math.max(a[0], b[0]), right = Math.min(a[2], b[2]), bottom = Math.max(a[1], b[1]), top = Math.min(a[3], b[3]);
      const width = Math.max(0, right - left), height = Math.max(0, top - bottom);
      const say = [`Left sides are at ${a[0]} and ${b[0]}. The overlap can't start until both have started, so take the larger: ${left}.`,
        `Right sides are at ${a[2]} and ${b[2]}. It ends as soon as one of them ends, so take the smaller: ${right}.`,
        `Bottoms are at ${a[1]} and ${b[1]}. Take the larger: ${bottom}.`,
        `Tops are at ${a[3]} and ${b[3]}. Take the smaller: ${top}.`,
        right > left ? `${right} - ${left} = ${width}, so the overlap is ${width} wide.` : `${right} - ${left} isn't positive, so they don't overlap across. The width is 0.`,
        top > bottom ? `${top} - ${bottom} = ${height}, so the overlap is ${height} tall.` : `${top} - ${bottom} isn't positive, so they don't overlap up and down. The height is 0.`,
        width && height ? `${width} × ${height} = ${width * height}. Drag either rectangle to change it.` : 'One of the lengths is 0, so there is no overlap. Drag them together.'];
      const all = Object.entries({ left, right, bottom, top, width, height, area: width * height });
      return say.map((s, i) => ({ line: i, say: s, n: i, left, right, bottom, top, width, height, vars: Object.fromEntries(all.slice(0, i + 1)) }));
    },
    setup(el, f, api) {
      const grid = Array.from({ length: 21 }, (_, i) => `<path d="M${i * 30} 0v390"/>`).join('') + Array.from({ length: 14 }, (_, i) => `<path d="M0 ${i * 30}h600"/>`).join('');
      el.innerHTML = `<svg class="plane" viewBox="-8 -8 616 406"><g stroke="#0e1f2b" stroke-opacity=".12" stroke-width="1.500">${grid}</g>
        <g class="rect" data-k="a" tabindex="0" role="button"><rect fill="#fff"/><text>A</text></g>
        <g class="rect" data-k="b" tabindex="0" role="button"><rect fill="#ffd02e"/><text>B</text></g>
        <rect class="both"/><path class="guide"/></svg>`;
      const S = this.state, svg = el.querySelector('svg');
      const move = (k, dx, dy) => {
        const r = S[k]; dx = Math.max(-r[0], Math.min(20 - r[2], dx)); dy = Math.max(-r[1], Math.min(13 - r[3], dy));
        if (dx || dy) { S[k] = [r[0] + dx, r[1] + dy, r[2] + dx, r[3] + dy]; api.rebuild(); }
      };
      $$(el, '.rect').forEach(g => {
        const k = g.dataset.k; let from;
        const at = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x / 30, p.y / 30]; };
        g.onpointerdown = e => { from = { p: at(e), r: S[k].slice() }; g.setPointerCapture(e.pointerId); };
        g.onpointermove = e => { if (!from) return; const p = at(e); move(k, from.r[0] + Math.round(p[0] - from.p[0]) - S[k][0], from.r[1] - Math.round(p[1] - from.p[1]) - S[k][1]); };
        g.onpointerup = g.onpointercancel = () => { from = null; };
        g.onkeydown = e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (d) { e.preventDefault(); move(k, ...d); } };
      });
    },
    draw(el, f) {
      const put = (r, [x1, y1, x2, y2]) => { r.setAttribute('x', x1 * 30); r.setAttribute('y', (13 - y2) * 30); r.setAttribute('width', (x2 - x1) * 30); r.setAttribute('height', (y2 - y1) * 30); };
      $$(el, '.rect').forEach(g => {
        const k = g.dataset.k, r = this.state[k], t = g.querySelector('text');
        put(g.querySelector('rect'), r);
        t.setAttribute('x', k === 'a' ? r[0] * 30 + 14 : r[2] * 30 - 30); t.setAttribute('y', k === 'a' ? (13 - r[1]) * 30 - 14 : (13 - r[3]) * 30 + 30);
        g.setAttribute('aria-label', `Rectangle ${k.toUpperCase()}, from ${r[0]}, ${r[1]} to ${r[2]}, ${r[3]}. Use the arrow keys to move it.`);
      });
      const both = el.querySelector('.both'), on = f.width && f.height && f.n >= 3;
      put(both, on ? [f.left, f.bottom, f.right, f.top] : [0, 0, 0, 0]);
      const y = v => (13 - v) * 30;
      el.querySelector('.guide').setAttribute('d', [`M${f.left * 30} 0v390`, `M${f.right * 30} 0v390`, `M0 ${y(f.bottom)}h600`, `M0 ${y(f.top)}h600`, '', '', ''][f.n]);
    }
  };

  // Puts a visual on the page, with the same controls every time.
  function mount(host, id) {
    const v = LANG.visual(V[id], id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frames = [], i = 0, timer = null, shown = '';
    host.innerHTML = `
      <div class="shell"><div class="core viz">
        <div class="stage"></div>
        <pre class="snip" aria-label="Code for this picture"><code>${v.code.map(l => `<span>${esc(l)}</span>`).join('')}</code></pre>
      </div>
      <div class="viz-foot">
        <p class="say" aria-live="polite"></p>
        <div class="vars"></div>
        <div class="controls">
          <button type="button" class="btn small" data-a="play">Play</button>
          <button type="button" class="btn small plain" data-a="back">Back</button>
          <button type="button" class="btn small plain" data-a="step">Step</button>
          <button type="button" class="btn small plain" data-a="reset">Reset</button>
          ${v.extra ? `<button type="button" class="btn small plain" data-a="extra">${v.extra}</button>` : ''}
          <span class="count"></span>
        </div>
        ${v.fields.length ? `<form class="own">${v.fields.map(f => `<label for="v-${f.id}">${f.label}<input id="v-${f.id}" name="${f.id}" value="${esc(f.value)}" autocomplete="off" spellcheck="false"></label>`).join('')}<button class="btn small plain">Use these</button><p class="err" role="alert"></p></form>` : ''}
      </div></div>`;
    const $ = q => host.querySelector(q), stage = $('.stage'), form = $('form');
    const act = a => $(`[data-a=${a}]`);

    const show = f => {
      v.draw(stage, f);
      $$(host, '.snip span').forEach((s, n) => s.classList.toggle('on', n === f.line));
      $('.say').textContent = f.say;
      const vars = Object.entries(f.vars || {}).map(([k, x]) => `<span>${esc(k)} = <b>${esc(x)}</b></span>`).join('');
      if (vars !== shown) $('.vars').innerHTML = shown = vars;
    };
    const go = n => {
      i = Math.max(0, Math.min(frames.length - 1, n));
      show(frames[i]);
      act('back').disabled = i === 0; act('step').disabled = i === frames.length - 1;
      $('.count').textContent = `${i + 1} of ${frames.length}`;
      if (i === frames.length - 1) pause();
    };
    const pause = () => { clearInterval(timer); timer = null; act('play').textContent = i === frames.length - 1 ? 'Play again' : 'Play'; };
    const play = () => {
      if (i === frames.length - 1) go(0);
      act('play').textContent = 'Pause';
      timer = setInterval(() => { if (!host.isConnected) return clearInterval(timer); go(i + 1); }, calm ? 2200 : 1500);
      go(i + 1);
    };
    const api = { index: () => i, first: () => frames[0], last: () => frames[frames.length - 1], show: f => show(v.frame ? v.frame(f) : f), go, note: t => { $('.say').textContent = t; }, rebuild: () => { pause(); frames = v.build({}); go(frames.length - 1); } };
    const values = () => form ? Object.fromEntries(new FormData(form)) : {};
    const load = () => {
      pause();
      if (form) $('.err').textContent = '';
      try { frames = v.build(values()); } catch (e) { $('.err').textContent = e.message; return; }
      v.setup(stage, frames[0], api);
      go(v.live ? frames.length - 1 : 0); act('play').textContent = 'Play';
    };
    $('.controls').onclick = e => {
      const a = e.target.dataset.a;
      if (a === 'play') return timer ? pause() : play();
      if (!a) return;
      pause();
      if (a === 'step') go(i + 1);
      if (a === 'back') go(i - 1);
      if (a === 'reset') { stage.reset?.(); go(v.live ? frames.length - 1 : 0); }
      if (a === 'extra') { Object.entries(v.onExtra()).forEach(([k, x]) => { form.elements[k].value = x; }); load(); }
      act('play').textContent = i === frames.length - 1 ? 'Play again' : 'Play';
    };
    if (form) form.onsubmit = e => { e.preventDefault(); load(); };
    load();
    return () => clearInterval(timer);
  }
  return { mount, defs: V, tools: { esc, bad, nums, $$ } };
})();
