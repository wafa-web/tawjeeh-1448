/**
 * مزامنة موقع «أعمال التوجيه الطلابي 1448» بين الأجهزة.
 * يحفظ ما تؤشّرينه في الموقع (المهام، والشواهد، وأرقام نور، وسجل أعمالي) في جدول
 * «مزامنة أعمال التوجيه 1448» في حسابك، ويعيده لأي جهاز فيه رابط المزامنة.
 *
 * التركيب مرة واحدة:
 * 1) script.google.com > مشروع جديد > الصقي هذا الكود مكان الموجود > احفظي.
 * 2) نشر (Deploy) > نشر جديد > النوع: تطبيق ويب > التنفيذ بصفتي: أنا > من يمكنه الوصول: أي شخص > نشر > السماح بالأذونات.
 * 3) من القائمة اختاري الدالة setup ثم «تشغيل»، وافتحي «سجل التنفيذ»: ستجدين «رابط المزامنة».
 * 4) في الموقع، قسم «المزامنة بين أجهزتي»: الصقي الرابط واضغطي «ربط». كرري الخطوة 4 في كل جهاز.
 */
const SHEET_ID = '1v7suTJa4cNeQjn1U7lGOEAC2EYihHXUyo_zITD2AMCU';
const KEYS = ['tawjeeh1448.board.v1', 'tawjeeh1448.worklog.v1', 'tawjeeh1448.evlinks.v1', 'tawjeeh1448.mylinks.v1'];
// سجلات التنفيذ الموحدة: مفتاح لكل تنفيذ (نص فقط، بلا صور ولا أسماء طالبات).
// التحديث: الصقي هذا الملف مكان الكود في المشروع نفسه، ثم «نشر > إدارة عمليات النشر > تعديل > إصدار جديد».
// بهذه الطريقة يبقى رابط المزامنة ومفتاحه كما هما؛ لا تنشئي «نشرًا جديدًا» لأنه يغيّر الرابط.
const REC_RE = /^tawjeeh1448\.rec\.[A-Za-z0-9_-]{6,40}$/;
const allowed_ = k => KEYS.indexOf(k) >= 0 || REC_RE.test(String(k));

function setup() {
  const p = PropertiesService.getScriptProperties();
  let k = p.getProperty('KEY');
  if (!k) { k = Utilities.getUuid().replace(/-/g, ''); p.setProperty('KEY', k); }
  sheet_();
  const url = ScriptApp.getService().getUrl();
  if (!url) { Logger.log('انشري المشروع أولًا تطبيقَ ويب (الخطوة 2)، ثم شغّلي setup مرة أخرى.'); return; }
  Logger.log('رابط المزامنة (لا تشاركيه مع أحد): ' + url + '?k=' + k);
}

function sheet_() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName('state');
  if (!sh) {
    sh = ss.getSheets()[0];
    sh.setName('state');
    sh.clear();
    sh.getRange(1, 1, 1, 3).setValues([['المفتاح', 'البيانات', 'آخر تعديل (ms)']]);
    sh.setFrozenRows(1);
  }
  return sh;
}

function ok_(k) {
  const key = PropertiesService.getScriptProperties().getProperty('KEY');
  return !!key && k === key;
}

function readAll_() {
  const sh = sheet_();
  const last = sh.getLastRow();
  const rows = last > 1 ? sh.getRange(2, 1, last - 1, 3).getValues() : [];
  const out = {};
  rows.forEach(r => { if (allowed_(r[0])) out[r[0]] = { value: String(r[1]), t: Number(r[2]) || 0 }; });
  return out;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  if (!ok_(e.parameter.k)) return json_({ ok: false, error: 'key' });
  return json_({ ok: true, v: 2, data: readAll_() });
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'json' }); }
  if (body.action) return json_(reports_(body));
  if (!ok_(body.k)) return json_({ ok: false, error: 'key' });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = sheet_();
    const last = sh.getLastRow();
    const keys = last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues().map(r => r[0]) : [];
    const times = last > 1 ? sh.getRange(2, 3, last - 1, 1).getValues().map(r => Number(r[0]) || 0) : [];
    (body.items || []).forEach(it => {
      if (!allowed_(it.key) || typeof it.value !== 'string' || it.value.length > 45000) return;
      const t = Number(it.t) || Date.now();
      const i = keys.indexOf(it.key);
      if (i < 0) { sh.appendRow([it.key, it.value, t]); keys.push(it.key); times.push(t); }
      // تعديل بُني على نسخة أقدم مما في الجدول: يُرفض، فيدمجه الموقع مع الأحدث ثم يعيد إرساله.
      else if (it.prev !== undefined && Number(it.prev) !== times[i]) return;
      else if (t >= times[i]) { sh.getRange(i + 2, 2, 1, 2).setValues([[it.value, t]]); times[i] = t; }
    });
  } finally { lock.releaseLock(); }
  return json_({ ok: true, v: 2, data: readAll_() });
}

// ===== التقارير المرسلة: توقيع المديرة واعتمادها، وعرض فريق التقييم الخارجي =====
// ثلاثة مفاتيح منفصلة: KEY للموجهة، وPKEY لصفحة المديرة (معه رمز تختاره المديرة)، وXKEY لصفحة التقييم.
// مفتاحا العرض لا يفتحان لوحة الموجهة ولا سجلاتها. ملفات PDF في مجلد خاص في Drive لا يُشارَك مع أحد.
const REPORTS_FOLDER = 'تقارير التوجيه الطلابي 1448 (المنصة)';
const MAX_PDF = 16000000; // طول النص المرمّز، قرابة 12 ميغابايت
const PIN_TRIES = 5, PIN_WAIT = 15 * 60 * 1000;

const props_ = () => PropertiesService.getScriptProperties();
const fail_ = (error, message) => ({ ok: false, r: 1, error: error, message: message || '' });

function reports_(b) {
  const lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (err) { return fail_('busy', 'الخدمة مشغولة، أعيدي المحاولة بعد لحظات.'); }
  try {
    const k = String(b.k || ''), p = props_();
    const role = !k ? '' : k === p.getProperty('KEY') ? 'owner' : k === p.getProperty('PKEY') ? 'principal' : k === p.getProperty('XKEY') ? 'external' : '';
    if (!role) return fail_('key', 'هذا الرابط غير صحيح أو أُوقف.');
    const name = String(b.action), acts = ACTIONS_[role];
    if (!Object.prototype.hasOwnProperty.call(acts, name)) return fail_('action', 'إجراء غير متاح.');
    if (role === 'principal' && name !== 'hello' && name !== 'setPin') { const bad = pin_(b.pin); if (bad) return bad; }
    return Object.assign({ ok: true, r: 1, role: role }, acts[name](b));
  } catch (err) {
    return err && err.code ? fail_(err.code, err.message) : fail_('server', String(err && err.message || err));
  } finally { lock.releaseLock(); }
}
function stop_(code, message) { const e = new Error(message); e.code = code; throw e; }

// ----- رمز المديرة: لا يُحفظ نصه، وبعد خمس محاولات خاطئة يُقفل ربع ساعة -----
function hash_(text) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8));
}
function pin_(pin) {
  const p = props_(), saved = p.getProperty('PIN_HASH');
  if (!saved) return fail_('pin-new', 'اختاري رمزًا أولًا.');
  if (Number(p.getProperty('PIN_UNTIL') || 0) > Date.now()) return fail_('pin-locked', 'محاولات كثيرة. انتظري ربع ساعة ثم أعيدي المحاولة.');
  if (hash_(p.getProperty('PIN_SALT') + String(pin || '')) === saved) {
    if (p.getProperty('PIN_FAILS')) p.deleteProperty('PIN_FAILS');
    return null;
  }
  const n = Number(p.getProperty('PIN_FAILS') || 0) + 1;
  if (n >= PIN_TRIES) { p.setProperty('PIN_UNTIL', String(Date.now() + PIN_WAIT)); p.deleteProperty('PIN_FAILS'); }
  else p.setProperty('PIN_FAILS', String(n));
  return fail_('pin', 'الرمز غير صحيح.');
}
function clearPin_() { ['PIN_HASH', 'PIN_SALT', 'PIN_FAILS', 'PIN_UNTIL'].forEach(k => props_().deleteProperty(k)); }

// ----- الجدول «reports»: صف لكل تقرير، وبياناته نص JSON -----
function reportSheet_() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName('reports');
  if (!sh) { sh = ss.insertSheet('reports'); sh.getRange(1, 1, 1, 3).setValues([['المعرّف', 'البيانات', 'آخر تعديل (ms)']]); sh.setFrozenRows(1); }
  return sh;
}
function reportRows_() {
  const sh = reportSheet_(), last = sh.getLastRow();
  const rows = last > 1 ? sh.getRange(2, 1, last - 1, 2).getValues() : [];
  return rows.map((r, i) => ({ row: i + 2, id: String(r[0]), m: JSON.parse(r[1]) }));
}
function find_(id) { return reportRows_().filter(x => x.id === String(id))[0] || null; }
function need_(id) { return find_(id) || stop_('missing', 'التقرير غير موجود.'); }
function put_(id, m) {
  const sh = reportSheet_(), old = find_(id), text = JSON.stringify(m);
  if (text.length > 45000) stop_('size', 'بيانات التقرير أكبر من الحد.');
  if (old) sh.getRange(old.row, 2, 1, 2).setValues([[text, Date.now()]]);
  else sh.appendRow([id, text, Date.now()]);
}

// ----- الملفات -----
function folder_(program) {
  const p = props_();
  let root = null;
  const saved = p.getProperty('FOLDER');
  if (saved) { try { root = DriveApp.getFolderById(saved); if (root.isTrashed()) root = null; } catch (err) { root = null; } }
  if (!root) { root = DriveApp.createFolder(REPORTS_FOLDER); p.setProperty('FOLDER', root.getId()); }
  const it = root.getFoldersByName(program);
  return it.hasNext() ? it.next() : root.createFolder(program);
}
const clean_ = (v, n) => String(v === undefined || v === null ? '' : v).slice(0, n);
const fileName_ = v => clean_(v, 90).replace(/[\\/:*?"<>|\n\r]+/g, '-').trim() || 'برنامج';
function savePdf_(b64, m, label) {
  if (typeof b64 !== 'string' || !b64 || b64.length > MAX_PDF) stop_('size', 'ملف التقرير فارغ أو أكبر من الحد. قلّلي عدد الصور.');
  const bytes = Utilities.base64Decode(b64);
  if (!(bytes[0] === 37 && bytes[1] === 80 && bytes[2] === 68 && bytes[3] === 70)) stop_('type', 'الملف ليس PDF.');
  const name = 'تقرير ' + fileName_(m.title) + (m.week ? ' - الأسبوع ' + m.week : '') + (m.date ? ' - ' + m.date : '') + ' - ' + label + '.pdf';
  return folder_(fileName_(m.title)).createFile(Utilities.newBlob(bytes, 'application/pdf', name)).getId();
}
function trash_(id) { if (id) { try { DriveApp.getFileById(id).setTrashed(true); } catch (err) { /* حُذف من قبل */ } } }
function readPdf_(id) {
  if (!id) stop_('missing', 'لا يوجد ملف لهذا التقرير.');
  const blob = DriveApp.getFileById(id).getBlob();
  return { pdf: Utilities.base64Encode(blob.getBytes()), name: DriveApp.getFileById(id).getName() };
}

// ما يُعرض لكل جهة: لا أرقام ملفات ولا ملاحظات داخلية لفريق التقييم.
const list_ = v => (Array.isArray(v) ? v : []);
function meta_(x) {
  x = x || {};
  return {
    title: clean_(x.title, 200) || 'برنامج', program: clean_(x.program, 10), date: /^\d{4}-\d{2}-\d{2}$/.test(x.date) ? x.date : '',
    week: Number(x.week) || 0, photos: Number(x.photos) || 0, target: clean_(x.target, 300),
    indicators: list_(x.indicators).filter(i => /^S[1-7]$/.test(i)), itemsMet: list_(x.itemsMet).filter(i => /^M\d{3}$/.test(i)).slice(0, 128),
    groups: list_(x.groups).slice(0, 30).map(g => ({ first: Number(g.first) || 0, name: clean_(g.name, 120), total: Number(g.total) || 0 })),
  };
}
function forOwner_(x) {
  const m = x.m;
  return { id: x.id, state: m.state, fp: m.fp, approvedFp: m.approvedFp || '', note: m.note || '', sentAt: m.sentAt, approvedAt: m.approvedAt || 0, external: !!m.external, paper: !!m.paper, title: m.title, history: list_(m.history).length };
}
function forPrincipal_(x) {
  const m = x.m;
  return { id: x.id, state: m.state, fp: m.fp, note: m.note || '', sentAt: m.sentAt, approvedAt: m.approvedAt || 0, again: !!m.approvedFile && m.state !== 'approved',
    title: m.title, program: m.program, date: m.date, week: m.week, photos: m.photos, target: m.target, itemsMet: m.itemsMet, groups: m.groups };
}
function forExternal_(x) {
  const s = x.m.shown || x.m;
  return { id: x.id, title: s.title, date: s.date, week: s.week, photos: s.photos, indicators: s.indicators, approvedAt: x.m.approvedAt || 0 };
}
const visible_ = x => x.m.state !== 'hidden';
const shared_ = x => visible_(x) && x.m.external && x.m.approvedFile;

function archive_(m) { if (m.approvedFile) m.history = list_(m.history).concat([{ file: m.approvedFile, at: m.approvedAt }]).slice(-20); }
function approve_(x, pdf, paper) {
  const m = x.m;
  const file = savePdf_(pdf, m, paper ? 'معتمد (نسخة ورقية)' : 'معتمد');
  // النسخة المعتمدة السابقة تبقى في Drive ولا تُحذف؛ المحذوف مسودة المراجعة فقط لأن المعتمدة حلّت محلها.
  archive_(m);
  const draft = m.draftFile;
  m.approvedFile = file; m.approvedAt = Date.now(); m.approvedFp = m.fp; m.state = 'approved'; m.note = ''; m.draftFile = ''; m.paper = !!paper;
  m.shown = { title: m.title, date: m.date, week: m.week, photos: m.photos, indicators: m.indicators };
  put_(x.id, m);
  trash_(draft);
}

const ACTIONS_ = {
  owner: {
    list: () => ({ reports: reportRows_().filter(visible_).map(forOwner_), principal: !!props_().getProperty('PKEY'), external: !!props_().getProperty('XKEY'), pinSet: !!props_().getProperty('PIN_HASH') }),
    // إرسال تقرير أو إعادة إرساله. المعتمد السابق يبقى معروضًا لفريق التقييم حتى تُعتمد النسخة الجديدة.
    send: b => {
      if (!/^[A-Za-z0-9_-]{6,40}$/.test(String(b.id))) stop_('id', 'معرّف غير صحيح.');
      const old = find_(b.id), o = old ? old.m : {}, m = Object.assign(meta_(b.meta), {
        state: 'review', fp: clean_(b.fp, 80), sentAt: Date.now(), note: '', external: !!b.external, paper: !!o.paper,
        approvedFile: o.approvedFile || '', approvedAt: o.approvedAt || 0, approvedFp: o.approvedFp || '', shown: o.shown || null, history: list_(o.history) });
      m.draftFile = savePdf_(b.pdf, m, 'قيد المراجعة');
      put_(b.id, m);
      trash_(o.draftFile);
      return { report: forOwner_({ id: b.id, m: m }) };
    },
    external: b => { const x = need_(b.id); x.m.external = !!b.on; put_(x.id, x.m); return { report: forOwner_(x) }; },
    // الإخفاء لا يحذف ملفًا، لكنه يمنع رجوع النسخة المعتمدة السابقة إلى صفحة التقييم عند إعادة الإرسال قبل اعتماد جديد.
    hide: b => {
      const x = need_(b.id);
      archive_(x.m);
      x.m.state = 'hidden'; x.m.external = false; x.m.approvedFile = ''; x.m.approvedAt = 0; x.m.approvedFp = ''; x.m.shown = null;
      put_(x.id, x.m);
      return {};
    },
    paper: b => {
      const x = need_(b.id);
      if (x.m.state === 'hidden' || clean_(b.fp, 80) !== x.m.fp) stop_('changed', 'أرسلي النسخة الحالية أولًا.');
      approve_(x, b.pdf, true);
      return { report: forOwner_(x) };
    },
    file: b => { const x = need_(b.id); return readPdf_(b.approved ? x.m.approvedFile : x.m.draftFile || x.m.approvedFile); },
    // روابط العرض: تُنشأ عند الطلب، وإيقافها يبطل الرابط نهائيًا، وإنشاؤها من جديد يعطي رابطًا مختلفًا.
    link: b => {
      const name = b.who === 'principal' ? 'PKEY' : b.who === 'external' ? 'XKEY' : stop_('who', 'جهة غير معروفة.');
      let key = props_().getProperty(name);
      if (!key) { key = Utilities.getUuid().replace(/-/g, ''); props_().setProperty(name, key); }
      return { key: key };
    },
    stopLink: b => { props_().deleteProperty(b.who === 'principal' ? 'PKEY' : b.who === 'external' ? 'XKEY' : stop_('who', 'جهة غير معروفة.')); return {}; },
    resetPin: () => { clearPin_(); return {}; },
  },
  principal: {
    hello: () => ({ pinSet: !!props_().getProperty('PIN_HASH') }),
    setPin: b => {
      if (props_().getProperty('PIN_HASH')) stop_('pin-set', 'الرمز محدد من قبل. اطلبي من الموجهة إعادة ضبطه إن نسيتِه.');
      if (!/^\d{6,12}$/.test(String(b.pin || ''))) stop_('pin-weak', 'الرمز من 6 أرقام على الأقل.');
      const salt = Utilities.getUuid();
      props_().setProperty('PIN_SALT', salt);
      props_().setProperty('PIN_HASH', hash_(salt + String(b.pin)));
      return {};
    },
    list: () => ({ reports: reportRows_().filter(visible_).map(forPrincipal_) }),
    file: b => { const x = need_(b.id); if (!visible_(x)) stop_('missing', 'التقرير غير موجود.'); return Object.assign(readPdf_(x.m.draftFile || x.m.approvedFile), { fp: x.m.fp, state: x.m.state }); },
    approve: b => {
      const x = need_(b.id);
      if (x.m.state !== 'review' || clean_(b.fp, 80) !== x.m.fp) stop_('changed', 'وصلت نسخة أحدث من التقرير. افتحيه من جديد قبل الاعتماد.');
      approve_(x, b.pdf, false);
      return { report: forPrincipal_(x) };
    },
    giveBack: b => {
      const x = need_(b.id), note = clean_(b.note, 600).trim();
      if (!note) stop_('note', 'اكتبي ملاحظة توضح المطلوب.');
      if (x.m.state !== 'review' || clean_(b.fp, 80) !== x.m.fp) stop_('changed', 'وصلت نسخة أحدث من التقرير. افتحيه من جديد.');
      x.m.state = 'returned'; x.m.note = note;
      put_(x.id, x.m);
      return { report: forPrincipal_(x) };
    },
  },
  external: {
    hello: () => ({}),
    list: () => ({ reports: reportRows_().filter(shared_).map(forExternal_) }),
    file: b => { const x = need_(b.id); if (!shared_(x)) stop_('missing', 'التقرير غير متاح.'); return readPdf_(x.m.approvedFile); },
  },
};

// تُشغَّل مرة واحدة من المحرّر لمنح إذن Drive قبل نشر إصدار فيه التقارير. لا تنشئ ملفًا ولا تغيّر شيئًا.
function grantDrive() { ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL); DriveApp.getRootFolder().getId(); SpreadsheetApp.openById(SHEET_ID).getName(); Logger.log('تم منح الإذن'); }
