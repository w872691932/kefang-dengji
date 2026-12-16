const C = 'hotel-v9';
const OCR = 'hotel-ocr-1';  /* 识别程序和字库单独存放，app 更新时不删，不用重新下载 */
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './ocr/tesseract.min.js'];
const OCR_FILES = ['./ocr/worker.min.js', './ocr/core/tesseract-core-simd-lstm.wasm.js', './ocr/lang/chi_sim.traineddata.gz', './ocr/lang/eng.traineddata.gz'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== OCR).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const isPage = e.request.mode === 'navigate';
  e.respondWith(isPage
    ? fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put('./index.html', cp)); return r; }).catch(() => caches.match('./index.html'))
    : caches.match(e.request).then(r => r || fetch(e.request).then(res => {
        /* 识别文件下载成功就顺手存起来 */
        if (res.ok && OCR_FILES.some(f => e.request.url.endsWith(f.slice(1)))) { const cp = res.clone(); caches.open(OCR).then(c => c.put(e.request.url, cp)); }
        return res;
      })));
});
