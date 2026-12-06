import re, sys, os, json, shutil
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out + "/icons", exist_ok=True)
html = open(src, encoding="utf-8").read()
# CSP: allow manifest, own service worker, and a single trusted-types policy for SW registration
def fix_csp(m):
    c = m.group(1)
    c = c.replace("trusted-types 'none'", "trusted-types nisabi-sw")
    c = c.replace("img-src data:", "img-src data: 'self'"); c += "; manifest-src 'self'; worker-src 'self'"
    return 'content="' + c + '"'
html = re.sub(r'(?<=Content-Security-Policy" )content="([^"]*)"', fix_csp, html, count=1)
assert "manifest-src" in html
head_add = ('<link rel="manifest" href="manifest.webmanifest">\n'
            '<meta name="theme-color" content="#1f4fd8">\n'
            '<meta name="description" content="Nisabi : calculez votre zakat simplement. نصابي : احسب زكاتك بسهولة. Nisabi: calculate your zakat easily.">\n'
            '<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">\n'
            '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n'
            '<meta name="apple-mobile-web-app-capable" content="yes">\n'
            '<meta name="apple-mobile-web-app-title" content="Nisabi">\n')
html = html.replace("</head>", head_add + "</head>", 1)
html = html.replace("</body>", '<script src="sw-register.js" defer></script>\n</body>', 1)
open(out + "/index.html", "w", encoding="utf-8").write(html)

open(out + "/sw-register.js", "w").write("""if ('serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', function () {
    try {
      var p = window.trustedTypes ? trustedTypes.createPolicy('nisabi-sw', { createScriptURL: function (u) { if (u === 'sw.js') return u; throw new Error('bad url'); } }) : null;
      navigator.serviceWorker.register(p ? p.createScriptURL('sw.js') : 'sw.js');
    } catch (e) {}
  });
}
""")
open(out + "/sw.js", "w").write("""const CACHE = 'nisabi-v3';
const FILES = ['./', './index.html', './manifest.webmanifest', './sw-register.js', './confidentialite.html',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // network first so updates arrive, cache as fallback for offline use
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
""")
json.dump({
  "name": "Nisabi – Calcul de la zakat", "short_name": "Nisabi",
  "description": "Calculez votre zakat simplement, en français, arabe ou anglais. Tout reste sur votre appareil.",
  "lang": "fr", "dir": "auto", "start_url": "./", "scope": "./", "display": "standalone",
  "background_color": "#f4f7fd", "theme_color": "#1f4fd8", "categories": ["finance", "utilities"],
  "icons": [
    {"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png"},
    {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png"},
    {"src": "icons/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]
}, open(out + "/manifest.webmanifest", "w", encoding="utf-8"), ensure_ascii=False, indent=2)

shutil.copy(os.path.dirname(os.path.abspath(__file__)) + "/confidentialite.html", out + "/confidentialite.html")
open(out + "/.nojekyll", "w").close()
print("ok")
