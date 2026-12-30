const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');

const html = fs.readFileSync('index.html', 'utf8');
const start = html.indexOf('<script>');
const end = html.indexOf('</script>', start);
assert.ok(start >= 0 && end > start, 'inline script must exist');
const source = html.slice(start + 8, end);

function makeApp() {
  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) {
      const classes = new Set();
      elements.set(id, {
        value: '', files: [], innerHTML: '', textContent: '', placeholder: '',
        classList: {
          add: (...xs) => xs.forEach(x => classes.add(x)),
          remove: (...xs) => xs.forEach(x => classes.delete(x)),
          contains: x => classes.has(x),
          toggle: x => classes.has(x) ? classes.delete(x) : classes.add(x)
        }
      });
    }
    return elements.get(id);
  }
  const store = new Map();
  const context = {
    document: { getElementById: element, createElement: () => ({ click() {}, set href(v) {}, set download(v) {} }) },
    localStorage: { getItem: k => store.get(k) || null, setItem: (k,v) => store.set(k,v) },
    alert: () => {}, prompt: () => null, confirm: () => true,
    window: { print() {} }, URL: { createObjectURL: () => 'blob:test', revokeObjectURL() {} },
    Blob, TextEncoder, Date, console
  };
  vm.createContext(context);
  vm.runInContext(source, context);
  return { context, el: element };
}

test('teacher draft stays unpublished until teacher finalizes it', () => {
  const { context: c, el } = makeApp();
  vm.runInContext("role = 'teacher'", c);
  el('recStudent').value = 's1'; el('recType').value = 'grade';
  el('recTitle').value = 'آزمون عملکردی'; el('recScore').value = '18';
  el('recDetail').value = 'آزمون آزمایشی';
  c.saveRecord(false);
  assert.equal(vm.runInContext('db.drafts.length', c), 1);
  assert.equal(vm.runInContext("db.students[0].grades.some(g => g.subject === 'آزمون عملکردی')", c), false);
  c.finalizeDraft(0);
  assert.equal(vm.runInContext('db.drafts.length', c), 0);
  assert.equal(vm.runInContext("db.students[0].grades.some(g => g.subject === 'آزمون عملکردی' && g.score === 18)", c), true);
  vm.runInContext("role = 'student'", c);
  assert.match(c.myFile(), /آزمون عملکردی/);
});

test('direct navigation cannot expose teacher-only pages to student or guest', () => {
  const { context: c, el } = makeApp();
  vm.runInContext("role = 'student'", c); c.showPage('record');
  assert.equal(vm.runInContext('page', c), 'home');
  vm.runInContext("role = 'guest'", c); c.showPage('myfile');
  assert.equal(vm.runInContext('page', c), 'home');
  c.showPage('students');
  assert.equal(vm.runInContext('page', c), 'home');
});

test('guest search does not reveal student names or grades', () => {
  const { context: c, el } = makeApp();
  vm.runInContext("role = 'guest'", c);
  el('q').value = 'علی';
  c.runSearch();
  assert.doesNotMatch(el('results').innerHTML, /علی رضایی/);
  assert.match(el('results').innerHTML, /نتیجه‌ای پیدا نشد/);
});

test('student search is limited to the currently selected student', () => {
  const { context: c, el } = makeApp();
  vm.runInContext("role = 'student'", c); vm.runInContext("currentStudent = 's1'", c);
  el('q').value = 'مهدی';
  c.runSearch();
  assert.doesNotMatch(el('results').innerHTML, /مهدی کریمی/);
});

test('invalid grade is rejected and not published', () => {
  const { context: c, el } = makeApp();
  vm.runInContext("role = 'teacher'", c);
  el('recStudent').value = 's1'; el('recType').value = 'grade';
  el('recTitle').value = 'نمره نامعتبر'; el('recScore').value = '25';
  c.saveRecord(true);
  assert.equal(vm.runInContext("db.students[0].grades.some(g => g.subject === 'نمره نامعتبر')", c), false);
});

test('student objection is stored against the selected student', () => {
  const { context: c, el } = makeApp();
  vm.runInContext("role = 'student'", c); vm.runInContext("currentStudent = 's1'", c);
  el('complaintText').value = 'لطفاً نمره بررسی شود';
  el('complaintItem').value = 'ریاضی - نمره ۱۸';
  c.sendComplaint();
  assert.equal(vm.runInContext('db.complaints.length', c), 1);
  assert.equal(vm.runInContext('db.complaints[0].studentId', c), 's1');
});


test('teacher can open class management and objection inbox', () => {
  const { context: c, el } = makeApp();
  vm.runInContext("role = 'teacher'", c);
  c.showPage('classes');
  assert.match(el('view').innerHTML, /مدیریت کلاس‌ها/);
  c.showPage('objections');
  assert.match(el('view').innerHTML, /صندوق اعتراض دانش‌آموزان/);
});

test('teacher can delete a draft without publishing it', () => {
  const { context: c } = makeApp();
  vm.runInContext("role = 'teacher'; db.drafts.push({studentId:'s1',type:'grade',title:'پیش‌نویس حذف',detail:'',score:12,status:'draft'})", c);
  c.deleteDraft(0);
  assert.equal(vm.runInContext("db.drafts.some(d => d.title === 'پیش‌نویس حذف')", c), false);
  assert.equal(vm.runInContext("db.students[0].grades.some(g => g.subject === 'پیش‌نویس حذف')", c), false);
});

test('teacher objection review stores a response and resolved state', () => {
  const { context: c } = makeApp();
  vm.runInContext("role = 'teacher'; db.complaints.push({studentId:'s1',item:'ریاضی',text:'بررسی شود',status:'در انتظار بررسی'})", c);
  vm.runInContext("globalThis.prompt = () => 'پاسخ معلم'", c);
  c.replyComplaint(0);
  assert.equal(vm.runInContext("db.complaints[0].response", c), 'پاسخ معلم');
  assert.equal(vm.runInContext("db.complaints[0].status", c), 'بررسی شد');
});

// Regression coverage for the latest navigation and workflow fixes.

test('English and Dari interface language choices are persisted and applied', () => {
  const { context: c, el } = makeApp();
  vm.runInContext("role = 'teacher'", c);
  c.setLanguage('en');
  assert.equal(vm.runInContext("localStorage.getItem('rozome1_language')", c), 'en');
  assert.equal(c.translateMarkup('خانه'), 'Home');
  c.setLanguage('fa_AF');
  assert.equal(vm.runInContext("localStorage.getItem('rozome1_language')", c), 'fa_AF');
  assert.equal(c.translateMarkup('دانش‌آموزان'), 'شاگردان');
});

test('theme preference is saved locally', () => {
  const { context: c } = makeApp();
  c.setTheme('dark');
  assert.equal(vm.runInContext("localStorage.getItem('rozome1_theme')", c), 'dark');
});

test('media remains hidden from student until its linked draft is published', () => {
  const { context: c, el } = makeApp();
  vm.runInContext("role='teacher'; db.students[0].mediaFiles=[{id:'m1',name:'project.jpg',type:'image/jpeg',size:1200,status:'draft'}]", c);
  el('recStudent').value='s1';el('recType').value='activity';el('recTitle').value='پروژه تصویری';el('recDetail').value='نمونه';
  c.saveRecord(false);
  assert.equal(vm.runInContext("db.students[0].mediaFiles[0].status",c),'draft');
  c.finalizeDraft(0);
  assert.equal(vm.runInContext("db.students[0].mediaFiles[0].status",c),'published');
  vm.runInContext("role='student';currentStudent='s1'",c);
  assert.match(c.myFile(),/project.jpg/);
});

test('Word export is a DOCX ZIP package, not an HTML file with a DOC suffix', async () => {
  const { context: c } = makeApp();
  const blob = c.buildDocxBlob(vm.runInContext('db.students[0]', c));
  const bytes = new Uint8Array(await blob.arrayBuffer());
  assert.equal(bytes[0], 0x50);
  assert.equal(bytes[1], 0x4b);
  assert.match(blob.type, /wordprocessingml\.document/);
});

// Regression run includes media publication and DOCX package coverage.
