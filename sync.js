"use strict";

// المزامنة بين الأجهزة عبر جدول Google في حساب وفاء (apps-script/Code.gs).
// رابط المزامنة فيه مفتاح سري، فيُحفظ في هذا الجهاز فقط ولا يُكتب في المستودع العام.
// كل مفتاح يُحفظ بوقت آخر تعديل، والأحدث يفوز. يعمل الموقع كما كان إن لم يُربط أو انقطع الاتصال.
(() => {
    const KEYS = ["tawjeeh1448.board.v1", "tawjeeh1448.worklog.v1", "tawjeeh1448.evlinks.v1", "tawjeeh1448.mylinks.v1"];
    const URL_KEY = "tawjeeh1448.sync.url", META = "tawjeeh1448.sync.meta";
    const MAX = 45000; // حد الخلية الواحدة في Code.gs
    const raw = Storage.prototype.setItem;
    const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
    const put = (k, v) => { try { raw.call(localStorage, k, v); } catch (e) { /* التخزين ممتلئ */ } };
    const meta = () => { try { return JSON.parse(get(META) || "{}") || {}; } catch (e) { return {}; } };
    const syncUrl = () => get(URL_KEY) || "";
    const keyOf = url => { try { return new URL(url).searchParams.get("k") || ""; } catch (e) { return ""; } };
    let statusText = "";
    const status = t => { statusText = t; document.querySelectorAll(".sync-status").forEach(el => { el.textContent = t; }); };

    // كل حفظ لمفتاح متابَع يسجّل وقته ويُرسَل بعد لحظات
    let timer;
    Storage.prototype.setItem = function (k, v) {
        raw.call(this, k, v);
        if (this === localStorage && KEYS.includes(k)) {
            // أحدث من آخر نسخة رآها هذا الجهاز حتى لو كانت ساعة جهاز آخر متقدمة
            const m = meta(); m[k] = Math.max(Date.now(), (m[k] || 0) + 1); put(META, JSON.stringify(m));
            clearTimeout(timer); timer = setTimeout(push, 1500);
        }
    };

    // يعيد المفاتيح التي تغيّرت، وتُبلَّغ بها الأقسام لتعيد قراءتها بدل إعادة تحميل الصفحة
    function apply(data) {
        const m = meta(), changed = [];
        Object.entries(data || {}).forEach(([k, r]) => {
            if (!KEYS.includes(k) || !r || typeof r.value !== "string") return;
            if ((r.t || 0) > (m[k] || 0) && r.value !== get(k)) { put(k, r.value); changed.push(k); }
            if ((r.t || 0) > (m[k] || 0)) m[k] = r.t;
        });
        put(META, JSON.stringify(m));
        return changed;
    }
    const itemsNow = () => { const m = meta(); return KEYS.filter(k => get(k) !== null).map(k => ({ key: k, value: get(k), t: m[k] || 1 })); };
    const tooBig = items => items.filter(it => it.value.length > MAX);
    async function call(body) {
        const url = syncUrl();
        if (!url) return null;
        const res = body ? await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) })
            : await fetch(url, { cache: "no-store" });
        const j = await res.json();
        if (!j.ok) throw new Error(j.error === "key" ? "رابط المزامنة غير صحيح" : "خطأ في الجدول");
        return j.data;
    }
    async function push() {
        const url = syncUrl();
        if (!url) return;
        clearTimeout(timer); timer = null;
        const items = itemsNow(), big = tooBig(items);
        try {
            status("جارٍ الحفظ في جدول Google…");
            await call({ k: keyOf(url), items });
            status(big.length ? "حُفظ معظم بياناتك، لكن بعضها أكبر من حد الجدول فبقي في هذا الجهاز فقط" : "محفوظ في جدول Google ويظهر في كل أجهزتك");
        }
        catch (e) { status("تعذر الحفظ في الجدول (" + e.message + ")، محفوظ في هذا الجهاز"); }
    }
    async function pull(first) {
        if (!syncUrl()) { status("غير مربوط: ما تؤشّرينه يُحفظ في هذا الجهاز فقط"); return; }
        try {
            status("جارٍ جلب بياناتك من جدول Google…");
            const data = await call();
            const changed = apply(data);
            const m = meta();
            // ما في هذا الجهاز وأحدث من الجدول (أو ليس فيه) يُرسَل
            if (KEYS.some(k => get(k) !== null && (!data[k] || (m[k] || 0) > (data[k].t || 0)))) await push();
            else status("محفوظ في جدول Google ويظهر في كل أجهزتك");
            if (changed.length) {
                window.dispatchEvent(new CustomEvent("tawjeeh-sync", { detail: { keys: changed } }));
                if (!first) status("وصلت تحديثات من جهاز آخر وظهرت هنا");
            }
        } catch (e) { status("تعذر الاتصال بالجدول (" + e.message + ")، محفوظ في هذا الجهاز"); }
    }

    // واجهة الربط في الصفحة الرئيسية
    const sections = document.getElementById("sections");
    if (sections) {
        sections.insertAdjacentHTML("beforeend", `<details class="section" id="sync"><summary><h2 id="sync-title">المزامنة بين أجهزتي</h2></summary><div class="section-body">
            <p class="caption">الصقي «رابط المزامنة» الذي يظهر بعد تركيب الكود في حسابك، مرة واحدة في كل جهاز (الكمبيوتر، والجوال، والمتصفح، وتطبيق Claude). بعدها يظهر ما تؤشّرينه في كل الأجهزة.</p>
            <div class="row-add"><input type="url" id="sync-url" placeholder="https://script.google.com/macros/s/…/exec?k=…" aria-label="رابط المزامنة"><button type="button" class="act" id="sync-save">ربط</button><button type="button" class="act soft" id="sync-now">مزامنة الآن</button><button type="button" class="act soft" id="sync-off">إلغاء الربط من هذا الجهاز</button></div>
            <p class="sync-status caption" role="status"></p></div></details>`);
        const links = document.getElementById("section-links");
        links?.insertAdjacentHTML("beforeend", `<a href="#sync">المزامنة بين أجهزتي</a>`);
        const input = document.getElementById("sync-url");
        input.value = syncUrl() ? syncUrl().replace(/k=.*/, "k=••••") : "";
        document.getElementById("sync-save").addEventListener("click", () => {
            const v = input.value.trim();
            if (v.includes("••••") && syncUrl()) { pull(false); return; }
            if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec\?k=\w{8,}/.test(v)) { status("الرابط غير صحيح. انسخيه كاملًا من سجل التنفيذ، ويبدأ بـ https://script.google.com"); return; }
            put(URL_KEY, v); input.value = v.replace(/k=.*/, "k=••••"); pull(true);
        });
        document.getElementById("sync-now").addEventListener("click", () => pull(false));
        document.getElementById("sync-off").addEventListener("click", () => { try { localStorage.removeItem(URL_KEY); } catch (e) {} input.value = ""; status("أُلغي الربط من هذا الجهاز"); });
    }
    status(statusText || "");
    pull(true);
    // عند الخروج من الصفحة قبل انتهاء مهلة الإرسال: نرسل فورًا حتى لا يضيع آخر تعديل
    function flush() {
        if (!timer || !syncUrl() || !navigator.sendBeacon) return;
        clearTimeout(timer); timer = null;
        try { navigator.sendBeacon(syncUrl(), new Blob([JSON.stringify({ k: keyOf(syncUrl()), items: itemsNow() })], { type: "text/plain;charset=utf-8" })); } catch (e) { /* يُرسل في الفتح القادم */ }
    }
    document.addEventListener("visibilitychange", () => { if (document.hidden) flush(); else pull(false); });
    window.addEventListener("pagehide", flush);
})();
