"""Offline portfolio checks. Run from any directory with Python 3."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import hashlib, base64, re

root = Path(__file__).resolve().parent / 'dist'
html = (root / 'index.html').read_text(encoding='utf-8')
ids, refs, projects, signed, destinations = set(), set(), set(), [], set()

def local(path):
    target = root / path
    assert not Path(path).is_absolute() and '..' not in Path(path).parts
    assert target.is_file(), path
    return target

class Inspect(HTMLParser):
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        assert not any(k.startswith('on') or k == 'style' for k in a), tag
        assert tag not in ('iframe', 'object', 'embed', 'form', 'style', 'base'), tag
        if 'id' in a:
            assert a['id'] not in ids, a['id']
            ids.add(a['id'])
        if 'data-id' in a:
            projects.add(a['data-id'])
        for k in ('src','href'):
            if k not in a:
                continue
            url = a[k]
            if url.startswith('#'):
                refs.add(url[1:])
            elif url.startswith('https://'):
                assert tag == 'a' and a.get('target') == '_blank'
                destinations.add(urlsplit(url).hostname)
            elif url.startswith('mailto:'):
                assert tag == 'a'
            else:
                local(url)
        for key in ('aria-controls','aria-labelledby','aria-describedby'):
            refs.update(a.get(key,'').split())
        if a.get('target') == '_blank':
            assert {'noopener','noreferrer'} <= set(a.get('rel','').split())
        if tag=='script' or a.get('rel')=='stylesheet':
            path = a.get('src',a.get('href'))
            checksum = base64.b64encode(hashlib.sha384(local(path).read_bytes()).digest()).decode('ascii')
            assert a['integrity'] == 'sha384-'+checksum, 'Refresh integrity values for '+path
            signed.append(path)

Inspect().feed(html)
assert not (refs-ids), refs-ids
assert len(projects)==8
assert destinations <= {'www.linkedin.com','x.com','luma.com','github.com','linktr.ee'}, destinations
for name in ('default-src','frame-src','base-uri','form-action','object-src'):
    assert name + " 'none'" in html
assert 'connect-src https://*.clarity.ms https://c.bing.com' in html
assert 'unsafe-inline' not in html and 'unsafe-eval' not in html
assert 'name="referrer" content="no-referrer"' in html
for path in root.glob('*.css'):
    css=path.read_text(encoding='utf-8')
    assert '@import' not in css
    for src in re.findall(r'url\(([^)]+)\)',css):
        local(src.strip("'"+chr(34)))
for path in root.glob('*.js'):
    js=path.read_text(encoding='utf-8')
    for term in ('eval(', 'new Function(', 'innerHTML','document.write(', 'fetch(', 'XMLHttpRequest', 'sendBeacon(', 'new WebSocket(', 'localStorage', 'document.cookie'):
        assert term not in js, (path.name,term)
    for url in re.findall(r"https://[^'\s]+",js):
        assert urlsplit(url).hostname in {
            'fitgen-x-ai.vercel.app','sentinel-protocol-dashboard.vercel.app',
            'secure-wipe-omega.vercel.app','hospital-management-mayanksen09-r-mayank-sens-projects.vercel.app',
            'www.clarity.ms'
        }, url
assert set(signed)=={f.name for f in root.iterdir() if f.suffix in {'.js','.css'}}
print('Passed for',len(projects),'projects and',len(signed),'integrity-checked files. All local assets and fragment links resolve.')


# Every photograph belongs to a distinct source post. Keep the scan view
# inside the contact dialog, with no downloadable contact or QR link.
posts=re.findall(r'<a class="moment [^"]+" href="(https://x.com/(?:r_mayank_sen|99thFloorIN|Hello_HIGHONAI)/status/[0-9]+)"',html)
photos=re.findall(r'<img src="(assets/community/[^"]+)"',html)
assert len(set(posts)) == len(photos) == len(set(photos)) == 11
contact=html.split('<section class="contact"',1)[1].split('<dialog id="gallery"',1)[0]
assert ' download' not in contact and 'avatar.png' not in contact
assert '<div id="scan-view" class="code-block" hidden>' in contact
assert 'href="assets/Mayank-Sen-Contact-QR.png"' not in contact
for handle in ('x.com/r_mayank_sen', 'www.linkedin.com/in/r-mayank-sen/', 'mailto:mayanksen.cybsec@gmail.com'):
    assert handle in contact
print('Community photos, source links and contact panel passed.')

