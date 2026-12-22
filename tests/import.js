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
r = I.parseJSON(JSON.stringify({ items: Array.from({ length: 301 }, () => ({ q: 'q', o: ['a', 'b'], a: 1 })) }));
ok(r.items.length === 300 && /300문제까지/.test(r.errors[0].msg), '한 번에 300문제까지');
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

T.done();
