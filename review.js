"use strict";

// صفحة العرض: المديرة (قراءة وتوقيع واعتماد) أو فريق التقييم الخارجي (قراءة فقط).
// نوع الصفحة يحدده الخادم من المفتاح، لا الرابط. المفتاح بعد # فلا يصل إلى الاستضافة، والنصوص تُعرض نصًا لا HTML.
(() => {
    const P = window.TawjeehPaper, $ = id => document.getElementById(id);
    const params = new URLSearchParams(location.hash.slice(1));
    const deploy = params.get("d") || "", key = params.get("k") || "";
    const API = "https://script.google.com/macros/s/" + deploy + "/exec";
    const PIN = "tawjeeh1448.review.pin", STAMP = "tawjeeh1448.review.stamp";
    const INDICATORS = [["S1", "المناخ الآمن"], ["S2", "نشر قواعد السلوك"], ["S3", "برامج السلوك الإيجابي"], ["S4", "مشاركة الأسرة"], ["S5", "القيم والهوية الوطنية"], ["S6", "الممارسات الصحية"], ["S7", "الالتزام بقواعد السلوك"]];
    const PROGRAMS = 15;
    let role = "", pin = "", reports = [], open = null, creating = false;

    const make = (tag, text, cls) => { const el = document.createElement(tag); if (text) el.textContent = text; if (cls) el.className = cls; return el; };
    const status = text => { $("status").textContent = text || ""; };
    const act = (action, data = {}) => P.call(API, { ...data, action, k: key, ...(pin ? { pin } : {}) });
    const store = (area, k, v) => { try { if (v === undefined) return area.getItem(k) || ""; if (v) area.setItem(k, v); else area.removeItem(k); } catch { /* */ } return ""; };
    const show = id => ["pin-view", "list-view", "report-view"].forEach(x => { $(x).hidden = x !== id; });
    const dateText = d => d ? P.day(new Date(d + "T12:00:00").getTime()) : "";
    const about = r => [r.week && "الأسبوع " + r.week, dateText(r.date), r.photos && (r.photos === 1 ? "صورة واحدة" : r.photos === 2 ? "صورتان" : r.photos <= 10 ? r.photos + " صور" : r.photos + " صورة")].filter(Boolean).join(" · ");

    // ----- الرمز -----
    function askPin(first, error) {
        creating = first;
        pin = "";
        store(sessionStorage, PIN, "");
        show("pin-view");
        status("");
        $("pin-title").textContent = first ? "اختاري رمز دخولك" : "رمز الدخول";
        $("pin-help").textContent = first ? "رمز من 6 أرقام أو أكثر تختارينه أنتِ، ولا تعرفه الموجهة. يلزم عند كل دخول حتى لا يوقّع غيرك باسمك." : "اكتبي الرمز الذي اخترتِه. إن نسيتِه فاطلبي من الموجهة إعادة ضبطه.";
        $("pin-again-box").hidden = !first;
        $("pin-go").textContent = first ? "حفظ الرمز والدخول" : "دخول";
        $("pin-error").textContent = error || "";
        $("pin").value = $("pin-again").value = "";
        $("pin").focus();
    }
    const digits = v => v.trim().replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
    $("pin-view").addEventListener("submit", async e => {
        e.preventDefault();
        const value = digits($("pin").value);
        if (!/^\d{6,12}$/.test(value)) { $("pin-error").textContent = "الرمز من 6 أرقام على الأقل."; return; }
        if (creating && value !== digits($("pin-again").value)) { $("pin-error").textContent = "الرمزان غير متطابقين."; return; }
        $("pin-go").disabled = true;
        $("pin-error").textContent = "";
        try {
            if (creating) await P.call(API, { action: "setPin", k: key, pin: value });
            pin = value;
            await loadList();
            store(sessionStorage, PIN, value);
        } catch (error) { if (!error.handled) { pin = ""; $("pin-error").textContent = error.message; } }
        finally { $("pin-go").disabled = false; }
    });
    function failed(error) {
        if (error.handled) return true;
        error.handled = ["pin", "pin-new", "pin-locked"].includes(error.code);
        if (error.code === "pin") { askPin(false, error.message); return true; }
        if (error.code === "pin-new") { askPin(true); return true; }
        if (error.code === "pin-locked") { askPin(false, error.message); return true; }
        return false;
    }

    // ----- القوائم -----
    async function loadList() {
        try { reports = (await act("list")).reports; }
        catch (error) { failed(error); throw error; }
        status("");
        show("list-view");
        if (role === "principal") principalList(); else externalList();
    }
    function row(r, badge, cls, button) {
        const li = make("li"), text = make("div", r.title);
        text.append(make("small", about(r)));
        const go = make("button", button);
        go.type = "button";
        go.setAttribute("aria-label", button + ": " + r.title);
        go.addEventListener("click", () => openReport(r, go));
        li.append(text, make("span", badge, "badge" + (cls ? " " + cls : "")), go);
        return li;
    }
    function panel(title, rows, empty) {
        const box = make("section", "", "panel");
        box.append(make("h2", title));
        if (rows.length) { const ul = make("ul", "", "items"); ul.append(...rows); box.append(ul); } else box.append(make("p", empty, "note"));
        return box;
    }
    function tiles(list) {
        const box = make("div", "", "tiles");
        box.append(...list.map(([value, label]) => { const t = make("div", "", "tile"); t.append(make("strong", String(value)), make("span", label)); return t; }));
        return box;
    }
    function principalList() {
        const by = s => reports.filter(r => r.state === s);
        const waiting = by("review").sort((a, b) => a.sentAt - b.sentAt), done = by("approved").sort((a, b) => b.approvedAt - a.approvedAt), back = by("returned");
        const parts = [tiles([[waiting.length, "تنتظر اعتمادك"], [done.length, "معتمدة"], [new Set(reports.map(r => r.program).filter(Boolean)).size + " من " + PROGRAMS, "برامج وصل تقريرها"]]),
            panel("تنتظر اعتمادك", waiting.map(r => row(r, r.again ? "نسخة معدّلة" : "قيد المراجعة", "wait", "مراجعة التقرير")), "لا توجد تقارير تنتظر اعتمادك."),
            panel("المعتمدة", done.map(r => row(r, "معتمد " + P.day(r.approvedAt), "", "فتح التقرير")), "لم يُعتمد تقرير بعد.")];
        if (back.length) parts.push(panel("أعدتِها للتعديل", back.map(r => row(r, "عند الموجهة", "wait", "فتح التقرير")), ""));
        // استمارة المتابعة: من التقارير المعتمدة وحدها، والبند يُحسب مرة واحدة.
        const groups = new Map(), met = new Set(done.flatMap(r => r.itemsMet));
        done.forEach(r => r.groups.forEach(g => groups.set(g.first, g)));
        if (groups.size) {
            const box = panel("استمارة المتابعة: بنود تدعمها التقارير المعتمدة", [...groups.values()].sort((a, b) => a.first - b.first).map(g => {
                const li = make("li"), n = [...met].filter(id => { const v = Number(id.slice(1)); return v >= g.first && v < g.first + g.total; }).length;
                li.append(make("div", g.name), make("span", n + " من " + g.total, "badge"));
                return li;
            }), "");
            box.append(make("p", "الموجهة أشّرت أن هذه البنود مستوفاة. التقييم النهائي في استمارتك.", "note"));
            parts.push(box);
        }
        $("list-view").replaceChildren(...parts);
    }
    function externalList() {
        const used = INDICATORS.map(([id, name]) => [name, reports.filter(r => r.indicators.includes(id))]).filter(([, list]) => list.length);
        const rest = reports.filter(r => !r.indicators.length);
        if (rest.length) used.push(["تقارير أخرى", rest]);
        $("list-view").replaceChildren(tiles([[reports.length, "تقارير معتمدة"], [used.length - (rest.length ? 1 : 0) + " من " + INDICATORS.length, "مؤشرات لها شواهد"]]),
            ...(used.length ? used.map(([name, list]) => panel(name, list.map(r => row(r, "معتمد", "", "فتح التقرير")), "")) : [panel("الشواهد", [], "لا توجد تقارير معروضة الآن.")]));
    }

    // ----- التقرير -----
    let urls = [];
    async function openReport(r, button) {
        button.disabled = true;
        status("جارٍ فتح التقرير…");
        try {
            const j = await act("file", { id: r.id }), bytes = P.fromBase64(j.pdf);
            open = { r, bytes, name: j.name, fp: j.fp, state: j.state, doc: P.readPdf(bytes) };
            urls.forEach(u => URL.revokeObjectURL(u));
            urls = [];
            $("pages").replaceChildren();
            if (open.doc) {
                $("pages").append(...open.doc.pages.map((p, i) => {
                    const img = make("img"), url = URL.createObjectURL(new Blob([p.jpeg], { type: "image/jpeg" }));
                    urls.push(url);
                    img.src = url; img.width = p.w; img.height = p.h;
                    img.alt = "تقرير " + r.title + "، صفحة " + (i + 1) + " من " + open.doc.pages.length;
                    return img;
                }));
            } else $("pages").append(make("p", "هذه نسخة موقّعة على الورق. اضغطي «تنزيل PDF» لفتحها.", "panel"));
            $("report-title").textContent = r.title;
            $("report-state").textContent = role !== "principal" ? about(r) : r.state === "approved" ? "معتمد بتاريخ " + P.day(r.approvedAt) : r.state === "returned" ? "أعدتِه للتعديل: " + r.note : "اقرئي التقرير، ثم وقّعي في أسفل الصفحة.";
            $("approve-box").hidden = !(role === "principal" && j.state === "review" && open.doc);
            pad.clear();
            $("note").value = "";
            $("approve-error").textContent = "";
            paintStamp();
            status("");
            show("report-view");
            scrollTo(0, 0);
            $("report-title").focus({ preventScroll: true });
        } catch (error) { if (!failed(error)) status(error.message); }
        finally { button.disabled = false; }
    }
    $("back").addEventListener("click", () => { open = null; loadList().catch(e => { if (!e.handled) status(e.message); }); scrollTo(0, 0); });
    $("save-pdf").addEventListener("click", () => { if (open) P.download(open.bytes, open.name || "تقرير " + open.r.title + ".pdf"); });

    // ----- الختم: في جهاز المديرة فقط -----
    const pad = P.signaturePad($("pad"), () => { $("approve-error").textContent = ""; });
    $("pad-clear").addEventListener("click", () => pad.clear());
    function paintStamp() {
        const saved = store(localStorage, STAMP);
        $("stamp-preview").hidden = $("stamp-use-box").hidden = $("stamp-forget").hidden = !saved;
        if (saved) $("stamp-preview").src = saved;
        $("stamp-label").textContent = saved ? "تغيير صورة الختم" : "صورة الختم (تُحفظ في هذا الجهاز فقط)";
        $("stamp-use").checked = false;
    }
    $("stamp-file").addEventListener("change", async e => {
        const file = e.target.files[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        try {
            const img = await P.loadImage(url), k = Math.min(1, 500 / Math.max(img.width, img.height)), c = document.createElement("canvas");
            c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
            c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
            store(localStorage, STAMP, c.toDataURL("image/png"));
            paintStamp();
            $("stamp-use").checked = true;
            $("approve-error").textContent = "";
        } catch { $("approve-error").textContent = "تعذّرت قراءة صورة الختم. اختاري صورة أخرى."; }
        finally { URL.revokeObjectURL(url); e.target.value = ""; }
    });
    $("stamp-forget").addEventListener("click", () => { store(localStorage, STAMP, ""); paintStamp(); });

    // يضع التوقيع والختم وسطر الاعتماد في أماكنها على صفحات التقرير نفسها.
    async function signedPdf() {
        const { pages, boxes } = open.doc, out = pages.slice();
        const sign = await P.loadImage(pad.image()), stamp = await P.loadImage(store(localStorage, STAMP));
        for (const n of new Set(Object.values(boxes).map(b => b.page))) {
            const p = pages[n], url = URL.createObjectURL(new Blob([p.jpeg], { type: "image/jpeg" })), c = document.createElement("canvas"), ctx = c.getContext("2d");
            c.width = p.w; c.height = p.h;
            try { ctx.drawImage(await P.loadImage(url), 0, 0, p.w, p.h); } finally { URL.revokeObjectURL(url); }
            const at = name => { const b = boxes[name]; return b && b.page === n ? { x: b.x * p.w, y: b.y * p.h, w: b.w * p.w, h: b.h * p.h } : null; };
            const fit = (img, b) => { const k = Math.min(b.w / img.width, b.h / img.height); ctx.drawImage(img, b.x + (b.w - img.width * k) / 2, b.y + (b.h - img.height * k) / 2, img.width * k, img.height * k); };
            const s = at("sign"), t = at("stamp"), a = at("approval");
            if (s) fit(sign, { ...s, h: s.h * 0.95 });
            if (t) { const m = p.w / 794 * 2; ctx.fillStyle = "#fff"; ctx.fillRect(t.x - m, t.y - m, t.w + 2 * m, t.h + 2 * m); fit(stamp, t); }
            if (a) {
                ctx.fillStyle = "#e3f7f5"; ctx.fillRect(a.x, a.y, a.w, a.h);
                ctx.fillStyle = "#075e5b"; ctx.font = "bold " + Math.round(a.h * 0.42) + "px Tahoma, Arial, sans-serif";
                ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "rtl";
                ctx.fillText("معتمد من مديرة المدرسة · " + P.day(Date.now()), a.x + a.w / 2, a.y + a.h / 2);
            }
            out[n] = { w: p.w, h: p.h, jpeg: await P.toJpeg(c) };
        }
        return P.buildPdf(out);
    }
    async function decide(work) {
        const buttons = [$("approve"), $("give-back")];
        buttons.forEach(b => { b.disabled = true; });
        $("approve-error").textContent = "";
        try {
            const done = await work();
            open = null;
            await loadList();
            status(done);
            scrollTo(0, 0);
        } catch (error) { if (!failed(error)) $("approve-error").textContent = error.message; }
        finally { buttons.forEach(b => { b.disabled = false; }); }
    }
    $("approve").addEventListener("click", () => {
        if (pad.isEmpty()) { $("approve-error").textContent = "ارسمي توقيعك أولًا."; return; }
        if (!store(localStorage, STAMP) || !$("stamp-use").checked) { $("approve-error").textContent = "أضيفي الختم أولًا، فهو لازم للاعتماد."; return; }
        if (!window.confirm("اعتماد هذا التقرير بتوقيعك والختم؟")) return;
        decide(async () => { await act("approve", { id: open.r.id, fp: open.fp, pdf: P.toBase64(await signedPdf()) }); return "اعتُمد التقرير، ووصلت النسخة النهائية إلى الموجهة."; });
    });
    $("give-back").addEventListener("click", () => {
        const note = $("note").value.trim();
        if (!note) { $("approve-error").textContent = "اكتبي ملاحظة توضح المطلوب تعديله."; $("note").focus(); return; }
        decide(async () => { await act("giveBack", { id: open.r.id, fp: open.fp, note }); return "أُعيد التقرير إلى الموجهة مع ملاحظتك."; });
    });

    async function start() {
        if (!/^[\w-]{20,}$/.test(deploy) || !/^\w{16,}$/.test(key)) { status("الرابط غير مكتمل. افتحيه كاملًا كما أرسلته الموجهة."); return; }
        try {
            const hello = await act("hello");
            role = hello.role;
            if (role !== "principal" && role !== "external") { status("هذا الرابط لا يفتح صفحة عرض."); return; }
            $("page-title").textContent = role === "principal" ? "تقارير التوجيه الطلابي: صفحة المديرة" : "شواهد التوجيه الطلابي: فريق التقييم الخارجي";
            document.title = $("page-title").textContent;
            if (role === "principal") {
                if (!hello.pinSet) { askPin(true); return; }
                pin = store(sessionStorage, PIN);
                if (!pin) { askPin(false); return; }
            }
            await loadList();
        } catch (error) { if (!failed(error)) status(error.message); }
    }
    window.addEventListener("hashchange", () => location.reload());
    start();
})();
