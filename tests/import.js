// 내 문제 올리기 해석기(assets/import.js) 단위 테스트
// 사용: node tests/import.js
const path = require('path');
const I = require(path.join(__dirname, '..', 'assets', 'import.js'));
const { reporter, loadExam, subjectList } = require('./lib');
const T = reporter('import'), ok = T.ok;
I.setup(loadExam().importer, subjectList());
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---------- 붙여넣기(글) ----------
// 1) 기본 형식: 번호. 문제 / ①~④ / 정답: / 내 답: / 해설(여러 줄)
let r = I.parseText(`2024년 2회 정보처리기사 필기 (머리말은 버림)
1과목 : 소프트웨어 설계
1. UML 다이어그램 중 정적 다이어그램이 아닌 것은?
① 클래스 다이어그램
② 컴포넌트 다이어그램
③ 배치 다이어그램
④ 시퀀스 다이어그램
정답 : ④
내 답 : ②
해설 : 시퀀스는 동적 다이어그램이다.
상호작용 다이어그램의 하나.
2. 다음 설명으로 옳은 것은?
① 가 ② 나 ③ 다 ④ 라
[정답] 2`, { set: '테스트 회차' });
let a = r.items[0], b = r.items[1];
ok(r.items.length === 2 && !r.errors.length, '기본 형식 2문제 읽기');
ok(a.sub === 's1' && a.set === '테스트 회차' && a.type === 'mc', '과목 머리글·회차 이름');
ok(eq(a.o, ['클래스 다이어그램', '컴포넌트 다이어그램', '배치 다이어그램', '시퀀스 다이어그램']) && a.a === 4 && a.my === 2, '보기·정답·내 답');
ok(a.e === '시퀀스는 동적 다이어그램이다.\n상호작용 다이어그램의 하나.', '해설 여러 줄');
ok(eq(b.o, ['가', '나', '다', '라']) && b.a === 2 && b.my === 0, '한 줄에 보기 4개, [정답] 표기');

// 2) 다른 보기 표기: 1) / (1) / 가. / 1. , 정답 표시가 보기 줄에 붙은 경우
r = I.parseText(`3. 다음 중 DoS 공격이 아닌 것은?
1) Smurf
2) Ping of Death
3) SQL Injection
4) Land
답: 3번
4. 문제 넷
(1) a
(2) b ✓
(3) c
(4) d
5. 문제 다섯
가. ㄱ
나. ㄴ
다. ㄷ (정답)
라. ㄹ
6. 문제 여섯
1. 하나
2. 둘
3. 셋
4. 넷
정답 ①
7. 다음 문제`);
ok(r.items.length === 4, '여러 보기 표기 읽기 (' + r.items.length + ')');
ok(r.items[0].a === 3 && r.items[0].o[2] === 'SQL Injection', '1) 표기와 "답: 3번"');
ok(r.items[1].a === 2 && r.items[1].o[1] === 'b', '(2) 표기와 보기 끝 ✓ 표시');
ok(r.items[2].a === 3 && r.items[2].o[2] === 'ㄷ', '가. 표기와 (정답) 표시');
ok(r.items[3].a === 1 && eq(r.items[3].o, ['하나', '둘', '셋', '넷']), '1. 표기 보기와 다음 문제 번호 구분');
ok(r.errors.length === 1 && r.errors[0].n === 7, '정답·보기가 없는 문제는 오류로 알림');

// 3) 예전 5과목 시험: 이름이 없으면 번호를 예전 체계로
r = I.parseText(`1과목
1. 가
① a
② b
정답: 1
3과목
2. 나
① a
② b
정답: 2
5과목
3. 다
① a
② b
정답: 1
4과목 : 프로그래밍 언어 활용
4. 라
① a
② b
정답: 1`);
ok(eq(r.items.map(x => x.sub), ['s1', 's2', 's4', 's3']), '예전 5과목 번호·이름을 2027 과목으로 (' + r.items.map(x => x.sub) + ')');

// 4) 실기 단답형, 문제 안의 여러 줄(코드)
r = I.parseText(`실기
1. OSI 7계층 중 종단 간 전송을 담당하는 계층은?
정답: 전송 계층, Transport
내 답: 네트워크 계층
2. 다음 코드의 출력은?
int a = 3;
printf("%d", a);
정답: 3`, { subject: 'p' });
ok(r.items[0].type === 'short' && eq(r.items[0].ans, ['전송 계층', 'Transport']) && r.items[0].myText === '네트워크 계층' && r.items[0].sub === 'p', '단답형(글 정답, 인정 답 여러 개)');
ok(r.items[1].type === 'mc' ? false : r.items[1].q.includes('printf') && eq(r.items[1].ans, ['3']), '문제 안의 여러 줄은 문제로, 숫자 정답만 있으면 단답');
// 보기 없는 문제의 정답은 적힌 그대로 둔다. '|'·'또는'·띄어 쓴 '/'와 한글·영문을 나란히 쓴 쉼표만 인정 답 여러 개로 나눈다
[['TCP/IP', ['TCP/IP']], ['CI/CD', ['CI/CD']], ['3, 5, 7', ['3, 5, 7']], ['3 5 7', ['3 5 7']], ['3.5', ['3.5']], ['10,000', ['10,000']], ['1/4', ['1/4']], ['-3', ['-3']],
  ['UNDO, REDO', ['UNDO, REDO']], ['ㄱ, ㄴ', ['ㄱ, ㄴ']], ['① UNDO ② REDO', ['① UNDO ② REDO']], ['다 형성', ['다 형성']], ['SELECT 이름, 학번 FROM 학생', ['SELECT 이름, 학번 FROM 학생']],
  ['결합도 또는 Coupling', ['결합도', 'Coupling']], ['결합도 | Coupling', ['결합도', 'Coupling']], ['결합도 / Coupling', ['결합도', 'Coupling']], ['Coupling, 결합도', ['Coupling', '결합도']],
  ['결합도(Coupling)', ['결합도(Coupling)', '결합도', 'Coupling']], ['main(3)', ['main(3)']], ['5번', ['5']], ['③', ['3']], ['[3]', ['[3]']]
].forEach(([v, want]) => {
  const it = I.parseText('1. 답을 쓰시오.\n정답: ' + v + '\n내 답: ' + v + '\n해설: x', { subject: 'p' }).items[0];
  ok(it && it.type === 'short' && eq(it.ans, want), '붙여 넣은 단답 정답 ' + v + ' → ' + JSON.stringify(it && it.ans));
  if (!/[번③]/.test(v)) ok(it && it.myText === v, '붙여 넣은 내 답 ' + v + ' → ' + (it && it.myText));
});
// 보기가 있는 문제인데 정답·내 답을 번호가 아니라 보기 글로 적은 경우
r = I.parseText('1. 결과는?\n① 1.5\n② 2.5\n③ 3.5\n④ 4.5\n정답: 3.5\n내 답: 1.5\n2. 용어는?\n① 응집도\n② 결합도\n정답: 결합도\n3. 값은?\n① 4\n② 3\n③ 2\n④ 1\n정답: 4', {});
ok(r.items.length === 3 && r.items[0].a === 3 && r.items[0].my === 1 && r.items[1].a === 2 && r.items[2].a === 4, '정답을 보기 글로 적으면 그 보기, 숫자 하나면 번호');

// 조건(가. 나. 다. / 1) 2) 3) / 1. 2. 3.) 뒤에 보기가 따로 있는 문제
[['가. 낮은 결합도', '나. 높은 응집도', '다. 둘은 같다'], ['1) 분석', '2) 설계', '3) 구현'], ['1. 분석', '2. 설계', '3. 구현'], ['가. 긴 조건이', '두 줄로 나뉨', '나. 둘째', '다. 셋째', '라. 넷째', '마. 다섯째', '바. 여섯째']].forEach(cond => {
  [['① A', '② B', '③ C', '④ D'], ['① A ② B', '③ C ④ D']].concat(/^1/.test(cond[0]) ? [['가. A', '나. B', '다. C', '라. D']] : [['1) A', '2) B', '3) C', '4) D']]).forEach(opts => {
    const g = I.parseText(['1. 모두 고른 것은?'].concat(cond, opts, '정답: 2', '2. 다음', '① x', '② y', '정답: 1').join('\n'), {}), it = g.items[0];
    ok(g.items.length === 2 && !g.errors.length && it.q === ['모두 고른 것은?'].concat(cond).join('\n') && eq(it.o, ['A', 'B', 'C', 'D']) && it.a === 2, '조건 ' + cond[0] + ' + 보기 ' + opts[0]);
  });
});
r = I.parseText('1. 문제\n① a\n② b\n1) 덧붙인 글\n정답: ②', {});
ok(r.items.length === 1 && r.items[0].o.length === 2 && r.items[0].a === 2, '①② 보기 뒤의 1)은 보기를 조건으로 바꾸지 않음');
// 정답이 여러 개면 알리지 않고 모두 정답으로 저장한다(a: 첫 정답, also: 나머지)
const both = g => !g.errors.length && g.items.length === 1 && g.items[0].a === 1 && eq(g.items[0].also, [3]);
['①, ③', '①③', '1, 3', '1번, 3번', '① 및 ③'].forEach(v => {
  const g = I.parseText('1. 문제\n① a\n② b\n③ c\n정답: ' + v, {});
  ok(both(g), '복수 정답 ' + v + ' → 모두 정답 ' + JSON.stringify(g));
});
// 복수 정답을 알리는 말이나 '또는'이 붙은 것. 전에는 첫 번째만 정답으로 저장했다
['① 또는 ③', '①,③ (복수정답)', '①, ③ 복수 정답', '①번과 ③번', '①번, ③번', '① or ③', '①③ 모두 정답', '①, ③번', '① & ③', '①, ③ 둘 다 정답', '[①, ③]', '①, ③ 모두 인정', '1번 또는 3번', '①, ③ (중복 정답 인정)'].forEach(v => {
  const g = I.parseText('1. 문제\n① a\n② b\n③ c\n정답: ' + v + '\n해설: 까닭', {}), j = I.parseJSON(JSON.stringify([{ q: '문제', o: ['a', 'b', 'c'], a: v }]));
  ok(both(g) && both(j), '복수 정답 표기 ' + v + ' ' + JSON.stringify([g.items[0] || g.errors, j.items[0] || j.errors]));
});
ok(both(I.parseText('1. 문제\n① a\n② b\n③ c\n정답은 ①, ③입니다.', {})) && both(I.parseText('1. 문제\nA. a\nB. b\nC. c\n정답: A 또는 C (복수 정답)', {})), '"정답은 ①, ③입니다", "A 또는 C"');
['전항 정답', '모두 정답', '전부 정답', '전원 정답 처리', '모두 정답 처리'].forEach(v => {
  const g = I.parseText('1. 문제\n① a\n② b\n③ c\n정답: ' + v, {}), j = I.parseJSON(JSON.stringify([{ q: '문제', o: ['a', 'b', 'c'], a: v }]));
  ok([g, j].every(x => !x.errors.length && x.items[0].a === 1 && eq(x.items[0].also, [2, 3])), v + ' → 모든 보기가 정답 ' + JSON.stringify([g, j]));
});
// 정답 뒤에 보기 글을 함께 적은 것은 정답 하나다(보기 글이 숫자여도)
{
  const one = (o, a) => [I.parseText('1. 문제\n① ' + o[0] + '\n② ' + o[1] + '\n정답: ' + a, {}), I.parseJSON(JSON.stringify([{ q: '문제', o, a }]))].every(g => !g.errors.length && g.items[0].a === 2 && !g.items[0].also);
  ok(one(['1, 2', '1, 3'], '② 1, 3') && one(['5', '3'], '② 3') && one(['5', '3'], '2번 3') && one(['가', '나 또는 다'], '② 나 또는 다') && one(['둘', '모두 정답'], '모두 정답') && one(['7', '6'], '6') && one(['7', '5'], '5') && one(['가', '나'], 'B. 나'), '정답 번호 뒤의 보기 글은 다른 정답으로 읽지 않음');
}
ok(both(I.parseText('1. 문제\n1) a (정답)\n2) b\n3) c (정답)', {})), '보기에 (정답) 표시가 둘이면 모두 정답');
ok(!('also' in I.parseText('1. 문제\n① a\n② b\n정답: ②', {}).items[0]) && /정답 번호/.test(I.parseText('1. 문제\n① a\n② b\n정답: ①, ③', {}).errors[0].msg), '정답이 하나면 also 없음, 없는 보기가 섞인 복수 정답은 알림');
{
  const g = I.parseText('1. 문제\n① a\n② b\n③ c\n2. 문제2\n① a\n② b\n\n1. ①,③ 2. ②', {});
  ok(!g.errors.length && g.items.length === 2 && g.items[0].a === 1 && eq(g.items[0].also, [3]) && g.items[1].a === 2 && !g.items[1].also, '끝에 모은 정답표의 복수 정답 ' + JSON.stringify(g));
}
r = I.parseText('1. 순서는?\n① 1, 2\n② 2, 1\n정답: 2, 1\n2. 문제\n① a\n② b\n정답: ②, ②', {});
ok(r.items.length === 2 && r.items[0].a === 2 && r.items[1].a === 2, '보기 글과 같은 정답·같은 번호를 두 번 적은 것은 하나로');
// 해설이 정답보다 먼저, 해설 속 번호 목록
r = I.parseText('1. 문제\n① a\n② b\n해설: 까닭\n1. 첫째\n2. 둘째\n정답: ②\n2. 답은?\n해설: 까닭\n정답: 결합도', {});
ok(r.items.length === 2 && r.items[0].a === 2 && r.items[0].e === '까닭\n1. 첫째\n2. 둘째' && eq(r.items[1].ans, ['결합도']), '해설이 정답보다 먼저 나와도 읽기');
ok(I.parseText('1. 문제\n① a\n② b\n정답: ①\n해설: 까닭\n정답: ②', {}).items[0].a === 1, '이미 정답이 있으면 해설 속 "정답:"은 해설로');
[['① a', '② b', '정답: ②'], ['1. a', '2. b', '정답: 2']].forEach(body => {
  r = I.parseText(['1. 문제하나', '① a', '② b', '정답: ①', '해설', '1. 첫째', '2. 둘째', '3. 셋째', '2. 문제둘'].concat(body, '해설: 1. 하나', '2. 둘', '3. 셋', '3. 문제셋', '정답: 결합도').join('\n'), {});
  ok(!r.errors.length && r.items.length === 3 && r.items[0].e === '1. 첫째\n2. 둘째\n3. 셋째' && r.items[1].q === '문제둘' && r.items[1].a === 2 && r.items[1].e === '1. 하나\n2. 둘\n3. 셋' && r.items[2].q === '문제셋', '해설 속 번호 목록과 다음 문제 구분(보기 ' + body[0] + ')');
});

// 틀린 문제만 골라 붙여 넣어 번호가 건너뛰거나 다시 시작해도, 해설 뒤의 문제를 놓치지 않는다
const two = (a, b, name) => { const g = I.parseText(a + '\n' + b, {}); ok(!g.errors.length && g.items.length === 2 && g.items[0].e.indexOf('문제둘') < 0 && g.items[1].q === '문제둘', name + ' ' + JSON.stringify(g)); return g; };
const one = '3. 문제하나\n① a\n② b\n정답: ②\n해설: 까닭';
two(one, '7. 문제둘\n① c\n② d\n정답: ①', '번호를 건너뛴 문제');
two(one, '1. 문제둘\n① c\n② d\n정답: ①', '번호가 다시 시작하는 문제');
two(one, '7. 문제둘\n1. c\n2. d\n정답: 1', '건너뛴 문제(1. 2. 보기)');
two(one, '7. 문제둘\n정답: 결합도', '건너뛴 단답');
r = two(one + '\n1. 첫째\n2. 둘째\n3. 셋째', '9. 문제둘\n① c\n② d\n정답: ①', '해설 번호 목록 뒤에 건너뛴 문제');
ok(r.items[0].e === '까닭\n1. 첫째\n2. 둘째\n3. 셋째', '번호 목록은 앞 문제의 해설로');
r = I.parseText(one + '\n7.5초가 걸린다.\n10. 열째 항목', {});
ok(r.items.length === 1 && /7\.5초[^]*10\. 열째/.test(r.items[0].e), '해설 속 소수·번호는 그대로 해설');
// 여러 가지 적는 법
[['▶ 정답 : 2\n▶ 해설 : 까닭'], ['정답\n②\n해설\n까닭'], ['정답은 ②번입니다.\n해설: 까닭'], ['정답: ② 해설: 까닭'], ['[정답] ② [해설] 까닭'], ['정답: (2)\n해설: 까닭']].forEach(([tail]) => {
  const g = I.parseText('1. 문제\n정답률: 67%\n① a\n② b\n' + tail, {}), it = g.items[0];
  ok(!g.errors.length && it.q === '문제' && it.a === 2 && eq(it.o, ['a', 'b']) && it.e === '까닭', '적는 법: ' + tail.replace(/\n/g, ' / ') + ' ' + JSON.stringify(g));
});
['Q1. 문제', '문 1) 문제', '[문제 1] 문제', '[문제 1]\n문제', '문제 1) 문제', '문항 1. 문제'].forEach(h => { const g = I.parseText(h + '\n(1) a\n(2) b\n정답: (2)', {}); ok(g.items.length === 1 && g.items[0].q === '문제' && g.items[0].a === 2, '문제 번호 적는 법: ' + h.replace(/\n/g, ' / ')); });
r = I.parseText('1. 문제\n①\na\n②\nb\n정답\n②', {});
ok(r.items.length === 1 && eq(r.items[0].o, ['a', 'b']) && r.items[0].a === 2, '번호와 보기 글이 다른 줄');
r = I.parseText('1. 문제\n❶ a\n❷ b\n정답: ❷', {});
ok(r.items.length === 1 && r.items[0].type === 'mc' && r.items[0].a === 2, '❶❷ 보기');
r = I.parseText('1. 하나\n① a\n② b\n2. 둘\n① c\n② d\n정답\n1. ② 2. ①', {});
ok(!r.errors.length && r.items.length === 2 && r.items[0].a === 2 && r.items[1].a === 1 && eq(r.items[1].o, ['c', 'd']), '끝에 모아 적은 정답표');
// A. B. C. D. 보기: 전에는 단답("B")으로 저장했다
r = I.parseText('1. 문제\nA. a\nB. b\nC. c\n정답: B\n2. 문제\na) x\nb) y\n정답: a', {});
ok(r.items.length === 2 && r.items.every(i => i.type === 'mc') && r.items[0].a === 2 && eq(r.items[0].o, ['a', 'b', 'c']) && r.items[1].a === 1, 'A. B. C. 보기');
ok(I.parseText('1. 문제\nA. B\nB. C\nC. A\n정답: B', {}).items[0].a === 2, 'A. B. 보기의 정답 글자는 보기 글보다 보기 표시로 먼저 봄');
r = I.parseText('1. 설명하는 용어는?\nA. 조건\nB. 조건\n정답: 결합도', {});
ok(r.items.length === 1 && r.items[0].type === 'short' && r.items[0].q === '설명하는 용어는?\nA. 조건\nB. 조건' && eq(r.items[0].ans, ['결합도']), 'A. B. 조건이 있는 단답은 그대로');
r = I.parseText('1. 모두 고른 것은?\nA. 갑\nB. 을\n① A\n② A, B\n정답: ②', {});
ok(r.items.length === 1 && eq(r.items[0].o, ['A', 'A, B']) && r.items[0].a === 2, 'A. B. 조건 + ①② 보기');
ok(both(I.parseText('1. 문제\nA. a\nB. b\nC. c\n정답: A, C', {})) && both(I.parseText('1. 문제\n(1) a\n(2) b\n(3) c\n정답: (1), (3)', {})), 'A, C·(1), (3)도 모두 정답');
r = I.parseText('1. 결과는?\nq1.next = null;\nQ1.next();\n정답: 3', {});
ok(r.items.length === 1 && /q1\.next[^]*Q1\.next/.test(r.items[0].q), '코드의 q1.next는 문제 번호가 아님');

// 5) 문장 첫머리 "답", "설명"은 정답·해설로 보지 않음
r = I.parseText(`1. 다음 설명 중 옳은 것은?
설명으로 옳지 않은 것도 있다.
답이 두 개일 수 있다.
① a
② b
정답: ②`);
ok(r.items.length === 1 && r.items[0].q.split('\n').length === 3 && r.items[0].a === 2, '"설명…", "답이…"로 시작하는 문장은 문제로');
ok(I.parseText('그냥 글입니다').errors.length === 1, '문제를 못 찾으면 안내');

// ---------- JSON ----------
r = I.parseJSON(I.TEMPLATE);
ok(r.items.length === 3 && !r.errors.length && r.set === '2024년 2회 필기 CBT', '양식 JSON 그대로 읽기');
ok(r.items[0].sub === 's1' && r.items[0].a === 4 && r.items[0].my === 2 && r.items[1].code.includes('printf') && r.items[2].type === 'short' && r.items[2].sub === 'p', '양식 항목(과목·정답·코드·단답)');
r = I.parseJSON(JSON.stringify([{ subject: '데이터베이스 구축', q: 'q', o: ['a', 'b', 'c', 'd'], a: '③' }]));
ok(r.items.length === 1 && r.items[0].sub === 's2' && r.items[0].a === 3, '배열 JSON, 과목 이름, 정답 "③"');
r = I.parseJSON('{"items":[{"q":"","o":["a","b"],"a":1},{"q":"x","o":["a"],"a":1},{"q":"y","o":["a","b"],"a":5},{"q":"z","o":["a","b"],"a":1}]}');
ok(r.items.length === 1 && r.errors.length === 3 && /문제가 비어/.test(r.errors[0].msg) && /보기는 2~5개/.test(r.errors[1].msg) && /정답 번호/.test(r.errors[2].msg), '잘못된 항목은 이유와 함께 제외');
ok(/JSON 형식이 아닙니다/.test(I.parseJSON('{abc').errors[0].msg) && /items/.test(I.parseJSON('{"a":1}').errors[0].msg), 'JSON 오류 안내');
// AI가 준 답을 그대로 붙인 글: 코드 블록, 앞뒤 설명, 끝 쉼표
{
  const J = JSON.stringify({ title: 'T', items: [{ q: '문제 [1] {x}, }', o: ['가', '나,]'], a: 2 }] });
  const F = '```';
  [['코드 블록', F + 'json\n' + J + '\n' + F], ['앞뒤 설명', '다음은 [변환] 결과입니다.\n' + F + 'json\n' + J + '\n' + F + '\n확인해 주세요.'], ['끝 쉼표', J.replace(/\}\]\}$/, ',}, ],}')]].forEach(([name, t]) => {
    const g = I.parseJSON(t); ok(!g.errors.length && g.set === 'T' && g.items.length === 1 && g.items[0].q === '문제 [1] {x}, }' && g.items[0].o[1] === '나,]' && g.items[0].a === 2, 'JSON ' + name + ' ' + JSON.stringify(g));
  });
  const two = I.parseJSON(F + 'json\n' + J + '\n' + F + '\n' + F + 'json\n' + J + '\n' + F);
  ok(!two.items.length && /JSON 형식이 아닙니다/.test(two.errors[0].msg), 'JSON 덩어리가 둘이면 하나만 조용히 읽지 않고 알림');
  const cut = I.parseJSON('{"items":[{"q":"가","o":["a","b"],"a":1},{"q":"나","o":["a","b"]'); ok(!cut.items.length && /JSON 형식이 아닙니다/.test(cut.errors[0].msg), '중간에 끊긴 JSON은 알림 ' + JSON.stringify(cut));
  const single = I.parseJSON(JSON.stringify({ q: '하나', o: ['a', 'b'], a: 1 })); ok(single.items.length === 1 && single.items[0].q === '하나', '문제 하나만 있는 JSON');
}
// 정답과 보기의 여러 모양
{
  const g = x => I.check(Object.assign({ q: '문제', o: ['가', '나', '다'] }, x)), a = x => { const r = g(x); return r.errors.length ? r.errors.join() : r.item.a; };
  ok(a({ a: 'C' }) === 3 && a({ a: 'b' }) === 2 && a({ a: '다' }) === 3 && a({ a: [3] }) === 3 && a({ answer: '②' }) === 2 && a({ a: '3번' }) === 3, '정답을 영문·보기 글·배열로 적은 것');
  ok([[1, 3], ['①', '③'], '①, ③', '1, 3', 'A, C', ['A', 'C']].every(v => both({ errors: g({ a: v }).errors, items: [g({ a: v }).item] })), 'JSON의 복수 정답도 모두 정답 ' + JSON.stringify([[1, 3], '①, ③', '1, 3', 'A, C', ['A', 'C']].map(v => a({ a: v }))));
  ok(a({ o: ['B', 'A'], a: 'A' }) === 2 && /찾지 못함/.test(a({ a: 'E' })) && /찾지 못함/.test(a({ a: '라' })) && /찾지 못함/.test(a({ a: 0 })) && /찾지 못함/.test(a({ o: ['가', '가'], a: '가' })), '보기 글이 먼저, 없는 보기나 겹치는 보기는 찾지 못함');
  const o = g({ o: { A: '가', B: '나' }, a: 'B' }); ok(!o.errors.length && eq(o.item.o, ['가', '나']) && o.item.a === 2, '보기를 { A, B }로 적은 것');
  const c = g({ o: null, choices: ['① 가', '② 나'], a: 2, my: 'A', explanation: '까닭' }); ok(!c.errors.length && eq(c.item.o, ['가', '나']) && c.item.my === 1 && c.item.e === '까닭', 'choices·explanation, 보기 앞 번호 떼기 ' + JSON.stringify(c));
  ok(eq(g({ o: ['A. 가', 'B. 나'], a: 1 }).item.o, ['가', '나']) && eq(g({ o: ['② 가', '① 나'], a: 1 }).item.o, ['② 가', '① 나']) && eq(g({ o: ['1.5', '2.5'], a: 1 }).item.o, ['1.5', '2.5']), '차례가 맞는 번호만 뗌');
}
// 빈 값은 ①이 아니다: 정답이 없으면 오류로 알리고, 내 답이 없으면 비워 둔다
[{}, { a: '' }, { a: ' ' }, { a: null }, { answer: '' }, { a: [''] }].forEach(x => {
  const c = I.check(Object.assign({ q: '문제', o: ['가', '나'] }, x)); ok(/정답 번호를 찾지 못함/.test(c.errors.join()), 'JSON에 정답이 비어 있으면 오류 ' + JSON.stringify(x) + ' → ' + c.item.a);
});
[{}, { my: '' }, { my: null }].forEach(x => ok(I.check(Object.assign({ q: '문제', o: ['가', '나'], a: 2 }, x)).item.my === 0, '내 답이 없으면 비워 둠 ' + JSON.stringify(x)));
r = I.parseText('1. 문제\n① 가\n② 나\n정답: ②\n내 답: [ ]\n2. 문제\n① 가\n② 나\n정답: ( )\n해설: 없음');
ok(r.items.length === 1 && r.items[0].my === 0 && /2|정답/.test(JSON.stringify(r.errors)), '글에서 괄호만 있는 정답·내 답은 읽지 않음 ' + JSON.stringify([r.items.map(x => [x.a, x.my]), r.errors]));
r = I.parseText(Array.from({ length: 301 }, (_, i) => (i + 1) + '. 문제\n① 가\n② 나\n정답: ①').join('\n'));
ok(r.items.length === 300 && /300문제까지/.test(r.errors[0].msg), '글은 한 번에 300문제까지');
r = I.parseJSON(JSON.stringify({ items: Array.from({ length: 3001 }, () => ({ q: 'q', o: ['a', 'b'], a: 1 })) }));
ok(r.items.length === 3000 && /3000문제까지/.test(r.errors[0].msg), 'JSON은 전체 백업을 읽도록 3000문제까지');
ok(I.check({ q: 'x'.repeat(5000), o: ['a', 'b'], a: 1 }).errors.some(e => /너무 김/.test(e)), '너무 긴 글은 거부');
ok(I.subjectOf(2) === 's2' && I.subjectOf('실기') === 'p' && I.subjectOf('4과목') === 's4' && I.subjectOf(7) === '' && I.subjectOf('???') === '', '과목 해석');
ok(I.PROMPT.includes('"items"') && I.PROMPT.includes('JSON만'), 'AI 요청 문구에 양식 포함');

// ---------- 시험별 설정 ----------
ok(I.SUBJ_NAMES.s2 === '2과목 데이터베이스 구축' && I.SUBJ_NAMES.p === '실기' && I.SUBJ_NAMES[''] === '과목 없음', '과목 이름은 과목 목록에서');
I.setup({ words: [['s1', /기획/], ['s3', /모델링/]], old5: false, template: { title: 'T', items: [] }, prompt: '빅분기 요청' }, [{ id: 's1', name: '1과목 빅데이터 분석 기획' }]);
ok(I.subjectOf('빅데이터 모델링') === 's3' && I.subjectOf('데이터베이스') === '', '설정을 바꾸면 그 시험의 과목 단어로 찾음');
ok(I.PROMPT.startsWith('빅분기 요청') && I.PROMPT.includes('"title": "T"') && JSON.parse(I.TEMPLATE).title === 'T' && I.SUBJ_NAMES.s1 === '1과목 빅데이터 분석 기획' && !('s2' in I.SUBJ_NAMES), '양식·요청 문구·과목 이름도 바뀜');
r = I.parseText('3과목\n1. 가\n① a\n② b\n정답: 1\n5과목\n2. 나\n① a\n② b\n정답: 1');
ok(eq(r.items.map(x => x.sub), ['s3', '']), 'old5가 꺼져 있으면 예전 5과목 체계로 바꾸지 않음 (' + r.items.map(x => x.sub) + ')');

// ---------- 세부항목 연결 ----------
ok(I.check({ q: 'x', o: ['a', 'b'], a: 1, page: 's1-2-3' }).item.pg === 's1-2-3' && !('pg' in I.check({ q: 'x', o: ['a', 'b'], a: 1 }).item) && !('pg' in I.check({ q: 'x', o: ['a', 'b'], a: 1, page: '<b>' }).item), 'JSON의 page는 id 모양일 때만 받고, 없으면 pg를 만들지 않음');
const toy = I.pageIndex([
  { id: 'a', sub: 's1', head: '정규화', body: '이행적 함수 종속을 없애면 제3정규형이다. 데이터' },
  { id: 'b', sub: 's1', head: '트랜잭션', body: '원자성 일관성 고립성 지속성. 데이터' },
  { id: 'c', sub: 's2', head: '정규화 연습', body: '정규화 문제. 데이터' }
]);
ok(I.suggestPage(toy, { sub: 's1', q: '이행적 함수 종속을 제거하는 정규화 단계는?', o: ['1NF', '3NF'] }) === 'a', '낱말이 가장 많이 겹치는 페이지를 추천(조사는 떼고 비교)');
ok(I.suggestPage(toy, { sub: 's2', q: '이행적 함수 종속을 제거하는 정규화 단계는?' }) === '', '과목이 정해져 있으면 그 과목 페이지만 보고, 근거가 약하면 추천하지 않음');
ok(I.suggestPage(toy, { sub: '', q: '데이터에 관한 질문' }) === '', '모든 페이지에 있는 낱말만 겹치면 추천하지 않음');
{
  const cx = I.pageIndex([{ id: 'j', sub: 's4', head: '생성자', body: 'Java constructor 생성자 클래스' }, { id: 'k', sub: 's4', head: '반복문', body: 'for while' }, { id: 'l', sub: 's4', head: '배열', body: 'array' }]);
  ok(I.suggestPage(cx, { sub: 's4', q: 'Java에서 constructor(생성자)에 대한 설명은?' }) === 'j', "'constructor' 같은 낱말이 있어도 추천(객체 기본 속성과 겹치지 않음)");
  const ck = I.rankPages(cx, { sub: 's4', q: '출력 결과는?', code: 'while (i < 3) { i++; }' });
  ok(ck.length === 1 && ck[0].id === 'k', '코드 문제는 코드(code)의 낱말도 본다');
  const rk = I.rankPages(toy, { sub: '', q: '트랜잭션 원자성과 정규화' }), rk2 = I.rankPages(toy, { sub: '', q: '트랜잭션 원자성' });
  ok(rk.length === 3 && rk[0].id === 'b' && rk.every((r, i) => !i || rk[i - 1].score >= r.score) && rk2.length === 1 && rk2[0].id === 'b', 'rankPages: 점수 높은 순, 겹치는 낱말이 없는 페이지는 뺌');
  ok(['다음 중 옳은 것은?', '다음 설명에 해당하는 용어를 쓰시오', '아래 그림을 보고 답하시오'].every(q => I.rankPages(toy, { sub: '', q }).length === 0), '"다음 중 옳은 것은?" 같은 시험 문구만으로는 추천하지 않음');
}
{
  const gx = I.pageIndex([{ id: 'g', sub: 's3', head: '군집분석', body: '두 점 사이의 거리를 재서 가까운 것끼리 묶는다' }, { id: 'h', sub: 's3', head: '회귀분석', body: '직선을 맞춘다' }]);
  ok(I.rankPages(gx, { sub: '', q: '두 점 사이의 거리를 구하시오' }).map(r => r.id).join() === 'g' && I.rankPages(gx, { sub: '', q: '거리 기반 방법은?' }).length === 1, "'거리'는 추천에 쓰는 낱말");
  ok(!I.rankPages(gx, { sub: '', q: '다음 중 거리가 먼 것은?' }).length && !I.rankPages(gx, { sub: '', q: '설명으로 거리가 가장 먼 것은?' }).length, '"거리가 먼 것은"은 시험 문구라 빼고 봄');
}
// 사이트 문제로 잰 추천 정확도(과목을 알 때). 실제 CBT 문제는 이보다 낮을 수 있어 화면에서 확인·변경하게 한다
{
  const { loadIPE, allQuestions, ROOT } = require('./lib');
  const strip = h => String(h || '').replace(/<[^>]+>/g, ' ');
  for (const [name, dir, min] of [['정처기', ROOT, 0.85], ['빅분기', path.join(ROOT, 'bigdata'), 0.9]]) {
    const IPE = loadIPE(dir), list = [];
    IPE.subjects.forEach(s => s.majors.forEach(m => m.subs.forEach(u => { const head = u.title + ' ' + (u.topics || []).join(' '); list.push({ id: `${s.id}-${m.no}-${u.no}`, sub: s.id, head, body: head + ' ' + strip(u.html) }); })));
    const idx = I.pageIndex(list), qs = allQuestions(IPE).filter(q => q.o || q.ans);
    const hit = qs.filter(q => I.suggestPage(idx, { sub: q.sid, q: strip(q.q), code: q.code, o: (q.o || []).map(strip), ans: q.ans, e: strip(q.e) }) === q.pid).length;
    ok(hit / qs.length >= min, `${name} 사이트 문제의 세부항목 추천 정확도 ${(hit / qs.length * 100).toFixed(1)}% (기준 ${min * 100}%)`);
  }
}
// 다른 시험 문제 알아보기(빅분기 설정의 other.detect)
{
  const det = loadExam('bigdata/exam.js').other.detect;
  const detI = loadExam().other.detect;
  ok(detI.test('1과목 : 빅데이터 분석 기획\n1. 3V …') && detI.test('빅데이터분석기사 필기') && !detI.test('1과목 : 소프트웨어 설계\n1. UML …') && !detI.test('빅데이터 처리에 쓰는 하둡'), '정처기에서 빅분기 과목 이름이 있으면 빅분기 문제로 봄');
  ok(det.test('1과목 : 소프트웨어 설계\n1. UML …') && det.test('정보처리기사 2024년 2회') && !det.test('1과목 : 빅데이터 분석 기획\n1. 3V …') && !det.test('데이터베이스에 저장된 데이터를 탐색'), '빅분기에서 정처기 과목 이름이 있으면 정처기 문제로 봄');
}

// 내보낸 파일의 시험 표시(exam): 페이지 id는 시험마다 뜻이 달라, 다른 시험의 것이면 세부항목·과목 번호를 쓰지 않는다
{
  I.setup(loadExam().importer, subjectList(), 'ipe');
  const mk = x => JSON.stringify({ title: 'T', items: [Object.assign({ subject: 1, q: '문제', o: ['가', '나'], a: 1, page: 's1-1-1' }, x)] });
  const one = (x, opt) => I.parseJSON(mk(x), opt).items[0];
  ok(one({ exam: 'ipe' }).pg === 's1-1-1' && one({ exam: 'ipe' }).sub === 's1' && !('exam' in one({ exam: 'ipe' })), '같은 시험에서 내보낸 파일: 세부항목 연결 유지');
  ok(!one({ exam: 'bigdata' }).pg && one({ exam: 'bigdata' }).sub === '', '다른 시험에서 내보낸 파일: 세부항목·과목 번호를 쓰지 않음');
  ok(one({}).pg === 's1-1-1' && !one({}, { foreign: true }).pg && one({ exam: 'ipe' }, { foreign: true }).pg === 's1-1-1', '시험 표시가 없는 예전 파일: 다른 시험 문제로 보일 때만 세부항목을 쓰지 않음');
}

T.done();
