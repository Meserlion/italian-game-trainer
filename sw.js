// Offline support. Pages are fetched from the network first so new versions arrive
// straight away; everything else (hashed JS/CSS, board sprites, icons) is served
// from the cache and refreshed in the background.
const CACHE = 'italian-trainer-v1'
const CORE = ['./', './index.html', './manifest.webmanifest', './cm-assets/pieces/standard.svg', './cm-assets/chessboard.css',
  './cm-assets/extensions/markers/markers.css', './cm-assets/extensions/markers/markers.svg',
  './cm-assets/extensions/arrows/arrows.css', './cm-assets/extensions/arrows/arrows.svg', './icons/icon-192.png']

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return
  const put = (res) => {
    if (res.ok) {
      const copy = res.clone()
      caches.open(CACHE).then((c) => c.put(req, copy))
    }
    return res
  }
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(put).catch(() => caches.match(req).then((r) => r || caches.match('./index.html'))))
    return
  }
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req).then(put).catch(() => hit)
      return hit || net
    }),
  )
})
