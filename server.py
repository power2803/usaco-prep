"""Runs USACO Prep on this computer and saves your progress in my-progress.json.

    python3 server.py --open

An empty (or missing) my-progress.json means it's your first time.
Only this computer can reach the site.
"""
import argparse
import errno
import json
import os
import threading
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PARTS = ("solved", "drafts", "seen")  # these are merged; "profile" is replaced
LIMIT = 5_000_000  # bytes in one save
lock = threading.Lock()


def load(file):
    text = file.read_text(encoding="utf-8").strip() if file.exists() else ""
    data = json.loads(text) if text else {}
    if not isinstance(data, dict) or not all(isinstance(data.get(p, {}), dict) for p in PARTS):
        raise ValueError("not a progress file")
    return data


def merge(data, change):
    """Apply only what changed, so two open browsers can't erase each other's work."""
    for part in PARTS:
        for key, value in change.get(part, {}).items():
            if value is None:
                data.get(part, {}).pop(key, None)
            else:
                data.setdefault(part, {})[key] = value
    if "profile" in change:
        data["profile"] = change["profile"]
    return data


def save(file, data):
    # Write a new copy first, then swap it in, so a crash can't leave half a file.
    new = file.with_name(file.name + ".new")
    new.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    os.replace(new, file)


class Site(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def reply(self, code, data):
        body = json.dumps(data).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def ours(self):
        """Refuse other websites that try to read or change your progress."""
        host, port = self.headers.get("Host", ""), self.server.server_port
        origin = self.headers.get("Origin")
        good = host in (f"localhost:{port}", f"127.0.0.1:{port}") and origin in (None, f"http://{host}")
        if not good:
            self.close_connection = True
            self.reply(403, {"error": "not allowed"})
        return good

    def do_GET(self):
        if not self.ours():
            return
        if self.path != "/progress":
            return super().do_GET()
        try:
            with lock:
                data = load(self.server.file)
        except (ValueError, OSError):
            return self.reply(500, {"error": "damaged"})
        self.reply(200, data)

    def do_POST(self):
        if not self.ours():
            return
        self.close_connection = True
        if self.path != "/progress" or self.headers.get("Content-Type") != "application/json":
            return self.reply(400, {"error": "bad request"})
        try:
            size = int(self.headers.get("Content-Length", 0))
            if not 0 < size <= LIMIT:
                raise ValueError
            change = json.loads(self.rfile.read(size))
            if not isinstance(change, dict) or not all(isinstance(change.get(p, {}), dict) for p in PARTS):
                raise ValueError
        except ValueError:
            return self.reply(400, {"error": "bad request"})
        try:
            with lock:
                save(self.server.file, merge(load(self.server.file), change))
        except (ValueError, OSError):
            return self.reply(500, {"error": "damaged"})
        self.reply(200, {"ok": True})

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")  # always show the newest version of the site
        super().end_headers()

    def log_message(self, *args):
        pass


def main():
    ask = argparse.ArgumentParser()
    ask.add_argument("--port", type=int, default=4173)
    ask.add_argument("--file", type=Path, default=ROOT / "my-progress.json")
    ask.add_argument("--open", action="store_true", help="open the site in your browser")
    args = ask.parse_args()
    url = f"http://localhost:{args.port}"
    try:
        server = ThreadingHTTPServer(("127.0.0.1", args.port), Site)
    except OSError as e:
        if e.errno != errno.EADDRINUSE:
            raise
        print(f"Something is already running at {url}. If it's USACO Prep, just use that.")
        if args.open:
            webbrowser.open(url)
        return
    server.file = args.file
    args.file.touch()
    print(f"USACO Prep is running at {url}\nYour progress is saved in {args.file}\nKeep this window open while you study. Press Control-C to stop.")
    if args.open:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


if __name__ == "__main__":
    main()
