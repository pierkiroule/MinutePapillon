import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
function walk(dir, base = dir) {
    return readdirSync(dir).flatMap((entry) => {
        const full = join(dir, entry);
        if (statSync(full).isDirectory())
            return walk(full, base);
        return [relative(base, full).split(sep).join('/')];
    });
}
/**
 * Generates a self-contained service worker after the build: every emitted asset is
 * precached under a content-derived version, so a new build always replaces the old
 * cache instead of being served from a stale one.
 */
export function buildServiceWorker(base = '/MinutePapillon/') {
    return {
        name: 'minute-papillon-sw',
        apply: 'build',
        closeBundle() {
            const dist = 'dist';
            const files = walk(dist).filter((f) => f !== 'sw.js' && !f.endsWith('.map'));
            const hash = createHash('sha256');
            for (const f of files.sort()) {
                hash.update(f);
                hash.update(readFileSync(join(dist, f)));
            }
            const version = hash.digest('hex').slice(0, 12);
            const precache = files.map((f) => base + f).concat([base, base + 'index.html']);
            const sw = `const VERSION = '${version}';
const PRECACHE = ${JSON.stringify(Array.from(new Set(precache)), null, 0)};
const CACHE = 'minute-papillon-' + VERSION;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const MATCH = { ignoreVary: true, ignoreSearch: true };

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
          return response;
        })
        .catch(() =>
          caches
            .match(request, MATCH)
            .then((hit) => hit || caches.match('${base}index.html', MATCH))
            .then((hit) => hit || caches.match('${base}', MATCH))
            .then((hit) => hit || new Response('Hors connexion', { status: 503 }))
        )
    );
    return;
  }

  event.respondWith(
    caches.match(request, MATCH).then((hit) => {
      if (hit) return hit;
      return fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => new Response('', { status: 504, statusText: 'Hors connexion' }));
    })
  );
});
`;
            writeFileSync(join(dist, 'sw.js'), sw, 'utf8');
            // eslint-disable-next-line no-console
            console.log(`\n  service worker written (version ${version}, ${precache.length} files)`);
        },
    };
}
