// DPT offline cache. build.py fills in the version and file list.
// 'dpt-stickers' is filled by the page with the signed-in person's sticker images and kept across versions;
// 'dpt-it' holds every sticker image when DPT IT's More tab saves them for offline.
const VERSION = 'dpt-55c806412a';
const FILES = ["./", "img/addendum/image10.webp", "img/addendum/image11.webp", "img/addendum/image12.webp", "img/addendum/image13.webp", "img/addendum/image14.webp", "img/addendum/image15.webp", "img/addendum/image16.webp", "img/addendum/image17.webp", "img/addendum/image18.webp", "img/addendum/image19.webp", "img/addendum/image20.webp", "img/addendum/image21.webp", "img/addendum/image22.webp", "img/addendum/image23.webp", "img/addendum/image24.webp", "img/addendum/image25.webp", "img/addendum/image26.webp", "img/addendum/image27.webp", "img/addendum/image28.webp", "img/addendum/image29.webp", "img/addendum/image3.webp", "img/addendum/image30.webp", "img/addendum/image31.webp", "img/addendum/image32.webp", "img/addendum/image4.webp", "img/addendum/image5.webp", "img/addendum/image6.webp", "img/addendum/image7.webp", "img/addendum/image8.webp", "img/addendum/image9.webp", "img/icon-180.png", "img/icon-192.png", "img/icon-32.png", "img/icon-512.png", "img/lgo.webp", "img/logo-aip.webp", "img/logo-amazon-seattle-hq.webp", "img/logo-amgen.webp", "img/logo-blue-origin.webp", "img/logo-boeing.webp", "img/logo-caterpillar.webp", "img/logo-coherent.webp", "img/logo-current-tools.webp", "img/logo-ge-vernova.webp", "img/logo-nike.webp", "img/logo-nissan.webp", "img/logo-resmed-calabasas-ca.webp", "img/passport/badge-e1f3cfae.webp", "img/passport/cover-aaf03ebe.webp", "img/passport/cover-gold-f1ff751c.webp", "img/passport/name-serif-e0482f58.woff2", "img/passport/page-97d4cbb3.webp", "img/people/03e18a8ba321.bin", "img/people/0757d980c0de.bin", "img/people/083cb6352378.bin", "img/people/09f5db42ba53.bin", "img/people/0a86aca4cdd3.bin", "img/people/0cd7e132e988.bin", "img/people/10c806c495e4.bin", "img/people/12cfe883aa58.bin", "img/people/14757f819646.bin", "img/people/1738ffbf7230.bin", "img/people/1cc03ce4dce0.bin", "img/people/1e0c814eb4f4.bin", "img/people/1f38db0248c0.bin", "img/people/275609825f22.bin", "img/people/28bdb2d5b68b.bin", "img/people/3600c1e374f1.bin", "img/people/360228eeaaf2.bin", "img/people/3d1b55cd5fd3.bin", "img/people/48ca59001167.bin", "img/people/4f35a6a93b96.bin", "img/people/5691fd1263a5.bin", "img/people/5b0d1b5a7e49.bin", "img/people/61ff44b7ca38.bin", "img/people/6a051702f7f0.bin", "img/people/6c5d13838d52.bin", "img/people/7a909f97b208.bin", "img/people/7d42a9f0413b.bin", "img/people/8400297d170c.bin", "img/people/86994098fcc6.bin", "img/people/882ed2fa2f85.bin", "img/people/8f8359cb0d75.bin", "img/people/919c6cc698b3.bin", "img/people/9a4c4880b16f.bin", "img/people/a116c61945e3.bin", "img/people/a3aed3f26604.bin", "img/people/a6c14ebe1fbe.bin", "img/people/aea9fe3e2538.bin", "img/people/b81d2b950c85.bin", "img/people/bfd3cb3ed5bd.bin", "img/people/c6f301bd37ba.bin", "img/people/ca518c87738c.bin", "img/people/d5b2fa591c8a.bin", "img/people/d664328bc7e4.bin", "img/people/d842d504545d.bin", "img/people/d9b279b455e9.bin", "img/people/e126430ea283.bin", "img/people/e2911e98f27f.bin", "img/people/eb988f28ea99.bin", "img/postcard.webp", "manifest.webmanifest"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== 'dpt-stickers' && k !== 'dpt-it').map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// The page: network first (so a new handbook shows up when online), cache when offline.
// Everything else: cache first.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Each page is kept under its own address (the app './', DPT IT 'it/', its preview 'it/app/'), without its ?query.
  if (req.mode === 'navigate') {
    const page = new URL(req.url); page.search = ''; page.hash = '';
    const it = page.pathname.includes('/it/');
    // ask the server every time (no-cache): GitHub Pages lets phones keep a page 10 minutes, which hid new builds
    e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(it ? page.href : './', copy)); }
      return res;
    }).catch(() => caches.match(it ? page.href : './')));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req)));
});
