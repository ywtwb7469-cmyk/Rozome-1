const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('index.html', 'utf8');

function scriptSource() {
  const match = html.match(/<script>([\\s\\S]*?)<\\/script>/i);
  if (!match) throw new Error('Inline application script is missing');
  return match[1];
}

test('main HTML document exists and declares Persian RTL layout', () => {
  assert.match(html, /<!doctype html>/i);
  assert.match(html, /<html lang="fa" dir="rtl">/);
  assert.match(html, /Rozome 1/);
});

test('application JavaScript parses without syntax errors', () => {
  assert.doesNotThrow(() => new vm.Script(scriptSource()));
});

test('both student and teacher roles are present; no manager role is defined', () => {
  assert.match(html, /demoLogin\('student'\)/);
  assert.match(html, /demoLogin\('teacher'\)/);
  assert.doesNotMatch(html, /demoLogin\('manager'\)|پنل مدیر/);
});

test('guest access and the required menu sections are present', () => {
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

test('student complaint, grades, progress, media and social links exist', () => {
  for (const phrase of ['اعتراض دانش‌آموز', 'نمرات نهایی ثبت‌شده', 'پیشرفت', 'audio', 'video', 'instagram', 'youtube']) {
    assert.ok(html.includes(phrase), 'Missing expected feature: ' + phrase);
  }
});

const { test } = require('node:test');
const assert = require('node:assert/strict');
