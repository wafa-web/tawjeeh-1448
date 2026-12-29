"use strict";

const PREFIX = "tawjeeh-1448-" + self.registration.scope + "-";
const CACHE = PREFIX + "v26";
const FILES = [
    "./", "./index.html", "./style.css", "./app.js", "./board.js", "./legacy.js", "./sync.js", "./manifest.json",
    "./forms.html", "./forms.css", "./forms.js", "./programs.json", "./reports.js", "./review.html", "./review.css", "./review.js",
    "./sw.js", "./icon-192.png", "./icon-512.png",
];
// ملفات اختيارية: تُخزَّن إن وُجدت ولا يفشل تثبيت التحديث إن غابت (done-log.json يُنشر من pages.yml).
const OPTIONAL = ["./done-log.json"];
const ASSETS = new Set(FILES.concat(OPTIONAL).map(file => new URL(file, self.registration.scope).href));
// Cloudflare يختصر عنوان الصفحة (forms.html ← forms)، فالعنوان المختصر يُعامل كالصفحة نفسها.
const SHORT = ["./forms", "./review"].map(page => new URL(page, self.registration.scope).href);
// المتصفح يرفض عرض صفحة محفوظة وصلت بعد تحويل، فتُحفظ نسخة نظيفة من محتواها.
const clean = async res => res.redirected ? new Response(await res.blob(), { status: res.status, headers: { "Content-Type": res.headers.get("Content-Type") || "" } }) : res;
async function store(cache, file) {
    const url = new URL(file, self.registration.scope).href;
    const res = await fetch(url, { cache: "reload" });
    if (!res.ok) throw new Error(url + " " + res.status);
    await cache.put(url, await clean(res));
}

self.addEventListener("install", event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE);
        await Promise.all(FILES.map(file => store(cache, file)));
        await Promise.all(OPTIONAL.map(file => store(cache, file).catch(() => {})));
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
    url.search = ""; url.hash = "";
    const key = SHORT.includes(url.href) ? url.href + ".html" : url.href;
    if (!ASSETS.has(key)) return;
    event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        try {
            const fresh = await fetch(request, { cache: "no-cache" });
            if (fresh && fresh.ok) event.waitUntil(clean(fresh.clone()).then(copy => cache.put(key, copy)).catch(() => {}));
            return fresh;
        } catch (e) {
            return (await cache.match(key)) || Response.error();
        }
    })());
});
