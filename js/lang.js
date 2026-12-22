// Python or Java. The choice is kept with the person's other answers.
// Lessons are written for Python first, and java-topics.js lists what differs.
window.LANG = (() => {
  const OLD = 'usaco-prep-lang'; // only used before the setup questions are answered
  const ALL = {
    python: { name: 'Python', mode: 'python', run: PY, blank: 'Your code ran, but it didn\'t print anything.', easy: 'input() and print()' },
    java: { name: 'Java', mode: 'text/x-java', run: JAVA, blank: 'Your code ran, but it didn\'t print anything.', easy: 'Scanner and System.out' }
  };
  let id = 'python';

  // Put the chosen language's words into TOPICS.
  const mix = (a, b) => b ? a.map((x, i) => b[i] ?? x) : a;
  const python = TOPICS.map(t => ({ ...t, example: { ...t.example }, practice: t.practice.map(p => ({ ...p })) }));
  const java = python.map(t => {
    const j = JAVA_TOPICS.topics[t.id];
    return {
      ...t, name: j.name || t.name, idea: mix(t.idea, j.idea), spot: j.spot || t.spot, trap: j.trap || t.trap,
      example: { ...t.example, ...j.example, code: j.code },
      practice: t.practice.map(p => {
        const q = JAVA_TOPICS.practice[p.cpid], out = { ...p, hints: mix(p.hints, q.hints), solution: q.solution };
        Object.entries(q.more || {}).forEach(([k, text]) => { out[k] = `${p[k]} ${text}`; });
        return out;
      })
    };
  });

  function sync() {
    let want = STORE.profile()?.lang;
    if (!want) try { want = localStorage.getItem(OLD); } catch {}
    id = ALL[want] ? want : 'python';
    TOPICS.forEach((t, i) => Object.assign(t, (id === 'java' ? java : python)[i]));
  }
  function set(next) {
    const me = STORE.profile();
    if (me) STORE.setProfile({ ...me, lang: next }); else try { localStorage.setItem(OLD, next); } catch {}
    sync();
  }

  // A visual with its code, its highlighted line and its words changed to Java
  function visual(v, key) {
    const j = JAVA_TOPICS.visuals[key];
    if (id !== 'java') return v;
    const say = s => typeof s === 'string' ? (j.words || []).reduce((t, [a, b]) => t.replace(a, b), s) : s;
    const out = Object.create(v);
    out.code = j.code;
    out.build = x => v.build.call(out, x).map(f => frame(f));
    const frame = f => ({ ...f, line: f.line < 0 ? f.line : j.map[f.line], say: say(f.say), vars: f.vars && Object.fromEntries(Object.entries(f.vars).map(([k, x]) => [say(k), say(x)])) });
    out.frame = frame; // for frames a visual makes while you play with it
    return out;
  }
  const toggle = () => `<div class="lang" role="group" aria-label="Language">${Object.entries(ALL).map(([k, l]) => `<button type="button" data-lang="${k}" aria-pressed="${k === id}">${l.name}</button>`).join('')}</div>`;
  // Python drafts keep their old names, so nobody loses saved work.
  const draft = cpid => id === 'python' ? cpid : `${id}:${cpid}`;
  return { sync, set, visual, toggle, draft, get id() { return id; }, get now() { return ALL[id]; } };
})();
