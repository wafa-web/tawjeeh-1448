"use strict";

const PREFIX = "tawjeeh-1448-" + self.registration.scope + "-";
const CACHE = PREFIX + "v17";
const FILES = [
    "./", "./index.html", "./style.css", "./app.js", "./board.js", "./legacy.js", "./sync.js", "./manifest.json",
    "./forms.html", "./forms.css", "./forms.js", "./programs.json",
    "./sw.js", "./icon-192.png", "./icon-512.png",
];
// ملفات اختيارية: تُخزَّن إن وُجدت ولا يفشل تثبيت التحديث إن غابت (done-log.json يُنشر من pages.yml).
const OPTIONAL = ["./done-log.json"];
const ASSETS = new Set(FILES.concat(OPTIONAL).map(file => new URL(file, self.registration.scope).href));

self.addEventListener("install", event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE);
        await cache.addAll(FILES.map(file => new Request(new URL(file, self.registration.scope), { cache: "reload" })));
        await Promise.all(OPTIONAL.map(file => cache.add(new Request(new URL(file, self.registration.scope), { cache: "reload" })).catch(() => {})));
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
