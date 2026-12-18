"""Local-only static portfolio server. Use a TLS-enabled host for production."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit
import argparse

ROOT = Path(__file__).resolve().parent / 'dist'
POLICY = ("default-src 'none'; script-src 'self'; style-src 'self'; "
          "font-src 'self'; img-src 'self'; connect-src 'none'; object-src 'none'; "
          "frame-src 'none'; base-uri 'none'; form-action 'none'; "
          "script-src-attr 'none'; style-src-attr 'none'; worker-src 'none'; "
          "frame-ancestors 'none'")
TYPES = {'.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
         '.js':'text/javascript; charset=utf-8', '.svg':'image/svg+xml',
         '.webp':'image/webp', '.jpg':'image/jpeg', '.png':'image/png',
         '.woff':'font/woff', '.pdf':'application/pdf'}

class Handler(BaseHTTPRequestHandler):
    server_version = 'Portfolio'
    sys_version = ''

    def end_headers(self):
        self.send_header('Content-Security-Policy', POLICY)
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'DENY')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.send_header('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()')
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def do_GET(self):
        self.serve_file(False)

    def do_HEAD(self):
        self.serve_file(True)

    def serve_file(self, head):
        try:
            raw = unquote(urlsplit(self.path).path, errors='strict')
            parts = raw.strip('/').split('/')
            if any(p.startswith('.') or '\\' in p or '\x00' in p for p in parts if p):
                raise ValueError('invalid path')
            rel = raw.lstrip('/') or 'index.html'
            target = (ROOT / rel).resolve()
            if target.is_dir():
                target = (target / 'index.html').resolve()
            target.relative_to(ROOT.resolve())
            if not target.is_file() or target.suffix.lower() not in TYPES:
                raise ValueError('not a served file')
            data = target.read_bytes()
        except (ValueError, OSError, UnicodeError):
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header('Content-Type', TYPES[target.suffix.lower()])
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        if not head:
            self.wfile.write(data)

    def log_message(self, format, *args):
        pass  # Avoid retaining visitor URLs.

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8000)
    args = parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1', args.port), Handler) as server:
        print(f'Portfolio: http://127.0.0.1:{server.server_port}/')
        server.serve_forever()
