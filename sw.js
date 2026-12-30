const SHELL_CACHE = 'hp-reader-shell-v21-ch10-audio-aligned';
const AUDIO_CACHE = 'hp-reader-audio-v1';
const RUNTIME_CACHE = 'hp-reader-runtime-v1';
const ACTIVE_CACHES = new Set([SHELL_CACHE, AUDIO_CACHE, RUNTIME_CACHE]);

const SHELL_ASSETS = [
  './',
  './index.html',
  './reader.css?v=12',
  './chapter.js?v=6',
  './chapter2.js?v=3',
  './chapter3.js?v=3',
  './chapter4.js?v=3',
  './sentence-parts.js?v=8',
  './sentence-parts2.js?v=2',
  './sentence-parts3.js?v=2',
  './sentence-parts4.js?v=1',
  './chapter5.js?v=2',
  './sentence-parts5.js?v=1',
  './chapter6.js?v=2',
  './sentence-parts6.js?v=2',
  './chapter7.js?v=1',
  './sentence-parts7.js?v=1',
  './chapter8.js?v=1',
  './sentence-parts8.js?v=1',
  './chapter9.js?v=1',
  './sentence-parts9.js?v=1',
  './chapter10.js?v=1',
  './sentence-parts10.js?v=1',
  './reader.js?v=19',
  './notes_speech.js?v=12',
  './config.js',
  './config.js?v=2026-11-02c',
  './speech_recorder.js?v=2026-11-02c',
  './speech_adaptive_app.js?v=2026-12-19a',
  './speech_adaptive_worker.js?v=14',
  './speech_adaptive_worker.js?v=14&local=1',
  './speech_word_core.js?v=1',
  './speech_long_passage.js?v=1',
  './speech_adaptive_assets.js?v=6',
  './speech_adaptive_core.js?v=1',
  './speech_adaptive_phonetic.js?v=1',
  './speech_target.js?v=2026-10-28b',
  './speech_adaptive_evidence.js?v=2',
  './phonics_speech_evidence.js?v=3',
  './phonics_speech_segments.js?v=1',
  './speech_option1/zipa_core.js?v=1',
  './lib/transformers.min.js?v=4',
  './lib/wasm/ort-wasm-simd-threaded.jsep.mjs',
  './pwa-install.js?v=2',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/apple-touch-icon.png',
];

// Version repaired clips individually so other downloaded audio remains available.
const REVISED_AUDIO = new Set([
  'audio/dale-ch2/0008.mp3',
  'audio/dale-ch2/0066.mp3',
  'audio/dale-ch2/0089.mp3',
  'audio/dale-ch2/0091.mp3',
  'audio/dale-ch2/0124.mp3',
  'audio/dale-ch2/0125.mp3',
  'audio/dale-ch2/0126.mp3',
  'audio/dale-ch2/0168.mp3',
  'audio/dale-ch3/0007.mp3',
  'audio/dale-ch3/0059.mp3',
  'audio/dale-ch3/0097.mp3',
  'audio/dale-ch3/0119.mp3',
  'audio/dale-ch3/0161.mp3',
  'audio/dale/0065.mp3',
  'audio/dale/0066.mp3',
  'audio/dale/0073.mp3',
  'audio/dale/0093.mp3',
  'audio/dale/0104.mp3',
  'audio/dale/0176.mp3',
  'audio/dale/0257.mp3',
  'audio/dale/0297.mp3',
  'audio/dale/0306.mp3',
  'audio/parts-ch2/0046-1.mp3',
  'audio/parts-ch2/0046-2.mp3',
  'audio/parts-ch2/0081-1.mp3',
  'audio/parts-ch2/0081-2.mp3',
  'audio/parts-ch2/0081-3.mp3',
  'audio/parts-ch2/0089-3.mp3',
  'audio/parts-ch2/0117-1.mp3',
  'audio/parts-ch2/0117-2.mp3',
  'audio/parts-ch2/0117-3.mp3',
  'audio/parts-ch2/0124-3.mp3',
  'audio/parts-ch2/0125-1.mp3',
  'audio/parts-ch2/0125-2.mp3',
  'audio/parts-ch2/0126-1.mp3',
  'audio/parts-ch2/0126-2.mp3',
  'audio/parts-ch2/0126-3.mp3',
  'audio/parts-ch2/0147-1.mp3',
  'audio/parts-ch2/0147-2.mp3',
  'audio/parts-ch2/0147-3.mp3',
  'audio/parts-ch2/0201-1.mp3',
  'audio/parts-ch2/0201-2.mp3',
  'audio/parts-ch2/0201-3.mp3',
  'audio/parts-ch3/0007-1.mp3',
  'audio/parts-ch3/0007-2.mp3',
  'audio/parts-ch3/0015-1.mp3',
  'audio/parts-ch3/0015-2.mp3',
  'audio/parts-ch3/0044-1.mp3',
  'audio/parts-ch3/0044-2.mp3',
  'audio/parts-ch3/0044-3.mp3',
  'audio/parts-ch3/0059-2.mp3',
  'audio/parts-ch3/0072-1.mp3',
  'audio/parts-ch3/0072-2.mp3',
  'audio/parts-ch3/0072-3.mp3',
  'audio/parts-ch3/0093-1.mp3',
  'audio/parts-ch3/0093-2.mp3',
  'audio/parts-ch3/0093-3.mp3',
  'audio/parts-ch3/0119-1.mp3',
  'audio/parts-ch3/0119-2.mp3',
  'audio/parts-ch3/0119-3.mp3',
  'audio/parts-ch3/0138-1.mp3',
  'audio/parts-ch3/0138-2.mp3',
  'audio/parts-ch3/0161-1.mp3',
  'audio/parts-ch3/0161-2.mp3',
  'audio/parts-ch3/0176-1.mp3',
  'audio/parts-ch3/0176-2.mp3',
  'audio/parts-ch3/0176-3.mp3',
  'audio/parts-ch3/0277-1.mp3',
  'audio/parts-ch3/0277-2.mp3',
  'audio/parts/0039-1.mp3',
  'audio/parts/0039-2.mp3',
  'audio/parts/0039-3.mp3',
  'audio/parts/0073-2.mp3',
  'audio/parts/0081-1.mp3',
  'audio/parts/0081-2.mp3',
  'audio/parts/0081-3.mp3',
  'audio/parts/0081-4.mp3',
  'audio/parts/0104-4.mp3',
  'audio/parts/0176-1.mp3',
  'audio/parts/0176-2.mp3',
  'audio/parts/0176-3.mp3',
  'audio/parts/0214-1.mp3',
  'audio/parts/0214-2.mp3',
  'audio/parts/0257-2.mp3',
  'audio/parts/0267-1.mp3',
  'audio/parts/0267-2.mp3',
  'audio/parts/0267-3.mp3',
  'audio/parts/0306-2.mp3',
]);
const AUDIO_REVISION = '2026-12-03';
const CH6_REVISED_AUDIO = new Set([
  'audio/dale-ch6/0138.mp3',
  'audio/dale-ch6/0264.mp3',
  'audio/dale-ch6/0442.mp3',
  'audio/dale-ch6/0550.mp3',
  'audio/parts-ch6/0550-1.mp3',
]);

const inFlightAudio = new Set();

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_ASSETS))
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith('hp-reader-') && !ACTIVE_CACHES.has(key))
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

function buildRangeResponse(cachedResponse, rangeHeader) {
  return cachedResponse.arrayBuffer().then((buffer) => {
    const total = buffer.byteLength;
    const match = /bytes=(\d*)-(\d*)/i.exec(rangeHeader || '');
    if (!match) {
      return new Response(buffer, {
        status: 200,
        headers: {
          'Content-Type': cachedResponse.headers.get('Content-Type') || 'audio/mpeg',
          'Content-Length': String(total),
          'Accept-Ranges': 'bytes',
        },
      });
    }

    let start = match[1] ? Number(match[1]) : 0;
    let end = match[2] ? Number(match[2]) : total - 1;

    if (!match[1] && match[2]) {
      const suffixLength = Number(match[2]);
      start = Math.max(0, total - suffixLength);
      end = total - 1;
    }

    if (Number.isNaN(start) || Number.isNaN(end) || start < 0 || start >= total || end < start) {
      return new Response(null, {
        status: 416,
        headers: { 'Content-Range': `bytes */${total}` },
      });
    }

    end = Math.min(end, total - 1);
    const sliced = buffer.slice(start, end + 1);
    return new Response(sliced, {
      status: 206,
      statusText: 'Partial Content',
      headers: {
        'Content-Type': cachedResponse.headers.get('Content-Type') || 'audio/mpeg',
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Content-Length': String(sliced.byteLength),
        'Accept-Ranges': 'bytes',
      },
    });
  });
}

function cacheAudioInBackground(cleanUrl) {
  if (inFlightAudio.has(cleanUrl)) return Promise.resolve();
  inFlightAudio.add(cleanUrl);
  return fetch(cleanUrl)
    .then((response) => {
      if (response.ok && response.status === 200) {
        return caches.open(AUDIO_CACHE).then((cache) => cache.put(cleanUrl, response));
      }
      return undefined;
    })
    .catch(() => undefined)
    .finally(() => {
      inFlightAudio.delete(cleanUrl);
    });
}

function handleAudioRequest(event, mediaUrl) {
  const rangeHeader = event.request.headers.get('range');
  return caches.open(AUDIO_CACHE).then((cache) =>
    cache.match(mediaUrl).then((cached) => {
      if (cached) {
        return rangeHeader ? buildRangeResponse(cached, rangeHeader) : cached;
      }
      event.waitUntil(cacheAudioInBackground(mediaUrl));
      return mediaUrl === event.request.url
        ? fetch(event.request)
        : fetch(mediaUrl, { headers: event.request.headers });
    })
  );
}

function handleNavigate(request) {
  return caches.open(SHELL_CACHE).then((cache) =>
    cache.match('./index.html').then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response.ok && response.status === 200) {
            cache.put('./index.html', response.clone());
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
}

function handleStaticAsset(request) {
  return caches.match(request).then((cached) => {
    const networkFetch = fetch(request)
      .then((response) => {
        if (response.ok && response.status === 200) {
          const targetCache = SHELL_CACHE;
          caches.open(targetCache).then((shell) =>
            shell.match(request).then((inShell) => {
              if (inShell) {
                shell.put(request, response.clone());
              } else {
                caches.open(RUNTIME_CACHE).then((runtime) => runtime.put(request, response.clone()));
              }
            })
          );
        }
        return response;
      })
      .catch(() => cached);
    return cached || networkFetch;
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (
    url.pathname.includes('/speech_assets/') ||
    url.pathname.includes('/models/') ||
    url.pathname.includes('/speech_option1/zipa/')
  ) {
    return;
  }

  if (url.pathname.includes('/audio/')) {
    const mediaUrl = new URL(url.pathname, url.origin);
    const relativePath = mediaUrl.href.slice(self.registration.scope.length);
    if (REVISED_AUDIO.has(relativePath)) mediaUrl.searchParams.set('rev', AUDIO_REVISION);
    if (CH6_REVISED_AUDIO.has(relativePath)) mediaUrl.searchParams.set('rev', '2026-12-23');
    event.respondWith(handleAudioRequest(event, mediaUrl.href));
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigate(request));
    return;
  }

  if (request.headers.has('range')) return;

  event.respondWith(handleStaticAsset(request));
});
