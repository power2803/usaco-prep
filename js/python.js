// Runs Python in the browser with Pyodide. It lives in a Web Worker, so an
// infinite loop can't freeze the page: we just throw the worker away.
window.PY = (() => {
  const CDN = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  const LIMIT = 10000; // milliseconds per run

  const HARNESS = `
import sys, io, json, traceback
class _Out(io.StringIO):
    def write(self, s):
        if self.tell() > 200000:
            raise RuntimeError("too much output, so we stopped it")
        return super().write(s)
def _run(code, stdin):
    old = sys.stdin, sys.stdout
    out, err = _Out(), None
    sys.stdin, sys.stdout = io.StringIO(stdin), out
    try:
        exec(compile(code, "your code", "exec"), {"__name__": "__main__"})
    except SystemExit:
        pass
    except SyntaxError as e:
        err = {"line": e.lineno, "type": type(e).__name__, "text": e.msg}
    except BaseException as e:
        at = [f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename == "your code"]
        err = {"line": at[-1] if at else None, "type": type(e).__name__, "text": str(e)}
    finally:
        sys.stdin, sys.stdout = old
    return json.dumps({"out": out.getvalue(), "err": err})
`;
  const WORKER = `
let py;
(async () => {
  try {
    importScripts('${CDN}pyodide.js');
    py = await loadPyodide({ indexURL: '${CDN}' });
    py.runPython(${JSON.stringify(HARNESS)});
    postMessage({ ready: true });
  } catch (e) { postMessage({ failed: String(e) }); }
})();
onmessage = e => {
  const run = py.globals.get('_run');
  postMessage({ result: JSON.parse(run(e.data.code, e.data.stdin)) });
};`;

  let worker, ready, cancel, queue = Promise.resolve();

  function start() {
    if (ready) return ready;
    ready = new Promise((ok, no) => {
      worker = new Worker(URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' })));
      worker.onmessage = e => e.data.ready ? ok() : no(new Error('load'));
      worker.onerror = () => no(new Error('load'));
    });
    ready.catch(kill);
    return ready;
  }
  function kill() { worker?.terminate(); worker = ready = null; }

  async function once(code, stdin) {
    try { await start(); } catch { return { out: '', err: { type: 'Offline', text: '' } }; }
    return new Promise(done => {
      const finish = r => { clearTimeout(timer); cancel = null; done(r); };
      const stop = type => { kill(); finish({ out: '', err: { type, text: '' } }); };
      const timer = setTimeout(() => stop('TimeLimit'), LIMIT);
      cancel = () => stop('Stopped');
      worker.onmessage = e => finish(e.data.result);
      worker.postMessage({ code, stdin });
    });
  }
  // One program at a time.
  const run = (code, stdin) => (queue = queue.then(() => once(code, stdin)));

  const TIPS = {
    EOFError: 'Your code asked for more input than there is. Check how many times you call input().',
    IndexError: 'You used a position that doesn\'t exist. A list of length n has positions 0 to n - 1.',
    KeyError: 'That key isn\'t in the dictionary yet. Check with "in" first, or use .get(key, 0).',
    NameError: 'Python doesn\'t know that name. Check the spelling, and make sure you set it before you use it.',
    TypeError: 'You mixed types that don\'t go together. input() gives text, so you may need int().',
    ValueError: 'A value had the wrong form. Often this means a line of input has more or fewer numbers than you expected.',
    IndentationError: 'The spaces at the start of the line don\'t match. Use 4 spaces for each level.',
    SyntaxError: 'Python couldn\'t read this line. Look for a missing colon, bracket or quote, here or on the line above.',
    ZeroDivisionError: 'You divided by 0.',
    AttributeError: 'That kind of value doesn\'t have that function.'
  };
  function explain(err) {
    if (err.type === 'TimeLimit') return { title: 'Stopped after 10 seconds', tip: 'This usually means a loop never ends, or the code is doing far too much work.' };
    if (err.type === 'Stopped') return { title: 'Stopped', tip: '' };
    if (err.type === 'Offline') return { title: 'Python couldn\'t load', tip: 'Check your internet connection, then press Run again.' };
    return { title: `${err.line ? `Line ${err.line}: ` : ''}${err.type}${err.text ? ', ' + err.text : ''}`, tip: TIPS[err.type] || '' };
  }
  return { run, explain, warm: () => { start().catch(() => {}); }, stop: () => cancel?.(), get loaded() { return !!ready; } };
})();
