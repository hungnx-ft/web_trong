"""Serve the prerendered output locally, including its generated 404 page."""

from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


OUTPUT = Path(__file__).resolve().parents[1] / ".output" / "public"


class Handler(SimpleHTTPRequestHandler):
    def send_error(self, code, message=None, explain=None):
        if code != 404 or not (OUTPUT / "404.html").is_file():
            return super().send_error(code, message, explain)
        body = (OUTPUT / "404.html").read_bytes()
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)


def main():
    parser = ArgumentParser()
    parser.add_argument("--port", type=int, default=3000)
    args = parser.parse_args()
    if not OUTPUT.is_dir():
        raise SystemExit("Run npm run generate before preview")
    server = ThreadingHTTPServer(("127.0.0.1", args.port), partial(Handler, directory=str(OUTPUT)))
    print(f"Preview: http://localhost:{args.port}/", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
