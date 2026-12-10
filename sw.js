const CACHE_NAME = "uovt-gpa-v11-icon";
const ASSETS_TO_CACHE = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./junior.js",
    "./legacy-categories.js",
    "./academic.js",
    "./manifest.json",
    "./icon-192-v241.png",
    "./icon-512-v241.png",
    "./icon-192.png",
    "./icon-512.png"
];

// Install Service Worker
self.addEventListener("install", (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
});

// Remove outdated app caches once the new worker activates.
self.addEventListener("activate", (e) => {
    e.waitUntil(caches.keys().then(keys => Promise.all(
        keys.filter(key => key.startsWith("uovt-gpa-") && key !== CACHE_NAME)
            .map(key => caches.delete(key))
    )));
});

// Fetch Request (Offline Capability)
self.addEventListener("fetch", (e) => {
    e.respondWith(
        caches.open(CACHE_NAME).then(cache => cache.match(e.request)).then((response) => {
            return response || fetch(e.request);
        })
    );
});