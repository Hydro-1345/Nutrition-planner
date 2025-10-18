/**
 * Service Worker for NutriPlan
 * Provides offline functionality and caching
 */

const CACHE_NAME = 'nutriplan-v1.0.0';
const STATIC_CACHE = 'nutriplan-static-v1.0.0';
const DYNAMIC_CACHE = 'nutriplan-dynamic-v1.0.0';

// Files to cache for offline functionality
const STATIC_FILES = [
  '/',
  '/index.html',
  '/dashboard.html',
  '/meal-planner.html',
  '/ai-meal-generator.html',
  '/progress.html',
  '/meal-library.html',
  '/profile.html',
  '/css/styles.css',
  '/js/app.js',
  '/js/dashboard.js',
  '/js/meal-planner.js',
  '/js/ai-meal-generator.js',
  '/js/profile.js',
  '/js/progress.js',
  '/js/meal-library.js',
  '/manifest.json',
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap',
  'https://cdn.jsdelivr.net/npm/chart.js'
];

// API endpoints to cache
const API_CACHE_PATTERNS = [
  /\/api\/meals/,
  /\/api\/profile/,
  /\/api\/goals/
];

// Install event - cache static files
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        console.log('Service Worker: Caching static files');
        return cache.addAll(STATIC_FILES);
      })
      .then(() => {
        console.log('Service Worker: Static files cached successfully');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('Service Worker: Error caching static files', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
              console.log('Service Worker: Deleting old cache', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('Service Worker: Activated successfully');
        return self.clients.claim();
      })
  );
});

// Fetch event - serve from cache or network
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Skip chrome-extension and other non-http requests
  if (!url.protocol.startsWith('http')) {
    return;
  }

  event.respondWith(
    caches.match(request)
      .then((cachedResponse) => {
        // Return cached version if available
        if (cachedResponse) {
          console.log('Service Worker: Serving from cache', request.url);
          return cachedResponse;
        }

        // Otherwise fetch from network
        return fetch(request)
          .then((response) => {
            // Check if response is valid
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Clone the response
            const responseToCache = response.clone();

            // Determine cache strategy based on request type
            if (shouldCacheRequest(request)) {
              caches.open(DYNAMIC_CACHE)
                .then((cache) => {
                  console.log('Service Worker: Caching dynamic content', request.url);
                  cache.put(request, responseToCache);
                });
            }

            return response;
          })
          .catch((error) => {
            console.error('Service Worker: Fetch failed', request.url, error);
            
            // Return offline page for navigation requests
            if (request.destination === 'document') {
              return caches.match('/index.html');
            }
            
            // Return cached version if available for other requests
            return caches.match(request);
          });
      })
  );
});

// Background sync for offline data
self.addEventListener('sync', (event) => {
  console.log('Service Worker: Background sync triggered', event.tag);
  
  if (event.tag === 'background-sync-meals') {
    event.waitUntil(syncMealsData());
  } else if (event.tag === 'background-sync-profile') {
    event.waitUntil(syncProfileData());
  }
});

// Push notifications
self.addEventListener('push', (event) => {
  console.log('Service Worker: Push notification received');
  
  const options = {
    body: event.data ? event.data.text() : 'New notification from NutriPlan',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    vibrate: [200, 100, 200],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'View Dashboard',
        icon: '/icons/action-dashboard.png'
      },
      {
        action: 'close',
        title: 'Close',
        icon: '/icons/action-close.png'
      }
    ]
  };

  event.waitUntil(
    self.registration.showNotification('NutriPlan', options)
  );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  console.log('Service Worker: Notification clicked', event.action);
  
  event.notification.close();

  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/dashboard.html')
    );
  } else if (event.action === 'close') {
    // Just close the notification
    return;
  } else {
    // Default action - open the app
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

// Helper function to determine if request should be cached
function shouldCacheRequest(request) {
  const url = new URL(request.url);
  
  // Cache API requests
  if (API_CACHE_PATTERNS.some(pattern => pattern.test(url.pathname))) {
    return true;
  }
  
  // Cache static assets
  if (url.pathname.match(/\.(css|js|png|jpg|jpeg|gif|svg|woff|woff2|ttf|eot)$/)) {
    return true;
  }
  
  // Cache HTML pages
  if (url.pathname.match(/\.html$/) || url.pathname === '/') {
    return true;
  }
  
  return false;
}

// Sync meals data when back online
async function syncMealsData() {
  try {
    console.log('Service Worker: Syncing meals data...');
    
    // Get offline meals from IndexedDB or localStorage
    const offlineMeals = await getOfflineMeals();
    
    if (offlineMeals && offlineMeals.length > 0) {
      // In a real app, you would sync with server here
      console.log('Service Worker: Synced', offlineMeals.length, 'meals');
      
      // Clear offline data after successful sync
      await clearOfflineMeals();
    }
  } catch (error) {
    console.error('Service Worker: Error syncing meals data', error);
  }
}

// Sync profile data when back online
async function syncProfileData() {
  try {
    console.log('Service Worker: Syncing profile data...');
    
    // Get offline profile data
    const offlineProfile = await getOfflineProfile();
    
    if (offlineProfile) {
      // In a real app, you would sync with server here
      console.log('Service Worker: Synced profile data');
      
      // Clear offline data after successful sync
      await clearOfflineProfile();
    }
  } catch (error) {
    console.error('Service Worker: Error syncing profile data', error);
  }
}

// Helper functions for offline data management
async function getOfflineMeals() {
  // In a real implementation, you would use IndexedDB
  // For now, we'll use a simple approach with localStorage
  try {
    const offlineMeals = localStorage.getItem('nutriplan_offline_meals');
    return offlineMeals ? JSON.parse(offlineMeals) : [];
  } catch (error) {
    console.error('Error getting offline meals:', error);
    return [];
  }
}

async function clearOfflineMeals() {
  try {
    localStorage.removeItem('nutriplan_offline_meals');
  } catch (error) {
    console.error('Error clearing offline meals:', error);
  }
}

async function getOfflineProfile() {
  try {
    const offlineProfile = localStorage.getItem('nutriplan_offline_profile');
    return offlineProfile ? JSON.parse(offlineProfile) : null;
  } catch (error) {
    console.error('Error getting offline profile:', error);
    return null;
  }
}

async function clearOfflineProfile() {
  try {
    localStorage.removeItem('nutriplan_offline_profile');
  } catch (error) {
    console.error('Error clearing offline profile:', error);
  }
}

// Message handler for communication with main thread
self.addEventListener('message', (event) => {
  console.log('Service Worker: Message received', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data && event.data.type === 'CACHE_URLS') {
    const urlsToCache = event.data.urls;
    event.waitUntil(
      caches.open(DYNAMIC_CACHE)
        .then((cache) => {
          return cache.addAll(urlsToCache);
        })
    );
  }
});

// Error handling
self.addEventListener('error', (event) => {
  console.error('Service Worker: Error occurred', event.error);
});

self.addEventListener('unhandledrejection', (event) => {
  console.error('Service Worker: Unhandled promise rejection', event.reason);
});

console.log('Service Worker: Script loaded successfully');
