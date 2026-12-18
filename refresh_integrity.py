"""Run after editing site scripts or stylesheets. Python 3, no dependencies."""
from pathlib import Path
import base64, hashlib, re
dist = Path(__file__).resolve().parent / 'dist'
page = dist / 'index.html'
text = page.read_text(encoding='utf-8')
allowed = []
def sign(m):
    path = m.group(2)
    digest = base64.b64encode(hashlib.sha384((dist / path).read_bytes()).digest()).decode('ascii')
    sri = 'sha384-' + digest
    if path.endswith('.js'):
        allowed.append("'" + sri + "'")
    return m.group(1) + ' integrity="' + sri + '"'
text = re.sub(r'(<(?:script defer src|link rel="stylesheet" href)="([a-zA-Z0-9.-]+)")' + r'(?: integrity="[^"]*")?', sign, text)
assert len(allowed) == len(re.findall('<script',text)) > 0
# Keep same-origin loading compatible with browsers without external CSP hashes.
# Every script and stylesheet above is pinned separately using SRI.
policy = ("default-src 'none'; script-src 'self'"
          + "; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'none';"
          + " object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none';"
          + " script-src-attr 'none'; style-src-attr 'none'; worker-src 'none'")
text = re.sub('(<meta http-equiv="Content-Security-Policy" content=")[^"]*',lambda m:m.group(1)+policy,text)
assert policy in text
page.write_bytes(text.encode('utf-8'))
# Optional extra response headers for hosts that read _headers files.
Path(__file__).with_name('_headers').write_bytes(("/*\n"
    "  Content-Security-Policy: " + policy + "; frame-ancestors 'none'\n"
    "  X-Content-Type-Options: nosniff\n"
    "  X-Frame-Options: DENY\n"
    "  Referrer-Policy: no-referrer\n"
    "  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()\n"
).encode('utf-8'))


# Copy host-compatible headers into the publish directory.
(dist / '_headers').write_bytes(Path(__file__).with_name('_headers').read_bytes())
