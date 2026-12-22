// Turns a person's answers and progress into a list of steps, in order.
window.PLAN = (() => {
  const DAY = 864e5;
  // Dates from usaco.org, checked December 22, 2026. Months count from 0.
  const DATES = [
    { id: 'first', name: 'First contest', text: 'January 8 to 11, 2027', from: new Date(2027, 0, 8), to: new Date(2027, 0, 11) },
    { id: 'second', name: 'Second contest', text: 'January 29 to February 1, 2027', from: new Date(2027, 0, 29), to: new Date(2027, 1, 1) },
    { id: 'third', name: 'Third contest', text: 'February 19 to 22, 2027', from: new Date(2027, 1, 19), to: new Date(2027, 1, 22) },
    { id: 'open', name: 'US Open', text: 'March 13, 2027', from: new Date(2027, 2, 13), to: new Date(2027, 2, 13) }
  ];
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const coming = () => DATES.filter(d => d.to >= today());

  // Our own rough guesses at how long each kind of step takes, in minutes.
  const MINUTES = { lesson: 30, 'Easy': 25, 'Medium': 40, 'Contest level': 60, how: 10 };

  // The questions we ask the first time. Every answer changes something.
  const QUESTIONS = [
    { id: 'name', kind: 'text', ask: 'What should we call you?', why: 'A first name or nickname is fine. You can leave it blank.' },
    { id: 'lang', ask: 'Which language do you want to use?', why: 'Pick the one you know, or the one you use at school. You can switch at any time.', options: [['python', 'Python', 'Shorter to write, and easier to start with'], ['java', 'Java', 'More to type, but it runs faster']] },
    { id: me => me.lang === 'java' ? 'java' : 'python', ask: me => `How well do you know ${me.lang === 'java' ? 'Java' : 'Python'}?`, options: [['new', 'I\'m still learning the basics', 'Loops and lists are new to me'], ['ok', 'I know the basics', 'I can use loops, lists and functions'], ['good', 'I\'m comfortable', 'I can write a program without looking much up']] },
    { id: 'usaco', ask: 'Have you done a USACO contest before?', options: [['never', 'No, this is new to me', 'We\'ll start by explaining how it works'], ['some', 'Yes, but I didn\'t get far', ''], ['close', 'Yes, and I solved at least one problem', '']] },
    { id: 'contest', ask: 'Which contest are you getting ready for?', why: 'We use this to count down the days. You can change it later.', options: () => [...coming().map(d => [d.id, d.name, d.text]), ['none', 'I\'m not sure yet', 'No countdown, just learning']] },
    { id: 'hours', ask: 'How much time can you spend each week?', options: [['1', 'About 1 hour', ''], ['3', 'About 3 hours', ''], ['5', 'About 5 hours', ''], ['8', '8 hours or more', '']] },
    { id: 'hard', ask: 'What feels hardest right now?', why: 'You\'ll get a tip for this on your dashboard.', options: [['read', 'Understanding the question', ''], ['idea', 'Coming up with an idea', ''], ['code', 'Turning my idea into code', ''], ['slow', 'My code is too slow or fails some tests', '']] },
    { id: 'known', kind: 'many', ask: 'Do you already know any of these?', why: 'For topics you pick, we skip the lesson and give you one hard problem to check. If you aren\'t sure, leave it off.' }
  ];

  const TIPS = {
    read: ['Work through the sample by hand', 'Before you code, get from the sample input to the sample output with a pencil. If you can\'t, read the problem again. You have missed a rule.'],
    idea: ['Start with the slow way', 'Ask yourself: if the computer had unlimited time, what could it try? Write that down first. In Bronze, it is often already the answer.'],
    code: ['Write the steps in plain words first', 'Put each step in your code as a comment, then fill in the code under it. Run it after every few lines, not just at the end.'],
    slow: ['Check N and the edges', 'Look at how big N can be before you choose a method. When a test fails, try the smallest input, and one where all the numbers are equal.']
  };

  // One list of steps. Each is { key, kind, title, sub, href, minutes, done }.
  function steps() {
    const me = STORE.profile() || {}, known = me.known || [], out = [];
    if (me.usaco === 'never') out.push({ key: 'how', kind: 'Read', title: 'How the contest works', sub: 'So you know what you are getting ready for', href: '#how', minutes: MINUTES.how, done: STORE.seen('how') });
    TOPICS.forEach(t => {
      const prob = (p, kind) => ({ key: p.cpid, topic: t, kind, title: p.title, sub: `${t.name}, ${p.level.toLowerCase()}`, href: `#${t.id}/${p.cpid}`, minutes: MINUTES[p.level], done: STORE.solved(p.cpid) });
      if (known.includes(t.id)) return void out.push(prob(t.practice[t.practice.length - 1], 'Check'));
      out.push({ key: t.id, topic: t, kind: 'Learn', title: t.name, sub: t.blurb, href: `#${t.id}`, minutes: MINUTES.lesson, done: STORE.seen(t.id) || t.practice.some(p => STORE.solved(p.cpid)) });
      t.practice.forEach(p => out.push(prob(p, 'Solve')));
    });
    return out;
  }
  const next = () => steps().find(s => !s.done);

  // How far along one topic is
  function progress(t) {
    const mine = steps().filter(s => s.topic === t);
    return { done: mine.filter(s => s.done).length, all: mine.length };
  }

  // The countdown, and whether the remaining steps fit before the contest
  function pace() {
    const me = STORE.profile() || {}, c = DATES.find(d => d.id === me.contest), left = steps().filter(s => !s.done);
    if (!c) return null;
    const days = Math.round((c.from - today()) / DAY), hours = +me.hours || 3;
    if (today() > c.to) return { c, over: true };
    if (days <= 0) return { c, open: true };
    let time = days / 7 * hours * 60, fit = 0;
    for (const s of left) { if (time < s.minutes) break; time -= s.minutes; fit++; }
    return { c, days, hours, fit, left: left.length };
  }

  // About a week of steps, after the next one
  function week() {
    let time = (+(STORE.profile() || {}).hours || 3) * 60; const out = [];
    for (const s of steps().filter(s => !s.done)) { if (out.length && (time < s.minutes || out.length === 8)) break; time -= s.minutes; out.push(s); }
    return out;
  }
  return { DATES, QUESTIONS, TIPS, today, steps, next, progress, pace, week };
})();
