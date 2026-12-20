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
  rows.forEach(r => { if (KEYS.indexOf(r[0]) >= 0) out[r[0]] = { value: String(r[1]), t: Number(r[2]) || 0 }; });
  return out;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  if (!ok_(e.parameter.k)) return json_({ ok: false, error: 'key' });
  return json_({ ok: true, data: readAll_() });
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'json' }); }
  if (!ok_(body.k)) return json_({ ok: false, error: 'key' });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = sheet_();
    const last = sh.getLastRow();
    const keys = last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues().map(r => r[0]) : [];
    const times = last > 1 ? sh.getRange(2, 3, last - 1, 1).getValues().map(r => Number(r[0]) || 0) : [];
    (body.items || []).forEach(it => {
      if (KEYS.indexOf(it.key) < 0 || typeof it.value !== 'string' || it.value.length > 45000) return;
      const t = Number(it.t) || Date.now();
      const i = keys.indexOf(it.key);
      if (i < 0) { sh.appendRow([it.key, it.value, t]); keys.push(it.key); times.push(t); }
      else if (t >= times[i]) { sh.getRange(i + 2, 2, 1, 2).setValues([[it.value, t]]); times[i] = t; }
    });
  } finally { lock.releaseLock(); }
  return json_({ ok: true, data: readAll_() });
}
