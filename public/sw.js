const CACHE = "wonderquest-v3"

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(["/icons/icon-192.png", "/icons/icon-512.png"])),
  )
  self.skipWaiting()
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener("message", (event) => {
  if (event.data?.type === "cache-pack-page" && typeof event.data.url === "string") {
    event.waitUntil(caches.open(CACHE).then((cache) => cache.add(event.data.url)))
  }
  if (event.data?.type === "skip-waiting") {
    self.skipWaiting()
  }
})

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url)
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return
  if (url.pathname.includes("hmr") || url.pathname.includes("hot-update")) return
  const packRelated =
    url.pathname.startsWith("/saved") ||
    url.pathname.startsWith("/icons") ||
    url.pathname.startsWith("/_next/static")
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (packRelated && response.ok) {
          const copy = response.clone()
          caches.open(CACHE).then((cache) => cache.put(event.request, copy))
        }
        return response
      })
      .catch(async () => {
        const cached = await caches.match(event.request)
        if (cached) return cached
        return new Response(
          "You are offline. Open a saved pack from this device, or reconnect and try again.",
          { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } },
        )
      }),
  )
})
