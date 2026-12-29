"use strict";

// أدوات تفاعلية: برنامج الأسبوع وتذكيراته، حاسبة مؤشرات نور، وقوائم تجهيز الشواهد.
// كل ما يُدخل هنا يُحفظ في هذا المتصفح فقط (localStorage) ولا يُرسل إلى أي مكان.
(() => {
    const KEY = "tawjeeh1448.board.v1";
    const BLANK = { checks: {}, custom: {}, ev: {}, noor: { stu: "", vis: "", cas: "", pos: "", open: "" } };
    let S;
    function load() {
        S = structuredClone(BLANK);
        try {
            const saved = JSON.parse(localStorage.getItem(KEY) || "null");
            if (saved && typeof saved === "object") S = { ...S, ...saved, noor: { ...S.noor, ...(saved.noor || {}) } };
        } catch (e) { /* بيانات تالفة: نبدأ من جديد */ }
    }
    load();
    // يُحفظ فورًا، حتى لا تصل مزامنة من جهاز آخر بين التأشير والحفظ.
    function save() {
        try {
            localStorage.setItem(KEY, JSON.stringify(S));
            status("محفوظ في هذا الجهاز");
        } catch (e) { status("تعذر الحفظ في هذا المتصفح"); }
    }
    function status(text) { document.querySelectorAll(".board-save").forEach(el => { el.textContent = text; }); }

    const items = n => n === 1 ? "بند واحد" : n === 2 ? "بندان" : n >= 3 && n <= 10 ? n + " بنود" : n + " بندًا";

    // برنامج كل أسبوع حسب الخطة المختصرة (الأسابيع 8 و12 و13 من الخطة التشغيلية).
    const PROG = {
        1: "التهيئة الإرشادية والتكيف المدرسي", 2: "استكمال التهيئة وحصر الحالات",
        3: "تعزيز السلوك الإيجابي والمجلس الطلابي", 4: "الشراكة بين الأسرة والمدرسة",
        5: "رفق والوقاية من التنمر واليوم الوطني", 6: "الغياب والتأخر وتشخيص واقع السلوك",
        7: "الإرشاد وقت الأزمات والتوعية الصحية", 8: "الصحة النفسية والتوافق الاجتماعي",
        9: "الاستخدام الآمن للألعاب الإلكترونية والإنترنت", 10: "تنمية الدافعية ورفع المستوى التحصيلي",
        11: "رعاية المتفوقات والموهوبات", 12: "التوعية الصحية ومتابعة الحالات الصحية",
        13: "حقوق الطفل والوقاية من العنف", 14: "رعاية ودعم الفئات الخاصة",
        15: "التوجيه التعليمي والمهني", 16: "الشراكة الأسرية ومتابعة الغياب والتأخر",
        17: "رعاية المتأخرات دراسيًا والبرنامج الوقائي", 18: "البرنامج الوقائي: الاستذكار وخفض قلق الاختبار",
        19: "تكريم المتفوقات والمتحسنات والتقويم الختامي",
    };
    const EXTRA = {
        1: ["استقبال الطالبات الجدد وتنفيذ برنامج الأسبوع التمهيدي", "استمارة متابعة التهيئة الإرشادية"],
        2: ["حصر الحالات من ملاحظات المعلمات ونتائج العام الماضي", "فتح فهرس الحالات للعام"],
        3: ["تشكيل المجلس الطلابي وأول اجتماع", "حصر المتميزات سلوكيًا"],
        4: ["مجلس أولياء الأمور العام للفصل"],
        5: ["فعالية اليوم الوطني", "حصر حالات التنمر والإيذاء"],
        6: ["مراجعة إحالات متكررات الغياب من الوكيلة", "جلسة إرشاد جمعي للمتأخرات صباحيًا"],
        10: ["تطبيق مقياس الدافعية وحصر منخفضات الدافعية"],
        11: ["تحديث قائمة المتفوقات وتهنئة أولياء أمورهن"],
        13: ["مراجعة آلية البلاغ عن حالات الإيذاء مع الإدارة"],
        14: ["حصر الفئات الخاصة ولقاء المستفيدات (بلا أسماء هنا)", "التنسيق مع جهة مختصة"],
        15: ["نشاط مهني مناسب للابتدائي (ورشة أو يوم المهنة)", "رسالة لأولياء الأمور عن اكتشاف مهارات بناتهم"],
        16: ["تحديث بطاقة متابعة متكررات الغياب", "رسائل لأولياء أمور متكررات الغياب والتأخر", "قياس أثر بالأرقام: الغياب والتأخر قبل وبعد"],
        17: ["حصر المتأخرات دراسيًا من المعلمات", "خطة علاجية مشتركة مع المعلمات"],
        18: ["نشرة للأسرة عن تهيئة البنات للاختبارات"],
        19: ["قوائم التكريم والشهادات ودعوة أولياء الأمور", "التقرير الختامي للفصل مع الشواهد", "تدقيق السجلات ومراجعة اكتمال التوثيق في نور"],
    };
    const STD = p => [
        "حصة توجيه جمعي: " + p,
        "إذاعة صباحية عن " + p,
        "رسالة توعوية لأولياء الأمور عبر منصة مدرستي",
        "رصد البرنامج في نور (الفئة المستهدفة: جميع الطلبة)",
        "تقرير البرنامج وصور الشواهد (من صفحة نماذجي)",
    ];
    const CONT = [
        "استقبال الحالات والإحالات وتسجيلها",
        "متابعة الغياب والتأخر الصباحي",
        "رصد السلوك الإيجابي في نور",
        "تحديث الحالات قيد المعالجة في نور",
        "توثيق زيارات واتصالات أولياء الأمور في نور",
        "تسجيل ما نُفذ هذا الأسبوع في جدول المتابعة",
    ];
    const WEEKS = Object.keys(WEEK_LABEL).map(Number);
    let sel = CURRENT_WEEK;

    const groupsOf = w => [
        { g: "برنامج الأسبوع", items: STD(PROG[w]).concat(EXTRA[w] || []) },
        { g: "أعمال مستمرة", items: CONT },
        { g: "مستجدات", items: S.custom[w] || [], custom: true },
    ];
    // groupsOf بترتيبها ومفاتيحها القديمة لا تتغير: عليها تأشيرات محفوظة ومتزامنة، ويحتاجها استيراد اللوحة القديمة.
    // المعروض كله للتذكير ولا يدخل في النسبة: بنود البرنامج الخمسة بصياغة تناسبه، ثم EXTRA والمستجدات. والأعمال المستمرة في التذكير الدائم.
    // موضوع الحصة والإذاعة حين لا يصلح اسم الأسبوع عنوانًا أمام الطالبات.
    const TOPIC = {
        2: "التكيف المدرسي", 3: "السلوك الإيجابي", 4: "بر الوالدين والتعاون مع الأسرة", 5: "الرفق والوقاية من التنمر",
        6: "الانضباط والحضور المبكر", 7: "التصرف السليم وقت الأزمات والعادات الصحية", 11: "التميز وتنمية الموهبة", 12: "العادات الصحية",
        14: "تقبّل الاختلاف واحترام الآخرين", 16: "المواظبة على الحضور", 17: "تنظيم الوقت والاستذكار",
        18: "الاستذكار وخفض قلق الاختبار", 19: "الاجتهاد والتميز",
    };
    const FIRST = { 4: "لقاء أولياء الأمور: الشراكة بين الأسرة والمدرسة", 14: "جلسة فردية أو جمعية للمستفيدات: رعاية ودعم الفئات الخاصة" };
    // بالترتيب نفسه في STD، فتبقى التأشيرات القديمة على بنودها. الفئة المستهدفة من الخطة (programs.json).
    function programReminders(w) {
        const lines = STD(TOPIC[w] || PROG[w]);
        const targets = [...new Set(cardPrograms(w).map(p => DONE.targets?.get(p)).filter(Boolean))].join("؛ ");
        if (FIRST[w]) lines[0] = FIRST[w];
        // مؤشر التحقق في استمارة المديرة يشترط الرصد في نور على «جميع الطلبة»، فيبقى نص STD وتُذكر فئة الخطة بعده.
        if (targets) lines[3] += `، وفئة البرنامج في الخطة: ${targets}`;
        return lines;
    }
    const keyOf = (w, g, i) => w + "|" + g + "|" + i;
    const remindersOf = w => [
        ...programReminders(w).map((text, i) => ({ text, k: keyOf(w, "برنامج الأسبوع", i) })),
        ...(EXTRA[w] || []).map((text, i) => ({ text, k: keyOf(w, "برنامج الأسبوع", STD("").length + i) })),
        ...(S.custom[w] || []).map((text, i) => ({ text, k: keyOf(w, "مستجدات", "c" + i), del: i })),
    ];

    // ===== حالة برنامج الأسبوع: من «سجل أعمالي» نفسه، لا من التأشير =====
    // لم يُنفّذ أو معد = 0، منفذ بلا شاهد = 50، منفذ موثق = 100. إعداد التقرير وحده لا يُحسب تنفيذًا.
    const cardPrograms = w => (WEEK_PROGRAMS[w] || []).filter(p => p !== "P16");  // P16 تقويم داخلي بلا بطاقة
    // يُحسب التنفيذ في أسبوعه المخطط فقط: تاريخ التنفيذ (أو تاريخ أحد الفصول) يقع في الأسبوع نفسه.
    const PCT = { "معد": 0, "منفذ": 50, "قيد المراجعة": 100, "موثق": 100, "معتمد": 100 };
    const STATE = { "معد": "أُعدّ ولم يُنفّذ بعد", "منفذ": "منفذ، يحتاج شاهدًا", "موثق": "منفذ وموثق", "قيد المراجعة": "منفذ، قيد المراجعة", "معتمد": "معتمد (بإقرارك)" };
    function programState(p, w) {
        const works = (window.tawjeehWorks ? window.tawjeehWorks.list() : []).filter(u => u.program === p && (
            u.src === "rec" ? u.weeks.includes(w)
                : u.src === "done" && u.week === w && u.type !== "إذاعة"));
        const pct = u => u.src === "rec" && !u.evidenced ? Math.min(PCT[u.stage] || 0, 50) : PCT[u.stage] || 0;
        const best = works.sort((a, b) => pct(b) - pct(a) || (a.src === "rec" ? 0 : 1) - (b.src === "rec" ? 0 : 1))[0];
        return best ? { pct: pct(best), text: best.stage === "معتمد" && best.sent ? "معتمد من المديرة" : STATE[best.stage], work: best } : { pct: 0, text: "لم يُنفّذ بعد", work: null };
    }
    function weekPct(w) {
        const list = cardPrograms(w);
        return list.length ? Math.round(list.reduce((sum, p) => sum + programState(p, w).pct, 0) / list.length) : 0;
    }

    // ===== مهام الأسبوع (داخل «ماذا أعمل الآن») =====
    const tasksSection = document.getElementById("week-tasks");
    tasksSection.innerHTML = `
            <div class="week-picker">
                <button type="button" class="pick" data-step="-1" aria-label="الأسبوع السابق">→</button>
                <div class="week-name" aria-live="polite"></div>
                <button type="button" class="pick" data-step="1" aria-label="الأسبوع التالي">←</button>
            </div>
            <div class="meter" role="progressbar" aria-label="اكتمال برنامج الأسبوع" aria-valuemin="0" aria-valuemax="100"><i></i></div>
            <p class="week-progress caption"></p>
            <div class="week-programs panel"></div>
            <div class="task-list panel"></div>
            <div class="row-add">
                <input type="text" id="new-task" placeholder="أضيفي تذكيرًا لهذا الأسبوع" aria-label="تذكير جديد">
                <button type="button" class="act" id="add-task">إضافة</button>
            </div>
            <div class="row-add">
                <button type="button" class="act soft" id="copy-week">نسخ ملخص الأسبوع للجدول</button>
                <span class="board-save caption" role="status"></span>
            </div>
            <details class="panel week-always"><summary>تذكير دائم كل أسبوع (للقراءة فقط)</summary><ul>${CONT.map(text => `<li>${escapeHtml(text)}</li>`).join("")}</ul></details>`;

    // ===== شريط الأسابيع في رأس الصفحة =====
    const strip = document.getElementById("strip");
    // أسبوع «نُفذ»: كل برامجه نُفّذت، من بطاقاتها في سجل أعمالي أو من سجل المنجزات في الأسبوع نفسه (الإذاعات لا تكفي وحدها).
    const weekExecuted = w => cardPrograms(w).length > 0 && cardPrograms(w).every(p => programState(p, w).pct >= 50);
    function renderStrip() {
        strip.innerHTML = WEEKS.map(w => {
            const pct = weekPct(w);
            const ran = weekExecuted(w);
            const cls = ["wk", w === deviceWeek ? "cur" : "", deviceWeek && w < deviceWeek ? "done" : "", w === sel ? "sel" : "", ran ? "ran" : ""].join(" ");
            return `<button type="button" class="${cls}" role="listitem" data-w="${w}" aria-label="الأسبوع ${w}: ${escapeHtml(PROG[w])}، اكتمال برنامجه ${pct}٪${ran ? "، برنامجه نُفذ" : ""}"><span class="n">${w}${ran ? '<i class="tick" aria-hidden="true">✓</i>' : ""}</span><span class="p">${escapeHtml(PROG[w])}</span><span class="bar"><i style="width:${pct}%"></i></span></button>`;
        }).join("");
        document.getElementById("wk-num").textContent = sel;
        document.getElementById("wk-prog").textContent = PROG[sel];
        document.getElementById("wk-dates").textContent = WEEK_LABEL[sel] + (sel === deviceWeek ? " · الأسبوع الحالي" : "");
        // على الجوال الشريط يتمرر أفقيًا: نُظهر الأسبوع المختار في وسطه (دون تحريك الصفحة)
        const chosen = strip.querySelector(".wk.sel");
        if (chosen && strip.scrollWidth > strip.clientWidth) {
            const s = strip.getBoundingClientRect(), c = chosen.getBoundingClientRect();
            strip.scrollLeft += (c.left + c.width / 2) - (s.left + s.width / 2);
        }
    }
    strip.addEventListener("click", event => {
        const b = event.target.closest(".wk");
        if (!b) return;
        sel = Number(b.dataset.w);
        renderTasks();
        document.getElementById("agenda-tab-0")?.click();
        document.getElementById("now").scrollIntoView({ block: "start" });
    });

    function renderTasks() {
        const today = sel === deviceWeek ? " · الأسبوع الحالي" : "";
        tasksSection.querySelector(".week-name").innerHTML =
            `<strong>الأسبوع ${sel}: ${escapeHtml(PROG[sel])}${weekExecuted(sel) ? ' <span class="badge have">نُفذ</span>' : ""}</strong><small>${escapeHtml(WEEK_LABEL[sel])}${today}</small>`;
        tasksSection.querySelector('[data-step="-1"]').disabled = sel === WEEKS[0];
        tasksSection.querySelector('[data-step="1"]').disabled = sel === WEEKS[WEEKS.length - 1];
        tasksSection.querySelector(".week-programs").innerHTML = `<h3>برنامج الأسبوع</h3>` + cardPrograms(sel).map(p => {
            const s = programState(p, sel);
            // عمل محفوظ: يُفتح نفسه. ومن سجل المنجزات: يُحوَّل إلى بطاقة بمعرّفه، فلا يتكرر العمل في الحالتين.
            const href = s.work?.src === "rec" ? s.work.open : `./forms.html?program=${p}&week=${sel}#report`;
            return `<div class="week-program"><div class="row-title"><strong>${escapeHtml(DONE.programs.get(p) || PROG[sel])}</strong><span class="badge ${s.pct === 100 ? "have" : s.pct ? "need" : ""}">${escapeHtml(s.text)}</span></div>
                <a class="act" href="${escapeHtml(href)}"${s.work?.src === "done" ? ` data-convert="${escapeHtml(s.work.id)}"` : ""}>فتح بطاقة البرنامج</a></div>`;
        }).join("");
        const reminders = remindersOf(sel);
        tasksSection.querySelector(".task-list").innerHTML = `<h3>لا تنسي هذا الأسبوع</h3>` + (reminders.length
            ? `<p class="caption">للتذكير فقط، والتأشير اختياري ولا يدخل في النسبة.</p><ul class="checklist">${reminders.map((item, i) => {
                const on = !!S.checks[item.k], id = "task-" + sel + "-" + i;
                return `<li class="${on ? "on" : ""}"><input type="checkbox" id="${id}" data-k="${escapeHtml(item.k)}"${on ? " checked" : ""}>
                    <label for="${id}">${escapeHtml(item.text)}</label>
                    ${item.del !== undefined ? `<button type="button" class="del" data-del="${item.del}" aria-label="حذف التذكير: ${escapeHtml(item.text)}">×</button>` : ""}</li>`;
            }).join("")}</ul>` : `<p class="caption">لا مهام خاصة بهذا الأسبوع. أضيفي تذكيرًا إن احتجتِ.</p>`);
        const pct = weekPct(sel);
        const meter = tasksSection.querySelector(".meter");
        meter.setAttribute("aria-valuenow", pct);
        meter.querySelector("i").style.width = pct + "%";
        tasksSection.querySelector(".week-progress").textContent = `اكتمال البرنامج: ${pct}٪ (تُحسب من بطاقة البرنامج: التنفيذ 50٪ والشاهد 50٪)`;
        renderStrip();
    }
    tasksSection.addEventListener("click", event => {
        const convert = event.target.closest("[data-convert]");
        if (convert && window.tawjeehWorks?.convert(convert.dataset.convert)) { event.preventDefault(); return; }
        const step = event.target.closest("[data-step]");
        if (step) {
            const i = WEEKS.indexOf(sel) + Number(step.dataset.step);
            if (WEEKS[i]) { sel = WEEKS[i]; renderTasks(); }
            return;
        }
        const del = event.target.closest("[data-del]");
        if (del) {
            // حذف مهمة مستجدة: تُزاح علامات التأشير بعدها خطوة واحدة، فلا تُفقد علامات المهام الأخرى
            const list = S.custom[sel] || [];
            const removed = Number(del.dataset.del);
            const oldCount = list.length;
            list.splice(removed, 1);
            const ck = i => keyOf(sel, "مستجدات", "c" + i);
            for (let i = removed; i < oldCount; i++) {
                if (i + 1 < oldCount && S.checks[ck(i + 1)]) S.checks[ck(i)] = 1; else delete S.checks[ck(i)];
            }
            S.custom[sel] = list;
            renderTasks(); save();
        }
    });
    tasksSection.addEventListener("change", event => {
        const k = event.target.dataset.k;
        if (!k) return;
        if (event.target.checked) S.checks[k] = 1; else delete S.checks[k];
        const id = event.target.id;
        renderTasks(); save();
        document.getElementById(id)?.focus({ preventScroll: true });
    });
    function addTask() {
        const input = document.getElementById("new-task");
        const text = input.value.trim();
        if (!text) return;
        (S.custom[sel] = S.custom[sel] || []).push(text);
        input.value = "";
        renderTasks(); save();
    }
    document.getElementById("add-task").addEventListener("click", addTask);
    document.getElementById("new-task").addEventListener("keydown", event => { if (event.key === "Enter") addTask(); });
    document.getElementById("copy-week").addEventListener("click", async () => {
        const lines = ["الأسبوع " + sel + " (" + WEEK_LABEL[sel] + "): " + PROG[sel]];
        cardPrograms(sel).forEach(p => lines.push("برنامج: " + (DONE.programs.get(p) || PROG[sel]) + " — " + programState(p, sel).text));
        remindersOf(sel).forEach(item => lines.push((S.checks[item.k] ? "✓ نُفذ: " : "✗ لم يُنفذ: ") + item.text));
        try { await navigator.clipboard.writeText(lines.join("\n")); status("نُسخ الملخص، الصقيه في الجدول الأسبوعي"); }
        catch (e) { status("تعذر النسخ من هذا المتصفح"); }
    });

    // ===== قسم: حاسبة مؤشرات نور =====
    const noorSection = document.getElementById("noor-calc");
    const FIELDS = [["stu", "عدد الطالبات"], ["vis", "زيارات أولياء الأمور"], ["cas", "دراسات الحالة"], ["pos", "رصد السلوك الإيجابي"], ["open", "حالات قيد المعالجة"]];
    // القسم أُزيل من الواجهة؛ تبقى أرقام نور المحفوظة في S.noor كما هي وتُزامَن مع اللوحة.
    if (noorSection) noorSection.className = "noor-grid";
    if (noorSection) noorSection.innerHTML = `<div class="panel noor-meters"></div>
            <div class="panel"><div class="noor-inputs">${FIELDS.map(([k, label]) => `
                <div><label for="noor-${k}">${label}</label><input type="number" inputmode="numeric" min="0" id="noor-${k}" data-noor="${k}"></div>`).join("")}</div>
            <span class="board-save caption" role="status"></span></div>`;
    const TARGETS = [
        ["زيارات أولياء الأمور", "vis", 50, "تقارير > تقارير الإرشاد > سجل زيارات أولياء الأمور"],
        ["دراسات الحالة", "cas", 5, "تقارير > تقارير الطلاب > دراسة حالة الطالب"],
        ["رصد السلوك الإيجابي", "pos", 50, "تقارير > تقارير المتابعة > كشف المتابعة > الإيجابي (المستهدف من الفصل الثاني)"],
    ];
    function renderNoor() {
        if (!noorSection) return;
        const n = Number(S.noor.stu) || 0;
        let html = TARGETS.map(([title, k, target, path]) => {
            const v = Number(S.noor[k]) || 0;
            const pct = n ? v * 100 / n : 0;
            const ok = pct >= target;
            const need = Math.max(0, Math.ceil(target / 100 * n) - v);
            const note = !n ? "أدخلي عدد الطالبات" : ok ? "تحقق المستهدف" : "يتبقى " + need + " للوصول للمستهدف";
            return `<div class="noor-meter ${n ? (ok ? "ok" : "low") : ""}">
                <div class="row-title"><strong>${title}</strong><b>${n ? pct.toFixed(pct < 10 ? 1 : 0) + "٪" : "–"}</b></div>
                <div class="meter"><i style="width:${Math.min(100, pct)}%"></i><span class="target" style="inset-inline-start:${target}%" title="المستهدف ${target}٪"></span></div>
                <small>المستهدف ${target}٪ · ${note}</small></div>`;
        }).join("");
        const open = Number(S.noor.open) || 0;
        html += `<div class="noor-meter ${open ? "low" : "ok"}">
            <div class="row-title"><strong>حالات قيد المعالجة</strong><b>${open}</b></div>
            <small>المستهدف صفر · ${open ? "حدّثي هذه الحالات أو أغلقيها بناءً على نتيجة" : "لا حالات معلقة"}</small></div>`;
        noorSection.querySelector(".noor-meters").innerHTML = html;
    }
    if (noorSection) noorSection.querySelectorAll("[data-noor]").forEach(input => {
        input.value = S.noor[input.dataset.noor] ?? "";
        input.addEventListener("input", () => { S.noor[input.dataset.noor] = input.value; renderNoor(); save(); });
    });

    // ===== قوائم تجهيز الشواهد داخل بطاقات مؤشرات التقويم الخارجي =====
    const EV = {
        S1: ["تقرير برنامج رفق وصوره", "حصة أو إذاعة عن التنمر", "المشاركة في اليوم العالمي للتصدي للتنمر أو منع العنف", "رسالة أو نشرة لأولياء الأمور"],
        S2: ["التوعية بقواعد السلوك والمواظبة للطالبات", "نشر القواعد لأولياء الأمور عبر منصة مدرستي", "توقيع عقد الالتزام المدرسي"],
        S3: ["حصر المشكلات السلوكية", "نماذج التحويل من الوكيلة", "جلسات إرشاد جمعي للمتكررات", "خطط تعديل السلوك"],
        S4: ["محضر مجلس أولياء الأمور", "رسائل منصة مدرستي", "دعوات حفل التكريم", "توثيق الزيارات في نور"],
        S5: ["تقرير اليوم الوطني", "تقرير يوم التأسيس", "استبانة قصيرة للطالبات", "مشاركات الطالبات"],
        S6: ["نشرة مع الموجهة الصحية", "فعالية اليوم العالمي للصحة النفسية", "استبانة الوعي الصحي"],
        S7: ["الإحصائية الأسبوعية للغياب والتأخر", "الخطط العلاجية للمتكررات", "تكريم المنضبطات"],
    };
    const evCards = [];
    SCHOOL_IND.forEach((indicator, index) => {
        const list = EV[indicator.id];
        const card = document.querySelectorAll("#external details.card")[index];
        if (!list || !card) return;
        const box = document.createElement("div");
        box.className = "ev-check";
        card.querySelector(".card-body").prepend(box);
        const linked = document.createElement("div");
        linked.className = "ev-linked";
        card.querySelector(".card-body").prepend(linked);
        const done = document.createElement("div");
        done.className = "ev-done";
        card.querySelector(".card-body").prepend(done);
        evCards.push({ id: indicator.id, list, box, card, linked, done });
    });
    function renderEv() {
        evCards.forEach(({ id, list, box, card }) => {
            const done = list.filter((_, j) => S.ev[id + "_" + j]).length;
            box.innerHTML = `<strong>شواهد أجهزها لهذا المؤشر (${done} من ${list.length})</strong>
                <ul class="checklist">${list.map((text, j) => {
                    const k = id + "_" + j, on = !!S.ev[k];
                    return `<li class="${on ? "on" : ""}"><input type="checkbox" id="ev-${k}" data-ev="${k}"${on ? " checked" : ""}><label for="ev-${k}">${escapeHtml(text)}</label></li>`;
                }).join("")}</ul><span class="board-save caption" role="status"></span>`;
            let badge = card.querySelector(".badge.ev-count");
            if (!badge) {
                badge = document.createElement("span");
                card.querySelector(".badges").append(badge);
            }
            badge.className = "badge ev-count " + (done === list.length ? "have" : "");
            badge.textContent = "جهّزتُ " + done + "/" + list.length;
        });
    }
    // ===== شواهد «نماذجي» المرتبطة بالمؤشر: تُقرأ من مفتاح مشترك تكتبه صفحة forms.js =====
    const LINKS_KEY = "tawjeeh1448.evlinks.v1";
    const KIND_LABEL = { report: "تقرير", poster: "إعلان" };
    function readLinks() {
        try {
            const value = JSON.parse(localStorage.getItem(LINKS_KEY) || "{}");
            return value && typeof value === "object" && !Array.isArray(value) ? value : {};
        } catch (e) { return {}; }
    }
    function dateText(value) {
        const d = new Date(value + "T12:00:00");
        return Number.isNaN(d.getTime()) ? "" : new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long", year: "numeric" }).format(d);
    }
    function renderLinked() {
        const entries = Object.values(readLinks()).filter(record => record && Array.isArray(record.ids));
        evCards.forEach(({ id, linked, card }) => {
            const mine = entries.filter(record => record.ids.includes(id)).sort((a, c) => (c.saved || 0) - (a.saved || 0));
            linked.innerHTML = mine.length
                ? `<strong>شواهد من «نماذجي» مرتبطة بهذا المؤشر (${mine.length})</strong>
                    <ul class="checklist linked-list">${mine.map(record => `<li><span class="linked-mark" aria-hidden="true">✓</span><span>${escapeHtml(record.title || record.program || "شاهد")}
                        <small>${escapeHtml((KIND_LABEL[record.kind] || "شاهد") + (record.program && record.program !== record.title ? " · " + record.program : "") + (record.date ? " · " + dateText(record.date) : "") + (record.auto === false ? " · اخترتِه يدويًا" : " · صُنِّف تلقائيًا"))}</small></span></li>`).join("")}</ul>
                    <a class="linked-open" href="./forms.html#evidence">فتح «شواهدي» لتغيير التصنيف أو الحذف</a>`
                : `<strong>شواهد من «نماذجي»: لا شواهد مرتبطة بعد</strong>
                    <p class="caption">كل تقرير أو إعلان تحفظينه في «نماذجي» يُصنَّف هنا تلقائيًا تحت المؤشر الأنسب.</p>`;
            linked.classList.toggle("has", mine.length > 0);
            let badge = card.querySelector(".badge.ev-linked-count");
            if (!badge) {
                badge = document.createElement("span");
                card.querySelector(".badges").append(badge);
            }
            badge.className = "badge ev-linked-count " + (mine.length ? "have" : "");
            badge.textContent = "من نماذجي: " + mine.length;
        });
    }
    // ===== منجزات المساعدات (done-log.json) لكل مؤشر =====
    function renderDone() {
        evCards.forEach(({ id, done, card }) => {
            const mine = doneEntriesFor(id);
            done.innerHTML = mine.length
                ? `<strong>منجزات مسجَّلة لهذا المؤشر (${mine.length})</strong>
                    <ul class="checklist linked-list">${mine.map(e => `<li><span class="linked-mark" aria-hidden="true">✓</span><span>${escapeHtml(e.title)} <span class="badge have">نُفذ</span>
                        <small>منفَّذ — من ${escapeHtml(e.source || "المساعدات")}${e.type ? " · " + escapeHtml(e.type) : ""} · ${escapeHtml(dateText(e.date))}${e.program ? " · " + escapeHtml(DONE.programs.get(e.program) || e.program) : ""}${e.note ? " · " + escapeHtml(e.note) : ""}</small></span></li>`).join("")}</ul>`
                : `<strong>منجزات مسجَّلة لهذا المؤشر: لا شيء بعد</strong>
                    <p class="caption">ما تنفّذه المساعدات (المستشارة النفسية، بوت التوجيه الطلابي، المخرج) يظهر هنا تلقائيًا بعد إضافته إلى سجل المنجزات.</p>`;
            done.classList.toggle("has", mine.length > 0);
            let badge = card.querySelector(".badge.ev-done-count");
            if (!badge) {
                badge = document.createElement("span");
                card.querySelector(".badges").append(badge);
            }
            badge.className = "badge ev-done-count " + (mine.length ? "have" : "");
            badge.textContent = "منفَّذ: " + mine.length;
        });
    }
    window.addEventListener("donelog", () => { renderDone(); renderTasks(); });
    window.addEventListener("tawjeeh-works", renderTasks);  // تغيّر «سجل أعمالي»: تتحدث حالة البرامج والشريط
    // وصلت بيانات من جهاز آخر أو تبويب آخر: تُقرأ من جديد حتى لا يمسحها الحفظ التالي من هذه الصفحة.
    const refresh = () => { load(); renderTasks(); renderNoor(); renderEv(); renderLinked(); };
    window.addEventListener("tawjeeh-synced", refresh);
    window.addEventListener("storage", event => { if (!event.key || event.key === KEY) refresh(); else if (event.key === LINKS_KEY) renderLinked(); });
    window.addEventListener("pageshow", renderLinked);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) renderLinked(); });

    document.getElementById("external").addEventListener("change", event => {
        const k = event.target.dataset.ev;
        if (!k) return;
        if (event.target.checked) S.ev[k] = 1; else delete S.ev[k];
        renderEv(); save();
    });

    // ===== ليست من مهام الموجهة (في الملحق) =====
    const notMine = ["متابعة الجدول المدرسي", "وضع جداول الاختبارات", "أخذ الغياب اليومي", "مراقبة اللجان والاختبارات",
        "تطبيق عقوبات المخالفات السلوكية", "استقبال جميع أولياء الأمور", "البقاء للمناوبة يوميًا", "الاحتفاظ بملفات اللجان ومتابعتها"];
    const appendixBody = document.querySelector("#appendix .section-body");
    appendixBody.insertAdjacentHTML("beforeend",
        `<h3>أعمال ليست من مهام الموجهة الطلابية</h3><p class="caption">بحسب الملف الاسترشادي. ما يخص عملها يُحوَّل إليها بالنماذج المعتمدة.</p>${list(notMine)}`);

    // ===== استيراد بيانات «لوحة الموجهة الطلابية» القديمة (تُستدعى من legacy.js) =====
    // أسابيع اللوحة القديمة متصلة بلا إجازة الخريف، فالأسبوع 14 القديم يقع في الإجازة، وما بعده يتأخر أسبوعًا.
    const oldToSite = w => Math.min(19, w <= 13 ? w : w - 1);
    window.tawjeehBoard = {
        importOld(p) {
            const out = { tasks: 0, custom: 0, ev: 0, evMissed: [], noor: false };
            (p.done || []).forEach(t => {
                const w = oldToSite(+t.w);
                if (!PROG[w]) return;
                const groups = groupsOf(w);
                let key = null;
                groups.forEach(G => G.items.forEach((text, i) => {
                    if (!key && text === t.text) key = keyOf(w, G.g, G.custom ? "c" + i : i);
                }));
                if (!key && !t.custom && t.i < 5 && (t.g === "برنامج الأسبوع" || t.g === "أعمال مستمرة")) key = keyOf(w, t.g, t.i);
                if (!key) {
                    const list = S.custom[w] = S.custom[w] || [];
                    let i = list.indexOf(t.text);
                    if (i < 0) { list.push(t.text); i = list.length - 1; out.custom++; }
                    key = keyOf(w, "مستجدات", "c" + i);
                }
                if (!S.checks[key]) { S.checks[key] = 1; out.tasks++; }
            });
            (p.custom || []).forEach(t => {
                const w = oldToSite(+t.w);
                if (!PROG[w]) return;
                const list = S.custom[w] = S.custom[w] || [];
                if (!list.includes(t.text)) { list.push(t.text); out.custom++; }
            });
            (p.ev || []).forEach(text => {
                let hit = null;
                Object.entries(EV).forEach(([id, list]) => { const j = list.indexOf(text); if (!hit && j >= 0) hit = id + "_" + j; });
                if (hit) { if (!S.ev[hit]) { S.ev[hit] = 1; out.ev++; } } else out.evMissed.push(text);
            });
            const n = p.noor || {};
            if (["stu", "vis", "cas", "pos", "open"].some(k => n[k] !== undefined && n[k] !== "")) {
                ["stu", "vis", "cas", "pos", "open"].forEach(k => { if (n[k] !== undefined && n[k] !== "") S.noor[k] = String(n[k]); });
                out.noor = true;
            }
            localStorage.setItem(KEY, JSON.stringify(S));
            return out;
        },
    };

    renderTasks();
    renderNoor();
    renderEv();
    renderLinked();
    renderDone();
    status("محفوظ في هذا الجهاز");
})();
