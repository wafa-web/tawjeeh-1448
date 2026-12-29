"use strict";

// ===== السجل الموحد لتنفيذ البرامج (مشترك بين الصفحة الرئيسية و«نماذجي») =====
// كل تنفيذ يُحفظ مرة واحدة بمعرّف ثابت في مفتاح خاص به: tawjeeh1448.rec.<المعرّف>، فلا يتكرر عند التعديل.
// الصور لا تدخل هذا المفتاح ولا تُرسل إلى أي مكان: تُحفظ في هذا المتصفح (IndexedDB «tawjeeh1448-media») ببصمتها،
// فالصورة نفسها تُحفظ مرة واحدة مهما تكررت. لا أسماء طالبات في السجل.
// الروابط (البنود، العناصر، المؤشرات) أدلة داعمة فقط: البند لا يُحتسب منفّذًا إلا إذا أكّدت الموجهة استيفاء متطلبه.
(() => {
    const PREFIX = "tawjeeh1448.rec.";
    const ID_RE = /^[A-Za-z0-9_-]{6,40}$/;
    const KEY_RE = /^tawjeeh1448\.rec\.[A-Za-z0-9_-]{6,40}$/;
    const STAGES = ["معد", "منفذ", "موثق", "قيد المراجعة", "معتمد"];
    // خريطة الربط: منسوخة من بيانات الصفحة الرئيسية (GROUPS وELEMENTS وSCHOOL_IND في app.js) وprogram_indicators في done-log.json.
    const GROUPS = [
        [21, "مقابلة أولياء الأمور", "linked", 10, ["تنظيم مجالس أولياء الأمور وتزويدهم ببرامج وخدمات التوجيه", "استقبال أولياء الأمور والتواصل بشأن التحصيل والسلوك", "تقديم خدمات ولقاءات إرشادية والتنسيق لحل المشكلات وتوثيق الزيارة وهدفها في نور"]],
        [24, "متابعة خطة التوجيه الطلابي", "linked", 3, ["متابعة الخطة والأنشطة والبرامج يوميًا", "بناء الخطة الأسبوعية وتوثيق الملاحظات والمقترحات وما يستجد"]],
        [35, "تعزيز السلوك الإيجابي", "linked", 5, ["تضمين البرنامج في الخطة الأسبوعية", "تشكيل اللجنة وإعداد خطة القيم المستهدفة", "توعية الطالبات بالبرنامج والقيم المستهدفة", "عقد ورشة تعريفية بالبرنامج والقيم", "تكريم الطالبات المتميزات سلوكيًا على مستوى المدرسة", "إعداد تقرير البرنامج والرصد في نور"]],
        [47, "تنمية الدافعية لرفع المستوى التحصيلي", "linked", 2, ["تضمين البرنامج في الخطة الأسبوعية", "تشكيل اللجنة وإعداد خطة تنمية الدافعية", "عقد ورش للمعلمات وأولياء الأمور وتزويدهم بدليل دور الأسرة", "حصر المتأخرات دراسيًا ومتابعتهن دوريًا", "عقد جلسات توجيه جمعي وفردي للممارسات والعادات الدراسية", "تدريب الطالبات على حقيبة تنمية الدافعية", "إعداد تقرير البرنامج والرصد في نور"]],
        [54, "الإرشاد وقت الأزمات", "linked", 6, ["تضمين البرنامج في الخطة الأسبوعية", "حصر الطالبات المتأثرات بالأزمة وتقديم الخدمات المناسبة", "التعريف بالبرنامج وآلية تطبيقه", "تنفيذ جلسات إرشاد فردي وجماعي للمتأثرات", "التعريف بالبرنامج لمنسوبات المدرسة والطالبات وأولياء الأمور", "إعداد تقرير البرنامج والرصد في نور"]],
        [65, "رفق (الوقاية من العنف والتنمر)", "linked", 6, ["تضمين البرنامج في الخطة الأسبوعية", "تفعيل الإجراءات الوقائية للحد من العنف", "تفعيل الأسبوع الإعلامي لرفق في الأسبوع الخامس من كل فصل", "لقاءات للطالبات وأولياء الأمور حول العنف والتحرش والتنمر", "تنفيذ الأساليب العلاجية للحالات الصادر منها العنف أو المتعرضة له", "إعداد تقرير البرنامج والرصد في نور"]],
        [71, "التوجيه المهني", "linked", 7, ["إعداد خطة تنفيذية وفق دليل البرامج", "تنظيم زيارات ميدانية للمؤسسات المهنية والتعليمية", "دعوة ممثلي الجهات للتوعية بمهن المستقبل واحتياجاتها", "التواصل مع أولياء الأمور لتكوين توجه مهني مناسب", "إعداد تقرير البرنامج والرصد في نور"]],
        [76, "تكريم الطالبات المتفوقات", "linked", 8, ["حصر المتفوقات دوريًا", "تدوين الأسماء في لوحة الشرف", "تزويد المعلمات بالأسماء للرعاية", "الإشادة بالمتفوقات في الإذاعة", "تقديم خدمات مساندة لاستمرار التفوق", "إعداد تقرير البرنامج والرصد في نور"]],
        [87, "توثيق العلاقة بين الأسرة والمدرسة", "linked", 10, ["تنفيذ الأدوار والمسؤوليات الواردة بالدليل", "تفعيل البرامج والخدمات التي تتضمن مشاركة الأسرة", "اجتماعات لجنة التوجيه لعقد لقاءات أولياء الأمور", "إعداد نشرات تربوية وتوعية بدور ولي الأمر", "مشاركة أولياء الأمور في معالجة السلوكيات المتكررة غير المرغوبة", "إعداد تقرير البرنامج والرصد في نور"]],
        [93, "رعاية متكرري الغياب والتأخر الصباحي", "linked", 1, ["حصر الطالبات متكررات الغياب أو التأخر", "جلسات إرشادية للتعرف على الأسباب وتدوينها", "خطة علاجية بالتعاون مع وكيلة شؤون الطالبات وعرضها على المديرة", "توعية أولياء الأمور والتواصل للحث على الحضور", "إعداد تقرير البرنامج والرصد في نور"]],
        [98, "تشخيص واقع سلوك الطالبات", "linked", 4, ["حصر المشكلات السلوكية وتصنيفها", "حصر المواقف اليومية الطارئة", "دراسة المواقف وتكرارها وأسبابها وتحليلها", "فتح دراسة حالة لمن تحتاج من المتعثرات دراسيًا وسلوكيًا في نور", "متابعة الغياب والتأخر وتنفيذ الجلسات والتواصل مع الأسرة"]],
        [103, "رعاية المتأخرات دراسيًا", "linked", 9, ["حصر أسماء المعيدات والمتأخرات دراسيًا", "وضع خطة علاجية تتفق مع حالة كل طالبة", "الاجتماع والتواصل مع أولياء الأمور بشأن رفع المستوى", "لقاءات وورش لمعلمات الصف لتعزيز دورهن في رفع المستوى", "إعداد تقرير البرنامج والرصد في نور"]],
        [108, "رعاية ودعم الفئات الخاصة", "linked", 4, ["حصر الحالات الخاصة", "اللقاء بالمستفيدات وتعريفهن بالخدمات", "التنسيق مع الجهات ذات العلاقة للخدمات النفسية والاجتماعية والتعليمية", "تفعيل البرامج والخدمات للرعاية", "الإحالة لقسم التوجيه الطلابي عند الحاجة"]],
        [113, "البرنامج الوقائي قبل وأثناء الاختبارات", "linked", 9, ["حصر أسماء المتأخرات دراسيًا", "مخاطبة أولياء الأمور وإشعارهم بمواد التأخر", "تقديم خدمات وبرامج علاجية للتأخر الدراسي", "نشرات ولقاءات حول الاستذكار", "فتح استمارة رعاية فردية لمن تحتاج", "متابعة الغياب والتأخر والجلسات الفردية والجماعية وتسجيلها في نور", "تكريم من أبدين تحسنًا في المستوى"]],
        [1, "تهيئة البيئة: الغرفة والحاسب والإنترنت والطابعة والسجلات والأدلة", "extra", 0, ["تجهيز غرفة مستقلة للتوجيه الطلابي", "توفير حاسب آلي", "توفير إنترنت", "توفير طابعة", "توفير سجلات خاصة بالعمل الإرشادي", "توفير أدلة العمل وأحدث قواعد السلوك والمواظبة والميثاق الأخلاقي وخصائص النمو"]],
        [7, "اللجان والجماعات", "extra", 0, ["لجنة التوجيه الطلابي", "لجنة الانضباط المدرسي", "لجنة التهيئة الإرشادية", "لجنة تعزيز السلوك الإيجابي", "لجنة التحصيل الدراسي", "عقد مجالس أولياء الأمور في كل فصل دراسي", "جماعة التوجيه الطلابي"]],
        [14, "الأعمال اليومية: الطابور الصباحي والإذاعة", "extra", 0, ["المشاركة الفعلية في الاصطفاف الصباحي", "ملاحظة سلوكيات الطالبات وتعزيز الإيجابيات والحد من السلبيات", "تقديم النصح الجمعي عبر الإذاعة المدرسية وزيارة الفصول"]],
        [17, "الأعمال اليومية: معالجة المواقف الطارئة", "extra", 0, ["معالجة المواقف اليومية الطارئة وتدوينها في سجل المواقف الطارئة؛ والمتكرر في نور", "بحث مشكلات متكررات الغياب والتأخر الصباحي", "ملاحظة المواقف المتكررة وتدوينها وإيجاد حلول مناسبة", "استقبال الطالبات المحولات وبحث المشكلات والتنسيق مع ولي الأمر"]],
        [26, "برنامج التهيئة الإرشادية", "extra", 0, ["عقد لجنة التوجيه الطلابي للتهيئة وتوزيع المهام", "تهيئة مكان الاستقبال والبيئة المدرسية", "إعداد خطة الأسبوع التمهيدي لطالبات الصف الأول وتوزيعها على أولياء الأمور", "إعداد خطة استقبال الصف الرابع وأول متوسط وأول ثانوي", "تعريف الطالبات المستجدات بمرافق وخدمات المدرسة", "توعية منسوبات المدرسة وأولياء الأمور والطالبات بالسلوك والمواظبة وخصائص النمو", "حصر من تظهر عليهن صعوبات التكيف وتقديم الدعم", "إعداد تقرير ختامي للاستقبال وحفظه في ملف البرامج ورصده في نور", "رفع التقرير لقسم التوجيه حسب التعميم الصادر"]],
        [41, "التوعية بمخاطر الألعاب الإلكترونية", "extra", 0, ["تضمين البرنامج في الخطة الأسبوعية", "تفعيل برنامج التوعية بمخاطر الألعاب الإلكترونية", "تبصير الطالبات وأولياء الأمور بالسلوك والمواظبة والجرائم المعلوماتية وأخلاقيات الألعاب والتفكير الناقد", "حصر الحالات المتأثرة وتقديم المعالجات", "تفعيل الإرشاد الفردي والجماعي", "إعداد تقرير البرنامج والرصد في نور"]],
        [60, "المجلس الطلابي", "extra", 0, ["تشكيل أعضاء اللجنة", "إعداد خطة المجلس والبرنامج الزمني", "عقد الاجتماعات الدورية", "دراسة توصيات المجلس وإمكان توظيفها لتحسين العملية التعليمية", "إعداد تقرير البرنامج والرصد في نور"]],
    ].map(([first, name, kind, el, items]) => ({ first, name, kind, el, items }));
    const ELEMENTS = ["يقدم التدخلات المناسبة لتعزيز الانضباط", "تقديم برامج تربوية لتعزيز دافعية الطلبة للتعلم", "إعداد خطة لبرامج التوجيه الطلابي",
        "يصنف الحالات ويقدم برامج الدعم المناسبة", "يعزز القيم والسلوكيات للمتعلمين", "يقدم التدخلات النفسية والاجتماعية",
        "يساعد المتعلمين على التخطيط المهني والتعليمي", "يعزز التفوق الدراسي", "يقدم تدخلات تربوية للمتأخرين دراسيًا والمعيدين",
        "توعية المتعلمين وأولياء الأمور بقواعد السلوك والمواظبة"].map((name, i) => ({ n: i + 1, name }));
    const INDICATORS = [["S1", "المناخ الآمن"], ["S2", "نشر قواعد السلوك"], ["S3", "برامج السلوك الإيجابي"], ["S4", "مشاركة الأسرة"],
        ["S5", "القيم والهوية الوطنية"], ["S6", "الممارسات الصحية"], ["S7", "الالتزام بقواعد السلوك"]].map(([id, short]) => ({ id, short }));
    // اقتراحات الربط لكل برنامج: مجموعات استمارة المديرة (برقم أول بند)، وعناصر إضافية، ومؤشرات التقويم الخارجي.
    const PROGRAM_GROUPS = { P01: [26], P02: [35, 98], P03: [65], P04: [93], P05: [87, 21], P06: [], P07: [], P08: [41], P09: [47, 103],
        P10: [76], P11: [108], P12: [60], P13: [71], P14: [54], P15: [113], P16: [24] };
    const PROGRAM_ELEMENTS = { P06: [6], P07: [6] };
    const PROGRAM_INDICATORS = { P01: ["S1"], P02: ["S3", "S5", "S7"], P03: ["S1"], P04: ["S7"], P05: ["S4"], P06: ["S1", "S6"], P07: ["S6"], P08: ["S5"],
        P09: [], P10: ["S3"], P11: ["S3"], P12: ["S3"], P13: ["S4"], P14: ["S1"], P15: [], P16: [] };
    const METHOD_GROUPS = { "إذاعة مدرسية": [14], "لقاء أولياء أمور": [21] };
    const itemId = n => "M" + String(n).padStart(3, "0");
    const groupItems = g => g.items.map((text, i) => ({ id: itemId(g.first + i), text, noor: text.includes("نور") }));

    // أسبوع الفصل من التاريخ (نفس حساب weekOnDevice في app.js، مع استبعاد إجازة الخريف).
    function weekOf(value) {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ""));
        if (!m) return null;
        const days = (Date.UTC(+m[1], +m[2] - 1, +m[3]) - Date.UTC(2026, 7, 23)) / 86400000;
        if (days < 0 || (days >= 89 && days <= 97)) return null;
        const week = 1 + Math.floor(days / 7) - (days >= 98 ? 1 : 0);
        return week >= 1 && week <= 19 ? week : null;
    }

    const read = key => { try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { return null; } };
    function valid(r) { return r && typeof r === "object" && ID_RE.test(String(r.id || "")); }
    function list() {
        const out = [];
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (!KEY_RE.test(k)) continue;
                const r = read(k);
                if (valid(r) && !r.deleted) out.push(r);
            }
        } catch (e) { /* التخزين غير متاح */ }
        return out.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")) || (b.updated || 0) - (a.updated || 0));
    }
    const get = id => { const r = ID_RE.test(String(id || "")) ? read(PREFIX + id) : null; return valid(r) ? r : null; };
    function newId() {
        const rand = Array.from(crypto.getRandomValues(new Uint8Array(4)), b => b.toString(16).padStart(2, "0")).join("");
        return "x" + Date.now().toString(36) + rand;
    }
    // الحفظ: نفس المعرّف دائمًا، ويزيد رقم المراجعة. لا يُنشأ سجل جديد عند التعديل.
    function save(record) {
        const now = Date.now();
        const old = record.id ? get(record.id) : null;
        const r = { ...record, v: 1, id: old ? old.id : (ID_RE.test(String(record.id || "")) ? record.id : newId()),
            created: old ? old.created : (record.created || now), updated: now, rev: (old ? old.rev || 1 : 0) + 1 };
        localStorage.setItem(PREFIX + r.id, JSON.stringify(r));
        try { window.dispatchEvent(new CustomEvent("tawjeeh-records")); } catch (e) { /* */ }
        return r;
    }
    const findDuplicates = (program, title, date, exceptId) => list().filter(r => r.id !== exceptId && r.date === date &&
        ((program && r.program === program) || (!program && String(r.programTitle || "").trim() === String(title || "").trim())));

    // المرحلة: «معتمد» و«قيد المراجعة» لا تُضبطان إلا بيد الموجهة، ولا يُفترض اعتماد المديرة أبدًا.
    // في بطاقة البرنامج (لها classes) صورة التقرير وحدها لا تجعله موثقًا: يلزم صورة تنفيذ أو رابط.
    const hasEvidence = r => !!((r.snapshot && !Array.isArray(r.classes)) || (r.photos || []).length || r.evidenceUrl);
    // «قيد المراجعة» و«معتمد» لتقرير أُرسل من المنصة تأتيان من المديرة نفسها (reports.js)، ما لم يُعدّل بعد الإرسال.
    function stageOf(r) {
        const sent = window.TawjeehReports?.stage(r);
        if (sent === "معتمد" || (sent && hasEvidence(r))) return sent;
        if (!r.executed) return "معد";
        if (r.review === "معتمد") return "معتمد";
        if (r.review === "قيد المراجعة") return "قيد المراجعة";
        return hasEvidence(r) ? "موثق" : "منفذ";
    }
    function suggest({ program, methods }) {
        const groups = [...new Set([...(PROGRAM_GROUPS[program] || []), ...(methods || []).flatMap(m => METHOD_GROUPS[m] || [])])];
        const elements = [...new Set([...groups.map(f => (GROUPS.find(g => g.first === f) || {}).el).filter(Boolean), ...(PROGRAM_ELEMENTS[program] || [])])].sort((a, b) => a - b);
        return { groups, elements, indicators: [...(PROGRAM_INDICATORS[program] || [])], itemsMet: [] };
    }

    // ===== الصور: IndexedDB خاص بهذا المتصفح، مفتاحه بصمة SHA-256 للملف، فلا تتكرر الصورة =====
    const MEDIA_DB = "tawjeeh1448-media";
    function mediaDb() {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open(MEDIA_DB, 1);
            req.onupgradeneeded = () => req.result.createObjectStore("photos", { keyPath: "hash" });
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }
    async function mediaTx(mode, work) {
        const db = await mediaDb();
        return new Promise((resolve, reject) => {
            const tx = db.transaction("photos", mode);
            const req = work(tx.objectStore("photos"));
            tx.oncomplete = () => resolve(req && "result" in req ? req.result : undefined);
            tx.onerror = () => reject(tx.error);
        });
    }
    async function hashBlob(blob) {
        const digest = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
        return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
    }
    async function putPhoto(blob) {
        const hash = await hashBlob(blob);
        const existing = await mediaTx("readonly", s => s.get(hash));
        if (!existing) await mediaTx("readwrite", s => s.put({ hash, blob, type: blob.type || "image/jpeg", added: Date.now() }));
        return hash;
    }
    const getPhoto = hash => mediaTx("readonly", s => s.get(hash)).then(x => x || null);
    const photoCount = () => mediaTx("readonly", s => s.count());

    window.TawjeehRecords = { PREFIX, KEY_RE, STAGES, GROUPS, ELEMENTS, INDICATORS, PROGRAM_GROUPS, PROGRAM_INDICATORS,
        itemId, groupItems, weekOf, list, get, save, newId, findDuplicates, stageOf, hasEvidence, suggest,
        putPhoto, getPhoto, hashBlob, photoCount };
})();

// المزامنة بين الأجهزة عبر جدول Google في حساب وفاء (apps-script/Code.gs).
// رابط المزامنة فيه مفتاح سري، فيُحفظ في هذا الجهاز فقط ولا يُكتب في المستودع العام.
// تأشيرات الجهازين تُدمج بندًا بندًا؛ وإن تغيّر البند نفسه في الجهازين فالأحدث يفوز. يعمل الموقع كما كان إن لم يُربط أو انقطع الاتصال.
// سجلات التنفيذ الموحدة (tawjeeh1448.rec.*) تُرسل أيضًا؛ وإن لم يقبلها الخادم بعد (قبل تحديث Code.gs) تبقى في هذا الجهاز ويُقال ذلك صراحة.
(() => {
    const KEYS = ["tawjeeh1448.board.v1", "tawjeeh1448.worklog.v1", "tawjeeh1448.evlinks.v1", "tawjeeh1448.mylinks.v1"];
    const REC = window.TawjeehRecords ? window.TawjeehRecords.KEY_RE : /^$/;
    const tracked = k => KEYS.includes(k) || REC.test(k);
    const URL_KEY = "tawjeeh1448.sync.url", META = "tawjeeh1448.sync.meta", RELOADED = "tawjeeh1448.sync.reloaded";
    const raw = Storage.prototype.setItem;
    const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
    const put = (k, v) => { try { raw.call(localStorage, k, v); } catch (e) { /* التخزين ممتلئ */ } };
    const meta = () => { try { return JSON.parse(get(META) || "{}") || {}; } catch (e) { return {}; } };
    const syncUrl = () => get(URL_KEY) || "";
    const keyOf = url => { try { return new URL(url).searchParams.get("k") || ""; } catch (e) { return ""; } };
    const localKeys = () => { const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (tracked(k)) out.push(k); } } catch (e) { /* */ } return out; };
    let statusText = "";
    const status = t => { statusText = t; document.querySelectorAll(".sync-status").forEach(el => { el.textContent = t; }); };
    // بعد كل اتصال: هل قبل الخادم سجلات التنفيذ الموحدة؟
    const recNote = data => {
        const mine = localKeys().filter(k => REC.test(k));
        if (!mine.length) return "";
        const missing = mine.filter(k => !data || !data[k]).length;
        return missing ? " · تقارير «سجل أعمالي» (" + missing + ") محفوظة في هذا الجهاز فقط حتى يُحدَّث كود المزامنة في حسابك" : " · وتقارير «سجل أعمالي» متزامنة";
    };

    // كل حفظ لمفتاح متابَع يسجّل وقته ويُرسَل بعد لحظات
    let timer;
    const later = () => { clearTimeout(timer); timer = setTimeout(() => sync(false), 1500); };
    Storage.prototype.setItem = function (k, v) {
        raw.call(this, k, v);
        if (this === localStorage && tracked(k)) {
            const m = meta(); m[k] = Math.max(Date.now(), (m[k] || 0) + 1); put(META, JSON.stringify(m));
            later();
        }
    };

    // ===== الدمج =====
    // لكل مفتاح مشترك نحفظ آخر نسخة اتفق عليها هذا الجهاز والجدول (BASE). عند المزامنة نقارن بها، فيُدمج تغيير الجهازين
    // بندًا بندًا بدل أن تحل نسخة كاملة محل الأخرى. إن غيّر الجهازان البند نفسه يفوز الأحدث.
    const BASE = "tawjeeh1448.sync.base", BOARD = KEYS[0], CUSTOM = "مستجدات";
    const parse = s => { try { return JSON.parse(s); } catch (e) { return undefined; } };
    const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
    const canon = v => JSON.stringify(v, (_, x) => isObj(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, x[k]])) : x);
    const same = (a, b) => canon(a) === canon(b);
    const blank = v => v === undefined || v === null || v === "";
    function merge3(base, mine, theirs, mineNewer) {
        if (same(mine, theirs)) return theirs;
        if (base !== undefined) { if (same(mine, base)) return theirs; if (same(theirs, base)) return mine; }
        if (isObj(mine) && isObj(theirs)) {
            const out = {}, b = isObj(base) ? base : {};
            new Set([...Object.keys(theirs), ...Object.keys(mine)]).forEach(k => {
                const v = merge3(b[k], mine[k], theirs[k], mineNewer);
                if (v !== undefined) out[k] = v;
            });
            return out;
        }
        if (mine === undefined || (base === undefined && blank(mine))) return theirs;
        if (theirs === undefined || (base === undefined && blank(theirs))) return mine;
        return mineNewer ? mine : theirs;
    }
    // المهام المستجدة مرقّمة بترتيبها؛ تُحوَّل للدمج إلى مفاتيح بنصها حتى لا تنتقل التأشيرة إلى مهمة أخرى.
    function packBoard(v) {
        if (!isObj(v)) return v;
        const custom = {}, checks = { ...(v.checks || {}) };
        Object.entries(v.custom || {}).forEach(([w, list]) => {
            const seen = {}; custom[w] = {};
            (Array.isArray(list) ? list : []).forEach((text, i) => {
                seen["t:" + text] = (seen["t:" + text] || 0) + 1;
                const name = "t:" + text + "#" + seen["t:" + text], old = w + "|" + CUSTOM + "|c" + i;
                custom[w][name] = 1;
                if (checks[old]) checks[w + "|" + CUSTOM + "|" + name] = checks[old];
            });
        });
        Object.keys(checks).forEach(k => { if (/\|c\d+$/.test(k) && k.split("|")[1] === CUSTOM) delete checks[k]; });
        return { ...v, custom, checks };
    }
    function unpackBoard(v) {
        if (!isObj(v)) return v;
        const custom = {}, checks = { ...(v.checks || {}) };
        Object.entries(v.custom || {}).forEach(([w, names]) => {
            custom[w] = Object.keys(names).map((name, i) => {
                const k = w + "|" + CUSTOM + "|" + name;
                if (checks[k]) checks[w + "|" + CUSTOM + "|c" + i] = checks[k];
                return name.slice(2).replace(/#\d+$/, "");
            });
        });
        Object.keys(checks).forEach(k => { if (k.split("|")[1] === CUSTOM && k.split("|")[2].startsWith("t:")) delete checks[k]; });
        return { ...v, custom, checks };
    }
    function mergeText(k, base, mine, theirs, mineNewer) {
        const m = parse(mine), t = parse(theirs), b = base === undefined ? undefined : parse(base);
        if (!isObj(m)) return theirs;
        if (!isObj(t)) return mine;
        const out = k === BOARD ? unpackBoard(merge3(packBoard(b), packBoard(m), packBoard(t), mineNewer)) : merge3(b, m, t, mineNewer);
        return same(out, t) ? theirs : JSON.stringify(out);
    }

    // يقارن ما في الجهاز بما في الجدول: يكتب الجديد هنا، ويعيد ما يلزم إرساله.
    // prev: وقت النسخة التي بُني عليها التعديل؛ فإن سبقه جهاز آخر رفضه الخادم (Code.gs الجديد) وأُعيد الدمج.
    const lastT = {}; // وقت آخر نسخة رأيناها في الجدول
    function reconcile(data) {
        Object.keys(data || {}).forEach(k => { lastT[k] = Number(data[k].t) || 0; });
        const m = meta(), bases = parse(get(BASE) || "{}") || {}, items = [], changed = [];
        new Set([...KEYS, ...localKeys(), ...Object.keys(data || {}).filter(tracked)]).forEach(k => {
            const mine = get(k), r = data[k], rt = r ? Number(r.t) || 0 : 0, mt = m[k] || 0;
            const take = v => { if (v !== mine) { put(k, v); changed.push(k); } };
            const send = v => { m[k] = Math.max(mt, rt + 1, r ? 0 : 1); items.push({ key: k, value: v, t: m[k], prev: rt }); };
            if (!r) { if (mine !== null) send(mine); return; }
            if (mine === null || mine === r.value) { take(r.value); m[k] = rt; if (!REC.test(k)) bases[k] = r.value; return; }
            if (REC.test(k)) { if (rt >= mt) { take(r.value); m[k] = rt; } else send(mine); return; }
            const v = mergeText(k, bases[k], mine, r.value, mt > rt);
            take(v); bases[k] = r.value;
            if (v === r.value) m[k] = rt; else send(v);
        });
        put(META, JSON.stringify(m)); put(BASE, JSON.stringify(bases));
        if (changed.length) {
            try { window.dispatchEvent(new CustomEvent("tawjeeh-synced", { detail: { keys: changed } })); window.dispatchEvent(new CustomEvent("tawjeeh-records")); } catch (e) { /* */ }
        }
        return { items, changed };
    }
    let safeServer = false; // الخادم المحدَّث يرفض الكتابة فوق نسخة أحدث (prev)
    const tooBig = items => items.some(x => x.value.length > 45000);
    async function call(body) {
        const url = syncUrl();
        if (!url) throw new Error("أُلغي الربط");
        const res = body ? await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) })
            : await fetch(url, { cache: "no-store" });
        const j = await res.json();
        if (!j.ok) throw new Error(j.error === "key" ? "رابط المزامنة غير صحيح" : "خطأ في الجدول");
        safeServer = Number(j.v) >= 2;
        return j.data || {};
    }
    // في «نماذجي»: يُعاد التحميل بعد أول جلب فقط إن لم تبدئي الكتابة، حتى يُفتح أحدث تقرير ولا يضيع ما كتبتِه.
    let typed = false;
    document.addEventListener("input", () => { typed = true; }, true);
    const isForms = !document.getElementById("sections");

    async function doSync(first) {
        if (!syncUrl()) { status("غير مربوط: ما تؤشّرينه يُحفظ في هذا الجهاز فقط"); return; }
        try {
            status("جارٍ المزامنة مع جدول Google…");
            let data = await call(), r = reconcile(data), changed = r.changed.length;
            for (let i = 0; i < 4 && r.items.length; i++) {
                data = await call({ k: keyOf(syncUrl()), items: r.items });
                r = reconcile(data); changed += r.changed.length;
                if (!r.items.some(x => KEYS.includes(x.key) || data[x.key])) break; // سجلات لا يقبلها الخادم بعد
            }
            if (tooBig(r.items)) throw new Error("حجم أحد السجلات أكبر من حد الجدول");
            if (r.items.some(x => KEYS.includes(x.key))) throw new Error("لم يكتمل الحفظ، ستُعاد المحاولة");
            status("محفوظ في جدول Google ويظهر في كل أجهزتك" + recNote(data));
            if (first && changed && isForms && !typed && sessionStorage.getItem(RELOADED) !== "1") { sessionStorage.setItem(RELOADED, "1"); location.reload(); return; }
            sessionStorage.removeItem(RELOADED);
        } catch (e) { status("تعذرت المزامنة (" + e.message + ")، عملك محفوظ في هذا الجهاز"); }
    }
    // مزامنة واحدة في الوقت نفسه؛ وما يُطلب أثناءها يُنفَّذ بعدها.
    let running = null, again = false;
    function sync(first) {
        if (running) { again = true; return running; }
        running = doSync(first).finally(() => { running = null; if (again) { again = false; later(); } });
        return running;
    }
    window.addEventListener("online", () => sync(false));
    // آخر تعديل قبل إغلاق الصفحة يُرسل فورًا. مع الخادم القديم يبقى في الجهاز ويُدمج عند الفتح التالي، حتى لا يكتب فوق تعديل جهاز آخر.
    window.addEventListener("pagehide", () => {
        if (!safeServer || !syncUrl()) return;
        const m = meta(), bases = parse(get(BASE) || "{}") || {};
        const items = KEYS.filter(k => get(k) !== null && get(k) !== bases[k]).map(k => ({ key: k, value: get(k), t: m[k] || Date.now(), prev: lastT[k] || 0 }));
        if (items.length && !tooBig(items)) navigator.sendBeacon?.(syncUrl(), new Blob([JSON.stringify({ k: keyOf(syncUrl()), items })], { type: "text/plain;charset=utf-8" }));
    });

    // واجهة الربط في الصفحة الرئيسية
    const sections = document.getElementById("sections");
    if (sections) {
        sections.insertAdjacentHTML("beforeend", `<details class="section" id="sync"><summary><h2 id="sync-title">المزامنة بين أجهزتي</h2></summary><div class="section-body">
            <p class="caption">الصقي «رابط المزامنة» الذي يظهر بعد تركيب الكود في حسابك، مرة واحدة في كل جهاز (الكمبيوتر، والجوال، والمتصفح، وتطبيق Claude). بعدها يظهر ما تؤشّرينه في كل الأجهزة.</p>
            <div class="row-add"><input type="url" id="sync-url" placeholder="https://script.google.com/macros/s/…/exec?k=…" aria-label="رابط المزامنة"><button type="button" class="act" id="sync-save">ربط</button><button type="button" class="act soft" id="sync-now">مزامنة الآن</button><button type="button" class="act soft" id="sync-off">إلغاء الربط من هذا الجهاز</button></div>
            <p class="sync-status caption" role="status"></p>
            <p class="caption">صور التنفيذ لا تُرسل مع المزامنة: تبقى في هذا الجهاز فقط.</p></div></details>`);
        const links = document.getElementById("section-links");
        links?.insertAdjacentHTML("beforeend", `<a href="#sync">المزامنة بين أجهزتي</a>`);
        const input = document.getElementById("sync-url");
        input.value = syncUrl() ? syncUrl().replace(/k=.*/, "k=••••") : "";
        document.getElementById("sync-save").addEventListener("click", () => {
            const v = input.value.trim();
            if (v.includes("••••") && syncUrl()) { sync(true); return; } // الرابط مربوط ومحجوب: مزامنة فقط
            if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec\?k=\w{8,}/.test(v)) { status("الرابط غير صحيح. انسخيه كاملًا من سجل التنفيذ، ويبدأ بـ https://script.google.com"); return; }
            if (v !== syncUrl()) put(BASE, "{}"); put(URL_KEY, v); input.value = v.replace(/k=.*/, "k=••••"); sync(true);
        });
        document.getElementById("sync-now").addEventListener("click", () => sync(false));
        document.getElementById("sync-off").addEventListener("click", () => { try { localStorage.removeItem(URL_KEY); } catch (e) {} input.value = ""; status("أُلغي الربط من هذا الجهاز"); });
    }
    status(statusText || "");
    sync(true);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) sync(false); });
})();

// ===== تخطيط الصفحة: ثمانية أقسام رئيسية =====
// ينقل الأقسام الموجودة كما هي (بمعرّفاتها ومستمعاتها وبياناتها) إلى ثمانية أقسام، ويُظهر القسم المختار فقط.
// لا يغيّر شريط الأسابيع ولا رابط المزامنة ولا أي بيانات. «سجل المنجزات» و«سجل أعمالي» السابق يبقيان في الصفحة مخفيين
// (مصدرين داخليين للترحيل والاستعادة)، ويُعرض محتواهما مرة واحدة في «سجل أعمالي».
(() => {
    const sections = document.getElementById("sections"), links = document.getElementById("section-links");
    if (!sections || !links || document.getElementById("p-home")) return;
    const PAGES = [
        { id: "p-home", label: "الرئيسية", parts: ["home-live", "now"], fold: "summary" },
        { id: "p-plan", label: "الخطة والبرامج", tabs: [["calendar", "التقويم والمواعيد"], ["programs", "البرامج"]] },
        { id: "p-work", label: "سجل أعمالي", parts: ["unified"] },
        { id: "p-cases", label: "متابعة الحالات (بدون أسماء)", parts: ["cases"] },
        { id: "p-eval", label: "تقييم الأداء الوظيفي", tabs: [["principal", "استمارة تقييم المديرة"], ["details", "عناصر السلم العشرة"], ["priorities", "أولويات المستوى 5"]] },
        { id: "p-external", label: "التقويم الخارجي", parts: ["external"] },
        { id: "p-library", label: "المكتبة الإرشادية", lead: true, tabs: [["myforms", "الاستبانات والنماذج"], ["kit", "الحقائب والملفات"], ["appendix", "الروابط والملحق"]] },
        { id: "p-settings", label: "الإعدادات", tabs: [["sync", "المزامنة بين أجهزتي"], ["share", "صفحات العرض"], ["import", "نقل بيانات اللوحة القديمة"]] },
    ];
    // روابط قديمة تُوجَّه إلى مكانها الجديد
    const ALIAS = { donelog: "unified", worklog: "unified", noor: "p-home" };
    const byId = id => document.getElementById(id);
    const archive = document.createElement("div");
    archive.id = "legacy-archive"; archive.hidden = true;
    ["donelog", "worklog"].forEach(id => { const s = byId(id); if (s) archive.append(s); });
    const pageEl = {};
    PAGES.forEach(P => {
        const page = document.createElement("section");
        page.className = "page"; page.id = P.id; page.setAttribute("aria-label", P.label); page.hidden = true;
        if (P.lead) {
            const lead = document.createElement("div");
            lead.className = "row-add page-lead";
            const forms = document.createElement("a");
            forms.className = "act"; forms.href = "./forms.html"; forms.textContent = "نماذجي ←";
            lead.append(forms);
            const hot = document.querySelector(".analysis-link");
            if (hot) { const a = hot.cloneNode(true); a.className = "act soft"; lead.append(a); }
            page.append(lead);
        }
        (P.parts || []).forEach(id => { const s = byId(id); if (s) page.append(s); });
        if (P.fold && byId(P.fold)) {
            const d = document.createElement("details");
            d.className = "section page-fold"; d.id = "summary-fold";
            d.innerHTML = '<summary><h2>الملخص التفصيلي (لقطة جدول المتابعة)</h2></summary>';
            d.append(byId(P.fold));
            page.append(d);
        }
        if (P.tabs) {
            const list = document.createElement("div");
            list.className = "tabs page-tabs"; list.setAttribute("role", "tablist"); list.setAttribute("aria-label", P.label);
            page.append(list);
            P.tabs.forEach(([id, name], i) => {
                const s = byId(id);
                if (!s) return;
                const b = document.createElement("button");
                b.type = "button"; b.id = "tab-" + id; b.setAttribute("role", "tab"); b.setAttribute("aria-controls", "panel-" + id);
                b.setAttribute("aria-selected", i ? "false" : "true"); b.tabIndex = i ? -1 : 0; b.textContent = name;
                list.append(b);
                const panel = document.createElement("div");
                panel.id = "panel-" + id; panel.setAttribute("role", "tabpanel"); panel.setAttribute("aria-labelledby", b.id); panel.hidden = !!i;
                if (s.tagName === "DETAILS") s.open = true;
                panel.append(s);
                page.append(panel);
            });
        }
        pageEl[P.id] = page;
    });
    // ما لم يُصنَّف (إن أُضيف قسم لاحقًا) يبقى ظاهرًا في الرئيسية ولا يضيع
    [...sections.children].forEach(s => { if (s.classList.contains("section")) pageEl["p-home"].append(s); });
    sections.append(...PAGES.map(P => pageEl[P.id]), archive);
    links.innerHTML = PAGES.map(P => `<a href="#${P.id}">${P.label}</a>`).join("");

    function selectTab(button, focus) {
        const list = button.closest('[role="tablist"]');
        list.querySelectorAll('[role="tab"]').forEach(b => {
            const on = b === button;
            b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1;
            byId(b.getAttribute("aria-controls")).hidden = !on;
        });
        if (focus) button.focus();
    }
    sections.addEventListener("click", e => {
        const b = e.target.closest('.page-tabs [role="tab"]');
        if (!b) return;
        selectTab(b);
        history.replaceState(null, "", "#" + b.getAttribute("aria-controls").slice(6));
    });
    sections.addEventListener("keydown", e => {
        const b = e.target.closest('.page-tabs [role="tab"]');
        if (!b) return;
        const all = [...b.parentElement.querySelectorAll('[role="tab"]')], i = all.indexOf(b);
        const n = { ArrowLeft: (i + 1) % all.length, ArrowRight: (i + all.length - 1) % all.length, Home: 0, End: all.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault(); selectTab(all[n], true);
    });

    function show(hash, scroll) {
        let id = decodeURIComponent(String(hash || "").replace(/^#/, ""));
        if (ALIAS[id]) id = ALIAS[id];
        if (id) window.tawjeehUni?.reveal?.(id);
        let el = id ? byId(id) : null;
        if (el && (el.closest("#legacy-archive") || !el.closest(".page"))) el = null;
        const page = el ? el.closest(".page") : pageEl["p-home"];
        PAGES.forEach(P => { pageEl[P.id].hidden = pageEl[P.id] !== page; });
        links.querySelectorAll("a").forEach(a => { if (a.hash === "#" + page.id) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
        const navTitle = document.querySelector("#navigation > summary");
        if (navTitle) navTitle.textContent = "أقسام الصفحة: " + page.getAttribute("aria-label");
        const panel = el?.closest('[role="tabpanel"]');
        if (panel) selectTab(byId(panel.getAttribute("aria-labelledby")));
        for (let d = el; d && d !== page; d = d.parentElement) if (d.tagName === "DETAILS") d.open = true;
        if (!scroll) return;
        if (el && el !== page && !el.matches('[role="tabpanel"] > .section')) el.scrollIntoView({ block: "start" });
        else {
            const nav = document.querySelector(".nav-band");
            if (nav && nav.getBoundingClientRect().top <= 0) page.scrollIntoView({ block: "start" });
        }
    }
    window.addEventListener("hashchange", () => show(location.hash, true));
    // الضغط على أسبوع في الشريط يعرض مهامه في الرئيسية (الشريط نفسه لا يتغير)
    const strip = byId("strip");
    const toHome = () => { if (pageEl["p-home"].hidden) { history.replaceState(null, "", "#p-home"); show("#p-home", false); } };
    strip?.addEventListener("click", toHome);
    strip?.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") toHome(); });
    const start = () => show(location.hash, !!location.hash);
    start();
    document.addEventListener("DOMContentLoaded", start, { once: true });
})();