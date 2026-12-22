// Pages and navigation. Each page has its own #name in the address.
{
  const { esc } = EDITOR, { cow, icon, arrow, hill } = ART;
  const main = document.getElementById('main');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion = !!window.gsap && !calm;
  window.gsap?.ticker.lagSmoothing(0); // finish on time, even if the tab was in the background
  if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  const link = c => `https://usaco.org/index.php?page=viewproblem2&cpid=${c}`;
  const DATES = PLAN.DATES;
  let cleanup = [];

  /* ---------- Setup: a few questions the first time ---------- */
  const hills = '<svg class="hills" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120q180-90 420-30t460-30 320 20v220h-1200z" fill="#7fcf7a"/><path d="M0 190q300-60 620-14t580-26v150h-1200z" fill="#4cb35c"/><path d="M0 236q500-30 1200-4v68h-1200z" fill="#2c8f47"/></svg>';
  function setup() {
    const editing = !!STORE.profile(), me = { known: [], lang: LANG.id, ...STORE.profile() }, Q = PLAN.QUESTIONS;
    let at = 0;
    main.innerHTML = `<section class="setup"><div class="wrap ask"></div>
      <div class="scene" aria-hidden="true">${hills}<div class="walk"><svg viewBox="0 0 160 122">${cow('', 1)}</svg></div></div></section>`;
    const box = main.querySelector('.ask'), walk = main.querySelector('.walk');
    const finish = () => { STORE.setProfile(me); LANG.sync(); if (location.hash === '#home' || !location.hash) route(); else location.hash = 'home'; };
    const go = n => { if (n >= Q.length) return finish(); at = Math.max(0, n); draw(true); };
    function draw(focus) {
      const of = x => typeof x === 'function' ? x(me) : x;
      const q = { ...Q[at], id: of(Q[at].id), ask: of(Q[at].ask) }, opts = typeof q.options === 'function' ? q.options() : q.options;
      walk.style.transform = `translateX(${at / (Q.length - 1) * 100}%)`;
      box.innerHTML = `${at || editing ? '' : '<p class="hello">Welcome. A few quick questions, and we\'ll make you a plan.</p>'}
        <p class="step-no">Question ${at + 1} of ${Q.length}</p><h1 tabindex="-1">${q.ask}</h1>${q.why ? `<p class="qwhy">${q.why}</p>` : ''}
        ${q.kind === 'text' ? `<form><input name="v" aria-label="Your name" maxlength="24" autocomplete="given-name" value="${esc(me.name || '')}"></form>`
          : q.kind === 'many' ? `<div class="chips">${TOPICS.map(t => `<button type="button" data-v="${t.id}" aria-pressed="${me.known.includes(t.id)}">${t.name}</button>`).join('')}</div>`
          : `<div class="options">${opts.map(o => `<button type="button" data-v="${o[0]}" aria-pressed="${me[q.id] === o[0]}"><b>${o[1]}</b>${o[2] ? `<span>${o[2]}</span>` : ''}</button>`).join('')}</div>`}
        <div class="row">${at ? '<button type="button" class="btn plain" data-a="back">Back</button>' : ''}${q.kind || me[q.id] ? `<button type="button" class="btn" data-a="next">${at === Q.length - 1 ? editing ? 'Save my answers' : 'Make my plan' : 'Next'}${arrow}</button>` : ''}
          ${editing ? '<a class="btn plain" href="#home">Cancel</a>' : '<button type="button" class="link" data-a="skip">Skip the questions</button>'}</div>
        ${at ? '' : `<p class="fine">${STORE.inFile() ? 'Your answers and progress are saved in a file on this computer.' : 'Your answers and progress are saved only in this browser.'} Unofficial study guide, not affiliated with or endorsed by USACO.</p>`}`;
      const form = box.querySelector('form'), keep = () => { if (form) me.name = form.elements.v.value.trim(); };
      if (form) form.onsubmit = e => { e.preventDefault(); keep(); go(at + 1); };
      box.onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.v && q.kind === 'many') {
          const on = !me.known.includes(b.dataset.v);
          me.known = on ? [...me.known, b.dataset.v] : me.known.filter(k => k !== b.dataset.v);
          b.setAttribute('aria-pressed', on);
        } else if (b.dataset.v) { me[q.id] = b.dataset.v; go(at + 1); }
        const a = b.dataset.a; if (a) keep();
        if (a === 'back') go(at - 1);
        if (a === 'next') go(at + 1);
        if (a === 'skip') finish();
      };
      if (focus) (form ? form.elements.v : box.querySelector('h1')).focus({ preventScroll: true });
      if (motion && focus) gsap.fromTo(box.children, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .35, stagger: .04, ease: 'power3.out', clearProps: 'all' });
    }
    draw();
  }

  /* ---------- Dashboard ---------- */
  const mins = m => m < 60 ? `about ${m} min` : `about ${m / 60} hour`;
  function home() {
    const me = STORE.profile();
    if (!me) return setup();
    const steps = PLAN.steps(), next = PLAN.next(), pace = PLAN.pace(), week = PLAN.week(), tip = PLAN.TIPS[me.hard];
    const did = steps.filter(s => s.done).length, recent = STORE.recent(7);
    const here = next?.topic ? TOPICS.indexOf(next.topic) : next ? 0 : TOPICS.length - 1;
    const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
    const reason = !next ? '' : next.kind === 'Read' ? 'You said USACO is new to you, so start here. It makes everything after it easier to follow.'
      : next.kind === 'Check' ? 'You said you know this topic. Solve this one, and you can move on.'
      : next.kind === 'Learn' ? `${next.sub} ${next.topic.often === 'Every problem' ? 'You need this in every problem.' : `In Bronze, this is ${next.topic.often.toLowerCase()}.`}`
      : 'You\'ve done the lesson. Now use it on a real USACO problem.';
    const verb = { Read: 'Start reading', Learn: 'Start the lesson', Solve: 'Open the problem', Check: 'Open the problem' };
    main.innerHTML = `
      <section class="top dash"><div class="wrap"><div><h1 tabindex="-1">${me.name ? `Hi, ${esc(me.name)}` : 'Your plan'}</h1><p>${did ? `You have finished ${did} of ${steps.length} steps.` : `Your plan has ${steps.length} steps. Take them one at a time.`}</p></div></div>
        <nav class="trail" aria-label="All topics, in order"><ol class="wrap">${TOPICS.map((t, i) => { const p = PLAN.progress(t), full = p.done === p.all; return `<li class="${full ? 'full' : i === here ? 'here' : ''}">${i === here ? `<svg viewBox="0 0 160 122" aria-hidden="true">${cow('', 1)}</svg>` : ''}<a href="#${t.id}" aria-label="${i + 1}. ${t.name}, ${p.done} of ${p.all} steps done"><b>${full ? '✓' : i + 1}</b><span>${t.name}</span></a></li>`; }).join('')}</ol></nav></section>
      <section class="wrap board">
        <div class="shell next"><div class="core">${next ? `<p class="kick">Do this next</p><h2>${next.kind === 'Learn' ? 'Learn: ' : next.kind === 'Read' ? 'Read: ' : 'Solve: '}${esc(next.title)}</h2>${next.kind === 'Solve' || next.kind === 'Check' ? `<p class="kind">${next.sub}</p>` : ''}<p>${reason}</p>
          <div class="row"><a class="btn" href="${next.href}">${verb[next.kind]}${arrow}</a><span class="fine">${mins(next.minutes)}</span></div>`
          : `<p class="kick">You finished the plan</p><h2>Time for full contests</h2><p>You have done every step here. Now practice like it's the real thing: pick a past Bronze contest, set a 4-hour timer, and don't look anything up.</p><div class="row"><a class="btn" href="https://usaco.org/index.php?page=contests" target="_blank" rel="noopener">Past contests on usaco.org${arrow}</a></div>`}</div></div>
        <div class="count-card">${!pace ? '<h2>No contest picked</h2><p>Pick one when you are ready, and we\'ll count down the days.</p>'
          : pace.over ? `<h2>That contest is over</h2><p>You picked the ${pace.c.name}. <a href="#setup">Choose your next one.</a></p>`
          : pace.open ? `<h2>It's open now</h2><p>${pace.c.name}, ${pace.c.text}. Good luck! Check <a href="https://usaco.org">usaco.org</a> for the closing time.</p>`
          : `<p class="big"><b>${pace.days}</b> ${pace.days === 1 ? 'day' : 'days'}</p><h2>until the ${pace.c.name.replace('First', 'first').replace('Second', 'second').replace('Third', 'third')}</h2><p>${pace.c.text}</p><p>${!pace.left ? 'You have finished every step.' : pace.fit >= pace.left ? `At ${plural(pace.hours, 'hour')} a week, you should have time for all ${pace.left} steps left.` : `At ${plural(pace.hours, 'hour')} a week, you'll get through about ${pace.fit} of the ${pace.left} steps left. That's OK, because the most common topics come first.`}</p>`}</div>
        ${me[LANG.id] === 'new' ? `<p class="heads-up"><b>New to ${LANG.now.name}?</b> This site explains problem solving, not ${LANG.now.name} from zero. ${LANG.id === 'java' ? 'If loops and arrays are new to you, work through <a href="https://dev.java/learn/getting-started/" target="_blank" rel="noopener">Getting Started</a> and <a href="https://dev.java/learn/language-basics/" target="_blank" rel="noopener">Language Basics</a> on Java\'s official site' : 'If loops and lists are new to you, do the first five chapters of the <a href="https://docs.python.org/3/tutorial/" target="_blank" rel="noopener">official Python tutorial</a>'} alongside your first lessons.</p>` : ''}
        ${week.length > 1 ? `<div class="week"><h2>After that</h2><p class="soft">Together with the step above, this is about a week at your pace.</p><ol>${week.slice(1).map(s => `<li><a href="${s.href}"><span class="lvl">${s.kind}</span><b>${esc(s.title)}</b><span class="soft">${s.kind === 'Learn' ? '' : s.sub}</span><span class="soft">${mins(s.minutes)}</span></a></li>`).join('')}</ol><a class="btn plain" href="#topics">See all topics${arrow}</a></div>` : ''}
        <aside class="side">${tip ? `<div><h2>A tip for you</h2><h3>${tip[0]}</h3><p>${tip[1]}</p></div>` : ''}
          <div><h2>Last 7 days</h2><p>${recent ? `You finished ${plural(recent, 'step')}. Keep going.` : 'Nothing finished yet. One small step today is enough to start.'}</p></div>
          <div><h2>Your language</h2>${LANG.toggle()}</div><a class="btn small plain" href="#setup">Change my answers</a><p class="fine">Times are rough guesses. Being slower is completely normal.</p></aside>
      </section>`;
  }

  /* ---------- All topics ---------- */
  function topics() {
    const groups = [...new Set(TOPICS.map(t => t.group))], next = PLAN.next()?.topic;
    const intro = { 'Start here': 'You will use these in every other topic.', 'The big ones': 'These come up the most, so spend most of your time here.', 'Useful tools': 'Smaller skills that make many problems easier.', 'Rarer topics': 'Good to know, but leave them for last if you are short on time.' };
    main.innerHTML = `
      <section class="top"><div class="wrap"><div><h1 tabindex="-1">Bronze topics</h1><p>All ${TOPICS.length}, in the order we suggest. You can open any of them at any time.</p></div></div></section>
      ${groups.map(g => `<section class="wrap group"><div class="lead"><h2>${g}</h2><p>${intro[g]}</p></div><ul>${TOPICS.filter(t => t.group === g).map(t => { const p = PLAN.progress(t); return `<li><a href="#${t.id}">${icon(t.id)}<span class="t"><b>${t.name}</b><span>${t.blurb}</span><small>${t.often}${t === next ? ' · <strong>You are here</strong>' : ''}</small></span><span class="ear${p.done === p.all ? ' full' : ''}" aria-label="${p.done} of ${p.all} steps done">${p.done}/${p.all}</span></a></li>`; }).join('')}</ul></section>`).join('')}
      <section class="band"><div class="wrap honest"><h2>Is this everything in Bronze?</h2><div><p>Nobody can promise that. We couldn't find an official topic list from USACO, and a contest can include something new.</p><p>We compared this list with the Bronze section of <a href="https://usaco.guide/bronze" target="_blank" rel="noopener">USACO Guide</a> on December 22, 2026. Every topic there has a lesson here. How common each one is also comes from its labels.</p></div></div></section>`;
  }

  /* ---------- Topic ---------- */
  function topic(t, want) {
    const at = TOPICS.indexOf(t), prev = TOPICS[at - 1], next = TOPICS[at + 1], e = t.example;
    main.innerHTML = `
      <section class="top"><div class="wrap"><div><h1 tabindex="-1">${t.name}</h1><p>${t.blurb}</p>${LANG.toggle()}</div>${icon(t.id)}</div></section>
      <div class="jump"><div class="wrap">
        <details class="switch"><summary>Topics</summary><ol>${TOPICS.map((x, i) => { const p = PLAN.progress(x); return `<li><a href="#${x.id}"${x === t ? ' aria-current="page"' : ''}><span>${i + 1}</span>${x.name}<small>${p.done === p.all ? 'Done' : `${p.done}/${p.all}`}</small></a></li>`; }).join('')}</ol></details>
        <nav aria-label="On this page">${[['learn', 'Learn'], ['see', 'Try it'], ['worked', 'Example'], ['practice', 'Practice']].map(x => `<button type="button" data-to="${x[0]}">${x[1]}</button>`).join('')}</nav></div></div>
      <section class="wrap idea" id="learn">
        <div class="prose"><h2>The idea</h2>${t.idea.map(p => `<p>${p}</p>`).join('')}</div>
        <aside><h3>How to spot it</h3><ul>${t.spot.map(s => `<li>${s}</li>`).join('')}</ul><h3>Common mistake</h3><p>${t.trap}</p></aside>
      </section>
      <section class="wrap" id="see"><h2>${VISUALS.defs[t.id].title}</h2><div id="viz"></div></section>
      <section class="pale" id="worked"><div class="wrap">
        <h2>A real problem: ${esc(e.title)}</h2>
        <div class="problem">
          <div class="prose"><p>${e.ask}</p><p><b>Input.</b> ${e.input}</p><p><b>Output.</b> ${e.output}</p><p><b>The plan.</b> ${e.plan}</p></div>
          <div class="source"><p>USACO ${e.contest}</p><a class="btn plain" href="${link(e.cpid)}" target="_blank" rel="noopener">Read the official problem${arrow}</a><p class="fine">Opens usaco.org in a new tab. The summary here is ours.${oldFiles(e.contest)}</p></div>
        </div>
        <div class="example"><div id="ex"></div>
          <div class="shell"><div class="core explain"><h3 id="ln"></h3><pre id="lc"></pre><p id="lt" aria-live="polite"></p>
          <div class="row"><button type="button" class="btn small plain" id="lp">Previous line</button><button type="button" class="btn small" id="lnext">Next line</button></div><p class="fine">You can also click any line in the code.</p></div></div>
        </div>
        <div class="row ready"><button type="button" class="btn" id="got">${STORE.seen(t.id) ? 'Go to practice' : 'I get it, start practicing'}${arrow}</button></div>
      </div></section>
      <section class="wrap practice" id="practice"><div class="lead"><h2>Now you try</h2><p>Every editor starts empty, like the real contest. Solve it any way you like. If your code passes the tests, your way is right. Hints are there if you get stuck.</p>${LANG.id === 'java' ? '<p class="fine">USACO needs one public class with <code>main</code> inside it, and uses Java 11. Newer features, like records, might work here but not there.</p>' : ''}</div>
        ${t.practice.map((p, n) => `<details class="shell" data-n="${n}" ${(want ? want === p.cpid : !n) ? 'open' : ''} id="p${p.cpid}"><summary><span class="lvl">${p.level}</span><b>${esc(p.title)}</b><span class="ear${STORE.solved(p.cpid) ? ' full' : ''}">${STORE.solved(p.cpid) ? 'Solved' : 'To do'}</span></summary><div class="core body"></div></details>`).join('')}
      </section>
      <nav class="wrap pager" aria-label="Topics">${prev ? `<a href="#${prev.id}"><span>Back</span><b>${prev.name}</b></a>` : '<a href="#topics"><span>Back</span><b>All topics</b></a>'}${next ? `<a href="#${next.id}"><span>Next</span><b>${next.name}</b></a>` : '<a href="#home"><span>Next</span><b>Your plan</b></a>'}</nav>`;

    const jump = id => { const s = main.querySelector('#' + id), h = s.querySelector('h2'); s.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
    main.querySelector('.jump nav').onclick = e => { if (e.target.dataset.to) jump(e.target.dataset.to); };
    main.querySelector('#got').onclick = () => { STORE.see(t.id); jump('practice'); };
    const sw = main.querySelector('.switch'), shut = e => { if (e.type === 'keydown' ? e.key === 'Escape' : !sw.contains(e.target)) sw.open = false; };
    document.addEventListener('click', shut); document.addEventListener('keydown', shut);
    cleanup.push(() => { document.removeEventListener('click', shut); document.removeEventListener('keydown', shut); });
    const tabs = [...main.querySelectorAll('.jump nav button')];
    const watch = new IntersectionObserver(list => list.forEach(x => { if (x.isIntersecting) tabs.forEach(b => { if (b.dataset.to === x.target.id) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); }), { rootMargin: '-35% 0px -64%' });
    tabs.forEach(b => watch.observe(main.querySelector('#' + b.dataset.to)));
    cleanup.push(() => watch.disconnect());

    cleanup.push(VISUALS.mount(main.querySelector('#viz'), t.id));

    // Worked example, with one explanation per line
    const code = e.code.map(l => l[0]).join('\n');
    let line = 0;
    const ed = EDITOR.mount(main.querySelector('#ex'), { cpid: e.cpid, code, sample: TESTS[e.cpid][0], label: `Code for ${e.title}`, onLine: n => say(n) });
    const $ = id => main.querySelector('#' + id);
    function say(n) {
      line = Math.max(0, Math.min(e.code.length - 1, n));
      $('ln').textContent = `Line ${line + 1} of ${e.code.length}`;
      $('lc').textContent = e.code[line][0].trim() || '(blank line)';
      $('lt').innerHTML = e.code[line][1];
      $('lp').disabled = line === 0; $('lnext').disabled = line === e.code.length - 1;
      ed.focusLine(line);
    }
    $('lp').onclick = () => say(line - 1); $('lnext').onclick = () => say(line + 1);
    say(0);

    main.querySelectorAll('.practice details').forEach(d => {
      const open = () => { if (d.open && !d.ready) { d.ready = true; problem(d, t.practice[+d.dataset.n]); } };
      d.ontoggle = open; open();
    });
    const warm = setTimeout(LANG.now.run.warm, 1500);
    cleanup.push(() => clearTimeout(warm));
  }

  // Before December 2020, USACO problems used files. Ours never do.
  const oldFiles = contest => +contest.slice(0, 4) < 2020 || (contest.startsWith('2020') && !contest.includes('December')) ? ' The original reads from a file. Here you can just use ' + LANG.now.easy + '.' : '';

  function problem(d, p) {
    const body = d.querySelector('.body'), [sIn, sOut] = TESTS[p.cpid][0];
    body.innerHTML = `
      <div class="problem"><div class="prose"><p>${p.ask}</p><p><b>Input.</b> ${p.input}</p><p><b>Output.</b> ${p.output}</p></div>
        <div class="source"><p>USACO ${p.contest}</p><a class="btn plain" href="${link(p.cpid)}" target="_blank" rel="noopener">Read the official problem${arrow}</a><p class="fine">The summary and tests here are ours.${oldFiles(p.contest)}</p></div></div>
      <div class="sample"><div>Example input<pre>${esc(sIn)}</pre></div><div>Example output<pre>${esc(sOut)}</pre></div></div>
      <div class="ed"></div><div class="row onward"></div>
      <div class="help"><ol class="hints"></ol><div class="row"><button type="button" class="btn small plain hint">Show a hint</button><button type="button" class="btn small plain sol">Show the solution</button></div><div class="answer"></div></div>`;
    EDITOR.mount(body.querySelector('.ed'), {
      cpid: p.cpid, code: '', sample: TESTS[p.cpid][0], tests: TESTS[p.cpid], link: link(p.cpid), label: `Your code for ${p.title}`,
      onSolved() { const s = d.querySelector('.ear'); s.textContent = 'Solved'; s.classList.add('full'); if (motion) gsap.fromTo(s, { scale: 1.5, rotate: -8 }, { scale: 1, rotate: 0, duration: .5, ease: 'power3.out' }); const n = PLAN.next(), box = body.querySelector('.onward'); box.innerHTML = n ? `<a class="btn" href="${n.href}">Next: ${esc(n.title)}${arrow}</a><a class="btn plain" href="#home">Back to my plan</a>` : `<a class="btn" href="#home">Back to my plan${arrow}</a>`; }
    });
    let shown = 0;
    const hint = body.querySelector('.hint'), sol = body.querySelector('.sol'), ans = body.querySelector('.answer');
    hint.onclick = () => {
      body.querySelector('.hints').insertAdjacentHTML('beforeend', `<li>${p.hints[shown++]}</li>`);
      if (shown === p.hints.length) hint.remove(); else hint.textContent = `Show hint ${shown + 1} of ${p.hints.length}`;
    };
    sol.onclick = () => {
      const on = !ans.innerHTML;
      ans.innerHTML = on ? `<pre>${esc(p.solution)}</pre><p class="fine">This is only one way to do it. If yours passes the tests, it's just as good. If you were stuck, read this, close it, then write your own.</p>` : '';
      sol.textContent = on ? 'Hide the solution' : 'Show the solution';
    };
  }

  /* ---------- Why ---------- */
  const REASONS = [
    ['You get better at hard problems', 'You learn to take something confusing and break it into small steps. That helps in math, science and far beyond coding.'],
    ['You become a stronger programmer', 'Classes often teach the grammar of a language. USACO makes you use it to build an answer nobody has shown you.'],
    ['You can see yourself improve', 'There are four divisions: Bronze, Silver, Gold and Platinum. Moving up is a clear goal, and a clear sign that you have grown.'],
    ['It can help with college applications', 'It is a well-known contest, and it shows real effort. Higher divisions stand out much more than Bronze or Silver.'],
    ['It is good practice for interviews', 'Many software jobs and internships ask puzzle-style coding questions. You will have seen plenty.'],
    ['It is free, and low risk', 'You compete online and choose when to start. If you don\'t move up, you simply try the next one.'],
    ['It can lead somewhere big', 'Top US students are invited to a training camp, where the teams for international olympiads are chosen.']
  ];
  function why() {
    main.innerHTML = `
      <section class="top tall"><div class="wrap"><div><h1 tabindex="-1">Why do USACO?</h1><p>It is a free programming contest for students, and everyone starts in the same place: Bronze. Here is what you get for climbing.</p></div>${hill()}</div></section>
      <section class="wrap reasons">${REASONS.map(r => `<div><h2>${r[0]}</h2><p>${r[1]}</p></div>`).join('')}</section>
      <section class="band"><div class="wrap honest"><h2>What it won't do</h2><div><p>Reaching Silver won't get you into college by itself. Nobody can promise you a promotion either, and this site doesn't.</p><p>It also takes regular practice, and being stuck is a normal part of it. If you don't enjoy solving puzzles, it is fine to spend your time on something else.</p><a class="btn tag" href="#home">See your plan${arrow}</a></div></div></section>`;
  }

  /* ---------- How ---------- */
  const STEPS = [
    ['Make a free account', 'Sign up on <a href="https://usaco.org">usaco.org</a>. Anyone can compete, and you don\'t have to register for each Bronze contest.'],
    ['Pick your start time', 'The contest is open from Friday to Monday. Start whenever you like in that window.'],
    ['The clock starts', 'As soon as you open the problems, your timer runs without stopping. It is usually 4 hours, and 5 for the US Open. You can\'t pause it, so choose a quiet stretch of time.'],
    ['Solve the problems', 'There are usually 3 or 4. Your program reads some input and prints an answer. Python and Java usually get 4 seconds for each test.'],
    ['Submit and see your results', 'USACO runs your code on a set of hidden tests and shows which ones passed right away. You have to pass the first test, usually the sample, before you see the rest.'],
    ['Fix it and submit again', 'There is no penalty for trying again. But only your <b>last</b> submission counts, so don\'t replace good code with worse code.'],
    ['Get your score', 'Your score depends on how many tests you pass, so code that only works sometimes still earns points.'],
    ['Move up to Silver', 'A perfect score promotes you right away, even during the contest. Otherwise you move up once results are out, if you beat the cutoff. The cutoff is different every time.']
  ];
  const TRIES = {
    good: ['Correct and fast', 'It passes everything. A perfect score on every problem promotes you right away.', '**********'],
    slow: ['Correct but slow', 'The small tests pass and the big ones run out of time (T). You still get points for the 4 that passed.', '****TTTTTT'],
    edge: ['Misses a special case', 'Most tests pass, but a few give the wrong answer (X). Try the smallest input you can think of.', '***X****X*'],
    wrong: ['Fails the sample', 'The first test is wrong, so USACO doesn\'t show you the rest. Always run the sample yourself first.', 'X?????????']
  };
  function how() {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const next = DATES.findIndex(d => d.to >= today);
    main.innerHTML = `
      <section class="top"><div class="wrap"><div><h1 tabindex="-1">How the contest works</h1><p>Everything that happens, from signing up to moving up to Silver.</p></div></div></section>
      <section class="wrap how">
        <ol class="steps"><li class="rail" aria-hidden="true"><i></i></li>${STEPS.map(s => `<li class="step"><h2>${s[0]}</h2><p>${s[1]}</p></li>`).join('')}</ol>
        <div class="stick"><div class="shell"><div class="core weekend"><h3>Choose when to start</h3>
          <div class="days"><span>Fri</span><span>Sat</span><span>Sun</span><span>Mon</span><i></i></div>
          <label for="when">Your start time</label><input type="range" id="when" min="0" max="91" value="34">
          <p id="slot" aria-live="polite"></p><p class="fine">This is a simplified picture. Check the exact opening and closing times on usaco.org.</p></div></div></div>
      </section>
      <section class="pale"><div class="wrap try">
        <div class="prose"><h2>What happens when you submit</h2><p>Pick a program and submit it. This one has 10 tests.</p><div class="row picks">${Object.entries(TRIES).map(([k, v]) => `<button type="button" class="btn small plain" data-k="${k}">${v[0]}</button>`).join('')}</div>
          <p class="key"><span><b>*</b> passed</span><span><b>X</b> wrong answer</span><span><b>T</b> too slow</span></p></div>
        <div class="shell"><div class="core judge"><ol class="tests big"></ol><p aria-live="polite"></p></div></div>
      </div></section>
      <section class="wrap cards">
        <div><h2>Don't leave a problem blank</h2><p>If you can't find a fast solution, write a slow one that is correct. Trying every option often passes the small tests, and those points can help you beat the cutoff.</p></div>
        <div><h2>When you are stuck</h2><ol><li>Solve a tiny example by hand, and watch what you do.</li><li>Check how big N is. If it is small, try everything.</li><li>Get a slow version working before a clever one.</li><li>Move to another problem and come back later.</li></ol></div>
      </section>
      <section class="band"><div class="wrap rules"><div><h2>What is not allowed</h2><p>Breaking the rules can mean a lifetime ban, so take these seriously.</p></div>
        <ul><li><b>No AI tools,</b> such as ChatGPT or Copilot.</li><li><b>No help from other people,</b> and no talking about the problems while the contest is open.</li><li><b>No code written beforehand,</b> including templates.</li><li><b>You may look up</b> your language's syntax and library functions, but nothing else.</li></ul></div></section>
      <section class="wrap dates"><h2>2026-27 contests</h2><ul>${DATES.map((d, i) => `<li class="${i === next ? 'next' : ''}"><b>${d.name}</b><span>${d.text}</span>${i === next ? '<span class="ear">Next</span>' : d.to < today ? '<span class="over">Finished</span>' : ''}</li>`).join('')}</ul>
        <p class="fine">Checked on usaco.org on December 22, 2026. Dates and rules can change, and USACO has said its promotion system will change slightly. Always check <a href="https://usaco.org">usaco.org</a> before you compete.</p></section>
      <nav class="wrap pager" aria-label="More"><a href="#why"><span>Back</span><b>Why do it</b></a><a href="#home"><span>Next</span><b>Your plan</b></a></nav>`;
    STORE.see('how');

    // Weekend slider: 96 hours, and a 4-hour block inside it
    const when = main.querySelector('#when'), block = main.querySelector('.days i');
    const clock = h => `${['Friday', 'Saturday', 'Sunday', 'Monday'][h / 24 | 0]} at ${h % 12 || 12} ${h % 24 < 12 ? 'am' : 'pm'}`;
    (when.oninput = () => {
      const h = +when.value;
      block.style.transform = `translateX(${h / 4 * 100}%)`;
      main.querySelector('#slot').innerHTML = `Start on <b>${clock(h)}</b> and your 4 hours end on <b>${clock(h + 4)}</b>.`;
    })();

    // Pretend judge
    const judge = main.querySelector('.judge'), names = { '*': 'passed', X: 'wrong answer', T: 'too slow', '?': 'hidden' };
    let timers = [];
    const submit = k => {
      timers.forEach(clearTimeout); timers = [];
      const [, text, marks] = TRIES[k];
      main.querySelectorAll('.picks button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
      judge.querySelector('ol').innerHTML = [...marks].map((_, i) => `<li>${i + 1}</li>`).join('');
      judge.querySelector('p').textContent = 'Running...';
      [...marks].forEach((m, i) => timers.push(setTimeout(() => {
        const li = judge.querySelectorAll('li')[i];
        li.className = m === '*' ? 'ok' : m === '?' ? 'hid' : 'no'; li.innerHTML = `<b>${m}</b><small>${i + 1}</small>`; li.setAttribute('aria-label', `Test ${i + 1}: ${names[m]}`);
      }, calm ? 0 : 130 * i)));
      timers.push(setTimeout(() => { judge.querySelector('p').textContent = text; }, calm ? 0 : 1400));
    };
    main.querySelector('.picks').onclick = e => { if (e.target.dataset.k) submit(e.target.dataset.k); };
    submit('slow');
    cleanup.push(() => timers.forEach(clearTimeout));

    // The rail fills in as you scroll. Without motion it is simply full.
    if (motion && window.ScrollTrigger) {
      gsap.fromTo('.rail i', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top 60%', end: 'bottom 60%', scrub: .4 } });
      gsap.utils.toArray('.step').forEach(s => ScrollTrigger.create({ trigger: s, start: 'top 60%', onToggle: x => s.classList.toggle('lit', x.isActive || x.progress === 1), onRefresh: x => s.classList.toggle('lit', x.progress > 0) }));
    } else main.querySelectorAll('.step').forEach(s => s.classList.add('lit'));
  }

  /* ---------- Router ---------- */
  let first = true;
  function route() {
    const [id, sub] = (location.hash.slice(1) || 'home').split('/'), t = TOPICS.find(x => x.id === id);
    const page = t ? () => topic(t, +sub) : { home, why, how, topics, setup }[id] || home;
    cleanup.forEach(f => f()); cleanup = [];
    LANG.sync();
    window.ScrollTrigger?.getAll().forEach(s => s.kill());
    page();
    const name = t ? t.name : { why: 'Why do USACO?', how: 'How the contest works', topics: 'Bronze topics', setup: 'Your answers' }[id];
    document.title = `${name ? name + ' | ' : ''}USACO Prep (unofficial)`;
    document.querySelectorAll('[data-nav]').forEach(a => {
      const on = a.dataset.nav === (t ? 'topics' : name && id !== 'setup' ? id : 'home');
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    const spot = t && main.querySelector('#p' + sub);
    if (spot) spot.scrollIntoView(); else scrollTo(0, 0);
    if (!first) (spot?.querySelector('summary') || main.querySelector('h1')).focus({ preventScroll: true });
    if (motion && !first) gsap.fromTo(main, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .35, ease: 'power3.out', clearProps: 'all', onComplete: () => window.ScrollTrigger?.refresh() });
    first = false;
  }
  // Switching language redraws the page in place.
  main.addEventListener('click', e => {
    const to = e.target.closest('[data-lang]')?.dataset.lang;
    if (!to || to === LANG.id) return;
    const y = scrollY; LANG.now.run.stop();
    LANG.set(to); first = true; route(); scrollTo(0, y);
    main.querySelector(`[data-lang=${to}]`)?.focus({ preventScroll: true });
  });
  document.getElementById('skip').onclick = e => { e.preventDefault(); main.focus(); };
  STORE.ready.then(() => { route(); addEventListener('hashchange', route); addEventListener('progress', route); });
  document.fonts?.ready.then(() => window.ScrollTrigger?.refresh());
}
