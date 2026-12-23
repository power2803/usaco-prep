"""Makes js/tests.js, the test cases behind the "Check my answer" buttons.

These tests are ours, not USACO's. Each expected answer comes from running the
solution in js/topics.js or js/topics-more.js. Run from the project folder:

    python3 tools/build_tests.py
"""
import json
import pathlib
import random
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
R = random.Random(2026)


def lines(*rows):
    return "\n".join(" ".join(map(str, r)) if isinstance(r, (list, tuple)) else str(r) for r in rows) + "\n"


def shell(n):
    return lines(n, *[R.sample([1, 2, 3], 2) + [R.randint(1, 3)] for _ in range(n)])


def milk(big):
    rows = []
    for _ in range(3):
        c = R.randint(1, big)
        rows.append([c, R.randint(1, c)])
    return lines(*rows)


def split100(k):
    cuts = sorted(R.sample(range(1, 100), k - 1))
    return [b - a for a, b in zip([0] + cuts, cuts + [100])]


def speeding(n, m):
    return lines([n, m], *[[x, R.randint(1, 100)] for x in split100(n)],
                 *[[x, R.randint(1, 100)] for x in split100(m)])


def mowing(n, top):
    return lines(n, *[[R.choice("NESW"), R.randint(1, top)] for _ in range(n)])


def row(n, lo, hi):
    return lines(n, [R.randint(lo, hi) for _ in range(n)])


def gym(k, n, shuffle=True):
    base = list(range(1, n + 1))
    out = []
    for _ in range(k):
        s = base[:]
        if shuffle is True:
            R.shuffle(s)
        elif shuffle:
            for _ in range(shuffle):
                i = R.randrange(n - 1)
                s[i], s[i + 1] = s[i + 1], s[i]
        out.append(s)
    return lines([k, n], *out)


def triangles(n, size):
    pts = set()
    while len(pts) < n:
        pts.add((R.randint(-size, size), R.randint(-size, size)))
    pts = list(pts)
    # USACO promises at least one valid triangle.
    x, y = pts[0]
    for extra in [(x, y + 1), (x + 1, y)]:
        if extra not in pts:
            pts[-1 if extra[0] == x else -2] = extra
    R.shuffle(pts)
    return lines(len(pts), *pts)


COWS8 = ["Bessie", "Buttercup", "Belinda", "Beatrice", "Bella", "Blue", "Betsy", "Sue"]


def lineup(n):
    order = COWS8[:]
    R.shuffle(order)
    pairs = R.sample([(order[i], order[i + 1]) for i in range(7)], n)
    return lines(n, *[f"{a} must be milked beside {b}" if R.random() < .5
                      else f"{b} must be milked beside {a}" for a, b in pairs])


def diamonds(n, k, top):
    return lines([n, k], *[R.randint(1, top) for _ in range(n)])


def outofplace(n, top):
    a = sorted(R.randint(1, top) for _ in range(n))
    a.insert(R.randrange(n), a.pop(R.randrange(n)))
    return lines(n, *a)


def queue(n, top, d):
    return lines(n, *[[R.randint(1, top), R.randint(1, d)] for _ in range(n)])


def angry(n, top):
    return lines(n, *R.sample(range(top), n))


def crossroad(n):
    return lines(n, *[[R.randint(1, 10), R.randint(0, 1)] for _ in range(n)])


def mailbox(n, letters):
    return lines(n, "".join(R.choice(letters) for _ in range(n)))


COWS7 = ["Bessie", "Elsie", "Daisy", "Gertie", "Annabelle", "Maggie", "Henrietta"]


def notlast(n, names=COWS7, top=100):
    return lines(n, *[[R.choice(names), R.randint(1, top)] for _ in range(n)])


def animals(n, pool, most):
    words = [f"{a}{b}" for a in ["big", "tiny", "fast", "slow", "furry", "loud", "calm", "wild", "shy", "bold"]
             for b in ["ears", "legs", "tail", "eyes", "horns", "wings", "teeth", "paws", "nose", "fins"]][:pool]
    seen, out = set(), []
    while len(out) < n:
        c = R.sample(words, R.randint(1, most))
        if frozenset(c) in seen:
            continue
        seen.add(frozenset(c))
        i = len(out)
        out.append(["animal" + chr(97 + i // 26) + chr(97 + i % 26), len(c)] + c)
    return lines(n, *out)


def tipping(n):
    return lines(n, *["".join(R.choice("01") for _ in range(n)) for _ in range(n)])


def perm(n, tail=0):
    p = R.sample(range(1, n + 1), n)
    if tail:
        p = p[:n - tail] + sorted(p[n - tail:])
    return lines(n, p)


def revegetate(n, m):
    deg, pairs = [0] * (n + 1), []
    for _ in range(20000):
        if len(pairs) == m:
            break
        a, b = R.sample(range(1, n + 1), 2)
        if deg[a] < 3 and deg[b] < 3:
            deg[a] += 1
            deg[b] += 1
            pairs.append([a, b])
    return lines([n, len(pairs)], *pairs)


def rect(lo, hi):
    x = sorted(R.sample(range(lo, hi + 1), 2))
    y = sorted(R.sample(range(lo, hi + 1), 2))
    return [x[0], y[0], x[1], y[1]]


def apart(a, b, gap=0):
    return a[2] + gap <= b[0] or b[2] + gap <= a[0] or a[3] + gap <= b[1] or b[3] + gap <= a[1]


def two(lo, hi, gap=0):
    while True:
        a, b = rect(lo, hi), rect(lo, hi)
        if apart(a, b, gap):
            return a, b


def balance(n, b):
    pts = set()
    while len(pts) < n:
        pts.add((R.randrange(1, b + 1, 2), R.randrange(1, b + 1, 2)))
    return lines([n, b], *pts)


# The first test of each problem is the sample shown on the site.
TESTS = {
    891: [lines(4, [1, 3, 3], [2, 3, 2], [1, 2, 3], [1, 3, 1])] + [shell(n) for n in (1, 2, 8, 100)],
    855: [lines([8, 5], [6, 2], [10, 7])] + [milk(b) for b in (5, 20, 20, 1000, 10**9, 10**9)] + [lines([5, 5], [5, 5], [5, 5])],
    568: [lines([2, 3], [60, 50], [40, 30], [20, 45], [50, 48], [30, 28])]
         + [lines([1, 1], [100, 60], [100, 60])] + [speeding(a, b) for a, b in ((1, 4), (3, 3), (10, 7), (30, 40), (60, 60))],
    593: [lines(5, ["E", 3], ["N", 2], ["W", 1], ["S", 4], ["W", 5])]
         + [lines(2, ["N", 5], ["E", 5]), lines(2, ["N", 3], ["S", 1])] + [mowing(n, t) for n, t in ((6, 4), (20, 10), (100, 10), (100, 3))]
         + [lines(100, *[["E", 10]] * 100)],
    1060: [lines(4, [2, 4, 3, 3])] + [lines(1, [7])] + [row(n, 1, t) for n, t in ((5, 4), (10, 6), (100, 1000), (100, 5))],
    963: [lines([2, 4], [1, 2, 3, 4], [2, 1, 3, 4])]
         + [lines([1, 1], [1]), gym(1, 6), gym(3, 5), gym(2, 20), gym(10, 20), gym(10, 20, 2)],
    1011: [lines(5, [1, 1], [1, 4], [6, 1], [3, 4], [6, 3])] + [triangles(n, s) for n, s in ((3, 5), (8, 3), (30, 8), (100, 12), (100, 10000))],
    965: [lines(2, "Sue must be milked beside Bella", "Blue must be milked beside Betsy")] + [lineup(n) for n in (1, 3, 5, 7, 7)],
    639: [lines([6, 2], 7, 2, 3, 9, 4, 8)] + [diamonds(n, k, t) for n, k, t in ((1, 0, 9), (10, 0, 4), (50, 20, 100), (1000, 500, 10000), (1000, 10000, 10000))],
    785: [lines(5, 3, 5, 8, 9, 4)] + [lines(4, 1, 2, 3, 4), lines(5, 4, 1, 2, 2, 3)] + [outofplace(n, t) for n, t in ((6, 9), (20, 8), (100, 10**6), (100, 30))],
    713: [lines(3, [10, 2], [1, 4], [3, 5])] + [lines(1, [5, 5])] + [queue(n, t, d) for n, t, d in ((5, 20, 5), (20, 100, 10), (100, 10**6, 10**6), (100, 10**6, 5000))],
    592: [lines(6, 1, 10, 4, 5, 12, 7)] + [lines(1, 0)] + [angry(n, t) for n, t in ((8, 20), (30, 100), (100, 400), (100, 1000), (100, 10**9))],
    711: [lines(6, [4, 0], [7, 1], [4, 1], [7, 1], [4, 0], [9, 1])] + [crossroad(n) for n in (1, 5, 30, 100)],
    964: [lines(6, "ABAABC")] + [lines(1, "Q"), lines(5, "AAAAA"), mailbox(26, "ABC"), mailbox(100, "AB"), mailbox(100, "ABCDEFGHIJKLMNOPQRSTUVWXYZ")]
         + [lines(100, "AB" * 50)],
    687: [lines(8, ["Bessie", 5], ["Elsie", 3], ["Daisy", 9], ["Gertie", 6], ["Annabelle", 8], ["Maggie", 2], ["Henrietta", 7], ["Maggie", 2])]
         + [lines(7, *[[c, 4] for c in COWS7]), lines(2, ["Bessie", 5], ["Elsie", 5]), lines(3, ["Bessie", 5], ["Elsie", 3], ["Elsie", 1])]
         + [notlast(100), notlast(100, COWS7[:5]), notlast(40, COWS7, 3)],
    893: [lines(3, ["owl", 3, "flies", "nocturnal", "feathers"], ["bat", 2, "nocturnal", "flies"], ["hen", 1, "feathers"])]
         + [animals(n, p, m) for n, p, m in ((2, 10, 4), (5, 8, 5), (20, 15, 10), (100, 40, 30), (100, 100, 60))],
    689: [lines(3, "011", "110", "001")] + [lines(1, "0"), lines(1, "1")] + [tipping(n) for n in (2, 4, 7, 10, 10)],
    892: [lines(5, [3, 1, 2, 4, 5])] + [lines(1, [1]), lines(5, [1, 2, 3, 4, 5]), lines(5, [5, 4, 3, 2, 1]), perm(8), perm(100), perm(100, 40)],
    916: [lines([4, 4], [1, 2], [2, 3], [1, 3], [3, 4])] + [revegetate(n, m) for n, m in ((2, 1), (6, 8), (20, 25), (100, 149), (100, 60))],
    1084: [lines(6, [2, 3, 5, 7, 9, 4])] + [lines(2, [1, 3]), lines(3, [2, 4, 6]), lines(5, [1, 1, 1, 1, 1])]
          + [row(n, 1, 100) for n in (7, 20, 999, 1000)] + [lines(1000, [R.randrange(1, 101, 2) for _ in range(1000)])],
    759: [lines([0, 0, 4, 3], [6, 1, 9, 5], [3, 1, 7, 4])] + [lines(*two(lo, hi), rect(lo, hi)) for lo, hi in ((0, 10), (0, 10), (-20, 20), (-1000, 1000), (-1000, 1000))]
         + [lines([0, 0, 2, 2], [4, 0, 6, 2], [8, 8, 9, 9])],
    663: [lines([1, 1, 3, 4], [5, 2, 7, 3])] + [lines(*two(0, 10, 1)) for _ in range(6)],
    783: [lines([1, 1, 7, 5], [4, 0, 9, 6])] + [lines([0, 0, 4, 4], [-1, -1, 5, 5]), lines([0, 0, 9, 4], [3, -1, 6, 5]), lines([0, 0, 4, 4], [2, 2, 9, 9]),
          lines([0, 0, 4, 4], [6, 0, 9, 4]), lines([-5, -5, 5, 5], [-6, 1, 8, 9])] + [lines(rect(-1000, 1000), rect(-1000, 1000)) for _ in range(3)],
    617: [lines([5, 10], [1, 1], [3, 7], [5, 3], [7, 9], [9, 5])] + [lines([1, 2], [1, 1])] + [balance(n, b) for n, b in ((6, 10), (30, 100), (100, 100), (100, 10**6))],
}


# ---- Topics in js/topics-more.js ----

def letters(n, pool="abcdefghijklmnopqrstuvwxyz"):
    return "".join(R.choice(pool) for _ in range(n))


def words(n, k):
    return lines([n, k], [letters(R.randint(1, min(15, k))) for _ in range(n)])


def signal(m, n, k):
    return lines([m, n, k], *[letters(n, "X.") for _ in range(m)])


def genomes(n, m):
    # Some columns use separate letters for each group, so the answer isn't always 0.
    split = [R.random() < .4 for _ in range(m)]
    a = ["".join(R.choice("AC" if s else "ACGT") for s in split) for _ in range(n)]
    b = ["".join(R.choice("GT" if s else "ACGT") for s in split) for _ in range(n)]
    return lines([n, m], *a, *b)


def hungry(n, t, top):
    return lines([n, t], *[[d, R.randint(1, top)] for d in sorted(R.sample(range(1, t + 1), n))])


def sleeping(cases):
    out = [len(cases)]
    for groups, target, most in cases:
        a = []
        for _ in range(groups):
            cuts = sorted(R.randint(0, target) for _ in range(R.randint(0, most)))
            a += [y - x for x, y in zip([0] + cuts, cuts + [target])]
        out += [len(a), a]
    return lines(*out)


def aircon(n, m):
    acs = []
    for _ in range(m):
        a, b = sorted([R.randint(1, 100), R.randint(1, 100)])
        acs.append([a, b, R.randint(1, 50), R.randint(1, 1000)])
    cuts = sorted(R.sample(range(1, 101), 2 * n))
    cows = []
    for s, t in zip(cuts[::2], cuts[1::2]):
        full = min(sum(p for a, b, p, _ in acs if a <= x <= b) for x in range(s, t + 1))
        if full:
            cows.append([s, t, R.randint(1, full)])
    if not cows:
        return aircon(n, m)
    return lines([len(cows), m], *cows, *acs)


def blocks(n):
    A = "ABCDEFGHIJKLMNOPRSTUW"
    faces = ["".join(R.choice(A) for _ in range(6)) for _ in range(4)]
    out = []
    for _ in range(n):
        k = R.randint(1, 4)
        if R.random() < .6:
            out.append("".join(R.choice(f) for f in R.sample(faces, k)))
        else:
            out.append("".join(R.choice("".join(faces)) for _ in range(k)))
    return lines(n, *faces, *out)


def buckets(b, l, r):
    g = [["."] * 10 for _ in range(10)]
    for (y, x), ch in zip((b, l, r), "BLR"):
        g[y][x] = ch
    return lines(*["".join(row) for row in g])


def buckets_random():
    while True:
        b, l, r = R.sample([(y, x) for y in range(10) for x in range(10)], 3)
        if abs(b[0] - l[0]) + abs(b[1] - l[1]) > 1:
            return buckets(b, l, r)


def stalls(n, p):
    while True:
        s = letters(n, "1" * p + "0" * (100 - p))
        if s.count("0") >= 2:
            return lines(n, s)


def factory(n, funnel):
    edges = []
    for i in range(2, n + 1):
        j = R.randint(1, i - 1)
        edges.append([i, j] if funnel or R.random() < .7 else [j, i])
    names = R.sample(range(1, n + 1), n)
    R.shuffle(edges)
    return lines(n, *[[names[a - 1], names[b - 1]] for a, b in edges])


def bovine(n):
    return lines(n, R.sample(range(1, n + 1), n), R.sample(range(1000000, 9999999), n))


def hoofball(n, top):
    return lines(n, R.sample(range(1, top + 1), n))


def family(n, i, j):
    # x is i steps below the shared ancestor and y is j steps below her
    fresh, seen = [], set()
    while len(fresh) < n + 4:
        w = letters(R.randint(3, 8), "ABCDEFGHIJKLMNOPQRSTUVWXYZ")
        if w not in seen:
            seen.add(w)
            fresh.append(w)
    top, pairs, ends = fresh.pop(), [], []
    for steps in (i, j):
        at = top
        for _ in range(steps):
            kid = fresh.pop()
            pairs.append([at, kid])
            at = kid
        ends.append(at)
    known = [top] + [p[1] for p in pairs]
    while len(pairs) < n:
        kid = fresh.pop()
        pairs.append([R.choice(known), kid])
        known.append(kid)
    R.shuffle(pairs)
    R.shuffle(ends)
    return lines([len(pairs)] + ends, *pairs)


def scientist(n, p):
    a = letters(n, "GH")
    b = "".join(c if R.random() > p else "GH"[c == "G"] for c in a)
    return lines(n, a, b)


def hums(n):
    return lines("".join(R.sample("abcdefghijklmnopqrstuvwxyz", 26)), letters(n))


def herdlog(n, hide, broken=False):
    v, out = 0, []
    for i in range(n):
        v = 0 if i == 0 or R.random() < .3 else v + 1
        out.append(v)
    if broken:
        out[R.randrange(1, n)] += 1
    return lines(n, [-1 if R.random() < hide else x for x in out])


def photos(n):
    a = R.sample(range(1, n + 1), n)
    return lines(n, [x + y for x, y in zip(a, a[1:])])


# This makes the tests that are too big to store. It goes into tests.js as well.
MAKE = """// Makes a huge test. rnd(a, b) picks a whole number from a to b, the same ones every time.
window.MAKE = code => {
  let s = 7;
  const rnd = (a, b) => { s = Math.imul(s ^ s >>> 15, s | 1); s ^= s + Math.imul(s ^ s >>> 7, s | 61); s = s + 0x6D2B79F5 | 0; return a + ((s ^ s >>> 14) >>> 0) % (b - a + 1); };
  return new Function('rnd', code)(rnd);
};
"""


class Big:
    """A test too big to store. This JavaScript makes the input, here and in the browser."""

    def __init__(self, note, code):
        self.note, self.code = note, code

    def text(self):
        js = "global.window={};" + MAKE + "process.stdout.write(window.MAKE(process.argv[1]))"
        return subprocess.run(["node", "-e", js, self.code], capture_output=True, text=True, check=True).stdout


TESTS.update({
    987: [lines([7, 8], "the cow ran over a big hill".split())] + [lines([1, 5], ["hello"]), lines([4, 1], "a b c d".split()), lines([3, 80], "all one line".split())]
         + [words(n, k) for n, k in ((10, 15), (100, 15), (100, 80), (100, 27))],
    665: [lines([2, 3, 2], "X.X", ".X.")] + [signal(*a) for a in ((1, 1, 1), (3, 4, 1), (5, 4, 3), (10, 10, 10))],
    664: [lines(2, ["cow", "moo"], ["dog", "good"])] + [lines(1, ["a", "a"])]
         + [lines(n, *[[letters(R.randint(1, 10), p), letters(R.randint(1, 10), p)] for _ in range(n)]) for n, p in ((3, "abc"), (20, "aeioust"), (100, "abcdefghijklmnopqrstuvwxyz"))],
    736: [lines([2, 4], "ACGT", "ATGA", "CCTA", "GTTT")] + [lines([1, 1], "A", "A"), lines([1, 1], "A", "C")] + [genomes(n, m) for n, m in ((2, 8), (3, 30), (10, 100), (100, 100))],
    1251: [lines(5, [3, 8, 5, 8, 2])] + [lines(1, [7]), lines(4, [1, 2, 3, 6]), lines(3, [2, 2, 2]), row(30, 1, 100), row(1000, 1, 1000),
           Big("100,000 random prices", "return '100000\\n' + Array.from({ length: 100000 }, () => rnd(1, 1000000)).join(' ') + '\\n'")],
    1299: [lines([3, 12], [1, 3], [2, 2], [9, 6])] + [lines([1, 1], [1, 9]), lines([1, 10**14], [1, 5]), lines([1, 10**14], [10**14, 10**9])]
          + [hungry(n, t, b) for n, t, b in ((5, 20, 4), (100, 1000, 15), (100, 10**14, 10**9), (1000, 10**14, 10**9))],
    1203: [lines(2, 5, [2, 3, 1, 4, 5], 4, [4, 1, 3, 4])] + [lines(1, 1, [5]), lines(2, 4, [0, 0, 0, 0], 3, [0, 7, 0])]
          + [sleeping(c) for c in ([(3, 6, 2), (2, 9, 3), (5, 4, 1)], [(20, 30, 4)] * 5, [(100, 100, 5)] * 3)]
          + [Big("100,000 numbers that add up to 720,720", "const a = Array(100000).fill(0); for (let i = 0; i < 720720; i++) a[rnd(0, 99999)]++; return '1\\n100000\\n' + a.join(' ') + '\\n'")],
    1155: [lines(6, "GGHGGG")] + [lines(3, "GGG"), lines(3, "GHG"), lines(4, "GHHH"), lines(10, letters(10, "GH")), lines(50, letters(50, "GGGGH")), lines(500, letters(500, "GH")),
           Big("500,000 random cows", "return '500000\\n' + Array.from({ length: 500000 }, () => 'GGGGGGGH'[rnd(0, 7)]).join('') + '\\n'"),
           Big("500,000 cows, with one H in the middle", "return '500000\\n' + 'G'.repeat(250000) + 'H' + 'G'.repeat(249999) + '\\n'")],
    1276: [lines([2, 3], [2, 4, 3], [6, 7, 2], [1, 5, 3, 7], [4, 8, 2, 4], [1, 10, 3, 9])] + [aircon(n, m) for n, m in ((1, 1), (2, 4), (5, 10), (15, 10), (20, 10))],
    1205: [lines(4, "CATSUP", "OWLETS", "DOGMAN", "BIRDHY", "COW", "DAD", "TOAD", "ZOO")] + [blocks(n) for n in (3, 10, 10, 10)],
    857: [lines([10] * 9 + [20], [30] * 10)] + [lines([5] * 10, [5] * 10)] + [lines([R.randint(1, t) for _ in range(10)], [R.randint(1, t) for _ in range(10)]) for t in (3, 20, 100, 100)],
    939: [buckets((2, 1), (2, 6), (2, 4))] + [buckets((0, 0), (9, 9), (5, 5)), buckets((8, 3), (1, 3), (4, 3)), buckets((8, 3), (1, 3), (9, 3)), buckets((4, 9), (4, 2), (4, 0)), buckets((0, 5), (2, 5), (1, 5))]
         + [buckets_random() for _ in range(3)],
    807: [lines([2, 20, 18, 5])] + [lines([0, 100, 100, 0]), lines([5, 5, 1, 9]), lines([50, 40, 0, 100])] + [lines([R.randint(0, 100) for _ in range(4)]) for _ in range(4)],
    915: [lines([10, 3, 5])] + [lines(a) for a in ([7, 6, 8], [1, 2, 9], [1, 10**9, 2], [5, 1, 9], [4, 2, 6], [1, 3, 4], [10**9, 1, 500])],
    1035: [lines(12, "100000010001")] + [lines(2, "00"), lines(5, "00000"), lines(5, "11001"), lines(6, "010000"), lines(7, "0001000"), lines(9, "100000001")]
          + [stalls(n, p) for n, p in ((10, 30), (100, 5), (5000, 1), (20000, 1))],
    940: [lines(4, [1, 3], [4, 3], [3, 2])] + [lines(1), lines(2, [2, 1])] + [factory(n, f) for n, f in ((5, 0), (10, 1), (100, 1), (100, 0), (60, 1))],
    760: [lines(4, [2, 3, 1, 4], [1111111, 2222222, 3333333, 4444444])] + [bovine(n) for n in (1, 3, 10, 100)],
    808: [lines(6, [1, 2, 9, 4, 20, 21])] + [lines(1, [5]), lines(2, [3, 9]), lines(3, [2, 4, 6]), lines(4, [1, 2, 8, 9])] + [hoofball(n, t) for n, t in ((8, 30), (30, 100), (100, 1000), (100, 150))],
    833: [lines([4, "DAISY", "ROSE"], ["MABEL", "ROSE"], ["MABEL", "IRIS"], ["IRIS", "DAISY"], ["IRIS", "FERN"])]
         + [family(n, i, j) for n, i, j in ((5, 1, 1), (6, 1, 0), (8, 2, 0), (20, 6, 0), (10, 2, 1), (30, 5, 1), (12, 2, 2), (100, 9, 4))] + [lines([2, "ANNA", "BELLA"], ["CLOVER", "ANNA"], ["DOT", "BELLA"])],
    1012: [lines(8, "GGHHGHGG", "GHGHGGHG")] + [lines(1, "G", "G"), lines(3, "GGG", "HHH")] + [scientist(n, p) for n, p in ((10, .5), (100, .3), (1000, .5), (1000, .9))],
    1083: [lines("zyxwvutsrqponmlkjihgfedcba", "cowbell")] + [lines("abcdefghijklmnopqrstuvwxyz", x) for x in ("a", "zz", "abcxyz", "zyx")] + [hums(n) for n in (10, 1000)],
    809: [lines(6, [-1, 1, -1, -1, 1, -1])] + [lines(1, [-1]), lines(1, [3]), lines(3, [-1, 2, -1]), lines(4, [0, 1, 2, 3])]
         + [herdlog(n, h, b) for n, h, b in ((8, .5, 0), (30, .7, 0), (100, .8, 0), (100, .5, 0), (20, .1, 1))],
    988: [lines(4, [6, 5, 4])] + [lines(2, [3])] + [photos(n) for n in (3, 6, 8, 100, 1000)],
})

def load_topics():
    js = ("global.window={};for(const f of process.argv.slice(1))require(f);const o={};"
          "for(const t of window.TOPICS){o[t.example.cpid]=t.example.code.map(l=>l[0]).join('\\n')+'\\n';"
          "for(const p of t.practice)o[p.cpid]=p.solution}console.log(JSON.stringify(o))")
    out = subprocess.run(["node", "-e", js, str(ROOT / "js/topics.js"), str(ROOT / "js/topics-more.js")], capture_output=True, text=True, check=True)
    return {int(k): v for k, v in json.loads(out.stdout).items()}


def run(code, stdin):
    r = subprocess.run([sys.executable, "-c", code], input=stdin, capture_output=True, text=True, timeout=20)
    if r.returncode:
        raise SystemExit(f"A solution crashed:\n{r.stderr}\nInput:\n{stdin[:400]}")
    return r.stdout


if __name__ == "__main__":
    solutions = load_topics()
    assert set(solutions) == set(TESTS), set(solutions) ^ set(TESTS)

    def pack(c, t):
        if isinstance(t, Big):
            return [{"note": t.note, "gen": t.code}, run(solutions[c], t.text())]
        return [t, run(solutions[c], t)]

    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(6) as pool:
        out = {c: list(pool.map(lambda t: pack(c, t), tests)) for c, tests in TESTS.items()}
    (ROOT / "js/tests.js").write_text("// Made by tools/build_tests.py. Don't edit by hand.\n" + MAKE + "window.TESTS = "
                                      + json.dumps(out, separators=(",", ":")) + ";\n")
    print(f"{len(out)} problems, {sum(map(len, out.values()))} tests")
