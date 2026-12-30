const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');

const html = fs.readFileSync('index.html', 'utf8');
const start = html.indexOf('<script>');
const end = html.indexOf('</script>', start);
assert.ok(start >= 0 && end > start, 'inline application script must exist');
const source = html.slice(start + 8, end);

test('email, Google, guest and password recovery actions are present', () => {
  for (const id of ['emailSignIn', 'googleSignIn', 'guest', 'resetEmailPassword', 'register']) {
    assert.match(source, new RegExp('function\\s+' + id + '\\s*\\('), id + ' action is missing');
  }
  assert.match(html, /ورود با Google/);
  assert.match(html, /فراموشی رمز عبور/);
});

test('Firebase is not falsely treated as configured before project credentials are supplied', () => {
  const context = { console, localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
  vm.createContext(context);
  vm.runInContext(source, context);
  assert.equal(vm.runInContext('firebaseReady()', context), false);
  assert.equal(vm.runInContext('initFirebase()', context), false);
});

test('phone login and registration remain disabled without a secure verified flow', () => {
  assert.match(source, /ورود با شماره فعلاً فعال نیست/);
  assert.match(source, /ثبت‌نام با شماره بدون پیامک هنوز فعال نیست/);
});

test('new accounts are pending and cannot self-assign teacher or student roles', () => {
  assert.match(source, /role:\s*'pending'/);
  assert.match(source, /profile\.role!=='teacher'&&profile\.role!=='student'/);
  const rules = fs.readFileSync('firestore.rules', 'utf8');
  assert.match(rules, /request\.resource\.data\.role == 'pending'/);
  assert.match(rules, /allow update, delete: if false/);
});

test('logout signs out Firebase before returning to login screen', () => {
  assert.match(source, /async function logout\(\)/);
  assert.match(source, /firebase\.auth\(\)\.signOut\(\)/);
});
