"""Loopback-only static server for the portfolio's dist directory."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit
import argparse

ROOT = Path(__file__).resolve().parent / 'dist'
POLICY = ("default-src 'none'; script-src 'self' https://www.clarity.ms https://scripts.clarity.ms; style-src 'self'; font-src 'self'; "
          "img-src 'self' https://*.clarity.ms https://c.bing.com; connect-src https://*.clarity.ms https://c.bing.com; object-src 'none'; frame-src 'none'; "
          "base-uri 'none'; form-action 'none'; script-src-attr 'none'; "
          "style-src-attr 'none'; worker-src 'none'; frame-ancestors 'none'")
TYPES = {
    '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml',
    '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png',
    '.woff': 'font/woff', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8',
}

class Handler(BaseHTTPRequestHandler):
    server_version = 'Portfolio'
    sys_version = ''

    def end_headers(self):
        for key, value in {
            'Content-Security-Policy': POLICY,
            'X-Content-Type-Options': 'nosniff',
            'X-Frame-Options': 'DENY',
            'Referrer-Policy': 'no-referrer',
            'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
            'Cross-Origin-Opener-Policy': 'same-origin',
            'Cross-Origin-Resource-Policy': 'same-origin',
            'Cache-Control': 'no-cache',
        }.items():
            self.send_header(key, value)
        super().end_headers()

    def serve(self, head=False):
        port = self.server.server_port
        if self.headers.get('Host', '').lower() not in {f'localhost:{port}', f'127.0.0.1:{port}'}:
            self.send_error(403)
            return
        try:
            route = unquote(urlsplit(self.path).path, errors='strict')
            parts = route.split('/')
            if not route.startswith('/') or any(p.startswith('.') or '\\' in p or '\x00' in p for p in parts if p):
                raise ValueError('Invalid path')
            rel = 'index.html' if route == '/' else route.lstrip('/')
            target = ROOT / rel
            if any(p.is_symlink() for p in [target, *target.parents] if p != ROOT.parent):
                raise ValueError('Symlink not allowed')
            target.resolve().relative_to(ROOT.resolve())
            if not target.is_file() or target.suffix.lower() not in TYPES:
                raise ValueError('Not a public file')
            data = target.read_bytes()
        except (OSError, ValueError, UnicodeError):
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header('Content-Type', TYPES[target.suffix.lower()])
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        if not head:
            self.wfile.write(data)

    def do_GET(self):
        self.serve()

    def do_HEAD(self):
        self.serve(head=True)

    def log_message(self, format, *args):
        pass

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8000)
    args = parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1', args.port), Handler) as server:
        print(f'Open http://127.0.0.1:{server.server_port}/')
        server.serve_forever()
