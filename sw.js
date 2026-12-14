"use strict";

const PREFIX = "tawjeeh-1448-" + self.registration.scope + "-";
const CACHE = PREFIX + "v10";
const FILES = [
    "./", "./index.html", "./style.css", "./app.js", "./board.js", "./manifest.json",
    "./forms.html", "./forms.css", "./forms.js", "./programs.json",
    "./sw.js", "./icon-192.png", "./icon-512.png",
];
const ASSETS = new Set(FILES.map(file => new URL(file, self.registration.scope).href));

self.addEventListener("install", event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE);
        await cache.addAll(FILES.map(file => new Request(new URL(file, self.registration.scope), { cache: "reload" })));
        await self.skipWaiting();
    })());
});

self.addEventListener("activate", event => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)));
        await self.clients.claim();
    })());
});

self.addEventListener("fetch", event => {
    const { request } = event;
    const url = new URL(request.url);
    if (request.method !== "GET") return;
    url.search = "";
    if (!ASSETS.has(url.href)) return;
    event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        try {
            const fresh = await fetch(request, { cache: "no-cache" });
            if (fresh && fresh.ok) cache.put(url.href, fresh.clone());
            return fresh;
        } catch (e) {
            return (await cache.match(url.href)) || Response.error();
        }
    })());
});
