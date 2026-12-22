# USACO Prep

A simple, unofficial study site for USACO Bronze. It teaches one idea at a time, with a picture you can play with and Python or Java you can run in the browser.

**[Try it](https://power2803.github.io/usaco-prep/)** (online, your progress is saved in your browser)

![The dashboard, showing the next step, a contest countdown and all 12 topics](images/dashboard.jpg)

## What it does

- **Makes you a plan.** It asks seven quick questions, then shows one thing to do next and counts down to your contest.
- **Teaches 12 Bronze topics.** Each has a plain explanation, an interactive visual, and a real USACO problem with every line of the solution explained.
- **Lets you practice.** There are 35 practice problems with hints, solutions and a code editor, for Python or Java. Every editor starts empty, so you choose how to solve it.
- **Explains the contest.** Timers, partial credit, promotion, and what isn't allowed.

## Run it on your computer

You need Python 3 and an internet connection. Download the code, open a terminal in its folder, and run:

```bash
python3 server.py --open
```

Your progress is saved in `my-progress.json` on your own computer. Empty that file to start over.

## How it's built

Plain HTML, CSS and JavaScript, with no build step. Python runs in the browser with [Pyodide](https://pyodide.org), Java runs with [TeaVM](https://teavm.org) (see `java/README.md`), the editor is [CodeMirror](https://codemirror.net/5/), and the animations use [GSAP](https://gsap.com). I came up with the idea and built it with Claude.

| File | What's in it |
|---|---|
| `js/topics.js`, `js/topics-more.js` | Lessons, problems, hints and solutions |
| `js/visuals.js`, `js/visuals-more.js` | The interactive visuals |
| `js/plan.js` | The setup questions and how the next step is chosen |
| `server.py` | Runs the site and saves progress to a file |
| `tools/build_tests.py` | Remakes the answer checks from the solutions (needs Node) |

## Not official

This site isn't run, approved or endorsed by the USA Computing Olympiad. The problems belong to USACO and their authors. They are described here in our own words, with links to the originals. The answer checks are ours, so passing them doesn't guarantee passing on [usaco.org](https://usaco.org).
