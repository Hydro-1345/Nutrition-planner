const CACHE_NAME = 'nutriplan-v1.0.0'
const urlsToCache = [
  '/',
  '/manifest.json',
  '/offline.html'
]

// Install event - cache resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache')
        return cache.addAll(urlsToCache)
      })
      .catch((error) => {
        console.error('Cache installation failed:', error)
      })
  )
})

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName)
            return caches.delete(cacheName)
          }
        })
      )
    })
  )
})

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') {
    return
  }

  // Skip API requests
  if (event.request.url.includes('/api/')) {
    return
  }

  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Cache hit - return response
        if (response) {
          return response
        }

        // No cache hit - fetch from network
        return fetch(event.request).then(
          (response) => {
            // Check if we received a valid response
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response
            }

            // Clone the response
            const responseToCache = response.clone()

            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache)
              })

            return response
          }
        ).catch(() => {
          // If both cache and network fail, show offline page
          if (event.request.destination === 'document') {
            return caches.match('/offline.html')
          }
        })
      })
  )
})

// Background sync for offline data
self.addEventListener('sync', (event) => {
  if (event.tag === 'background-sync-meals') {
    event.waitUntil(syncMealData())
  }
})

// Push notification event
self.addEventListener('push', (event) => {
  const options = {
    body: event.data ? event.data.text() : 'You have a new notification from NutriPlan',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'View App',
        icon: '/icons/checkmark.png'
      },
      {
        action: 'close',
        title: 'Close',
        icon: '/icons/xmark.png'
      }
    ]
  }

  event.waitUntil(
    self.registration.showNotification('NutriPlan', options)
  )
})

// Notification click event
self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/')
    )
  }
})

// Helper function to sync meal data
async function syncMealData() {
  try {
    // Get offline data from IndexedDB
    const offlineData = await getOfflineData()
    
    if (offlineData && offlineData.length > 0) {
      // Sync with server
      const response = await fetch('/api/mealplans/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await getStoredToken()}`
        },
        body: JSON.stringify(offlineData)
      })

      if (response.ok) {
        // Clear offline data after successful sync
        await clearOfflineData()
        console.log('Offline data synced successfully')
      }
    }
  } catch (error) {
    console.error('Background sync failed:', error)
  }
}

// Helper function to get stored token
async function getStoredToken() {
  return new Promise((resolve) => {
    // This would typically get the token from IndexedDB
    // For now, return null
    resolve(null)
  })
}

// Helper function to get offline data
async function getOfflineData() {
  return new Promise((resolve) => {
    // This would typically get data from IndexedDB
    // For now, return empty array
    resolve([])
  })
}

// Helper function to clear offline data
async function clearOfflineData() {
  return new Promise((resolve) => {
    // This would typically clear data from IndexedDB
    resolve()
  })
}
