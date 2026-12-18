"""Offline HTTP security smoke tests."""
import threading
import unittest
from http.server import ThreadingHTTPServer
from urllib.request import urlopen, Request
from urllib.error import HTTPError
from secure_server import Handler

class SecurityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.base = 'http://127.0.0.1:' + str(cls.server.server_port)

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
            self.assertEqual(response.headers['Referrer-Policy'], 'no-referrer')

    def test_blocked_paths(self):
        for path in ('/../README.md', '/%2e%2e/README.md', '/.openai/hosting.json', '/assets/', '/_headers'):
            with self.subTest(path=path):
                with self.assertRaises(HTTPError) as error:
                    urlopen(self.base + path)
                self.assertEqual(error.exception.code, 404)

    def test_head(self):
        with urlopen(Request(self.base + '/site.js', method='HEAD')) as response:
            self.assertEqual(response.read(), b'')
            self.assertEqual(response.status, 200)

if __name__ == '__main__':
    unittest.main()
