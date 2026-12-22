// Runs Java in the browser. It works the same way as PY in python.js.
// java-worker.js does the work, in one worker that compiles and one that runs.
window.JAVA = (() => {
  const LIMIT = 10000; // milliseconds per run, not counting compiling
  const SCRIPT = new URL('java-worker.js', document.currentScript.src).href;
  const make = kind => {
    let worker, ready;
    const kill = () => { worker?.terminate(); worker = ready = null; };
    const start = () => {
      if (ready) return ready;
      ready = new Promise((ok, no) => {
        worker = new Worker(SCRIPT);
        worker.onmessage = e => e.data.ready ? ok() : no(new Error(e.data.failed));
        worker.onerror = () => no(new Error('load'));
        worker.postMessage({ warm: kind });
      });
      ready.catch(kill);
      return ready;
    };
    return { start, kill, get on() { return !!ready; }, get worker() { return worker; } };
  };
  const compiler = make('compile'), runner = make('run');
  let cancel, queue = Promise.resolve(), last = { code: null };

  const fail = type => ({ out: '', err: { type, text: '' } });
  // Sends one job to a worker. The clock starts when the program itself does.
  const job = (w, data, limit) => new Promise(done => {
    let timer;
    const finish = r => { clearTimeout(timer); cancel = null; done(r); };
    const stop = type => { w.kill(); finish(fail(type)); };
    cancel = () => stop('Stopped');
    w.worker.onmessage = e => {
      if (e.data.started) timer = setTimeout(() => stop('TimeLimit'), limit);
      else finish(e.data.failed ? fail('Compiler') : e.data.result);
    };
    if (data.code !== undefined) timer = setTimeout(() => stop('Compiler'), 30000);
    w.worker.postMessage(data);
  });

  async function build(code) {
    if (last.code === code) return last.made; // many tests, one build
    let made;
    // If the compiler itself crashes, a fresh one often works.
    for (let tries = 0; tries < 2; tries++) {
      await compiler.start();
      made = await job(compiler, { code });
      if (made.err?.type !== 'Compiler') break;
      compiler.kill();
    }
    if (made.err?.type !== 'Stopped') last = { code, made };
    return made;
  }
  async function once(code, input) {
    try {
      const made = await build(code);
      if (made.err) return { out: '', err: made.err };
      await runner.start();
      return await job(runner, { wasm: made.wasm, file: made.file, input }, LIMIT);
    } catch (e) { return fail(/fetch|load|import/i.test(e.message) ? 'Offline' : 'OldBrowser'); }
  }
  // One program at a time.
  const run = (code, input) => (queue = queue.then(() => once(code, input)));

  const TIPS = {
    ArrayIndexOutOfBoundsException: 'You used a position that doesn\'t exist. An array of length n has positions 0 to n - 1.',
    IndexOutOfBoundsException: 'You used a position that doesn\'t exist. A list of size n has positions 0 to n - 1.',
    StringIndexOutOfBoundsException: 'You used a position past the end of the text. A string of length n has positions 0 to n - 1.',
    NullPointerException: 'Something here is null, which means it has no value yet. A map gives null for a missing key, and readLine() gives null when the input has ended.',
    NoSuchElementException: 'Your code asked for something that isn\'t there. Often it means you read more input than there is.',
    InputMismatchException: 'The next piece of input isn\'t the type you asked for. Check that you read things in the right order.',
    NumberFormatException: 'That text isn\'t a whole number. If a line has several numbers, split it first.',
    ArithmeticException: 'You probably divided by 0.',
    StackOverflowError: 'A function kept calling itself and never stopped. Check its stopping point.',
    ConcurrentModificationException: 'You changed a list, set or map while a for-each loop was going through it. Use a loop with a position instead.',
    NegativeArraySizeException: 'You made an array with a size below 0.',
    ClassCastException: 'You treated a value as a type that it isn\'t.'
  };
  // The compiler's words are precise, but hard to read at first.
  const HINTS = [
    [/^'?[;)\]}(]+'? expected|expected$/, 'Something is missing here, or at the end of the line above.'],
    [/reached end of file/, 'A curly bracket } is missing somewhere. Every { needs one.'],
    [/cannot find symbol.*class (Scanner|ArrayList|List|Arrays|HashMap|Map|HashSet|Set|Collections|TreeMap|TreeSet|ArrayDeque|PriorityQueue|StringTokenizer)\b/, 'Add import java.util.*; at the top.'],
    [/cannot find symbol.*class (BufferedReader|InputStreamReader|PrintWriter|IOException)\b/, 'Add import java.io.*; at the top.'],
    [/cannot find symbol/, 'Java doesn\'t know that name. Check the spelling and the capital letters, and make sure you declared it first.'],
    [/lossy conversion from long to int/, 'A long can be too big for an int. Make the variable a long, or add (int) if you are sure it fits.'],
    [/lossy conversion/, 'The value might not fit in that type. Use a bigger type, or convert it yourself, like (int) x.'],
    [/String cannot be converted to int/, 'This is text, not a number. Use Integer.parseInt() to convert it.'],
    [/might not have been initialized/, 'Give the variable a starting value when you declare it.'],
    [/missing return statement/, 'Every way through this function has to return something.'],
    [/unreported exception/, 'Add throws IOException after main(String[] args), and import java.io.*; at the top.'],
    [/already defined/, 'You declared this name twice. Leave out the type the second time.'],
    [/should be declared in a file named/, 'Only one class can be public: the one with main. Remove public from the others.'],
    [/non-static .* cannot be referenced/, 'main is static, so what it uses directly has to be static too. Add the word static.'],
    [/unclosed string literal/, 'A quote mark is missing on this line.'],
    [/class, interface.* expected/, 'There may be one } too many above this line, or code outside a class.'],
    [/not a statement/, 'This line doesn\'t do anything on its own. Look for a typo.']
  ];
  const tidy = t => { // one short line, without the long package names
    const s = t.replace(/\b(?:usaco_|java\.(?:lang|util|io|math))\./g, '').split('\n'), what = s.find(l => /^\s*symbol:/.test(l));
    return s[0] + (what ? ': ' + what.replace(/^\s*symbol:\s*/, '').replace(/\s+/g, ' ') : '');
  };
  function explain(err) {
    if (err.type === 'TimeLimit') return { title: 'Stopped after 10 seconds', tip: 'This usually means a loop never ends, or the code is doing far too much work.' };
    if (err.type === 'Stopped') return { title: 'Stopped', tip: '' };
    if (err.type === 'Offline') return { title: 'Java couldn\'t load', tip: 'Check your internet connection, then press Run again.' };
    if (err.type === 'OldBrowser') return { title: 'Java can\'t run in this browser', tip: 'Update your browser, or use the newest Chrome, Edge, Firefox or Safari.' };
    if (err.type === 'NoMain') return { title: 'There is no main method', tip: 'Java starts in public static void main(String[] args), inside a public class.' };
    if (err.type === 'Compiler') return { title: 'Our Java compiler couldn\'t handle this code', tip: 'The usual cause is a line that always divides by 0. If you don\'t have one, the problem is on our side, so try writing it a slightly different way.' };
    if (err.type === 'TooMuchOutput') return { title: 'Too much output, so we stopped it', tip: 'Check for a loop that never ends.' };
    const at = err.line ? `Line ${err.line}: ` : '';
    if (err.type === 'Compile') { const text = tidy(err.text); return { title: at + text, tip: (HINTS.find(h => h[0].test(text)) || [, ''])[1] }; }
    return { title: `${at}${err.type}${err.text ? ', ' + err.text : ''}`, tip: TIPS[err.type] || '' };
  }
  const warm = () => { compiler.start().then(() => runner.start()).catch(() => {}); };
  return { run, explain, warm, stop: () => cancel?.(), get loaded() { return compiler.on; } };
})();
