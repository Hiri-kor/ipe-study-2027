// 실기 작업형 채점(assets/grade.js) 확인.  사용: node tests/grade.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'assets', 'grade.js'), 'utf8'), ctx);
const G = ctx.IPEGrade;
let fail = 0, n = 0;
const num = (ans, tol) => ({ kind: 'num', ans: [].concat(ans), tol });
const text = ans => ({ kind: 'text', ans: [].concat(ans) });
function t(part, input, want) {
  n++;
  const got = G.part(part, input);
  if (got !== want) { fail++; console.log('FAIL', JSON.stringify(part), JSON.stringify(input), '기대', want, '결과', got); }
}
// docs/bigdata-plan.md 작업 7의 표
t(num('0.5'), '-0.5', false);
t(num('-0.5'), '0.5', false);
t(num('-0.5'), '-0.5', true);
t(num('0.85'), '8.5', false);
t(num('0.85'), '0.850', true);
t(num('0.85'), '.85', true);
t(num('0.85'), ' 0.85 ', true);
t(num('1234.5'), '1,234.5', true);
t(num('1234.5'), '1 234.5', true);
t(num('0.85'), '0.86', false);
t(num('0.85', 0.01), '0.86', true);
t(num('0.85', 0.01), '0.87', false);
t(num('0.85', 0.01), '0.84', true);
// Colab에 찍힌 대로 옮긴 값과 전각 숫자·빼기 기호
t(num('0.85'), 'np.float64(0.85)', true); t(num('-3'), 'np.int64(-3)', true); t(num('0.85'), 'numpy.float64(0.85)', true); t(num('0.85'), '０．８５', true); t(num('-0.5'), '−0.5', true);
t(num('0.85'), 'np.float64(0.86)', false); t(num('64'), 'np.float64()', false); t(num('0.85'), 'np.float64(0.85', false); t(num('0.85'), '85%', false); t(num('0.85'), '약 0.85', false);
t(num('0.85'), '', false);
t(num('0.85'), '   ', false);
t(num('0.85'), null, false);
t(num('0.85'), '약 0.85', false);
t(num('0.85'), '85%', false);
t(num('0.85'), '0.85.1', false);
t(num('0'), '-0', true);
t(num('12'), '12.', true);
t(num('12'), '+12', true);
t(num('1500'), '1.5e3', true);
t(num('3'), 'Infinity', false);
t(num(['0.85', '85']), '85', true);   // 인정 답이 여럿
t(text('기각'), ' 기각 ', true);
t(text('기각'), '채택', false);
t(text('기각'), '', false);
t(text('H0 기각'), 'h0기각', true);
t(text(['기각', '귀무가설 기각']), '귀무가설 기각', true);
// 숫자 읽기
if (G.num('1,234.5') !== 1234.5 || !isNaN(G.num('85%')) || !isNaN(G.num(''))) { fail++; console.log('FAIL num()'); }
n++;
// ---- 단답 채점(IPEGrade.short): 정처기 실기 단답·코드 출력, 내가 올린 단답
function sh(item, input, want) {
  n++;
  const got = G.short ? G.short(typeof item === 'string' ? { q: '', ans: [item] } : item, input) : 'short 없음';
  if (got !== want) { fail++; console.log('FAIL short', JSON.stringify(item), JSON.stringify(input), '기대', want, '결과', got); }
}
const out = (...ans) => ({ q: '다음 코드의 출력 결과는?', code: 'x', ans });
// 코드 출력: 소수점·부호·띄어쓰기가 다르면 다른 답
sh(out('19.0'), '19.0', true); sh(out('19.0'), '190', false); sh(out('19.0'), '19', false);
sh(out('10 2 -6 odd'), '10 2 -6 odd', true); sh(out('10 2 -6 odd'), '10 2 6 odd', false); sh(out('10 2 -6 odd'), '10  2 −6  odd ', true);
sh(out('21 40 50'), '214050', false); sh(out('21 40 50'), '21, 40, 50', true);
sh(out('F2EF-1'), 'F2EF1', false); sh(out('F2EF-1'), 'f2ef-1', false);
sh(out('4 A-B--C'), '4 A-B-C', false); sh(out('4 A-B--C'), '4 A-B--C', true);
sh(out('E M TER'), 'EMTER', false); sh(out('true false true'), 'truefalsetrue', false);
sh(out('5 2 [1, 2]'), '5 2 [1,2]', true); sh(out('[1, 16, 49]'), '[1,16,49]', true); sh(out('[1, 16, 49]'), '[11649]', false);
sh(out('DCBA'), '"DCBA"', true); sh(out('３'), '3', true); sh(out('3.0 3.5 b98'), '30 35 b98', false);
{
  const L = require('./lib.js'), Q = {}; L.allQuestions(L.loadIPE()).forEach(q => { Q[q.id] = q; });
  // 질문에 이미 적힌 말을 베껴 쓴 답은 정답이 아니다
  sh(Q['p-2-1#50'], '시간선 차트', false); sh(Q['p-2-2#55'], '서브 스키마', false); sh(Q['s4-3-1#12'], '지능형 지속 위협', false); sh(Q['p-2-1#50'], '간트차트', true);
  sh(Q['p-5-4#7'], '6.33초', true); sh(Q['p-5-4#45'], '6.67초', true); sh(Q['p-5-4#45'], '6.6초', false); sh(Q['p-5-4#44'], '7.25ms', true);
}
// 코드 출력은 대소문자도 같아야 한다. 대소문자만 달라 틀린 답은 caseOnly로 알아본다
sh(out('gISA2027 nOTE 4'), 'gISA2027 nOTE 4', true); sh(out('gISA2027 nOTE 4'), 'gisa2027 note 4', false); sh(out('55 f5 FF 31'), '55 F5 ff 31', false); sh(out('True False'), 'true false', false);
sh({ q: '빈칸을 쓰시오.', code: 'x', ans: ['Override'] }, 'override', true);   // 출력을 묻지 않는 코드 문제는 전처럼
{
  const c = (it, input, want) => { n++; if (G.caseOnly(it, input) !== want) { fail++; console.log('FAIL caseOnly', JSON.stringify(it), input, want); } };
  c(out('DCBA'), 'dcba', true); c(out('DCBA'), 'DCBA', false); c(out('DCBA'), 'abcd', false); c(out('A B'), 'ab', false); c({ q: '', ans: ['SET'] }, 'x', false);
}
// 용어·계산: 띄어쓰기·대소문자·기호는 봐주고, 숫자는 값이 같아야 한다
sh('4.5', '45', false); sh('4.5', '4.5', true); sh('4.5', '4.50', true); sh('4.5초', '4.5 초', true); sh('0.5', '.5', true); sh('90', '90.0', true);
sh('-3', '3', false); sh('-3', '- 3', false); sh('-3', '−3', true); sh('3', '-3', false);
sh('5 20', '5, 20', true); sh('5 20', '520', false); sh('1 3.75, 3 4.5, 5 3.5', '1 3.75 3 4.5 5 3.5', true); sh('1 3.75, 3 4.5, 5 3.5', '1 375, 3 45, 5 35', false);
sh('1234', '1,234', true); sh('500 300', '500,300', true); sh('1,500', '1500', true);
sh('192.168.10.159', '192.168.10.159', true); sh('192.168.10.159', '192.168.101.59', false);
sh('4D 프린팅', '4d프린팅', true); sh('Zero-Day', 'zeroday', true); sh('Zero-Day', 'zero day', true); sh('SHA-256', 'sha256', true); sh('CSMA/CD', 'csma cd', true); sh('제4정규형', '제 4 정규형', true); sh('IPv6', 'IP v6', true);
sh('GRANT SELECT ON 학생 TO hong;', 'grant select on 학생 to hong', true);
sh("INSERT INTO 수강 VALUES (4, 'DB', 4.0)", "insert into 수강 values(4,'DB',4)", true); sh("INSERT INTO 수강 VALUES (4, 'DB', 4.0)", "insert into 수강 values(4,'DB',40)", false);
// 뒤에 붙인 갈래 이름은 봐준다. 정답에 있는 말이 빠진 것은 봐주지 않는다
sh('싱글톤', '싱글톤 패턴', true); sh('LAND', 'LAND 공격', true); sh('워터링 홀', '워터링홀 공격', true); sh('ARP', 'ARP 프로토콜', true); sh('RSA', 'RSA 알고리즘', true); sh('전송 계층', '전송', false);
sh('싱글톤', '패턴', false); sh('싱글톤', '옵저버 패턴', false); sh('알파 테스트', '베타 테스트', false);
// 교재처럼 '한글(영문)'으로 함께 쓴 답: 괄호 안팎이 모두 인정 답일 때만 정답
const RT = { q: '', ans: ['회귀 테스트', 'Regression Test'] };
sh(RT, '회귀 테스트(Regression Test)', true); sh(RT, 'Regression Test (회귀 테스트)', true); sh(RT, '회귀테스트（regression test）', true);
sh(RT, '회귀 테스트(Alpha Test)', false); sh(RT, '알파 테스트(Regression Test)', false); sh(RT, '회귀 테스트()', true); sh(RT, '(Regression Test', true);
sh({ q: '', ans: ['REDO', '재실행'] }, 'REDO(UNDO)', false); sh({ q: '', ans: ['Observer', '옵저버'] }, '옵저버 패턴(Observer Pattern)', true);
sh(out('3', '세 번'), '3(세 번)', false);   // 코드 출력은 그대로 비교
// 같은 뜻으로 섞어 쓰는 말
sh('나선형 모형', '나선형 모델', true); sh('Putnam 모형', 'putnam 모델', true); sh('비바 모델', '비바 모형', true); sh('회귀 테스트', '회귀 테스팅', true); sh('Alpha Test', 'Alpha Testing', true);
sh('기초 경로 검사', '기초 경로 테스트', true); sh('다중 조건 커버리지', '다중 조건 검증 기준', true); sh('2단계 로킹', '2단계 락킹', true); sh('슬라이딩 윈도우', '슬라이딩 윈도', true); sh('팩토리 메소드', '팩토리 메서드', true);
// 외래어의 흔한 다른 표기
[['메시지 버스', '메세지 버스'], ['데이터 사전', '데이타 사전'], ['해시 함수', '해쉬 함수'], ['MIT 라이선스', 'MIT 라이센스'], ['블록체인', '블럭체인'], ['프로시저', '프로시져'], ['섀도 페이징', '쉐도우 페이징'], ['컨텍스트 스위칭', '콘텍스트 스위칭'], ['스래싱', '스레싱'],
    ['네트워크 계층', '네트웍 계층'], ['디지털 트윈', '디지탈 트윈'], ['컴포넌트 기반 개발', '콤포넌트 기반 개발'], ['매시업', '매쉬업'], ['어댑터', '아답터'], ['싱글톤', '싱글턴'], ['스레드', '쓰레드'], ['디렉터리', '디렉토리']].forEach(p => { sh(p[0], p[1], true); sh(p[1], p[0], true); });
sh('스래싱', '스레드', false); sh('메시지 버스', '메시 버스', false); sh('해시', '캐시', false);
sh('오류 예측', '오류 예측 테스트', true); sh('샌드위치', '샌드위치 방식', true); sh('비바', '비바 모형', true);
sh('검사점', '테스트점', false); sh('나선형 모형', '폭포수 모델', false); sh('구문 커버리지', '결정 검증 기준', false); sh('나선형 모형', '모델', false);
// 갈래 이름을 떼고 남은 말도 같은 말로 맞춘다
sh('비교 검사', '비교 검사 기법', true); sh('비교 검사', '비교 테스트 기법', true); sh('기초 경로 검사', '기초 경로 검사 기법', true); sh('직관성', '직관성 원칙', true); sh('chown', 'chown 명령어', true); sh('fgets', 'fgets 함수', true);
sh('비교 검사', '경계값 검사 기법', false); sh('직관성', '유효성 원칙', false); sh('직관성', '원칙', false); sh('chown', 'chmod 명령어', false);
sh({ q: '빈칸을 쓰시오.', code: 'x', ans: ['testing'] }, 'test', false);   // 코드의 이름은 바꿔 보지 않는다
// 빈칸, 기호만 있는 답
sh('SET', '', false); sh('SET', '  ', false); sh('SET', null, false); sh('.', ',', false); sh('.', '.', true); sh('σ', 'σ', true); sh('SET', '-', false);
// 숫자 보기를 화면에 보여 줄 순서(IPEGrade.order): 값이 작은 것부터. 숫자 보기가 아니면 null
function od(o, want) { n++; const got = G.order ? JSON.stringify(G.order(o)) : 'order 없음'; if (got !== JSON.stringify(want)) { fail++; console.log('FAIL order', JSON.stringify(o), want, got); } }
od(['21', '15', '30', '36'], [1, 0, 2, 3]); od(['96%', '98%', '49%', '2%'], [3, 2, 0, 1]); od(['1,500', '900', '10,000'], [1, 0, 2]); od(['-1', '0', '-2'], [2, 0, 1]);
od(['192.168.0.1', '172.32.0.1', '10.0.0.1', '172.16.0.1'], [2, 3, 1, 0]); od(['0.5', '0.25', '0.125'], [2, 1, 0]); od(['<b>3</b>', '2'], [1, 0]);
// '모두 고른 것은?'의 보기(ㄱ, ㄴ): 글자 수가 적은 것부터, 같으면 가나다순
od(['ㄴ, ㄷ', 'ㄱ, ㄴ, ㄹ', 'ㄱ, ㄹ', 'ㄱ, ㄴ, ㄷ'], [2, 0, 3, 1]); od(['ㄹ', 'ㄱ', 'ㄱ,ㄴ'], [1, 0, 2]); od(['ㄱ, ㄴ', 'ㄱ과 ㄴ 모두'], null);
od(['1TB', '500GB'], [0, 1]); od(['ARP', 'RIP'], null); od(['1', '2', '알 수 없음'], null);
// 제2유형 예측 파일 채점(IPEGrade.metric·scoreFile). 기대값은 scikit-learn 1.9.1로 구한 값
// (빅분기 모범 코드 20개의 실제 result.csv로도 sklearn과 소수 아홉째 자리까지 같음을 확인함, 2026-12-26)
function mt(name, y, p, want) { n++; const got = G.metric(name, y.map(String), p.map(String)); if (!(Math.abs(got - want) < 1e-12)) { fail++; console.log('FAIL metric', name, want, got); } }
mt('roc_auc', [0, 1, 1, 0, 1, 0, 0, 1], [0.1, 0.4, 0.35, 0.4, 0.8, 0.2, 0.4, 0.9], 0.8125);   // 같은 값(0.4)은 순위 평균
mt('f1', [1, 0, 1, 1, 0, 0, 1], [1, 1, 0, 1, 0, 0, 0], 0.5714285714285714);
mt('f1', [1, 0, 1, 1, 0, 0, 1], ['1.0', '1.0', '0.0', '1.0', '0.0', '0.0', '0.0'], 0.5714285714285714);   // 1과 1.0은 같은 값
mt('accuracy', [1, 0, 1, 1, 0, 0, 1], [1, 1, 0, 1, 0, 0, 0], 0.5714285714285714);
mt('f1_macro', ['Gold', 'Silver', 'Bronze', 'Gold', 'Bronze', 'Silver'], ['Gold', 'Bronze', 'Bronze', 'Silver', 'Bronze', 'Platinum'], 0.3666666666666667);   // 예측에만 있는 값도 클래스로 셈
mt('rmse', [3, 5, 2.5, 7, 4], [2.5, 5, 4, 8, 4.5], 0.8660254037844386);
mt('mae', [3, 5, 2.5, 7, 4], [2.5, 5, 4, 8, 4.5], 0.7);
mt('r2', [3, 5, 2.5, 7, 4], [2.5, 5, 4, 8, 4.5], 0.70703125);
// 형식 검사: 문제가 있으면 format false, 점수는 구할 수 있으면 구한다
function sf(goal, ans, res, want) {
  n++; const r = G.scoreFile(goal, ans, res), bad = Object.keys(want).filter(k => k === 'problem' ? !r.problems.some(p => want.problem.test(p)) : k === 'score' ? !(Math.abs(r.score - want.score) < 1e-12) : r[k] !== want[k]);
  if (bad.length) { fail++; console.log('FAIL scoreFile', JSON.stringify(goal), res.slice(0, 40), bad, JSON.stringify(r)); }
}
const ANS = 'id,y\nA1,0\nA2,1\nA3,1\nA4,0\n', AUC = { metric: 'roc_auc', min: 0.75 };
sf(AUC, ANS, 'pred\n0.1\n0.9\n0.8\n0.3\n', { format: true, pass: true, score: 1 });
sf(AUC, ANS, '\uFEFFpred\r\n0.1\r\n0.9\r\n0.8\r\n0.3\r\n\r\n', { format: true, pass: true, score: 1 });   // BOM, CRLF, 끝의 빈 줄
sf(AUC, ANS, ',pred\n0,0.1\n1,0.9\n2,0.8\n3,0.3\n', { format: false, pass: true, problem: /index=False/ });
sf(AUC, ANS, 'churn\n0.1\n0.9\n0.8\n0.3\n', { format: false, pass: false, problem: /pred 열이 없/ });
sf(AUC, ANS, 'pred\n0.1\n0.9\n0.8\n', { format: false, pass: false, problem: /4행이어야/ });
sf(AUC, ANS, 'pred\n0\n1\n1\n0\n', { format: false, pass: true, problem: /predict_proba/ });   // 클래스를 내면 점수는 나오지만 형식 항목은 못 받음
sf(AUC, ANS, 'pred\n0.1\n\n0.8\n0.3\nx\n', { format: false, pass: false });
sf(AUC, ANS, 'pred\n0.1\nabc\n0.8\n0.3\n', { format: false, pass: false, problem: /숫자가 아닌/ });
sf({ metric: 'f1', min: 0.6 }, ANS, 'pred\n0\n1\n2\n0\n', { format: false, problem: /정답에 없는 값이 있습니다: 2/ });
sf({ metric: 'rmse', max: 1 }, 'id,v\na,3\nb,5\n', 'pred\n3.5\n"5"\n', { format: true, pass: true, score: Math.sqrt(0.125) });
sf({ metric: 'rmse', max: 0.1 }, 'id,v\na,3\nb,5\n', 'pred\n3.5\n5\n', { format: true, pass: false });
// 빈칸 번호를 붙여 쓴 답(문제의 빈칸 수와 같고 ①부터 차례일 때만 번호를 뺀다)
{
  const s = (it, input, want) => { n++; const got = G.short(it, input); if (got !== want) { fail++; console.log('FAIL 번호', JSON.stringify(it), JSON.stringify(input), '기대', want, '결과', got); } };
  const one = { q: '빈칸을 채우시오. UPDATE 학생 ( ① ) 점수 = 5;', ans: ['SET'] }, two = { q: '빈칸 ①, ②를 순서대로 쓰시오.', ans: ['GROUP BY, HAVING'] };
  s(one, '① SET', true); s(one, '①SET', true); s(one, '(1) SET', true); s(one, '1. SET', true); s(one, '1) SET', true);
  s(one, '② SET', false); s(one, '① SET ② WHERE', false); s(one, '①', false); s(one, '① INTO', false); s(one, '1 SET', false);
  s(two, '① GROUP BY ② HAVING', true); s(two, '①GROUP BY, ②HAVING', true); s(two, '1. GROUP BY 2. HAVING', true); s(two, '(1) GROUP BY (2) HAVING', true);
  s(two, '① HAVING ② GROUP BY', false); s(two, '② GROUP BY ① HAVING', false); s(two, 'GROUP BY ② HAVING', false);
  s({ q: '①, ②에 들어갈 값을 쓰시오.', ans: ['3, 5'] }, '① 3 ② 5', true);
  s({ q: '①, ②에 들어갈 값을 쓰시오.', ans: ['3, 5'] }, '① 5 ② 3', false);
  s({ q: '출력 결과의 ①, ②를 쓰시오.', code: 'x', ans: ['3 5'] }, '① 3 ② 5', true);
  s({ q: '빈칸 ①에 들어갈 값은?', ans: ['1.5'] }, '1.5', true);
  s({ q: '빈칸 ①에 들어갈 값은?', ans: ['5'] }, '1.5', false);
  s({ q: '빈칸을 쓰시오.', ans: ['① UNDO ② REDO'] }, 'UNDO, REDO', true);   // 붙여 넣은 문제의 정답에 번호가 있을 때
  s({ q: '알맞은 것을 고르시오.', ans: ['①'] }, '1', true);
  s({ q: '순서대로 나열하시오.', ans: ['③ → ① → ②'] }, '3 1 2', true);
  s({ q: '순서대로 나열하시오.', ans: ['① → ② → ③'] }, '① → ③ → ②', false);
}
// 가설검정 결론: 문장으로 쓴 답
{
  const rej = text(['기각', '귀무가설 기각', 'reject']), acc = text(['채택', '귀무가설 채택', '기각하지 않음', 'accept']);
  const R = ['기각한다', '기각함', '기각합니다.', '기각됨', '귀무가설을 기각한다', '귀무가설 기각한다', '귀무가설을 기각', 'H0 기각', 'H0를 기각한다', '기각(reject)', '대립가설 채택', '대립가설을 채택한다'];
  const A = ['채택한다', '채택함', '귀무가설을 채택한다', '기각하지 않는다', '기각하지 못한다', '기각할 수 없다', '기각하지 않습니다', '귀무가설을 기각할 수 없다', '귀무가설을 기각하지 못한다', '기각 안 함', '채택(accept)', 'H0 채택'];
  // 시험 답안처럼 쓴 문장: 기호를 함께 적은 것, '이/가', 지난 일, '되다', 두 가설을 함께 적은 것
  R.push('귀무가설(H0)을 기각한다', '귀무가설 H0를 기각한다', 'H₀(귀무가설)를 기각한다', '귀무가설이 기각된다', '귀무가설은 기각되었다', '귀무가설을 기각했습니다', '기각할 수 있다', '기각임', '기각이다', '대립가설(H1) 채택', '대립가설이 채택된다',
    '귀무가설 기각, 대립가설 채택', '귀무가설을 기각하고 대립가설을 채택한다', '귀무가설(H0)을 기각하고, 대립가설(H1)을 채택한다.', '대립가설 채택(귀무가설 기각)');
  A.push('귀무가설(H0)을 기각할 수 없다', '귀무가설(H0) 채택', '귀무가설을 기각하지 못했다', '귀무가설을 기각하지 못하였다', '귀무가설을 기각하지 않았다', '귀무가설이 기각되지 않는다', '기각되지 않음', '기각 안 됨', '기각할 수 없었다', '채택임', '귀무가설이 채택된다');
  R.forEach(x => { t(rej, x, true); t(acc, x, false); });
  A.forEach(x => { t(acc, x, true); t(rej, x, false); });
  ['기각 채택', '기각 또는 채택', '기각(accept)', '기각하는가', '대립가설 기각', '가설', '기각인지 모름', '귀무가설(H1)을 기각한다', '귀무가설 기각, 대립가설 기각', '귀무가설 기각, 귀무가설 채택', '귀무가설을 채택하고 대립가설을 채택한다', '기각할 수 있는가', '기각하지'].forEach(x => { t(rej, x, false); t(acc, x, false); });
  t(text('silver'), '기각한다', false);
}
// 약술형 핵심 키워드: '|'는 같은 뜻의 다른 표기
{
  const k = (key, input, want) => { n++; const got = G.hasKey(key, input); if (got !== want) { fail++; console.log('FAIL 키워드', key, input, '기대', want, '결과', got); } };
  k('삽입 이상|삽입', '삽입·삭제·갱신 이상이 생긴다', true); k('원자성|Atomicity', 'atomicity: 모두 수행', true); k('로킹 단위', '락킹 단위가 크면', true);
  k('조건 검사', '조건 검사를 한다', true); k('독립성', '', false); k('독립성', '일관성', false);
}
// 보기에서 골라 쓰는 여러 칸 문제(정처기 실기): 기호와 이름을 모두 받고, 둘을 함께 쓰면 서로 맞아야 한다
{
  const it = { type: 'task', q: '고르시오.<ul class="bank"><li>ㄱ. Hub &amp; Spoke</li><li>ㄴ. 회귀 테스트</li><li>ㄷ. 스모크 테스트</li></ul>', parts: [{ q: '고친 뒤', kind: 'term', ans: ['회귀 테스트', 'Regression Test'] }, { q: '허브', kind: 'term', ans: ['Hub & Spoke'] }] };
  const b = (j, input, want) => { n++; const got = G.part(it.parts[j], input, it); if (got !== want) { fail++; console.log('FAIL 보기', j, input, '기대', want, '결과', got); } };
  ['ㄴ', ' ㄴ. ', '(ㄴ)', 'ㄴ)', 'ㄴ. 회귀 테스트', 'ㄴ 회귀테스트', '회귀테스트', 'regression test', '회귀 검사', '회귀 테스트(Regression Test)'].forEach(x => b(0, x, true));
  ['', 'ㄷ', 'ㄹ', 'ㄷ. 회귀 테스트', 'ㄴ. 스모크 테스트', 'ㄴㄷ', 'ㄴ, ㄷ', '스모크 테스트'].forEach(x => b(0, x, false));
  b(1, 'ㄱ', true); b(1, 'hub & spoke', true); b(1, 'ㄴ', false);
  const free = { type: 'task', q: '쓰시오', parts: [{ q: '네트워크 주소', kind: 'term', ans: ['192.168.1.128'] }] };
  n++; if (!G.part(free.parts[0], '192.168.1.128', free) || G.part(free.parts[0], '192.168.11.28', free) || G.part(free.parts[0], 'ㄱ', free)) { fail++; console.log('FAIL 보기 없는 여러 칸'); }
  n++; if (G.answer(it.parts[0], it) !== 'ㄴ. 회귀 테스트' || G.answer(free.parts[0], free) !== '192.168.1.128') { fail++; console.log('FAIL 정답 표시', G.answer(it.parts[0], it)); }
}
// 사이트 문제의 허용 답안: SQL의 동등한 표기, 가설검정 결론
{
  const L = require('./lib'), ipe = {}, big = L.allQuestions(L.loadIPE(path.join(L.ROOT, 'bigdata')));
  L.allQuestions(L.loadIPE()).forEach(q => { ipe[q.id] = q; });
  const s = (text, input, want) => { n++; const it = Object.values(ipe).filter(q => q.type === 'short' && q.q.includes(text)); if (it.length !== 1 || G.short(it[0], input) !== want) { fail++; console.log('FAIL SQL', text, it.length, input, '기대', want); } };
  s('뷰 <code>V3</code>를 만드는', 'create or replace view V3 as select 학번, 이름 from 학생 where 학년=3', true);
  s('뷰 <code>V3</code>를 만드는', 'CREATE VIEW V3 (학번, 이름) AS SELECT 학번, 이름 FROM 학생 WHERE 학년 = 3;', true);
  s('뷰 <code>V3</code>를 만드는', 'CREATE VIEW V3 AS SELECT * FROM 학생 WHERE 학년 = 3;', false);
  s('인덱스 <code>idx_name</code>을 만드는', 'CREATE INDEX idx_name ON 학생(이름 ASC)', true);
  s('인덱스 <code>idx_name</code>을 만드는', 'CREATE INDEX idx_name ON 학생(이름 DESC)', false);
  s('DROP TABLE 학과 (', 'CASCADE CONSTRAINTS', true); s('DROP TABLE 학과 (', 'RESTRICT', false);
  s('칼럼을 삭제하는 SQL', 'ALTER TABLE 학생 DROP COLUMN 주소 CASCADE', true);
  const h = [].concat(...big.map(q => q.parts || [])).filter(p => p.kind === 'text' && /기각 \/ 채택/.test(p.q));
  n++; if (h.length < 20) { fail++; console.log('FAIL 기각·채택을 묻는 소문항을 찾지 못함', h.length); }
  h.forEach(p => { const r = p.ans[0] === '기각'; t(p, '귀무가설을 기각한다', r); t(p, '귀무가설을 기각할 수 없다', !r); });
}
console.log(fail ? `[grade] ${fail}/${n} 실패` : `[grade] ${n}개 통과`);
if (fail) process.exitCode = 1;
