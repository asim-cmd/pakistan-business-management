const CACHE_NAME = 'pbms-cache-v1';
const urlsToCache = [
  '/',
  '/dashboard',
  '/login',
  '/register',
  '/products',
  '/services',
  '/sales',
  '/appointments',
  '/analytics',
  '/reports',
  '/settings'
];

// Install service worker
self.addEventListener('install', (event) => {
  console.log('PWA installed:', event);
});

// Activate service worker
self.addEventListener('activate', (event) => {
  console.log('PWA activated:', event);
  event.waitUntil(clients.claimAll());
});

// Cache strategies
self.addEventListener('fetch', (event) => {
  event.respondWith((response) => {
    const request = event.request;
    const url = new URL(request.url);

    // Only cache GET requests to our own domain
    if (request.method === 'GET' && urlsToCache.some(cacheUrl => url.pathname === cacheUrl)) {
      event.respondWith(
        caches.open(CACHE_NAME).then((cache) => {
          return cache.match(request).then((cachedResponse) => {
            if (cachedResponse) {
              return cachedResponse;
            }
            
            // If not cached, fetch and cache
            return fetch(request).then((fetchResponse) => {
              const responseClone = fetchResponse.clone();
              cache.put(request, responseClone);
              return responseClone;
            });
          });
        })
      );
    } else {
      // For other requests, fetch normally
      return fetch(request);
    }
  });
});

// Clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('Old caches cleaned');
    })
  );
});
