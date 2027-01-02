IPE.add({
  id: 's2', no: 2, kind: 'written', title: '데이터베이스 구축',
  desc: 'SQL 응용·활용, 논리·물리 데이터베이스 설계, 정규화, 데이터 전환',
  majors: [
  // ============================================================ 1. SQL 응용
  { no: 1, title: 'SQL 응용', subs: [
    { no: 1, title: '절차형 SQL 작성', topics: ['트리거', '이벤트', '사용자 정의 함수', 'SQL 문법'],
      lead: '프로시저·트리거·사용자 정의 함수 같은 절차형 SQL과 그 문법을 정리합니다.',
      html: R`
<h2>트리거</h2>
<p><mark>트리거</mark>(Trigger)는 데이터베이스에 <b>삽입·갱신·삭제 등의 이벤트가 발생할 때 자동으로 실행</b>되는 절차형 SQL입니다. 데이터 무결성 유지, 로그 기록, 연쇄 갱신 등에 사용합니다.</p>
<ul>
<li>구성: 선언부(DECLARE, 필수) / 이벤트부(EVENT, 필수: BEFORE·AFTER + INSERT·UPDATE·DELETE) / 시작·종료(BEGIN~END, 필수) / 제어부(CONTROL) / SQL / 예외부(EXCEPTION)</li>
<li>행 트리거(FOR EACH ROW: 영향받는 행마다 실행) / 문장 트리거(SQL 문당 한 번)</li>
<li><code>NEW</code>: 새로 추가·변경된 값 / <code>OLD</code>: 변경·삭제 전 값</li>
<li>트리거 안에서는 <b>DCL(COMMIT, ROLLBACK 등)을 사용할 수 없음</b>. 반환값 없음</li>
</ul>
[[code]]
CREATE TRIGGER trg_order_log
AFTER INSERT ON 주문
FOR EACH ROW
BEGIN
  INSERT INTO 주문로그(주문번호, 기록일시)
  VALUES (NEW.주문번호, NOW());
END;
[[/code]]

<h2>이벤트</h2>
<p>이벤트(Event)는 <b>특정 시간·주기</b>에 맞춰 자동으로 실행되는 작업(스케줄러)입니다. 트리거가 데이터 변경에 반응한다면, 이벤트는 시간에 반응합니다. (MySQL EVENT, Oracle DBMS_SCHEDULER/JOB)</p>
[[code]]
CREATE EVENT ev_clean_log
ON SCHEDULE EVERY 1 DAY
DO
  DELETE FROM 접속로그 WHERE 접속일 < NOW() - INTERVAL 30 DAY;
[[/code]]
<p>트리거·프로시저·함수·이벤트처럼 DBMS 안에 저장되어 실행되는 프로그램을 통틀어 <b>저장 프로그램</b>이라고 합니다.</p>
<div class="trap"><strong>트리거 vs 이벤트</strong><b>데이터가 바뀔 때</b> 실행되면 트리거, <b>정한 시간</b>에 실행되면 이벤트입니다. 트리거에는 매개변수와 반환값이 없고, 안에서 COMMIT·ROLLBACK을 쓸 수 없습니다.</div>

<h2>사용자 정의 함수</h2>
<p>사용자 정의 함수(User Defined Function)는 프로시저와 비슷하게 일련의 SQL을 처리하지만, <b>종료 시 처리 결과를 단일 값으로 반환</b>하는 절차형 SQL입니다.</p>
<ul>
<li>반드시 <code>RETURN</code>으로 값 하나를 반환</li>
<li>SELECT 문, WHERE 절 등 <b>SQL 문 안에서 호출</b> 가능 (내장 함수처럼 사용)</li>
<li>예약어 <b>IN</b>만 사용 가능(OUT·INOUT 불가), 일반적으로 DML로 데이터를 변경하지 않음</li>
</ul>
[[code]]
CREATE FUNCTION get_grade(score INT)
RETURNS VARCHAR(2)
BEGIN
  IF score >= 90 THEN RETURN 'A';
  ELSEIF score >= 80 THEN RETURN 'B';
  ELSE RETURN 'C';
  END IF;
END;

SELECT 이름, get_grade(점수) FROM 학생;
[[/code]]
<h3>프로시저 vs 함수 vs 트리거</h3>
<table>
<tr><th>구분</th><th>프로시저</th><th>사용자 정의 함수</th><th>트리거</th></tr>
<tr><td>실행</td><td><code>EXECUTE/CALL</code>로 호출</td><td>SQL 문 안에서 호출</td><td>이벤트 발생 시 자동</td></tr>
<tr><td>반환값</td><td>없거나 여러 개(OUT 파라미터)</td><td><b>단일 값 반드시 반환</b></td><td>없음</td></tr>
<tr><td>파라미터</td><td>IN, OUT, INOUT</td><td>IN</td><td>없음</td></tr>
<tr><td>트랜잭션 제어</td><td>COMMIT/ROLLBACK 가능</td><td>불가</td><td>불가</td></tr>
</table>
<div class="memo"><strong>프로시저·함수·트리거</strong><b>프로시저</b>=직접 호출해 일련의 작업을 처리(반환값이 없어도 됨) / <b>사용자 정의 함수</b>=RETURN으로 <b>값 하나</b>를 반드시 반환, SELECT 안에서 호출 / <b>트리거</b>=이벤트가 생기면 자동 실행.</div>

<h2>SQL 문법</h2>
<h3>절차형 SQL</h3>
<p>일반 프로그래밍 언어처럼 조건·반복·변수를 사용하는 SQL. 연속적인 실행이나 분기, 반복 등의 제어가 가능하며 DBMS 엔진에서 직접 실행되어 입출력 패킷이 적습니다. (Oracle PL/SQL, SQL Server T-SQL, MySQL Stored Program)</p>
<h3>프로시저 기본 구조</h3>
<ul>
<li><b>DECLARE</b>(선언부): 이름, 변수, 인수, 데이터 타입 정의 — 필수</li>
<li><b>BEGIN / END</b>: 시작과 종료 — 필수</li>
<li><b>CONTROL</b>(제어부): 조건문·반복문으로 순차 처리</li>
<li><b>SQL</b>: DML, DCL 수행</li>
<li><b>EXCEPTION</b>(예외부): 예외 처리</li>
<li><b>TRANSACTION</b>: 수행된 데이터 작업의 DB 적용 여부 결정</li>
</ul>
[[code]]
CREATE [OR REPLACE] PROCEDURE 급여인상(p_부서 IN VARCHAR2, p_비율 IN NUMBER)
IS
BEGIN
  UPDATE 사원 SET 급여 = 급여 * (1 + p_비율)
  WHERE 부서 = p_부서;
  COMMIT;
EXCEPTION
  WHEN OTHERS THEN ROLLBACK;
END;

EXECUTE 급여인상('개발', 0.1);   -- 또는 EXEC, CALL
DROP PROCEDURE 급여인상;
[[/code]]
<h3>제어문</h3>
<ul>
<li>조건: <code>IF ~ THEN ~ ELSIF ~ ELSE ~ END IF</code>, <code>CASE WHEN ~ THEN ~ END</code></li>
<li>반복: <code>LOOP ~ EXIT WHEN ~ END LOOP</code>, <code>WHILE ~ LOOP</code>, <code>FOR i IN 1..10 LOOP</code></li>
<li><b>커서</b>(Cursor): 쿼리 결과를 한 행씩 처리하기 위한 포인터. 암시적 커서(DML 실행 시 자동) / 명시적 커서(DECLARE → OPEN → FETCH → CLOSE)</li>
</ul>
<div class="memo"><strong>커서 사용 순서</strong><span class="mnemo">DECLARE → OPEN → FETCH → CLOSE</span> 선언하고, 열고, 한 행씩 가져오고, 닫습니다.</div>
`,
      quiz: [
        { q: '데이터베이스에 삽입·갱신·삭제 등의 이벤트가 발생할 때마다 관련 작업이 자동으로 수행되는 절차형 SQL은?', o: ['프로시저', '트리거', '사용자 정의 함수', '뷰'], a: 1, e: '이벤트가 일어날 때 저절로 실행되면 트리거입니다. 프로시저는 호출해야 실행되고, 사용자 정의 함수는 호출되어 값을 반환하며, 뷰는 SELECT 문으로 만든 가상 테이블입니다.' },
        { q: '트리거에 대한 설명으로 틀린 것은?', o: ['이벤트 발생 시 자동 실행된다.', '데이터 무결성 유지에 활용된다.', '트리거 내부에서 COMMIT, ROLLBACK을 자유롭게 사용한다.', 'BEFORE 또는 AFTER로 실행 시점을 지정한다.'], a: 2, e: '트리거에서는 DCL(COMMIT, ROLLBACK)을 사용할 수 없습니다. 트리거는 이벤트가 일어난 트랜잭션 안에서 함께 실행되므로 그 안에서 따로 확정하거나 취소하지 않습니다. 나머지는 모두 트리거의 특징입니다.' },
        { q: '일련의 SQL 처리 후 결과를 단일 값으로 반환하며 SELECT 문 안에서 호출할 수 있는 절차형 SQL은?', o: ['트리거', '프로시저', '사용자 정의 함수', '이벤트'], a: 2, e: "사용자 정의 함수는 RETURN으로 값 하나를 돌려주므로 SELECT 문 안에서 쓸 수 있습니다. 프로시저는 직접 호출해 작업을 처리하고, 트리거와 이벤트는 자동으로 실행되며 값을 반환하지 않습니다." },
        { q: '프로시저 구성 요소 중 필수인 것으로 묶인 것은?', o: ['DECLARE, BEGIN/END', 'CONTROL, SQL', 'EXCEPTION, TRANSACTION', 'SQL, EXCEPTION'], a: 0, e: "선언부인 DECLARE와 시작·끝을 나타내는 BEGIN/END는 반드시 있어야 합니다. CONTROL, SQL, EXCEPTION, TRANSACTION은 필요할 때 넣는 구성 요소입니다." },
        { q: '쿼리 결과를 한 행씩 순차적으로 처리하기 위한 포인터로, OPEN → FETCH → CLOSE 순서로 사용하는 것은?', o: ['커서', '인덱스', '뷰', '시퀀스'], a: 0, e: "커서는 쿼리 결과를 한 행씩 가리키는 포인터로, 명시적 커서는 DECLARE로 선언한 뒤 OPEN → FETCH → CLOSE로 씁니다. 인덱스는 검색을 빠르게 하고, 시퀀스는 일련번호를 만들며, 뷰는 가상 테이블입니다." },
        { type: 'short', q: '트리거에서 UPDATE 또는 DELETE 되기 <b>전</b>의 값을 참조할 때 사용하는 키워드는?', ans: ['OLD', ':OLD'], e: 'OLD는 바뀌기 전의 값, NEW는 바뀐 뒤의 값입니다. INSERT에는 NEW만, DELETE에는 OLD만 있고 UPDATE에는 둘 다 있습니다. Oracle에서는 앞에 콜론을 붙여 :OLD로 씁니다.' },
        { q: "트리거 구성 요소 중 트리거가 실행되는 조건(이벤트)을 명시하는 부분은?", o: ["DECLARE", "EXCEPTION", "EVENT", "CONTROL"], a: 2, e: "트리거의 EVENT 부분에 BEFORE·AFTER INSERT처럼 언제 실행할지를 적습니다. DECLARE는 변수 선언, BEGIN/END는 본문의 시작과 끝, CONTROL은 조건·반복 제어, SQL은 실행할 문장, EXCEPTION은 예외 처리 부분입니다." },
        { q: "사용자 정의 함수에 대한 설명으로 틀린 것은?", o: ["INSERT, UPDATE로 테이블 내용을 바꿀 수 있다.", "프로시저와 달리 반드시 값을 반환한다.", "SELECT 문 안에서 호출해 사용할 수 있다.", "RETURN으로 단일 값을 반환한다."], a: 0, e: "사용자 정의 함수는 SELECT 조회만 가능하고 DML로 테이블을 조작할 수 없습니다. 함수는 값을 계산해 돌려주는 것이 목적이므로, 테이블의 내용을 바꾸는 일은 프로시저에 맡깁니다." },
        { q: "이벤트(EVENT)에 대한 설명으로 옳은 것은?", o: ["단일 값을 반환하는 함수이다.", "정해진 시간이나 주기에 맞춰 자동으로 실행된다.", "데이터가 변경될 때마다 자동으로 실행된다.", "쿼리 결과를 한 행씩 처리하는 포인터이다."], a: 1, e: "이벤트는 정해진 시간이나 주기에 맞춰 실행됩니다. 데이터가 바뀔 때 실행되는 것은 트리거, 값 하나를 반환하는 것은 사용자 정의 함수, 한 행씩 가리키는 것은 커서입니다." },
        { q: "저장된 프로시저를 실행하는 명령어로 옳은 것은?", o: ["RUN", "START", "OPEN", "EXECUTE"], a: 3, e: "<code>EXECUTE 프로시저명;</code>처럼 실행하며 EXEC로 줄여 쓰거나 CALL을 쓰기도 합니다. RUN과 START는 프로시저 실행 명령이 아니고, OPEN은 커서를 열 때 씁니다." },
        { q: "PL/SQL의 LOOP 반복문에서 조건을 만족하면 반복을 빠져나오는 구문은?", o: ["EXIT WHEN", "BREAK IF", "STOP WHEN", "END IF"], a: 0, e: "PL/SQL에서는 LOOP와 END LOOP 사이에 EXIT WHEN 조건;을 써서 조건이 참이면 반복을 빠져나옵니다. BREAK IF와 STOP WHEN은 없는 구문이고, END IF는 IF 문을 끝내는 표시입니다." },
        { q: "트리거를 정의할 때, SQL 문 단위가 아니라 영향을 받는 행마다 트리거를 실행하도록 지정하는 옵션은?", o: ["WITH CHECK OPTION", "FOR EACH ROW", "ON DELETE CASCADE", "WITH GRANT OPTION"], a: 1, e: "FOR EACH ROW가 있으면 행 트리거, 없으면 SQL 문당 한 번 실행되는 문장 트리거입니다. WITH CHECK OPTION은 뷰의 조건에 맞는 값만 넣게 하고, ON DELETE CASCADE는 참조하는 행도 함께 지우며, WITH GRANT OPTION은 받은 권한을 다시 줄 수 있게 합니다." },
        { q: "저장 프로시저(Stored Procedure)의 장점으로 거리가 먼 것은?", o: ["여러 SQL을 한 번의 호출로 실행해 네트워크 트래픽을 줄인다.", "업무 로직을 여러 프로그램에서 재사용할 수 있다.", "프로시저 실행 권한만 주어 테이블 직접 접근을 제한할 수 있다.", "DBMS 종류를 바꾸어도 수정 없이 그대로 사용할 수 있다."], a: 3, e: "절차형 SQL은 DBMS마다 문법이 달라(PL/SQL, T-SQL 등) 이식성이 낮습니다. 네트워크 트래픽 감소, 업무 로직 재사용, 실행 권한만 주는 접근 제한은 모두 저장 프로시저의 장점입니다." },
        { q: "PL/SQL 블록에서 실행 중 오류가 발생했을 때 처리할 내용을 적는 부분은?", o: ["DECLARE", "BEGIN", "EXCEPTION", "COMMIT"], a: 2, e: "DECLARE는 변수 등의 선언부, BEGIN ~ END는 실행부, EXCEPTION은 예외 처리부입니다." },
        { q: "절차형 SQL에 대한 설명으로 옳지 않은 것은?", o: ["프로시저는 CALL이나 EXECUTE로 불러 실행한다.", "사용자 정의 함수는 RETURN으로 값 하나를 돌려준다.", "트리거는 사용자가 이름을 직접 불러야 실행된다.", "이벤트는 정해 둔 시간이나 주기에 맞춰 실행된다."], a: 2, e: "트리거는 INSERT, UPDATE, DELETE처럼 데이터가 바뀌는 사건이 생기면 DBMS가 자동으로 실행합니다. 사용자가 직접 불러 실행하는 것은 프로시저입니다." },
        { q: "트리거에 대한 설명으로 옳은 것을 모두 고른 것은?<ul class=\"sts\"><li>ㄱ. 행마다 실행하는 것과 문장마다 한 번 실행하는 것이 있다.</li><li>ㄴ. 매개변수로 값을 받아 실행한다.</li><li>ㄷ. 호출한 곳에 값을 반드시 하나 돌려준다.</li><li>ㄹ. 데이터가 바뀌는 사건이 생기면 자동으로 실행된다.</li></ul>", o: ["ㄱ, ㄴ", "ㄱ, ㄷ", "ㄱ, ㄹ", "ㄴ, ㄷ, ㄹ"], a: 2, e: "트리거는 사건이 생기면 자동으로 실행되므로 매개변수도 반환값도 없습니다. 값을 하나 돌려주는 것은 사용자 정의 함수이고, 매개변수로 값을 받는 것은 프로시저와 함수입니다." },
        { q: "다음은 데이터베이스에 저장하는 프로그램에 대한 설명이다. ㉠, ㉡에 들어갈 말로 옳은 것은?<p class=\"fill\">테이블에 INSERT가 일어날 때 저절로 실행되는 것은 <b>㉠</b>, 매일 새벽 2시처럼 정한 시각에 실행되는 것은 <b>㉡</b>이다.</p>", o: ["㉠ 이벤트, ㉡ 트리거", "㉠ 트리거, ㉡ 프로시저", "㉠ 트리거, ㉡ 이벤트", "㉠ 프로시저, ㉡ 이벤트"], a: 2, e: "데이터의 변경 때문에 실행되면 트리거, 정한 시간에 실행되면 이벤트입니다. 프로시저는 저절로 실행되지 않고 이름을 불러 직접 호출해야 합니다." }
      ] },
    { no: 2, title: '응용 SQL 작성', topics: ['DML', 'DCL', '윈도우 함수', '그룹 함수', '오류 처리'],
      lead: 'SELECT·INSERT·UPDATE·DELETE, GRANT·REVOKE·COMMIT·ROLLBACK, 그리고 윈도우·그룹 함수를 예제와 함께 정리합니다. 실기 SQL 문제의 기반입니다.',
      html: R`
<h2>DML</h2>
<p><mark>DML</mark>(Data Manipulation Language)은 데이터를 조회·삽입·수정·삭제하는 언어입니다: <b>SELECT, INSERT, UPDATE, DELETE</b>.</p>
<h3>SELECT</h3>
[[code]]
SELECT [DISTINCT] 컬럼, 집계함수(컬럼) [AS 별칭]
FROM 테이블
[WHERE 조건]
[GROUP BY 컬럼]
[HAVING 그룹조건]
[ORDER BY 컬럼 [ASC | DESC]];
[[/code]]
<p><b>논리적 처리 순서</b>: <mark>FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY</mark></p>
<ul>
<li><code>DISTINCT</code>: 중복 제거 / <code>ALL</code>: 기본값(중복 포함)</li>
<li>비교·범위: <code>=, &lt;&gt;, &gt;, BETWEEN a AND b</code>(a 이상 b 이하), <code>IN (값들)</code></li>
<li><code>LIKE</code>: <code>%</code>는 0개 이상 임의 문자, <code>_</code>는 정확히 1개 문자 (<code>'김%'</code>, <code>'_수'</code>)</li>
<li><code>IS NULL</code> / <code>IS NOT NULL</code> (<code>= NULL</code>은 안 됨)</li>
<li>정렬: <code>ORDER BY 점수 DESC, 이름 ASC</code> (기본 ASC)</li>
</ul>
[[code]]
SELECT 학과, COUNT(*) AS 인원, AVG(점수) AS 평균
FROM 학생
WHERE 학년 >= 2
GROUP BY 학과
HAVING AVG(점수) >= 80
ORDER BY 평균 DESC;
[[/code]]
<h3>INSERT / UPDATE / DELETE</h3>
[[code]]
INSERT INTO 학생(학번, 이름, 학과) VALUES (2027001, '김정보', '컴퓨터');
INSERT INTO 우수학생 SELECT * FROM 학생 WHERE 점수 >= 90;   -- 서브쿼리 삽입

UPDATE 학생 SET 점수 = 점수 + 5 WHERE 학과 = '컴퓨터';

DELETE FROM 학생 WHERE 학번 = 2027001;
[[/code]]
<div class="trap"><strong>함정</strong>UPDATE·DELETE에서 WHERE를 빼면 <b>모든 행</b>이 대상이 됩니다. DELETE는 행만 지우고 테이블 구조는 남습니다(DROP과 다름).</div>

<h2>DCL</h2>
<p><mark>DCL</mark>(Data Control Language)은 데이터 보안, 무결성, 회복, 병행 제어를 위한 언어입니다. DBA가 주로 사용합니다.</p>
<table>
<tr><th>명령</th><th>설명</th></tr>
<tr><td><code>GRANT</code></td><td>사용자에게 권한 부여</td></tr>
<tr><td><code>REVOKE</code></td><td>권한 회수(취소)</td></tr>
<tr><td><code>COMMIT</code></td><td>트랜잭션 결과를 DB에 영구 반영</td></tr>
<tr><td><code>ROLLBACK</code></td><td>트랜잭션 작업을 취소하고 이전 상태로 되돌림</td></tr>
<tr><td><code>SAVEPOINT</code></td><td>ROLLBACK할 위치(저장점) 지정</td></tr>
</table>
<p>※ COMMIT, ROLLBACK, SAVEPOINT를 따로 <b>TCL</b>(Transaction Control Language)로 분류하기도 합니다.</p>
[[code]]
GRANT SELECT, UPDATE ON 학생 TO 홍길동 WITH GRANT OPTION;
REVOKE UPDATE ON 학생 FROM 홍길동 CASCADE;

GRANT RESOURCE TO 홍길동;        -- 데이터베이스/테이블 생성 권한
GRANT CONNECT TO 홍길동;         -- 접속 권한
[[/code]]
<ul>
<li><code>WITH GRANT OPTION</code>: 받은 권한을 <b>다른 사용자에게 다시 부여</b>할 수 있음</li>
<li><code>GRANT OPTION FOR</code>: (REVOKE 시) 다른 사용자에게 권한을 부여할 수 있는 권한만 취소</li>
<li><code>CASCADE</code>: 권한을 회수할 때 그 사용자가 다른 사용자에게 부여한 권한까지 <b>연쇄 회수</b> / <code>RESTRICT</code>: 다른 사용자에게 부여한 권한이 있으면 회수 취소</li>
<li>사용자 등급: DBA, RESOURCE(DB·테이블 생성 가능), CONNECT(정보 검색만 가능)</li>
</ul>
<h3>사용자·역할(ROLE) 관리</h3>
<p>실기 출제기준은 "사용자의 그룹을 정의하고 사용자를 생성 또는 변경하며 권한을 부여·회수하는 명령문 작성"을 요구합니다. 여러 권한을 묶은 것을 <mark>역할(ROLE)</mark>이라 하고, 역할을 사용자에게 부여하면 묶인 권한을 한 번에 줄 수 있습니다. (사용자·역할 생성 자체는 CREATE 문이지만 권한 관리와 함께 다룹니다. 아래는 Oracle 기준 문법입니다.)</p>
[[code]]
CREATE USER hong IDENTIFIED BY pw1234;     -- 사용자 생성
ALTER USER hong IDENTIFIED BY newpw99;     -- 비밀번호 변경
DROP USER hong CASCADE;                    -- 사용자와 그 소유 객체 삭제

CREATE ROLE 조회자;                         -- 역할(그룹) 정의
GRANT SELECT ON 학생 TO 조회자;             -- 역할에 권한 묶기
GRANT 조회자 TO hong;                       -- 사용자에게 역할 부여
REVOKE 조회자 FROM hong;                    -- 역할 회수
DROP ROLE 조회자;
[[/code]]
[[code]]
UPDATE 계좌 SET 잔액 = 잔액 - 100 WHERE 번호 = 1;
SAVEPOINT s1;
UPDATE 계좌 SET 잔액 = 잔액 + 100 WHERE 번호 = 2;
ROLLBACK TO s1;     -- 두 번째 UPDATE만 취소
COMMIT;
[[/code]]

<h2>윈도우 함수</h2>
<p><mark>윈도우 함수</mark>(OLAP 함수)는 GROUP BY처럼 행을 줄이지 않고, <b>각 행마다</b> 집계·순위 결과를 붙여 줍니다.</p>
[[code]]
함수명(인수) OVER ([PARTITION BY 컬럼] [ORDER BY 컬럼] [ROWS|RANGE ...])
[[/code]]
<table>
<tr><th>분류</th><th>함수</th><th>설명</th></tr>
<tr><td rowspan="3">순위 함수</td><td><code>RANK</code></td><td>공동 순위 다음 순위를 <b>건너뜀</b> (1, 1, 3)</td></tr>
<tr><td><code>DENSE_RANK</code></td><td>공동 순위가 있어도 다음 순위를 <b>건너뛰지 않음</b> (1, 1, 2)</td></tr>
<tr><td><code>ROW_NUMBER</code></td><td>공동 순위 없이 <b>고유 순번</b> (1, 2, 3)</td></tr>
<tr><td>집계 함수</td><td><code>SUM, AVG, COUNT, MAX, MIN</code></td><td>파티션별 집계, ORDER BY와 함께 쓰면 누적</td></tr>
<tr><td>행 순서 함수</td><td><code>FIRST_VALUE, LAST_VALUE, LAG, LEAD</code></td><td>첫 값, 마지막 값, 이전 행 값, 다음 행 값</td></tr>
<tr><td>비율 함수</td><td><code>PERCENT_RANK, CUME_DIST, NTILE, RATIO_TO_REPORT</code></td><td>백분율 순위, 누적 분포, n등분</td></tr>
</table>
[[code]]
SELECT 이름, 부서, 급여,
       RANK()       OVER (PARTITION BY 부서 ORDER BY 급여 DESC) AS 부서내순위,
       SUM(급여)    OVER (PARTITION BY 부서)                   AS 부서합계
FROM 사원;
[[/code]]
<div class="memo"><strong>점수 100, 100, 90일 때</strong>RANK → 1, 1, 3 / DENSE_RANK → 1, 1, 2 / ROW_NUMBER → 1, 2, 3</div>

<h2>그룹 함수</h2>
<h3>집계 함수</h3>
<p><code>COUNT</code>(행 수), <code>SUM</code>, <code>AVG</code>, <code>MAX</code>, <code>MIN</code>, <code>STDDEV</code>(표준편차), <code>VARIANCE</code>(분산). <b>NULL은 집계에서 제외</b>됩니다(단, <code>COUNT(*)</code>는 NULL 포함 모든 행 개수).</p>
<h3>NULL 처리 함수</h3>
<table>
<tr><th>함수</th><th>결과</th></tr>
<tr><td><code>COALESCE(a, b, c, …)</code></td><td>인수 가운데 <b>NULL이 아닌 첫 번째 값</b>(모두 NULL이면 NULL). 표준 SQL</td></tr>
<tr><td><code>NVL(a, b)</code> / <code>IFNULL(a, b)</code></td><td>a가 NULL이면 b, 아니면 a(NVL은 Oracle, IFNULL은 MySQL)</td></tr>
<tr><td><code>NULLIF(a, b)</code></td><td>a와 b가 같으면 NULL, 다르면 a</td></tr>
</table>
<p>예: <code>COALESCE(휴대폰, 집전화, '없음')</code>은 휴대폰이 있으면 휴대폰, 없으면 집전화, 둘 다 없으면 '없음'. <code>AVG(NVL(점수, 0))</code>처럼 쓰면 NULL을 0으로 보고 평균을 내므로 <code>AVG(점수)</code>와 값이 달라집니다.</p>

<h3>그룹 함수(소계·총계)</h3>
<table>
<tr><th>함수</th><th>설명</th></tr>
<tr><td><code>ROLLUP(A, B)</code></td><td>인수 순서대로 <b>계층적</b> 소계: (A,B), (A), 총계 → <b>n+1</b>개 그룹</td></tr>
<tr><td><code>CUBE(A, B)</code></td><td>가능한 <b>모든 조합</b>의 소계: (A,B), (A), (B), 총계 → <b>2ⁿ</b>개 그룹</td></tr>
<tr><td><code>GROUPING SETS(A, B)</code></td><td>지정한 그룹별 집계만 (A), (B) — 순서 무관, 총계 없음</td></tr>
<tr><td><code>GROUPING(컬럼)</code></td><td>해당 행이 소계로 만들어진 것이면 1, 아니면 0</td></tr>
</table>
[[code]]
SELECT 부서, 직급, SUM(급여)
FROM 사원
GROUP BY ROLLUP(부서, 직급);
-- 결과: 부서+직급별 합계, 부서별 소계, 전체 총계
[[/code]]
<div class="trap"><strong>함정</strong>WHERE 절에는 집계 함수를 쓸 수 없습니다. 그룹 조건은 HAVING에 씁니다.</div>

<h2>오류 처리</h2>
<p>절차형 SQL에서 실행 중 발생하는 오류(예외)를 처리합니다.</p>
<ul>
<li><b>Oracle PL/SQL</b>: <code>EXCEPTION WHEN 예외명 THEN ...</code>. 미리 정의된 예외 — <code>NO_DATA_FOUND</code>(SELECT INTO 결과 없음), <code>TOO_MANY_ROWS</code>(SELECT INTO 결과 2행 이상), <code>ZERO_DIVIDE</code>, <code>DUP_VAL_ON_INDEX</code>(유일 인덱스 중복), <code>OTHERS</code>(그 외 전부). 사용자 정의 예외는 <code>RAISE</code>로 발생, <code>RAISE_APPLICATION_ERROR</code>로 사용자 오류 번호·메시지 반환</li>
<li><b>MySQL</b>: <code>DECLARE CONTINUE | EXIT HANDLER FOR SQLEXCEPTION ...</code>(CONTINUE: 오류 후 계속, EXIT: 블록 종료), <code>SIGNAL SQLSTATE</code>로 오류 발생</li>
<li><b>SQL Server</b>: <code>BEGIN TRY ... END TRY BEGIN CATCH ... END CATCH</code></li>
<li>오류 처리 후에는 일반적으로 <code>ROLLBACK</code>으로 작업을 취소하고 로그를 남깁니다.</li>
</ul>
[[code]]
BEGIN
  SELECT 급여 INTO v_급여 FROM 사원 WHERE 사번 = 999;
EXCEPTION
  WHEN NO_DATA_FOUND THEN
    DBMS_OUTPUT.PUT_LINE('사원이 없습니다');
  WHEN OTHERS THEN
    ROLLBACK;
END;
[[/code]]
`,
      quiz: [
        { q: 'SELECT 문의 논리적 처리 순서로 옳은 것은?', o: ['SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY', 'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY', 'FROM → SELECT → WHERE → GROUP BY → ORDER BY → HAVING', 'WHERE → FROM → GROUP BY → SELECT → HAVING → ORDER BY'], a: 1, e: 'FROM에서 테이블을 정하고, WHERE로 행을 거른 뒤, GROUP BY로 묶고 HAVING으로 그룹을 거릅니다. 그다음 SELECT로 출력할 열을 만들고 마지막에 ORDER BY로 정렬합니다. 그래서 SELECT에서 붙인 별칭은 ORDER BY에서는 쓸 수 있지만 WHERE에서는 쓸 수 없습니다.' },
        { q: '다음 중 DCL에 해당하지 않는 것은?', o: ['GRANT', 'REVOKE', 'ROLLBACK', 'ALTER'], a: 3, e: 'ALTER는 테이블 구조를 바꾸는 DDL입니다. GRANT와 REVOKE는 권한을 다루는 DCL이고, ROLLBACK은 TCL로 따로 나누기도 하지만 시험에서는 COMMIT과 함께 DCL에 넣기도 합니다.' },
        { q: '권한을 부여받은 사용자가 그 권한을 다른 사용자에게 다시 부여할 수 있도록 하는 옵션은?', o: ['WITH GRANT OPTION', 'CASCADE', 'RESTRICT', 'GRANT OPTION FOR'], a: 0, e: '받은 권한을 남에게 다시 줄 수 있게 하려면 GRANT 문에 WITH GRANT OPTION을 붙입니다. GRANT OPTION FOR는 REVOKE 문에서 그 \'다시 줄 수 있는 권한\'만 거둘 때, CASCADE는 연쇄로 거둘 때 씁니다.' },
        { q: '점수가 100, 100, 90인 세 학생에 대해 DENSE_RANK()로 순위를 매긴 결과는?', o: ['1, 2, 3', '1, 1, 3', '1, 1, 2', '1, 2, 2'], a: 2, e: "DENSE_RANK는 공동 순위가 있어도 다음 순위를 건너뛰지 않아 1, 1, 2입니다. RANK는 건너뛰므로 1, 1, 3이고, ROW_NUMBER는 점수가 같아도 1, 2, 3으로 매깁니다." },
        { q: 'GROUP BY CUBE(부서, 직급)을 사용했을 때 만들어지는 그룹(집계 수준)의 개수는?', o: ['2', '3', '4', '6'], a: 2, e: "CUBE는 가능한 모든 조합을 집계하므로 2² = 4개입니다: (부서, 직급), (부서), (직급), 전체 합계. ROLLUP이라면 (직급)만의 소계가 빠져 3개가 됩니다." },
        { q: 'LIKE 연산자에서 정확히 한 글자를 대신하는 와일드카드는?', o: ['%', '_', '*', '?'], a: 1, e: "_는 글자 하나, %는 글자가 없거나 여러 개인 경우까지 대신합니다. 예를 들어 '김_'는 두 글자 이름, '김%'는 김으로 시작하는 모든 이름입니다. *와 ?는 LIKE의 와일드카드가 아닙니다." },
        { q: '집계 함수에 대한 설명으로 옳은 것은?', o: ['WHERE 절에 집계 함수를 사용할 수 있다.', 'COUNT(컬럼)은 NULL을 포함해 센다.', 'COUNT(*)는 NULL 값을 가진 행도 포함해 센다.', 'AVG는 NULL을 0으로 계산한다.'], a: 2, e: 'COUNT(*)는 모든 행, COUNT(컬럼)·AVG 등은 NULL을 제외합니다. WHERE 절에는 집계 함수를 쓸 수 없으므로 집계 결과에 대한 조건은 HAVING 절에 적습니다.' },
        { type: 'short', q: '트랜잭션 중간에 ROLLBACK할 위치를 지정하는 명령어는?', ans: ['SAVEPOINT', '세이브포인트'], e: 'SAVEPOINT 이름;으로 트랜잭션 중간에 저장점을 만들어 두면 ROLLBACK TO 이름;으로 그 지점 이후의 작업만 취소할 수 있습니다. 그냥 ROLLBACK은 트랜잭션 전체를 취소하고, COMMIT은 변경을 확정합니다.' },
        { type: 'short', q: '학생 테이블에서 학과별 평균 점수가 80 이상인 학과만 출력하려 한다. 빈칸에 들어갈 절은?<br><code>SELECT 학과, AVG(점수) FROM 학생 GROUP BY 학과 (    ) AVG(점수) &gt;= 80;</code>', ans: ['HAVING'], e: 'AVG(점수)는 그룹으로 묶은 뒤에 나오는 값이므로 HAVING 절에 씁니다. WHERE는 묶기 전에 행을 거르는 절이라 집계 함수를 쓸 수 없습니다.' },
        { q: '여러 권한을 하나로 묶어 이름을 붙이고, 사용자에게 한 번에 부여할 수 있게 하는 데이터베이스 객체는?', o: ['역할(ROLE)', '뷰(VIEW)', '시노님(SYNONYM)', '시퀀스(SEQUENCE)'], a: 0, e: 'CREATE ROLE로 정의하고 GRANT 역할 TO 사용자로 부여합니다. 뷰는 조회 결과로 만든 가상 테이블, 시노님은 객체의 다른 이름, 시퀀스는 차례로 늘어나는 번호를 만드는 객체입니다.' },
        { q: "점수가 100, 90, 90, 80인 네 학생을 RANK()로 순위를 매길 때 80점 학생의 순위는?", o: ['2', '3', '4', '1'], a: 2, e: "RANK는 공동 순위가 있으면 그 수만큼 다음 순위를 건너뛰어 1, 2, 2, 4가 됩니다. 따라서 80점은 4위입니다. DENSE_RANK로 매기면 건너뛰지 않아 3위입니다." },
        { q: "GROUP BY ROLLUP(부서, 직급)으로 만들어지는 집계 수준의 개수는?", o: ['5', '3', '4', '6'], a: 1, e: "ROLLUP은 오른쪽 열부터 하나씩 빼며 집계하므로 열이 n개면 n + 1개입니다. (부서, 직급), (부서), 전체 합계로 3개이며, CUBE라면 (직급) 소계까지 더해 4개입니다." },
        { q: "ROW_NUMBER() 함수에 대한 설명으로 옳은 것은?", o: ["값이 같으면 같은 순위를 주고 다음 순위를 건너뛰지 않는다.", "그룹별 합계를 계산한다.", "값이 같아도 서로 다른 고유한 순번을 부여한다.", "값이 같으면 같은 순위를 주고 다음 순위를 건너뛴다."], a: 2, e: "ROW_NUMBER는 값이 같아도 1, 2, 3, 4처럼 겹치지 않는 순번을 매깁니다. RANK는 같은 값에 같은 순위를 주고 다음 순위를 건너뛰어 1, 2, 2, 4, DENSE_RANK는 건너뛰지 않아 1, 2, 2, 3입니다." },
        { q: "점수 컬럼의 값이 80, NULL, 70, 90인 4행 테이블에서 <code>SELECT COUNT(*), COUNT(점수), AVG(점수)</code>의 결과는?", o: ["4, 3, 80", "4, 4, 60", "3, 3, 80", "4, 3, 60"], a: 0, e: "COUNT(*)는 NULL 행도 세어 4, COUNT(점수)는 NULL을 빼고 3, AVG는 NULL을 빼고 (80+70+90)/3 = 80입니다." },
        { q: "<code>REVOKE UPDATE ON 학생 FROM 홍길동 CASCADE;</code>의 의미로 옳은 것은?", o: ["홍길동의 UPDATE 권한만 취소하고, 홍길동이 다른 사용자에게 준 권한은 남긴다.", "홍길동의 UPDATE 권한과, 홍길동이 다른 사용자에게 준 UPDATE 권한까지 취소한다.", "학생 테이블과 이를 참조하는 테이블을 함께 삭제한다.", "홍길동 계정을 삭제한다."], a: 1, e: "REVOKE … CASCADE는 연쇄적으로 부여된 권한까지 취소합니다. RESTRICT는 다른 사용자에게 준 권한이 있으면 취소를 거부합니다." },
        { q: "<code>SELECT 이름, 부서, 급여, SUM(급여) OVER (PARTITION BY 부서) FROM 사원;</code>의 결과에 대한 설명으로 옳은 것은?", o: ["부서별로 한 행씩만 출력된다.", "전체 사원의 급여 합계 한 행만 출력된다.", "모든 사원 행에 소속 부서의 급여 합계가 함께 표시된다.", "부서 이름순으로 누적 합계가 표시된다."], a: 2, e: "윈도우 함수는 GROUP BY와 달리 행 수를 줄이지 않습니다. PARTITION BY로 나눈 그룹의 집계값이 각 행에 붙습니다(ORDER BY를 넣으면 누적 합계)." },
        { q: "같은 파티션 안에서 현재 행보다 앞에 있는(이전) 행의 값을 가져오는 윈도우 함수는?", o: ["LAG", "LEAD", "FIRST_VALUE", "NTILE"], a: 0, e: "LAG는 이전 행, LEAD는 다음 행의 값을 가져옵니다. FIRST_VALUE는 파티션의 첫 값, NTILE(n)은 행을 n개 그룹으로 나눈 번호입니다." },
        { q: "<code>GROUP BY GROUPING SETS(부서, 직급)</code>의 결과로 옳은 것은?", o: ["부서와 직급의 모든 조합별 집계와 총계가 나온다.", "부서별 소계와 총계만 나온다.", "부서별 집계와 직급별 집계만 각각 나온다.", "(부서, 직급) 조합별 집계만 나온다."], a: 2, e: "GROUPING SETS는 지정한 그룹의 집계만 구하고 총계는 나오지 않습니다. 모든 조합과 총계는 CUBE, 계층별 소계와 총계는 ROLLUP입니다." },
        { q: "<code>COALESCE(휴대폰, 집전화, '없음')</code>의 결과로 옳은 것은?", o: ["인수 중 NULL이 아닌 첫 번째 값을 돌려준다.", "세 값을 모두 이어 붙인 문자열을 돌려준다.", "NULL인 인수의 개수를 돌려준다.", "인수 중 하나라도 NULL이면 NULL을 돌려준다."], a: 0, e: "휴대폰이 NULL이면 집전화, 둘 다 NULL이면 '없음'이 나옵니다. Oracle의 NVL은 인수를 2개만 받습니다." },
        { q: "전화번호가 NULL인 회원을 찾으려고 <code>WHERE 전화번호 = NULL</code>이라고 썼을 때의 결과는?", o: ["전화번호가 NULL인 행이 모두 조회된다.", "전화번호가 있는 행이 모두 조회된다.", "전체 행이 조회된다.", "비교 결과가 참이 되지 않아 어떤 행도 조회되지 않는다."], a: 3, e: "NULL과의 비교 연산은 알 수 없음(UNKNOWN)이 됩니다. NULL인지 확인할 때는 IS NULL, 아닌지 확인할 때는 IS NOT NULL을 씁니다." },
        { q: "NULLIF(a, b)의 결과로 옳은 것은?", o: ["a가 NULL이면 b를 돌려준다.", "a와 b가 같으면 NULL, 다르면 a를 돌려준다.", "a와 b 가운데 NULL이 아닌 첫 값을 돌려준다.", "a와 b가 모두 NULL이면 0을 돌려준다."], a: 1, e: "NULLIF는 두 값이 같을 때 NULL을 돌려줍니다. a가 NULL이면 b를 돌려주는 것은 NVL·IFNULL, NULL이 아닌 첫 값을 돌려주는 것은 COALESCE입니다." },
        { q: "Oracle에서 NVL(보너스, 0)이 돌려주는 값은?", o: ["보너스가 0이면 NULL, 아니면 보너스 값", "보너스와 0 가운데 더 큰 값", "보너스가 NULL인 행의 개수", "보너스가 NULL이면 0, 아니면 보너스 값"], a: 3, e: "NVL(a, b)는 a가 NULL이면 b를, 아니면 a를 그대로 돌려줍니다. MySQL의 IFNULL도 같은 일을 합니다. 두 값이 같을 때 NULL을 돌려주는 함수는 NULLIF이고, 큰 값을 고르는 함수는 GREATEST입니다." },
        { q: "사원 테이블 6행의 부서가 차례로 영업, 영업, 개발, 인사, 개발, 영업일 때, <code>SELECT 부서, COUNT(*) FROM 사원 GROUP BY 부서 HAVING COUNT(*) &gt;= 2</code>의 결과 행 수는?", o: ["1", "2", "3", "5"], a: 1, e: "GROUP BY로 묶으면 영업 3명, 개발 2명, 인사 1명의 세 그룹이 되고, HAVING이 2명 이상인 영업과 개발만 남겨 2행입니다. 5는 두 그룹에 속한 사원 수를 더한 값입니다." },
        { q: "매출 테이블에 지역 2곳과 제품 3종의 모든 조합이 있을 때, <code>SELECT 지역, 제품, SUM(금액) FROM 매출 GROUP BY ROLLUP(지역, 제품)</code>의 결과 행 수는?", o: ["6", "8", "9", "12"], a: 2, e: "ROLLUP은 (지역, 제품) 6행에 지역별 소계 2행과 전체 합계 1행을 더해 9행을 만듭니다. CUBE였다면 제품별 소계 3행까지 더해져 12행이 됩니다." },
        { q: "잔액이 1,000인 계좌에 다음을 차례로 실행했다. 마지막 잔액은?<br><code>UPDATE 계좌 SET 잔액 = 잔액 - 300; SAVEPOINT S1; UPDATE 계좌 SET 잔액 = 잔액 - 200; ROLLBACK TO S1; COMMIT;</code>", o: ["500", "700", "800", "1000"], a: 1, e: "ROLLBACK TO S1은 저장점 S1 뒤에 한 작업만 취소하므로 200을 뺀 것만 되돌아갑니다. 저장점 앞에서 300을 뺀 것은 남아 COMMIT으로 확정되어 700입니다. 저장점을 쓰지 않은 ROLLBACK이었다면 1,000으로 돌아갑니다." },
        { q: "학생 테이블 5행의 학과가 컴퓨터, 전자, 컴퓨터, NULL, 기계일 때, <code>SELECT COUNT(DISTINCT 학과) FROM 학생</code>의 결과는?", o: ["2", "3", "4", "5"], a: 1, e: "DISTINCT는 중복을 한 번만 세고, COUNT(열)은 NULL을 세지 않습니다. 컴퓨터, 전자, 기계의 3가지입니다. NULL도 한 종류로 세면 4, COUNT(*)로 행을 세면 5가 됩니다." },
        { q: "SELECT 문의 절에 대한 설명으로 옳지 않은 것은?", o: ["WHERE 절에는 집계 함수로 만든 조건을 쓸 수 있다.", "HAVING 절은 GROUP BY로 묶은 그룹에 조건을 건다.", "ORDER BY에서 정렬 방향을 적지 않으면 오름차순이다.", "DISTINCT는 중복된 행을 한 번만 보여 준다."], a: 0, e: "WHERE는 그룹으로 묶기 전에 행 하나하나를 거르므로 SUM이나 AVG 같은 집계 결과를 조건으로 쓸 수 없습니다. 집계 결과에 거는 조건은 HAVING에 적습니다." },
        { q: "그룹 함수와 윈도우 함수에 대한 설명으로 옳은 것을 모두 고른 것은?<ul class=\"sts\"><li>ㄱ. 윈도우 함수를 쓰면 결과의 행이 그룹마다 하나로 줄어든다.</li><li>ㄴ. CUBE는 가능한 모든 조합의 합계를 만든다.</li><li>ㄷ. RANK는 같은 순위가 있으면 다음 순위를 건너뛴다.</li><li>ㄹ. ROLLUP은 단계별 소계와 전체 합계를 만든다.</li></ul>", o: ["ㄱ, ㄴ", "ㄱ, ㄹ", "ㄷ, ㄹ", "ㄴ, ㄷ, ㄹ"], a: 3, e: "윈도우 함수는 OVER 절로 범위를 정해 계산하되 원래 행을 그대로 두고 행마다 결과를 붙입니다. 행이 그룹마다 하나로 줄어드는 것은 GROUP BY입니다." },
        { q: "다음은 순위 함수에 대한 설명이다. ㉠, ㉡에 들어갈 말로 옳은 것은?<p class=\"fill\">점수가 100, 100, 90일 때 90점의 순위는 <code>RANK()</code>로 구하면 <b>㉠</b>이고, <code>DENSE_RANK()</code>로 구하면 <b>㉡</b>이다.</p>", o: ["㉠ 3위, ㉡ 1위", "㉠ 2위, ㉡ 2위", "㉠ 2위, ㉡ 1위", "㉠ 3위, ㉡ 2위"], a: 3, e: "RANK는 같은 순위가 있으면 그 수만큼 건너뛰어 1, 1, 3이 되고, DENSE_RANK는 건너뛰지 않아 1, 1, 2가 됩니다. ROW_NUMBER는 값이 같아도 서로 다른 번호를 붙여 1, 2, 3입니다." }
      ] }
  ] },
  // ============================================================ 2. SQL 활용
  { no: 2, title: 'SQL 활용', subs: [
    { no: 1, title: '기본 SQL 작성', topics: ['DDL', '관계형 데이터 모델', '트랜잭션', '테이블', '데이터 사전'],
      lead: 'CREATE·ALTER·DROP, 트랜잭션의 ACID와 상태, 데이터 사전(시스템 카탈로그)을 정리합니다.',
      html: R`
<h2>DDL</h2>
<p><mark>DDL</mark>(Data Definition Language)은 스키마, 도메인, 테이블, 뷰, 인덱스를 정의·변경·삭제합니다: <b>CREATE, ALTER, DROP, TRUNCATE, RENAME</b>. DDL은 자동 커밋(Auto Commit)되어 ROLLBACK이 불가능한 경우가 많습니다.</p>
[[code]]
CREATE SCHEMA 대학관리 AUTHORIZATION 홍길동;
CREATE DOMAIN 성별 CHAR(1) DEFAULT 'M' CONSTRAINT VALID_성별 CHECK (VALUE IN ('M', 'F'));

CREATE TABLE 학생 (
  학번    CHAR(8)      NOT NULL,
  이름    VARCHAR(20)  NOT NULL,
  학과코드 CHAR(3),
  나이    INT          CHECK (나이 >= 0),
  이메일  VARCHAR(50)  UNIQUE,
  PRIMARY KEY (학번),
  FOREIGN KEY (학과코드) REFERENCES 학과(학과코드)
      ON DELETE SET NULL ON UPDATE CASCADE
);

ALTER TABLE 학생 ADD 학년 INT;                 -- 열 추가
ALTER TABLE 학생 ALTER 학년 SET DEFAULT 1;     -- 기본값 변경
ALTER TABLE 학생 MODIFY 이름 VARCHAR(30);      -- 열 수정 (Oracle/MySQL)
ALTER TABLE 학생 DROP COLUMN 학년 CASCADE;     -- 열 삭제

DROP TABLE 학생 CASCADE;     -- 참조하는 개체까지 함께 삭제
DROP TABLE 학생 RESTRICT;    -- 참조 중이면 삭제 취소
TRUNCATE TABLE 학생;         -- 구조는 남기고 모든 데이터 삭제
[[/code]]
<h3>제약 조건</h3>
<table>
<tr><th>제약</th><th>설명</th></tr>
<tr><td><code>PRIMARY KEY</code></td><td>기본키. 유일 + NOT NULL</td></tr>
<tr><td><code>FOREIGN KEY ... REFERENCES</code></td><td>외래키. 참조 무결성</td></tr>
<tr><td><code>UNIQUE</code></td><td>중복 불가(NULL은 허용)</td></tr>
<tr><td><code>NOT NULL</code></td><td>NULL 불가</td></tr>
<tr><td><code>CHECK</code></td><td>값의 범위·조건 제한</td></tr>
<tr><td><code>DEFAULT</code></td><td>기본값</td></tr>
</table>
<h3>참조 옵션 (ON DELETE / ON UPDATE)</h3>
<ul>
<li><code>NO ACTION</code>: 참조 테이블에 변화가 있어도 아무것도 하지 않음</li>
<li><code>CASCADE</code>: 참조 테이블 튜플이 삭제(변경)되면 참조하는 튜플도 연쇄 삭제(변경)</li>
<li><code>SET NULL</code>: 참조하는 속성 값을 NULL로</li>
<li><code>SET DEFAULT</code>: 기본값으로</li>
<li><code>RESTRICT</code>: 참조하는 튜플이 있으면 삭제(변경) 거부</li>
</ul>
<div class="trap"><strong>DROP vs TRUNCATE vs DELETE</strong>DROP: 테이블 구조까지 삭제(DDL) / TRUNCATE: 구조는 남기고 전체 데이터 삭제, 롤백 불가(DDL) / DELETE: 조건에 맞는 행 삭제, 롤백 가능(DML)</div>

<h2>관계형 데이터 모델</h2>
<p>데이터를 2차원 <b>테이블(릴레이션)</b> 형태로 표현하는 모델입니다. (상세는 3.1 관계데이터베이스 모델 참고)</p>
<ul>
<li>릴레이션 = 릴레이션 스키마(구조, 내포) + 릴레이션 인스턴스(실제 값, 외연)</li>
<li>튜플(행), 속성(열), 도메인(속성이 가질 수 있는 값의 범위)</li>
<li><b>차수(Degree)</b> = 속성(열)의 수 / <b>카디널리티(Cardinality)</b> = 튜플(행)의 수</li>
</ul>
<div class="memo"><strong>헷갈림 방지</strong>Degree = 세로 줄(속성) 수, Cardinality = 가로 줄(튜플) 수</div>

<h2>트랜잭션</h2>
<p><mark>트랜잭션</mark>은 데이터베이스의 상태를 변환시키는 하나의 <b>논리적 작업 단위</b>(한꺼번에 수행되어야 할 일련의 연산)입니다.</p>
<h3>트랜잭션의 특성 (ACID)</h3>
<table>
<tr><th>특성</th><th>설명</th><th>관련</th></tr>
<tr><td><mark>원자성</mark>(Atomicity)</td><td>모두 반영되거나 전혀 반영되지 않아야 함(All or Nothing)</td><td>COMMIT, ROLLBACK, 회복 기법</td></tr>
<tr><td><mark>일관성</mark>(Consistency)</td><td>실행 성공 후 항상 일관된 DB 상태 유지</td><td>무결성 제약 조건</td></tr>
<tr><td><mark>독립성·격리성</mark>(Isolation)</td><td>둘 이상의 트랜잭션이 동시 실행될 때 서로의 연산에 끼어들 수 없음</td><td>병행 제어(로킹)</td></tr>
<tr><td><mark>영속성·지속성</mark>(Durability)</td><td>성공적으로 완료된 결과는 영구 반영</td><td>회복 기법(로그)</td></tr>
</table>
<h3>트랜잭션의 상태</h3>
<table>
<tr><th>상태</th><th>설명</th></tr>
<tr><td>활동(Active)</td><td>트랜잭션이 실행 중</td></tr>
<tr><td>부분 완료(Partially Committed)</td><td>마지막 연산까지 실행했지만 COMMIT 직전</td></tr>
<tr><td>완료(Committed)</td><td>성공적으로 종료, COMMIT 수행</td></tr>
<tr><td>실패(Failed)</td><td>실행 중 오류로 중단</td></tr>
<tr><td>철회(Aborted)</td><td>비정상 종료로 ROLLBACK 수행</td></tr>
</table>
<p>흐름: 활동 → 부분 완료 → 완료 / 활동 → 실패 → 철회 / 부분 완료 → 실패 → 철회</p>
<svg class="fig" viewBox="0 0 340 128" width="340" role="img" aria-label="트랜잭션 상태: 활동에서 부분 완료를 거쳐 완료로 가고, 활동이나 부분 완료에서 오류가 나면 실패를 거쳐 철회로 간다">
<rect class="n" x="2" y="49" width="54" height="30" rx="4"/>
<text x="29.0" y="68.5" text-anchor="middle">활동</text>
<rect class="n" x="100" y="8" width="72" height="30" rx="4"/>
<text x="136.0" y="27.5" text-anchor="middle">부분 완료</text>
<rect class="n" x="264" y="8" width="72" height="30" rx="4"/>
<text x="300.0" y="27.5" text-anchor="middle">완료</text>
<rect class="n" x="100" y="90" width="72" height="30" rx="4"/>
<text x="136.0" y="109.5" text-anchor="middle">실패</text>
<rect class="n" x="264" y="90" width="72" height="30" rx="4"/>
<text x="300.0" y="109.5" text-anchor="middle">철회</text>
<line class="l" x1="56" y1="57" x2="91.3" y2="35.7"/><path class="k" d="M99 31L93.6 39.5L89 31.8Z"/>
<line class="l" x1="56" y1="71" x2="91.3" y2="92.3"/><path class="k" d="M99 97L89 96.2L93.6 88.5Z"/>
<line class="l" x1="172" y1="23" x2="254" y2="23"/><path class="k" d="M263 23L254 27.5L254 18.5Z"/>
<line class="l" x1="136" y1="38" x2="136" y2="80"/><path class="k" d="M136 89L131.5 80L140.5 80Z"/>
<line class="l" x1="172" y1="105" x2="254" y2="105"/><path class="k" d="M263 105L254 109.5L254 100.5Z"/>
<text x="214" y="17" text-anchor="middle">COMMIT</text>
<text x="214" y="99" text-anchor="middle">ROLLBACK</text>
<text x="142" y="68" text-anchor="start">오류</text>
</svg>
<h3>회복 기법</h3>
<ul>
<li><b>로그 기반 회복</b>: <b>지연 갱신</b>(Deferred Update: 트랜잭션 완료 전까지 DB에 기록하지 않음 → 장애 시 REDO만, UNDO 불필요) / <b>즉시 갱신</b>(Immediate Update: 즉시 DB에 반영 → 장애 시 REDO와 UNDO 모두 필요)</li>
<li><b>검사점(Checkpoint) 회복</b>: 검사점 이후 로그만 처리</li>
<li><b>그림자 페이징</b>(Shadow Paging): 로그 없이 그림자 페이지 테이블로 복구</li>
<li><b>REDO</b>: 로그를 보고 완료된 작업을 재실행 / <b>UNDO</b>: 로그를 보고 미완료 작업을 취소</li>
</ul>
<h3>병행 제어 (Concurrency Control)</h3>
<p>동시에 여러 트랜잭션을 수행할 때 일관성을 유지하는 기법. 목적: DB 공유 최대화, 시스템 활용도 최대화, 응답 시간 최소화, 일관성 유지.</p>
<ul>
<li><b>병행 수행 문제</b>: 갱신 분실(Lost Update), 비완료 의존성(Uncommitted Dependency, Dirty Read), 모순성(Inconsistency), 연쇄 복귀(Cascading Rollback)</li>
<li><mark>로킹</mark>(Locking): 하나의 트랜잭션이 데이터에 접근하는 동안 다른 트랜잭션이 접근하지 못하게 잠금. 공유 잠금(S-Lock, 읽기)/배타 잠금(X-Lock, 쓰기). <b>로킹 단위가 크면 로크 수가 적어 관리가 쉽지만 병행성이 낮아지고, 작으면 병행성은 높지만 관리가 복잡(오버헤드 증가)</b></li>
<li><b>2단계 로킹(2PL)</b>: 확장 단계(Lock만 가능) → 축소 단계(Unlock만 가능). 직렬성 보장, 교착상태 발생 가능</li>
<li><b>타임스탬프 순서</b>: 트랜잭션 시작 시간 순으로 처리. 교착상태 없음</li>
<li><b>낙관적 병행 제어(검증 기법)</b>: 실행 중에는 검사하지 않고 종료 시 검증</li>
<li><b>다중 버전 병행 제어(MVCC)</b>: 여러 버전의 데이터를 유지</li>
</ul>
<h3>격리 수준 (Isolation Level)</h3>
<table>
<tr><th>수준</th><th>Dirty Read</th><th>Non-Repeatable Read</th><th>Phantom Read</th></tr>
<tr><td>Read Uncommitted</td><td>발생</td><td>발생</td><td>발생</td></tr>
<tr><td>Read Committed</td><td>-</td><td>발생</td><td>발생</td></tr>
<tr><td>Repeatable Read</td><td>-</td><td>-</td><td>발생</td></tr>
<tr><td>Serializable</td><td>-</td><td>-</td><td>-</td></tr>
</table>

<h2>테이블</h2>
<p>테이블은 데이터를 행과 열로 저장하는 기본 객체입니다.</p>
<h3>테이블 설계 시 고려사항</h3>
<ul>
<li>테이블명·컬럼명은 표준 명명 규칙(용어 사전) 준수</li>
<li>컬럼의 데이터 타입·길이는 도메인 정의에 따라 결정</li>
<li>기본키 설정, 필요한 제약 조건(NOT NULL, CHECK, UNIQUE, FK) 정의</li>
<li>테이블 저장 공간(테이블스페이스), 파티션 여부</li>
</ul>
<h3>주요 데이터 타입</h3>
<table>
<tr><th>분류</th><th>타입</th></tr>
<tr><td>문자</td><td><code>CHAR(n)</code> 고정 길이(남는 자리 공백), <code>VARCHAR(n)/VARCHAR2</code> 가변 길이, <code>CLOB</code> 대용량 텍스트</td></tr>
<tr><td>숫자</td><td><code>INT</code>, <code>NUMBER(p,s)/DECIMAL(p,s)</code> 전체 자릿수 p, 소수 자릿수 s, <code>FLOAT</code></td></tr>
<tr><td>날짜</td><td><code>DATE</code>, <code>TIME</code>, <code>TIMESTAMP</code></td></tr>
<tr><td>이진</td><td><code>BLOB</code> 이미지·파일</td></tr>
</table>
<h3>테이블 유형</h3>
<ul>
<li><b>일반(Heap) 테이블</b>: 저장 위치가 정해지지 않고 빈 공간에 저장</li>
<li><b>IOT</b>(Index-Organized Table): 기본키 순서대로 인덱스 구조에 저장, 기본키 검색 빠름</li>
<li><b>클러스터 테이블</b>: 클러스터 키 값이 같은 데이터를 같은 블록에 저장</li>
<li><b>파티션 테이블</b>: 대용량 테이블을 여러 파티션으로 분할</li>
<li><b>외부 테이블</b>: DB 외부 파일을 테이블처럼 조회</li>
<li><b>임시 테이블</b>: 트랜잭션·세션 동안만 데이터 유지</li>
</ul>

<h2>데이터 사전</h2>
<p><mark>데이터 사전</mark>(Data Dictionary)은 데이터베이스에 저장된 데이터에 관한 정보, 즉 <b>메타데이터</b>를 저장하는 시스템 테이블입니다. <b>시스템 카탈로그</b>(System Catalog)라고도 합니다.</p>
<ul>
<li>DBMS가 스스로 생성·유지하며, 사용자는 SQL로 <b>조회(SELECT)만 가능</b>하고 INSERT/UPDATE/DELETE로 직접 갱신할 수 없음</li>
<li>DDL을 실행하면 시스템이 자동으로 갱신</li>
<li>저장 정보: 테이블·뷰·인덱스 정의, 사용자·권한, 제약 조건, 통계 정보</li>
<li><b>데이터 디렉터리</b>: 데이터 사전에 수록된 데이터에 실제로 접근하는 데 필요한 정보를 관리·유지. 시스템만 접근 가능</li>
<li>DBMS별 사전: Oracle — <code>DBA_</code>, <code>ALL_</code>, <code>USER_</code> 뷰 / MySQL — <code>INFORMATION_SCHEMA</code> / SQL Server — <code>sys.</code> 카탈로그 뷰</li>
</ul>
`,
      quiz: [
        { q: '다음 중 DDL에 해당하는 것은?', o: ['SELECT', 'UPDATE', 'ALTER', 'GRANT'], a: 2, e: "DDL은 구조를 정의하는 명령으로 CREATE, ALTER, DROP, TRUNCATE가 있습니다. SELECT와 UPDATE는 데이터를 다루는 DML, GRANT는 권한을 주는 DCL입니다." },
        { q: '트랜잭션의 특성 중 "모두 반영되거나 전혀 반영되지 않아야 한다"는 것은?', o: ['원자성', '일관성', '독립성', '영속성'], a: 0, e: "원자성(Atomicity)은 전부 반영되거나 전혀 반영되지 않는 성질입니다. 일관성은 수행 전후에 규칙이 지켜지는 것, 독립성은 서로 끼어들지 못하는 것, 영속성은 완료된 결과가 계속 남는 것입니다." },
        { q: '트랜잭션이 마지막 연산까지 실행했지만 COMMIT 연산이 실행되기 직전의 상태는?', o: ['활동', '부분 완료', '완료', '철회'], a: 1, e: "마지막 연산까지 끝냈지만 아직 COMMIT하지 않은 상태가 부분 완료(Partially Committed)입니다. 활동은 실행 중, 완료는 COMMIT한 뒤, 철회는 실패해 ROLLBACK한 뒤의 상태입니다." },
        { q: '릴레이션에서 튜플의 수를 의미하는 것은?', o: ['차수', '카디널리티', '도메인', '스키마'], a: 1, e: '카디널리티(Cardinality)는 튜플의 수, 차수(Degree)는 속성의 수입니다. 도메인은 한 속성이 가질 수 있는 값의 집합, 스키마는 릴레이션의 구조입니다.' },
        { q: '로킹 단위에 대한 설명으로 옳은 것은?', o: ['로킹 단위가 크면 병행성 수준이 높아진다.', '로킹 단위가 작으면 로크의 수가 적어진다.', '단위가 크면 로크 수가 적고 병행성이 낮아진다.', '로킹 단위와 병행성은 관계가 없다.'], a: 2, e: "한 번에 크게 잠그면 로크 수가 적어 관리하기 쉽지만, 다른 트랜잭션이 기다리는 일이 많아져 병행성이 낮아집니다. 작게 잠그면 반대로 로크 수가 늘고 병행성은 높아집니다." },
        { q: '지연 갱신(Deferred Update) 회복 기법에서 장애 발생 시 필요한 연산은?', o: ['UNDO만', 'REDO만', 'UNDO와 REDO', '필요 없음'], a: 1, e: '완료 전에는 DB에 반영하지 않으므로 UNDO가 필요 없고 REDO만 수행합니다. 커밋 전에도 DB에 반영하는 즉시 갱신은 UNDO와 REDO가 모두 필요하고, 그림자 페이징은 로그를 쓰지 않아 둘 다 필요 없습니다.' },
        { q: '시스템 카탈로그(데이터 사전)에 대한 설명으로 틀린 것은?', o: ['데이터베이스 객체에 대한 메타데이터를 저장한다.', 'DBMS가 스스로 생성·유지한다.', '사용자가 UPDATE 문으로 직접 갱신할 수 있다.', '사용자는 SQL로 내용을 조회할 수 있다.'], a: 2, e: "시스템 카탈로그는 DBMS가 만들고 유지하므로 사용자는 SELECT로 조회만 할 수 있습니다. 테이블을 만들거나 바꾸는 DDL을 실행하면 DBMS가 내용을 자동으로 갱신합니다." },
        { q: '참조되는 테이블의 튜플이 삭제되면 이를 참조하는 튜플도 함께 삭제되도록 하는 옵션은?', o: ['RESTRICT', 'CASCADE', 'SET NULL', 'NO ACTION'], a: 1, e: '외래키에 ON DELETE CASCADE를 지정하면 참조하는 튜플도 함께 삭제됩니다. SET NULL은 외래키를 NULL로 바꾸고, RESTRICT와 NO ACTION은 참조하는 튜플이 있으면 삭제를 막습니다.' },
        { type: 'short', q: '테이블 구조는 남기고 모든 데이터를 한 번에 삭제하는 DDL 명령어는?', ans: ['TRUNCATE', 'TRUNCATE TABLE'], e: 'TRUNCATE는 테이블 구조를 남기고 모든 행을 지우는 DDL이라, 보통 실행하면 바로 확정되어 되돌릴 수 없습니다. DELETE는 DML이라 롤백할 수 있고, DROP은 테이블 구조까지 없앱니다.' },
        { q: "DROP TABLE 학생 CASCADE;의 의미로 옳은 것은?", o: ["학생 테이블의 데이터만 삭제하고 구조는 남긴다.", "학생 테이블을 참조하는 객체가 있으면 삭제를 거부한다.", "학생 테이블의 이름만 바꾼다.", "학생 테이블과 이를 참조하는 제약 조건 등 관련 객체까지 함께 삭제한다."], a: 3, e: "CASCADE는 테이블을 참조하는 제약 조건 등 관련 객체까지 함께 없앱니다. 참조 중일 때 삭제를 거부하는 것은 RESTRICT이고, 구조는 남기고 데이터만 모두 지우는 것은 TRUNCATE입니다." },
        { q: "트랜잭션 상태 중 실행 중 오류가 발생해 실행이 중단된 상태는?", o: ["완료(Committed)", "실패(Failed)", "부분 완료(Partially Committed)", "철회(Aborted)"], a: 1, e: "실행 중 오류로 더 진행할 수 없게 된 상태가 실패입니다. 그 뒤 ROLLBACK으로 되돌린 상태가 철회이고, 부분 완료는 마지막 연산까지 끝냈지만 COMMIT하기 전의 상태입니다." },
        { q: "DELETE, TRUNCATE, DROP에 대한 설명으로 옳은 것은?", o: ["DELETE는 DDL에 속한다.", "DROP한 테이블은 ROLLBACK으로 되돌릴 수 있다.", "TRUNCATE는 WHERE 절로 일부 행만 삭제할 수 있다.", "DROP은 테이블 구조까지 삭제한다."], a: 3, e: "DELETE(DML, 행 단위, 조건 가능) / TRUNCATE(DDL, 전체 행) / DROP(DDL, 구조까지). DDL은 대개 실행하는 즉시 확정되어 ROLLBACK으로 되돌릴 수 없고, TRUNCATE에는 WHERE 절을 쓸 수 없습니다." },
        { q: "두 트랜잭션이 같은 데이터를 동시에 고쳐 써, 한 트랜잭션이 쓴 결과가 다른 트랜잭션에 덮어써져 사라지는 현상은?", o: ["갱신 분실(Lost Update)", "모순성(Inconsistency)", "연쇄 복귀(Cascading Rollback)", "현황 파악 오류(Dirty Read)"], a: 0, e: "병행 제어를 하지 않으면 갱신 분실, 모순성, 연쇄 복귀, 현황 파악 오류(커밋 전 값을 읽음)가 생깁니다." },
        { q: "2단계 로킹 규약(2PL)에 대한 설명으로 옳은 것은?", o: ["교착 상태(Deadlock)를 완전히 막는다.", "확장 단계와 축소 단계로 나누어 잠금을 얻고 해제한다.", "축소 단계에서도 새로운 잠금을 얻을 수 있다.", "트랜잭션이 시작된 시각(타임스탬프) 순서로 실행 순서를 정한다."], a: 1, e: "2PL은 직렬 가능성을 보장하지만 교착 상태는 생길 수 있습니다. 타임스탬프 순서 기법은 다른 병행 제어 기법입니다. 확장 단계에서는 잠금을 얻기만 하고, 축소 단계에서는 해제만 합니다." },
        { q: "커밋되지 않은 데이터를 다른 트랜잭션이 읽을 수 있어 Dirty Read가 발생할 수 있는 트랜잭션 격리 수준은?", o: ["READ UNCOMMITTED", "READ COMMITTED", "REPEATABLE READ", "SERIALIZABLE"], a: 0, e: "격리 수준이 낮은 순: READ UNCOMMITTED(Dirty Read 가능) → READ COMMITTED → REPEATABLE READ → SERIALIZABLE(가장 엄격)." },
        { q: "즉시 갱신(Immediate Update) 회복 기법에서 장애가 발생했을 때 필요한 연산은?", o: ["REDO만 필요하다.", "UNDO만 필요하다.", "REDO와 UNDO가 모두 필요하다.", "REDO도 UNDO도 필요하지 않다."], a: 2, e: "즉시 갱신은 커밋 전에도 DB에 반영하므로, 커밋된 트랜잭션은 REDO, 커밋되지 않은 트랜잭션은 UNDO합니다. 지연 갱신은 REDO만 필요합니다. 둘 다 필요 없는 것은 로그를 쓰지 않는 그림자 페이징입니다." },
        { q: "트랜잭션의 특성 중 \"실행 중인 트랜잭션의 중간 결과에 다른 트랜잭션이 접근하거나 끼어들 수 없다\"는 것은?", o: ["원자성(Atomicity)", "일관성(Consistency)", "고립성(Isolation)", "지속성(Durability)"], a: 2, e: "고립성(독립성, Isolation)입니다. 지속성은 커밋된 결과가 영구히 반영되는 것입니다. 원자성은 모두 반영되거나 전혀 반영되지 않는 것, 일관성은 실행 전후에 모순 없는 상태를 지키는 것입니다." },
        { q: "<code>ALTER TABLE 학생 ADD 연락처 VARCHAR(20);</code>의 의미로 옳은 것은?", o: ["학생 테이블에 연락처 행을 추가한다.", "학생 테이블에 연락처 열(속성)을 추가한다.", "연락처 열의 데이터 형식을 바꾼다.", "학생 테이블의 이름을 연락처로 바꾼다."], a: 1, e: "ALTER TABLE … ADD는 열 추가, MODIFY(또는 ALTER COLUMN)는 열 정의 변경, DROP COLUMN은 열 삭제입니다. 행 추가는 DML의 INSERT입니다. 테이블 이름은 RENAME으로 바꿉니다." },
        { q: "UNIQUE 제약 조건에 대한 설명으로 옳은 것은?", o: ["한 테이블에 하나만 지정할 수 있다.", "중복 값은 허용하지 않지만 NULL은 저장할 수 있다.", "다른 테이블의 기본키를 참조하게 한다.", "값이 지정한 범위 안에 있는지 검사한다."], a: 1, e: "기본키는 NULL을 허용하지 않고 테이블에 하나만 지정하지만, UNIQUE는 NULL을 저장할 수 있고 여러 개 지정할 수 있습니다. 참조는 FOREIGN KEY, 범위 검사는 CHECK입니다." },
        { q: "한 트랜잭션이 같은 조건으로 두 번 조회하는 사이에 다른 트랜잭션이 행을 삽입해, 두 번째 결과에 없던 행이 나타나는 현상은?", o: ["Dirty Read", "Lost Update", "Non-Repeatable Read", "Phantom Read"], a: 3, e: "Non-Repeatable Read는 같은 행을 다시 읽었을 때 값이 바뀌거나 사라진 것이고, Phantom Read는 새로운 행이 나타나는 것입니다. Dirty Read는 아직 확정되지 않은 값을 읽는 것, Lost Update는 한 트랜잭션의 갱신이 다른 트랜잭션의 갱신에 덮여 사라지는 것입니다." },
        { q: "병행 제어 기법 중 트랜잭션이 시스템에 들어온 시각을 기준으로 처리 순서를 정하며, 교착 상태가 발생하지 않는 것은?", o: ["타임스탬프 순서 기법", "2단계 로킹 규약", "그림자 페이징", "즉시 갱신 기법"], a: 0, e: "타임스탬프 순서 기법은 잠금을 쓰지 않아 교착 상태가 생기지 않습니다. 그림자 페이징과 즉시 갱신은 병행 제어가 아니라 회복 기법입니다. 2단계 로킹 규약은 직렬 가능성을 보장하지만 잠금을 쓰므로 교착 상태가 생길 수 있습니다." },
        { q: "한 트랜잭션이 어떤 데이터에 공유 로크(Shared Lock)를 걸어 둔 상태에서 다른 트랜잭션이 할 수 있는 것은?", o: ["그 데이터를 수정할 수 있다.", "공유 로크를 함께 걸고 읽을 수 있다.", "배타 로크를 걸 수 있다.", "읽기와 쓰기를 모두 할 수 없다."], a: 1, e: "공유 로크끼리는 함께 걸 수 있어 여러 트랜잭션이 동시에 읽을 수 있습니다. 배타 로크(Exclusive Lock)는 다른 로크와 함께 걸 수 없습니다. 그래서 그 데이터를 수정하려면 공유 로크가 풀릴 때까지 기다려야 합니다." },
        { q: "운영체제에 있는 파일의 데이터를 DB에 적재하지 않은 채 SELECT 문으로 조회할 수 있게 하는 테이블은?", o: ["임시 테이블", "파티션 테이블", "외부 테이블", "클러스터 테이블"], a: 2, e: "외부 테이블은 DB 밖의 파일을 테이블처럼 조회하게 합니다. 임시 테이블은 트랜잭션이나 세션 동안만 데이터를 두고, 파티션 테이블은 큰 테이블을 여러 부분으로 나누며, 클러스터 테이블은 클러스터 키 값이 같은 데이터를 같은 블록에 저장합니다." },
        { q: "계산 중간에 쓸 데이터를 넣어 두며, 트랜잭션이나 세션이 끝나면 그 데이터가 사라지는 테이블은?", o: ["임시 테이블", "외부 테이블", "클러스터 테이블", "파티션 테이블"], a: 0, e: "임시 테이블의 데이터는 트랜잭션이나 세션 동안만 유지됩니다. 외부 테이블은 DB 밖의 파일을 조회하는 것이고, 클러스터 테이블과 파티션 테이블은 데이터를 계속 보관하면서 저장하는 방식을 달리한 것입니다." },
        { q: "SQL 명령어의 분류와 기능에 대한 설명으로 옳지 않은 것은?", o: ["CREATE, ALTER, DROP은 구조를 다루는 DDL이다.", "INSERT, UPDATE, DELETE는 데이터를 다루는 DML이다.", "DROP TABLE은 행만 지우고 테이블 구조는 남긴다.", "WHERE 없이 DELETE를 실행하면 모든 행이 지워진다."], a: 2, e: "DROP TABLE은 데이터와 함께 테이블의 구조까지 없앱니다. 구조를 남기고 행만 비우려면 TRUNCATE나 DELETE를 씁니다." },
        { q: "트랜잭션의 특성(ACID)에 대한 설명으로 옳은 것을 모두 고른 것은?<ul class=\"sts\"><li>ㄱ. 원자성은 일부만 반영되어도 괜찮다는 뜻이다.</li><li>ㄴ. 격리성은 실행 중인 트랜잭션에 다른 것이 끼어들지 못한다는 뜻이다.</li><li>ㄷ. 일관성은 실행 전후에 데이터베이스가 모순 없는 상태를 지킨다는 뜻이다.</li><li>ㄹ. 지속성은 트랜잭션이 끝나지 않고 계속 실행된다는 뜻이다.</li></ul>", o: ["ㄱ, ㄷ", "ㄴ, ㄷ", "ㄴ, ㄹ", "ㄷ, ㄹ"], a: 1, e: "원자성은 모두 반영되거나 전혀 반영되지 않아야 한다는 뜻(All or Nothing)이고, 지속성은 완료된 결과가 시스템이 고장 나도 영구히 남는다는 뜻입니다." },
        { q: "데이터베이스 회복과 병행 제어에 대한 설명으로 옳은 것을 모두 고른 것은?<ul class=\"sts\"><li>ㄱ. 공유 잠금을 건 데이터는 아무도 읽을 수 없다.</li><li>ㄴ. REDO는 완료된 작업을 로그로 다시 실행하는 것이다.</li><li>ㄷ. UNDO는 끝나지 않은 작업을 취소하는 것이다.</li><li>ㄹ. 로킹 단위가 작을수록 함께 실행하기 쉽다.</li></ul>", o: ["ㄱ, ㄷ", "ㄴ, ㄷ", "ㄱ, ㄴ, ㄹ", "ㄴ, ㄷ, ㄹ"], a: 3, e: "공유 잠금(S-Lock)은 읽기만 하는 잠금이라 다른 트랜잭션도 공유 잠금을 걸고 함께 읽을 수 있습니다. 읽기와 쓰기를 모두 막는 것은 배타 잠금(X-Lock)입니다." },
        { q: "다음은 데이터를 지우는 명령에 대한 설명이다. ㉠, ㉡에 들어갈 말로 옳은 것은?<p class=\"fill\">구조는 남기고 모든 행을 한꺼번에 지우는 DDL은 <b>㉠</b>, WHERE로 행을 골라 지울 수 있는 DML은 <b>㉡</b>이다.</p>", o: ["㉠ TRUNCATE, ㉡ DELETE", "㉠ DELETE, ㉡ TRUNCATE", "㉠ TRUNCATE, ㉡ DROP", "㉠ DROP, ㉡ DELETE"], a: 0, e: "TRUNCATE는 구조를 남긴 채 모든 행을 지우는 DDL이라 되돌릴 수 없고 조건도 쓸 수 없습니다. DELETE는 WHERE로 지울 행을 고르고 되돌릴 수 있는 DML입니다. DROP은 테이블의 구조까지 없애는 DDL입니다." }
      ] },
    { no: 2, title: '고급 SQL 작성', topics: ['뷰', '인덱스', '집합 연산자', '조인', '서브쿼리'],
      lead: '뷰·인덱스의 특징, UNION/INTERSECT/MINUS, 각종 조인, 서브쿼리를 정리합니다.',
      html: R`
<h2>뷰</h2>
<p><mark>뷰</mark>(View)는 하나 이상의 기본 테이블에서 유도된, 이름을 가진 <b>가상 테이블</b>입니다. 저장 장치에 물리적으로 존재하지 않고 정의만 시스템 카탈로그에 저장됩니다.</p>
[[code]]
CREATE VIEW 우수학생 (학번, 이름)
AS SELECT 학번, 이름 FROM 학생 WHERE 점수 >= 90
WITH CHECK OPTION;

DROP VIEW 우수학생 CASCADE;
[[/code]]
<h3>뷰의 특징</h3>
<ul>
<li>기본 테이블과 같은 형태 구조, 조작도 거의 같음</li>
<li>가상 테이블이라 물리적으로 구현되지 않음</li>
<li>논리적 데이터 독립성 제공, 필요한 데이터만 보여줘 관리 용이, 명령문 간단</li>
<li>뷰가 정의된 기본 테이블·뷰를 삭제하면 그 뷰도 자동 삭제</li>
<li><b>뷰는 ALTER로 변경할 수 없음</b> → DROP 후 CREATE (<code>CREATE OR REPLACE VIEW</code>)</li>
<li><code>WITH CHECK OPTION</code>: 뷰를 통해 갱신·삽입할 때 뷰의 정의 조건을 만족하는 경우에만 허용</li>
</ul>
<table>
<tr><th>장점</th><th>단점</th></tr>
<tr><td>논리적 데이터 독립성, 동일 데이터에 대해 여러 사용자의 다른 요구 지원, 사용자 데이터 관리 간단, <b>접근 제어로 보안</b></td><td><b>독립적인 인덱스를 가질 수 없음</b>, 뷰의 정의를 변경할 수 없음, 삽입·삭제·갱신 연산에 제약(집계 함수, GROUP BY, DISTINCT, 조인 뷰 등은 갱신 불가)</td></tr>
</table>

<h2>인덱스</h2>
<p><mark>인덱스</mark>(Index)는 데이터 레코드를 빠르게 접근하기 위해 &lt;키 값, 포인터&gt; 쌍으로 구성되는 데이터 구조입니다.</p>
[[code]]
CREATE [UNIQUE] INDEX idx_학생_이름 ON 학생(이름 ASC);
CREATE INDEX idx_복합 ON 주문(고객번호, 주문일자 DESC);
DROP INDEX idx_학생_이름;
ALTER INDEX idx_학생_이름 REBUILD;
[[/code]]
<ul>
<li>기본키 컬럼은 자동으로 인덱스 생성(대부분의 DBMS)</li>
<li>조회 속도는 빨라지지만, <b>INSERT·UPDATE·DELETE 시 인덱스도 갱신</b>해야 해서 변경 작업은 느려지고 저장 공간이 추가로 필요</li>
<li>인덱스 적용 기준: 대용량 테이블, 조회가 많고 변경이 적은 컬럼, WHERE·JOIN·ORDER BY에 자주 쓰이는 컬럼, 분포도가 좋은(선택도가 낮은, 10~15% 이내) 컬럼</li>
<li>인덱스를 타지 못하는 경우: 인덱스 컬럼 변형(<code>WHERE SUBSTR(이름,1,1)='김'</code>), 부정형(<code>&lt;&gt;</code>), <code>LIKE '%값'</code>, NULL 비교, 묵시적 형변환</li>
</ul>
<h3>인덱스 종류</h3>
<table>
<tr><th>종류</th><th>설명</th></tr>
<tr><td><mark>B-트리 인덱스</mark></td><td>가장 일반적. 루트·브랜치·리프 블록으로 구성, 균형 트리. 범위 검색에 강함</td></tr>
<tr><td><mark>비트맵 인덱스</mark></td><td>키 값마다 비트맵 사용. <b>분포도가 나쁜(값의 종류가 적은)</b> 컬럼(성별 등)에 적합, 변경이 적은 DW 환경</td></tr>
<tr><td><mark>함수 기반 인덱스</mark></td><td>컬럼에 함수·수식을 적용한 값으로 인덱스 (<code>UPPER(이름)</code>)</td></tr>
<tr><td><mark>비트맵 조인 인덱스</mark></td><td>다수의 조인된 객체로 구성된 인덱스</td></tr>
<tr><td><mark>도메인 인덱스</mark></td><td>개발자가 필요한 인덱스를 직접 만들어 사용(확장형 인덱스)</td></tr>
<tr><td>클러스터드 인덱스</td><td>인덱스 키 순서대로 데이터가 물리적으로 정렬. 테이블당 1개</td></tr>
<tr><td>넌클러스터드 인덱스</td><td>인덱스와 데이터가 별도, 인덱스는 데이터 위치(포인터)를 가짐. 여러 개 가능</td></tr>
<tr><td>해시 인덱스</td><td>해시 함수로 위치 계산. 동등 비교(=)에 빠름, 범위 검색 불가</td></tr>
</table>
<h3>인덱스 스캔 방식</h3>
<p>인덱스 범위 스캔(Range Scan), 인덱스 전체 스캔(Full Scan), 인덱스 단일 스캔(Unique Scan), 인덱스 스킵 스캔(Skip Scan: 선두 컬럼이 조건에 없을 때).</p>

<h2>집합 연산자</h2>
<p>두 SELECT 결과를 하나로 결합합니다. 두 쿼리의 <b>컬럼 수와 데이터 타입이 같아야</b> 합니다.</p>
<table>
<tr><th>연산자</th><th>설명</th><th>관계대수</th></tr>
<tr><td><code>UNION</code></td><td>합집합, <b>중복 제거</b>(정렬 수행)</td><td>∪</td></tr>
<tr><td><code>UNION ALL</code></td><td>합집합, <b>중복 포함</b></td><td>-</td></tr>
<tr><td><code>INTERSECT</code></td><td>교집합</td><td>∩</td></tr>
<tr><td><code>MINUS</code> / <code>EXCEPT</code></td><td>차집합 (첫 번째 결과에서 두 번째 결과 제외)</td><td>−</td></tr>
</table>
[[code]]
SELECT 학번 FROM 수강 WHERE 과목 = 'DB'
INTERSECT
SELECT 학번 FROM 수강 WHERE 과목 = 'OS';
-- DB와 OS를 모두 수강한 학번
[[/code]]

<h2>조인</h2>
<p><mark>조인</mark>(Join)은 2개 이상의 테이블을 연결해 하나의 결과를 만드는 연산입니다.</p>
<table>
<tr><th>조인</th><th>설명</th></tr>
<tr><td><mark>내부 조인</mark>(INNER JOIN)</td><td>조인 조건을 만족하는 행만. <b>동등 조인</b>(Equi Join, = 조건), <b>비동등 조인</b>(Non-Equi Join, =이 아닌 조건), <b>자연 조인</b>(Natural Join, 같은 이름의 컬럼으로 자동 조인하고 중복 컬럼 제거)</td></tr>
<tr><td><mark>외부 조인</mark>(OUTER JOIN)</td><td>조건에 맞지 않는 행도 포함. <b>LEFT</b>(왼쪽 테이블 모두), <b>RIGHT</b>(오른쪽 테이블 모두), <b>FULL</b>(양쪽 모두). 맞지 않는 쪽은 NULL</td></tr>
<tr><td><mark>교차 조인</mark>(CROSS JOIN)</td><td>조건 없이 모든 조합(카티션 곱). 행 수 = m × n</td></tr>
<tr><td><mark>셀프 조인</mark>(SELF JOIN)</td><td>같은 테이블을 별칭으로 두 번 사용 (사원-관리자)</td></tr>
<tr><td>세미 조인 / 안티 조인</td><td>EXISTS / NOT EXISTS 서브쿼리로 존재 여부만 확인</td></tr>
</table>
<div class="figs">
<figure><svg class="fig" viewBox="0 0 132 76" width="132" role="img" aria-label="내부 조인: 두 원이 겹치는 부분만 칠함">
<path class="sl" d="M66 15A28 28 0 0 1 66 61A28 28 0 0 1 66 15Z"/>
<circle class="l" cx="50" cy="38" r="28"/><circle class="l" cx="82" cy="38" r="28"/>
<text x="35" y="42" text-anchor="middle">A</text>
<text x="97" y="42" text-anchor="middle">B</text>
</svg><figcaption><b>INNER</b>: 조건이 맞는 행만</figcaption></figure>
<figure><svg class="fig" viewBox="0 0 132 76" width="132" role="img" aria-label="왼쪽 외부 조인: 왼쪽 원 A 전체를 칠함">
<circle class="sl" cx="50" cy="38" r="28"/>
<circle class="l" cx="50" cy="38" r="28"/><circle class="l" cx="82" cy="38" r="28"/>
<text x="35" y="42" text-anchor="middle">A</text>
<text x="97" y="42" text-anchor="middle">B</text>
</svg><figcaption><b>LEFT</b>: A의 모든 행. 짝이 없으면 B 쪽은 NULL</figcaption></figure>
<figure><svg class="fig" viewBox="0 0 132 76" width="132" role="img" aria-label="오른쪽 외부 조인: 오른쪽 원 B 전체를 칠함">
<circle class="sl" cx="82" cy="38" r="28"/>
<circle class="l" cx="50" cy="38" r="28"/><circle class="l" cx="82" cy="38" r="28"/>
<text x="35" y="42" text-anchor="middle">A</text>
<text x="97" y="42" text-anchor="middle">B</text>
</svg><figcaption><b>RIGHT</b>: B의 모든 행. 짝이 없으면 A 쪽은 NULL</figcaption></figure>
<figure><svg class="fig" viewBox="0 0 132 76" width="132" role="img" aria-label="완전 외부 조인: 두 원 전체를 칠함">
<path class="sl" d="M66 15A28 28 0 1 0 66 61A28 28 0 1 0 66 15Z"/>
<circle class="l" cx="50" cy="38" r="28"/><circle class="l" cx="82" cy="38" r="28"/>
<text x="35" y="42" text-anchor="middle">A</text>
<text x="97" y="42" text-anchor="middle">B</text>
</svg><figcaption><b>FULL</b>: 양쪽의 모든 행</figcaption></figure>
</div>
[[code]]
-- 동등 조인 (두 가지 표기)
SELECT s.이름, d.학과명 FROM 학생 s, 학과 d WHERE s.학과코드 = d.학과코드;
SELECT s.이름, d.학과명 FROM 학생 s INNER JOIN 학과 d ON s.학과코드 = d.학과코드;
SELECT 이름, 학과명 FROM 학생 NATURAL JOIN 학과;
SELECT 이름, 학과명 FROM 학생 JOIN 학과 USING (학과코드);

-- 외부 조인: 학과가 없는 학생도 출력
SELECT s.이름, d.학과명 FROM 학생 s LEFT OUTER JOIN 학과 d ON s.학과코드 = d.학과코드;
SELECT s.이름, d.학과명 FROM 학생 s, 학과 d WHERE s.학과코드 = d.학과코드(+);  -- Oracle 표기

-- 셀프 조인
SELECT e.이름 AS 사원, m.이름 AS 관리자 FROM 사원 e JOIN 사원 m ON e.관리자번호 = m.사번;
[[/code]]
<h3>조인 수행 방식 (물리적)</h3>
<ul>
<li><b>Nested Loop Join</b>: 선행 테이블의 각 행마다 후행 테이블을 반복 검색. 소량 데이터, 인덱스 있을 때 유리</li>
<li><b>Sort Merge Join</b>: 양쪽을 조인 키로 정렬 후 병합. 비동등 조인 가능</li>
<li><b>Hash Join</b>: 작은 테이블로 해시 테이블을 만들고 큰 테이블을 탐색. 대용량, 동등 조인에만</li>
</ul>

<h2>서브쿼리</h2>
<p><mark>서브쿼리</mark>는 SQL 문 안에 포함된 또 다른 SELECT 문입니다. 괄호로 감싸며, 메인 쿼리보다 먼저 실행되는 것이 일반적입니다.</p>
<table>
<tr><th>분류</th><th>설명</th></tr>
<tr><td>단일 행 서브쿼리</td><td>결과가 1행. <code>=, &lt;, &gt;</code> 등 단일 행 비교 연산자 사용</td></tr>
<tr><td>다중 행 서브쿼리</td><td>결과가 여러 행. <code>IN</code>(하나라도 같으면), <code>ANY/SOME</code>(하나라도 만족), <code>ALL</code>(모두 만족), <code>EXISTS</code>(결과가 존재하면 참)</td></tr>
<tr><td>다중 컬럼 서브쿼리</td><td>여러 컬럼 반환. <code>(a, b) IN (SELECT x, y ...)</code></td></tr>
<tr><td><mark>상관 서브쿼리</mark></td><td>메인 쿼리의 컬럼을 서브쿼리에서 참조. 메인 쿼리 행마다 서브쿼리 실행</td></tr>
</table>
<p>위치에 따른 이름: SELECT 절 = <b>스칼라 서브쿼리</b>(단일 값 반환), FROM 절 = <b>인라인 뷰</b>, WHERE 절 = <b>중첩 서브쿼리</b>.</p>
[[code]]
-- 평균보다 점수가 높은 학생
SELECT 이름 FROM 학생 WHERE 점수 > (SELECT AVG(점수) FROM 학생);

-- 컴퓨터학과 누구보다도 점수가 높은 학생 (= 컴퓨터학과 최고점보다 높은)
SELECT 이름 FROM 학생 WHERE 점수 > ALL (SELECT 점수 FROM 학생 WHERE 학과 = '컴퓨터');

-- 수강 기록이 있는 학생 (상관 서브쿼리 + EXISTS)
SELECT 이름 FROM 학생 s WHERE EXISTS (SELECT 1 FROM 수강 c WHERE c.학번 = s.학번);

-- 자기 학과 평균보다 높은 학생 (상관 서브쿼리)
SELECT 이름 FROM 학생 a WHERE 점수 > (SELECT AVG(점수) FROM 학생 b WHERE b.학과 = a.학과);
[[/code]]
<div class="memo"><strong>ANY / ALL 정리</strong><code>&gt; ANY</code> = 최솟값보다 크면 / <code>&gt; ALL</code> = 최댓값보다 크면 / <code>&lt; ANY</code> = 최댓값보다 작으면 / <code>&lt; ALL</code> = 최솟값보다 작으면 / <code>= ANY</code> = IN과 같음</div>
<div class="trap"><strong>함정</strong><b>UNION</b>은 중복을 없애고 <b>UNION ALL</b>은 그대로 둡니다. LEFT JOIN에서 오른쪽 테이블의 조건을 ON이 아닌 <b>WHERE</b>에 쓰면 NULL인 행이 빠져 내부 조인과 같은 결과가 됩니다. NOT IN 서브쿼리의 결과에 <b>NULL</b>이 있으면 한 행도 나오지 않습니다. 뷰는 독립적인 인덱스를 가질 수 <b>없습니다</b>.</div>
`,
      quiz: [
        { q: '뷰(View)에 대한 설명으로 틀린 것은?', o: ['가상 테이블로 물리적으로 존재하지 않는다.', '논리적 데이터 독립성을 제공한다.', 'ALTER 문으로 뷰의 정의를 변경할 수 있다.', '기본 테이블이 삭제되면 뷰도 삭제된다.'], a: 2, e: '뷰는 ALTER로 변경할 수 없고 DROP 후 다시 CREATE 합니다. 뷰는 데이터를 따로 저장하지 않는 가상 테이블이고, 기본 테이블의 구조가 바뀌어도 뷰를 쓰는 프로그램은 그대로 둘 수 있어 논리적 독립성을 줍니다.' },
        { q: '뷰의 단점으로 옳은 것은?', o: ['보안 기능이 없다.', '독립적인 인덱스를 가질 수 없다.', '논리적 독립성을 제공하지 않는다.', '여러 사용자의 요구를 지원하지 못한다.'], a: 1, e: "뷰는 실제 데이터를 저장하지 않는 가상 테이블이라 독립적인 인덱스를 가질 수 없습니다. 보안 제공, 논리적 독립성, 사용자마다 다른 요구를 지원하는 것은 뷰의 장점입니다." },
        { q: '성별처럼 값의 종류가 적은(분포도가 나쁜) 컬럼에 적합한 인덱스는?', o: ['B-트리 인덱스', '비트맵 인덱스', '함수 기반 인덱스', '해시 인덱스'], a: 1, e: '값의 종류가 적으면 값마다 0과 1의 비트로 위치를 표시하는 비트맵 인덱스가 알맞습니다. B-트리 인덱스는 반대로 값의 종류가 많은 컬럼에 적합합니다. 해시 인덱스는 값이 정확히 같은 것을 찾을 때, 함수 기반 인덱스는 컬럼에 함수나 수식을 적용한 값으로 찾을 때 알맞습니다.' },
        { q: '두 SELECT 결과의 합집합을 구하되 중복 행을 포함하는 연산자는?', o: ['UNION', 'UNION ALL', 'INTERSECT', 'MINUS'], a: 1, e: "UNION ALL은 중복을 그대로 두고 합치며, UNION은 중복 행을 없애고 합칩니다. INTERSECT는 교집합, MINUS는 첫 번째 결과에만 있는 행을 구하는 차집합입니다." },
        { q: '조인 조건에 맞지 않는 왼쪽 테이블의 행까지 모두 출력하는 조인은?', o: ['INNER JOIN', 'LEFT OUTER JOIN', 'RIGHT OUTER JOIN', 'CROSS JOIN'], a: 1, e: '왼쪽 테이블의 행을 모두 남기면 LEFT OUTER JOIN이며, 짝이 없는 오른쪽 컬럼은 NULL이 됩니다. INNER JOIN은 조건에 맞는 행만, RIGHT OUTER JOIN은 오른쪽 테이블의 행을 모두 출력합니다. CROSS JOIN은 조건 없이 두 테이블의 모든 행을 짝짓습니다.' },
        { q: '테이블 A가 5행, 테이블 B가 4행일 때 CROSS JOIN 결과 행 수는?', o: ['9', '20', '5', '4'], a: 1, e: 'CROSS JOIN은 두 테이블의 행을 가능한 모든 짝으로 잇는 카티션 곱이므로 5 × 4 = 20행입니다. 두 행 수를 더한 9행이 아닙니다.' },
        { q: '같은 이름을 가진 컬럼으로 자동 조인하고 중복 컬럼을 제거하는 조인은?', o: ['동등 조인', '자연 조인', '셀프 조인', '세미 조인'], a: 1, e: '이름이 같은 컬럼을 찾아 자동으로 잇고 중복 컬럼을 하나만 남기면 자연 조인(NATURAL JOIN)입니다. 동등 조인은 조건을 직접 쓰며 두 컬럼이 모두 남고, 셀프 조인은 한 테이블을 자기 자신과 조인합니다. 세미 조인은 상대 테이블에 짝이 있는 행만 골라 한쪽 테이블의 컬럼으로 돌려줍니다.' },
        { q: 'WHERE 점수 > ALL (SELECT 점수 FROM ...)의 의미로 옳은 것은?', o: ['서브쿼리 결과의 최솟값보다 크다', '서브쿼리 결과의 최댓값보다 크다', '서브쿼리 결과 중 하나와 같다', '서브쿼리 결과가 존재한다'], a: 1, e: "> ALL은 서브쿼리의 모든 값보다 커야 참이므로 최댓값보다 크다는 뜻입니다. 하나보다만 크면 되는 > ANY는 최솟값보다 크다는 뜻이고, 결과가 있는지만 보는 것은 EXISTS입니다." },
        { q: 'FROM 절에 사용하는 서브쿼리를 부르는 말은?', o: ['스칼라 서브쿼리', '인라인 뷰', '중첩 서브쿼리', '상관 서브쿼리'], a: 1, e: 'SELECT 절=스칼라, FROM 절=인라인 뷰, WHERE 절=중첩 서브쿼리. 상관 서브쿼리는 바깥 쿼리의 컬럼을 참조하는 서브쿼리로, 놓이는 자리에 따라 붙인 이름이 아닙니다.' },
        { type: 'short', q: '뷰를 통해 데이터를 삽입·수정할 때 뷰 정의 조건을 만족하는 경우에만 허용하도록 하는 옵션은? (영문)', ans: ['WITH CHECK OPTION'], e: 'CREATE VIEW ... AS SELECT ... WITH CHECK OPTION;처럼 뷰 정의 끝에 붙입니다. 예를 들어 WHERE 학년 = 4로 만든 뷰에서 학년을 3으로 바꾸거나 3학년을 넣으려 하면 거부합니다. 뷰로는 조회만 하고 바꾸지 못하게 하려면 WITH READ ONLY(Oracle)를 씁니다.' },
        { q: "INTERSECT 연산의 결과로 옳은 것은?", o: ["두 결과의 모든 행(중복 포함)", "첫 번째 결과에만 있는 행", "두 결과의 모든 행(중복 제거)", "두 결과에 공통으로 있는 행"], a: 3, e: "INTERSECT는 두 결과에 모두 있는 행만 남기는 교집합입니다. 모든 행을 중복까지 합치면 UNION ALL, 중복을 없애고 합치면 UNION, 첫 번째에만 있는 행은 MINUS(EXCEPT)입니다." },
        { q: "인덱스에 대한 설명으로 틀린 것은?", o: ["기본키 컬럼에는 보통 인덱스가 자동으로 생성된다.", "인덱스가 많을수록 삽입·수정·삭제 성능이 좋아진다.", "추가 저장 공간이 필요하다.", "검색 속도를 높인다."], a: 1, e: "인덱스가 많으면 데이터 변경 시 인덱스도 갱신해야 하므로 DML 성능이 떨어집니다. 검색은 빨라지지만 그만큼 저장 공간을 더 쓰므로, 꼭 필요한 컬럼에만 만듭니다." },
        { q: "상관 서브쿼리에 대한 설명으로 옳은 것은?", o: ["FROM 절에서만 사용할 수 있다.", "메인 쿼리와 관계없이 한 번만 실행된다.", "메인 쿼리의 행마다 서브쿼리가 실행된다.", "항상 단일 값만 반환한다."], a: 2, e: "상관 서브쿼리는 메인 쿼리의 컬럼 값을 참조하므로 메인 쿼리의 행마다 실행됩니다. 예: WHERE 점수 &gt; (SELECT AVG(점수) FROM 학생 s2 WHERE s2.학과 = s1.학과). 메인 쿼리와 관계없이 한 번만 실행되는 것은 비상관 서브쿼리입니다. 서브쿼리는 WHERE 절 등에도 쓰며 여러 행을 반환할 수도 있습니다." },
        { q: "이름 컬럼에 B-Tree 인덱스가 있을 때, 인덱스를 이용한 범위 검색을 하기 어려운 조건은?", o: ["WHERE 이름 = '김철수'", "WHERE 이름 LIKE '김%'", "WHERE 이름 LIKE '%철수'", "WHERE 이름 BETWEEN '가' AND '나'"], a: 2, e: "앞부분이 정해지지 않은 LIKE '%…'는 인덱스 정렬 순서를 쓸 수 없어 전체를 읽게 됩니다. 인덱스 컬럼을 함수로 가공하거나 형 변환하는 조건도 마찬가지입니다. 값 전체를 주거나 앞부분, 범위를 정해 준 나머지 조건은 인덱스에서 읽기 시작할 위치를 찾을 수 있습니다." },
        { q: "테이블 데이터가 인덱스 키 순서대로 물리적으로 정렬되어 저장되며, 테이블당 하나만 만들 수 있는 인덱스는?", o: ["클러스터드 인덱스(Clustered Index)", "넌클러스터드 인덱스(Non-Clustered Index)", "비트맵 인덱스(Bitmap Index)", "함수 기반 인덱스(Function-Based Index)"], a: 0, e: "클러스터드 인덱스는 데이터 자체가 키 순서로 저장되어 범위 검색이 빠릅니다. 넌클러스터드 인덱스는 데이터와 별도로 저장되며 여러 개 만들 수 있습니다. 비트맵 인덱스는 값마다 0과 1의 비트로 행의 위치를 표시하고, 함수 기반 인덱스는 컬럼에 함수나 수식을 적용한 값으로 만듭니다." },
        { q: "학생 테이블의 이름 열에 인덱스를 만드는 SQL로 옳은 것은?", o: ["CREATE INDEX idx_name ON 학생(이름);", "ALTER INDEX idx_name ADD 학생(이름);", "CREATE INDEX 학생(이름) AS idx_name;", "INSERT INDEX idx_name INTO 학생(이름);"], a: 0, e: "CREATE [UNIQUE] INDEX 인덱스명 ON 테이블명(컬럼명); 삭제는 DROP INDEX 인덱스명;입니다." },
        { q: "<code>SELECT 학번 FROM 수강A MINUS SELECT 학번 FROM 수강B;</code>의 결과로 옳은 것은?", o: ["두 테이블에 모두 있는 학번", "두 테이블 중 어느 한쪽에라도 있는 학번", "수강A에는 있고 수강B에는 없는 학번(중복 제거)", "수강B에는 있고 수강A에는 없는 학번"], a: 2, e: "MINUS(표준 SQL은 EXCEPT)는 차집합입니다. 교집합은 INTERSECT, 합집합은 UNION입니다." },
        { q: "<code>WHERE EXISTS (서브쿼리)</code> 조건에 대한 설명으로 옳은 것은?", o: ["서브쿼리 결과가 한 행이라도 있으면 참이 된다.", "서브쿼리 결과의 모든 값이 같아야 참이 된다.", "서브쿼리 결과가 한 행도 없으면 참이 된다.", "서브쿼리는 반드시 한 개의 값만 반환해야 한다."], a: 0, e: "EXISTS는 값이 아니라 결과 행의 존재 여부만 봅니다. 결과가 없으면 거짓이고, NOT EXISTS는 그 반대입니다." },
        { q: "<code>WHERE 점수 &gt; ANY (SELECT 점수 FROM 수강 WHERE 과목 = 'DB')</code>의 의미로 옳은 것은?", o: ["서브쿼리 결과의 최댓값보다 크다.", "서브쿼리 결과의 평균보다 크다.", "서브쿼리 결과의 최솟값보다 크다.", "서브쿼리 결과의 모든 값과 같다."], a: 2, e: "ANY(SOME)는 결과 중 하나라도 만족하면 참이므로 최솟값보다 크면 됩니다. ALL은 모두 만족해야 하므로 최댓값보다 커야 합니다." },
        { q: "사원 테이블에 사번과 관리자사번이 함께 있을 때, 사원 이름과 그 관리자의 이름을 한 행에 조회하는 데 쓰는 조인은?", o: ["셀프 조인(Self Join)", "교차 조인(Cross Join)", "자연 조인(Natural Join)", "완전 외부 조인(Full Outer Join)"], a: 0, e: "같은 테이블에 서로 다른 별칭을 붙여 조인합니다. 예: FROM 사원 e JOIN 사원 m ON e.관리자사번 = m.사번 <br>교차 조인은 두 테이블의 모든 행을 짝짓고, 자연 조인은 이름이 같은 컬럼으로 자동으로 이으며, 완전 외부 조인은 양쪽의 짝이 없는 행까지 남깁니다." },
        { q: "테이블 A의 번호 열에 1, 2, 3, 3이, 테이블 B의 번호 열에 3, 4가 있다. <code>SELECT 번호 FROM A UNION SELECT 번호 FROM B</code>의 결과 행 수는?", o: ['8', '4', '5', '6'], a: 1, e: "UNION은 중복을 제거하므로 1, 2, 3, 4의 4행입니다. UNION ALL이면 6행입니다." },
        { q: "학생 테이블의 학번은 1, 2, 3, 4이고 수강 테이블의 학번은 1, 1, 3이다. 학번으로 <code>학생 LEFT OUTER JOIN 수강</code>을 한 결과 행 수는?", o: ['3', '4', '5', '2'], a: 2, e: "학번 1은 2행, 3은 1행이 연결되고, 수강이 없는 2와 4도 NULL과 함께 1행씩 나와 2 + 1 + 1 + 1 = 5행입니다. INNER JOIN이면 3행입니다." },
        { q: "만들어 둔 뷰 V1을 삭제하는 SQL로 옳은 것은?", o: ["DROP VIEW V1;", "DELETE VIEW V1;", "REMOVE VIEW V1;", "TRUNCATE VIEW V1;"], a: 0, e: "뷰의 정의는 ALTER로 바꾸지 않고 DROP한 뒤 다시 CREATE합니다. 뷰를 삭제해도 기본 테이블의 데이터는 남습니다. DELETE는 테이블의 행을 지우고, TRUNCATE는 테이블의 모든 행을 비우며, REMOVE는 SQL 명령이 아닙니다." },
        { q: "데이터베이스가 기본으로 제공하는 인덱스 대신, 개발자가 필요한 인덱스를 직접 만들어 사용하는 확장형 인덱스는?", o: ["도메인 인덱스", "비트맵 인덱스", "함수 기반 인덱스", "클러스터드 인덱스"], a: 0, e: "개발자가 직접 만들어 쓰는 확장형 인덱스는 도메인 인덱스입니다. 비트맵 인덱스는 값의 종류가 적은 컬럼에 비트로 만들고, 함수 기반 인덱스는 컬럼에 함수나 수식을 적용한 값으로 만들며, 클러스터드 인덱스는 데이터가 인덱스 키 순서대로 저장됩니다." },
        { q: "조인 조건에 = 이 아니라 BETWEEN, &gt;, &lt; 같은 비교 연산자를 쓰는 조인은?", o: ["자연 조인", "동등 조인", "비동등 조인", "교차 조인"], a: 2, e: "= 이외의 비교 연산자로 잇는 것은 비동등 조인(Non-Equi Join)입니다. 점수 구간으로 등급을 붙일 때처럼 씁니다. 동등 조인은 = 조건으로, 자연 조인은 이름이 같은 컬럼으로 자동 조인하고, 교차 조인은 조건 없이 모든 조합을 만듭니다." },
        { q: "테이블 A의 번호 열에 1, 2, 3이, 테이블 B의 번호 열에 2, 3, 3, 4가 있다. <code>SELECT * FROM A INNER JOIN B ON A.번호 = B.번호</code>의 결과 행 수는?", o: ["2", "3", "4", "12"], a: 1, e: "내부 조인은 조건이 맞는 짝의 수만큼 행이 나옵니다. 2는 한 번, 3은 B에 두 개가 있어 두 번 짝지어지므로 3행입니다. 겹치는 값의 종류만 세면 2, 조건 없이 모두 짝지으면 12가 됩니다." },
        { q: "상품 테이블의 코드 열에 1, 2, 3이, 단종 테이블의 코드 열에 2, NULL이 있다. <code>SELECT COUNT(*) FROM 상품 WHERE 코드 NOT IN (SELECT 코드 FROM 단종)</code>의 결과는?", o: ["0", "1", "2", "3"], a: 0, e: "NOT IN은 목록의 모든 값과 다른지 비교하는데, NULL과의 비교는 참도 거짓도 아닌 UNKNOWN이라 어떤 행도 조건을 통과하지 못해 0입니다. 안쪽에 WHERE 코드 IS NOT NULL을 넣으면 1과 3의 2건이 나옵니다." },
        { q: "테이블 A의 번호 열에 1, 2, 3이, 테이블 B의 번호 열에 3, 4가 있다. <code>SELECT * FROM A FULL OUTER JOIN B ON A.번호 = B.번호</code>의 결과 행 수는?", o: ["1", "2", "3", "4"], a: 3, e: "완전 외부 조인은 짝이 맞는 3 한 행에, A에만 있는 1과 2, B에만 있는 4를 NULL로 채워 더하므로 4행입니다. 같은 자료로 내부 조인은 1행, 오른쪽 외부 조인은 2행, 왼쪽 외부 조인은 3행입니다." },
        { q: "사원 테이블의 (번호, 관리자)가 (1, NULL), (2, 1), (3, 1), (4, 2)일 때, <code>SELECT COUNT(*) FROM 사원 a JOIN 사원 b ON a.관리자 = b.번호</code>의 결과는?", o: ["3", "4", "6", "16"], a: 0, e: "같은 테이블을 두 번 쓰는 셀프 조인으로, 관리자가 적힌 사원 세 명만 짝을 찾아 3입니다. 관리자가 NULL인 맨 위 사원은 짝이 없어 빠지며, 그 사원까지 나오게 하려면 LEFT JOIN을 씁니다." },
        { q: "사원 4명의 급여가 200, 300, 400, 700일 때, <code>SELECT COUNT(*) FROM 사원 WHERE 급여 &gt; (SELECT AVG(급여) FROM 사원)</code>의 결과는?", o: ["1", "2", "3", "4"], a: 0, e: "안쪽의 평균이 먼저 계산되어 1,600 / 4 = 400입니다. 400보다 큰 급여는 700 하나뿐이라 1입니다. &gt;는 같은 값을 포함하지 않으므로 400인 사원을 세면 2로 틀립니다." },
        { q: "부서 테이블의 코드가 10, 20, 30이고 사원 테이블의 부서코드가 10, 10, 30이다. <code>SELECT COUNT(*) FROM 부서 d WHERE EXISTS (SELECT 1 FROM 사원 s WHERE s.부서코드 = d.코드)</code>의 결과는?", o: ["2", "3", "5", "9"], a: 0, e: "EXISTS는 짝이 있는지만 확인하므로 사원이 여럿이어도 부서는 한 번만 셉니다. 사원이 있는 부서는 10과 30이라 2입니다. 조인으로 세면 부서 10이 두 번 나와 3이 됩니다." },
        { q: "집합 연산자에 대한 설명으로 옳지 않은 것은?", o: ["UNION은 합친 결과에서 중복된 행을 없앤다.", "UNION ALL은 중복된 행도 그대로 둔다.", "두 SELECT의 열 개수는 서로 달라도 된다.", "INTERSECT는 두 결과에 모두 있는 행을 구한다."], a: 2, e: "집합 연산자로 묶는 SELECT들은 열의 개수가 같고 같은 자리의 데이터 타입이 서로 맞아야 합니다. 열 이름은 달라도 되며 보통 첫 번째 SELECT의 이름으로 나옵니다." },
        { q: "인덱스에 대한 설명으로 옳은 것을 모두 고른 것은?<ul class=\"sts\"><li>ㄱ. 값의 종류가 적은 열일수록 B-Tree 인덱스의 효과가 크다.</li><li>ㄴ. 검색 속도를 높이려고 따로 만드는 구조이다.</li><li>ㄷ. 인덱스를 만들면 데이터의 삽입과 삭제도 빨라진다.</li><li>ㄹ. 클러스터드 인덱스는 테이블마다 하나만 둘 수 있다.</li></ul>", o: ["ㄴ, ㄹ", "ㄷ, ㄹ", "ㄱ, ㄴ, ㄷ", "ㄱ, ㄴ, ㄹ"], a: 0, e: "데이터를 넣고 지울 때마다 인덱스도 고쳐야 하므로 삽입과 삭제는 오히려 느려집니다. B-Tree 인덱스는 값의 종류가 많아 골라내는 비율이 낮은 열에 알맞고, 성별처럼 종류가 적은 열에는 비트맵 인덱스가 낫습니다." },
        { q: "다음은 다중 행 비교 연산자에 대한 설명이다. ㉠, ㉡에 들어갈 말로 옳은 것은?<p class=\"fill\"><code>급여 &gt; ANY (서브쿼리)</code>는 결과의 <b>㉠</b>보다 크면 참이고, <code>급여 &gt; ALL (서브쿼리)</code>는 결과의 <b>㉡</b>보다 크면 참이다.</p>", o: ["㉠ 최솟값, ㉡ 중앙값", "㉠ 최솟값, ㉡ 최댓값", "㉠ 평균값, ㉡ 최댓값", "㉠ 평균값, ㉡ 중앙값"], a: 1, e: "ANY는 하나라도 만족하면 되므로 가장 작은 값보다 크기만 하면 되고, ALL은 모두 만족해야 하므로 가장 큰 값보다 커야 합니다. 평균값이나 중앙값과 비교하려면 AVG 같은 집계 함수를 따로 써야 합니다." }
      ] }
  ] },
  // ============================================================ 3. 논리 데이터베이스 설계
  { no: 3, title: '논리 데이터베이스 설계', subs: [
    { no: 1, title: '관계데이터베이스 모델', topics: ['관계 데이터 모델', '관계데이터언어(관계대수, 관계해석)', '시스템카탈로그와 뷰'],
      lead: '릴레이션의 구조와 특징, 키, 관계대수 연산 기호, 관계해석을 정리합니다.',
      html: R`
<h2>관계 데이터 모델</h2>
<h3>릴레이션 구조</h3>
<table>
<tr><th>용어</th><th>설명</th></tr>
<tr><td>릴레이션(Relation)</td><td>데이터를 표(테이블) 형태로 표현. 릴레이션 스키마 + 릴레이션 인스턴스</td></tr>
<tr><td>튜플(Tuple)</td><td>릴레이션의 각 행. 튜플의 수 = <b>카디널리티</b>(기수)</td></tr>
<tr><td>속성(Attribute)</td><td>데이터베이스를 구성하는 가장 작은 논리적 단위, 열. 속성의 수 = <b>디그리</b>(차수)</td></tr>
<tr><td>도메인(Domain)</td><td>하나의 속성이 취할 수 있는 같은 타입의 <b>원자값들의 집합</b></td></tr>
<tr><td>릴레이션 스키마</td><td>릴레이션의 구조(이름 + 속성 이름). 정적, <b>내포</b>(Intension)</td></tr>
<tr><td>릴레이션 인스턴스</td><td>어느 시점의 실제 튜플 집합. 동적, <b>외연</b>(Extension)</td></tr>
</table>
<h3>릴레이션의 특징</h3>
<ul>
<li>한 릴레이션에 포함된 튜플은 모두 상이(<b>중복 튜플 없음</b>)</li>
<li>튜플 사이에는 <b>순서가 없음</b></li>
<li>튜플들의 삽입·삭제 등으로 시간에 따라 변함</li>
<li>속성 간에는 <b>순서가 중요하지 않음</b></li>
<li>속성의 명칭은 유일해야 하지만 속성 값은 동일할 수 있음</li>
<li>속성 값은 논리적으로 더 이상 쪼갤 수 없는 <b>원자값</b></li>
<li>튜플을 유일하게 식별하기 위해 속성들의 부분집합을 키로 설정</li>
</ul>
<h3>키(Key)의 종류</h3>
<table>
<tr><th>키</th><th>설명</th></tr>
<tr><td><mark>후보키</mark>(Candidate Key)</td><td>튜플을 유일하게 식별하는 속성(집합). <b>유일성과 최소성</b>을 모두 만족</td></tr>
<tr><td><mark>기본키</mark>(Primary Key)</td><td>후보키 중 선택한 주키. NULL 불가, 중복 불가</td></tr>
<tr><td><mark>대체키</mark>(Alternate Key)</td><td>후보키 중 기본키를 제외한 나머지(보조키)</td></tr>
<tr><td><mark>슈퍼키</mark>(Super Key)</td><td>한 릴레이션 내 속성들의 집합으로 구성된 키. <b>유일성은 만족하지만 최소성은 만족하지 않음</b></td></tr>
<tr><td><mark>외래키</mark>(Foreign Key)</td><td>다른 릴레이션의 기본키를 참조하는 속성. 참조 무결성</td></tr>
</table>
<div class="memo"><strong>유일성 vs 최소성</strong>유일성: 하나의 키값으로 튜플 하나만 식별 / 최소성: 키를 구성하는 속성 중 하나라도 빼면 유일성이 깨짐. 후보키 = 유일성+최소성, 슈퍼키 = 유일성만</div>
<h3>무결성 제약 조건</h3>
<ul>
<li><mark>개체 무결성</mark>: 기본키를 구성하는 속성은 <b>NULL 값이나 중복 값</b>을 가질 수 없음</li>
<li><mark>참조 무결성</mark>: 외래키 값은 NULL이거나 참조 릴레이션의 기본키 값과 동일해야 함</li>
<li><mark>도메인 무결성</mark>: 속성 값은 정의된 도메인에 속한 값이어야 함</li>
<li>사용자 정의 무결성, NULL 무결성, 고유(Unique) 무결성, 키 무결성(한 릴레이션에 최소 하나의 키)</li>
</ul>

<h2>관계데이터언어(관계대수, 관계해석)</h2>
<h3>관계대수 — 절차적 언어</h3>
<p>원하는 정보와 그 정보를 <b>어떻게 유도하는지</b>를 기술하는 절차적 언어입니다. 피연산자와 결과가 모두 릴레이션입니다.</p>
<table>
<tr><th>구분</th><th>연산</th><th>기호</th><th>설명</th></tr>
<tr><td rowspan="4">순수 관계 연산자</td><td><mark>Select</mark></td><td>σ (시그마)</td><td>조건을 만족하는 <b>튜플(행)</b> 선택 — 수평 연산</td></tr>
<tr><td><mark>Project</mark></td><td>π (파이)</td><td>지정한 <b>속성(열)</b>만 추출, 중복 제거 — 수직 연산</td></tr>
<tr><td><mark>Join</mark></td><td>⋈</td><td>공통 속성으로 두 릴레이션 결합</td></tr>
<tr><td><mark>Division</mark></td><td>÷</td><td>R÷S: S의 모든 튜플과 관련 있는 R의 튜플 반환</td></tr>
<tr><td rowspan="4">일반 집합 연산자</td><td>합집합</td><td>∪</td><td>카디널리티 ≤ |R| + |S|</td></tr>
<tr><td>교집합</td><td>∩</td><td>카디널리티 ≤ min(|R|, |S|)</td></tr>
<tr><td>차집합</td><td>−</td><td>카디널리티 ≤ |R|</td></tr>
<tr><td>교차곱(카티션 프로덕트)</td><td>×</td><td>차수 = R차수 + S차수, 카디널리티 = R카디널리티 × S카디널리티</td></tr>
</table>
<p>예: <code>σ<sub>학년=3</sub>(학생)</code> → 3학년 학생 튜플 / <code>π<sub>이름</sub>(학생)</code> → 이름 열만</p>
<p>합집합·교집합·차집합은 두 릴레이션이 <b>합병 가능</b>(Union-Compatible: 속성 수와 도메인이 같음)해야 합니다.</p>
<p>확장 연산: 세미 조인(⋉), 외부 조인(⟗), 자연 조인(속성 중복 제거), 세타 조인(θ: =, ≠, &lt;, &gt; 등).</p>
<h3>관계해석 — 비절차적 언어</h3>
<p>원하는 정보가 <b>무엇인지만</b> 정의하는 비절차적 언어입니다. 코드(E. F. Codd)가 수학의 <b>프레디킷 해석(Predicate Calculus)</b>에 기반해 제안했습니다. 튜플 관계해석과 도메인 관계해석이 있으며, 관계대수와 관계해석은 표현 능력이 동등합니다.</p>
<table>
<tr><th>구분</th><th>기호</th><th>의미</th></tr>
<tr><td rowspan="5">연산자</td><td>∨</td><td>OR</td></tr>
<tr><td>∧</td><td>AND</td></tr>
<tr><td>¬</td><td>NOT</td></tr>
<tr><td>→</td><td>조건(implies)</td></tr>
<tr><td>∈</td><td>원소</td></tr>
<tr><td rowspan="2">정량자</td><td>∀</td><td>전칭 정량자: 모든 것에 대해 (for all)</td></tr>
<tr><td>∃</td><td>존재 정량자: 어느 것 하나라도 존재 (there exists)</td></tr>
</table>
<div class="trap"><strong>함정</strong>관계대수 = 절차적(어떻게), 관계해석 = 비절차적(무엇을). σ는 행(튜플), π는 열(속성).</div>

<h2>시스템카탈로그와 뷰</h2>
<p><mark>시스템 카탈로그</mark>는 시스템 그 자체에 관련된 다양한 객체(테이블, 뷰, 인덱스, 사용자, 권한, 제약 조건 등)에 관한 정보를 포함하는 시스템 데이터베이스입니다. 카탈로그에 저장된 정보를 <b>메타데이터</b>라고 합니다. (2.1 데이터 사전 참고)</p>
<ul>
<li>카탈로그 자체도 시스템 테이블로 구성되어 일반 이용자도 SQL로 <b>검색</b>할 수 있음</li>
<li>INSERT, DELETE, UPDATE로 직접 갱신 불가. DBMS가 스스로 생성·유지</li>
<li>분산 시스템에서는 위치 투명성·중복 투명성을 위해 추가 정보 포함</li>
<li>카탈로그 관련 요소: 시스템 카탈로그, 데이터 디렉터리, 질의 최적화기(Query Optimizer: 카탈로그 통계를 이용해 효율적 실행 계획 수립), 트랜잭션 처리기</li>
</ul>
<h3>뷰와 카탈로그</h3>
<p>뷰는 정의(SELECT 문)만 시스템 카탈로그에 저장되고, 사용될 때 기본 테이블로부터 유도됩니다. 뷰에 대한 질의는 카탈로그의 뷰 정의를 이용해 기본 테이블에 대한 질의로 변환되어 실행됩니다. (뷰의 특징·장단점은 2.2 고급 SQL 작성 참고)</p>
`,
      quiz: [
        { q: '릴레이션의 특징으로 옳지 않은 것은?', o: ['튜플 사이에는 순서가 없다.', '모든 튜플은 서로 다르다.', '속성 값은 원자값이다.', '속성 간에는 반드시 순서가 있다.'], a: 3, e: "릴레이션에서는 튜플의 순서도 속성의 순서도 의미가 없습니다. 속성은 순서가 아니라 이름으로 구분하며, 튜플은 모두 서로 다르고 속성 값은 더 나눌 수 없는 원자값이어야 합니다." },
        { q: '유일성은 만족하지만 최소성은 만족하지 않는 키는?', o: ['후보키', '기본키', '슈퍼키', '대체키'], a: 2, e: '튜플을 구별할 수는 있지만 불필요한 속성까지 들어 있을 수 있는 키가 슈퍼키입니다. 후보키는 유일성과 최소성을 모두 만족하고, 기본키와 대체키는 그 후보키 가운데 하나입니다.' },
        { q: '기본키를 구성하는 속성은 NULL 값이나 중복 값을 가질 수 없다는 제약 조건은?', o: ['개체 무결성', '참조 무결성', '도메인 무결성', '키 무결성'], a: 0, e: '기본키는 튜플을 구별하는 값이므로 NULL이나 중복이 있으면 안 된다는 것이 개체 무결성입니다. 참조 무결성은 외래키가 NULL이거나 참조하는 릴레이션의 기본키 값이어야 한다는 것, 도메인 무결성은 값이 정해진 범위 안에 있어야 한다는 것입니다.' },
        { q: '관계대수 연산에서 릴레이션의 속성(열)을 추출하는 연산의 기호는?', o: ['σ', 'π', '⋈', '÷'], a: 1, e: "π(프로젝트)는 필요한 열만, σ(셀렉트)는 조건에 맞는 행만 뽑습니다. ⋈(조인)은 공통 속성으로 두 릴레이션을 연결하고, ÷(디비전)은 상대의 모든 값을 가진 것을 찾습니다." },
        { q: '관계해석에 대한 설명으로 옳은 것은?', o: ['절차적 언어이다.', '프레디킷 해석에 기반한 비절차적 언어이다.', '관계대수보다 표현 능력이 떨어진다.', 'σ, π 같은 연산자를 사용한다.'], a: 1, e: "관계해석은 무엇을 원하는지만 적는 비절차적 언어로 프레디킷 해석에 기반합니다. σ, π 같은 연산자로 과정을 적는 것은 관계대수이며, 두 언어의 표현 능력은 동등합니다." },
        { q: '관계해석에서 "모든 것에 대하여"를 의미하는 전칭 정량자 기호는?', o: ['∃', '∀', '∈', '¬'], a: 1, e: "∀는 '모든 것에 대하여'(for all)를 뜻하는 전칭 정량자이고, ∃는 '하나라도 존재한다'(there exists)를 뜻하는 존재 정량자입니다. ∈는 원소임을, ¬는 부정을 나타냅니다." },
        { q: '차수가 3이고 카디널리티가 4인 릴레이션 R과, 차수가 2이고 카디널리티가 5인 릴레이션 S의 카티션 프로덕트 결과의 차수와 카디널리티는?', o: ['차수 5, 카디널리티 20', '차수 6, 카디널리티 9', '차수 5, 카디널리티 9', '차수 6, 카디널리티 20'], a: 0, e: "카티션 프로덕트는 모든 튜플을 서로 짝짓습니다. 열은 나란히 붙으므로 차수는 더해서 3 + 2 = 5, 행은 짝의 수만큼 생기므로 카디널리티는 곱해서 4 × 5 = 20입니다." },
        { type: 'short', q: '관계대수 연산 중 R÷S로 표기하며, S의 모든 튜플과 관련 있는 R의 튜플을 반환하는 연산은? (영문)', ans: ['Division', 'DIVISION', '디비전'], e: 'S의 모든 튜플과 짝을 이루는 R의 튜플만 남기는 연산이 Division(÷)입니다. \'모든 과목을 수강한 학생\'처럼 \'모두\'가 들어가는 조건을 찾을 때 씁니다. 공통 속성으로 두 릴레이션을 잇는 것은 Join(⋈), 열만 뽑는 것은 Project(π)입니다.' },
        { q: "도메인(Domain)에 대한 설명으로 옳은 것은?", o: ["릴레이션의 이름과 속성 이름의 집합", "한 속성이 가질 수 있는 원자값들의 집합", "릴레이션의 속성 수", "릴레이션의 튜플 수"], a: 1, e: "튜플 수 = 카디널리티, 속성 수 = 차수, 이름과 속성의 집합 = 스키마." },
        { q: "관계대수 식 σ<sub>A&gt;10</sub>(R)의 의미로 옳은 것은?", o: ["R에서 A 속성의 값만 모아 추출한다.", "R과 A를 조인한다.", "R에서 A가 10보다 큰 튜플을 선택한다.", "R의 튜플 수를 센다."], a: 2, e: "σ(셀렉트)는 조건을 만족하는 튜플(행)을 고르므로 A가 10보다 큰 행을 뽑습니다. 특정 속성의 값만 뽑는 것은 π(프로젝트), 두 릴레이션을 연결하는 것은 ⋈(조인)입니다." },
        { q: "관계대수의 순수 관계 연산자가 아닌 것은?", o: ["프로젝트(π)", "합집합(∪)", "셀렉트(σ)", "디비전(÷)"], a: 1, e: "순수 관계 연산자: σ, π, ⋈, ÷ / 일반 집합 연산자: ∪, ∩, −, ×. 합집합은 구조가 같은 두 릴레이션의 튜플을 합치는 일반 집합 연산자입니다." },
        { q: "참조 무결성에 대한 설명으로 옳은 것은?", o: ["속성 값은 그 속성에 정의된 도메인에 속한 값이어야 한다.", "기본키는 NULL이나 중복 값을 가질 수 없다.", "모든 튜플은 서로 달라야 한다.", "외래키 값은 NULL이거나 참조하는 기본키 값이어야 한다."], a: 3, e: "참조 무결성은 외래키가 NULL이거나 참조하는 릴레이션에 실제로 있는 기본키 값이어야 한다는 것입니다. 기본키가 NULL이나 중복일 수 없는 것은 개체 무결성, 값의 범위는 도메인 무결성입니다." },
        { q: "관계대수에서 두 릴레이션의 공통 속성을 기준으로 튜플을 연결하는 조인(Join) 연산의 기호는?", o: ["π", "÷", "σ", "⋈"], a: 3, e: "⋈(조인)은 공통 속성의 값이 맞는 튜플끼리 연결합니다. π(프로젝트)는 열, σ(셀렉트)는 행을 뽑고, ÷(디비전)은 상대 릴레이션의 모든 값을 가진 튜플을 구합니다." },
        { q: "하나의 릴레이션을 구성하는 속성(열)의 수를 뜻하는 용어는?", o: ["카디널리티(Cardinality)", "도메인(Domain)", "차수(Degree)", "튜플(Tuple)"], a: 2, e: "속성(열)의 수는 차수, 튜플(행)의 수는 카디널리티입니다. 도메인은 한 속성이 가질 수 있는 값의 집합이고, 튜플은 릴레이션의 행 하나를 가리킵니다." },
        { q: "R = {1, 2, 3, 4}, S = {3, 4, 5}일 때 관계대수의 차집합 R − S의 결과는?", o: ["{1, 2}", "{5}", "{3, 4}", "{1, 2, 5}"], a: 0, e: "차집합은 R에는 있고 S에는 없는 튜플입니다. {5}는 S − R, {3, 4}는 교집합입니다." },
        { q: "어느 한 시점에 릴레이션에 들어 있는 튜플들의 집합을 뜻하는 용어는?", o: ["릴레이션 스키마", "도메인", "시스템 카탈로그", "릴레이션 인스턴스"], a: 3, e: "릴레이션 스키마는 릴레이션의 이름과 속성으로 이루어진 틀(구조)로 잘 변하지 않고, 인스턴스는 삽입·삭제·갱신에 따라 계속 바뀝니다. 도메인은 속성이 가질 수 있는 값의 범위, 시스템 카탈로그는 DB 객체의 정보를 담은 사전입니다." },
        { q: "릴레이션의 구조를 나타내며 내포(Intension)라고도 하는, 시간에 따라 거의 변하지 않는 것은?", o: ["릴레이션 인스턴스", "카디널리티", "릴레이션 스키마", "튜플 집합"], a: 2, e: "릴레이션 스키마는 릴레이션의 이름과 속성 이름으로 이루어진 정적인 구조로 내포라고도 합니다. 릴레이션 인스턴스는 어느 시점의 실제 튜플 집합으로 동적이며 외연(Extension)이라고 합니다." },
        { q: "키를 구성하는 속성 중 하나라도 빼면 튜플을 유일하게 식별할 수 없게 되는 성질은?", o: ["유일성", "최소성", "참조성", "종속성"], a: 1, e: "꼭 필요한 속성만으로 이루어진 성질이 최소성입니다. 유일성은 하나의 키값으로 튜플 하나만 식별하는 성질입니다. 후보키는 둘 다 만족하고, 슈퍼키는 유일성만 만족합니다." },
        { q: "관계형 데이터베이스의 키에 대한 설명으로 옳지 않은 것은?", o: ["후보키는 유일성과 최소성을 모두 만족한다.", "기본키는 후보키 가운데 골라 정한다.", "슈퍼키는 유일성을 만족하지 않아도 된다.", "외래키는 다른 릴레이션의 기본키를 참조할 수 있다."], a: 2, e: "슈퍼키는 튜플을 유일하게 구별하는 유일성은 반드시 만족하고, 최소성은 만족하지 않아도 되는 키입니다. 여기에 최소성까지 갖추면 후보키가 됩니다." },
        { q: "릴레이션의 특징에 대한 설명으로 옳은 것을 모두 고른 것은?<ul class=\"sts\"><li>ㄱ. 한 릴레이션에 똑같은 튜플이 둘 있을 수 없다.</li><li>ㄴ. 차수는 속성의 수, 카디널리티는 튜플의 수이다.</li><li>ㄷ. 튜플은 반드시 정해진 순서대로 놓여야 한다.</li><li>ㄹ. 속성의 값은 더 쪼갤 수 없는 원자값이다.</li></ul>", o: ["ㄱ, ㄴ", "ㄱ, ㄴ, ㄹ", "ㄱ, ㄷ, ㄹ", "ㄴ, ㄷ, ㄹ"], a: 1, e: "릴레이션은 튜플의 집합이므로 튜플 사이에도, 속성 사이에도 정해진 순서가 없습니다. 특정한 순서로 보고 싶으면 조회할 때 ORDER BY로 정렬합니다." },
        { q: "다음은 관계대수에 대한 설명이다. ㉠, ㉡에 들어갈 말로 옳은 것은?<p class=\"fill\">관계대수는 원하는 결과를 얻는 과정을 적는 <b>㉠</b> 언어이며, 조건에 맞는 튜플을 고르는 연산의 기호는 <b>㉡</b>이다.</p>", o: ["㉠ 절차적, ㉡ π", "㉠ 비절차적, ㉡ σ", "㉠ 절차적, ㉡ σ", "㉠ 비절차적, ㉡ π"], a: 2, e: "관계대수는 어떻게 구할지를 적는 절차적 언어이고, 관계해석은 무엇을 구할지만 적는 비절차적 언어입니다. σ(셀렉트)는 행을, π(프로젝트)는 열을 고릅니다." }
      ] },
    { no: 2, title: '데이터모델링 및 설계', topics: ['데이터모델 개념', '개체-관계(E-R)모델', '논리적 데이터모델링', '데이터베이스 정규화', '논리 데이터모델 품질검증'],
      lead: '데이터베이스 설계 단계, E-R 모델, 정규화(1NF~5NF)와 이상 현상, 함수적 종속을 정리합니다. 필기·실기 모두 단골입니다.',
      html: R`
<h2>데이터모델 개념</h2>
<p>데이터 모델은 현실 세계의 정보를 컴퓨터에 표현하기 위해 단순화·추상화한 개념적 모형입니다.</p>
<h3>데이터 모델의 구성 요소</h3>
<ul>
<li><mark>구조</mark>(Structure): 개체 타입들 간의 관계, 데이터 구조 및 정적 성질</li>
<li><mark>연산</mark>(Operation): 데이터베이스에 저장된 실제 데이터를 처리하는 작업에 대한 명세, 조작 도구</li>
<li><mark>제약 조건</mark>(Constraint): 저장될 수 있는 실제 데이터의 논리적 제약</li>
</ul>
<h3>데이터 모델의 종류</h3>
<ul>
<li><b>개념적 데이터 모델</b>: 현실 세계를 사람이 이해할 수 있는 정보 구조로 표현(E-R 모델)</li>
<li><b>논리적 데이터 모델</b>: 개념 구조를 특정 DBMS가 처리할 수 있는 구조로 표현. <b>관계형</b>(테이블), <b>계층형</b>(트리, 1:N), <b>네트워크형</b>(그래프, CODASYL, N:M 표현 가능), 객체지향형</li>
<li><b>물리적 데이터 모델</b>: 실제 저장 구조(테이블스페이스, 인덱스, 파티션)</li>
</ul>
<h3>데이터베이스 설계 단계</h3>
<p><mark>요구 조건 분석 → 개념적 설계 → 논리적 설계 → 물리적 설계 → 구현</mark></p>
<table>
<tr><th>단계</th><th>내용</th></tr>
<tr><td>요구 조건 분석</td><td>사용자 요구 수집, 요구 조건 명세서 작성</td></tr>
<tr><td>개념적 설계</td><td>정보 모델링·개념화. <b>E-R 다이어그램</b> 작성, 트랜잭션 모델링, DBMS에 독립적인 개념 스키마</td></tr>
<tr><td>논리적 설계</td><td>데이터 모델링. 특정 DBMS의 논리적 자료 구조로 변환(테이블 설계), <b>정규화</b>, 트랜잭션 인터페이스 설계, 논리 스키마</td></tr>
<tr><td>물리적 설계</td><td>데이터 구조화. 저장 레코드 양식, 접근 경로(인덱스), 저장 구조, 레코드 집중(클러스터링) 설계. 성능 고려(응답 시간, 저장 공간 효율, 트랜잭션 처리량)</td></tr>
<tr><td>구현</td><td>DDL로 스키마 작성, 데이터베이스 생성</td></tr>
</table>
<h3>스키마 3단계 (ANSI/SPARC)</h3>
<ul>
<li><b>외부 스키마</b>: 사용자·응용 프로그래머 관점의 논리적 구조(서브 스키마, 여러 개)</li>
<li><b>개념 스키마</b>: 조직 전체 관점의 통합된 논리 구조(하나), DBA가 작성. 개체 간 관계, 제약 조건, 접근 권한, 보안 정책</li>
<li><b>내부 스키마</b>: 물리적 저장 장치 관점(레코드 형식, 인덱스, 저장 순서)</li>
<li>논리적 독립성(개념 스키마가 바뀌어도 외부 스키마 영향 없음), 물리적 독립성(내부 스키마가 바뀌어도 개념 스키마 영향 없음)</li>
</ul>

<h2>개체-관계(E-R)모델</h2>
<p>1976년 <b>피터 첸</b>(Peter Chen)이 제안한 개념적 데이터 모델. 개체 타입과 이들 간의 관계 타입으로 현실 세계를 개념적으로 표현합니다.</p>
<h3>E-R 다이어그램 기호 (피터 첸 표기법)</h3>
<table>
<tr><th>기호</th><th>의미</th></tr>
<tr><td>사각형</td><td><mark>개체</mark>(Entity) 타입</td></tr>
<tr><td>마름모</td><td><mark>관계</mark>(Relationship) 타입</td></tr>
<tr><td>타원</td><td><mark>속성</mark>(Attribute)</td></tr>
<tr><td>밑줄 타원</td><td>기본키 속성</td></tr>
<tr><td>이중 타원</td><td>다중값 속성(복합 속성)</td></tr>
<tr><td>점선 타원</td><td>유도 속성</td></tr>
<tr><td>이중 사각형</td><td>약한 개체 타입</td></tr>
<tr><td>이중 마름모</td><td>식별 관계 타입</td></tr>
<tr><td>선, 링크</td><td>개체 타입과 속성 연결</td></tr>
</table>
<h3>관계 유형(카디널리티)</h3>
<p>1:1(일대일), 1:N(일대다), N:M(다대다). 관계형 모델로 변환 시 <b>N:M 관계는 별도의 관계 테이블</b>(교차 엔터티)로 만듭니다.</p>
<h3>정보공학 표기법(IE, 까마귀발)</h3>
<p>관계선 끝에 | (하나), ○ (선택, 0), 까마귀발 (다수) 기호로 관계 차수와 선택성을 표현합니다.</p>
<div class="figs">
<figure><svg class="fig" viewBox="0 0 180 46" width="180" role="img" aria-label="일대일 관계: 양쪽 끝에 세로 막대">
<rect class="n" x="2" y="9" width="54" height="28" rx="4"/>
<text x="29.0" y="27.5" text-anchor="middle">사원</text>
<rect class="n" x="124" y="9" width="54" height="28" rx="4"/>
<text x="151.0" y="27.5" text-anchor="middle">사원증</text>
<line class="l" x1="56" y1="23" x2="124" y2="23"/>
<line class="l" x1="64" y1="16" x2="64" y2="30"/>
<line class="l" x1="116" y1="16" x2="116" y2="30"/>
</svg><figcaption><b>1:1</b>: 양쪽 끝이 막대(하나)</figcaption></figure>
<figure><svg class="fig" viewBox="0 0 180 46" width="180" role="img" aria-label="일대다 관계: 학과 쪽은 세로 막대, 학생 쪽은 까마귀발">
<rect class="n" x="2" y="9" width="54" height="28" rx="4"/>
<text x="29.0" y="27.5" text-anchor="middle">학과</text>
<rect class="n" x="124" y="9" width="54" height="28" rx="4"/>
<text x="151.0" y="27.5" text-anchor="middle">학생</text>
<line class="l" x1="56" y1="23" x2="124" y2="23"/>
<line class="l" x1="64" y1="16" x2="64" y2="30"/>
<path class="l" d="M112 23L124 14M112 23L124 32"/>
</svg><figcaption><b>1:N</b>: 여럿인 쪽 끝이 까마귀발</figcaption></figure>
<figure><svg class="fig" viewBox="0 0 180 46" width="180" role="img" aria-label="다대다 관계: 양쪽 끝이 모두 까마귀발">
<rect class="n" x="2" y="9" width="54" height="28" rx="4"/>
<text x="29.0" y="27.5" text-anchor="middle">학생</text>
<rect class="n" x="124" y="9" width="54" height="28" rx="4"/>
<text x="151.0" y="27.5" text-anchor="middle">과목</text>
<line class="l" x1="56" y1="23" x2="124" y2="23"/>
<path class="l" d="M68 23L56 14M68 23L56 32"/>
<path class="l" d="M112 23L124 14M112 23L124 32"/>
</svg><figcaption><b>N:M</b>: 양쪽이 까마귀발. 교차 엔터티로 나눔</figcaption></figure>
<figure><svg class="fig" viewBox="0 0 180 46" width="180" role="img" aria-label="선택 관계: 주문 쪽 까마귀발 앞에 동그라미">
<rect class="n" x="2" y="9" width="54" height="28" rx="4"/>
<text x="29.0" y="27.5" text-anchor="middle">고객</text>
<rect class="n" x="124" y="9" width="54" height="28" rx="4"/>
<text x="151.0" y="27.5" text-anchor="middle">주문</text>
<line class="l" x1="56" y1="23" x2="124" y2="23"/>
<line class="l" x1="64" y1="16" x2="64" y2="30"/>
<path class="l" d="M112 23L124 14M112 23L124 32"/>
<circle class="n" cx="107" cy="23" r="4.5"/>
</svg><figcaption><b>○ + 까마귀발</b>: 없을 수도 있음(0개 이상)</figcaption></figure>
</div>
<h3>속성의 종류</h3>
<ul>
<li>단일 값 속성 / 다중 값 속성(전화번호 여러 개)</li>
<li>단순 속성 / 복합 속성(주소 → 시, 구, 동)</li>
<li>유도 속성(생년월일로 계산되는 나이) / 저장 속성</li>
<li>특성에 따른 분류: 기본 속성, 설계 속성, 파생 속성</li>
</ul>

<h2>논리적 데이터모델링</h2>
<p>개념적 모델(E-R)을 특정 DBMS가 처리할 수 있는 논리적 구조(관계형이면 테이블)로 변환하는 단계입니다.</p>
<h3>E-R 모델 → 관계 모델 변환 규칙</h3>
<ul>
<li>개체 → 테이블, 속성 → 컬럼, 식별자 → 기본키</li>
<li>1:1 관계 → 한쪽의 기본키를 다른 쪽에 외래키로</li>
<li>1:N 관계 → 1쪽의 기본키를 N쪽의 외래키로</li>
<li>N:M 관계 → 새 테이블을 만들고 양쪽 기본키를 외래키(합쳐서 기본키)로</li>
<li>다중값 속성 → 별도 테이블</li>
</ul>
<h3>논리적 모델링 활동</h3>
<p>엔터티·속성·관계 정의, 식별자 확정, 정규화, M:N 관계 해소, 참조 무결성 규칙 정의, 이력 관리 정의.</p>
<h3>식별 관계 vs 비식별 관계</h3>
<ul>
<li><b>식별 관계</b>: 부모의 기본키가 자식의 기본키 일부가 됨(실선)</li>
<li><b>비식별 관계</b>: 부모의 기본키가 자식의 일반 속성(외래키)이 됨(점선)</li>
</ul>

<h2>데이터베이스 정규화</h2>
<p><mark>정규화</mark>는 테이블의 속성들이 상호 종속적인 관계를 갖는 특성을 이용해, 테이블을 무손실 분해하는 과정입니다. 목적: <b>데이터 중복 최소화, 이상(Anomaly) 현상 방지</b>, 데이터 구조 안정성, 효과적인 검색 알고리즘.</p>
<h3>이상(Anomaly) 현상</h3>
<ul>
<li><mark>삽입 이상</mark>: 데이터를 삽입할 때 원하지 않는 값들도 함께 삽입해야 하는 현상</li>
<li><mark>삭제 이상</mark>: 한 튜플을 삭제할 때 유지되어야 할 정보까지 연쇄적으로 삭제되는 현상</li>
<li><mark>갱신 이상</mark>: 튜플의 일부 속성만 갱신해 데이터 불일치(모순)가 생기는 현상</li>
</ul>
<h3>함수적 종속</h3>
<p>X → Y: X의 값이 Y의 값을 유일하게 결정(X는 결정자, Y는 종속자).</p>
<ul>
<li><b>완전 함수적 종속</b>: Y가 X 전체에 종속, X의 부분집합에는 종속하지 않음</li>
<li><b>부분 함수적 종속</b>: Y가 X(복합키)의 일부에만 종속</li>
<li><b>이행적 함수적 종속</b>: X → Y, Y → Z 이면 X → Z</li>
</ul>
<h3>정규화 단계</h3>
<table>
<tr><th>정규형</th><th>조건</th></tr>
<tr><td><mark>1NF</mark></td><td>모든 도메인이 <b>원자값</b>만으로 구성 (반복 그룹 제거)</td></tr>
<tr><td><mark>2NF</mark></td><td>1NF + <b>부분 함수적 종속 제거</b> (기본키가 아닌 모든 속성이 기본키에 완전 함수적 종속)</td></tr>
<tr><td><mark>3NF</mark></td><td>2NF + <b>이행적 함수적 종속 제거</b></td></tr>
<tr><td><mark>BCNF</mark></td><td>3NF + <b>결정자이면서 후보키가 아닌 것 제거</b> (모든 결정자가 후보키)</td></tr>
<tr><td><mark>4NF</mark></td><td>BCNF + <b>다치(다중값) 종속 제거</b> (A →→ B)</td></tr>
<tr><td><mark>5NF</mark></td><td>4NF + <b>조인 종속 제거</b> (후보키를 통하지 않는 조인 종속 제거, PJ/NF)</td></tr>
</table>
<div class="memo"><strong>정규화 단계 암기</strong><span class="mnemo">도부이결다조</span> — 도메인 원자값 → 부분 종속 제거 → 이행 종속 제거 → 결정자=후보키 → 다치 종속 제거 → 조인 종속 제거</div>
<svg class="fig" viewBox="0 0 250 242" width="250" role="img" aria-label="정규화 순서: 비정규형에서 원자값만 남기면 1NF, 부분 함수적 종속을 없애면 2NF, 이행적 함수적 종속을 없애면 3NF, 후보키가 아닌 결정자를 없애면 BCNF">
<rect class="n" x="4" y="2" width="74" height="28" rx="4"/>
<text x="41.0" y="20.5" text-anchor="middle">비정규형</text>
<line class="l" x1="41" y1="30" x2="41" y2="44"/><path class="k" d="M41 53L36.5 44L45.5 44Z"/>
<text x="54" y="46" text-anchor="start">원자값만 남김(반복 그룹 제거)</text>
<rect class="n" x="4" y="54" width="74" height="28" rx="4"/>
<text x="41.0" y="72.5" text-anchor="middle">1NF</text>
<line class="l" x1="41" y1="82" x2="41" y2="96"/><path class="k" d="M41 105L36.5 96L45.5 96Z"/>
<text x="54" y="98" text-anchor="start">부분 함수적 종속 제거</text>
<rect class="n" x="4" y="106" width="74" height="28" rx="4"/>
<text x="41.0" y="124.5" text-anchor="middle">2NF</text>
<line class="l" x1="41" y1="134" x2="41" y2="148"/><path class="k" d="M41 157L36.5 148L45.5 148Z"/>
<text x="54" y="150" text-anchor="start">이행적 함수적 종속 제거</text>
<rect class="n" x="4" y="158" width="74" height="28" rx="4"/>
<text x="41.0" y="176.5" text-anchor="middle">3NF</text>
<line class="l" x1="41" y1="186" x2="41" y2="200"/><path class="k" d="M41 209L36.5 200L45.5 200Z"/>
<text x="54" y="202" text-anchor="start">후보키가 아닌 결정자 제거</text>
<rect class="n" x="4" y="210" width="74" height="28" rx="4"/>
<text x="41.0" y="228.5" text-anchor="middle">BCNF</text>
</svg>
<div class="trap"><strong>함정</strong><b>부분</b> 종속 제거가 2NF, <b>이행</b> 종속 제거가 3NF입니다. 둘을 바꾼 보기가 자주 나옵니다. 정규화는 개념적·물리적 설계가 아니라 <b>논리적 설계</b> 단계에서 합니다. 개념 스키마가 바뀌어도 외부 스키마에 영향이 없으면 <b>논리적</b> 독립성, 내부 스키마가 바뀌어도 개념 스키마에 영향이 없으면 <b>물리적</b> 독립성입니다.</div>
<h4>예: 2NF 위반</h4>
<p>수강(<u>학번</u>, <u>과목코드</u>, 성적, 학생이름) — 학생이름은 학번에만 종속(부분 종속) → 수강(<u>학번</u>, <u>과목코드</u>, 성적) + 학생(<u>학번</u>, 학생이름)으로 분해.</p>
<h4>예: 3NF 위반</h4>
<p>학생(<u>학번</u>, 학과코드, 학과명) — 학번 → 학과코드 → 학과명 (이행 종속) → 학생(<u>학번</u>, 학과코드) + 학과(<u>학과코드</u>, 학과명)로 분해.</p>
<h3>정규화 원칙</h3>
<p>정보의 무손실(분해 후 조인하면 원래대로), 분리의 원칙(독립적 관계는 별개 릴레이션으로), 데이터 중복성 감소.</p>

<h2>논리 데이터모델 품질검증</h2>
<p>작성된 논리 데이터 모델이 요구사항을 정확히 반영하고 표준을 지켰는지 검증합니다.</p>
<h3>논리 데이터 모델 품질 기준</h3>
<table>
<tr><th>기준</th><th>설명</th></tr>
<tr><td>정확성</td><td>요구사항이나 업무 규칙, 표기법에 따라 데이터 모델을 정확하게 표현</td></tr>
<tr><td>완전성</td><td>데이터 모델의 구성 요소를 누락 없이 정의하고 요구사항이나 업무 영역을 누락 없이 반영</td></tr>
<tr><td>준거성</td><td>데이터 표준, 표준화 규칙, 법적 요건 등을 준수</td></tr>
<tr><td>최신성</td><td>최근 이슈나 현행 시스템을 반영</td></tr>
<tr><td>일관성</td><td>여러 영역에서 공통으로 사용하는 데이터는 한 번만 정의되고 이를 참조·활용하면서 모델 표현의 일관성 유지</td></tr>
<tr><td>활용성</td><td>작성된 모델과 설명 내용이 이해관계자에게 의미를 충분히 전달하고, 업무 변화 시 설계 변경이 최소화되도록 유연하게 설계</td></tr>
</table>
<h3>검증 항목 예</h3>
<ul>
<li>엔터티: 명명 규칙 준수, 중복 엔터티, 엔터티 정의 명확성, 엔터티 간 관계 누락</li>
<li>속성: 원자값 여부, 도메인 정의, 중복 속성, 파생 속성 처리</li>
<li>식별자: 기본키 적절성, 대체 식별자, 인조 식별자 사용 근거</li>
<li>관계: 관계명, 관계 차수·선택성, 순환 관계, 불필요한 관계</li>
<li>정규화: 3NF까지 정규화 여부, 반정규화 사유</li>
</ul>
`,
      quiz: [
        { q: '데이터베이스 설계 순서로 옳은 것은?', o: ['요구 분석 → 논리적 설계 → 개념적 설계 → 물리적 설계 → 구현', '요구 분석 → 개념적 설계 → 논리적 설계 → 물리적 설계 → 구현', '개념적 설계 → 요구 분석 → 논리적 설계 → 구현 → 물리적 설계', '요구 분석 → 물리적 설계 → 논리적 설계 → 개념적 설계 → 구현'], a: 1, e: "요구사항을 모은 뒤 개념적 설계(E-R 모델) → 논리적 설계(스키마·정규화) → 물리적 설계(저장 구조·인덱스) → 구현 순서로 진행합니다. 점점 특정 DBMS에 가까워진다고 기억합니다." },
        { q: '개념적 설계 단계에서 수행하는 작업은?', o: ['E-R 다이어그램 작성', '저장 레코드 양식 설계', '인덱스 설계', '특정 DBMS의 스키마 작성'], a: 0, e: "개념적 설계에서는 DBMS와 관계없이 E-R 다이어그램을 그립니다. 특정 DBMS에 맞는 스키마 작성은 논리적 설계, 저장 레코드 양식과 인덱스 설계는 물리적 설계에서 합니다." },
        { q: '데이터 모델의 구성 요소가 아닌 것은?', o: ['구조', '연산', '제약 조건', '도메인'], a: 3, e: '데이터 모델의 구성 요소는 구조(Structure), 연산(Operation), 제약 조건(Constraint)입니다. 도메인은 한 속성이 가질 수 있는 값의 집합입니다.' },
        { q: 'E-R 다이어그램에서 관계(Relationship) 타입을 나타내는 기호는?', o: ['사각형', '마름모', '타원', '이중 타원'], a: 1, e: "E-R 다이어그램에서 마름모는 관계, 사각형은 개체, 타원은 속성을 나타냅니다. 이중 타원은 값이 여러 개일 수 있는 다중값 속성을 나타냅니다." },
        { q: '2NF에서 3NF가 되기 위한 조건은?', o: ['원자값이 아닌 도메인 분해', '부분 함수적 종속 제거', '이행적 함수적 종속 제거', '다치 종속 제거'], a: 2, e: '기본키가 아닌 속성을 거쳐 이어지는 이행적 함수적 종속을 제거하면 3NF입니다. 원자값으로 분해하면 1NF, 부분 함수적 종속을 제거하면 2NF, 다치 종속을 제거하면 4NF입니다.' },
        { q: '결정자이면서 후보키가 아닌 것을 제거한 정규형은?', o: ['2NF', '3NF', 'BCNF', '4NF'], a: 2, e: '모든 결정자가 후보키가 되게 하면 BCNF입니다. 3NF까지는 부분·이행적 종속만 없애므로 후보키가 아닌 결정자가 남을 수 있습니다. 2NF는 부분 함수적 종속을, 4NF는 다치 종속을 없앤 것입니다.' },
        { q: '한 튜플을 지울 때 남아 있어야 할 정보까지 함께 없어지는 현상은?', o: ['삽입 이상', '삭제 이상', '갱신 이상', '종속 이상'], a: 1, e: '한 튜플을 지울 때 필요한 정보까지 사라지면 삭제 이상입니다. 삽입 이상은 필요 없는 값까지 함께 넣어야 하는 현상, 갱신 이상은 중복된 값 가운데 일부만 바뀌어 내용이 어긋나는 현상입니다.' },
        { q: 'X → Y이고 Y → Z일 때 X → Z가 성립하는 종속은?', o: ['완전 함수적 종속', '부분 함수적 종속', '이행적 함수적 종속', '다치 종속'], a: 2, e: 'X가 Y를 거쳐 Z를 결정하는 관계가 이행적 함수적 종속이며, 3NF에서 제거합니다. 부분 함수적 종속은 기본키의 일부만으로 결정되는 관계로 2NF에서 제거합니다. 완전 함수적 종속은 기본키 전체가 있어야 결정되는 관계, 다치 종속은 하나의 값이 여러 값의 집합을 결정하는 관계입니다.' },
        { q: 'E-R 모델의 N:M 관계를 관계형 모델로 변환하는 방법으로 옳은 것은?', o: ['한쪽 테이블에 다른 쪽 기본키를 외래키로 추가한다.', '두 테이블을 하나로 합친다.', '별도의 관계 테이블을 만들고 양쪽 기본키를 외래키로 포함한다.', '변환할 수 없다.'], a: 2, e: "N:M 관계는 한쪽에 외래키를 두는 것으로 나타낼 수 없어, 양쪽 기본키를 외래키로 가진 관계(교차) 테이블을 만듭니다. 한쪽에 외래키를 추가하는 것은 1:N 관계의 변환 방법입니다." },
        { q: 'ANSI/SPARC 3단계 스키마 중 조직 전체 관점에서 통합된 데이터베이스 구조를 기술한 것은?', o: ['외부 스키마', '개념 스키마', '내부 스키마', '서브 스키마'], a: 1, e: "개념 스키마는 조직 전체의 관점에서 본 통합 구조로 하나만 있으며 DBA가 관리합니다. 외부 스키마(서브 스키마)는 사용자마다 보는 부분, 내부 스키마는 실제 저장 구조입니다." },
        { type: 'short', q: '정규화 단계 중 다치(다중값) 종속을 제거한 정규형은? (예: 1NF 형식으로)', ans: ['4NF', '제4정규형', '4정규형'], e: 'BCNF를 만족하는 릴레이션에서 다치 종속(한 값에 여러 값이 서로 독립적으로 대응)을 제거하면 4NF입니다. 그다음 조인 종속까지 제거하면 5NF, 이행적 함수 종속을 제거하는 것은 3NF입니다.' },
        { q: "1NF(제1정규형)를 만족하기 위한 조건은?", o: ["부분 함수적 종속이 없어야 한다.", "이행적 함수적 종속이 없어야 한다.", "모든 결정자가 후보키여야 한다.", "모든 속성의 도메인이 원자값이어야 한다."], a: 3, e: "1NF는 모든 속성의 값이 더 나눌 수 없는 원자값이어야 합니다. 한 칸에 전화번호를 여러 개 넣으면 1NF가 아닙니다. 그 뒤로 2NF는 부분 함수 종속, 3NF는 이행 함수 종속을 없애고, BCNF는 모든 결정자가 후보키입니다." },
        { q: "사원(사번, 부서코드, 부서명) 릴레이션의 기본키는 사번이고, 사번 → 부서코드, 부서코드 → 부서명이 성립한다. 이 릴레이션이 만족하는 가장 높은 정규형은?", o: ["1NF", "2NF", "3NF", "BCNF"], a: 1, e: "기본키가 단일 속성이라 부분 함수적 종속이 없어 2NF입니다. 사번 → 부서코드 → 부서명의 이행적 종속이 있어 3NF는 아닙니다(부서 테이블로 분리하면 3NF)." },
        { q: "원하지 않는 다른 데이터까지 함께 입력해야만 원하는 데이터를 새로 넣을 수 있는 현상은?", o: ["삽입 이상", "삭제 이상", "갱신 이상", "중복 이상"], a: 0, e: "이상 현상은 삽입 이상, 삭제 이상, 갱신 이상(일부만 바뀌어 불일치) 세 가지이며, 정규화로 없앱니다." },
        { q: "함수적 종속 X → Y에서 X를 부르는 말은?", o: ["결정자(Determinant)", "종속자(Dependent)", "후보키(Candidate Key)", "외래키(Foreign Key)"], a: 0, e: "X의 값이 Y의 값을 유일하게 결정하면 X → Y로 쓰고, X는 결정자, Y는 종속자입니다. 후보키는 튜플을 유일하게 식별하는 최소한의 속성 집합, 외래키는 다른 릴레이션의 기본키를 참조하는 속성입니다." },
        { q: "완전 함수적 종속에 대한 설명으로 옳은 것은?", o: ["어떤 속성이 기본키 전체에 종속되고, 기본키의 일부에는 종속되지 않는 것", "어떤 속성이 기본키의 일부에만 종속되는 것", "A → B, B → C일 때 A → C가 성립하는 것", "한 속성이 여러 값을 가지는 것"], a: 0, e: "기본키 일부에만 종속되면 부분 함수적 종속(2NF에서 제거), A → B → C는 이행적 함수적 종속(3NF에서 제거)입니다." },
        { q: "릴레이션 R(A, B, C, D)에서 A → B, B → C, C → D가 성립할 때 후보키는?", o: ["A", "B", "D", "(A, B)"], a: 0, e: "A로 B, C, D를 모두 결정할 수 있습니다. (A, B)도 유일성은 있지만 B가 없어도 되므로 최소성을 만족하지 못하는 슈퍼키입니다. B로는 C와 D만 결정할 수 있고, D로는 다른 속성을 결정할 수 없습니다." },
        { q: "E-R 다이어그램(피터 첸 표기법)에서 속성(Attribute)을 나타내는 기호는?", o: ["사각형", "마름모", "화살표", "타원"], a: 3, e: "사각형은 개체 타입, 마름모는 관계 타입, 타원은 속성, 밑줄이 있는 타원은 기본키 속성입니다." },
        { q: "사용자나 응용 프로그램이 각자의 관점에서 보는 데이터베이스의 논리적 구조로, 서브 스키마라고도 하는 것은?", o: ["개념 스키마", "외부 스키마", "내부 스키마", "저장 스키마"], a: 1, e: "외부 스키마는 여러 개가 있을 수 있습니다. 개념 스키마는 조직 전체의 통합된 구조, 내부 스키마는 물리적 저장 구조입니다." },
        { q: "직원의 '부양가족'처럼 다른 개체가 있어야만 존재할 수 있고, 자신의 속성만으로는 식별되지 않는 개체는?", o: ["강한 개체", "약한 개체", "슈퍼타입 개체", "독립 개체"], a: 1, e: "약한 개체는 의존하는 강한 개체(직원)의 기본키를 함께 사용해 식별합니다. E-R 다이어그램에서는 이중 사각형으로 나타냅니다. 강한(독립) 개체는 다른 개체가 없어도 존재하고 자신의 기본키로 식별되며, 슈퍼타입 개체는 여러 하위 개체의 공통 속성을 모은 개체입니다." },
        { q: "데이터베이스 설계 단계에 대한 설명으로 옳지 않은 것은?", o: ["개념적 설계에서는 DBMS와 무관하게 개념 스키마를 만든다.", "논리적 설계에서는 테이블을 정하고 정규화를 한다.", "물리적 설계에서는 저장 구조와 접근 경로를 정한다.", "물리적 설계는 순서상 논리적 설계보다 먼저 한다."], a: 3, e: "설계는 요구 조건 분석, 개념적 설계, 논리적 설계, 물리적 설계, 구현의 순서로 합니다. 물리적 설계는 논리적 설계의 결과를 실제 저장 장치에 맞추는 단계라 나중에 합니다." },
        { q: "정규화 과정에 대한 설명으로 옳은 것을 모두 고른 것은?<ul class=\"sts\"><li>ㄱ. 2NF는 부분 함수적 종속을 없앤 상태이다.</li><li>ㄴ. 3NF는 다치 종속을 없앤 상태이다.</li><li>ㄷ. BCNF는 조인 종속을 이용해 나눈 상태이다.</li><li>ㄹ. 1NF는 모든 도메인이 원자값인 상태이다.</li></ul>", o: ["ㄱ, ㄹ", "ㄴ, ㄹ", "ㄷ, ㄹ", "ㄱ, ㄴ, ㄷ"], a: 0, e: "3NF는 이행적 함수적 종속을 없앤 상태이고, BCNF는 모든 결정자가 후보키가 되게 한 상태입니다. 다치 종속은 4NF, 조인 종속은 5NF에서 다룹니다." },
        { q: "다음은 정규화에 대한 설명이다. ㉠, ㉡에 들어갈 말로 옳은 것은?<p class=\"fill\">기본키의 일부에만 종속된 속성을 떼어 내면 <b>㉠</b>이(가) 되고, 결정자이면서 후보키가 아닌 것을 없애면 <b>㉡</b>이(가) 된다.</p>", o: ["㉠ 2NF, ㉡ 4NF", "㉠ 3NF, ㉡ BCNF", "㉠ 3NF, ㉡ 4NF", "㉠ 2NF, ㉡ BCNF"], a: 3, e: "부분 함수적 종속을 없애면 2NF, 이행적 함수적 종속을 없애면 3NF, 후보키가 아닌 결정자를 없애면 BCNF, 다치 종속을 없애면 4NF입니다." }
      ] }
  ] }
  ]
});
