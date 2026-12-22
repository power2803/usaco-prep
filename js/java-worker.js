// Compiles and runs Java inside the browser, using the files in /java (see java/README.md).
// java.js starts two copies: one compiles, one runs. A program that never ends
// can then be thrown away without loading the compiler again.

const FILES = new URL('../java/', self.location.href).href;
const bytes = async f => {
  const r = await fetch(FILES + f);
  if (!r.ok) throw new Error('fetch ' + f);
  return new Int8Array(await r.arrayBuffer());
};
const runtime = import(FILES + 'compiler.wasm-runtime.js');
runtime.catch(() => {});

// TeaVM has no Scanner and no System.in, so we bring our own. They live in a
// package called usaco_, and tweak() points the code at them.
const SCANNER = `package usaco_;
import java.io.*;
import java.util.*;
public class Scanner implements Closeable {
  private final String s; private int at;
  public Scanner(String text) { s = text; }
  public Scanner(InputStream in) { this(all(new InputStreamReader(in))); }
  public Scanner(Reader in) { this(all(in)); }
  private static String all(Reader in) {
    StringBuilder b = new StringBuilder(); char[] part = new char[8192];
    try { for (int n; (n = in.read(part, 0, part.length)) > 0;) b.append(part, 0, n); } catch (IOException e) { }
    return b.toString();
  }
  private int start() { int i = at; while (i < s.length() && s.charAt(i) <= ' ') i++; return i; }
  private int end(int i) { while (i < s.length() && s.charAt(i) > ' ') i++; return i; }
  private String peek() { int i = start(); if (i == s.length()) throw new NoSuchElementException(); return s.substring(i, end(i)); }
  private void skip() { at = end(start()); }
  public boolean hasNext() { return start() < s.length(); }
  public String next() { String t = peek(); skip(); return t; }
  public int nextInt() { String t = peek(); try { int v = Integer.parseInt(t); skip(); return v; } catch (NumberFormatException e) { throw new InputMismatchException("\\"" + t + "\\" is not an int"); } }
  public long nextLong() { String t = peek(); try { long v = Long.parseLong(t); skip(); return v; } catch (NumberFormatException e) { throw new InputMismatchException("\\"" + t + "\\" is not a long"); } }
  public double nextDouble() { String t = peek(); try { double v = Double.parseDouble(t); skip(); return v; } catch (NumberFormatException e) { throw new InputMismatchException("\\"" + t + "\\" is not a double"); } }
  public boolean nextBoolean() { return Boolean.parseBoolean(next()); }
  public java.math.BigInteger nextBigInteger() { return new java.math.BigInteger(next()); }
  public boolean hasNextInt() { try { Integer.parseInt(peek()); return true; } catch (RuntimeException e) { return false; } }
  public boolean hasNextLong() { try { Long.parseLong(peek()); return true; } catch (RuntimeException e) { return false; } }
  public boolean hasNextDouble() { try { Double.parseDouble(peek()); return true; } catch (RuntimeException e) { return false; } }
  public boolean hasNextLine() { return at < s.length(); }
  public String nextLine() {
    if (at >= s.length()) throw new NoSuchElementException("No line found");
    int i = s.indexOf('\\n', at); if (i < 0) i = s.length();
    String t = s.substring(at, i); at = i + 1;
    return t.endsWith("\\r") ? t.substring(0, t.length() - 1) : t;
  }
  public void close() { }
}`;
const EXTRA = {
  'usaco_/Scanner.java': SCANNER,
  'usaco_/InputMismatchException.java': 'package usaco_; public class InputMismatchException extends java.util.NoSuchElementException { public InputMismatchException(String s) { super(s); } }',
  'usaco_/Input.java': 'package usaco_; public class Input { public static java.io.InputStream in; }'
};
const START = main => `public class Run__ {
  public static void main(String[] a) {
    usaco_.Input.in = new java.io.ByteArrayInputStream(a[0].getBytes());
    try { ${main}.main(new String[0]); System.out.flush(); }
    catch (Throwable e) {
      System.out.flush();
      StringBuilder b = new StringBuilder("\\u0001").append(e.getClass().getName()).append("\\u0001").append(e.getMessage() == null ? "" : e.getMessage()).append("\\u0001");
      for (StackTraceElement s : e.getStackTrace()) b.append(s.getLineNumber()).append(' ');
      System.err.print(b.append("\\u0001"));
    }
  }
}`;
// Never adds or removes a line, so line numbers in errors stay right.
// Text in quotes and comments is matched first, and left alone.
function tweak(code) {
  return code.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\/.*|\/\*[\s\S]*?\*\/|\b(?:java\.lang\.)?System\s*\.\s*in\b|\bjava\.util\.Scanner\b|\bimport\s+java\.util\.\*\s*;|^\s*package\s+[\w.]+\s*;/gm, m =>
    /^(["']|\/[/*])/.test(m) ? m : /System/.test(m) ? 'usaco_.Input.in' : /Scanner/.test(m) ? 'usaco_.Scanner' : /import/.test(m) ? m + ' import usaco_.*;' : m.replace(/package.*/, ''));
}

/* ---------- Compiling ---------- */
// Every build gets a clean compiler. Reusing one is faster, but what it remembers
// from earlier builds can go bad and break a perfectly good program.
let files = null, module = null, said = [];
async function ready() {
  files ||= await Promise.all(['compiler.wasm', 'compile-classlib-teavm.bin', 'runtime-classlib-teavm.bin'].map(bytes));
  module ||= (await (await runtime).load(files[0], {})).exports;
}
function clean() {
  const c = module.createCompiler();
  c.setSdk(files[1]); c.setTeaVMClasslib(files[2]);
  c.onDiagnostic(d => { if (d.severity === 'error') said.push({ file: d.fileName, line: d.lineNumber, text: d.message }); });
  return c;
}
async function compile(code) {
  await ready();
  const c = clean(), file = (code.match(/\bpublic\s+(?:(?:final|abstract|strictfp)\s+)*(?:class|enum|record|interface)\s+(\w+)/) || [, 'Main'])[1] + '.java';
  const javac = more => {
    said = []; c.clearSourceFiles(); c.clearOutputFiles();
    c.addSourceFile(file, tweak(code));
    for (const f in EXTRA) c.addSourceFile(f, EXTRA[f]);
    if (more) c.addSourceFile('Run__.java', more);
    return c.compile();
  };
  const problem = () => { const e = said.find(d => d.file === file) || said[0] || { text: 'unknown problem' }; return { err: { type: 'Compile', line: e.file === file ? e.line : null, text: e.text } }; };
  try {
    if (!javac()) return problem();
    const mains = [...c.detectMainClasses()], main = mains.find(m => m + '.java' === file) || mains[0];
    if (!main) return { err: { type: 'NoMain', line: null, text: '' } };
    if (!javac(START(main))) return problem();
    if (!await c.generateWebAssembly({ outputName: 'app', mainClass: 'Run__' })) return problem();
    return { wasm: c.getWebAssemblyOutputFile('app.wasm'), file };
  } catch (e) {
    module = null; // a crash can leave the whole compiler in a bad state
    return { err: { type: 'Compiler', line: null, text: '' } };
  }
}

/* ---------- Running ---------- */
// The program carries a table that says which line each instruction came from.
function lineFinder(w, file) {
  const td = new TextDecoder(), sec = {}; let p = 8;
  const leb = () => { let r = 0, s = 0, b; do { b = w[p++] & 255; r |= (b & 127) << s; s += 7; } while (b & 128); return r >>> 0; };
  const sleb = () => { let r = 0, s = 0, b; do { b = w[p++] & 255; r |= (b & 127) << s; s += 7; } while (b & 128); return s < 32 && b & 64 ? r | -1 << s : r; };
  while (p < w.length) {
    const id = w[p++], size = leb(), end = p + size;
    if (id === 0) { const n = leb(), name = td.decode(w.slice(p, p + n)); sec[name] = [p + n, end]; }
    p = end;
  }
  const each = (name, f) => { if (!sec[name]) return; p = sec[name][0]; while (p < sec[name][1]) f(); };
  const strings = [], files = [null], rows = [];
  each('teavm_str', () => { const n = leb(); strings.push(td.decode(w.slice(p, p + n))); p += n; });
  each('teavm_file', () => { leb(); const n = leb(); files.push(strings[n >>> 1] + (n & 1 ? '.' + strings[leb()] : '')); });
  let at = 0, f = null, line = 1; const stack = [];
  const row = () => rows.push([at, f, line, stack.slice()]);
  each('teavm_line', () => {
    const cmd = w[p++] & 255;
    if (cmd === 0) { leb(); stack.push([f, line]); f = null; line = 1; }
    else if (cmd === 1) { [f, line] = stack.pop() || [null, 1]; }
    else if (cmd === 2) line += sleb();
    else if (cmd === 3) { f = files[leb()]; line = 1; }
    else if (cmd === 4) { at += leb(); return; }
    else { at += (cmd - 10) % 32; line += ((cmd - 10) / 32 | 0) - 3; }
    row();
  });
  // One place in the program can sit inside several inlined functions. Take the innermost in the person's own file.
  return spots => {
    for (const s of spots) {
      let lo = 0, hi = rows.length;
      while (lo < hi) { const m = lo + hi >> 1; if (rows[m][0] < s) lo = m + 1; else hi = m; }
      const r = rows[lo - 1]; if (!r) continue;
      const hit = [[r[1], r[2]], ...r[3].slice().reverse()].find(x => x[0] === file);
      if (hit) return hit[1];
    }
    return null;
  };
}
async function run({ wasm, file, input }) {
  const { load } = await runtime;
  let out = [], size = 0, text = '', err = null;
  const put = c => { if (++size > 200000) throw new Error('output'); out.push(c); if (out.length > 4096) { text += String.fromCharCode(...out); out = []; } };
  let bad = '';
  const app = await load(wasm, { installImports(i) { i.teavmConsole.putcharStdout = put; i.teavmConsole.putcharStderr = c => { if (bad.length < 20000 || c === 1 || bad.includes('\u0001')) bad += String.fromCharCode(c); }; }, onExit() {} });
  let thrown = null;
  postMessage({ started: true });
  try { app.exports.main([input]); } catch (e) { thrown = e; }
  text += String.fromCharCode(...out);
  const told = bad.split('\u0001'), where = t => lineFinder(wasm, file)(t);
  if (size > 200000) err = { type: 'TooMuchOutput', line: null, text: '' };
  else if (thrown && thrown.name !== 'TeaVMExitError') {
    const spots = [...String(thrown.stack).matchAll(/wasm-function\[\d+\]:0x([0-9a-f]+)/g)].map(m => parseInt(m[1], 16));
    err = { type: thrown instanceof RangeError ? 'StackOverflowError' : 'Crash', line: where(spots), text: '' };
  } else if (told.length > 4) {
    const n = told.length;
    err = { type: told[n - 4].replace(/^.*\./, ''), text: told[n - 3], line: where(told[n - 2].trim().split(' ').map(Number)) };
  }
  return { out: text, err };
}

onmessage = async ({ data }) => {
  try {
    if (data.warm) { if (data.warm === 'compile') await ready(); else await runtime; postMessage({ ready: true }); }
    else postMessage({ result: data.code !== undefined ? await compile(data.code) : await run(data) });
  } catch (e) { postMessage({ failed: String(e) }); }
};
