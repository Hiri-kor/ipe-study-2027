// 데이터·구조 검사: 문법, 페이지 구조(h2 = 세세항목 칩), 태그 짝, 링크, 문제 형식, 서비스 워커 파일 목록
// 사용: node tests/check.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const { ROOT, dataScripts, loadIPE, loadExam, loadSW, GRADE } = require('./lib');
let errors = 0, label = '';   // label: 지금 검사하는 시험
const plain = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const err = (...a) => { errors++; console.log('ERR', ...(label ? [label] : []), ...a); };
const warn = (...a) => { if (process.env.VERBOSE) console.log('WARN', ...a); };

// 1) 모든 js 파일 문법
const ls = d => fs.existsSync(path.join(ROOT, d)) ? fs.readdirSync(path.join(ROOT, d)).map(x => d + '/' + x) : [];
const jsFiles = ['sw.js', ...ls('assets'), ...ls('data'), ...ls('bigdata'), ...ls('bigdata/data')].filter(f => f.endsWith('.js'));
const MODULES = ['assets/sync-firebase.js'];   // ES 모듈(동적 import로 불러옴)
for (const f of jsFiles) {
  if (MODULES.includes(f)) {
    const r = require('child_process').spawnSync(process.execPath, ['--input-type=module', '--check'], { input: fs.readFileSync(path.join(ROOT, f)), encoding: 'utf8' });
    if (r.status !== 0) err('문법 오류', f, r.stderr.split('\n').slice(0, 5).join(' '));
    continue;
  }
  try { new vm.Script(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f }); }
  catch (e) { err('문법 오류', f, e.message); }
}
// 데이터 파일 규칙: R`...` 안에서 ${ 금지
for (const f of [...ls('data'), ...ls('bigdata/data')]) {
  fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n').forEach((l, i) => { if (l.includes('${')) err('${ 사용', f + ':' + (i + 1)); });
}
// 공통 코드에는 시험 이름을 직접 쓰지 않는다(시험별 값은 assets/exam-ipe.js 등 window.EXAM에). 주석은 괜찮다
for (const f of ['assets/app.js', 'assets/mock.js', 'assets/mine.js', 'assets/import.js']) {
  fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n').forEach((l, i) => { if (/정보처리|정처기|큐넷|빅분기/.test(l.replace(/^\s*\/\/.*|\s\/\/ .*$/, ''))) err('공통 코드에 시험 이름', f + ':' + (i + 1)); });
}
// 아래 2)~5)는 시험마다 똑같이 검사한다
const SITES = [
  { id: 'ipe', dir: '.', exam: 'assets/exam-ipe.js', changelog: 'assets/changelog.js', prefix: 'ipe2027-', study: 'ipe2027-study-v1' },
  { id: 'bigdata', dir: 'bigdata', exam: 'bigdata/exam.js', changelog: 'bigdata/changelog.js', prefix: 'bigdata2027-', study: 'bigdata2027-study-v1' }
];
for (const site of SITES) { label = site.id; checkSite(site); }
label = '';

function checkSite(site) {
const DIR = path.join(ROOT, site.dir), IPE = loadIPE(DIR), EXAM = loadExam(site.exam);
if (EXAM.id !== site.id) err('시험 설정의 id', EXAM.id);
// 시험 설정의 저장 키 = core.js의 EXAM_KEYS(다르면 로그아웃할 때 기록이 남거나 섞인다)
{
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/core.js'), 'utf8'), ctx);
  if (ctx.EXAM_KEYS[EXAM.id] !== EXAM.keys.study) err('EXAM_KEYS와 시험 설정의 저장 키가 다름', EXAM.id);
  if (site.study !== EXAM.keys.study) err('저장 키는 바꾸면 안 됨(쓰던 기록이 사라짐)', EXAM.id);
  // Colab용 코드가 읽는 실기 데이터 주소 = 대표 주소의 그 시험 폴더/files/
  if (EXAM.files && EXAM.files !== ctx.SITE.home + '/' + site.dir + '/files/') err('EXAM.files 주소가 SITE.home과 다름', EXAM.files);
}

// 2) 페이지 구조
const ids = new Set(), pages = [];
for (const s of IPE.subjects) {
  s.majors.forEach((m, mi) => {
    if (m.no !== mi + 1) err('주요항목 번호 순서', s.id, m.no);
    m.subs.forEach((sub, si) => {
      if (sub.no !== si + 1) err('세부항목 번호 순서', s.id, m.no, sub.no);
      const id = `${s.id}-${m.no}-${sub.no}`;
      if (ids.has(id)) err('페이지 id 중복', id);
      ids.add(id); pages.push({ id, s, m, sub });
    });
  });
}
const stats = {}, seenQ = new Map();   // 같은 시험 안에서 문제 글(+코드)이 글자까지 같은 문제를 막는다
for (const p of pages) {
  const { id, sub } = p;
  const body = sub.html || '';
  if (!body.trim()) err('본문 없음', id);
  const noCode = body.replace(/\[\[code\]\][\s\S]*?\[\[\/code\]\]/g, '');
  if (/\[\[code\]\]|\[\[\/code\]\]/.test(noCode)) err('[[code]] 짝 안 맞음', id);
  const h2 = [...noCode.matchAll(/<h2>([\s\S]*?)<\/h2>/g)].map(m => m[1].replace(/<[^>]+>/g, '').trim());
  const topics = sub.topics || [];
  if (h2.length !== topics.length) err('h2 수 ≠ 세세항목 수', id, JSON.stringify(h2), JSON.stringify(topics));
  else h2.forEach((h, i) => { if (h.replace(/\s/g, '') !== topics[i].replace(/\s/g, '')) warn('h2/세세항목 글자 다름', id, i, h, topics[i]); });
  let depth = 0;
  for (const t of noCode.matchAll(/<(\/?)(div|table|ul|ol|section|details|blockquote)\b[^>]*>|<h2>/g)) {
    if (t[0] === '<h2>') { if (depth) err('h2가 다른 블록 안에 있음', id); }
    else depth += t[1] ? -1 : 1;
  }
  if (depth) err('블록 태그 짝 안 맞음', id, depth);
  for (const tag of ['table', 'tr', 'td', 'th', 'ul', 'ol', 'li', 'p', 'div', 'b', 'sub', 'sup', 'svg', 'mark', 'h2', 'h3', 'h4', 'code', 'pre', 'strong']) {
    const o = (noCode.match(new RegExp(`<${tag}[\\s>]`, 'g')) || []).length, c = (noCode.match(new RegExp(`</${tag}>`, 'g')) || []).length;
    if (o !== c) err('태그 짝', id, tag, o, c);
  }
  // 그림은 화면 낭독기와 어두운 화면에서도 쓸 수 있게: 설명(aria-label)이 있고 색을 직접 적지 않는다(style.css의 .fig)
  for (const g of noCode.match(/<svg[\s\S]*?<\/svg>/g) || []) {
    if (!/^<svg[^>]*role="img"[^>]*aria-label="[^"]{10,}"/.test(g)) err('그림에 role="img"와 설명(aria-label)이 없음', id, g.slice(0, 80));
    if (/#[0-9a-f]{3,6}\b|rgb\(/i.test(g.replace(/&#\w+;/g, ''))) err('그림에 색을 직접 적음(currentColor나 .fig 규칙 쓰기)', id, g.slice(0, 80));
  }
  const stray = noCode.match(/<(?![a-zA-Z\/!])/g);
  if (stray) err('본문에 날 < (&lt; 로 써야 함)', id, stray.length);
  for (const l of body.matchAll(/href="#\/p\/([^"]+)"/g)) if (!ids.has(l[1])) err('없는 페이지 링크', id, '->', l[1]);
  // 필기 쪽마다 외우기·함정 상자가 하나는 있어야 '시험 직전 요약' 화면에서 빠지지 않는다
  if (p.s.kind === 'written' && !/<div class="(memo|trap)"><strong>/.test(noCode)) err('외우기(memo)·함정(trap) 상자가 없음', id);
  if (p.s.kind === 'written' && !/<div class="trap"><strong>/.test(noCode)) err('헷갈리는 점(trap) 상자가 없음', id);
  // 3) 문제 형식
  const st = stats[p.s.id] = stats[p.s.id] || { mc: 0, short: 0, essay: 0, task: 0, project: 0 };
  const str = x => typeof x === 'string' && !!x.trim();
  // 실기 작업형의 데이터 파일은 그 시험 폴더의 files/에 있어야 한다
  const filesOk = (q, qid) => {
    if (!Array.isArray(q.files) || !q.files.length || !q.files.every(str)) return err('작업형 files 형식', qid);
    for (const f of q.files) if (!/^[\w.-]+$/.test(f) || !fs.existsSync(path.join(DIR, 'files', f))) err('작업형 데이터 파일이 없음', qid, f);
  };
  (sub.quiz || []).forEach((q, i) => {
    const qid = id + '#' + i;
    if (!q.q) err('문제 글 없음', qid);
    const qkey = String(q.q + '\n' + (q.code || '')).replace(/<[^>]+>/g, '').replace(/\s+/g, '');
    if (seenQ.has(qkey)) err('같은 문제 글이 이미 있음(묻는 말을 바꾸기)', qid, seenQ.get(qkey)); else seenQ.set(qkey, qid);
    if (q.type === 'task' && !q.files) {
      // 정처기 실기의 여러 칸 문제: 소문항(kind 'term')마다 용어나 값을 쓴다. 보기(ul.bank)가 있으면 기호로도 답할 수 있다
      st.task++;
      const names = GRADE.bank(q), ks = names && Object.keys(names);
      if (!Array.isArray(q.parts) || q.parts.length < 2) return err('여러 칸 문제의 소문항이 2개보다 적음', qid);
      if (/보기에서/.test(q.q) !== !!names) err('여러 칸 문제의 보기(ul.bank)와 묻는 말이 다름', qid);
      if (names && (ks.join('') !== 'ㄱㄴㄷㄹㅁㅂㅅㅇ'.slice(0, ks.length) || ks.length <= q.parts.length || ks.length !== (q.q.match(/<li>/g) || []).length)) err('여러 칸 문제의 보기 형식(ㄱ부터 차례로, 소문항보다 많게)', qid, ks.join(''));
      // 보기를 가나다순으로 두면 자리만 보고 답을 짐작할 수 없다
      if (names && ks.some((k, i) => i && names[ks[i - 1]] >= names[k])) err('여러 칸 문제의 보기가 가나다순이 아님(겹친 것도 확인)', qid, Object.values(names).join(', '));
      q.parts.forEach((pt, j) => {
        if (!str(pt.q) || pt.kind !== 'term' || !Array.isArray(pt.ans) || !pt.ans.length || !pt.ans.every(str)) return err('여러 칸 문제의 소문항 형식', qid, j);
        if (!pt.ans.every(a => GRADE.part(pt, a, q))) err('여러 칸 문제의 정답이 자기 채점을 통과하지 못함', qid, j, pt.ans);
        if (pt.ans.some(a => /[가-힣A-Za-z]{2}/.test(a) && plain(q.q.replace(/<ul class="bank">[\s\S]*<\/ul>/, '') + ' ' + q.parts.map(x => x.q).join(' ')).replace(/\s/g, '').includes(a.replace(/\s/g, '')))) err('여러 칸 문제의 글에 정답이 나옴', qid, j, pt.ans);
        if (names && ks.filter(k => GRADE.part(pt, k, q)).map(k => names[k]).join() !== pt.ans[0]) err('여러 칸 문제의 정답이 보기 하나와 맞지 않음', qid, j, pt.ans);
      });
      if (names && new Set(q.parts.map(pt => pt.ans[0])).size !== q.parts.length) err('여러 칸 문제에서 같은 보기가 두 번 정답임', qid);
    } else if (q.type === 'task') {
      st.task++;
      filesOk(q, qid);
      if (!Array.isArray(q.parts) || !q.parts.length) err('작업형 소문항 없음', qid);
      else q.parts.forEach((pt, j) => {
        if (!str(pt.q) || !['num', 'text'].includes(pt.kind) || !Array.isArray(pt.ans) || !pt.ans.length || !pt.ans.every(str)) err('작업형 소문항 형식', qid, j);
        else if (pt.kind === 'num' && pt.ans.some(a => isNaN(GRADE.num(a)))) err('작업형 숫자 답을 숫자로 읽지 못함', qid, j, pt.ans);
        else if (!pt.ans.every(a => GRADE.part(pt, a))) err('작업형 정답이 자기 채점을 통과하지 못함', qid, j);
        if (pt.tol != null && !(typeof pt.tol === 'number' && pt.tol >= 0)) err('작업형 tol 형식', qid, j);
      });
      if (!str(q.model)) err('작업형 모범 코드 없음', qid);
    } else if (q.type === 'project') {
      st.project++;
      filesOk(q, qid);
      if (!str(q.answer) || !str(q.model)) err('제2유형 정답 파일·모범 코드 없음', qid);
      else if (!/^[\w.-]+$/.test(q.answer) || !fs.existsSync(path.join(DIR, 'files', q.answer))) err('제2유형 정답 파일이 없음', qid, q.answer);
      // goal: 모범 코드가 넘어야 하는 성능(tests/bigdata/verify.py가 정답 파일로 확인)
      if (!q.goal || !['roc_auc', 'f1', 'f1_macro', 'accuracy', 'rmse', 'mae', 'r2'].includes(q.goal.metric) || typeof q.goal.min !== 'number' && typeof q.goal.max !== 'number') err('제2유형 goal 형식', qid);
      if (!Array.isArray(q.checks) || !q.checks.length || q.checks.some(c => !str(c.t) || !Number.isInteger(c.pts) || c.pts <= 0)) err('제2유형 체크리스트 형식', qid);
      else if (q.checks.reduce((n, c) => n + c.pts, 0) !== 40) err('제2유형 체크리스트 점수 합이 40이 아님', qid);
      // 예측 파일을 고르면 화면이 이 두 항목을 자동으로 고른다(assets/app.js FILE_CHECK·SCORE_CHECK)
      else if (q.checks.filter(c => /^result\.csv/.test(c.t)).length !== 1 || q.checks.filter(c => /^정답 파일과 비교한/.test(c.t)).length !== 1) err('제2유형 체크리스트에 result.csv 형식 항목과 정답 파일과 비교한 점수 항목이 하나씩 있어야 함', qid);
    } else if (q.type === 'essay') {
      st.essay++;
      if (!q.model || !Array.isArray(q.keys) || !q.keys.length || q.keys.some(k => typeof k !== 'string' || k.split('|').some(x => !x.trim()))) err('약술형 형식', qid);
      else for (const k of q.keys) {
        // 모범 답안에 없으면 모범 답안을 그대로 써도 빠졌다고 나오고, 문제 글에 있으면 문제를 옮겨 적기만 해도 맞았다고 나온다
        if (!GRADE.hasKey(k, plain(q.model))) err('약술형 핵심 낱말이 모범 답안에 없음', qid, k);
        const given = k.split('|').filter(x => GRADE.hasKey(x, plain(q.q)));
        if (given.length) err('약술형 핵심 낱말이 문제 글에 이미 나옴', qid, given.join(', '));
      }
    } else if (q.type === 'short') {
      st.short++;
      if (!Array.isArray(q.ans) || !q.ans.length || q.ans.some(a => typeof a !== 'string' || !a.trim())) err('단답 정답 형식', qid);
      // 한 줄 입력칸은 줄바꿈을 지워 'True\n4'가 'True4'가 된다. 여러 줄 출력은 띄어쓰기로 적는다
      else if (q.ans.some(a => /[\r\n\t]/.test(a))) err('단답 정답에 줄바꿈이 있음(띄어쓰기로 쓰기)', qid, q.ans);
      else if (!q.ans.every(a => GRADE.short(q, a))) err('단답 정답이 자기 채점을 통과하지 못함', qid, q.ans);
    } else {
      st.mc++;
      if (!Array.isArray(q.o) || q.o.length < 2 || q.o.length > 5) err('보기 수', qid, q.o && q.o.length);
      else if (new Set(q.o).size !== q.o.length) err('보기 중복', qid);
      // 모두 고르는 문제: 설명은 ul.sts에 ㄱ·ㄴ·ㄷ·ㄹ로 적고 보기는 그 글자만. 보기 순서가 바뀌지 않아도 해설은 글자가 아닌 내용으로 쓴다
      if (/모두 고른 것은/.test(q.q) !== /^[ㄱ-ㅎ]/.test(q.o[0]) || /모두 고른 것은/.test(q.q) && (!/<ul class="sts"><li>ㄱ\. .*<li>ㄴ\. .*<li>ㄷ\. .*<li>ㄹ\. /.test(q.q) || !q.o.every(o => /^[ㄱ-ㄹ](, [ㄱ-ㄹ])*$/.test(o)))) err('모두 고르는 문제의 형식', qid, q.o);
      // ㉠·㉡ 빈칸 문제: 설명은 p.fill에 적고 보기는 '㉠ …, ㉡ …'. 한 칸만 알아서는 답이 정해지지 않게 정답의 두 말을 저마다 다른 보기에도 쓰고, 정답을 설명에 적지 않는다
      if (/㉠/.test(q.q)) {
        const fill = (/<p class="fill">(.*?)<\/p>/.exec(q.q) || [])[1] || '', os = q.o.map(o => /^㉠ (.+), ㉡ (.+)$/.exec(o)), ok = os[q.a];
        if (!/㉠.*㉡/.test(fill) || !os.every(Boolean)) err('㉠·㉡ 빈칸 문제의 형식', qid, q.o);
        else for (const k of [1, 2]) {
          if (os.filter(m => m[k] === ok[k]).length < 2) err('㉠·㉡ 빈칸 문제: 한 칸만 알아도 답이 정해짐', qid, ok[k]);
          if (!/^[\d.]+$/.test(ok[k]) && plain(fill).replace(/\s/g, '').includes(plain(ok[k]).replace(/\s/g, ''))) err('㉠·㉡ 빈칸 문제의 정답이 설명에 나옴', qid, ok[k]);
        }
      }
      // 보기는 화면에서 섞이므로(숫자 보기만 그대로) 해설에서 "2번은…"처럼 번호로 가리키면 엉뚱한 보기가 된다
      if (/[①-⑤]|(?<![\d.])[1-5](\s*[·~,]\s*[1-5])*번(은|과|이|도|만| 보기| 설명)/.test(q.e || '')) err('해설이 보기를 번호로 가리킴(내용으로 쓰기)', qid, q.e);
      if (!Number.isInteger(q.a) || q.a < 0 || !q.o || q.a >= q.o.length) err('정답 번호', qid, q.a);
    }
    if (q.code && typeof q.code !== 'string') err('code 형식', qid);
    if (!q.e && q.type !== 'essay') warn('해설 없음', qid);
    // "Adapter."처럼 정답만 되풀이하는 해설 금지: 왜 맞는지, 다른 보기는 왜 아닌지 알 수 있어야 한다
    // 객관식은 왜 맞는지와 다른 보기가 왜 아닌지까지 쓰려면 40자는 필요하다
    const min = q.o ? 40 : 30;   // 단답·작업형도 답만 되풀이하지 않고 까닭을 쓴다
    if (q.e && plain(q.e).length < min) err('해설이 너무 짧음(' + min + '자 이상으로 쓰기)', qid, q.e);
    // 정답만 유난히 길면 내용을 몰라도 고를 수 있다
    if (Array.isArray(q.o)) {
      const len = q.o.map(o => plain(o).length), rest = Math.max(...len.filter((_, k) => k !== q.a));
      if (len[q.a] >= 10 && len[q.a] >= rest * 1.4) err('정답 보기만 유난히 김(다른 보기와 길이를 맞추기)', qid, len.join('/'));
    }
  });
}
// 숫자 보기와 ㄱ·ㄴ 보기는 섞지 않고 차례대로 보여 준다(IPEGrade.order). 정답이 한 번호에 몰리면 몰라도 고를 수 있으므로 저마다 고르게 둔다
for (const picks of [false, true]) {
  const at = [0, 0, 0, 0];
  for (const p of pages) for (const q of p.sub.quiz || []) if (Array.isArray(q.o) && q.o.length === 4 && /^[ㄱ-ㅎ]/.test(q.o[0]) === picks) { const od = GRADE.order(q.o); if (od) at[od.indexOf(q.a)]++; }
  const all = at.reduce((x, y) => x + y, 0);
  if (all >= 20 && (Math.max(...at) > all * 0.32 || Math.min(...at) < all * 0.18)) err((picks ? 'ㄱ·ㄴ' : '숫자') + ' 보기의 정답 위치가 고르지 않음(①②③④)', at.join('·'));
}
for (const s of IPE.subjects) if (s.kind === 'written' && stats[s.id].mc < EXAM.minMc) err(`모의고사용 객관식이 ${EXAM.minMc}개 미만`, s.id, stats[s.id].mc);

// 쉬운 설명(data/easy.js): 있는 페이지여야 하고, 한 줄 요약으로 시작하고, 태그가 맞아야 한다
function checkEasy(IPE) {
  const ids = new Set(IPE.subjects.flatMap(s => s.majors.flatMap(m => m.subs.map(u => `${s.id}-${m.no}-${u.no}`))));
  for (const [id, h] of Object.entries(IPE.easy || {})) {
    if (!ids.has(id)) err('쉬운 설명: 없는 페이지', id);
    if (!/^\s*<p class="gist">/.test(h)) err('쉬운 설명: 한 줄 요약(gist)으로 시작하지 않음', id);
    if (/<h2|<script|\son\w+=/i.test(h)) err('쉬운 설명: 쓸 수 없는 태그', id);
    const open = [];
    for (const [, close, tag] of h.matchAll(/<(\/?)([a-z0-9]+)[^>]*>/g)) { if (tag === 'br') continue; if (!close) open.push(tag); else if (open.pop() !== tag) { err('쉬운 설명: 태그가 맞지 않음', id, tag); break; } }
    if (open.length) err('쉬운 설명: 닫지 않은 태그', id, open.join());
  }
}
checkEasy(IPE);
// 4) 서비스 워커가 미리 저장하는 파일 = index.html이 쓰는 파일 + 아이콘·매니페스트, 그리고 모두 실제로 있어야 함
const sw = loadSW(site.dir + '/sw.js'), core = sw.core;
if (sw.prefix !== site.prefix || !/^v\d+$/.test(sw.version)) err('sw.js 저장본 이름', sw.prefix, sw.version);
if (site.id === 'ipe' && (!sw.skip || !sw.skip.test('/bigdata/') || !sw.skip.test('/bigdata') || sw.skip.test('/data/s1.js'))) err('정처기 서비스 워커는 /bigdata/만 건너뛰어야 함');
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
const used = new Set([...dataScripts(DIR), ...[...html.matchAll(/<link[^>]+href="([^"]+)"/g)].map(m => m[1]).filter(h => !/^https?:/.test(h))]);
const manifest = JSON.parse(fs.readFileSync(path.join(DIR, 'manifest.webmanifest'), 'utf8'));
manifest.icons.forEach(i => used.add(i.src));
used.add('manifest.webmanifest');
for (const f of used) if (!core.includes(f)) err('sw.js CORE 목록에 빠짐', f);
for (const f of core) if (f !== './' && !fs.existsSync(path.join(DIR, f))) err('sw.js CORE 목록의 파일이 없음', f);

// 5) 변경 내역(정처기 assets/changelog.js, 빅분기 bigdata/changelog.js): 버전 형식, 최신이 맨 위, 항목 있음
{
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, site.changelog), 'utf8') + '\nthis.C = IPE_CHANGES;', ctx);
  const C = ctx.C;
  if (!Array.isArray(C) || !C.length) err('변경 내역이 비어 있음');
  else C.forEach((c, i) => {
    if (!/^\d{4}\.\d{2}\.\d{2}(-\d+)?$/.test(c.v)) err('변경 내역 버전 형식(YYYY.MM.DD)', c.v);
    // 같은 날 -10은 -9보다 나중이므로 글자 순서가 아니라 날짜, 이어서 번호(없으면 1)를 숫자로 비교
    const key = v => { const m = /^(.*?)(?:-(\d+))?$/.exec(v); return [m[1], m[2] ? +m[2] : 1]; };
    const newer = (a, b) => { const x = key(a), y = key(b); return x[0] !== y[0] ? x[0] > y[0] : x[1] > y[1]; };
    if (i && !newer(C[i - 1].v, c.v)) err('변경 내역은 최신 버전이 맨 위여야 함', C[i - 1].v, c.v);
    if (!Array.isArray(c.items) || !c.items.length || c.items.some(t => typeof t !== 'string' || !t.trim())) err('변경 내역 항목', c.v);
  });
}

// 실기 모의고사: 영역이 있고 문제가 모자라지 않으며 총점이 100점. 작업형은 소문항마다 점수가 나누어떨어지고, 제2유형은 체크리스트 합이 배점과 같아야 한다
// 검색 동의어: 띄어쓰기·하이픈·대소문자를 무시하면 같은 말이 겹치지 않고, 묶음마다 본문이나 문제에 실제로 쓴 말이 하나는 있다
{
  const sq = t => String(t).replace(/<[^>]+>/g, ' ').replace(/[\s\-‐–·]/g, '').toLowerCase(), seen = {};
  const words = sq(IPE.subjects.map(s => s.majors.map(m => m.subs.map(u => u.title + ' ' + u.html + ' ' + JSON.stringify(u.quiz || []))).join(' ')).join(' '));
  (EXAM.synonyms || []).forEach(g => {
    if (g.length < 2 || !g.some(w => words.includes(sq(w)))) err('검색 동의어 묶음에 본문에 쓴 말이 없음', g.join(', '));
    g.forEach(w => { if (seen[sq(w)]) err('검색 동의어가 겹침', w); seen[sq(w)] = 1; });
  });
}
// toISOString은 세계 표준시라 한국에서는 오전 9시 전에 어제 날짜가 된다. 화면과 파일 이름의 날짜에 쓰지 않는다
fs.readdirSync(path.join(ROOT, 'assets')).filter(f => /\.js$/.test(f)).forEach(f => { if (/toISOString\(\)\.slice/.test(fs.readFileSync(path.join(ROOT, 'assets', f), 'utf8'))) err('세계 표준시 날짜를 씀(getFullYear 등을 쓸 것)', f); });
// 처음 화면의 시험 회차 버튼: 날짜 모양과 순서, 기간의 앞뒤
(EXAM.schedules || []).forEach((s, i, all) => {
  const day = v => { const d = new Date(v + 'T00:00:00Z'); return /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(d) && d.toISOString().slice(0, 10) === v; };
  if (!s.name || !['필기', '실기'].includes(s.kind) || !s.name.includes(s.kind)) err('시험 회차의 이름·종류', JSON.stringify(s));
  if (!day(s.v) || (s.end && (!day(s.end) || s.end <= s.v))) err('시험 회차의 날짜', JSON.stringify(s));
  if (i && all[i - 1].v >= s.v) err('시험 회차가 날짜 순서가 아님', s.name);
});
if (!EXAM.schedules || !EXAM.schedules.length) err('시험 회차(schedules)가 없음');
if (EXAM.pmock) {
  const plan = EXAM.pmock.plan;
  if (plan.reduce((n, x) => n + x[1] * x[2], 0) !== 100) err('실기 모의고사 총점이 100점이 아님');
  for (const [aid, n, pts, multi] of plan) {
    const area = EXAM.drillAreas.find(a => a.id === aid);
    if (!area) { err('실기 모의고사 영역이 drillAreas에 없음', aid); continue; }
    const pool = pages.filter(p => area.pre.some(x => x.endsWith('-') ? p.id.startsWith(x) : p.id === x)).flatMap(p => (p.sub.quiz || []).map((q, i) => ({ qid: p.id + '#' + i, q }))).filter(x => x.q.type);
    if (pool.length < n) err('실기 모의고사 영역의 문제가 모자람', aid, pool.length, n);
    if (multi && pool.filter(x => x.q.type === 'task').length < multi) err('실기 모의고사 영역의 여러 칸 문제가 모자람', aid, multi);
    for (const { qid, q } of pool) {
      if (q.type === 'task' && q.files && pts % q.parts.length) err('배점이 소문항 수로 나누어떨어지지 않음', qid, pts, q.parts.length);
      if (q.type === 'project' && q.checks.reduce((k, c) => k + c.pts, 0) !== pts) err('제2유형 배점과 체크리스트 합이 다름', qid);
    }
  }
}

const total = Object.values(stats).reduce((a, s) => a + s.mc + s.short + s.essay + s.task + s.project, 0);
console.log(EXAM.name, '문제 수', total, JSON.stringify(stats));
}

// 6) 게시 폴더가 저장소 루트이므로, 자동 배포 중 생기는 인증 파일·로그가 사이트에 올라가지 않아야 함
//    새 주소(gisa-note)와 옛 주소(ipe-study-2027)에 같은 설정으로 함께 게시한다(assets/core.js의 SITE와 맞춤)
{
  const hosting = JSON.parse(fs.readFileSync(path.join(ROOT, 'firebase.json'), 'utf8')).hosting;
  const sites = Array.isArray(hosting) ? hosting : [hosting];
  if (sites.map(h => h.site).sort().join() !== 'gisa-note,ipe-study-2027') err('firebase.json 게시 사이트가 새 주소·옛 주소 두 곳이 아님', sites.map(h => h.site));
  const strip = h => JSON.stringify(Object.assign({}, h, { site: '' }));
  if (sites.some(h => strip(h) !== strip(sites[0]))) err('firebase.json 두 사이트의 설정이 다름');
  for (const h of sites) for (const p of ['gha-creds-*.json', '*.log', '**/.*', 'tests/**']) if (!(h.ignore || []).includes(p)) err('firebase.json ignore에 빠짐', h.site, p);
  // '/'로 끝나는 주소는 *.html 규칙에 걸리지 않는다. 따로 적지 않으면 1시간 동안 옛 화면이 나온다
  for (const h of sites) for (const src of ['/', '/bigdata/']) {
    const r = (h.headers || []).find(x => x.source === src);
    if (!r || !r.headers.some(x => x.key === 'Cache-Control' && x.value === 'no-cache')) err('firebase.json에 no-cache가 빠짐', h.site, src);
  }
}

// 7) 검색 엔진용 파일과 없는 주소 화면
{
  const read = f => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (e) { err('파일이 없음', f); return ''; } };
  const ctx = {}; vm.createContext(ctx); vm.runInContext(read('assets/core.js'), ctx);
  const home = ctx.SITE.home + '/';
  const robots = read('robots.txt'), map = read('sitemap.xml'), nf = read('404.html');
  if (robots && (!robots.includes('Sitemap: ' + home + 'sitemap.xml') || /^Disallow: *\/\s*$/m.test(robots))) err('robots.txt 내용');
  if (map && [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]).join() !== [home, home + 'bigdata/'].join()) err('sitemap.xml 주소');
  // 404 화면은 어느 깊이의 주소에서나 나오므로 상대 경로를 쓰면 깨진다
  if (nf && (!/<html lang="ko">/.test(nf) || !/name="robots" content="noindex"/.test(nf) || !nf.includes('href="/"') || !nf.includes('href="/bigdata/"') || /(?:href|src)="(?!\/|https:)/.test(nf))) err('404.html 내용');
}

console.log(errors ? `[check] ${errors}개 오류` : '[check] 통과');
if (errors) process.exitCode = 1;
