"""Local HTTP security smoke tests. Run python -m unittest -v."""
import threading
import unittest
from http.server import ThreadingHTTPServer
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from secure_server import Handler

class SecurityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.base = f'http://127.0.0.1:{cls.server.server_port}'

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join()

    def test_headers(self):
        with urlopen(self.base + '/') as response:
            self.assertEqual(response.status, 200)
            self.assertIn("frame-ancestors 'none'", response.headers['Content-Security-Policy'])
            self.assertEqual(response.headers['X-Content-Type-Options'], 'nosniff')

    def test_private_paths(self):
        for path in ('/secure_server.py', '/%2e%2e/README.md', '/.git/config', '/assets/', '/_headers'):
            with self.subTest(path=path), self.assertRaises(HTTPError) as error:
                urlopen(self.base + path)
            self.assertEqual(error.exception.code, 404)

    def test_host(self):
        with self.assertRaises(HTTPError) as error:
            urlopen(Request(self.base + '/', headers={'Host': 'example.invalid'}))
        self.assertEqual(error.exception.code, 403)

    def test_assets(self):
        for path in ('/site.js', '/style.css', '/assets/bitcoin-coin.png', '/assets/cat-tail.webp'):
            with self.subTest(path=path), urlopen(Request(self.base + path, method='HEAD')) as response:
                self.assertEqual(response.status, 200)
                self.assertEqual(response.read(), b'')

if __name__ == '__main__':
    unittest.main()
