# Java in the browser

These four files compile and run Java inside the browser. They were not written for this project.

- **What they are:** [teavm-javac](https://github.com/konsoletyper/teavm-javac), which is the Java compiler from OpenJDK plus TeaVM, built for WebAssembly.
- **Where they came from:** https://teavm.org/playground/4/, downloaded on December 22, 2026. They have not been changed.
- **License:** TeaVM is under the [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0). The OpenJDK parts are under the [GNU GPL version 2 with the Classpath Exception](https://openjdk.org/legal/gplv2+ce.html).

`js/java-worker.js` loads them. TeaVM has no `Scanner`, so that file also adds a small one of our own.

It needs a recent browser: Chrome or Edge 119, Firefox 120, Safari 18.2, or newer.
