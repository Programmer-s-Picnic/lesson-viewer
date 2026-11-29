"""Classroom Local — loopback-only static server with private workspace."""
import argparse
import json
import os
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, unquote
import webbrowser
import threading

ROOT = Path(__file__).resolve().parent
PRIVATE = Path(os.environ.get("LOCALAPPDATA", str(Path.home()))) / "LearnWithChampak" / "classroom-local"
ALLOWED = {"index.html", "app.js", "styles.css", "engine", "samples", "schemas"}

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        if self.headers.get("Host", "") not in {f"127.0.0.1:{self.server.server_port}", f"localhost:{self.server.server_port}"}:
            self.send_error(403)
            return
        path = unquote(urlsplit(self.path).path)
        if path == "/api/health":
            data = json.dumps({"app":"classroom-local","version":"0.1.0","voiceEngine":"not-configured","privateStorage":True}).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        if path == "/classroom-local/":
            self.path = "/index.html"
        elif path.startswith("/classroom-local/"):
            self.path = path[len("/classroom-local"):]
        elif path == "/":
            self.path = "/index.html"
        else:
            self.send_error(404)
            return
        if not self.safe_path():
            self.send_error(403)
            return
        super().do_GET()

    def safe_path(self):
        parts = unquote(urlsplit(self.path).path).strip("/").split("/")
        if not parts or parts[0] not in ALLOWED or any(p in {".","..",""} or "\\" in p for p in parts):
            return False
        candidate = ROOT.joinpath(*parts).resolve()
        return candidate.is_relative_to(ROOT) and candidate.is_file()

    def do_HEAD(self):
        self.send_error(405)

    def list_directory(self, path):
        self.send_error(403)

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--open", action="store_true")
    args = parser.parse_args()
    for name in ("voice-recordings", "voice-profiles", "audio-cache", "lessons", "exported-videos"):
        (PRIVATE / name).mkdir(parents=True, exist_ok=True)
    with ThreadingHTTPServer(("127.0.0.1", args.port), Handler) as server:
        url = f"http://127.0.0.1:{args.port}/classroom-local/"
        print("Classroom Local:", url, flush=True)
        print("Private workspace:", PRIVATE, flush=True)
        if args.open:
            threading.Timer(.5, lambda: webbrowser.open(url)).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nStopped.")

if __name__ == "__main__":
    main()
