const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');

const html = fs.readFileSync('index.html', 'utf8');
function scriptSource() {
  const start = html.indexOf('<script>');
  const end = html.indexOf('</script>', start);
  assert.notEqual(start, -1, 'Inline application script is missing');
  assert.notEqual(end, -1, 'Inline application script is not closed');
  return html.slice(start + 8, end);
}

test('main HTML document exists and declares Persian RTL layout', () => {
  assert.match(html, /<!doctype html>/i);
  assert.match(html, /<html lang="fa" dir="rtl">/);
  assert.match(html, /Rozome 1/);
});

test('application JavaScript parses without syntax errors', () => {
  assert.doesNotThrow(() => new vm.Script(scriptSource()));
});

test('both student and teacher roles are present; manager role is absent', () => {
  assert.match(html, /demoLogin\('student'\)/);
  assert.match(html, /demoLogin\('teacher'\)/);
  assert.doesNotMatch(html, /demoLogin\('manager'\)|پنل مدیر/);
});

test('guest access and menu sections are present', () => {
  assert.match(html, /ورود به‌عنوان مهمان/);
  assert.match(html, /تنظیمات/);
  assert.match(html, /پلن‌ها/);
  assert.match(html, /پشتیبانی/);
});

test('teacher workflow separates draft saves from final publication', () => {
  assert.match(html, /ذخیره موقت/);
  assert.match(html, /ثبت نهایی و نمایش به دانش‌آموز/);
  assert.match(scriptSource(), /function saveRecord\(final\)/);
  assert.match(scriptSource(), /function finalizeDraft\(i\)/);
});

test('student objection, grades, progress, media and social links exist', () => {
  for (const phrase of ['اعتراض دانش‌آموز', 'نمرات نهایی ثبت‌شده', 'پیشرفت', 'audio', 'video', 'instagram', 'youtube']) {
    assert.ok(html.includes(phrase), 'Missing expected feature: ' + phrase);
  }
});

test('Firebase deployment config points to restrictive rules files', () => {
  const config = JSON.parse(fs.readFileSync('firebase.json', 'utf8'));
  assert.equal(config.firestore.rules, 'firestore.rules');
  assert.equal(config.storage.rules, 'storage.rules');
  assert.ok(fs.existsSync(config.firestore.rules));
  assert.ok(fs.existsSync(config.storage.rules));
});
