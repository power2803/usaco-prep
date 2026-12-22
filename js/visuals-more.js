// The interactive pictures for the topics in topics-more.js.
// They work the same way as the ones in visuals.js.
{
  const V = VISUALS.defs, { esc, bad, nums, $$ } = VISUALS.tools;

  V['lists'] = {
    title: 'Turn a line of text into numbers',
    code: ['line = input()', 'parts = line.split()', 'a = [int(p) for p in parts]', 'total = 0', 'for i in range(len(a)):', '    total += a[i]', 'print(total)'],
    fields: [{ id: 'line', label: 'The line of input', value: '4 7 2 9 5' }],
    build({ line }) {
      const a = nums(line, -99, 99, 1, 8, 'numbers');
      const f = [{ line: 0, mode: 'text', say: 'input() gives you one long piece of text. Python doesn\'t know there are numbers in it yet.' },
        { line: 1, mode: 'parts', say: 'split() cuts it at the spaces. Now you have a list, but each piece is still text.' },
        { line: 2, mode: 'nums', say: 'int() turns each piece into a number, so you can do math. The positions below start at 0.' }];
      let total = 0;
      a.forEach((v, i) => { total += v; f.push({ line: 5, mode: 'nums', i, vars: { i, 'a[i]': v, total }, say: `Position ${i} holds ${v}. The total is now ${total}.` }); });
      f.push({ line: 6, mode: 'nums', i: -1, vars: { total }, say: `The last position was ${a.length - 1}, not ${a.length}, because we started at 0. The answer is ${total}.` });
      f.forEach(x => { x.a = a; });
      return f;
    },
    setup(el) { el.innerHTML = '<div class="cells"></div>'; },
    draw(el, f) {
      const box = el.querySelector('.cells');
      box.className = 'cells ' + f.mode;
      box.innerHTML = f.mode === 'text' ? `<div><b>"${f.a.join(' ')}"</b></div>` : f.a.map((v, i) => `<div class="${i === f.i ? 'on' : ''}"><b>${f.mode === 'parts' ? `"${v}"` : v}</b><small>${i}</small></div>`).join('');
    }
  };

  V['speed'] = {
    title: 'Watch the steps pile up',
    code: ['# one loop: N steps', 'for i in range(n):', '    work()', '', '# sorting: about N log N steps', 'a.sort()', '', '# a loop in a loop: N x N steps', 'for i in range(n):', '    for j in range(n):', '        work()'],
    fields: [{ id: 'n', label: 'Try your own N (up to 1,000,000)', value: '5000' }],
    build({ n }) {
      const [own] = nums(n.replace(/,/g, ''), 1, 1000000, 1, 1, 'N');
      const PER = LANG.id === 'java' ? 2e8 : 2e7; // our rough guess at simple steps in one second
      const time = s => { const t = s / PER; return t < .1 ? 'instant' : t < 1 ? 'under a second' : t < 90 ? `about ${Math.round(t)} s` : t < 5400 ? `about ${Math.round(t / 60)} min` : `about ${Math.round(t / 3600)} hours`; };
      const frame = N => {
        const rows = [['One loop', N], ['Sorting', Math.round(N * Math.max(1, Math.log2(N)))], ['Loop in a loop', N * N]].map(([name, s]) => ({ name, s, time: time(s), ok: s / PER <= 4 }));
        return { rows, N, line: rows[2].ok ? 9 : 1, vars: { n: N.toLocaleString('en-US') } };
      };
      const f = [...new Set([10, 100, 1000, 10000, 100000])].map(N => ({ ...frame(N), say: { 10: 'When N is tiny, anything is fast enough.', 100: 'At 100, a loop in a loop is still instant.', 1000: 'At 1,000, a loop in a loop is a million steps. That is still fine.', 10000: 'At 10,000, it is 100 million steps. That is now too slow for a 4-second limit.', 100000: 'At 100,000, a loop in a loop takes minutes. One loop, or sorting, is still instant.' }[N] }));
      const mine = frame(own), ok = mine.rows[2].ok;
      f.push({ ...mine, say: `With your N of ${own.toLocaleString('en-US')}, a loop in a loop ${ok ? 'should be fast enough' : 'is too slow, so look for one loop or a sort'}. These times are rough guesses.` });
      return f;
    },
    setup(el) { el.innerHTML = '<ul class="race"></ul>'; },
    draw(el, f) {
      el.querySelector('.race').innerHTML = f.rows.map(r => `<li class="${r.ok ? 'ok' : 'no'}"><b>${r.name}</b><span>${r.s.toLocaleString('en-US')} ${r.s === 1 ? 'step' : 'steps'}</span><i><u style="transform:scaleX(${Math.max(.015, Math.log10(r.s + 1) / 12)})"></u></i><em>${r.time}</em></li>`).join('') + '<li class="note">Each bar grows by the same amount when the steps get 10 times bigger.</li>';
    }
  };

  V['recursion'] = {
    title: 'Every choice splits in two',
    code: ['def choose(i, total):', '    if i == n:', '        print(total)', '        return', '    choose(i + 1, total)', '    choose(i + 1, total + a[i])', '', 'choose(0, 0)'],
    fields: [{ id: 'a', label: 'Three numbers', value: '3 5 2' }],
    build({ a }) {
      const v = nums(a, 1, 50, 3, 3, 'numbers'), f = [], done = [];
      f.push({ line: 7, path: '', say: 'For each number, choose to skip it or take it. We start at the top, with nothing chosen.' });
      const go = path => {
        const i = path.length, total = [...path].reduce((s, c, k) => s + (c === '1' ? v[k] : 0), 0);
        if (i) f.push({ line: +path[i - 1] ? 5 : 4, path, vars: { i, total }, say: path[i - 1] === '1' ? `Take ${v[i - 1]}. The total is now ${total}.` : `Skip ${v[i - 1]}. The total stays at ${total}.` });
        if (i === 3) { done.push(path); const last = f[f.length - 1]; last.line = 2; last.say += ` No numbers are left, so print ${total} and go back up.`; last.done = done.slice(); return; }
        go(path + '0'); go(path + '1');
      };
      go('');
      f.push({ line: 7, path: null, done: done.slice(), say: 'That is all 8 combinations, from one short function. Each extra number would double that.' });
      let d = []; f.forEach(x => { x.done = d = x.done || d; x.v = v; });
      return f;
    },
    setup(el, f) {
      const at = p => [320 + [...p].reduce((s, c, k) => s + (c === '1' ? 1 : -1) * 160 / 2 ** k, 0), 36 + p.length * 84];
      const all = ['']; for (const p of all) if (p.length < 3) all.push(p + '0', p + '1');
      const sum = p => [...p].reduce((s, c, k) => s + (c === '1' ? f.v[k] : 0), 0);
      el.innerHTML = `<svg class="tree" viewBox="0 0 640 330" role="img" aria-label="A tree of choices. Each level is one number, skipped on the left or taken on the right.">${all.slice(1).map(p => { const [x, y] = at(p), [a, b] = at(p.slice(0, -1)); return `<path data-p="${p}" d="M${a} ${b}L${x} ${y}"/>`; }).join('')}
        ${all.map(p => { const [x, y] = at(p); return `<g data-p="${p}" transform="translate(${x} ${y})"><circle r="${p.length === 3 ? 24 : 21}"/><text y="7" text-anchor="middle">${sum(p)}</text></g>`; }).join('')}</svg><p class="legend">Left: skip the number. Right: take it.</p>`;
    },
    draw(el, f) {
      $$(el, '[data-p]').forEach(n => { const p = n.dataset.p; n.classList.toggle('on', f.path !== null && f.path.startsWith(p)); n.classList.toggle('past', f.done.some(d => d.startsWith(p))); });
    }
  };

  const FARM = { B: [1, 1], L: [1, 8], R: [4, 5] }, NAMES = { B: 'barn', L: 'lake', R: 'rock' };
  V['casework'] = {
    title: 'Move things around to find the special case',
    code: ['cows = rows + cols - 1', 'if br == lr == rr:', '    if rock is between them:', '        cows += 2', 'if bc == lc == rc:', '    if rock is between them:', '        cows += 2', 'print(cows)'],
    fields: [], live: true, pick: 'R',
    state: structuredClone(FARM),
    build() {
      const { B, L, R } = this.state, f = [];
      const rows = Math.abs(B[0] - L[0]), cols = Math.abs(B[1] - L[1]); let cows = rows + cols - 1;
      const mid = k => R[k] > Math.min(B[k], L[k]) && R[k] < Math.max(B[k], L[k]);
      f.push({ line: 0, vars: { cows }, say: `They are ${rows} rows and ${cols} columns apart, so usually you need ${rows} + ${cols} - 1 = ${cows} ${cows === 1 ? 'cow' : 'cows'}.` });
      let special = false;
      [['row', 0, 1], ['column', 1, 4]].forEach(([word, k, line]) => {
        const lined = B[k] === L[k] && L[k] === R[k], hit = lined && mid(1 - k);
        if (hit) { cows += 2; special = true; }
        f.push({ line: hit ? line + 2 : lined ? line + 1 : line, vars: { cows }, say: hit ? `All three share a ${word}, and the rock is in the way. Going around it takes 2 more cows.` : lined ? `All three share a ${word}, but the rock isn't between them. Nothing changes.` : `Are all three in the same ${word}? No, so this case doesn't apply.` });
      });
      f.push({ line: 7, vars: { cows }, say: `The answer is ${cows}. ${special ? 'You found the special case.' : 'Now try to put the rock right between the barn and the lake.'}` });
      return f;
    },
    setup(el, f, api) {
      const S = this.state;
      el.innerHTML = `<div class="row picks">${Object.entries(NAMES).map(([k, n]) => `<button type="button" class="btn small plain" data-pick="${k}">Move the ${n}</button>`).join('')}</div>
        <div class="farm">${Array.from({ length: 60 }, (_, i) => `<button type="button" data-i="${i}"></button>`).join('')}</div>`;
      el.reset = () => { Object.assign(S, structuredClone(FARM)); this.pick = 'R'; api.rebuild(); };
      el.onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.pick) { this.pick = b.dataset.pick; api.go(api.index()); return; }
        const p = [b.dataset.i / 10 | 0, b.dataset.i % 10], other = Object.keys(S).find(k => S[k][0] === p[0] && S[k][1] === p[1]);
        if (other) { this.pick = other; api.go(api.index()); return; }
        // USACO promises that the barn and the lake never touch.
        const mate = { B: 'L', L: 'B' }[this.pick];
        if (mate && Math.abs(S[mate][0] - p[0]) + Math.abs(S[mate][1] - p[1]) < 2) { api.note('The barn and the lake are never right next to each other in this problem. Try another square.'); return; }
        S[this.pick] = p; api.rebuild();
      };
    },
    draw(el) {
      const S = this.state, key = p => p[0] * 10 + p[1], goal = key(S.B), rock = key(S.R);
      // Shortest way around the rock, for the picture
      const from = { [key(S.L)]: -1 }, q = [key(S.L)];
      for (const u of q) for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const r = (u / 10 | 0) + dr, c = u % 10 + dc, w = r * 10 + c;
        if (r >= 0 && r < 6 && c >= 0 && c < 10 && w !== rock && !(w in from)) { from[w] = u; q.push(w); }
      }
      const path = new Set(); for (let u = from[goal]; u >= 0; u = from[u]) path.add(u); path.delete(key(S.L));
      $$(el, '[data-pick]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pick === this.pick));
      $$(el, '.farm button').forEach((b, i) => {
        const k = Object.keys(S).find(k => key(S[k]) === i);
        b.className = k ? `at-${k}${k === this.pick ? ' picked' : ''}` : path.has(i) ? 'cow-spot' : '';
        b.innerHTML = k || '';
        b.setAttribute('aria-label', `Row ${(i / 10 | 0) + 1}, column ${i % 10 + 1}, ${k ? NAMES[k] : path.has(i) ? 'cow' : 'empty'}`);
      });
    }
  };

  V['graphs'] = {
    title: 'Follow the arrows',
    code: ['found = [start]', 'for s in found:', '    for t in to[s]:', '        if t not in found:', '            found.append(t)', 'print(len(found))'],
    fields: [{ id: 'e', label: 'Arrows (1>2 means 1 leads to 2)', value: '1>2 2>3 3>1 3>4 5>4 5>6' }, { id: 's', label: 'Start at', value: '1' }],
    build({ e, s }) {
      const edges = e.trim().split(/[\s,]+/).map(x => { const m = x.match(/^([1-8])>([1-8])$/); if (!m || m[1] === m[2]) bad('Write arrows like 1>2, using dots 1 to 8.'); return [+m[1], +m[2]]; });
      if (edges.length > 14) bad('Use 14 arrows or fewer.');
      const n = Math.max(...edges.flat()), [start] = nums(s, 1, n, 1, 1, 'start');
      const found = [start], f = [{ line: 0, say: `Start with only ${start} in the list.`, at: start }];
      f[0].found = [start];
      for (const u of found) {
        const out = edges.filter(x => x[0] === u);
        if (!out.length) f.push({ line: 2, at: u, found: found.slice(), say: `Nothing leads out of ${u}. Move on to the next dot in the list.` });
        for (const [, t] of out) {
          const old = found.includes(t); if (!old) found.push(t);
          f.push({ line: old ? 3 : 4, at: u, edge: [u, t], found: found.slice(), say: old ? `${u} leads to ${t}, but we already found ${t}. Skipping it is what stops us going in circles.` : `${u} leads to ${t}, and ${t} is new. Add it to the list.` });
        }
      }
      f.push({ line: 5, at: 0, found: found.slice(), say: found.length === n ? `The list has ended. From ${start}, you can reach every dot.` : `The list has ended. From ${start}, you can reach ${found.length} of the ${n} dots, counting itself.` });
      f.forEach(x => { x.edges = edges; x.n = n; x.vars = { found: `[${x.found.join(', ')}]` }; });
      return f;
    },
    setup(el, f) {
      const at = i => { const a = (i - 1) / f.n * 2 * Math.PI - Math.PI / 2; return [250 + 190 * Math.cos(a), 160 + 122 * Math.sin(a)]; };
      el.innerHTML = `<svg class="graph" viewBox="0 0 500 320" role="img" aria-label="Dots joined by arrows">
        ${f.edges.map(([a, b]) => { const [x1, y1] = at(a), [x2, y2] = at(b), d = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / d, v = (y2 - y1) / d, s = 7, X = x2 - u * 28 - v * s, Y = y2 - v * 28 + u * s;
          return `<g data-e="${a}>${b}"><path d="M${x1 + u * 25 - v * s} ${y1 + v * 25 + u * s}L${X - u * 10} ${Y - v * 10}"/><path class="tip" d="M${X} ${Y}L${X - u * 17 - v * 9} ${Y - v * 17 + u * 9}L${X - u * 17 + v * 9} ${Y - v * 17 - u * 9}z"/></g>`; }).join('')}
        ${Array.from({ length: f.n }, (_, i) => { const [x, y] = at(i + 1); return `<g data-d="${i + 1}" transform="translate(${x} ${y})"><circle r="24"/><text y="8" text-anchor="middle">${i + 1}</text></g>`; }).join('')}</svg>`;
    },
    draw(el, f) {
      $$(el, '[data-d]').forEach(g => { const d = +g.dataset.d; g.setAttribute('class', d === f.at ? 'on' : f.found.includes(d) ? 'past' : ''); });
      $$(el, '[data-e]').forEach(g => { g.setAttribute('class', f.edge && g.dataset.e === f.edge.join('>') ? 'on' : ''); });
    }
  };

  V['ad-hoc'] = {
    title: 'Ignore the letters, look at what is wrong',
    code: ['blocks = 0', 'inside = False', 'for i in range(n):', '    if a[i] != b[i]:', '        if not inside:', '            blocks += 1', '        inside = True', '    else:', '        inside = False', 'print(blocks)'],
    fields: [{ id: 'a', label: 'A, what you want', value: 'GHHGGHGG' }, { id: 'b', label: 'B, what you have', value: 'GGGGGHHG' }],
    build({ a, b }) {
      const A = a.trim().toUpperCase(), B = b.trim().toUpperCase();
      if (/[^GH]/.test(A + B) || !A) bad('Use only the letters G and H.');
      if (A.length !== B.length || A.length > 12) bad('Make both lines the same length, up to 12 letters.');
      const f = [{ line: 1, i: -1, blocks: 0, inside: false, say: 'Two lines of cows. We want B to become A, by flipping stretches of neighbors.' }];
      let blocks = 0, inside = false;
      [...A].forEach((ch, i) => {
        const wrong = ch !== B[i], start = wrong && !inside;
        if (start) blocks++;
        inside = wrong;
        f.push({ line: start ? 5 : wrong ? 6 : 8, i, blocks, inside, say: start ? `Position ${i} is wrong, and a new block starts here. That makes ${blocks}.` : wrong ? `Position ${i} is wrong too, but it is in the same block. One flip fixes them together.` : `Position ${i} already matches.` });
      });
      f.push({ line: 9, i: A.length, blocks, inside: false, say: blocks ? `${blocks} separate ${blocks === 1 ? 'block' : 'blocks'}, so ${blocks} ${blocks === 1 ? 'flip' : 'flips'}. We never needed to know which cows were G or H.` : 'Nothing is wrong, so no flips are needed.' });
      f.forEach(x => { x.A = A; x.B = B; x.vars = { blocks: x.blocks, inside: x.inside ? 'True' : 'False' }; });
      return f;
    },
    setup(el, f) {
      const row = (name, s) => `<div><h4>${name}</h4><ol style="--n:${s.length}">${[...s].map(c => `<li>${esc(c)}</li>`).join('')}</ol></div>`;
      el.innerHTML = `<div class="match">${row('A', f.A)}${row('B', f.B)}${row('Wrong?', ' '.repeat(f.A.length))}</div>`;
    },
    draw(el, f) {
      const rows = $$(el, 'ol').map(o => [...o.children]);
      [...f.A].forEach((c, i) => {
        const seen = i <= f.i, wrong = c !== f.B[i];
        rows.forEach((r, k) => { r[i].className = (i === f.i ? 'on ' : '') + (k === 2 && seen ? wrong ? 'bad' : 'fine' : ''); });
        rows[2][i].textContent = !seen ? '' : wrong ? '×' : '✓';
      });
    }
  };
}
