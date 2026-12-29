"use strict";

const school = "الابتدائية العاشرة بالرس";
const year = "1448هـ";
const other = "أخرى";
const methods = ["محاضرة", "ورشة", "مسابقة", "إذاعة مدرسية", "جلسة جمعية", "جلسة فردية",
    "لقاء أولياء أمور", "مطويات ونشرات", "عرض مرئي", "لوحة جدارية", "رسالة عبر منصة مدرستي", other];
const procedures = ["مقابلة الطالبة", "التواصل مع ولي الأمر", "ملاحظة صفية", "جلسة إرشادية",
    "التنسيق مع المعلمة", "متابعة الحضور", "خطة علاجية", other];
const outcomeBank = ["تفاعل الطالبات مع البرنامج بشكل إيجابي", "اكتسبت الطالبات معلومات ومهارات جديدة",
    "تحقق الهدف من البرنامج بدرجة عالية", "رفع مستوى الوعي لدى الطالبات", "شاركت المعلمات والأسرة في دعم البرنامج"];
const recommendationBank = ["تكرار البرنامج في الفصل القادم", "توسيع الفئة المستهدفة",
    "متابعة أثر البرنامج بعد أسبوعين", "إشراك الأسرة بشكل أكبر", "توثيق الشواهد في السجل"];
const posterSizes = { feed: [1080, 1350], story: [1080, 1920], a4: [2480, 3508] };

function selectablePrograms(data) {
    return data.programs.filter(program => program.kind !== "internal-evaluation");
}

function shortenGoal(goal = "") {
    const words = goal.trim().replace(/\s+/g, " ");
    if (words.length <= 70) return words;
    const clause = words.split(/[،؛,.]/u)[0].trim();
    if (clause.length >= 20 && clause.length <= 70) return clause;
    const prefix = words.slice(0, 69);
    const space = prefix.lastIndexOf(" ");
    return (space >= 20 ? prefix.slice(0, space) : prefix) + "…";
}

function today() {
    const now = new Date();
    return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
        .map(part => String(part).padStart(2, "0")).join("-");
}

const weekdayFormat = new Intl.DateTimeFormat("ar-SA", { weekday: "long" });
const hijriFormat = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {
    day: "numeric", month: "long", year: "numeric",
});
const gregorianFormat = new Intl.DateTimeFormat("ar-SA-u-ca-gregory", {
    day: "numeric", month: "long", year: "numeric",
});
const arabicNumber = new Intl.NumberFormat("ar", { numberingSystem: "arab", useGrouping: false });
const arabicMinute = new Intl.NumberFormat("ar", { numberingSystem: "arab", minimumIntegerDigits: 2 });

function dateParts(value) {
    const date = new Date(value + "T12:00:00");
    if (Number.isNaN(date.getTime())) return [];
    return [weekdayFormat.format(date), gregorianFormat.format(date), hijriFormat.format(date)];
}

function formatTime(value) {
    if (!value) return "";
    const [hour, minute] = value.split(":").map(Number);
    return arabicNumber.format(hour % 12 || 12) + ":" + arabicMinute.format(minute) + (hour < 12 ? " ص" : " م");
}

function withOther(values, description) {
    return values.map(value => value === other && description.trim() ? description.trim() : value);
}

function make(tag, content) {
    const node = document.createElement(tag);
    if (content !== undefined) node.textContent = content;
    return node;
}

function debounce(callback, delay) {
    let timer;
    function flush() {
        if (timer === undefined) return;
        cancel();
        callback();
    }
    function cancel() {
        clearTimeout(timer);
        timer = undefined;
    }
    return {
        schedule() {
            cancel();
            timer = setTimeout(flush, delay);
        },
        cancel,
        flush,
    };
}

const panels = {
    report: document.getElementById("report"),
    referral: document.getElementById("referral"),
    poster: document.getElementById("poster"),
    evidence: document.getElementById("evidence"),
};
const dateDescriptions = {
    report: document.getElementById("report-date"),
    referral: document.getElementById("referral-date"),
    poster: document.getElementById("poster-date"),
};
const tabs = [...document.querySelectorAll('[role="tab"]')];
const forms = Object.fromEntries(Object.entries(panels).filter(([name]) => name !== "evidence").map(([name, panel]) => [name, panel.querySelector("form")]));
const procedureGroup = document.getElementById("procedures");
const draftKeys = { report: "tawjeeh1448.reportDraft", poster: "tawjeeh1448.posterDraft" };
const paper = {
    report: document.getElementById("report-paper"),
    referral: document.getElementById("referral-paper"),
};

let activeTab = "report";
let programs = new Map();
const pendingPrograms = {};

function activateTab(name) {
    activeTab = Object.prototype.hasOwnProperty.call(panels, name) ? name : "report";
    tabs.forEach(tab => {
        const selected = tab.getAttribute("aria-controls") === activeTab;
        tab.setAttribute("aria-selected", selected);
        tab.tabIndex = selected ? 0 : -1;
        panels[tab.getAttribute("aria-controls")].hidden = !selected;
    });
    document.body.dataset.print = activeTab;
    if (activeTab === "poster") drawPoster();
    if (activeTab === "evidence") renderEvidence();
}

function selectTab(tab) {
    const name = tab.getAttribute("aria-controls");
    if (location.hash !== "#" + name) history.pushState(null, "", "#" + name);
    activateTab(name);
}

tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", event => {
        const destination = {
            ArrowLeft: (index + 1) % tabs.length,
            ArrowRight: (index + tabs.length - 1) % tabs.length,
            Home: 0,
            End: tabs.length - 1,
        }[event.key];
        if (destination === undefined) return;
        event.preventDefault();
        selectTab(tabs[destination]);
        tabs[destination].focus();
    });
});
window.addEventListener("hashchange", () => activateTab(location.hash.slice(1)));

function markInput(value, checked) {
    const input = make("input");
    input.type = "checkbox";
    input.value = value;
    input.checked = checked;
    return input;
}

function renderChoices(group, values, checked = []) {
    group.replaceChildren(...values.map(value => {
        const label = make("label");
        label.className = "choice";
        label.append(markInput(value, checked.includes(value)), document.createTextNode(value));
        return label;
    }));
}

function checkedValues(group) {
    return [...group.querySelectorAll("input:checked")].map(input => input.value);
}

function setFields(form, fields) {
    for (const [name, value] of Object.entries(fields)) {
        const control = form.elements.namedItem(name);
        if (control && typeof value === "string") control.value = value;
    }
}

function readFields(form) {
    const entries = [...form.elements].filter(control => control.name && control.type !== "radio")
        .map(control => [control.name, control.value]);
    if (form.elements.template) entries.push(["template", form.elements.template.value]);
    return Object.fromEntries(entries);
}

function readDraft(name) {
    try {
        return JSON.parse(localStorage.getItem(draftKeys[name]));
    } catch {
        return null;
    }
}

function saveDraft(name) {
    if (name === "report") { saveCardDraft(); return; }
    const state = { fields: readFields(forms[name]) };
    state.fields.program = pendingPrograms[name] || state.fields.program;
    try {
        localStorage.setItem(draftKeys[name], JSON.stringify(state));
    } catch {
        // Editing and printing still work when browser storage is unavailable.
    }
}

const draftTimers = {
    report: debounce(() => saveDraft("report"), 250),
    poster: debounce(() => saveDraft("poster"), 250),
};

function restoreDraft(name) {
    const state = readDraft(name);
    if (!state?.fields) return;
    const { program, ...fields } = state.fields;
    pendingPrograms[name] = program;
    setFields(forms[name], fields);
}

async function loadPrograms() {
    try {
        const response = await fetch("./programs.json");
        if (!response.ok) throw new Error("Program library failed to load");
        programs = new Map(selectablePrograms(await response.json()).map(program => [program.id, program]));
        for (const name of ["report", "poster"]) {
            const select = forms[name].elements.program;
            const selected = pendingPrograms[name];
            delete pendingPrograms[name];
            select.replaceChildren(new Option("اختاري من قائمة البرامج", ""));
            for (const program of programs.values()) select.add(new Option(program.name, program.id));
            select.value = programs.has(selected) ? selected : "";
            select.disabled = false;
        }
    } catch {
        document.getElementById("library-error").hidden = false;
        programSelect.disabled = false;
    }
    programSelect.add(new Option("برنامج آخر أكتبه بنفسي", "other"));
}

function applyProgram(name) {
    if (name === "report") { changeProgram(); return; }
    const form = forms[name];
    const program = programs.get(form.elements.program.value);
    setFields(form, {
        title: program?.name || "",
        tagline: shortenGoal(program?.general_goal),
        target: program?.target_group || "",
    });
}

function updateHelpers(name) {
    const fields = forms[name].elements;
    const [weekday, , hijri] = dateParts(fields.date.value);
    dateDescriptions[name].textContent = [weekday, hijri].filter(Boolean).join(" · ");
    if (name === "referral") {
        fields.otherReason.closest("label").hidden = fields.reason.value !== other;
        fields.otherRecipient.closest("label").hidden = fields.recipient.value !== other;
        fields.otherProcedure.closest("label").hidden = !checkedValues(procedureGroup).includes(other);
    }
}

// ===== بطاقة البرنامج: مكان واحد للاختيارات والفصول والشواهد =====
// لا شيء مؤشّر مسبقًا: خيارات الخطة تُعرض أولًا بعلامة «من الخطة»، والموجهة وحدها تختار.
const uniqueTexts = values => [...new Set((values || []).map(value => String(value || "").trim()).filter(Boolean))];
const ALL_CLASSES = "كل التنفيذ";
const NO_CLASS = "بدون تحديد الفصل";
const MAX_PHOTOS = 8;
const CARD_LISTS = [
    { key: "domains", title: "المجال", plan: p => p.domain, bank: ["تربوي", "وقائي", "نفسي", "اجتماعي", "صحي", "مهني"] },
    { key: "targets", title: "الفئة المستهدفة", plan: p => [p.target_group], bank: ["جميع الطالبات", "طالبات الصف الرابع", "طالبات الصف الخامس", "طالبات الصف السادس",
        "المتأخرات دراسيًا", "المتفوقات والموهوبات", "متكررات الغياب والتأخر", "الطالبات المستجدات", "الفئات الخاصة", "أولياء الأمور", "المعلمات"] },
    { key: "methods", title: "أساليب التنفيذ", plan: p => p.suggested_methods, bank: methods.filter(value => value !== other) },
    { key: "objectives", title: "الأهداف", plan: p => p.objectives_missing ? [] : [...(p.objectives || []), ...(p.official_objectives || [])], bank: [] },
    { key: "outcomes", title: "النتائج", plan: p => p.suggested_outcomes, bank: outcomeBank },
    { key: "recommendations", title: "التوصيات", plan: p => p.suggested_recommendations, bank: recommendationBank },
];
const CLASS_KEY = "tawjeeh1448.classNames";
const DEFAULT_CLASSES = ["رابع 1", "رابع 2", "خامس 1", "خامس 2", "سادس 1", "سادس 2", "المدرسة كلها", "أولياء الأمور"];
const programSelect = forms.report.elements.program;
const titleField = forms.report.elements.programTitle;
const titleBox = document.getElementById("title-box");
const cardLists = document.getElementById("card-lists");
const classRows = document.getElementById("class-rows");
const classNamesBox = document.getElementById("class-names");
const linkList = document.getElementById("evidence-links");
const linkInput = document.getElementById("evidence-link");
const linkError = document.getElementById("evidence-link-error");
const evidenceFor = document.getElementById("evidence-for");
const photoInput = document.getElementById("photo-input");
const photoList = document.getElementById("photo-list");
const photoStatus = document.getElementById("photo-status");
let photos = [];
let photosLoading = false;
let currentKey = "";             // البرنامج المختار في البطاقة الآن: لكل برنامج مسودته
let chosen = {};                 // اختيارات كل قائمة
let classState = new Map();      // اسم الفصل ← { on, date, count }
let evidenceLinks = [];          // [{ url, for }]

function readClassNames() {
    try {
        const saved = JSON.parse(localStorage.getItem(CLASS_KEY));
        if (Array.isArray(saved) && uniqueTexts(saved).length) return uniqueTexts(saved);
    } catch { /* القائمة الأصلية */ }
    return DEFAULT_CLASSES;
}
const doneClasses = () => [...classState].filter(([, row]) => row.on).map(([name, row]) => ({ name, date: row.date, count: row.count }));

function cardChanged() {
    renderCardSummary();
    linkMap.hidden = true;  // خريطة الربط تُفتح من جديد بعد أي تغيير حتى تطابق ما سيُحفظ
    draftTimers.report.schedule();
}
function renderCardSummary() {
    const done = doneClasses();
    const total = done.reduce((sum, row) => sum + (Number(row.count) || 0), 0);
    const evidenceCount = photos.length + remotePhotos.length + evidenceLinks.length;
    const text = document.getElementById("card-sum"), stage = document.getElementById("card-stage");
    text.textContent = currentKey ? `الفصول: ${done.length} · المستفيدات: ${total} · الشواهد: ${evidenceCount}` : "ابدئي باختيار البرنامج";
    stage.hidden = !currentKey;
    stage.textContent = !done.length ? "معد، لم يُنفّذ" : evidenceCount ? "منفذ وموثق" : "منفذ، يحتاج شاهدًا";
    stage.dataset.stage = !done.length ? "ready" : evidenceCount ? "have" : "need";
}

function renderCardList(list) {
    const { key, title } = list;
    const program = programs.get(currentKey) || {};
    const plan = uniqueTexts(list.plan(program));
    const options = uniqueTexts([...plan, ...list.bank, ...chosen[key]]);
    const box = make("fieldset");
    box.className = "wide";
    const count = make("p");
    count.className = "caption";
    count.setAttribute("aria-live", "polite");
    const updateCount = () => { count.textContent = chosen[key].size ? "اخترتِ " + arabicNumber.format(chosen[key].size) : "لم تختاري شيئًا بعد"; };
    const chips = make("div");
    chips.className = "chips";
    const addChip = text => {
        const label = make("label");
        label.className = "chip";
        const input = markInput(text, chosen[key].has(text));
        input.addEventListener("input", () => {
            if (input.checked) chosen[key].add(text); else chosen[key].delete(text);
            updateCount();
            cardChanged();
        });
        label.append(input, make("span", text));
        if (plan.includes(text)) {
            const tag = make("small", "من الخطة");
            tag.className = "plan-tag";
            label.append(tag);
        }
        chips.append(label);
    };
    options.forEach(addChip);
    const row = make("div");
    row.className = "own-option";
    const field = make("input");
    field.type = "text";
    field.placeholder = "خيار آخر أكتبه بنفسي";
    field.setAttribute("aria-label", "خيار آخر في " + title);
    const add = make("button", "إضافة");
    add.type = "button";
    const note = make("p");
    note.className = "field-error";
    note.setAttribute("role", "status");
    const addOwn = () => {
        const text = field.value.trim();
        if (!text) { note.textContent = "اكتبي الخيار أولًا."; field.focus(); return; }
        if (options.includes(text)) { note.textContent = "هذا الخيار موجود في القائمة."; return; }
        options.push(text);
        chosen[key].add(text);
        addChip(text);
        field.value = "";
        note.textContent = "";
        updateCount();
        cardChanged();
    };
    add.addEventListener("click", addOwn);
    field.addEventListener("input", () => { note.textContent = ""; });
    field.addEventListener("keydown", event => { if (event.key === "Enter") { event.preventDefault(); addOwn(); } });
    row.append(field, add);
    updateCount();
    box.append(make("legend", title), count, chips, row, note);
    return box;
}
const renderCardLists = () => cardLists.replaceChildren(...CARD_LISTS.map(renderCardList));

function renderClassRows() {
    classRows.replaceChildren(...[...classState].map(([name, row]) => {
        const line = make("div");
        line.className = "class-row";
        const label = make("label");
        label.className = "choice";
        const box = markInput(name, row.on);
        label.append(box, make("span", name));
        const date = make("input");
        date.type = "date";
        date.max = today();
        date.value = row.date;
        date.setAttribute("aria-label", "تاريخ التنفيذ: " + name);
        const count = make("input");
        count.type = "number";
        count.min = 1;
        count.step = 1;
        count.inputMode = "numeric";
        count.placeholder = "عدد المستفيدات";
        count.value = row.count;
        count.setAttribute("aria-label", "عدد المستفيدات: " + name);
        const show = () => { date.hidden = count.hidden = !row.on; };
        box.addEventListener("input", () => { row.on = box.checked; show(); renderEvidenceFor(); cardChanged(); });
        date.addEventListener("input", () => { row.date = date.value; cardChanged(); });
        count.addEventListener("input", () => { row.count = count.value; cardChanged(); });
        show();
        line.append(label, date, count);
        return line;
    }));
}
function setClasses(classes) {
    classState = new Map(uniqueTexts([...readClassNames(), ...classes.map(row => row.name)]).map(name => {
        const row = classes.find(item => item.name === name);
        return [name, { on: Boolean(row), date: row?.date || "", count: String(row?.count ?? "") }];
    }));
    classNamesBox.value = readClassNames().join("\n");
    renderClassRows();
    renderEvidenceFor();
}
document.getElementById("class-names-save").addEventListener("click", () => {
    const names = uniqueTexts(classNamesBox.value.split("\n"));
    const status = document.getElementById("class-names-status");
    if (!names.length) { status.textContent = "اكتبي فصلًا واحدًا على الأقل."; return; }
    try { localStorage.setItem(CLASS_KEY, JSON.stringify(names)); } catch { status.textContent = "تعذّر حفظ القائمة في هذا المتصفح."; return; }
    setClasses(doneClasses());
    cardChanged();
    status.textContent = "حُفظت قائمة الفصول في هذا الجهاز. الفصول المؤشّرة في هذه البطاقة باقية.";
});

const evidenceTargets = () => [ALL_CLASSES, ...doneClasses().map(row => row.name)];
function targetOptions(select, value) {
    select.replaceChildren(...uniqueTexts([...evidenceTargets(), value]).map(name => new Option(name, name)));
    select.value = value;
}
function renderEvidenceFor() {
    targetOptions(evidenceFor, evidenceTargets().includes(evidenceFor.value) ? evidenceFor.value : ALL_CLASSES);
    renderPhotos();
    renderEvidenceLinks();
}
function targetPicker(item, label) {
    const select = make("select");
    select.setAttribute("aria-label", label + " يخص");
    targetOptions(select, item.for || ALL_CLASSES);
    select.addEventListener("input", () => { item.for = select.value; cardChanged(); });
    return select;
}
function renderEvidenceLinks() {
    linkList.replaceChildren(...evidenceLinks.map((item, index) => {
        const li = make("li");
        const link = make("a", item.url);
        link.href = item.url;
        link.target = "_blank";
        link.rel = "noopener";
        const remove = make("button", "إزالة");
        remove.type = "button";
        remove.setAttribute("aria-label", "إزالة الرابط " + arabicNumber.format(index + 1));
        remove.addEventListener("click", () => { evidenceLinks.splice(index, 1); renderEvidenceLinks(); cardChanged(); linkInput.focus(); });
        li.append(link, targetPicker(item, "الرابط"), remove);
        return li;
    }));
}
function addEvidenceLink() {
    const url = linkInput.value.trim();
    let valid = false;
    try { valid = new URL(url).protocol === "https:"; } catch { valid = false; }
    if (!valid) { linkError.textContent = "الصقي رابطًا كاملًا يبدأ بـ https://"; linkInput.focus(); return false; }
    if (evidenceLinks.some(item => item.url === url)) { linkError.textContent = "هذا الرابط مضاف من قبل."; return false; }
    evidenceLinks.push({ url, for: evidenceFor.value });
    linkInput.value = "";
    linkError.textContent = "";
    renderEvidenceLinks();
    cardChanged();
    return true;
}
document.getElementById("evidence-link-add").addEventListener("click", addEvidenceLink);
linkInput.addEventListener("input", () => { linkError.textContent = ""; });
linkInput.addEventListener("keydown", event => { if (event.key === "Enter") { event.preventDefault(); addEvidenceLink(); } });

function photoImage(photo, number) {
    const img = make("img");
    img.src = photo.url;
    img.alt = "صورة التنفيذ " + arabicNumber.format(number);
    return img;
}
function renderPhotos() {
    photoList.replaceChildren(...photos.filter(photo => photo.url).map((photo, index) => {
        const figure = make("figure");
        const remove = make("button", "إزالة الصورة");
        remove.type = "button";
        remove.setAttribute("aria-label", "إزالة صورة التنفيذ " + arabicNumber.format(index + 1));
        remove.addEventListener("click", () => {
            photos = photos.filter(item => item !== photo);
            photoStatus.textContent = "";
            renderPhotos();
            cardChanged();
            (photoList.querySelectorAll("button")[index] || photoInput).focus();
        });
        figure.append(photoImage(photo, index + 1), targetPicker(photo, "الصورة " + arabicNumber.format(index + 1)), remove);
        return figure;
    }));
}
// تُصغَّر الصورة الكبيرة قبل الحفظ حتى لا تثقل التقرير ولا مساحة الجهاز.
async function readPhoto(file) {
    const source = URL.createObjectURL(file);
    try {
        const image = new Image();
        await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = reject; image.src = source; });
        const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = make("canvas");
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d");
        context.fillStyle = "#fff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL("image/jpeg", 0.86);
    } finally { URL.revokeObjectURL(source); }
}
photoInput.addEventListener("change", async () => {
    const files = [...photoInput.files];
    photoInput.value = "";
    const images = files.filter(file => !file.type || file.type.startsWith("image/"));
    const available = Math.max(0, MAX_PHOTOS - photos.length - remotePhotos.length);
    const notes = [];
    if (images.length > available) notes.push("يمكن إضافة ثماني صور فقط.");
    if (images.length !== files.length) notes.push("اختاري ملفات صور.");
    photoStatus.textContent = notes.join(" ");
    const added = images.slice(0, available).map(file => ({ file, photo: { for: evidenceFor.value } }));
    photos.push(...added.map(item => item.photo));
    await Promise.all(added.map(async ({ file, photo }) => {
        try { photo.url = await readPhoto(file); }
        catch { photos = photos.filter(item => item !== photo); photoStatus.textContent = "تعذّرت قراءة إحدى الصور."; }
    }));
    renderPhotos();
    cardChanged();
});

// السجلات والمسودات السابقة لها فصل واحد وعدد واحد: تُعرض صفًا واحدًا في جدول الفصول دون فقد شيء.
function classesOf(rec, onlyIfFilled) {
    if (Array.isArray(rec.classes)) return rec.classes;
    if (rec.executed === false || (onlyIfFilled && !rec.classroom && !rec.beneficiaries)) return [];
    return [{ name: (rec.classroom || "").trim() || NO_CLASS, date: rec.date || "", count: String(rec.beneficiaries ?? "") }];
}
function fillCard(rec = {}, { draft = false } = {}) {
    const program = programs.get(currentKey);
    const title = (rec.programTitle || "").trim();
    const ownTitle = currentKey === "other" || Boolean(title && title !== program?.name);
    titleBox.hidden = !ownTitle;
    chosen = {
        domains: new Set(rec.domains || uniqueTexts(String(rec.domain || "").split("،"))),
        targets: new Set(rec.targets || uniqueTexts([rec.target])),
        methods: new Set(rec.methods), objectives: new Set(rec.objectives), outcomes: new Set(rec.outcomes), recommendations: new Set(rec.recommendations),
    };
    setFields(forms.report, { programTitle: ownTitle ? title : "", date: rec.date || today(), time: rec.time || "", place: rec.place || "",
        outcomeNote: rec.outcomeNote || "", recommendationNote: rec.recommendationNote || "", review: rec.review || "" });
    document.getElementById("review-box").hidden = !rec.review;  // الاعتماد الجديد يأتي من صفحة المديرة
    evidenceLinks = (rec.evidenceLinks || (rec.evidenceUrl ? [{ url: rec.evidenceUrl, for: ALL_CLASSES }] : []))
        .filter(item => /^https?:\/\//.test(item?.url || "")).map(item => ({ url: item.url, for: item.for || ALL_CLASSES }));
    evidenceFor.value = ALL_CLASSES;
    renderCardLists();
    setClasses(Object.keys(rec).length ? classesOf(rec, draft) : []);
    linkInput.value = "";
    linkError.textContent = "";
    renderCardSummary();
}
function selectProgram(id, title) {
    if (id && ![...programSelect.options].some(option => option.value === id)) programSelect.add(new Option(title || id, id));
    programSelect.value = id;
    currentKey = id;
    document.getElementById("card-body").hidden = !id;
}
const programTitleOf = key => (titleBox.hidden ? "" : titleField.value.trim()) || (key === "other" ? "" : programs.get(key)?.name || [...programSelect.options].find(option => key && option.value === key)?.text || "");

// ===== المسودات: لكل برنامج مسودته، فالانتقال من برنامج إلى آخر لا يمحو شيئًا =====
function readCards() {
    const state = readDraft("report");
    if (state?.cards) return state.cards;
    if (!state?.fields) return {};
    const f = state.fields, l = state.lists || {};  // مسودة من النموذج السابق
    const lines = [...(l.objectives || []), ...(l.official || [])].filter(line => line.checked && line.value.trim()).map(line => line.value.trim());
    if (!f.program && !f.programTitle && !f.classroom && !f.beneficiaries && !lines.length) return {};
    return { [f.program || "other"]: { t: 1, rec: { programTitle: f.programTitle, domain: f.domain, target: f.target, classroom: f.classroom, date: f.date, time: f.time, place: f.place,
        beneficiaries: f.beneficiaries, executed: f.executed !== "0", methods: withOther(l.methods || [], f.otherMethod || ""), objectives: lines, outcomes: l.outcomesChecked, recommendations: l.recommendationsChecked,
        outcomeNote: f.outcomeNote, recommendationNote: f.recommendationNote, review: f.review, evidenceUrl: f.evidenceUrl } } };
}
function writeCards(cards) {
    try {
        if (Object.keys(cards).length) localStorage.setItem(draftKeys.report, JSON.stringify({ cards }));
        else localStorage.removeItem(draftKeys.report);
    } catch { /* التعبئة والطباعة تعملان ولو تعذّر التخزين */ }
}
function cardHasContent(rec) {
    return CARD_LISTS.some(list => rec[list.key].length) || rec.classes.length || rec.evidenceLinks.length || photos.length || !titleBox.hidden && rec.programTitle ||
        rec.outcomeNote || rec.recommendationNote || rec.place || rec.time;
}
function saveCardDraft() {
    // أثناء تعديل سجل محفوظ لا تُكتب المسودة، حتى لا يُعاد حفظ التقرير نفسه سجلًا جديدًا لاحقًا.
    if (editingId || pendingLegacyId || !cardReady) return;
    const cards = readCards(), rec = formRecord();
    if (cardHasContent(rec)) cards[currentKey] = { t: Date.now(), photos: photos.length, rec }; else delete cards[currentKey];
    writeCards(cards);
}
function dropCardDraft(key) { const cards = readCards(); delete cards[key]; writeCards(cards); }
function openCard(id, carry) {
    const saved = readCards()[id];
    selectProgram(id);
    fillCard(saved?.rec || carry || {}, { draft: Boolean(saved) });
    photoStatus.textContent = saved?.photos ? "الصور لا تُحفظ في المسودة. أضيفيها من جديد." : "";
    return Boolean(saved);
}
function changeProgram() {
    const next = programSelect.value;
    if (editingId || pendingLegacyId) {  // تصحيح اسم البرنامج في سجل محفوظ: تبقى الاختيارات والفصول والشواهد
        const rec = formRecord();
        selectProgram(next);
        fillCard({ ...rec, programTitle: next === "other" ? rec.programTitle : "" });
        cardChanged();
        return;
    }
    if (photos.length && currentKey && !window.confirm("الصور التي أضفتِها لم تُحفظ بعد، وتغيير البرنامج يزيلها من البطاقة. متابعة؟")) { programSelect.value = currentKey; return; }
    draftTimers.report.cancel();
    saveCardDraft();
    photos = [];
    recBanner.hidden = true;
    const restored = openCard(next);
    if (restored) showBanner("فُتحت مسودتك السابقة لهذا البرنامج. لم تُحفظ في سجل أعمالي بعد.", false);
    cardChanged();
}
// يفتح البطاقة من برنامج الأسبوع (forms.html?program=P05&week=4): العمل المحفوظ لهذا الأسبوع يُفتح نفسه ولا تُنشأ نسخة ثانية.
function openProgramCard(id, week) {
    const inWeek = rec => !week || [rec.date, ...(rec.classes || []).map(row => row.date)].some(date => R.weekOf(date) === week);
    const all = R ? R.list().filter(rec => rec.program === id) : [];
    const mine = all.filter(inWeek);
    if (mine.length) {
        loadRecord(mine[0]);
        if (mine.length > 1) recBanner.append(" لهذا البرنامج أعمال محفوظة أخرى تجدينها في سجل أعمالي.");
        return;
    }
    const restored = openCard(id);
    if (restored) showBanner("فُتحت مسودتك السابقة لهذا البرنامج. لم تُحفظ في سجل أعمالي بعد.", false);
    else if (all.length) {
        showBanner("بطاقة جديدة لهذا الأسبوع. لهذا البرنامج عمل محفوظ بتاريخ آخر:", false);
        all.slice(0, 3).forEach(rec => { const link = make("a", dateParts(rec.date)[1] || "فتحه"); link.href = "./forms.html?record=" + encodeURIComponent(rec.id) + "#report"; recBanner.append(" ", link); });
    }
}
// يتحقق قبل المعاينة والحفظ، ويضع المؤشر في مكان النقص.
function cardProblem() {
    if (!currentKey) return ["اختاري البرنامج أولًا.", programSelect];
    if (!programTitleOf(currentKey)) return ["اكتبي اسم البرنامج أولًا.", titleField];
    if (photosLoading || photos.some(photo => !photo.url)) return ["انتظري لحظة حتى يكتمل فتح الصور.", photoInput];
    if (linkInput.value.trim() && !addEvidenceLink()) return ["راجعي رابط الشاهد المكتوب، أو امسحيه.", linkInput];
    const rows = [...classRows.children];
    let index = -1;
    for (const [name, row] of classState) {
        index += 1;
        if (!row.on) continue;
        const [, date, count] = rows[index].children;
        if (!row.date) return ["اكتبي تاريخ التنفيذ: " + name + ".", date];
        if (row.date > today()) return ["تاريخ التنفيذ في المستقبل: " + name + ". لا تؤشّري الفصل قبل التنفيذ.", date];
        if (!(Number.isInteger(Number(row.count)) && Number(row.count) > 0)) return ["اكتبي عدد المستفيدات الفعلي: " + name + ".", count];
    }
    return null;
}
function cardIsReady() {
    const problem = cardProblem();
    driveStatus.textContent = problem ? problem[0] : "";
    if (problem) problem[1].focus();
    return !problem;
}

function printHeader(title, schoolName, schoolYear) {
    const header = make("header");
    header.append(make("p", "المملكة العربية السعودية — وزارة التعليم"), make("p", schoolName),
        make("p", "التوجيه الطلابي — العام الدراسي " + schoolYear), make("h1", title));
    return header;
}

function printTable(rows) {
    const table = make("table");
    const body = make("tbody");
    for (const [label, value] of rows) {
        if (!value?.trim()) continue;
        const row = make("tr");
        const heading = make("th", label);
        heading.scope = "row";
        row.append(heading, make("td", value));
        body.append(row);
    }
    table.append(body);
    return table;
}

function printList(title, values, note = "", ordered = false) {
    const section = make("section");
    section.append(make("h2", title));
    if (values.length) {
        const list = make(ordered ? "ol" : "ul");
        list.append(...values.map(value => make("li", value)));
        section.append(list);
    }
    if (note.trim()) section.append(make("p", note));
    if (!values.length && !note.trim()) section.append(make("p", "—"));
    return section;
}

function printSignatures(referral = false) {
    const footer = make("footer");
    footer.className = "print-signatures";
    const block = (role, name) => {
        const cell = make("div");
        cell.className = "sign";
        cell.append(make("strong", role), make("p", name), make("p", "التوقيع: ...................."));
        return cell;
    };
    // في الاتجاه من اليمين لليسار: الأولى على اليمين والثانية على اليسار.
    footer.append(block("الموجهة الطلابية", "وفاء الطاسان"), block("مديرة المدرسة", "ندى الخضير"));
    if (referral) {
        const recipient = block("المستلمة / جهة الإحالة", "الاسم: ....................");
        recipient.classList.add("sign-wide");
        footer.append(recipient);
    }
    return footer;
}

// التقرير الرسمي: ما اختارته الموجهة فقط، والقوائم الفارغة لا تظهر. مكان الختم والتوقيع يبقى فارغًا لما بعد الطباعة.
function buildReport(signature = "") {
    const fields = readFields(forms.report);
    const rec = formRecord();
    const day = value => dateParts(value).slice(0, 2).join(" ");
    const last = rec.classes.map(row => row.date).sort().pop();
    const onlyClasses = rec.classes.every(row => /[0-9٠-٩]/.test(row.name));
    paper.report.replaceChildren(
        printHeader("تقرير تنفيذ برنامج إرشادي", fields.school, fields.year),
        printTable([
            ["الصفة", fields.role], ["البرنامج", rec.programTitle], ["المجال", rec.domain], ["الفئة المستهدفة", rec.target],
            ["أساليب التنفيذ", rec.methods.join("، ")], ["حالة التنفيذ", rec.executed ? "" : "مُعدّ ولم يُنفّذ بعد"],
            ["تاريخ التنفيذ", !rec.executed ? "" : last === rec.date ? dateParts(rec.date).join(" · ") : "من " + day(rec.date) + " إلى " + day(last)],
            ["المكان", rec.place], ["الوقت", formatTime(rec.time)],
            [onlyClasses ? "عدد الفصول" : "عدد الفصول والمجموعات", rec.executed ? arabicNumber.format(rec.classes.length) : ""],
            ["عدد المستفيدات", rec.executed ? arabicNumber.format(Number(rec.beneficiaries)) : ""],
        ]),
    );
    if (rec.classes.length) {
        const table = make("table"), head = make("thead"), body = make("tbody"), row = make("tr");
        table.className = "print-classes";
        [onlyClasses ? "الفصل" : "الفصل أو المجموعة", "التاريخ", "عدد المستفيدات"].forEach(text => { const cell = make("th", text); cell.scope = "col"; row.append(cell); });
        head.append(row);
        rec.classes.forEach(item => { const line = make("tr"); line.append(make("td", item.name), make("td", day(item.date)), make("td", arabicNumber.format(Number(item.count)))); body.append(line); });
        table.append(head, body);
        paper.report.append(make("h2", onlyClasses ? "الفصول المنفذة" : "الفصول والمجموعات المنفذة"), table);
    }
    if (rec.objectives.length) paper.report.append(printList("الأهداف", rec.objectives, "", true));
    if (rec.outcomes.length || rec.outcomeNote.trim()) paper.report.append(printList("النتائج", rec.outcomes, rec.outcomeNote));
    if (rec.recommendations.length || rec.recommendationNote.trim()) paper.report.append(printList("التوصيات", rec.recommendations, rec.recommendationNote));
    const readyPhotos = photos.filter(photo => photo.url);
    if (readyPhotos.length) {
        const grid = make("div");
        grid.className = "print-photos";
        grid.append(...readyPhotos.map((photo, index) => {
            const figure = make("figure");
            figure.append(photoImage(photo, index + 1));
            if (photo.for && photo.for !== ALL_CLASSES) figure.append(make("figcaption", photo.for));
            return figure;
        }));
        paper.report.append(make("h2", "صور التنفيذ"), grid);
    }
    if (rec.evidenceLinks.length) paper.report.append(printList("روابط الشواهد", rec.evidenceLinks.map(item => item.url + (item.for !== ALL_CLASSES ? " · " + item.for : ""))));
    const signs = make("footer");
    signs.className = "print-signatures with-stamp";
    const person = (role, name, mine) => {
        const cell = make("div");
        cell.className = "sign";
        const line = make("div");
        line.className = "sign-line";
        if (!mine) line.dataset.box = "sign";  // مكان توقيع المديرة في صفحتها
        else if (signature) { const img = make("img"); img.src = signature; img.alt = "توقيع الموجهة الطلابية"; line.append(img); }
        cell.append(make("strong", role), make("p", name), line, make("p", "التوقيع"));
        return cell;
    };
    const stamp = make("div");
    stamp.className = "sign";
    const circle = make("div", "مكان الختم");
    circle.className = "sign-stamp";
    circle.dataset.box = "stamp";
    stamp.append(make("strong", "ختم المدرسة"), circle);
    signs.append(person("الموجهة الطلابية", "وفاء الطاسان", true), stamp, person("مديرة المدرسة", "ندى برك الخضير"));
    if (signature) {  // سطر الاعتماد: يبقى فارغًا حتى تعتمد المديرة
        const approval = make("div");
        approval.className = "print-approval";
        approval.dataset.box = "approval";
        signs.append(approval);
    }
    paper.report.append(signs);
}

function buildReferral() {
    const fields = readFields(forms.referral);
    paper.referral.replaceChildren(
        printHeader("إحالة طالبة", school, year),
        printTable([
            ["اسم الطالبة", fields.student], ["الصف/الفصل", fields.classroom],
            ["التاريخ", dateParts(fields.date).join(" · ")],
            ["سبب الإحالة", withOther([fields.reason], fields.otherReason)[0]],
            ["جهة الإحالة", withOther([fields.recipient], fields.otherRecipient)[0]],
            ["الملاحظة", fields.note],
        ]),
        printList("الإجراءات المتخذة", withOther(checkedValues(procedureGroup), fields.otherProcedure)),
        printSignatures(true),
    );
}

const canvas = document.getElementById("poster-canvas");
const ctx = canvas.getContext("2d");
const posterStatus = document.getElementById("poster-status");
const fontFamily = '"IBM Plex Sans Arabic", Tahoma, Arial, sans-serif';

function wrapText(context, value, maxWidth, maxLines) {
    const lines = [];
    let line = "";
    const fits = text => context.measureText(text).width <= maxWidth;
    for (const word of value.trim().split(/\s+/u)) {
        const candidate = line ? line + " " + word : word;
        if (fits(candidate)) {
            line = candidate;
            continue;
        }
        if (line) lines.push(line);
        if (lines.length >= maxLines) return null;
        line = word;
        if (fits(word)) continue;
        line = "";
        for (const character of word) {
            if (line && !fits(line + character)) {
                lines.push(line);
                if (lines.length >= maxLines) return null;
                line = "";
            }
            if (!fits(character)) return null;
            line += character;
        }
    }
    if (line) lines.push(line);
    return lines;
}

function drawText(value, box, maximum, weight = 700, align = "center") {
    const { x, y, width, height, singleLine } = box;
    const text = value.trim();
    if (!text) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, width, height);
    ctx.clip();
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    let low = 1;
    let high = Math.floor(Math.min(maximum, height / 1.35));
    let best = null;
    while (low <= high) {
        const size = Math.floor((low + high) / 2);
        const spacing = size * 1.35;
        ctx.font = weight + " " + size + "px " + fontFamily;
        const lines = wrapText(ctx, text, width, singleLine ? 1 : Math.floor(height / spacing));
        if (lines) {
            best = { size, spacing, lines };
            low = size + 1;
        } else {
            high = size - 1;
        }
    }
    if (best) {
        ctx.font = weight + " " + best.size + "px " + fontFamily;
        const start = y + (height - (best.lines.length - 1) * best.spacing) / 2;
        best.lines.forEach((line, index) => {
            ctx.fillText(line, align === "right" ? x + width : x + width / 2, start + index * best.spacing);
        });
    }
    ctx.restore();
}

function roundedBox(x, y, width, height, radius, color) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
}

function drawIcon(kind, x, y, accent) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    if (kind === "date") {
        ctx.rect(-14, -11, 28, 24);
        ctx.moveTo(-14, -3);
        ctx.lineTo(14, -3);
        for (const offset of [-7, 7]) {
            ctx.moveTo(offset, -15);
            ctx.lineTo(offset, -8);
        }
    } else if (kind === "time") {
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.moveTo(0, -8);
        ctx.lineTo(0, 0);
        ctx.lineTo(6, 4);
    } else if (kind === "place") {
        ctx.moveTo(0, 15);
        ctx.bezierCurveTo(-28, -9, -7, -22, 0, -15);
        ctx.bezierCurveTo(7, -22, 28, -9, 0, 15);
        ctx.moveTo(4, -5);
        ctx.arc(0, -5, 4, 0, Math.PI * 2);
    } else {
        ctx.arc(0, -7, 6, 0, Math.PI * 2);
        ctx.moveTo(-13, 12);
        ctx.quadraticCurveTo(-10, 1, 0, 1);
        ctx.quadraticCurveTo(10, 1, 13, 12);
    }
    ctx.stroke();
    ctx.restore();
}

function drawPoster() {
    if (!ctx) return;
    const fields = readFields(forms.poster);
    const size = fields.size || "feed";
    const [width, height] = posterSizes[size];
    document.body.dataset.posterSize = size;
    if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
    }
    const palette = getComputedStyle(document.documentElement);
    const color = name => palette.getPropertyValue("--" + name).trim();
    const ink = color("ink");
    const tiffany = color("tiffany");
    const pink = color("pink");
    const light = color("accent-soft");
    const deepPink = color("accent");
    const white = color("surface");
    const designHeight = height * 1080 / width;
    const vertical = fraction => designHeight * fraction;

    ctx.setTransform(width / 1080, 0, 0, width / 1080, 0, 0);
    ctx.direction = "rtl";

    let backdrop = light;
    let card = "#fffaf2";
    let accent = deepPink;
    let detailFill = light;
    if (fields.template === "pink") {
        backdrop = pink;
        card = "#fffaf2";
        accent = deepPink;
        detailFill = "#f3e6ea";
    } else if (fields.template === "gradient") {
        backdrop = ctx.createLinearGradient(0, 0, 1080, designHeight);
        backdrop.addColorStop(0, tiffany);
        backdrop.addColorStop(1, pink);
        card = white;
    } else if (fields.template === "elegant") {
        backdrop = tiffany;
        card = white;
        detailFill = "#f3e6ea";
    }
    ctx.fillStyle = backdrop;
    ctx.fillRect(0, 0, 1080, designHeight);
    roundedBox(42, vertical(0.032), 996, vertical(0.936), 44, card);
    ctx.fillStyle = ink;
    drawText(school, { x: 115, y: vertical(0.056), width: 850, height: vertical(0.041) }, 43);
    drawText("التوجيه الطلابي", { x: 115, y: vertical(0.098), width: 850, height: vertical(0.033) }, 35, 500);

    const ribbonWidth = fields.template === "elegant" ? 996 : 390;
    const ribbonX = (1080 - ribbonWidth) / 2;
    roundedBox(ribbonX, vertical(0.147), ribbonWidth, vertical(0.048), 22, accent);
    ctx.fillStyle = white;
    drawText("إعلان برنامج", { x: ribbonX + 18, y: vertical(0.147), width: ribbonWidth - 36, height: vertical(0.048) }, 32);

    ctx.fillStyle = ink;
    drawText(fields.title || "عنوان الإعلان", { x: 105, y: vertical(0.215), width: 870, height: vertical(0.174) }, 94);
    ctx.fillStyle = accent;
    drawText(fields.tagline, { x: 110, y: vertical(0.393), width: 860, height: vertical(0.085) }, 48, 600);

    const detailsY = vertical(0.49);
    const rowHeight = vertical(0.089);
    roundedBox(100, detailsY, 880, rowHeight * 4, 28, detailFill);
    const [weekday, gregorian, hijri] = dateParts(fields.date);
    const details = [
        ["date", "اليوم والتاريخ", [weekday, gregorian, hijri].filter(Boolean).join(" · ")],
        ["time", "الوقت", formatTime(fields.time)],
        ["place", "المكان", fields.place],
        ["target", "الفئة المستهدفة", fields.target],
    ];
    details.forEach(([icon, label, value], index) => {
        const y = detailsY + index * rowHeight;
        drawIcon(icon, 933, y + rowHeight / 2, accent);
        ctx.fillStyle = accent;
        drawText(label, { x: 125, y: y + 3, width: 770, height: rowHeight * 0.35 }, 29, 700, "right");
        ctx.fillStyle = ink;
        drawText(value || "—", {
            x: 125, y: y + rowHeight * 0.38, width: 770, height: rowHeight * 0.54,
        }, 38, 600, "right");
    });

    ctx.fillStyle = ink;
    drawText(fields.note, { x: 112, y: vertical(0.857), width: 856, height: vertical(0.046), singleLine: true }, 36, 500);
    ctx.fillStyle = accent;
    drawText("العام الدراسي " + year, {
        x: 112, y: vertical(0.908), width: 856, height: vertical(0.038),
    }, 34, 700);
}

// الإعلان الذي تنزّله وفاء يُحفظ أيضًا في «شواهدي» ويُصنَّف تحت مؤشر التقويم الخارجي المناسب.
async function saveAnnouncementEvidence(blob) {
    const fields = readFields(forms.poster);
    const library = programs.get(fields.program);
    const title = (fields.title || "").trim() || "إعلان بدون عنوان";
    const program = library ? library.name : title;
    const date = fields.date || today();
    const item = { id: "إعلان|" + title + "|" + date, kind: "poster", program, title, date, blob, saved: Date.now() };
    try {
        await evidencePut(item);
        const record = linkEvidence(item, "poster", title);
        return record.ids.length
            ? "حُفظ الإعلان في «شواهدي» وصُنِّف تحت: " + record.ids.map(indicatorLabel).join("، ") + " (يمكنكِ تغييره من «شواهدي»)."
            : "حُفظ الإعلان في «شواهدي». لم يُطابَق مؤشر تلقائيًا؛ اختاري مؤشره من «شواهدي».";
    } catch {
        return "";
    }
}
const previewTimer = debounce(drawPoster, 100);

document.getElementById("download-poster").addEventListener("click", () => {
    posterStatus.textContent = "";
    if (!ctx || !canvas.toBlob) {
        posterStatus.textContent = "تعذّر إنشاء الصورة في هذا المتصفح.";
        return;
    }
    drawPoster();
    canvas.toBlob(async blob => {
        if (!blob) {
            posterStatus.textContent = "تعذّر إنشاء الصورة.";
            return;
        }
        const link = make("a");
        link.href = URL.createObjectURL(blob);
        link.download = "tawjeeh-announcement.png";
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
        posterStatus.textContent = await saveAnnouncementEvidence(blob);
    }, "image/png");
});

function preparePrint() {
    document.body.dataset.print = activeTab;
    if (activeTab === "report") buildReport();
    if (activeTab === "referral") buildReferral();
    if (activeTab === "poster") drawPoster();
}

let printRequested = false;
window.addEventListener("beforeprint", () => {
    if (!printRequested) preparePrint();
});
window.addEventListener("afterprint", () => {
    if (document.body.classList.contains("previewing")) return;
    paper.report.replaceChildren();
    paper.referral.replaceChildren();
});

// معاينة على الشاشة: تعمل حتى حين يمنع المتصفح نافذة الطباعة (مثل التطبيق المثبّت على الشاشة الرئيسية أو متصفح واتساب).
const paperBar = document.getElementById("paper-bar");
const paperHint = document.getElementById("paper-hint");
const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
const PRINT_HINT = paperHint.textContent;
function openPreview() {
    preparePrint();
    document.body.classList.add("previewing");
    paperBar.hidden = false;
    paperHint.textContent = standalone
        ? "هذه معاينة التقرير. التطبيق المثبّت على الشاشة الرئيسية لا يسمح بالطباعة غالبًا: افتحي رابط «نماذجي» في المتصفح نفسه (Safari أو Chrome)، أو صوّري الشاشة. المسودة محفوظة وستجدينها هناك إذا كان المتصفح نفسه."
        : PRINT_HINT;
    window.scrollTo(0, 0);
    document.getElementById("paper-print").focus({ preventScroll: true });
    paperImage.hidden = true;
    paperDrive.hidden = true;
    paperSaved.textContent = "";
    lastSnapshot = null;
    if (activeTab === "report") saveReportEvidence();
}
function closePreview() {
    document.body.classList.remove("previewing");
    paperBar.hidden = true;
    paper.report.replaceChildren();
    paper.referral.replaceChildren();
    forms[activeTab]?.querySelector('[data-action="print"]')?.focus();
}
document.getElementById("paper-back").addEventListener("click", closePreview);

// ===== شواهدي: صورة كل تقرير تُحفظ مصنّفة حسب البرنامج (IndexedDB في هذا المتصفح) =====
const paperImage = document.getElementById("paper-image");
const paperSaved = document.getElementById("paper-saved");
const paperLink = document.getElementById("paper-link");
let lastSnapshot = null;
const EVIDENCE_DB = "tawjeeh1448-evidence";
function evidenceDb() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(EVIDENCE_DB, 1);
        request.onupgradeneeded = () => request.result.createObjectStore("items", { keyPath: "id" });
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}
async function evidenceTx(mode, work) {
    const db = await evidenceDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction("items", mode);
        const result = work(tx.objectStore("items"));
        tx.oncomplete = () => resolve(result?.result ?? result);
        tx.onerror = () => reject(tx.error);
    });
}
const evidenceAll = () => evidenceTx("readonly", store => store.getAll());
const evidencePut = item => evidenceTx("readwrite", store => store.put(item));
const evidenceDelete = id => evidenceTx("readwrite", store => store.delete(id));

// ===== ربط الشواهد بمؤشرات التقويم الخارجي =====
// كل شاهد يُحفظ هنا (تقرير أو إعلان) يُصنَّف تلقائيًا تحت المؤشر الأنسب من مؤشرات التقويم المدرسي في الصفحة الرئيسية،
// وتُحفظ أرقام المؤشرات (S1…S7) في localStorage بمفتاح مشترك تقرؤه الصفحة الرئيسية (board.js).
// أسماء المؤشرات منسوخة حرفيًا من بيانات الصفحة الرئيسية (IND في app.js)؛ والكلمات المفتاحية مأخوذة من أسماء برامجها ونصوصها.
const EVIDENCE_LINKS_KEY = "tawjeeh1448.evlinks.v1";
const EXT_INDICATORS = [
    { id: "S1", short: "المناخ الآمن", name: "توفر المدرسة مناخًا آمنًا للتعلم والنمو نفسيًا واجتماعيًا",
      strong: ["رفق","تنمر","عنف","إيذاء","الأزمات","الطارئة","الصحة النفسية","الوقاية النفسية","التوافق","التكيف","التهيئة"],
      weak: ["المجلس الطلابي","الوقائي"] },
    { id: "S2", short: "نشر قواعد السلوك", name: "تنشر المدرسة قواعد السلوك والمواظبة",
      strong: ["قواعد السلوك","المواظبة","عقد الالتزام","مجالس أولياء","مجلس أولياء"],
      weak: ["الانضباط","الغياب","التأخر","السلوك الإيجابي","صباحي"] },
    { id: "S3", short: "برامج السلوك الإيجابي", name: "توفر المدرسة برامج وأنشطة تربوية داعمة للسلوك الإيجابي",
      strong: ["السلوك الإيجابي","تعزيز","الفئات الخاصة","الاحتياجات","المهارات","الاحتفاء","الخريج"],
      weak: ["المجلس الطلابي","التكريم","المتفوق","الموهوب","الدافعية"] },
    { id: "S4", short: "مشاركة الأسرة", name: "تعزز المدرسة مشاركة الأسرة في تعلم أبنائهم والتحضير لمستقبلهم",
      strong: ["أسرة","أسري","أولياء الأمور","الشراكة","المهني","التعليمي","الخريج"],
      weak: ["مجلس أولياء","مجالس أولياء","التكريم"] },
    { id: "S5", short: "القيم والهوية الوطنية", name: "يظهر المتعلمون الاعتزاز بالقيم والهوية الوطنية",
      strong: ["القيم","الهوية","الوطني","اليوم الوطني","التأسيس","ألعاب","إنترنت"],
      weak: ["المجلس الطلابي","السلوك الإيجابي","تعزيز"] },
    { id: "S6", short: "الممارسات الصحية", name: "يظهر المتعلمون التزامًا بالممارسات الصحية السليمة",
      strong: ["الصحية","الصحة","السلامة","الموجهة الصحية","الوعي الصحي"],
      weak: ["الوقاية","النفسية","الفئات الخاصة"] },
    { id: "S7", short: "الالتزام بقواعد السلوك", name: "يلتزم المتعلمون بقواعد السلوك والانضباط المدرسي",
      strong: ["الغياب","التأخر","الانضباط","قواعد السلوك","المواظبة","متكرر","الخطط العلاجية"],
      weak: ["السلوك الإيجابي","المجالس"] },
];
const normalizeArabic = text => String(text || "").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
function classifyEvidence(text) {
    const haystack = normalizeArabic(text);
    const scored = EXT_INDICATORS.map(indicator => {
        let score = 0;
        indicator.strong.forEach(word => { if (haystack.includes(normalizeArabic(word))) score += 3; });
        indicator.weak.forEach(word => { if (haystack.includes(normalizeArabic(word))) score += 1; });
        return { id: indicator.id, score };
    }).filter(entry => entry.score >= 2).sort((a, b) => b.score - a.score);
    if (!scored.length) return [];
    return scored.filter(entry => entry.score >= scored[0].score * 0.6).slice(0, 3).map(entry => entry.id);
}
function readEvidenceLinks() {
    try {
        const value = JSON.parse(localStorage.getItem(EVIDENCE_LINKS_KEY) || "{}");
        return value && typeof value === "object" && !Array.isArray(value) ? value : {};
    } catch { return {}; }
}
function writeEvidenceLinks(links) {
    try { localStorage.setItem(EVIDENCE_LINKS_KEY, JSON.stringify(links)); } catch { /* التخزين ممتلئ أو ممنوع */ }
}
// يربط الشاهد بمؤشر: تصنيف تلقائي، إلا إن كانت وفاء قد غيّرته بنفسها من قبل فيبقى اختيارها.
function linkEvidence(item, kind, title) {
    const links = readEvidenceLinks();
    const previous = links[item.id];
    const meta = { kind, program: item.program, title: title || item.program, date: item.date, saved: item.saved };
    links[item.id] = previous && previous.auto === false
        ? { ...previous, ...meta }
        : { ...meta, ids: classifyEvidence([item.program, title].join(" ")), auto: true };
    writeEvidenceLinks(links);
    return links[item.id];
}
function unlinkEvidence(id) {
    const links = readEvidenceLinks();
    if (!(id in links)) return;
    delete links[id];
    writeEvidenceLinks(links);
}
function setEvidenceIndicators(id, ids) {
    const links = readEvidenceLinks();
    if (!links[id]) return;
    links[id].ids = ids;
    links[id].auto = false;
    writeEvidenceLinks(links);
}
// شواهد حُفظت قبل هذا التحديث بلا ربط: تُصنَّف الآن تلقائيًا.
// الروابط التي لا صورة لها هنا لا تُحذف: صورتها في جهاز آخر. ولا يُزال الربط إلا بزر «حذف».
function syncEvidenceLinks(items) {
    const links = readEvidenceLinks();
    let changed = false;
    items.forEach(item => {
        // صورة تقرير من سجل أعمالي: ربطها بالمؤشرات يُقرأ من السجل نفسه، فلا تُصنَّف هنا مرة ثانية.
        if (links[item.id] || item.record) return;
        links[item.id] = {
            kind: item.kind || "report", program: item.program, title: item.title || item.program, date: item.date, saved: item.saved,
            ids: classifyEvidence([item.program, item.title].join(" ")), auto: true,
        };
        changed = true;
    });
    if (changed) writeEvidenceLinks(links);
}
const indicatorLabel = id => {
    const indicator = EXT_INDICATORS.find(entry => entry.id === id);
    return indicator ? id + " · " + indicator.short : id;
};
// يعرض تحت الشاهد: المؤشر الذي صُنِّف تحته، وزر «تغيير المؤشر» بقائمة المؤشرات السبعة.
function renderLinkEditor(container, id) {
    container.replaceChildren();
    container.className = "ev-link";
    const record = readEvidenceLinks()[id];
    if (!record) return;
    const line = make("p", record.ids.length
        ? (record.auto ? "صُنِّف تلقائيًا تحت مؤشر التقويم الخارجي: " : "المؤشر الذي اخترتِه: ")
        : "لم يُطابَق مؤشر تلقائيًا، اختاري المؤشر المناسب.");
    line.className = "ev-link-line";
    record.ids.forEach(indicatorId => {
        const chip = make("span", indicatorLabel(indicatorId));
        chip.className = "ev-chip";
        chip.title = EXT_INDICATORS.find(entry => entry.id === indicatorId)?.name || "";
        line.append(chip);
    });
    const editor = make("details");
    editor.className = "ev-link-edit";
    editor.open = !record.ids.length;
    editor.append(make("summary", "تغيير المؤشر"));
    const group = make("div");
    group.className = "ev-link-options";
    EXT_INDICATORS.forEach(indicator => {
        const label = make("label");
        label.className = "choice";
        const box = make("input");
        box.type = "checkbox";
        box.value = indicator.id;
        box.checked = record.ids.includes(indicator.id);
        box.addEventListener("change", () => {
            const chosen = [...group.querySelectorAll("input:checked")].map(input => input.value);
            setEvidenceIndicators(id, chosen);
            renderLinkEditor(container, id);
            container.querySelector(".ev-link-edit").open = true;
        });
        label.append(box, " " + indicatorLabel(indicator.id));
        label.title = indicator.name;
        group.append(label);
    });
    editor.append(group);
    container.append(line, editor);
}

function collectCss() {
    let css = "";
    for (const sheet of document.styleSheets) {
        try { css += [...sheet.cssRules].map(rule => rule.cssText).join("\n"); } catch { /* خط خارجي لا يُقرأ */ }
    }
    return css;
}
// يرسم ورقة التقرير صورةً PNG بعرض A4 تقريبًا، بخطوط المتصفح نفسه حتى تبقى الحروف العربية متصلة.
async function paperToPng(source) {
    const { canvas } = await paperCanvas(source);
    return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("blob")), "image/png"));
}
// يعيد مع الصورة أماكن ما لا يصح قطعه بين صفحتين، وأماكن توقيع المديرة والختم وسطر الاعتماد.
async function paperCanvas(source) {
    const width = 794;
    const holder = make("div");
    holder.className = "snapshot-root";
    holder.style.cssText = "position:fixed;top:0;left:-20000px;width:" + width + "px;zoom:" + 1 / (window.devicePixelRatio || 1);  // القياس بمقياس الصورة نفسها، لا بمقياس الشاشة
    const clone = source.cloneNode(true);
    holder.append(clone);
    document.body.append(holder);
    await Promise.all([...clone.querySelectorAll("img")].map(img => img.decode().catch(() => {})));
    const origin = holder.getBoundingClientRect();
    const zoom = origin.width / width;
    const height = Math.ceil(origin.height / zoom) + 24;
    const box = el => { const r = el.getBoundingClientRect(), y = (r.top - origin.top) / zoom; return { top: y, bottom: (r.bottom - origin.top) / zoom, x: (r.left - origin.left) / zoom, y, w: r.width / zoom, h: r.height / zoom }; };
    const units = [...clone.querySelectorAll("header, tr, li, p, figure, h2, .print-signatures")].map(el => {
        const unit = box(el);
        if (el.tagName === "H2") {  // العنوان يبقى مع أول ما تحته
            const next = el.nextElementSibling;
            const first = next?.querySelector("li, tr, figure") || next;
            if (first) unit.bottom = box(first).bottom;
        }
        return unit;
    });
    const boxes = Object.fromEntries([...clone.querySelectorAll("[data-box]")].map(el => [el.dataset.box, box(el)]));
    const contentHeight = Math.min(height, (units.length ? Math.max(...units.map(u => u.bottom)) : height) + 12);
    holder.remove();
    holder.removeAttribute("style");
    const xhtml = new XMLSerializer().serializeToString(holder);
    const scale = Math.min(2, Math.sqrt(16e6 / (width * height)));  // حد مساحة الرسم في متصفحات الجوال
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width * scale}" height="${height * scale}" viewBox="0 0 ${width} ${height}">` +
        `<foreignObject x="0" y="0" width="${width}" height="${height}"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style="width:${width}px">` +
        `<style>${collectCss().replace(/<\/style/gi, "")}</style>${xhtml}</div></foreignObject></svg>`;
    const image = new Image();
    image.decoding = "sync";
    await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => reject(new Error("svg"));
        image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
    const canvas = make("canvas");
    canvas.width = width * scale;
    canvas.height = height * scale;
    const context = canvas.getContext("2d");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return { canvas, scale, height: contentHeight, units, boxes };
}
const safeName = text => String(text || "").replace(/[\\/:*?"<>|]+/g, "-").trim();
function evidenceFileName(item) {
    return `${item.kind === "poster" ? "إعلان" : "شواهد"} - ${safeName(item.program)} - ${item.date || "بدون تاريخ"}.png`;
}
// المعاينة لا تحفظ شاهدًا: صورة التقرير تُحفظ مرة واحدة عند «حفظ التنفيذ في سجل أعمالي»، فلا يتكرر الشاهد ولا يُحفظ لبرنامج لم يُنفّذ.
async function saveReportEvidence() {
    paperLink.replaceChildren();
    try {
        const rec = formRecord();
        lastSnapshot = { id: editingId ? "rec:" + editingId : "preview", program: rec.programTitle || "برنامج بدون اسم", date: rec.date, blob: await paperToPng(paper.report), saved: Date.now() };
        paperImage.hidden = false;
        paperDrive.hidden = false;
        paperSaved.textContent = editingId ? "هذه معاينة لعمل محفوظ. إن غيّرتِ شيئًا فاضغطي «حفظ التنفيذ في سجل أعمالي» لتحديثه."
            : "هذه معاينة فقط. ارجعي واضغطي «حفظ التنفيذ في سجل أعمالي» ليُحفظ العمل وصورة تقريره.";
    } catch {
        paperSaved.textContent = "هذا المتصفح لا يدعم تحويل التقرير إلى صورة. استخدمي «طباعة / حفظ PDF».";
    }
}
function downloadBlob(blob, name) {
    const link = make("a");
    link.href = URL.createObjectURL(blob);
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
paperImage.addEventListener("click", () => { if (lastSnapshot) downloadBlob(lastSnapshot.blob, evidenceFileName(lastSnapshot)); });

// ===== حفظ في Google Drive =====
// رابط أداة الحفظ (Google Apps Script) المنشورة في حساب وفاء بوصول «أنا فقط». فارغ = حفظ نصف تلقائي.
const DRIVE_SAVE_URL = "";
const DRIVE_FOLDERS = [
    [/الغياب|التأخر|الانضباط/, "1Aqc_6FxFyLWwEhLaTxLb79F4p947OKqd"],
    [/الدافعية|التحصيل/, "1Q6qsiwL7TsbtVwHEl0S6Nlaln0Fc_Bpm"],
    [/الفئات الخاصة|الاحتياجات/, "1ii5Ume32Y7sFG7Y7jY5eUB0Qy8T5_hSU"],
    [/القيم|السلوك الإيجابي/, "1fIUjJArqqE3KRAULmhO9wu3MDXVdpFji"],
    [/الأزمات|رفق|التنمر|الصحة النفسية/, "1hWbLyQqH47eFxI9kdWl3SepQ4fbHcndW"],
    [/المهني|التعليمي/, "1lwQvcnjwCattBsL9NU0hvYV4pCpchwJi"],
    [/المتفوقات|الموهوبات|التفوق/, "1Fbsh9L72NRwMZGzI936JAxLqpfiGj3vh"],
    [/الاختبارات|المتأخرات|المتأخرين/, "1pnz3CaXDbeut1ex7pnWF52tO6lwJDam2"],
    [/الأسرة|أولياء الأمور/, "11VbDkfMHUjeb7Gsqvey5flwGO4UPXNKq"],
];
const driveFolderUrl = program => "https://drive.google.com/drive/folders/" +
    ((DRIVE_FOLDERS.find(([pattern]) => pattern.test(program)) || [, "1nx77eE4USeTHUyqkzJHpyjiRxE2imTmP"])[1]);
const blobToDataUrl = blob => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
});
async function saveToDrive(item) {
    if (!item) return;
    if (!DRIVE_SAVE_URL) {
        downloadBlob(item.blob, evidenceFileName(item));
        window.open(driveFolderUrl(item.program), "_blank", "noopener");
        return "نُزّلت الصورة وفُتح مجلد البرنامج في Drive: اسحبي الصورة إليه.";
    }
    const form = make("form");
    form.method = "POST";
    form.action = DRIVE_SAVE_URL;
    form.target = "_blank";
    form.acceptCharset = "UTF-8";
    form.hidden = true;
    for (const [name, value] of [["program", item.program], ["date", item.date], ["png", await blobToDataUrl(item.blob)]]) {
        const input = make("input");
        input.type = "hidden";
        input.name = name;
        input.value = value;
        form.append(input);
    }
    document.body.append(form);
    form.submit();
    form.remove();
    return "أُرسل التقرير إلى Google Drive، وستظهر نافذة تؤكد الحفظ.";
}
// زر مباشر في نموذج التقرير: يحفظ الصورة في «شواهدي»، ينزّلها، ويفتح مجلد البرنامج في Drive.
const driveStatus = document.getElementById("drive-status");
forms.report.querySelector('[data-action="drive"]').addEventListener("click", async () => {
    if (!cardIsReady()) return;
    const rec = formRecord();
    const program = rec.programTitle || "برنامج بدون اسم";
    const date = rec.date;
    // يُفتح المجلد فورًا مع الضغطة حتى لا يمنعه المتصفح.
    const folderTab = window.open(driveFolderUrl(program), "_blank");
    driveStatus.textContent = "جارٍ تجهيز صورة التقرير…";
    buildReport();
    try {
        const blob = await paperToPng(paper.report);
        const item = { id: program + "|" + date, program, date, blob, saved: Date.now() };
        downloadBlob(blob, evidenceFileName(item));
        driveStatus.textContent = (folderTab
            ? "نزلت الصورة، وفُتح مجلد البرنامج في Drive في تبويب جديد: اسحبي الصورة إليه."
            : "نزلت الصورة. افتحي مجلد البرنامج في Drive واسحبيها إليه.") +
            (editingId ? "" : " ولحفظ العمل نفسه اضغطي «حفظ التنفيذ في سجل أعمالي».");
    } catch {
        driveStatus.textContent = "تعذّر تحويل التقرير إلى صورة في هذا المتصفح. استخدمي «معاينة وطباعة / حفظ PDF».";
    } finally {
        paper.report.replaceChildren();
    }
});
const paperDrive = document.getElementById("paper-drive");
paperDrive.addEventListener("click", async () => {
    const message = await saveToDrive(lastSnapshot);
    if (message) paperSaved.textContent = message;
});

const evidenceList = document.getElementById("evidence-list");
const evidenceStatus = document.getElementById("evidence-status");
let evidenceUrls = [];
async function renderEvidence() {
    evidenceUrls.forEach(url => URL.revokeObjectURL(url));
    evidenceUrls = [];
    let items = [];
    try { items = await evidenceAll(); } catch { evidenceStatus.textContent = "هذا المتصفح لا يسمح بحفظ الشواهد."; return; }
    syncEvidenceLinks(items);
    if (!items.length) {
        evidenceStatus.textContent = "لا توجد صور بعد. افتحي «تقرير تنفيذ برنامج» واضغطي «معاينة وطباعة / حفظ PDF».";
        evidenceList.replaceChildren();
        return;
    }
    const groups = new Map();
    items.sort((a, b) => (b.date || "").localeCompare(a.date || "")).forEach(item => {
        if (!groups.has(item.program)) groups.set(item.program, []);
        groups.get(item.program).push(item);
    });
    const linkedCount = items.filter(item => (readEvidenceLinks()[item.id]?.ids || []).length).length;
    evidenceStatus.textContent = `${items.length} صورة في ${groups.size} برنامج. المرتبط منها بمؤشرات التقويم الخارجي: ${linkedCount}.`;
    evidenceList.replaceChildren(...[...groups.entries()].sort((a, b) => a[0].localeCompare(b[0], "ar")).map(([program, list]) => {
        const box = make("details");
        box.className = "evidence-group";
        box.open = true;
        box.append(make("summary", `${program} (${list.length})`));
        const grid = make("div");
        grid.className = "evidence-grid";
        list.forEach(item => {
            const card = make("figure");
            const url = URL.createObjectURL(item.blob);
            evidenceUrls.push(url);
            const img = make("img");
            img.src = url;
            img.alt = (item.kind === "poster" ? "إعلان " : "تقرير ") + program + " " + (item.date || "");
            const caption = make("figcaption", (item.kind === "poster" ? "إعلان · " : "") + dateParts(item.date).join(" · "));
            const linkBox = make("div");
            if (item.record) {
                const rec = window.TawjeehRecords?.get(item.record);
                linkBox.className = "ev-link";
                const line = make("p", "من سجل أعمالي" + (rec ? " · " + window.TawjeehRecords.stageOf(rec) + (rec.links?.indicators?.length ? " · " + rec.links.indicators.map(indicatorLabel).join("، ") : "") : " · السجل غير موجود في هذا الجهاز"));
                line.className = "ev-link-line";
                const open = make("a", "فتح السجل للتعديل");
                open.href = "./forms.html?record=" + encodeURIComponent(item.record) + "#report";
                linkBox.append(line, open);
            } else renderLinkEditor(linkBox, item.id);
            const actions = make("div");
            actions.className = "form-actions";
            const download = make("button", "تنزيل");
            download.type = "button";
            download.className = "primary";
            download.addEventListener("click", () => downloadBlob(item.blob, evidenceFileName(item)));
            const remove = make("button", "حذف");
            remove.type = "button";
            remove.addEventListener("click", async () => {
                if (!window.confirm("حذف هذا الشاهد من شواهدي؟ سيُزال أيضًا من مؤشر التقويم الخارجي المرتبط به.")) return;
                await evidenceDelete(item.id);
                unlinkEvidence(item.id);
                // صورة تقرير من سجل أعمالي: يبقى السجل ونصه، ويُسجَّل أن صورته حُذفت من هذا الجهاز.
                const rec = item.record && window.TawjeehRecords?.get(item.record);
                if (rec) window.TawjeehRecords.save({ ...rec, snapshot: false });
                renderEvidence();
            });
            const drive = make("button", "حفظ في Drive");
            drive.type = "button";
            drive.addEventListener("click", async () => { evidenceStatus.textContent = await saveToDrive(item); });
            actions.append(download, drive, remove);
            card.append(img, caption, linkBox, actions);
            grid.append(card);
        });
        box.append(grid);
        return box;
    }));
}
document.getElementById("paper-print").addEventListener("click", () => {
    printRequested = true;
    let printed = true;
    try {
        if (typeof window.print === "function") window.print(); else printed = false;
    } catch {
        printed = false;
    } finally {
        printRequested = false;
    }
    if (!printed) paperHint.textContent = "هذا المتصفح لا يدعم الطباعة. افتحي الصفحة في Safari أو Chrome، أو صوّري الشاشة.";
});

function resetForm(name) {
    const form = forms[name];
    form.reset();
    delete pendingPrograms[name];
    form.elements.date.value = today();
    if (name === "report") {
        // «مسح» يفرّغ بطاقة هذا البرنامج ومسودته فقط؛ مسودات البرامج الأخرى والسجلات المحفوظة تبقى.
        draftTimers.report.cancel();
        const key = currentKey;
        if (!editingId && !pendingLegacyId) dropCardDraft(key);
        exitRecordMode();
        photos = [];
        photosLoading = false;
        photoStatus.textContent = "";
        driveStatus.textContent = "";
        recBanner.hidden = true;
        linkMap.hidden = true;
        paper.report.replaceChildren();
        selectProgram(key);
        fillCard({});
        updateHelpers("report");
        return;
    }
    if (name === "referral") {
        renderChoices(procedureGroup, procedures);
        paper.referral.replaceChildren();
    }
    if (name === "poster") {
        posterStatus.textContent = "";
        drawPoster();
    }
    updateHelpers(name);
    if (!draftTimers[name]) return;
    draftTimers[name].cancel();
    try {
        localStorage.removeItem(draftKeys[name]);
    } catch {
        // The form can still be cleared when browser storage is unavailable.
    }
}

// ===== السجل الموحد: إدخال التنفيذ مرة واحدة من هذا النموذج =====
// يُحفظ التنفيذ بمعرّف ثابت (TawjeehRecords في sync.js). التعديل يحدّث السجل نفسه وصورة تقريره نفسها، ولا ينشئ منجزًا جديدًا.
let editingId = new URLSearchParams(location.search).get("record");
// عمل من السجل السابق يُفتح ليُحفظ تقريرًا (forms.html?legacy=…): يُربط بمعرّفه القديم فيظهر مرة واحدة، والسجل القديم يبقى كما هو.
let pendingLegacyId = "";
let pendingLegacyIndicators = [];
const R = window.TawjeehRecords;
const recBanner = document.getElementById("rec-banner");
const linkMap = document.getElementById("link-map");
const sendBox = document.getElementById("send-box");
const linkMapBody = document.getElementById("link-map-body");
const linkMapStatus = document.getElementById("link-map-status");
let pendingMap = null;
let loadedAt = 0;  // وقت آخر تعديل للسجل حين فُتح هنا
let remotePhotos = [];
let cardReady = false;  // تكتمل بعد تحميل قائمة البرامج

function showBanner(text, withNew) {
    recBanner.replaceChildren(make("span", text));
    if (withNew) {
        const home = make("a", "عرضه في سجل أعمالي");
        home.href = "./index.html#unified";
        const fresh = make("button", "بطاقة جديدة لهذا البرنامج");
        fresh.type = "button";
        fresh.addEventListener("click", () => { if (window.confirm("بدء بطاقة جديدة؟ العمل المحفوظ يبقى كما هو.")) resetForm("report"); });
        recBanner.append(" ", home, " ", fresh);
    }
    recBanner.hidden = false;
}
function exitRecordMode() {
    sendBox.hidden = true;
    if (!editingId && !pendingLegacyId) return;
    editingId = null;
    pendingLegacyId = "";
    pendingLegacyIndicators = [];
    remotePhotos = [];
    recBanner.hidden = true;
    linkMap.hidden = true;
    const url = new URL(location.href);
    url.searchParams.delete("record");
    url.searchParams.delete("legacy");
    url.searchParams.delete("program");
    url.searchParams.delete("week");
    history.replaceState(null, "", url.pathname + url.search + url.hash);
}
const blobFromDataUrl = url => fetch(url).then(response => response.blob());

// يقرأ البطاقة كما هي الآن (نفس ما يُطبع في التقرير). التاريخ أول تنفيذ، والعدد مجموع الفصول، فتبقى الحسابات القديمة صحيحة.
function formRecord() {
    const fields = readFields(forms.report);
    const classes = doneClasses().map(row => ({ name: row.name, date: row.date, count: Number(row.count) || row.count }));
    const picked = Object.fromEntries(CARD_LISTS.map(({ key }) => [key, [...(chosen[key] || [])]]));
    const dates = classes.map(row => row.date).filter(Boolean).sort();
    const old = editingId ? R.get(editingId) : null;
    const photoFor = {};
    remotePhotos.forEach(hash => { if (old?.photoFor?.[hash]) photoFor[hash] = old.photoFor[hash]; });
    photos.forEach(photo => { if (photo.hash && photo.for && photo.for !== ALL_CLASSES) photoFor[photo.hash] = photo.for; });
    return {
        program: currentKey === "other" ? "" : currentKey, programTitle: programTitleOf(currentKey), ...picked,
        domain: picked.domains.join("، "), target: picked.targets.join("، "),
        classes, classroom: classes.map(row => row.name).filter(name => name !== NO_CLASS).join("، "), date: dates[0] || fields.date || today(),
        beneficiaries: classes.length ? String(classes.reduce((sum, row) => sum + (Number(row.count) || 0), 0)) : "",
        time: fields.time || "", place: fields.place || "", outcomeNote: fields.outcomeNote || "", recommendationNote: fields.recommendationNote || "",
        executed: classes.length > 0, review: fields.review || "", evidenceLinks: evidenceLinks.map(item => ({ ...item })), evidenceUrl: evidenceLinks[0]?.url || "", photoFor,
    };
}

// تحميل سجل محفوظ في البطاقة للتعديل.
async function loadRecord(rec) {
    editingId = rec.id;
    loadedAt = rec.updated || 0;
    photos = [];
    remotePhotos = [];
    photosLoading = (rec.photos || []).length > 0;
    selectProgram(rec.program || "other", rec.programTitle);
    fillCard(rec);
    showBanner("تعدّلين تنفيذًا محفوظًا في سجل أعمالي (" + R.stageOf(rec) + "، المراجعة رقم " + (rec.rev || 1) + "). الحفظ يحدّث السجل نفسه ولا ينشئ منجزًا جديدًا.", true);
    photoStatus.textContent = "";
    const found = [];
    for (const hash of rec.photos || []) {
        try {
            const item = await R.getPhoto(hash);
            // صورة محفوظة في جهاز آخر: يبقى مرجعها في السجل ولا يُحذف عند الحفظ من هذا الجهاز.
            if (!item) { remotePhotos.push(hash); photoStatus.textContent = "بعض صور هذا التنفيذ غير محفوظة في هذا الجهاز (الصور لا تنتقل بين الأجهزة)."; continue; }
            found.push({ url: await blobToDataUrl(item.blob), hash, for: rec.photoFor?.[hash] || ALL_CLASSES });
        } catch { remotePhotos.push(hash); photoStatus.textContent = "تعذّر فتح بعض الصور في هذا المتصفح، ومرجعها باقٍ في السجل."; }
    }
    if (editingId !== rec.id) return;
    photos = [...found, ...photos];
    photosLoading = false;
    renderPhotos();
    renderCardSummary();
    updateHelpers("report");
    renderSend();
}

// ===== توقيع الموجهة وإرسال التقرير للمديرة =====
// يُرسل ما هو محفوظ في سجل أعمالي فقط، وبضغطة منها. الحالة بعدها تأتي من صفحة المديرة (reports.js).
const TR = window.TawjeehReports, TP = window.TawjeehPaper;
const sendStatus = document.getElementById("send-status");
const SIGN_KEY = "tawjeeh1448.sign";  // في هذا الجهاز فقط، ولا يُزامَن
const signPad = TP.signaturePad(document.getElementById("sign-pad"), () => { sendStatus.textContent = ""; });
const savedSign = () => { try { return localStorage.getItem(SIGN_KEY) || ""; } catch { return ""; } };
if (savedSign()) { document.getElementById("sign-keep").checked = true; signPad.load(savedSign()).catch(() => {}); }
const cardMatches = rec => TR.fingerprint({ ...formRecord(), photos: [...remotePhotos, ...photos.map(photo => photo.hash || "new")] }) === TR.fingerprint(rec);
function renderSend() {
    const rec = editingId ? R.get(editingId) : null;
    sendBox.hidden = !rec;
    if (!rec) return;
    const sent = TR.info(rec.id), same = TR.current(rec);
    document.getElementById("send-state").textContent = TR.describe(rec) || (rec.executed ? "لم يُرسل هذا التقرير بعد." : "البرنامج لم يُنفّذ بعد، ويمكن إرسال تقريره بعد التنفيذ.");
    document.getElementById("send-form").hidden = !rec.executed || (same && sent.state !== "returned");
    document.getElementById("send-go").textContent = sent ? "إعادة الإرسال للمديرة" : "إرسال للمديرة";
    if (sent) document.getElementById("send-external").checked = sent.external;
    document.getElementById("send-more").hidden = !sent;
    document.getElementById("send-open").hidden = !sent || sent.state === "approved";
    document.getElementById("send-approved").hidden = !sent?.approvedAt;
    document.getElementById("send-approved").textContent = sent?.state === "approved" ? "فتح التقرير المعتمد" : "فتح النسخة المعتمدة السابقة";
    document.getElementById("send-message").hidden = sent?.state !== "review";
    document.getElementById("send-share").textContent = sent?.external ? "إخفاؤه عن فريق التقييم" : "إظهاره لفريق التقييم بعد الاعتماد";
    document.getElementById("send-paper").hidden = !sent || sent.state === "approved" || !same;
}
async function sendTask(button, work) {
    button.disabled = true;
    sendStatus.textContent = "لحظة…";
    try { sendStatus.textContent = (await work()) || ""; }
    catch (error) { sendStatus.textContent = error?.message || "تعذّر تنفيذ الطلب."; }
    finally { button.disabled = false; renderSend(); }
}
async function sendReport() {
    const rec = R.get(editingId);
    if (!cardMatches(rec)) return "في البطاقة تعديل لم يُحفظ. اضغطي «حفظ التنفيذ في سجل أعمالي» أولًا ثم أرسلي.";
    if (remotePhotos.length) return "بعض صور هذا التقرير في جهاز آخر. أرسليه من الجهاز الذي أضفتِ منه الصور.";
    if (signPad.isEmpty()) return "وقّعي داخل المربع أولًا.";
    if (!TR.linked()) return "اربطي هذا الجهاز بالمزامنة أولًا من «الإعدادات».";
    if (!R.hasEvidence(rec) && !window.confirm("هذا التقرير بلا صور ولا رابط شاهد، ويبقى «منفذ غير موثق» حتى تعتمده المديرة. إرساله هكذا؟")) return "";
    if (rec.photos?.length && !window.confirm("سيُرسل التقرير بصوره إلى صفحة المديرة. تأكدتِ ألا يظهر فيه اسم طالبة ولا وجهها؟")) return "";
    const signature = signPad.image();
    try { if (document.getElementById("sign-keep").checked) localStorage.setItem(SIGN_KEY, signature); else localStorage.removeItem(SIGN_KEY); } catch { /* */ }
    buildReport(signature);
    let file;
    try { file = await TP.splitPages(await paperCanvas(paper.report)); }
    catch { return "تعذّر تجهيز ملف التقرير في هذا المتصفح. جرّبي Chrome."; }
    finally { paper.report.replaceChildren(); }
    const links = rec.links || {};
    await TR.act("send", {
        id: rec.id, fp: TR.fingerprint(rec), external: document.getElementById("send-external").checked, pdf: TP.toBase64(TP.buildPdf(file.pages, file.boxes)),
        meta: { title: rec.programTitle, program: rec.program, date: rec.date, week: R.weekOf(rec.date) || 0, photos: (rec.photos || []).length, target: rec.target, indicators: links.indicators, itemsMet: links.itemsMet,
            groups: R.GROUPS.filter(g => (links.groups || []).includes(g.first)).map(g => ({ first: g.first, name: g.name, total: g.items.length })) },
    });
    return "وصل التقرير إلى صفحة المديرة.";
}
document.getElementById("sign-clear").addEventListener("click", () => signPad.clear());
document.getElementById("send-go").addEventListener("click", event => sendTask(event.target, sendReport));
document.getElementById("send-open").addEventListener("click", event => sendTask(event.target, () => TR.openFile(editingId, false)));
document.getElementById("send-approved").addEventListener("click", event => sendTask(event.target, () => TR.openFile(editingId, true)));
document.getElementById("send-message").addEventListener("click", event => sendTask(event.target, async () => {
    const text = "السلام عليكم أستاذة ندى، وصل تقرير «" + TR.info(editingId).title + "» إلى صفحتك في منصة التوجيه الطلابي، وينتظر توقيعك واعتمادك.";
    try { await navigator.clipboard.writeText(text); return "نُسخت الرسالة. الصقيها وأرسليها بنفسك."; }
    catch { window.prompt("انسخي الرسالة:", text); return ""; }
}));
document.getElementById("send-share").addEventListener("click", event => sendTask(event.target, async () => {
    const on = !TR.info(editingId).external;
    await TR.act("external", { id: editingId, on });
    return on ? "سيظهر لفريق التقييم بعد اعتماده." : "أُخفي عن فريق التقييم.";
}));
document.getElementById("send-hide").addEventListener("click", event => sendTask(event.target, async () => {
    if (!window.confirm("إخفاء التقرير من صفحة المديرة وصفحة التقييم؟ يبقى في سجلك، وتبقى ملفاته في Drive.")) return "";
    await TR.act("hide", { id: editingId });
    await TR.refresh();
    return "أُخفي التقرير. يمكنك إرساله من جديد.";
}));
document.getElementById("paper-send").addEventListener("click", event => sendTask(event.target, async () => {
    const input = document.getElementById("paper-file"), files = [...input.files];
    if (!files.length) return "اختاري النسخة الموقّعة أولًا.";
    if (!window.confirm("تأكيد أن هذه النسخة عليها توقيع المديرة وختمها فعلًا؟ ستصبح حالة التقرير «معتمد».")) return "";
    await TR.act("paper", { id: editingId, fp: TR.info(editingId).fp, pdf: TP.toBase64(await TP.filesToPdf(files)) });
    input.value = "";
    return "حُفظت النسخة الموقّعة، وصار التقرير معتمدًا.";
}));
window.addEventListener("tawjeeh-records", () => renderSend());

// ===== خريطة الربط: تُعرض قبل الحفظ النهائي وتُصحَّح =====
function checkbox(value, checked, text, extraClass) {
    const label = make("label");
    label.className = "choice" + (extraClass ? " " + extraClass : "");
    const box = markInput(value, checked);
    label.append(box, document.createTextNode(" " + text));
    return label;
}
function renderLinkMap(rec, links) {
    const program = programs.get(rec.program);
    const week = R.weekOf(rec.date);
    const body = [];
    const head = make("dl");
    head.className = "map-head";
    [["البرنامج", program ? program.name : (rec.programTitle || "بدون برنامج من القائمة")], ["التاريخ والأسبوع", dateParts(rec.date).slice(0, 2).join(" · ") + (week ? " · الأسبوع " + week + " من الخطة الأسبوعية" : " · خارج أسابيع الفصل")],
        ["حالة العمل", rec.executed ? "نُفّذ" : "أُعدّ ولم يُنفّذ"], ["المرحلة بعد الحفظ", R.stageOf({ ...rec, photos: [...remotePhotos, ...photos] }) + (rec.executed && !photos.length && !remotePhotos.length && !rec.evidenceUrl ? " (أضيفي صورة أو رابطًا ليصبح موثقًا)" : "")]]
        .forEach(([k, v]) => head.append(make("dt", k), make("dd", v)));
    body.push(head);
    const dupes = R.findDuplicates(rec.program, rec.programTitle, rec.date, editingId);
    if (dupes.length) {
        const warn = make("div");
        warn.className = "callout warning";
        warn.append(make("strong", "يوجد في السجل تنفيذ لنفس البرنامج في نفس التاريخ. "), make("span", "إن كان هو نفسه فافتحيه وعدّليه بدل إنشاء سجل جديد."));
        dupes.forEach(d => { const a = make("a", " فتح «" + (d.programTitle || d.program) + "»"); a.href = "./forms.html?record=" + encodeURIComponent(d.id) + "#report"; warn.append(a); });
        const keep = checkbox("separate", false, "هذا تنفيذ مختلف، احفظيه سجلًا منفصلًا", "map-separate");
        warn.append(keep);
        body.push(warn);
    }
    // مجموعات استمارة المديرة وبنودها
    const groupsBox = make("fieldset");
    groupsBox.className = "map-groups";
    groupsBox.append(make("legend", "بنود استمارة تقييم المديرة"));
    const note = make("p", "المجموعة المؤشَّرة يُعرض فيها هذا التقرير شاهدًا داعمًا. أشّري تحتها البند الذي استوفى هذا التنفيذ متطلبه فعلًا؛ البنود التي تحتاج رصدًا في نور لا تُؤكَّد إلا بعد الرصد.");
    note.className = "caption";
    groupsBox.append(note);
    const ordered = [...R.GROUPS].sort((a, b) => (links.groups.includes(b.first) - links.groups.includes(a.first)) || a.first - b.first);
    ordered.forEach(g => {
        const box = make("details");
        box.className = "map-group";
        box.open = links.groups.includes(g.first);
        const summary = make("summary");
        const pick = checkbox(String(g.first), links.groups.includes(g.first), R.itemId(g.first) + " · " + g.name + (g.el ? " · العنصر " + g.el : ""), "map-group-pick");
        pick.querySelector("input").dataset.group = g.first;
        summary.append(pick);
        box.append(summary);
        const items = make("ul");
        items.className = "checklist";
        R.groupItems(g).forEach(it => {
            const li = make("li");
            const label = checkbox(it.id, links.itemsMet.includes(it.id), it.id + " · " + it.text + (it.noor ? " (يتطلب رصدًا في نور: أشّريه بعد الرصد فقط)" : ""));
            label.querySelector("input").dataset.item = it.id;
            label.querySelector("input").dataset.of = g.first;
            li.append(label);
            items.append(li);
        });
        box.append(items);
        groupsBox.append(box);
    });
    body.push(groupsBox);
    const elBox = make("fieldset");
    elBox.append(make("legend", "عناصر السلم العشرة"));
    const elGrid = make("div");
    elGrid.className = "choice-grid";
    R.ELEMENTS.forEach(e => { const c = checkbox(String(e.n), links.elements.includes(e.n), e.n + ". " + e.name); c.querySelector("input").dataset.element = e.n; elGrid.append(c); });
    elBox.append(elGrid);
    body.push(elBox);
    const indBox = make("fieldset");
    indBox.append(make("legend", "مؤشرات التقويم الخارجي"));
    const indGrid = make("div");
    indGrid.className = "choice-grid";
    R.INDICATORS.forEach(i => { const c = checkbox(i.id, links.indicators.includes(i.id), i.id + " · " + i.short); c.querySelector("input").dataset.indicator = i.id; indGrid.append(c); });
    indBox.append(indGrid);
    body.push(indBox);
    const noor = make("p", "هذا التقرير لا يرصد شيئًا في نور: البنود التي تتطلب رصدًا في نور تُرصد فيه مباشرة، ولا تُؤشَّر هنا قبل الرصد.");
    noor.className = "callout";
    body.push(noor);
    linkMapBody.replaceChildren(...body);
}
// تأشير بند يؤشّر مجموعته تلقائيًا، وإلغاء المجموعة يلغي بنودها.
linkMapBody.addEventListener("change", event => {
    const input = event.target;
    if (input.dataset.item && input.checked) { const g = linkMapBody.querySelector(`[data-group="${input.dataset.of}"]`); if (g) g.checked = true; }
    if (input.dataset.group && !input.checked) linkMapBody.querySelectorAll(`[data-of="${input.dataset.group}"]`).forEach(x => { x.checked = false; });
});
function readLinkMap() {
    const pick = sel => [...linkMapBody.querySelectorAll(sel)].filter(x => x.checked);
    return {
        week: R.weekOf(pendingMap.rec.date),
        groups: pick("[data-group]").map(x => Number(x.dataset.group)),
        itemsMet: pick("[data-item]").map(x => x.dataset.item),
        elements: pick("[data-element]").map(x => Number(x.dataset.element)),
        indicators: pick("[data-indicator]").map(x => x.dataset.indicator),
        confirmed: true,
    };
}
function openLinkMap() {
    if (!R) { driveStatus.textContent = "تعذّر تحميل سجل أعمالي في هذا المتصفح."; return; }
    if (!cardIsReady()) return;
    const rec = formRecord();
    if (rec.review === "معتمد" && !(editingId && R.get(editingId)?.review === "معتمد") &&
        !window.confirm("اخترتِ «اعتمدته المديرة فعلًا». لا تختاريه إلا إذا اعتمدته المديرة بالفعل. متابعة؟")) return;
    driveStatus.textContent = "";
    const old = editingId ? R.get(editingId) : null;
    // عند التعديل تبقى اختياراتك السابقة، وإن تغيّر البرنامج تُقترح روابطه الجديدة.
    const links = old?.links && old.program === rec.program ? { ...R.suggest(rec), ...old.links } : R.suggest(rec);
    // عمل محوَّل من السجل السابق: مؤشراته القديمة تُقترح أيضًا، وتصحّحينها في الخريطة.
    if (pendingLegacyId && pendingLegacyIndicators.length) links.indicators = [...new Set([...(links.indicators || []), ...pendingLegacyIndicators])];
    pendingMap = { rec };
    renderLinkMap(rec, links);
    linkMapStatus.textContent = "";
    linkMap.hidden = false;
    linkMap.scrollIntoView({ block: "start" });
    document.getElementById("link-map-save").focus({ preventScroll: true });
}
async function confirmLinkMap() {
    const button = document.getElementById("link-map-save");
    const separate = linkMapBody.querySelector(".map-separate input");
    if (separate && !separate.checked) { linkMapStatus.textContent = "يوجد تنفيذ بنفس البرنامج والتاريخ: افتحيه وعدّليه، أو أشّري أنه تنفيذ مختلف."; return; }
    if (editingId && (R.get(editingId)?.updated || 0) > loadedAt &&
        !window.confirm("عُدّل هذا التقرير من جهاز أو تبويب آخر بعد أن فتحتِه هنا. «موافق» تحفظ نسختك الحالية مكانه، و«إلغاء» توقف الحفظ لتفتحي النسخة الأحدث أولًا.")) { linkMapStatus.textContent = "لم يُحفظ. حدّثي الصفحة لفتح النسخة الأحدث."; return; }
    const before = editingId ? R.get(editingId) : null;
    if (before && window.TawjeehReports.info(editingId)?.state === "approved" && window.TawjeehReports.current(before) && !cardMatches(before) &&
        !window.confirm("هذا التقرير معتمد من المديرة. حفظ التعديل يلغي حالة «معتمد» حتى تعيدي إرساله وتعتمده من جديد، وتبقى النسخة المعتمدة السابقة محفوظة. متابعة؟")) { linkMapStatus.textContent = "لم يُحفظ التعديل، والتقرير ما زال معتمدًا."; return; }
    button.disabled = true;
    linkMapStatus.textContent = "جارٍ الحفظ…";
    try {
        const id = editingId || R.newId();
        const key = currentKey;
        // الصور: تُحفظ مرة واحدة ببصمتها في هذا المتصفح فقط.
        const hashes = editingId ? [...remotePhotos] : [];
        for (const photo of photos.filter(p => p.url)) {
            if (!photo.hash) photo.hash = await R.putPhoto(await blobFromDataUrl(photo.url));
            if (!hashes.includes(photo.hash)) hashes.push(photo.hash);
        }
        const rec = formRecord();  // بعد حفظ الصور حتى يُسجَّل لكل صورة فصلها
        // صورة التقرير: شاهد واحد لكل سجل بمعرّفه rec:… فالتعديل يستبدلها ولا يكررها.
        let snapshot = false;
        buildReport();
        try {
            const blob = await paperToPng(paper.report);
            await evidencePut({ id: "rec:" + id, record: id, kind: "report", program: rec.programTitle || rec.program, title: rec.programTitle, date: rec.date, blob, saved: Date.now() });
            snapshot = true;
        } catch { /* يبقى السجل ونصه ولو تعذّرت صورة التقرير */ }
        finally { paper.report.replaceChildren(); }
        const old = editingId ? R.get(editingId) : null;
        const saved = R.save({ ...(old || {}), ...rec, id, photos: hashes, snapshot: snapshot || !!old?.snapshot, links: readLinkMap(), legacyId: old?.legacyId || pendingLegacyId || "" });
        pendingLegacyId = "";
        editingId = saved.id;
        loadedAt = saved.updated;
        const url = new URL(location.href);
        url.searchParams.set("record", saved.id);
        history.replaceState(null, "", url.pathname + url.search + "#report");
        url.searchParams.delete("program");
        draftTimers.report.cancel();
        dropCardDraft(key);
        linkMap.hidden = true;
        showBanner((saved.rev > 1 ? "حُدّث السجل نفسه (المراجعة رقم " + saved.rev + ")" : "حُفظ التنفيذ في سجل أعمالي") + ": " + R.stageOf(saved) +
            (snapshot ? "، وصورة التقرير في «شواهدي»" : "، وتعذّرت صورة التقرير في هذا المتصفح") + ".", true);
        renderSend();
        recBanner.scrollIntoView({ block: "start" });
    } catch (error) {
        linkMapStatus.textContent = "تعذّر الحفظ في هذا المتصفح (" + (error?.message || error) + "). لم يُحفظ شيء جديد.";
    } finally { button.disabled = false; }
}
document.getElementById("link-map-save").addEventListener("click", confirmLinkMap);
document.getElementById("link-map-back").addEventListener("click", () => { linkMap.hidden = true; forms.report.querySelector('[data-action="record"]').focus(); });
forms.report.querySelector('[data-action="record"]').addEventListener("click", openLinkMap);

for (const [name, form] of Object.entries(forms)) {
    form.elements.date.value = today();
    form.addEventListener("submit", event => event.preventDefault());
    form.addEventListener("input", event => {
        if (event.target === photoInput || event.target === form.elements.program) return;
        if (name === "report") linkMap.hidden = true;
        updateHelpers(name);
        draftTimers[name]?.schedule();
        if (name === "poster") previewTimer.schedule();
    });
    form.elements.program?.addEventListener("change", () => {
        applyProgram(name);
        updateHelpers(name);
        draftTimers[name].schedule();
        if (name === "poster") previewTimer.schedule();
    });
    form.querySelector('[data-action="print"]').addEventListener("click", () => {
        if (name === "report" && !cardIsReady()) return;
        if (name !== "poster") { openPreview(); return; }
        preparePrint();
        printRequested = true;
        try {
            window.print();
        } finally {
            printRequested = false;
        }
    });
    form.querySelector('[data-action="clear"]').addEventListener("click", () => {
        if (name === "referral" || window.confirm("هل تريدين مسح الحقول والمسودة؟")) resetForm(name);
    });
}

renderChoices(procedureGroup, procedures);
// ما يُفتح أولًا: عمل محفوظ (?record=)، أو عمل من السجل السابق (?legacy=)، أو برنامج الأسبوع (?program=&week=)، أو آخر مسودة.
function startCard() {
    const params = new URLSearchParams(location.search);
    const legacyId = params.get("legacy"), program = params.get("program");
    const saved = editingId && R ? R.get(editingId) : null;
    const converted = !saved && legacyId && R ? R.list().find(rec => rec.legacyId === legacyId) : null;
    editingId = null;
    cardReady = true;
    selectProgram("");
    fillCard({});
    if (saved && !saved.deleted) loadRecord(saved);
    else if (converted) loadRecord(converted);  // حُوِّل من قبل: يُفتح تقريره نفسه، لا نسخة ثانية
    else if (legacyId && openLegacy(legacyId)) { /* عُبّئ من السجل السابق */ }
    else if (programs.has(program)) openProgramCard(program, Number(params.get("week")) || 0);
    else {
        const latest = Object.entries(readCards()).sort((a, b) => b[1].t - a[1].t)[0];
        if (latest) openCard(latest[0]);
    }
    updateHelpers("report");
}
function openLegacy(id) {
    let d = null;
    try { d = JSON.parse(sessionStorage.getItem("tawjeeh1448.legacyOpen") || "null"); } catch { d = null; }
    if (!d || d.legacyId !== id || !/^[A-Za-z0-9_-]{1,40}$/.test(id)) return false;
    pendingLegacyId = id;
    pendingLegacyIndicators = (Array.isArray(d.indicators) ? d.indicators : []).filter(x => /^S[1-7]$/.test(x));
    selectProgram(d.program || "other", d.title);
    const date = /^\d{4}-\d{2}-\d{2}$/.test(d.date || "") ? d.date : "";
    fillCard({ programTitle: d.title || "", date, outcomeNote: d.desc || "", evidenceUrl: /^https:\/\//.test(d.evidenceUrl || "") ? d.evidenceUrl : "",
        classes: d.executed === false ? [] : [{ name: NO_CLASS, date, count: "" }] });
    showBanner("تحوّلين عملًا من سجلك السابق إلى تقرير في سجل أعمالي" + (d.when ? " (تاريخه في السجل السابق: " + d.when + ")" : "") + ". أكملي التاريخ والمستفيدات ثم احفظي: يظهر بعدها مرة واحدة مكان العمل القديم، وتبقى بياناته القديمة محفوظة كما هي.", false);
    return true;
}
restoreDraft("poster");
Object.keys(forms).forEach(updateHelpers);

window.addEventListener("pagehide", () => {
    Object.values(draftTimers).forEach(timer => timer.flush());
    resetForm("referral");
});

activateTab(location.hash.slice(1));
loadPrograms().then(startCard);
if (document.fonts) {
    document.fonts.load('700 40px "IBM Plex Sans Arabic"', "التوجيه الطلابي")
        .then(() => { if (activeTab === "poster") drawPoster(); })
        .catch(() => { if (activeTab === "poster") drawPoster(); });
}
if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
}
