// 내 문제 올리기 화면(#/mine): 올리기, 목록·고치기, 회차별 풀기, 내보내기. 붙여 넣은 글의 해석은 assets/import.js(IPEImport)가 한다.
// app.js보다 먼저 불러오고, app.js가 공통 함수를 담은 A를 넘겨 IPEParts.mine(A)로 시작한다. 기록은 통째로 바뀔 수 있어 늘 A.state로 읽는다.
window.IPEParts = window.IPEParts || {};
window.IPEParts.mine = function (A) {
  'use strict';
  var EXAM = A.EXAM, setItem = A.setItem, save = A.save, rebuildMine = A.rebuildMine, updateWrongCount = A.updateWrongCount, pages = A.pages,
    pageOf = A.pageOf, esc = A.esc, subjectPages = A.subjectPages, subjectName = A.subjectName, unsetItem = A.unsetItem, main = A.main,
    renderSidebar = A.renderSidebar, STREAK_OUT = A.STREAK_OUT, $ = A.$, toast = A.toast, copyText = A.copyText, qById = A.qById, KBD_HINT = A.KBD_HINT,
    quizHTML = A.quizHTML, bindQuiz = A.bindQuiz;

  // ---------- 내 문제 올리기 (#/mine) ----------
  // 다른 CBT에서 틀린 문제를 붙여넣기(글)·JSON·직접 입력으로 올린다. 해석은 assets/import.js(IPEImport).
  var mineTab = 'text', minePreview = null, mineSeq = 0, mineLast = { set: '', subj: '' };   // 회차·기본 과목은 이어서 올리기 쉽게 기억
  var subjNames = IPE.subjects.map(function (s) { return { id: s.id, name: s.kind === 'written' ? s.no + '과목 ' + s.title : '실기' }; });
  var SUBJ_OPTS = [['', '과목 없음']].concat(subjNames.map(function (s) { return [s.id, s.name]; }));
  if (window.IPEImport) IPEImport.setup(EXAM.importer, subjNames, EXAM.id);
  function subjLabel(id) { for (var i = 0; i < SUBJ_OPTS.length; i++) if (SUBJ_OPTS[i][0] === (id || '')) return SUBJ_OPTS[i][1]; return '과목 없음'; }
  function mineSets() {
    var sets = {};
    Object.keys(A.state.custom).forEach(function (id) { var c = A.state.custom[id]; if (c && c.q) (sets[c.set || ''] = sets[c.set || ''] || []).push(id); });
    return Object.keys(sets).sort().map(function (k) { return { name: k, ids: sets[k].sort() }; });
  }
  function newMineId(i) { return Date.now().toString(36) + '-' + ('00' + (mineSeq++ % 1000)).slice(-3) + Math.random().toString(36).slice(2, 5) + (i || ''); }
  function sameKey(c) { return (c.set || '') + '\n' + c.q + '\n' + (c.o || c.ans || []).join('\n'); }
  // 바이트 수(UTF-8). 서버 문서 한도가 약 1MB(바이트)이고 한글은 한 글자가 3바이트라서 글자 수로 재면 안 된다
  function byteLen(v) { return new Blob([JSON.stringify(v)]).size; }
  function stateSize(extra) { return byteLen(A.state) + (extra ? byteLen(extra) : 0); }
  var SIZE_MAX = 850000;   // 계정 동기화 한 문서(Firestore 약 1,048,000바이트, firestore.rules 900000자) 안에 들어가도록
  function addMine(items, toWrong) {
    var have = {}, now = Date.now(), added = 0, dup = 0;
    Object.keys(A.state.custom).forEach(function (id) { if (A.state.custom[id]) have[sameKey(A.state.custom[id])] = 1; });
    var fresh = items.filter(function (it) { var k = sameKey(it); if (have[k]) { dup++; return false; } have[k] = 1; return true; });
    if (stateSize(fresh) > SIZE_MAX) { alert('저장 공간이 부족합니다. 오래된 회차를 지우거나 JSON으로 내보낸 뒤 지우고 다시 올려 주세요.'); return null; }
    fresh.forEach(function (it, i) {
      var id = newMineId(i), c = JSON.parse(JSON.stringify(it));
      c.t = now;
      setItem('custom', id, c);
      if (toWrong) { setItem('wrong', 'c:' + id, { t: now }); setItem('stats', 'c:' + id, { c: 0, w: 1, s: 0, t: now }); }
      added++;
    });
    save(); rebuildMine(); updateWrongCount();
    return { added: added, dup: dup };
  }
  // 세부항목 연결: 문제 글로 페이지를 추천하고(IPEImport.suggestPage), 사용자가 확인·변경한다
  var pageIdx = null;
  function pageIndex() {
    if (!pageIdx) pageIdx = IPEImport.pageIndex(pages.map(function (p) { return { id: p.id, sub: p.subject.id, head: p.sub.title + ' ' + (p.sub.topics || []).join(' '), body: p.text }; }));
    return pageIdx;
  }
  // id: 추천(근거가 약하면 ''), near: 점수가 높은 세부항목 3개(선택 목록 맨 위 "비슷한 세부항목"). 첫 추천이 틀려도 정답이 대개 이 안에 있다
  function suggestFor(it) {
    var ranked = IPEImport.rankPages(pageIndex(), it);
    return { id: IPEImport.suggestPage(pageIndex(), it, ranked), near: ranked.slice(0, 3).map(function (r) { return r.id; }).filter(pageOf) };
  }
  // 없는 페이지는 지우고, auto면 비어 있을 때 추천한다
  function linkPage(it, auto) {
    if (it.pg && !pageOf(it.pg)) delete it.pg;
    if (auto && !it.pg) { var g = suggestFor(it).id; if (g) it.pg = g; }
    return it;
  }
  // 저장할 때: 과목이 비어 있으면 연결한 페이지의 과목으로
  function fixPage(it, auto) {
    linkPage(it, auto);
    if (it.pg && !it.sub) it.sub = pageOf(it.pg).subject.id;
    return it;
  }
  // 미리 보기의 과목 표시. 과목을 모르는 문제는 고른 세부항목의 과목으로 저장되므로 '(자동)'을 붙여 보인다
  function previewSubj(it) { return it.sub || !it.pg ? subjLabel(it.sub) : subjLabel(pageOf(it.pg).subject.id) + ' (자동)'; }
  // near: 맨 위에 따로 보여 줄 페이지 id들(같은 페이지가 아래 과목 목록에도 있지만, 고른 표시는 위쪽에만)
  function pageOptions(sub, val, auto, near) {
    near = near || [];
    var opt = function (p, sel) { return '<option value="' + p.id + '"' + (sel ? ' selected' : '') + '>' + esc(p.code + ' ' + p.sub.title) + '</option>'; };
    var h = (auto ? '<option value="*"' + (val === '*' ? ' selected' : '') + '>자동 추천</option>' : '') + '<option value=""' + (val ? '' : ' selected') + '>세부항목 연결 안 함</option>';
    if (near.length) h += '<optgroup label="비슷한 세부항목">' + near.map(function (id) { return opt(pageOf(id), id === val); }).join('') + '</optgroup>';
    // 다른 과목의 세부항목이 연결되어 있으면(실기 문제에 필기 개념 등) 과목 목록에 없으므로 따로 보인다
    var cur = pageOf(val);
    if (cur && sub && cur.subject.id !== sub && near.indexOf(val) < 0) h += '<optgroup label="지금 연결한 세부항목">' + opt(cur, true) + '</optgroup>';
    IPE.subjects.forEach(function (s) {
      if (sub && s.id !== sub) return;
      var ps = subjectPages(s);
      if (ps.length) h += '<optgroup label="' + esc(subjectName(s) + ' ' + s.title) + '">' + ps.map(function (p) { return opt(p, p.id === val && near.indexOf(p.id) < 0); }).join('') + '</optgroup>';
    });
    return h;
  }
  // 다른 시험 문제로 보이면 그 시험의 #/mine으로 붙여 넣은 내용을 옮긴다(같은 사이트라 sessionStorage를 함께 씀)
  var CARRY = 'mine-carry';
  function isOther(src) { var o = EXAM.other; return !!(o && o.detect && src && o.detect.test(src)); }
  function otherPath() { return EXAM.other.path + (/^https?:$/.test(location.protocol) ? '' : 'index.html') + '#/mine'; }
  // 쓰던 글: 휴대폰에서 CBT 앱에 다녀오면 브라우저가 화면을 새로 열어 붙여 넣은 글이 사라질 수 있다. 추가하기 전까지 이 탭(sessionStorage)에 둔다.
  // { owner: 쓴 계정, tab, set, subj, text, json, form: 직접 입력 칸들의 값 }. 다른 계정으로 쓰던 글은 보이지 않는다
  // 고치던 내용은 EDITING에 하나만 둔다: { owner, id, t: 고치기 시작한 문제의 시각, form }. 그 사이 다른 기기에서 고친 문제면 되살리지 않는다
  var DRAFT = 'mine-draft-' + EXAM.id, EDITING = 'mine-edit-' + EXAM.id, draftSeen = false;
  function readDraft(key) {
    var d = null;
    try { d = JSON.parse(sessionStorage.getItem(key || DRAFT) || 'null'); } catch (e) {}
    return d && typeof d === 'object' && (!d.owner || d.owner === A.state.owner) ? d : {};
  }
  function writeDraft(d, key) { d.owner = A.state.owner || ''; try { sessionStorage.setItem(key || DRAFT, JSON.stringify(d)); } catch (e) {} }
  function dropPart(part) { var d = readDraft(); delete d[part]; writeDraft(d); }
  function formValues(form) {
    var els = Array.prototype.slice.call(form.elements);
    if (!els.some(function (x) { return /^(q|code|o\d|ans|myText|e)$/.test(x.name) && x.value.trim(); })) return undefined;
    return els.map(function (x) { return /^(radio|checkbox)$/.test(x.type) ? x.checked : x.value || ''; });
  }
  function fillForm(form, vals) {
    var els = Array.prototype.slice.call(form.elements);
    if (!Array.isArray(vals) || vals.length !== els.length) return;
    form.multi.checked = !!vals[els.indexOf(form.multi)]; form.multi.onchange();   // 정답 칸이 여러 개 고르는 칸으로 바뀐 다음에 채운다
    els.forEach(function (x, i) { if (/^(radio|checkbox)$/.test(x.type)) x.checked = !!vals[i]; else if (/^(INPUT|TEXTAREA|SELECT)$/.test(x.tagName)) x.value = vals[i]; });
    form.querySelector('input[name=type]').onchange();
    if (form.code.value) form.querySelector('details').open = true;
  }
  function ymd() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function removeMine(id) { unsetItem('custom', id); unsetItem('wrong', 'c:' + id); unsetItem('stats', 'c:' + id); }
  function exportItem(c) {
    var o = { exam: EXAM.id, subject: /^s[1-4]$/.test(c.sub) ? +c.sub.charAt(1) : c.sub === 'p' ? '실기' : undefined, q: c.q };
    if (c.code) o.code = c.code;
    if (c.type === 'short') { o.type = 'short'; o.ans = c.ans; if (c.myText) o.my = c.myText; }
    else { o.o = c.o; o.a = c.also ? [c.a].concat(c.also) : c.a; if (c.my) o.my = c.my; }
    if (c.e) o.e = c.e;
    if (c.pg) o.page = c.pg;
    return o;
  }
  function download(name, text) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name.replace(/[\\/:*?"<>|]+/g, '_') + '.json';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function renderMine(arg) {
    if (!window.IPEImport) { main.innerHTML = '<div class="empty">문제 해석기를 불러오지 못했습니다. 새로고침해 주세요.</div>'; return; }
    if (arg.indexOf('solve/') === 0) return renderMineSolve(arg.slice(6));
    var editId = arg.indexOf('edit/') === 0 ? arg.slice(5) : '', edit = editId && Object.prototype.hasOwnProperty.call(A.state.custom, editId) && A.state.custom[editId];
    if (editId && !edit) { main.innerHTML = '<div class="empty">없는 문제입니다. <a href="#/mine">내 문제로</a></div>'; renderSidebar(null); return; }
    if (edit) mineTab = 'form';
    var carry = null;
    if (!edit) {
      try { carry = JSON.parse(sessionStorage.getItem(CARRY) || 'null'); sessionStorage.removeItem(CARRY); } catch (e) { carry = null; }
      if (carry && (carry.tab === 'text' || carry.tab === 'json') && typeof carry.text === 'string') { mineTab = carry.tab; if (carry.set) mineLast.set = String(carry.set).slice(0, 60); }
      else carry = null;
    }
    var draft = edit ? {} : readDraft();
    if (!edit && !draftSeen) {   // 화면을 새로 연 뒤 처음
      draftSeen = true;
      if (!carry) { if (/^(text|json|form)$/.test(draft.tab)) mineTab = draft.tab; mineLast.set = String(draft.set || ''); }
      if (draft.subj) mineLast.subj = String(draft.subj);
    }
    var sets = mineSets(), total = 0;
    sets.forEach(function (x) { total += x.ids.length; });
    var subjSel = function (name, val) { return '<select name="' + name + '" id="' + (name === 'sub' ? 'mfSub' : 'mSubj') + '">' + SUBJ_OPTS.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === (val || '') ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; };
    // 탭: 고른 탭만 Tab 키로 들어가고(나머지 tabindex=-1), ←/→/Home/End로 옮긴다(WAI-ARIA 탭 패턴)
    var tab = function (id, label) { var on = mineTab === id; return '<button type="button" role="tab" id="mtab-' + id + '" aria-controls="mpane-' + id + '" class="mine-tab' + (on ? ' on' : '') + '" data-tab="' + id + '" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '">' + label + '</button>'; };
    var pane = function (id) { return '<div class="mine-pane"' + (edit ? '' : ' role="tabpanel" aria-labelledby="mtab-' + id + '"') + ' id="mpane-' + id + '" data-pane="' + id + '"' + (mineTab === id ? '' : ' hidden') + '>'; };
    var ev = function (v) { return esc(v == null ? '' : v); };
    var c = edit || { type: 'mc', o: [], a: 0, my: 0 };
    var nums = c.o && c.o.length > 4 ? [1, 2, 3, 4, 5] : [1, 2, 3, 4];   // 보기 칸. 붙여넣기·JSON으로 올린 문제는 보기가 5개일 수 있다
    var html = '<article class="page mine"><h1>' + (edit ? '내 문제 고치기' : '내 문제 올리기') + '</h1>' +
      '<p class="lead">다른 CBT(이기적 CBT 등)에서 틀린 문제를 올리면 오답노트에 들어가 이 사이트 문제처럼 다시 풀 수 있습니다. 서로 다른 날에 연속 ' + STREAK_OUT + '번 맞히면 오답노트에서 빠지고, 문제는 아래 목록에 남아 언제든 다시 풀 수 있습니다.</p>' +
      '<section class="mine-add">' +
      (edit ? '' : '<div class="mine-common"><label>회차 이름 <input id="mSet" list="mSetList" maxlength="60" placeholder="예: 2024년 2회 필기" autocomplete="off" value="' + ev(mineLast.set) + '"></label>' +
        '<datalist id="mSetList">' + sets.map(function (x) { return '<option value="' + ev(x.name) + '">'; }).join('') + '</datalist>' +
        '<label>기본 과목 ' + subjSel('subj', mineLast.subj) + '</label></div>' +
        '<div class="mine-tabs" role="tablist" aria-label="올리는 방법">' + tab('text', '붙여넣기') + tab('json', 'JSON') + tab('form', '직접 입력') + '</div>') +
      pane('text') +
        '<p class="muted">CBT 결과·해설 화면에서 문제부터 해설까지 복사해 붙여 넣으세요. <b>1. 문제</b>, <b>① 보기</b>, <b>정답: ③</b>, <b>내 답: ②</b>, <b>해설: …</b> 같은 줄을 찾아 읽고, <b>' + EXAM.importer.headExample + '</b> 같은 줄로 과목을 나눕니다. 보기가 없으면 단답으로 읽고, 인정할 답이 여럿이면 <b>정답: 결합도 | Coupling</b>처럼 | 로 나누어 적습니다. 형식이 달라 못 읽으면 JSON이나 직접 입력을 쓰세요.</p>' +
        '<textarea id="mText" rows="10" aria-label="CBT 문제 붙여넣기" placeholder="1. 문제 내용&#10;① 보기1&#10;② 보기2&#10;③ 보기3&#10;④ 보기4&#10;정답: ③&#10;내 답: ②&#10;해설: …"></textarea>' +
        '<p><button class="btn primary" type="button" id="mParseText">읽어 오기</button></p></div>' +
      pane('json') +
        '<p class="muted">정해진 형식의 JSON 파일을 고르거나 내용을 붙여 넣으세요. CBT 화면을 캡처해 AI에게 바꿔 달라고 할 때는 요청 문구를 복사해 쓰면 됩니다.</p>' +
        '<p class="tools"><button class="btn" type="button" id="mTemplate">양식 받기</button><button class="btn" type="button" id="mPrompt">AI 요청 문구 복사</button>' +
        '<label class="btn file-btn">파일 고르기<input type="file" id="mFile" accept=".json,application/json,text/plain"></label></p>' +
        '<textarea id="mJson" rows="10" class="mono" aria-label="JSON 붙여넣기" placeholder="{&quot;title&quot;: &quot;2024년 2회 필기&quot;, &quot;items&quot;: [ … ]}"></textarea>' +
        '<p><button class="btn primary" type="button" id="mParseJson">읽어 오기</button></p></div>' +
      pane('form') +
        '<form id="mForm" class="mine-form" novalidate>' +
        (edit ? '<label>회차 이름 <input name="set" maxlength="60" value="' + ev(c.set) + '"></label>' : '') +
        '<div class="row"><label>과목 ' + subjSel('sub', edit ? c.sub : '') + '</label>' +
        '<span class="radio-row"><label><input type="radio" name="type" value="mc"' + (c.type !== 'short' ? ' checked' : '') + '> 객관식</label><label><input type="radio" name="type" value="short"' + (c.type === 'short' ? ' checked' : '') + '> 단답형</label></span></div>' +
        '<label>문제<textarea name="q" rows="3">' + ev(c.q) + '</textarea></label>' +
        '<details' + (c.code ? ' open' : '') + '><summary>코드 (문제에 코드가 있을 때만)</summary><textarea name="code" rows="5" class="mono" aria-label="코드">' + ev(c.code) + '</textarea></details>' +
        '<fieldset class="mf-mc"' + (c.type === 'short' ? ' hidden' : '') + '><legend>보기 · 정답에 표시</legend>' +
        nums.map(function (i) {
          return '<div class="mf-opt"><label class="mf-a" title="정답"><input type="' + (c.also ? 'checkbox' : 'radio') + '" name="a" value="' + i + '"' + (c.a === i || c.also && c.also.indexOf(i) >= 0 ? ' checked' : '') + '><span>' + '①②③④⑤'[i - 1] + '</span></label><input name="o' + i + '" aria-label="보기 ' + i + '" placeholder="보기 ' + i + '" value="' + ev(c.o && c.o[i - 1]) + '"></div>';
        }).join('') +
        '<label class="check"><input type="checkbox" name="multi"' + (c.also ? ' checked' : '') + '> 정답을 여러 개 표시(어느 것을 골라도 정답)</label>' +
        '<label>CBT에서 고른 답 <select name="my"><option value="0">모름·생략</option>' + nums.map(function (i) { return '<option value="' + i + '"' + (c.my === i ? ' selected' : '') + '>' + '①②③④⑤'[i - 1] + '</option>'; }).join('') + '</select></label></fieldset>' +
        '<fieldset class="mf-short"' + (c.type === 'short' ? '' : ' hidden') + '><legend>정답</legend><label>정답 (인정할 답이 여럿이면 | 로 구분)<input name="ans" value="' + ev((c.ans || []).join(' | ')) + '"></label>' +
        '<label>CBT에서 쓴 답<input name="myText" value="' + ev(c.myText) + '"></label></fieldset>' +
        '<label>해설·메모<textarea name="e" rows="3">' + ev(c.e) + '</textarea></label>' +
        '<label>세부항목 <select name="pg">' + pageOptions('', edit ? (pageOf(c.pg) ? c.pg : '') : '*', true, edit ? suggestFor(c).near : null) + '</select></label>' +
        (edit ? '' : '<label class="check"><input type="checkbox" name="wrong" checked> 오답노트에 넣기</label>') +
        '<div class="mf-err" role="alert"></div>' +
        '<div class="actions">' + (edit ? '<a class="btn" href="#/mine">취소</a><button class="btn primary" type="submit">고친 내용 저장</button>' : '<button class="btn primary" type="submit">추가</button>') + '</div></form></div>' +
      '<div id="mPreview"></div></section>';
    if (!edit) {
      html += '<section class="mine-list"><h2>올린 문제 <span class="muted">' + total + '문제</span></h2>';
      if (!sets.length) html += '<div class="empty">아직 올린 문제가 없습니다.</div>';
      sets.forEach(function (x, si) {
        var inWrong = x.ids.filter(function (id) { return A.state.wrong['c:' + id]; }).length;
        html += '<div class="mine-set"><div class="mine-set-head"><b>' + ev(x.name || '이름 없는 회차') + '</b><span class="muted">' + x.ids.length + '문제 · 오답노트 ' + inWrong + '</span>' +
          '<span class="mine-set-btns"><a class="btn primary" href="#/mine/solve/' + encodeURIComponent(x.name) + '">풀기</a><button class="btn" type="button" data-export="' + si + '">JSON</button><button class="btn" type="button" data-delset="' + si + '">회차 삭제</button></span></div>' +
          '<details><summary>문제 목록</summary><ol class="mine-items">' + x.ids.map(function (id) {
            var it = A.state.custom[id];
            return '<li><span class="tag">' + subjLabel(it.sub) + '</span>' + (pageOf(it.pg) ? '<a class="tag" href="#/p/' + it.pg + '">' + esc(pageOf(it.pg).code) + '</a>' : '') + '<span class="qt">' + ev(it.q.split('\n')[0].slice(0, 80)) + '</span>' + (A.state.wrong['c:' + id] ? '<span class="tag bad">오답</span>' : '') +
              '<span class="mine-item-btns"><a class="btn" href="#/mine/edit/' + id + '">고치기</a><button class="btn" type="button" data-del="' + id + '">삭제</button></span></li>';
          }).join('') + '</ol></details></div>';
      });
      if (sets.length) {
        var pctUsed = Math.min(100, Math.round(stateSize() / SIZE_MAX * 100)), pctMine = Math.min(pctUsed, Math.round(byteLen(A.state.custom) / SIZE_MAX * 100));
        html += '<p class="tools"><button class="btn" type="button" id="mExportAll">전체 JSON 내보내기(백업)</button></p><p class="muted mine-size"><span class="acc"><i style="width:' + pctUsed + '%"></i></span> 저장 공간 ' + pctUsed + '% 사용 · 그중 올린 문제 ' + pctMine + '% (로그인 동기화 한도 기준)' +
          (pctUsed >= 80 ? '<br>공간이 얼마 남지 않았습니다. 오래된 회차를 JSON으로 내보낸 뒤 지우면 공간이 생깁니다.' : '') + '</p>';
      }
      html += '</section>';
    }
    main.innerHTML = html + '</article>';
    renderSidebar(null);

    var setIn = $('#mSet'), subjIn = $('#mSubj'), preview = $('#mPreview');
    var defaults = function () { return { set: setIn ? setIn.value.trim() : '', subject: subjIn ? subjIn.value : '' }; };
    var refill = null;   // 미리 보기가 떠 있을 때 회차 이름·기본 과목을 바꾸면 미리 보기에도 반영한다
    if (setIn) {
      setIn.oninput = function () { mineLast.set = setIn.value; if (minePreview && refill) refill(false); };
      subjIn.onchange = function () { mineLast.subj = subjIn.value; if (minePreview && refill) refill(true); };
    }
    // 탭
    var tabs = Array.prototype.slice.call(main.querySelectorAll('.mine-tab'));
    var pick = function (b) {
      mineTab = b.getAttribute('data-tab');
      tabs.forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
      main.querySelectorAll('.mine-pane').forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== mineTab; });
      preview.innerHTML = ''; minePreview = null; keep();
    };
    tabs.forEach(function (b, i) {
      b.onclick = function () { pick(b); };
      b.onkeydown = function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
        if (j === null) return;
        e.preventDefault();
        var t = tabs[(j + tabs.length) % tabs.length]; pick(t); t.focus();
      };
    });
    // 미리 보기 → 추가
    function showPreview(r, src) {
      // 글에 없어서 위 칸의 값으로 채운 것(set·sub)과 추천한 세부항목(pg). 직접 고른 세부항목은 과목을 바꿔도 그대로 둔다
      var auto = r.items.map(function (it) { linkPage(it, false); return { set: !it.set, sub: !it.sub, pg: !it.pg, near: [] }; });
      var fill = function (rank) {
        var d = defaults();
        r.items.forEach(function (it, i) {
          var u = auto[i];
          if (u.set) it.set = d.set || (new Date().toLocaleDateString('ko-KR') + ' 올린 문제');
          if (!rank || u.ranked && !u.sub) return;
          if (u.sub) it.sub = d.subject;
          if (u.pg || u.ranked) { var g = suggestFor(it); u.near = g.near; if (u.pg) { if (g.id) it.pg = g.id; else delete it.pg; } }
          u.ranked = true;
        });
      };
      fill(true); minePreview = r; drawPreview(r, src, auto);
      refill = function (rank) {
        fill(rank);
        if (!rank) { if ($('#mSetName')) $('#mSetName').textContent = setNames(r.items); return; }
        var w = $('#mToWrong'), on = !w || w.checked;
        drawPreview(r, src, auto);
        if ($('#mToWrong')) $('#mToWrong').checked = on;
      };
      preview.scrollIntoView({ block: 'nearest' });
    }
    function setNames(items) {
      var names = items.map(function (it) { return it.set; }).filter(function (s, i, a) { return a.indexOf(s) === i; });
      return names[0] + (names.length > 1 ? ' 외 ' + (names.length - 1) + '개' : '');
    }
    function drawPreview(r, src, auto) {
      var h = '<div class="mine-preview" aria-live="polite">';
      var o = EXAM.other;
      if (isOther(src)) h += '<div class="note mine-other"><b>' + esc(o.name) + ' 문제로 보입니다.</b> 여기서 추가하면 이 시험의 오답노트에 들어갑니다. ' + esc(o.name) + ' 오답노트에 넣으려면 아래 버튼을 누르세요. 붙여 넣은 내용을 그대로 가져갑니다.' +
        '<p><button class="btn" type="button" id="mOther">' + esc(o.name) + '에서 올리기</button></p></div>';
      h += '<p><b>' + r.items.length + '문제</b>를 읽었습니다.' + (r.errors.length ? ' <span class="bad-text">못 읽은 문제 ' + r.errors.filter(function (e) { return e.n; }).length + '개</span>' : '') + '</p>';
      if (r.errors.length) h += '<div class="note"><ul>' + r.errors.map(function (e) { return '<li>' + (e.n ? e.n + '번: ' : '') + esc(e.msg) + (e.q ? ' — ' + esc(e.q) : '') + '</li>'; }).join('') + '</ul>' + (r.items.length ? '읽은 문제만 추가하거나, ' : '') + '글을 고쳐 다시 읽어 오거나 직접 입력으로 넣으세요.</div>';
      if (r.items.length) {
        h += '<ol class="mine-items">' + r.items.map(function (it, i) {
          var ans = it.type === 'short' ? it.ans.join(' / ') : [it.a].concat(it.also || []).map(function (n) { return '①②③④⑤'[n - 1] + ' ' + it.o[n - 1]; }).join(' / ');
          return '<li><span class="tag">' + previewSubj(it) + '</span><span class="qt">' + esc(it.q.split('\n')[0].slice(0, 70)) + '</span><span class="muted">정답 ' + esc(ans) + (it.my ? ' · 내 답 ' + '①②③④⑤'[it.my - 1] : '') + '</span>' +
            '<select class="mine-pg" data-i="' + i + '" aria-label="' + (i + 1) + '번 문제에 연결할 세부항목">' + pageOptions(it.sub, it.pg || '', false, auto[i].near) + '</select></li>';
        }).join('') + '</ol>';
        h += '<p class="muted">세부항목은 문제 글을 보고 추천했습니다. 다르면 바꾸세요. 연결하면 오답노트의 "개념 다시 보기"로 그 페이지에 가고, 학습 통계의 약한 세부항목에도 함께 셉니다.</p>';
        h += '<p class="muted">회차: <span id="mSetName">' + esc(setNames(r.items)) + '</span> · 추가하면 저장 공간 약 ' + Math.min(100, Math.round(stateSize(r.items) / SIZE_MAX * 100)) + '%</p><label class="check"><input type="checkbox" id="mToWrong" checked> 오답노트에 넣기</label>' +
          '<div class="actions"><button class="btn primary" type="button" id="mAdd">' + r.items.length + '문제 추가</button></div>';
      }
      preview.innerHTML = h + '</div>';
      preview.querySelectorAll('.mine-pg').forEach(function (sel) {
        sel.onchange = function () { var i = +sel.getAttribute('data-i'), it = r.items[i]; auto[i].pg = false; if (sel.value) it.pg = sel.value; else delete it.pg; sel.parentNode.querySelector('.tag').textContent = previewSubj(it); };
      });
      var mo = $('#mOther');
      if (mo) mo.onclick = function () {
        try { sessionStorage.setItem(CARRY, JSON.stringify({ tab: mineTab, text: src, set: setIn ? setIn.value.trim() : '' })); } catch (e) {}
        location.href = otherPath();
      };
      var add = $('#mAdd');
      if (add) add.onclick = function () {
        var res = addMine(minePreview.items.map(function (it) { return fixPage(it, false); }), $('#mToWrong').checked);
        if (!res) return;
        mineLast.set = minePreview.items.length ? minePreview.items[0].set : mineLast.set;
        minePreview = null; dropPart(mineTab);
        toast(res.added + '문제를 추가했습니다.' + (res.dup ? ' 이미 있는 ' + res.dup + '문제는 건너뛰었습니다.' : ''));
        renderMine('');
      };
    }
    function readJSON(v) { showPreview(IPEImport.parseJSON(v, { foreign: isOther(v) }), v); }
    var pt = $('#mParseText');
    if (pt) pt.onclick = function () { var v = $('#mText').value; showPreview(IPEImport.parseText(v), v); };
    var pj = $('#mParseJson');
    if (pj) pj.onclick = function () { var v = $('#mJson').value; readJSON(v); };
    var tp = $('#mTemplate');
    if (tp) tp.onclick = function () { download('내문제-양식', IPEImport.TEMPLATE); };
    var pr = $('#mPrompt');
    if (pr) pr.onclick = function () { copyText(IPEImport.PROMPT); };
    var fi = $('#mFile');
    if (fi) fi.onchange = function () {
      var f = fi.files && fi.files[0];
      if (!f) return;
      if (f.size > 2000000) { alert('파일이 너무 큽니다(2MB까지).'); return; }
      var rd = new FileReader();
      rd.onload = function () { var v = String(rd.result); $('#mJson').value = v; readJSON(v); };
      rd.readAsText(f, 'utf-8');
    };
    // 직접 입력
    var form = $('#mForm');
    form.querySelectorAll('input[name=type]').forEach(function (r) {
      r.onchange = function () { var short = form.type.value === 'short'; form.querySelector('.mf-mc').hidden = short; form.querySelector('.mf-short').hidden = !short; };
    });
    form.multi.onchange = function () {
      var first = form.querySelector('input[name=a]:checked');
      form.querySelectorAll('input[name=a]').forEach(function (x) { x.type = form.multi.checked ? 'checkbox' : 'radio'; x.checked = x === first; });
    };
    function keep() {
      if (edit) writeDraft({ id: editId, t: edit.t, form: formValues(form) }, EDITING);
      else writeDraft({ tab: mineTab, set: setIn.value, subj: subjIn.value, text: $('#mText').value, json: $('#mJson').value, form: formValues(form) });
    }
    if (edit) {
      var ed = readDraft(EDITING), was = JSON.stringify(formValues(form));
      if (ed.id === editId && ed.t === edit.t && ed.form && JSON.stringify(ed.form) !== was) { fillForm(form, ed.form); toast('저장하지 않은 내용을 되살렸습니다. 버리려면 취소를 누르세요.'); }
      form.addEventListener('input', keep); form.addEventListener('change', keep);
      form.querySelector('.actions a').addEventListener('click', function () { writeDraft({}, EDITING); });
    } else {
      $('#mText').value = draft.text || ''; $('#mJson').value = draft.json || ''; fillForm(form, draft.form);
      $('.mine-add', main).addEventListener('input', keep); $('.mine-add', main).addEventListener('change', keep);
    }
    form.onsubmit = function (e) {
      e.preventDefault();
      var short = form.type.value === 'short', pgSel = form.pg.value, raw = { subject: form.sub.value, q: form.q.value, code: form.code.value, e: form.e.value, page: pgSel === '*' ? '' : pgSel };
      if (short) { raw.type = 'short'; raw.ans = form.ans.value.split('|'); raw.my = form.myText.value; }
      else {
        raw.o = nums.map(function (i) { return form['o' + i].value; });
        while (raw.o.length > 2 && !raw.o[raw.o.length - 1].trim()) raw.o.pop();   // 보기가 2~3개인 문제
        raw.a = Array.prototype.map.call(form.querySelectorAll('input[name=a]:checked'), function (x) { return +x.value; });
        raw.my = +form.my.value;
      }
      var r = IPEImport.check(raw, edit ? { set: form.set.value } : defaults());
      if (!r.item.set) r.item.set = edit ? '' : (new Date().toLocaleDateString('ko-KR') + ' 올린 문제');
      if (r.errors.length) { form.querySelector('.mf-err').textContent = r.errors.join(', '); return; }
      fixPage(r.item, pgSel === '*');
      if (edit) {
        r.item.t = Date.now();
        setItem('custom', editId, r.item); save(); rebuildMine(); writeDraft({}, EDITING);
        toast('고친 내용을 저장했습니다.');
        location.hash = '#/mine';
        return;
      }
      var res = addMine([r.item], form.wrong.checked);
      if (!res) return;
      toast(res.added ? '1문제를 추가했습니다.' : '이미 있는 문제입니다.');
      var keepSub = form.sub.value;
      mineLast.set = r.item.set; dropPart('form');
      renderMine('');
      $('#mForm').sub.value = keepSub;   // 같은 회차·과목을 이어서 입력하기 쉽게
      $('#mForm').q.focus();
    };
    // 목록
    main.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () { if (!confirm('이 문제를 지울까요?')) return; removeMine(b.getAttribute('data-del')); save(); rebuildMine(); updateWrongCount(); renderMine(''); };
    });
    main.querySelectorAll('[data-delset]').forEach(function (b) {
      b.onclick = function () {
        var x = sets[+b.getAttribute('data-delset')];
        if (!confirm('"' + (x.name || '이름 없는 회차') + '" ' + x.ids.length + '문제를 모두 지울까요? 오답노트와 풀이 기록에서도 빠집니다.')) return;
        x.ids.forEach(removeMine); save(); rebuildMine(); updateWrongCount(); renderMine('');
      };
    });
    main.querySelectorAll('[data-export]').forEach(function (b) {
      b.onclick = function () { var x = sets[+b.getAttribute('data-export')]; download(x.name || '내문제', JSON.stringify({ title: x.name, items: x.ids.map(function (id) { return exportItem(A.state.custom[id]); }) }, null, 2)); };
    });
    var ea = $('#mExportAll');
    if (ea) ea.onclick = function () {
      // 회차가 여럿이면 문제마다 set을 넣어 한 파일로
      download('내문제-전체-' + ymd(), JSON.stringify({ title: '', items: sets.reduce(function (a, x) { return a.concat(x.ids.map(function (id) { var o = exportItem(A.state.custom[id]); o.set = x.name; return o; })); }, []) }, null, 2));
    };
    if (edit) form.q.focus();
    if (carry) {
      $(carry.tab === 'json' ? '#mJson' : '#mText').value = carry.text;
      $(carry.tab === 'json' ? '#mParseJson' : '#mParseText').click();
      toast('가져온 내용을 읽었습니다. 확인하고 추가하세요.');
    }
  }
  function renderMineSolve(enc) {
    var name; try { name = decodeURIComponent(enc); } catch (e) { name = enc; }
    var x = mineSets().filter(function (s) { return s.name === name; })[0];
    if (!x) { main.innerHTML = '<div class="empty">없는 회차입니다. <a href="#/mine">내 문제로</a></div>'; renderSidebar(null); return; }
    var entries = x.ids.map(function (id) { var q = qById['c:' + id]; return { qid: 'c:' + id, item: q.item, page: q.page }; });
    var set = A.savedSet(true) || A.newSet(), opts = A.setOpts(set, false);   // 다녀온 화면이면 풀던 그대로(app.js의 savedSet)
    entries.forEach(function (en) { A.addToSet(set, en); }); A.keepSet(set);
    main.innerHTML = '<article class="page"><div class="crumb"><a href="#/mine">내 문제</a></div><h1>' + esc(name || '이름 없는 회차') + '</h1>' +
      '<p class="lead">' + entries.length + '문제 · 틀리면 오답노트에 들어가고, 오답노트 문제는 서로 다른 날에 연속 ' + STREAK_OUT + '번 맞히면 빠집니다. ' + KBD_HINT + '</p>' +
      '<section class="quiz" style="margin-top:0">' + quizHTML(entries, opts) + '</section></article>';
    bindQuiz(main, opts);
    renderSidebar(null);
  }

  // 기록을 버릴 때(로그아웃, 계정이 바뀜): 두 시험에서 쓰던 글·고치던 내용·옮기던 글도 지운다
  function clearNotes() {
    try { Object.keys(sessionStorage).forEach(function (k) { if (/^(mine-(draft-|edit-|carry$)|typed-)/.test(k)) sessionStorage.removeItem(k); }); } catch (e) {}
    mineLast = { set: '', subj: '' }; minePreview = null;
  }

  return { renderMine: renderMine, clearNotes: clearNotes };
};
