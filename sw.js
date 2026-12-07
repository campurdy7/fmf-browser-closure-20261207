const CACHE_NAME = 'fmf-authored-closure-v1'
const DATA_URL = new URL('./measurements.json', self.registration.scope).href

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', event => {
  if (new URL(event.request.url).pathname !== new URL('./guide', self.registration.scope).pathname || event.request.method !== 'GET') return
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME)
    let data = await cache.match(DATA_URL)
    if (!data) {
      const fetched = await fetch(DATA_URL, {cache: 'no-store'})
      if (!fetched.ok) return new Response('', {status: 503})
      await cache.put(DATA_URL, fetched.clone())
      data = fetched
    }
    const values = await data.json()
    const cells = values.rows.map(row => `<tr><th scope="row">${row.size}</th><td>${row.chest}</td><td>${row.length}</td></tr>`).join('')
    const html = `<section role="dialog" aria-label="Size Guide"><h2>Garment measurements</h2><p>Measurements reflect garment dimensions.</p><table><caption>Measurements in cm</caption><thead><tr><th scope="col">Size</th><th scope="col">Chest</th><th scope="col">Front length</th></tr></thead><tbody>${cells}</tbody></table><dl><dt>Chest</dt><dd>With the garment flat, measure from one side to the other at armhole height.</dd><dt>Front length</dt><dd>Measure from the shoulder seam to the front hem.</dd></dl></section>`
    return new Response(html, {headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'}})
  })())
})
