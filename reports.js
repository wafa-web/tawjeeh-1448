"use strict";

// ===== أدوات التقرير المشتركة بين «نماذجي» وصفحة المديرة: لوحة التوقيع، وتقسيم الصفحات، وملف PDF =====
window.TawjeehPaper = (() => {
    const W = 794, H = 1123, TOP = 40, BOTTOM = 44;  // صفحة A4 بنقاط الشاشة
    const MARK = "%TWJ ";

    const toJpeg = canvas => new Promise((resolve, reject) => canvas.toBlob(async blob => {
        if (blob) resolve(new Uint8Array(await blob.arrayBuffer())); else reject(new Error("jpeg"));
    }, "image/jpeg", 0.9));

    // يقسم صورة التقرير إلى صفحات A4 دون أن يقطع صفًا أو صورة أو خانة توقيع، ويحوّل أماكن الخانات إلى صفحاتها.
    async function splitPages({ canvas, scale, height, units, boxes }) {
        const cuts = [0];
        for (let y = 0; ;) {
            const limit = y + H - BOTTOM - (y ? TOP : 0);
            if (height <= limit) break;
            const free = c => !units.some(u => u.top < c - 0.5 && u.bottom > c + 0.5);
            const options = units.flatMap(u => [u.top, u.bottom]).filter(c => c > y + 80 && c <= limit && free(c));
            y = options.length ? Math.max(...options) : limit;
            cuts.push(y);
        }
        cuts.push(height);
        const pages = [], placed = {};
        for (let i = 0; i < cuts.length - 1; i++) {
            const from = cuts[i], part = cuts[i + 1] - from, top = i ? TOP : 0;
            const page = document.createElement("canvas");
            page.width = Math.round(W * scale);
            page.height = Math.round(H * scale);
            const ctx = page.getContext("2d");
            ctx.fillStyle = "#fff";
            ctx.fillRect(0, 0, page.width, page.height);
            const rows = Math.min(part * scale, canvas.height - from * scale);
            ctx.drawImage(canvas, 0, from * scale, canvas.width, rows, 0, top * scale, page.width, rows);
            if (cuts.length > 2) {
                ctx.fillStyle = "#555";
                ctx.font = 13 * scale + "px Tahoma, Arial, sans-serif";
                ctx.textAlign = "center";
                ctx.direction = "rtl";
                ctx.fillText("صفحة " + (i + 1) + " من " + (cuts.length - 1), page.width / 2, (H - 16) * scale);
            }
            Object.entries(boxes).forEach(([name, b]) => {
                if (b.y >= from - 1 && b.y < cuts[i + 1] - 1) placed[name] = { page: i, x: b.x / W, y: (b.y - from + top) / H, w: b.w / W, h: b.h / H };
            });
            pages.push({ w: page.width, h: page.height, jpeg: await toJpeg(page) });
        }
        return { pages, boxes: placed };
    }

    // ملف PDF بسيط: كل صفحة صورة JPEG. وسطر تعليق في آخره يذكر مكان كل صورة، فتقرؤه صفحة المديرة دون مكتبات خارجية.
    function buildPdf(pages, boxes = {}) {
        const chunks = [], offsets = [], index = [];
        let size = 0;
        const latin = text => Uint8Array.from(text, c => c.charCodeAt(0) & 255);
        const add = data => { const bytes = typeof data === "string" ? latin(data) : data; chunks.push(bytes); size += bytes.length; };
        const obj = (n, body) => { offsets[n] = size; add(n + " 0 obj\n"); body(); add("\nendobj\n"); };
        const count = pages.length;
        add("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
        obj(1, () => add("<< /Type /Catalog /Pages 2 0 R /Lang (ar) >>"));
        obj(2, () => add("<< /Type /Pages /Count " + count + " /Kids [" + pages.map((_, i) => 3 + i * 3 + " 0 R").join(" ") + "] >>"));
        pages.forEach((p, i) => {
            const n = 3 + i * 3, draw = "q 595.28 0 0 841.89 0 0 cm /P Do Q";
            obj(n, () => add("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /P " + (n + 2) + " 0 R >> >> /Contents " + (n + 1) + " 0 R >>"));
            obj(n + 1, () => add("<< /Length " + draw.length + " >>\nstream\n" + draw + "\nendstream"));
            obj(n + 2, () => {
                add("<< /Type /XObject /Subtype /Image /Width " + p.w + " /Height " + p.h + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + p.jpeg.length + " >>\nstream\n");
                index.push({ w: p.w, h: p.h, at: size, len: p.jpeg.length });
                add(p.jpeg);
                add("\nendstream");
            });
        });
        const total = 3 + count * 3;
        add(MARK + JSON.stringify({ pages: index, boxes }) + "\n");
        const xref = size;
        add("xref\n0 " + total + "\n0000000000 65535 f \n");
        for (let n = 1; n < total; n++) add(String(offsets[n]).padStart(10, "0") + " 00000 n \n");
        add("trailer\n<< /Size " + total + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF\n");
        const out = new Uint8Array(size);
        let at = 0;
        chunks.forEach(c => { out.set(c, at); at += c.length; });
        return out;
    }
    // يعيد صفحات ملف أنشأته المنصة، أو null لملف PDF آخر (نسخة ورقية ممسوحة).
    function readPdf(bytes) {
        const start = Math.max(0, bytes.length - 20000);
        let tail = "";
        for (let i = start; i < bytes.length; i++) tail += String.fromCharCode(bytes[i]);
        const at = tail.lastIndexOf(MARK);
        if (at < 0) return null;
        try {
            const info = JSON.parse(tail.slice(at + MARK.length, tail.indexOf("\n", at)));
            return { boxes: info.boxes || {}, pages: info.pages.map(p => ({ w: p.w, h: p.h, jpeg: bytes.slice(p.at, p.at + p.len) })) };
        } catch { return null; }
    }
    function toBase64(bytes) {
        let text = "";
        for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
        return btoa(text);
    }
    const fromBase64 = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
    const loadImage = src => new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = () => reject(new Error("image")); img.src = src; });

    // لوحة رسم التوقيع باللمس أو الفأرة أو القلم.
    function signaturePad(canvas, onChange) {
        canvas.width = 900;
        canvas.height = 300;
        const ctx = canvas.getContext("2d");
        ctx.lineWidth = 6;
        ctx.lineCap = ctx.lineJoin = "round";
        ctx.strokeStyle = "#1d3f8f";
        let last = null, length = 0;
        const point = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * 900 / r.width, (e.clientY - r.top) * 300 / r.height]; };
        canvas.addEventListener("pointerdown", e => { e.preventDefault(); last = point(e); try { canvas.setPointerCapture(e.pointerId); } catch { /* */ } });
        canvas.addEventListener("pointermove", e => {
            if (!last) return;
            const p = point(e);
            ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke();
            length += Math.hypot(p[0] - last[0], p[1] - last[1]);
            last = p;
        });
        const end = () => { if (last) { last = null; onChange?.(); } };
        canvas.addEventListener("pointerup", end);
        canvas.addEventListener("pointercancel", end);
        return {
            clear() { ctx.clearRect(0, 0, 900, 300); length = 0; last = null; },
            isEmpty: () => length < 120,
            // التوقيع وحده بخلفية شفافة، مقصوصًا على حدوده.
            image() {
                const data = ctx.getImageData(0, 0, 900, 300).data;
                let x0 = 900, y0 = 300, x1 = 0, y1 = 0;
                for (let y = 0; y < 300; y++) for (let x = 0; x < 900; x++) if (data[(y * 900 + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
                if (x1 < x0) return "";
                const out = document.createElement("canvas");
                out.width = x1 - x0 + 9; out.height = y1 - y0 + 9;
                out.getContext("2d").drawImage(canvas, x0 - 4, y0 - 4, out.width, out.height, 0, 0, out.width, out.height);
                return out.toDataURL("image/png");
            },
            async load(src) { const img = await loadImage(src), k = Math.min(1, 860 / img.width, 280 / img.height); this.clear(); ctx.drawImage(img, (900 - img.width * k) / 2, (300 - img.height * k) / 2, img.width * k, img.height * k); length = 999; },
        };
    }

    // صور تقرير موقّع على الورق (تصوير الجوال) تتحول إلى صفحات PDF، وملف PDF يُرسل كما هو.
    async function filesToPdf(files) {
        if (files.length === 1 && (files[0].type === "application/pdf" || /\.pdf$/i.test(files[0].name))) return new Uint8Array(await files[0].arrayBuffer());
        const pages = [];
        for (const file of files) {
            if (!file.type.startsWith("image/")) throw new Error("اختاري ملف PDF واحدًا أو صورًا.");
            const url = URL.createObjectURL(file);
            try {
                const img = await loadImage(url), page = document.createElement("canvas");
                page.width = 1588; page.height = 2246;
                const ctx = page.getContext("2d"), k = Math.min(page.width / img.width, page.height / img.height);
                ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, page.width, page.height);
                ctx.drawImage(img, (page.width - img.width * k) / 2, (page.height - img.height * k) / 2, img.width * k, img.height * k);
                pages.push({ w: page.width, h: page.height, jpeg: await toJpeg(page) });
            } finally { URL.revokeObjectURL(url); }
        }
        return buildPdf(pages);
    }
    async function call(url, body) {
        let j;
        try {
            const res = await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) });
            j = await res.json();
        } catch { throw new Error("تعذّر الاتصال. تأكدي من الإنترنت ثم أعيدي المحاولة."); }
        if (j.r !== 1) { const e = new Error("خدمة التقارير لم تُركَّب بعد في حساب Google."); e.code = "old"; throw e; }
        if (!j.ok) { const e = new Error(j.message || "تعذّر تنفيذ الطلب."); e.code = j.error; throw e; }
        return j;
    }
    const day = ms => ms ? new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long", year: "numeric" }).format(new Date(ms)) : "";
    function download(bytes, name) {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
        a.download = name;
        document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    }
    return { W, H, splitPages, buildPdf, readPdf, toBase64, fromBase64, toJpeg, loadImage, signaturePad, filesToPdf, call, day, download };
})();

// ===== جانب الموجهة: حالة كل تقرير عند المديرة، من خدمة Google نفسها (لا تُكتب يدويًا) =====
window.TawjeehReports = (() => {
    const P = window.TawjeehPaper, CACHE = "tawjeeh1448.reports.cache";
    const read = () => { try { return JSON.parse(localStorage.getItem(CACHE) || "null") || { reports: {} }; } catch { return { reports: {} }; } };
    let state = read();
    const syncUrl = () => { try { return localStorage.getItem("tawjeeh1448.sync.url") || ""; } catch { return ""; } };
    const keyOf = url => { try { return new URL(url).searchParams.get("k") || ""; } catch { return ""; } };
    const linked = () => !!keyOf(syncUrl());
    function store(changed) {
        try { localStorage.setItem(CACHE, JSON.stringify(state)); } catch { /* تبقى في الذاكرة */ }
        if (changed) window.dispatchEvent(new CustomEvent("tawjeeh-records"));
    }
    async function act(action, data = {}) {
        if (!linked()) throw new Error("اربطي هذا الجهاز بالمزامنة أولًا من «الإعدادات».");
        const j = await P.call(syncUrl(), { ...data, action, k: keyOf(syncUrl()) });
        if (j.report) { state.reports[j.report.id] = j.report; store(true); }
        return j;
    }
    // بصمة محتوى التقرير: إن تغيّر المحتوى بعد الإرسال أو الاعتماد لم يعد الاعتماد يخصه.
    function fingerprint(r) {
        const list = v => (Array.isArray(v) ? v : []);
        const text = JSON.stringify([r.program || "", r.programTitle || "", r.domain || "", r.target || "", list(r.methods), list(r.objectives), list(r.outcomes), list(r.recommendations),
            list(r.classes).map(c => [c.name, c.date, String(c.count)]), r.time || "", r.place || "", r.outcomeNote || "", r.recommendationNote || "",
            list(r.evidenceLinks).map(e => [e.url, e.for]), [...list(r.photos)].sort(), Object.entries(r.photoFor || {}).sort()]);
        let a = 0xdeadbeef, b = 0x41c6ce57;
        for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
        a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
        b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
        return "f" + (b >>> 0).toString(16).padStart(8, "0") + (a >>> 0).toString(16).padStart(8, "0") + text.length.toString(36);
    }
    const info = id => state.reports[id] || null;
    const current = r => { const x = info(r.id); return !!x && x.fp === fingerprint(r); };
    // المرحلة التي تقولها خدمة الاعتماد، أو فارغ إن لم يُرسل التقرير أو عُدّل بعد الإرسال.
    function stage(r) {
        const x = r && r.id ? info(r.id) : null;
        if (!x || !current(r)) return "";
        return x.state === "approved" ? "معتمد" : x.state === "review" ? "قيد المراجعة" : "";
    }
    function describe(r) {
        const x = info(r.id);
        if (!x) return "";
        const same = current(r), again = " عدّلتِ التقرير بعدها، فأعيدي إرساله لتراه المديرة.";
        if (x.state === "approved") return (x.paper ? "معتمد بنسخة موقّعة على الورق" : "اعتمدته المديرة") + " بتاريخ " + P.day(x.approvedAt) + "." + (same ? "" : " عدّلتِ التقرير بعد الاعتماد، ويحتاج إرسالًا واعتمادًا جديدين.");
        if (x.state === "returned") return "أعادته المديرة للتعديل: " + x.note;
        return "عند المديرة، ينتظر اعتمادها منذ " + P.day(x.sentAt) + "." + (same ? "" : again);
    }
    let busy = null;
    function refresh() {
        if (!linked() || (navigator.onLine === false)) return Promise.resolve(false);
        busy = busy || act("list").then(j => {
            const next = { reports: Object.fromEntries(j.reports.map(r => [r.id, r])), principal: j.principal, external: j.external, pinSet: j.pinSet, ready: true };
            const changed = JSON.stringify(next) !== JSON.stringify(state);
            state = next;
            store(changed);
            return true;
        }).catch(e => { if (e.code === "old") state.ready = false; return false; }).finally(() => { busy = null; });
        return busy;
    }
    // يُفتح التبويب مع الضغطة نفسها حتى لا يمنعه المتصفح.
    async function openFile(id, approved) {
        const tab = window.open("", "_blank");
        try {
            const j = await act("file", { id, approved: !!approved });
            const bytes = P.fromBase64(j.pdf);
            if (tab) tab.location = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
            else P.download(bytes, j.name);
        } catch (e) { tab?.close(); throw e; }
    }
    const pageLink = (who, key) => {
        const deploy = (syncUrl().match(/\/macros\/s\/([\w-]+)\/exec/) || [])[1] || "";
        return new URL("./review.html", location.href).href.replace(/[?#].*$/, "") + "#d=" + deploy + "&k=" + key;
    };

    // ----- «الإعدادات ← صفحات العرض»: روابط المديرة وفريق التقييم -----
    const sections = document.getElementById("sections");
    if (sections) {
        sections.insertAdjacentHTML("beforeend", `<details class="section" id="share"><summary><h2>صفحات العرض للمديرة وفريق التقييم</h2></summary><div class="section-body">
            <p class="caption">رابط مستقل لكل جهة، غير رابط المزامنة. لا يفتح لوحتك ولا الحالات، ويُظهر التقارير التي ترسلينها فقط. لا ترسلي رابط المزامنة لأحد.</p>
            ${[["principal", "صفحة المديرة", "تقرأ التقارير وتوقّعها وتعتمدها أو تعيدها. تختار رمز دخولها بنفسها عند أول فتح."], ["external", "صفحة فريق التقييم الخارجي", "للقراءة فقط: التقارير المعتمدة التي اخترتِ إظهارها، مرتبة حسب المؤشرات. أوقفي الرابط بعد انتهاء الزيارة."]].map(([who, title, text]) => `
            <div class="share-card" data-who="${who}"><h3>${title}</h3><p class="caption">${text}</p><p class="share-state caption"></p>
            <div class="row-add"><button type="button" class="act" data-do="copy">نسخ الرابط</button><button type="button" class="act soft" data-do="open">فتح الصفحة</button>${who === "principal" ? '<button type="button" class="act soft" data-do="pin">إعادة ضبط رمز المديرة</button>' : ""}<button type="button" class="act soft" data-do="stop">إيقاف الرابط</button></div></div>`).join("")}
            <p class="caption" id="share-status" role="status"></p></div></details>`);
        const box = document.getElementById("share"), note = document.getElementById("share-status");
        const paint = () => box.querySelectorAll("[data-who]").forEach(card => {
            const who = card.dataset.who, on = !!state[who];
            card.querySelector(".share-state").textContent = on ? "الرابط يعمل" + (who === "principal" ? (state.pinSet ? "، والمديرة اختارت رمزها." : "، ولم تختر المديرة رمزها بعد.") : ".") : "لا يوجد رابط يعمل الآن. ينشأ عند الضغط على «نسخ الرابط».";
            card.querySelector('[data-do="stop"]').hidden = !on;
            const pin = card.querySelector('[data-do="pin"]');
            if (pin) pin.hidden = !state.pinSet;
        });
        paint();
        window.addEventListener("tawjeeh-records", paint);
        box.addEventListener("click", async e => {
            const button = e.target.closest("[data-do]");
            if (!button) return;
            const who = button.closest("[data-who]").dataset.who, what = button.dataset.do;
            if (what === "stop" && !window.confirm("إيقاف هذا الرابط؟ لن يفتح بعدها لمن أرسلتِه له، والرابط الجديد يكون مختلفًا. التقارير تبقى محفوظة.")) return;
            if (what === "pin" && !window.confirm("إعادة ضبط رمز المديرة؟ أول من يفتح رابطها بعد ذلك يختار الرمز الجديد، فلا تفعليه إلا بطلبها.")) return;
            const tab = what === "open" ? window.open("", "_blank") : null;
            note.textContent = "لحظة…";
            try {
                if (what === "stop") { await act("stopLink", { who }); note.textContent = "أُوقف الرابط."; }
                else if (what === "pin") { await act("resetPin"); note.textContent = "أُعيد الضبط. اطلبي من المديرة فتح رابطها واختيار رمز جديد."; }
                else {
                    const url = pageLink(who, (await act("link", { who })).key);
                    if (tab) { tab.location = url; note.textContent = ""; }
                    else {
                        try { await navigator.clipboard.writeText(url); note.textContent = "نُسخ الرابط. أرسليه إلى صاحبته وحدها."; }
                        catch { note.textContent = ""; window.prompt("انسخي الرابط:", url); }
                    }
                }
                await refresh();
                paint();
            } catch (error) { tab?.close(); note.textContent = error.message; }
        });
    }
    window.addEventListener("storage", e => { if (e.key === CACHE) { state = read(); window.dispatchEvent(new CustomEvent("tawjeeh-records")); } });
    if (sections || document.getElementById("send-box")) {
        refresh();
        document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
    }
    return { act, linked, fingerprint, info, current, stage, describe, refresh, openFile };
})();
