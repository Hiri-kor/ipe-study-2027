// 기기 간 동기화 합치기 규칙(assets/sync.js의 merge·decide) 단위 테스트
// 사용: node tests/sync.js
const path = require('path');
const { merge, decide, hasData } = require(path.join(__dirname, '..', 'assets', 'sync.js'));
const { reporter } = require('./lib');
const T = reporter('sync'), ok = T.ok;
const NOW = 1000000;   // 작은 시각을 써도 "180일 지난 지운 기록 정리"에 걸리지 않도록
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// 1) 서로 다른 항목은 모두 남는다
let m = merge({ done: { a: 1 }, wrong: { q1: { t: 5 } } }, { done: { b: 2 }, stats: { q2: { c: 1, w: 0, s: 1, t: 3 } } }, NOW);
ok(m.done.a === 1 && m.done.b === 2 && m.wrong.q1 && m.stats.q2, '서로 다른 기기의 기록 합치기');

// 2) 같은 항목은 더 최근 것
m = merge({ stats: { q: { c: 1, w: 0, s: 1, t: 10 } } }, { stats: { q: { c: 1, w: 2, s: 0, t: 20 } } }, NOW);
ok(m.stats.q.w === 2 && m.stats.q.t === 20, '같은 문제는 최근 풀이 기록을 따름');
m = merge({ stats: { q: { c: 3, w: 0, s: 3, t: 30 } } }, { stats: { q: { c: 1, w: 2, s: 0, t: 20 } } }, NOW);
ok(m.stats.q.c === 3, '순서를 바꿔도 최근 것을 따름');

// 3) 지운 기록이 더 늦으면 지운 상태가 이긴다
m = merge({ wrong: { q: { t: 10 } } }, { del: { 'wrong:q': 15 } }, NOW);
ok(!m.wrong.q && m.del['wrong:q'] === 15, '다른 기기에서 오답노트에서 뺀 문제는 되살아나지 않음');
// 지운 뒤 다시 틀리면 다시 들어간다
m = merge({ wrong: { q: { t: 20 } } }, { del: { 'wrong:q': 15 } }, NOW);
ok(m.wrong.q && m.wrong.q.t === 20, '지운 뒤 다시 틀린 문제는 다시 들어감');
// 시각이 같으면 값이 이긴다
m = merge({ done: { p: 15 } }, { del: { 'done:p': 15 } }, NOW);
ok(m.done.p === 15, '같은 시각이면 값을 남김');
// 완료 해제
m = merge({ done: { p: 5 } }, { del: { 'done:p': 9 } }, NOW);
ok(!m.done.p, '완료 해제가 다른 기기로 전달');

// 4) 모의고사 기록: 합집합, 중복 없음, 전체 삭제 시각 이전 기록은 제외, 최근 50회
m = merge({ mocks: [{ t: 1, avg: 50 }, { t: 3, avg: 70 }] }, { mocks: [{ t: 2, avg: 60 }, { t: 3, avg: 70 }] }, NOW);
ok(eq(m.mocks.map(x => x.t), [1, 2, 3]), '모의고사 기록 합치기(시간순, 중복 제거)');
m = merge({ mocks: [{ t: 1 }, { t: 3 }] }, { del: { mocks: 2 } }, NOW);
ok(eq(m.mocks.map(x => x.t), [3]), '전체 지우기 이전의 모의고사 기록은 제외');
m = merge({ mocks: Array.from({ length: 40 }, (_, i) => ({ t: i + 1 })) }, { mocks: Array.from({ length: 40 }, (_, i) => ({ t: i + 41 })) }, NOW);
ok(m.mocks.length === 50 && m.mocks[0].t === 31, '모의고사 기록은 최근 50회만');

// 5) 전체 지우기(reset)가 다른 기기 기록을 지움
const reset = { del: { 'done:p': 100, 'wrong:q': 100, 'stats:q': 100, mocks: 100 } };
m = merge({ done: { p: 50 }, wrong: { q: { t: 60 } }, stats: { q: { c: 1, w: 1, s: 0, t: 60 } }, mocks: [{ t: 70 }] }, reset, NOW);
ok(!hasData(m), '전체 지우기가 다른 기기에 전달');

// 6) 오래된 지운 기록은 정리
m = merge({ del: { 'done:x': NOW - 200 * 86400000, 'done:y': NOW - 10 * 86400000 } }, {}, NOW);
ok(!m.del['done:x'] && m.del['done:y'], '180일 지난 지운 기록은 정리');

// 7) 입력을 바꾸지 않고, 결과에 owner 같은 기기 정보가 섞이지 않음
const a = { done: { p: 1 }, owner: 'u1' }, aCopy = JSON.stringify(a);
m = merge(a, null, NOW);
ok(JSON.stringify(a) === aCopy && !('owner' in m), '입력은 그대로, 결과에 기기 주인 정보 없음');
ok(eq(merge(m, m, NOW), m), '같은 기록끼리 합쳐도 그대로(멱등)');
const x = { done: { a: 3 }, wrong: { q: { t: 4 } }, del: { 'done:b': 5 } }, y = { done: { b: 2 }, wrong: { q: { t: 9 } } };
ok(eq(merge(x, y, NOW), merge(y, x, NOW)), '순서와 무관(교환법칙)');

// 8) 로그인 시 처리 결정
ok(decide('u1', 'u1', { done: { p: 1 } }) === 'same', '내 기록이면 합침');
ok(decide('u1', 'u2', { done: { p: 1 } }) === 'discard', '다른 계정 기록이면 버림');
ok(decide('u1', 'u2', {}) === 'discard', '다른 계정 기록이면 비어 있어도 버림');
ok(decide(undefined, 'u1', { wrong: { q: { t: 1 } } }) === 'ask', '로그인 전 기록이 있으면 물어봄');
ok(decide(undefined, 'u1', { del: { 'done:p': 1 } }) === 'adopt', '기록이 없으면 서버 기록을 받음');

// 9) 게스트 기록을 계정에 붙일 때 '지운 기록'은 버림(게스트가 지운 것이 계정 기록을 지우면 안 됨)
const { guestValues, same } = require(path.join(__dirname, '..', 'assets', 'sync.js'));
const g = guestValues({ done: { a: 5 }, del: { 'done:b': 9, mocks: 9 } });
ok(g.done.a === 5 && !Object.keys(g.del).length, '게스트 기록의 지운 기록 제거');
m = merge({ done: { b: 3 }, mocks: [{ t: 1 }] }, g, NOW);
ok(m.done.b === 3 && m.mocks.length === 1 && m.done.a === 5, '게스트 기록을 합쳐도 계정 기록은 지워지지 않음');
ok(same({ done: { a: 1, b: 2 } }, { done: { b: 2, a: 1 } }) && !same({ done: { a: 1 } }, { done: { a: 2 } }), '키 순서와 상관없이 같은 기록 판정');

// 10) 내가 올린 문제(custom): 고친 쪽(최근 t)이 이기고, 지운 문제는 되살아나지 않음
m = merge({ custom: { x: { t: 10, q: '옛 문제' }, y: { t: 10, q: 'y' } } }, { custom: { x: { t: 20, q: '고친 문제' } }, del: { 'custom:y': 15 } }, NOW);
ok(m.custom.x.q === '고친 문제' && !m.custom.y, '올린 문제: 고친 내용 반영, 지운 문제 제외');
ok(hasData({ custom: { x: { t: 1, q: 'q' } } }), '올린 문제만 있어도 기록 있음으로 판단');

// 11) 실기 모의고사 기록: 합집합, 같은 회차는 나중에 고친 것(약술형 직접 채점), 전체 지우기 이전 기록 제외
m = merge({ pmocks: [{ t: 1, score: 50, pend: 2, u: 10 }, { t: 3, score: 70 }] }, { pmocks: [{ t: 1, score: 60, pend: 0, u: 20 }, { t: 2, score: 40 }] }, NOW);
ok(eq(m.pmocks.map(x => x.t), [1, 2, 3]) && m.pmocks[0].score === 60 && m.pmocks[0].pend === 0, '실기 모의고사: 합치기, 같은 회차는 나중에 고친 점수');
m = merge({ pmocks: [{ t: 1, score: 60, u: 20 }] }, { pmocks: [{ t: 1, score: 50, u: 10 }] }, NOW);
ok(m.pmocks[0].score === 60, '순서를 바꿔도 나중에 고친 점수');
m = merge({ pmocks: [{ t: 1 }, { t: 5 }], mocks: [{ t: 1 }] }, { del: { pmocks: 3 } }, NOW);
ok(eq(m.pmocks.map(x => x.t), [5]) && m.mocks.length === 1, '실기 기록 전체 지우기는 필기 기록과 따로');
ok(hasData({ pmocks: [{ t: 1 }] }), '실기 모의고사 기록만 있어도 기록 있음');

// 12) 풀던 모의고사(drafts): 필기·실기 따로 가장 최근 저장본, 다 풀면(지운 기록) 다른 기기에서도 사라짐
m = merge({ drafts: { mock: { u: 10, left: 100 }, pmock: { u: 50, left: 9 } } }, { drafts: { mock: { u: 20, left: 80 } } }, NOW);
ok(m.drafts.mock.left === 80 && m.drafts.pmock.left === 9, '풀던 모의고사: 종류별로 최근 저장본');
m = merge({ drafts: { mock: { u: 10, left: 100 } } }, { del: { 'drafts:mock': 15 } }, NOW);
ok(!m.drafts.mock, '다른 기기에서 채점한 모의고사는 이어 풀기 목록에서 사라짐');
m = merge({ drafts: { mock: { u: 30, left: 100 } } }, { del: { 'drafts:mock': 15 } }, NOW);
ok(m.drafts.mock && m.drafts.mock.u === 30, '그 뒤에 새로 시작한 모의고사는 남음');
ok(!hasData({ drafts: { mock: { u: 1 } } }), '풀던 모의고사만으로는 합칠 기록으로 보지 않음');

T.done();
