"use strict";

// المزامنة بين الأجهزة عبر جدول Google في حساب وفاء (apps-script/Code.gs).
// رابط المزامنة فيه مفتاح سري، فيُحفظ في هذا الجهاز فقط ولا يُكتب في المستودع العام.
// كل مفتاح يُحفظ بوقت آخر تعديل، والأحدث يفوز. يعمل الموقع كما كان إن لم يُربط أو انقطع الاتصال.
(() => {
    const KEYS = ["tawjeeh1448.board.v1", "tawjeeh1448.worklog.v1", "tawjeeh1448.evlinks.v1", "tawjeeh1448.mylinks.v1"];
    const URL_KEY = "tawjeeh1448.sync.url", META = "tawjeeh1448.sync.meta", RELOADED = "tawjeeh1448.sync.reloaded";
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
            const m = meta(); m[k] = Date.now(); put(META, JSON.stringify(m));
            clearTimeout(timer); timer = setTimeout(push, 1500);
        }
    };

    function apply(data) {
        const m = meta(); let changed = false;
        Object.entries(data || {}).forEach(([k, r]) => {
            if (!KEYS.includes(k) || !r) return;
            if ((r.t || 0) > (m[k] || 0) && r.value !== get(k)) { put(k, r.value); changed = true; }
            if ((r.t || 0) > (m[k] || 0)) m[k] = r.t;
        });
        put(META, JSON.stringify(m));
        return changed;
    }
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
        const m = meta();
        const items = KEYS.filter(k => get(k) !== null).map(k => ({ key: k, value: get(k), t: m[k] || 1 }));
        try { status("جارٍ الحفظ في جدول Google…"); await call({ k: keyOf(url), items }); status("محفوظ في جدول Google ويظهر في كل أجهزتك"); }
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
            if (changed) {
                if (first && sessionStorage.getItem(RELOADED) !== "1") { sessionStorage.setItem(RELOADED, "1"); location.reload(); return; }
                status("وصلت تحديثات من جهاز آخر، حدّثي الصفحة لرؤيتها");
            } else sessionStorage.removeItem(RELOADED);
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
            if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec\?k=\w{8,}/.test(v)) { status("الرابط غير صحيح. انسخيه كاملًا من سجل التنفيذ، ويبدأ بـ https://script.google.com"); return; }
            put(URL_KEY, v); input.value = v.replace(/k=.*/, "k=••••"); pull(true);
        });
        document.getElementById("sync-now").addEventListener("click", () => pull(false));
        document.getElementById("sync-off").addEventListener("click", () => { try { localStorage.removeItem(URL_KEY); } catch (e) {} input.value = ""; status("أُلغي الربط من هذا الجهاز"); });
    }
    status(statusText || "");
    pull(true);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) pull(false); });
})();
