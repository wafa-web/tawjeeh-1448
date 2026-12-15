"use strict";

const school = "الابتدائية العاشرة بالرس";
const year = "1448هـ";
const other = "أخرى";
const methods = ["محاضرة", "ورشة", "مسابقة", "إذاعة مدرسية", "جلسة جمعية", "جلسة فردية",
    "لقاء أولياء أمور", "مطويات ونشرات", "عرض مرئي", "لوحة جدارية", other];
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

function reportDefaults(program = {}) {
    const objectiveLines = (values, checked) => (values || []).map(value => ({ value, checked }));
    return {
        fields: {
            programTitle: program.name || "",
            domain: (program.domain || []).join("، "),
            target: program.target_group || "",
        },
        missing: Boolean(program.objectives_missing),
        objectives: program.objectives_missing ? [] : objectiveLines(program.objectives, true),
        official: program.objectives_missing ? [] : objectiveLines(program.official_objectives, false),
        methods: program.suggested_methods || [],
        outcomes: [...new Set([...(program.suggested_outcomes || []), ...outcomeBank])],
        recommendations: [...new Set([...(program.suggested_recommendations || []), ...recommendationBank])],
    };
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
const reportGroups = {
    methods: document.getElementById("methods"),
    objectives: document.getElementById("objectives"),
    official: document.getElementById("official-lines"),
    outcomes: document.getElementById("outcomes"),
    recommendations: document.getElementById("recommendations"),
};
const officialDetails = document.getElementById("official-objectives");
const missingObjectives = document.getElementById("missing-objectives");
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

function appendObjective(group, { value, checked }) {
    const number = arabicNumber.format(group.children.length + 1);
    const description = (group === reportGroups.official ? "الهدف الرسمي " : "الهدف ") + number;
    const row = make("div");
    row.className = "objective-line";
    const label = make("label");
    label.className = "choice";
    const input = markInput("", checked);
    input.setAttribute("aria-label", "تضمين " + description);
    label.append(input);
    const field = make("textarea");
    field.rows = 2;
    field.value = value;
    field.setAttribute("aria-label", description);
    row.append(label, field);
    group.append(row);
    return field;
}

function renderReportLists(defaults, selected = {}) {
    renderChoices(reportGroups.methods, methods, selected.methods || defaults.methods);
    renderChoices(reportGroups.outcomes, defaults.outcomes, selected.outcomes);
    renderChoices(reportGroups.recommendations, defaults.recommendations, selected.recommendations);
    for (const name of ["objectives", "official"]) {
        reportGroups[name].replaceChildren();
        defaults[name].forEach(line => appendObjective(reportGroups[name], line));
    }
    officialDetails.hidden = defaults.official.length === 0;
    officialDetails.open = Boolean(selected.officialOpen) && !officialDetails.hidden;
    missingObjectives.hidden = !defaults.missing;
}

function checkedValues(group) {
    return [...group.querySelectorAll("input:checked")].map(input => input.value);
}

function objectiveState(group) {
    return [...group.children].map(row => ({
        value: row.querySelector("textarea").value,
        checked: row.querySelector("input").checked,
    }));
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
    const state = { fields: readFields(forms[name]) };
    state.fields.program = pendingPrograms[name] || state.fields.program;
    if (name === "report") {
        state.lists = {
            methods: checkedValues(reportGroups.methods),
            objectives: objectiveState(reportGroups.objectives),
            official: objectiveState(reportGroups.official),
            officialOpen: officialDetails.open,
            missing: !missingObjectives.hidden,
            outcomes: [...reportGroups.outcomes.querySelectorAll("input")].map(input => input.value),
            recommendations: [...reportGroups.recommendations.querySelectorAll("input")].map(input => input.value),
            outcomesChecked: checkedValues(reportGroups.outcomes),
            recommendationsChecked: checkedValues(reportGroups.recommendations),
        };
    }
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
    if (name === "report" && state.lists) {
        renderReportLists(state.lists, {
            outcomes: state.lists.outcomesChecked,
            recommendations: state.lists.recommendationsChecked,
            officialOpen: state.lists.officialOpen,
        });
    }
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
    }
}

function applyProgram(name) {
    const form = forms[name];
    const program = programs.get(form.elements.program.value);
    if (name === "report") {
        const defaults = reportDefaults(program);
        setFields(form, defaults.fields);
        renderReportLists(defaults);
    } else {
        setFields(form, {
            title: program?.name || "",
            tagline: shortenGoal(program?.general_goal),
            target: program?.target_group || "",
        });
    }
}

function updateHelpers(name) {
    const fields = forms[name].elements;
    const [weekday, , hijri] = dateParts(fields.date.value);
    dateDescriptions[name].textContent = [weekday, hijri].filter(Boolean).join(" · ");
    if (name === "report") {
        fields.otherMethod.closest("label").hidden = !checkedValues(reportGroups.methods).includes(other);
    }
    if (name === "referral") {
        fields.otherReason.closest("label").hidden = fields.reason.value !== other;
        fields.otherRecipient.closest("label").hidden = fields.recipient.value !== other;
        fields.otherProcedure.closest("label").hidden = !checkedValues(procedureGroup).includes(other);
    }
}

const photoInput = document.getElementById("photo-input");
const photoList = document.getElementById("photo-list");
const photoStatus = document.getElementById("photo-status");
let photos = [];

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
            (photoList.querySelectorAll("button")[index] || photoInput).focus();
        });
        figure.append(photoImage(photo, index + 1), remove);
        return figure;
    }));
}

photoInput.addEventListener("change", () => {
    const files = [...photoInput.files];
    photoInput.value = "";
    const images = files.filter(file => !file.type || file.type.startsWith("image/"));
    const available = 4 - photos.length;
    photoStatus.textContent = images.length > available ? "يمكن إضافة أربع صور فقط." : "";
    if (images.length !== files.length) photoStatus.textContent += " اختاري ملفات صور.";
    for (const file of images.slice(0, available)) {
        const photo = {};
        photos.push(photo);
        const reader = new FileReader();
        const failed = () => {
            if (!photos.includes(photo)) return;
            photos = photos.filter(item => item !== photo);
            photoStatus.textContent = "تعذّرت قراءة إحدى الصور.";
            renderPhotos();
        };
        reader.addEventListener("error", failed);
        reader.addEventListener("load", () => {
            if (!photos.includes(photo)) return;
            const image = new Image();
            image.onerror = failed;
            image.onload = () => {
                if (!photos.includes(photo)) return;
                photo.url = reader.result;
                renderPhotos();
            };
            image.src = reader.result;
        });
        reader.readAsDataURL(file);
    }
});

document.getElementById("add-objective").addEventListener("click", () => {
    appendObjective(reportGroups.objectives, { value: "", checked: true }).focus();
    draftTimers.report.schedule();
});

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

function buildReport() {
    const fields = readFields(forms.report);
    const appliedMethods = withOther(checkedValues(reportGroups.methods), fields.otherMethod);
    const objectives = [...objectiveState(reportGroups.objectives), ...objectiveState(reportGroups.official)]
        .filter(line => line.checked && line.value.trim()).map(line => line.value.trim());
    paper.report.replaceChildren(
        printHeader("تقرير تنفيذ برنامج إرشادي", fields.school, fields.year),
        printTable([
            ["الصفة", fields.role], ["البرنامج", fields.programTitle], ["المجال", fields.domain],
            ["الفئة المستهدفة", fields.target], ["التاريخ", dateParts(fields.date).join(" · ")],
            ["المكان", fields.place], ["الوقت", formatTime(fields.time)],
            ["أساليب التنفيذ", appliedMethods.join("، ")], ["عدد المستفيدات", fields.beneficiaries],
        ]),
        printList("الأهداف", objectives, "", true),
        printList("النتائج", checkedValues(reportGroups.outcomes), fields.outcomeNote),
        printList("التوصيات", checkedValues(reportGroups.recommendations), fields.recommendationNote),
    );
    const readyPhotos = photos.filter(photo => photo.url);
    if (readyPhotos.length) {
        const grid = make("div");
        grid.className = "print-photos";
        grid.append(...readyPhotos.map((photo, index) => photoImage(photo, index + 1)));
        paper.report.append(make("h2", "صور التنفيذ"), grid);
    }
    paper.report.append(printSignatures());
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
    let card = "#f4fffd";
    let accent = deepPink;
    let detailFill = light;
    if (fields.template === "pink") {
        backdrop = pink;
        card = "#fffbfd";
        accent = deepPink;
        detailFill = "#fce8f1";
    } else if (fields.template === "gradient") {
        backdrop = ctx.createLinearGradient(0, 0, 1080, designHeight);
        backdrop.addColorStop(0, tiffany);
        backdrop.addColorStop(1, pink);
        card = white;
    } else if (fields.template === "elegant") {
        backdrop = tiffany;
        card = white;
        detailFill = "#fce8f1";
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
// شواهد حُفظت قبل هذا التحديث بلا ربط: تُصنَّف الآن تلقائيًا. وروابط شواهد لم تعد موجودة تُزال.
function syncEvidenceLinks(items) {
    const links = readEvidenceLinks();
    const present = new Set(items.map(item => item.id));
    let changed = false;
    items.forEach(item => {
        if (links[item.id]) return;
        links[item.id] = {
            kind: item.kind || "report", program: item.program, title: item.title || item.program, date: item.date, saved: item.saved,
            ids: classifyEvidence([item.program, item.title].join(" ")), auto: true,
        };
        changed = true;
    });
    Object.keys(links).forEach(id => { if (!present.has(id)) { delete links[id]; changed = true; } });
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
    const width = 794;
    const holder = make("div");
    holder.className = "snapshot-root";
    holder.style.cssText = "position:fixed;top:0;left:-20000px;width:" + width + "px";
    const clone = source.cloneNode(true);
    holder.append(clone);
    document.body.append(holder);
    const height = Math.ceil(holder.getBoundingClientRect().height) + 24;
    holder.remove();
    holder.removeAttribute("style");
    const xhtml = new XMLSerializer().serializeToString(holder);
    const scale = 2;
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
    return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("blob")), "image/png"));
}
const safeName = text => String(text || "").replace(/[\\/:*?"<>|]+/g, "-").trim();
function evidenceFileName(item) {
    return `${item.kind === "poster" ? "إعلان" : "شواهد"} - ${safeName(item.program)} - ${item.date || "بدون تاريخ"}.png`;
}
async function saveReportEvidence() {
    const fields = readFields(forms.report);
    const program = (fields.programTitle || "").trim() || "برنامج بدون اسم";
    const date = fields.date || today();
    paperSaved.textContent = "جارٍ حفظ صورة التقرير في «شواهدي»…";
    paperLink.replaceChildren();
    try {
        const blob = await paperToPng(paper.report);
        const item = { id: program + "|" + date, program, date, blob, saved: Date.now() };
        lastSnapshot = item;
        paperImage.hidden = false;
        paperDrive.hidden = false;
        try {
            await evidencePut(item);
            linkEvidence(item, "report", program);
            paperSaved.textContent = `حُفظت صورة التقرير في «شواهدي» ضمن: ${program}.`;
            renderLinkEditor(paperLink, item.id);
        } catch {
            paperSaved.textContent = "تعذّر الحفظ في هذا المتصفح، لكن يمكنكِ تنزيل الصورة.";
        }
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
    const fields = readFields(forms.report);
    const program = (fields.programTitle || "").trim() || "برنامج بدون اسم";
    const date = fields.date || today();
    // يُفتح المجلد فورًا مع الضغطة حتى لا يمنعه المتصفح.
    const folderTab = window.open(driveFolderUrl(program), "_blank");
    driveStatus.textContent = "جارٍ تجهيز صورة التقرير…";
    buildReport();
    try {
        const blob = await paperToPng(paper.report);
        const item = { id: program + "|" + date, program, date, blob, saved: Date.now() };
        let linked = null;
        try { await evidencePut(item); linked = linkEvidence(item, "report", program); } catch { /* يكفي التنزيل */ }
        downloadBlob(blob, evidenceFileName(item));
        driveStatus.textContent = (folderTab
            ? "نزلت الصورة، وفُتح مجلد البرنامج في Drive في تبويب جديد: اسحبي الصورة إليه."
            : "نزلت الصورة. افتحي مجلد البرنامج في Drive واسحبيها إليه.") +
            (linked ? (linked.ids.length ? " وصُنِّف الشاهد تحت: " + linked.ids.map(indicatorLabel).join("، ") + " (غيّريه من «شواهدي»)."
                : " ولم يُطابَق مؤشر تلقائيًا؛ اختاري مؤشره من «شواهدي».") : "");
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
        syncEvidenceLinks([]);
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
            renderLinkEditor(linkBox, item.id);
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
        renderReportLists(reportDefaults());
        photos = [];
        photoStatus.textContent = "";
        paper.report.replaceChildren();
        renderPhotos();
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

for (const [name, form] of Object.entries(forms)) {
    form.elements.date.value = today();
    form.addEventListener("submit", event => event.preventDefault());
    form.addEventListener("input", event => {
        if (event.target === photoInput || event.target === form.elements.program) return;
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

renderReportLists(reportDefaults());
renderChoices(procedureGroup, procedures);
restoreDraft("report");
restoreDraft("poster");
Object.keys(forms).forEach(updateHelpers);
officialDetails.querySelector("summary").addEventListener("click", () => draftTimers.report.schedule());

window.addEventListener("pagehide", () => {
    Object.values(draftTimers).forEach(timer => timer.flush());
    resetForm("referral");
});

activateTab(location.hash.slice(1));
loadPrograms();
if (document.fonts) {
    document.fonts.load('700 40px "IBM Plex Sans Arabic"', "التوجيه الطلابي")
        .then(() => { if (activeTab === "poster") drawPoster(); })
        .catch(() => { if (activeTab === "poster") drawPoster(); });
}
if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
}
