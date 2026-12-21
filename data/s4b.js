// 4과목 정보시스템 구축관리 — 주요항목 2~3
IPE.subjects.filter(function (s) { return s.id === 's4'; })[0].majors.push(
  // ============================================================ 2. 소프트웨어 개발 보안 구축
  { no: 2, title: '소프트웨어 개발 보안 구축', subs: [
    { no: 1, title: 'SW개발 보안 설계', topics: ['Secure SDLC(Software Development Life Cycle)', '입력데이터 검증 및 표현', '보안기능(인증, 접근제어, 기밀성, 권한 관리 등)', '에러처리', '세션통제'],
      lead: 'Secure SDLC 방법론과 시큐어 코딩 가이드의 보안 약점 범주(입력 데이터 검증, 보안 기능, 에러 처리, 세션 통제)를 정리합니다.',
      html: R`
<h2>Secure SDLC(Software Development Life Cycle)</h2>
<p><mark>Secure SDLC</mark>는 보안상 안전한 소프트웨어를 개발하기 위해 SDLC에 <b>보안 강화를 위한 프로세스를 포함</b>한 것입니다. 요구사항 분석·설계·구현·테스트·유지보수 등 SDLC 전체 단계에 걸쳐 수행되어야 할 보안 활동을 제시합니다.</p>
<h3>단계별 보안 활동</h3>
<table>
<tr><th>단계</th><th>보안 활동</th></tr>
<tr><td>요구사항 분석</td><td>보안 항목에 해당하는 요구사항 식별, 보안 수준을 보안 요소별로 등급 구분해 분류</td></tr>
<tr><td>설계</td><td>식별된 보안 요구사항들을 소프트웨어 설계서에 반영, 보안 설계서 작성. 위협 모델링</td></tr>
<tr><td>구현</td><td>표준 코딩 정의서 및 소프트웨어 개발 보안 가이드를 준수해 설계서에 따라 보안 요구사항 구현(<b>시큐어 코딩</b>). 코드 점검·소스 코드 보안 약점 진단</td></tr>
<tr><td>테스트</td><td>설계 단계에서 작성한 보안 설계서를 바탕으로 보안 사항들이 정확히 반영되고 동작하는지 점검. 동적 분석 도구, 모의 해킹</td></tr>
<tr><td>유지보수</td><td>이전 과정을 모두 수행했음에도 발생할 수 있는 보안 사고들을 식별하고, 사고 발생 시 대응·패치</td></tr>
</table>
<h3>Secure SDLC 방법론</h3>
<table>
<tr><th>방법론</th><th>설명</th></tr>
<tr><td><mark>CLASP</mark></td><td>Comprehensive, Lightweight Application Security Process. SDLC 초기 단계에서 보안을 강화하기 위해 개발된 방법론. <b>활동 중심·역할 기반</b>의 프로세스로 구성, 현재 운용 중인 시스템에 적용하기 적합 (OWASP)</td></tr>
<tr><td><mark>SDL</mark></td><td>Security Development Lifecycle. <b>마이크로소프트</b>에서 안전한 소프트웨어 개발을 위해 기존의 SDLC를 개선한 방법론. 전통적인 나선형 모델 기반, 교육 → 요구사항 → 설계 → 구현 → 검증 → 릴리즈 → 대응</td></tr>
<tr><td><mark>Seven Touchpoints</mark></td><td>실무적으로 검증된 개발 보안 방법론 중 하나. SW 보안의 모범 사례를 SDLC에 통합. 코드 검토, 아키텍처 위험 분석, 침투 테스트, 위험 기반 보안 테스트, 악용 사례, 보안 요구, 보안 운영의 7가지</td></tr>
<tr><td>OWASP CLASP, SAMM</td><td>OWASP(웹 보안 비영리 단체)의 소프트웨어 보증 성숙도 모델</td></tr>
</table>
<h3>보안 요소</h3>
<p>기밀성, 무결성, 가용성(3대 요소) + 인증, 부인 방지. (4.1.2 참고)</p>
<h3>시큐어 코딩 가이드 보안 약점 7가지 범주 (구현 단계)</h3>
<table>
<tr><th>범주</th><th>대표 약점</th></tr>
<tr><td>1. <mark>입력 데이터 검증 및 표현</mark></td><td>SQL 삽입, XSS, 운영체제 명령어 삽입, 경로 조작, 위험한 형식 파일 업로드, 신뢰되지 않는 URL 주소로 자동 접속 연결, 메모리 버퍼 오버플로, 포맷 스트링 삽입</td></tr>
<tr><td>2. <mark>보안 기능</mark></td><td>적절한 인증 없이 중요 기능 허용, 부적절한 인가, 취약한 암호화 알고리즘 사용, 중요 정보 평문 저장·전송, 하드코딩된 비밀번호</td></tr>
<tr><td>3. <mark>시간 및 상태</mark></td><td>경쟁 조건(TOCTOU: 검사 시점과 사용 시점), 종료되지 않는 반복문·재귀 함수</td></tr>
<tr><td>4. <mark>에러 처리</mark></td><td>오류 메시지를 통한 정보 노출, 오류 상황 대응 부재, 부적절한 예외 처리</td></tr>
<tr><td>5. <mark>코드 오류</mark></td><td>널 포인터 역참조, 부적절한 자원 해제, 해제된 자원 사용, 초기화되지 않은 변수 사용</td></tr>
<tr><td>6. <mark>캡슐화</mark></td><td>잘못된 세션에 의한 데이터 정보 노출, 제거되지 않고 남은 디버그 코드, 시스템 데이터 정보 노출, Public 메소드로부터 반환된 Private 배열</td></tr>
<tr><td>7. <mark>API 오용</mark></td><td>DNS lookup에 의존한 보안 결정, 취약한 API 사용</td></tr>
</table>
<div class="memo"><strong>7개 범주 암기</strong><span class="mnemo">입보시에코캡아</span> — 입력 데이터 검증·보안 기능·시간 및 상태·에러 처리·코드 오류·캡슐화·API 오용 (설계 단계에는 세션 통제 포함)</div>

<h2>입력데이터 검증 및 표현</h2>
<p>입력 데이터로 인해 발생하는 문제들을 예방하기 위해 구현 단계에서 검증해야 하는 보안 점검 항목들입니다. 개발 단계에서 유효성 검증 체계를 갖추고, 검증되지 않은 데이터가 입력되는 경우 이를 처리할 수 있도록 구현합니다.</p>
<table>
<tr><th>약점</th><th>설명</th><th>대책</th></tr>
<tr><td><mark>SQL 삽입</mark>(SQL Injection)</td><td>웹 응용 프로그램에 SQL을 삽입해 내부 DB 서버의 데이터를 유출·변조하고 관리자 인증을 우회</td><td><b>PreparedStatement</b>(바인딩 매개변수) 사용, 입력값 필터링, 특수 문자 이스케이프</td></tr>
<tr><td><mark>크로스사이트 스크립팅</mark>(XSS)</td><td>검증되지 않은 외부 입력 데이터가 포함된 웹 페이지가 전송되는 경우 사용자가 해당 웹 페이지를 열람함으로써 웹 페이지에 포함된 부적절한 <b>스크립트가 실행</b>되는 공격. 쿠키(세션) 탈취</td><td><code>&lt; &gt; &amp; "</code> 등 특수 문자를 HTML 엔티티로 치환, HTML 태그 사용 제한, 출력 인코딩</td></tr>
<tr><td><mark>운영체제 명령어 삽입</mark></td><td>외부 입력값을 통해 시스템 명령어의 실행을 유도해 권한을 탈취하거나 시스템 장애 유발</td><td>웹 인터페이스를 통해 시스템 명령어가 전달되지 않도록, 입력값을 명령어 일부로 사용하지 않음, 화이트리스트</td></tr>
<tr><td><mark>경로 조작 및 자원 삽입</mark></td><td>데이터 입출력 경로를 조작해 서버 자원을 수정·삭제 (../ 상위 경로 접근)</td><td>사용자 입력값을 식별자로 사용, 경로 순회 문자(<code>../</code>, <code>/</code>, <code>\</code>) 제거</td></tr>
<tr><td><mark>위험한 형식 파일 업로드</mark></td><td>악의적인 명령어가 포함된 스크립트 파일(웹 셸)을 업로드해 시스템에 손상</td><td>업로드 파일의 확장자 제한, 파일명 암호화, 웹 사이트와 파일 서버의 경로 분리, 실행 속성 제거</td></tr>
<tr><td><mark>신뢰되지 않는 URL 주소로 자동 접속 연결</mark></td><td>입력값으로 사이트 주소를 받는 경우 이를 조작해 방문자를 피싱 사이트로 유도</td><td>연결되는 외부 사이트의 주소를 화이트리스트로 관리</td></tr>
<tr><td><mark>메모리 버퍼 오버플로</mark></td><td>할당된 메모리 범위를 넘어선 위치에서 자료를 읽거나 쓰려고 할 때 발생. 악의적 코드 실행</td><td>메모리 버퍼 경계값 검사, 안전한 함수 사용(strncpy 등), 스택 가드, ASLR</td></tr>
<tr><td>HTTP 응답 분할, 정수 오버플로, LDAP 삽입, XML 삽입, 포맷 스트링 삽입, CSRF</td><td>외부 입력값을 검증 없이 사용</td><td>입력값 검증·필터링</td></tr>
</table>
<h3>XSS 유형</h3>
<ul>
<li><b>Stored XSS</b>: 방문자들이 악성 스크립트가 포함된 페이지를 읽어 봄과 동시에 악성 스크립트가 실행 (게시판에 저장)</li>
<li><b>Reflected XSS</b>: 공격자가 악성 스크립트가 포함된 URL을 사용자에게 노출하고 클릭 유도 (서버가 즉시 반사)</li>
<li><b>DOM XSS</b>: 공격자가 DOM 기반 XSS 취약점이 있는 브라우저를 대상으로 조작된 URL을 이메일로 전송하고 클릭 유도</li>
</ul>
<h3>CSRF (사이트 간 요청 위조)</h3>
<p>사용자가 자신의 의지와는 무관하게 공격자가 의도한 행위(수정, 삭제, 등록)를 특정 웹 사이트에 요청하게 하는 공격. 대책: CSRF 토큰, Referer 검증, 재인증, SameSite 쿠키.</p>
[[code]]
// 취약: 문자열 연결로 SQL 생성
String sql = "SELECT * FROM users WHERE id='" + id + "' AND pw='" + pw + "'";
// id에  ' OR '1'='1' --  입력 시 인증 우회

// 안전: PreparedStatement 바인딩
PreparedStatement ps = conn.prepareStatement("SELECT * FROM users WHERE id=? AND pw=?");
ps.setString(1, id);
ps.setString(2, pw);
[[/code]]

<h2>보안기능(인증, 접근제어, 기밀성, 권한 관리 등)</h2>
<p>소프트웨어 개발의 구현 단계에서 코딩하는 기능인 인증, 접근 제어, 기밀성, 암호화 등을 올바르게 구현하기 위한 보안 점검 항목들입니다.</p>
<table>
<tr><th>약점</th><th>대책</th></tr>
<tr><td>적절한 인증 없이 중요 기능 허용</td><td>재인증 기능, 안전하게 검증된 인증 사용</td></tr>
<tr><td>부적절한 인가</td><td>접근 가능한 실행 경로를 목록화해 사용자별로 접근 제어</td></tr>
<tr><td>중요한 자원에 대한 잘못된 권한 설정</td><td>최소 권한 원칙, 관리자만 읽기·쓰기 가능하도록</td></tr>
<tr><td>취약한 암호화 알고리즘 사용</td><td>안전한 알고리즘(AES-128 이상, SHA-256 이상, RSA-2048 이상) 사용. DES, MD5, SHA-1 사용 금지</td></tr>
<tr><td>중요 정보 평문 저장 및 전송</td><td>암호화 저장, SSL/TLS 같은 보안 채널로 전송</td></tr>
<tr><td>하드코드된 비밀번호·암호키</td><td>소스 코드에 비밀번호를 직접 쓰지 않음, 별도 설정 파일·키 관리 시스템에 암호화 저장</td></tr>
<tr><td>충분하지 않은 키 길이 사용, 적절하지 않은 난수 값 사용</td><td>충분한 키 길이, 예측 불가능한 난수(SecureRandom)</td></tr>
<tr><td>취약한 비밀번호 허용</td><td>비밀번호 조합 규칙(영문·숫자·특수문자 혼합, 8자 이상)</td></tr>
<tr><td>솔트 없이 일방향 해시 함수 사용</td><td>비밀번호를 해시할 때 <b>솔트</b>(Salt: 임의의 값)를 추가해 레인보우 테이블 공격 방지</td></tr>
<tr><td>반복된 인증 시도 제한 기능 부재</td><td>인증 시도 횟수 제한, 계정 잠금, CAPTCHA</td></tr>
</table>
<h3>인증·인가 개념</h3>
<ul>
<li><b>식별</b>(Identification): 사용자가 자신이 누구인지 밝힘(ID)</li>
<li><b>인증</b>(Authentication): 그 사용자가 맞는지 확인(비밀번호, OTP, 생체)</li>
<li><b>인가</b>(Authorization): 인증된 사용자에게 권한 부여</li>
<li><b>책임 추적성</b>(Accountability): 사용자 활동 기록·추적(로그)</li>
</ul>
<p>이 네 단계를 <b>AAA</b>(Authentication, Authorization, Accounting)로 묶기도 합니다.</p>

<h2>에러처리</h2>
<p>소프트웨어 실행 중 발생할 수 있는 오류(Error)들을 사전에 정의해 오류로 인해 발생할 수 있는 문제들을 예방하기 위한 보안 점검 항목들입니다.</p>
<table>
<tr><th>약점</th><th>설명</th><th>대책</th></tr>
<tr><td><mark>오류 메시지를 통한 정보 노출</mark></td><td>오류 발생 시 시스템 내부 정보(스택 트레이스, DB 구조, 서버 경로)가 노출</td><td>오류 메시지에 최소한의 정보만 표시, 상세 내용은 로그로만 기록, 공통 오류 페이지</td></tr>
<tr><td><mark>오류 상황 대응 부재</mark></td><td>오류 처리 블록(catch)에 아무 처리를 하지 않아 시스템이 비정상 동작</td><td>오류가 발생할 수 있는 부분에 예외 처리 구문을 작성하고 적절히 처리</td></tr>
<tr><td><mark>부적절한 예외 처리</mark></td><td>함수의 반환값 또는 오류들을 세분화해 처리하지 않고 광범위하게 묶어 한 번에 처리하거나, 누락된 예외가 존재</td><td>모든 함수의 반환값과 오류를 세분화해 처리</td></tr>
</table>

<h2>세션통제</h2>
<p>세션은 서버와 클라이언트의 연결로, 세션 통제는 세션의 연결과 연결로 인해 발생하는 정보를 관리하는 것입니다. 소프트웨어 개발 과정 중 <b>요구사항 분석 및 설계 단계</b>에서 진단해야 하는 보안 점검 내용입니다.</p>
<table>
<tr><th>약점</th><th>설명</th></tr>
<tr><td><mark>불충분한 세션 관리</mark></td><td>일정한 규칙이 존재하는 세션 ID가 발급되거나 세션 타임아웃을 너무 길게 설정한 경우 공격자에 의해 세션이 악용</td></tr>
<tr><td><mark>잘못된 세션에 의한 정보 노출</mark></td><td>다중 스레드 환경에서 멤버 변수에 정보를 저장할 때 발생. 싱글톤 패턴에서 발생하는 레이스 컨디션으로 동기화 오류 발생 또는 멤버 변수의 정보가 노출</td></tr>
</table>
<h3>세션 관리 대책</h3>
<ul>
<li>세션 ID는 예측 불가능하게 생성(충분한 길이의 난수), 로그인 성공 시 <b>새 세션 ID 발급</b>(세션 고정 공격 방지)</li>
<li>세션 타임아웃 설정(보통 15~30분), 로그아웃 시 세션 완전 삭제</li>
<li>중복 로그인 제한, 쿠키에 <code>Secure</code>·<code>HttpOnly</code>·<code>SameSite</code> 속성</li>
<li>멤버 변수보다 지역 변수 사용, 공유 자원은 동기화</li>
</ul>
<h3>세션 하이재킹</h3>
<p>서버에 접속하고 있는 클라이언트들의 세션 정보를 가로채는 공격. 정상적인 연결을 RST 패킷으로 끊고 공격자가 세션을 탈취. 탐지: 비동기화 상태 감지, ACK Storm 탐지, 패킷 유실·재전송 증가 탐지, 예상치 못한 접속 리셋.</p>
`,
      quiz: [
        { q: '마이크로소프트에서 기존 SDLC를 개선해 만든 보안 개발 방법론은?', o: ['CLASP', 'SDL', 'Seven Touchpoints', 'SAMM'], a: 1, e: 'SDL(Security Development Lifecycle).' },
        { q: 'SDLC 초기 단계에서 보안을 강화하기 위해 개발된 활동 중심·역할 기반의 방법론으로 운용 중인 시스템에 적용하기 적합한 것은?', o: ['CLASP', 'SDL', 'Seven Touchpoints', 'CMMI'], a: 0, e: 'CLASP.' },
        { q: '웹 페이지에 악의적인 스크립트를 삽입해 방문자의 정보를 탈취하거나 비정상 기능을 수행하게 하는 공격은?', o: ['SQL 삽입', 'XSS', 'CSRF', '경로 조작'], a: 1, e: 'XSS(크로스사이트 스크립팅).' },
        { q: 'SQL 삽입 공격을 방지하는 가장 효과적인 방법은?', o: ['PreparedStatement로 매개변수를 바인딩한다.', '오류 메시지를 자세히 출력한다.', '쿼리를 문자열 연결로 만든다.', '관리자 계정으로 DB에 접속한다.'], a: 0, e: '바인딩 매개변수(PreparedStatement) 사용.' },
        { q: '시큐어 코딩 가이드의 보안 약점 범주가 아닌 것은?', o: ['입력 데이터 검증 및 표현', '에러 처리', '캡슐화', '성능 최적화'], a: 3, e: '입력 데이터 검증, 보안 기능, 시간 및 상태, 에러 처리, 코드 오류, 캡슐화, API 오용.' },
        { q: '사용자가 자신의 의지와 무관하게 공격자가 의도한 행위를 특정 웹 사이트에 요청하게 만드는 공격은?', o: ['XSS', 'CSRF', 'SQL Injection', 'Session Hijacking'], a: 1, e: 'CSRF(사이트 간 요청 위조).' },
        { q: '비밀번호를 해시할 때 레인보우 테이블 공격을 막기 위해 추가하는 임의의 값은?', o: ['솔트(Salt)', '논스(Nonce)', '토큰', '시드'], a: 0, e: '솔트.' },
        { q: '오류 메시지를 통한 정보 노출을 막는 방법으로 옳은 것은?', o: ['스택 트레이스를 화면에 출력한다.', '오류 메시지에는 최소한의 정보만 표시하고 상세 내용은 로그에 기록한다.', '예외를 처리하지 않는다.', 'DB 오류 메시지를 그대로 보여준다.'], a: 1, e: '최소 정보만 노출합니다.' },
        { type: 'short', q: '시큐어 코딩 가이드 보안 약점 중, 다중 스레드 환경에서 멤버 변수에 정보를 저장해 발생하는 "잘못된 세션에 의한 정보 노출"이 속한 점검 항목(설계 단계)은?', ans: ['세션 통제', '세션통제'], e: '세션 통제: 불충분한 세션 관리, 잘못된 세션에 의한 정보 노출. (구현 단계 범주로는 캡슐화에도 해당)' },
        { q: "McGraw가 제안했으며 소프트웨어 보안의 모범 사례를 SDLC 각 단계에 통합한 보안 개발 방법론은?", o: ["Seven Touchpoints", "CMMI", "SDL", "CLASP"], a: 0, e: "SDL은 마이크로소프트의 방법론이고, CLASP는 활동 중심·역할 기반 방법론입니다." },
        { q: "입력 데이터 검증 및 표현 범주의 보안 약점이 아닌 것은?", o: ["하드코드된 비밀번호", "경로 조작 및 자원 삽입", "SQL 삽입", "크로스사이트 스크립트"], a: 0, e: "하드코드된 비밀번호는 보안 기능 범주입니다." },
        { q: "중요 정보를 평문으로 저장하거나 전송하는 보안 약점에 대한 대책은?", o: ["안전한 알고리즘으로 암호화해 저장·전송한다.", "브라우저 캐시에 저장한다.", "소스 코드 주석에 적어 둔다.", "로그에 그대로 기록한다."], a: 0, e: "보안 기능 범주의 약점입니다." },
        { q: "세션 통제에 대한 대책으로 옳은 것은?", o: ["세션 ID를 추측하기 어렵게 만들고, 로그인 시 재발급하며, 일정 시간이 지나면 만료시킨다.", "세션 ID를 URL에 노출한다.", "여러 사용자가 같은 세션 ID를 쓰게 한다.", "세션을 만료시키지 않는다."], a: 0, e: "세션 고정·하이재킹을 막기 위한 조치입니다." }
      ] },
    { no: 2, title: 'SW개발 보안 구현', topics: ['암호 알고리즘', '코드오류', '캡슐화', 'API 오용'],
      lead: '대칭·비대칭 암호, 해시 함수 종류와 시큐어 코딩의 코드 오류·캡슐화·API 오용 약점을 정리합니다.',
      html: R`
<h2>암호 알고리즘</h2>
<p>암호 알고리즘은 패스워드, 주민번호, 은행 계좌와 같은 중요 정보를 보호하기 위해 평문을 암호화된 문장으로 만드는 절차 또는 방법입니다.</p>
<h3>개인키(대칭키) 암호화 기법</h3>
<p>동일한 키로 데이터를 암호화하고 복호화. 암호화·복호화 속도가 빠르고 알고리즘이 단순, 파일 크기가 작음. 사용자 증가에 따라 관리해야 할 키의 수가 많아짐(n명일 때 <b>n(n−1)/2</b>개).</p>
<table>
<tr><th>방식</th><th>알고리즘</th></tr>
<tr><td><mark>블록 암호</mark></td><td>한 번에 하나의 데이터 블록을 암호화. <b>DES</b>(미국 NBS, 블록 64비트, 키 56비트, 현재 취약), <b>3DES</b>, <b>AES</b>(미국 NIST, DES 대체, 블록 128비트, 키 128/192/256비트), <b>SEED</b>(한국 KISA, 블록 128비트, 키 128/256비트), <b>ARIA</b>(한국 국가보안기술연구소, 학·연·관 공동, 블록 128비트, 키 128/192/256), <b>IDEA</b>(스위스, 블록 64, 키 128), <b>Skipjack</b>(미국 NSA, 클리퍼 칩, 블록 64, 키 80), <b>LEA</b>(한국 경량 암호)</td></tr>
<tr><td><mark>스트림 암호</mark></td><td>평문과 동일한 길이의 스트림을 생성해 비트·바이트·워드 단위로 암호화. <b>RC4</b>, LFSR, A5</td></tr>
</table>
<h3>공개키(비대칭키) 암호화 기법</h3>
<p>암호화할 때 사용하는 <b>공개키</b>는 사용자에게 공개하고, 복호화할 때의 <b>비밀키</b>는 관리자가 비밀리에 관리. 키 분배가 쉽고 관리할 키의 수가 적음(n명일 때 <b>2n</b>개). 암호화·복호화 속도가 느림, 알고리즘 복잡.</p>
<table>
<tr><th>알고리즘</th><th>설명</th></tr>
<tr><td><mark>RSA</mark></td><td>1978년 MIT의 라이베스트, 샤미르, 애들먼. <b>큰 숫자를 소인수분해하기 어렵다</b>는 것에 기반</td></tr>
<tr><td><mark>ECC</mark></td><td>1985년 밀러, 코블리츠. RSA의 대안, <b>이산 대수 문제를 타원 곡선</b>으로 옮겨 기밀성·효율성 향상. 짧은 키로 같은 보안 강도</td></tr>
<tr><td><mark>ElGamal</mark></td><td>이산 대수 문제 기반. 전자서명, 암호화</td></tr>
<tr><td><mark>Diffie-Hellman</mark></td><td>최초의 공개키 알고리즘, <b>키 교환</b>(이산 대수 문제)</td></tr>
<tr><td>Rabin</td><td>소인수분해 기반</td></tr>
</table>
<div class="memo"><strong>키 개수 계산</strong>10명이 통신할 때 대칭키 = 10×9/2 = <b>45개</b>, 공개키 = 2×10 = <b>20개</b></div>
<h3>양방향 vs 단방향</h3>
<p>대칭키·공개키 암호는 <b>양방향</b>(복호화 가능). <b>해시</b>는 <b>단방향</b>(복호화 불가).</p>
<h3>해시 (Hash)</h3>
<p>임의의 길이의 입력 데이터나 메시지를 <b>고정된 길이의 값이나 키로 변환</b>하는 것. 복호화가 거의 불가능한 일방향 함수. 무결성 검증, 비밀번호 저장, 전자서명에 사용.</p>
<table>
<tr><th>알고리즘</th><th>설명</th></tr>
<tr><td><mark>SHA 시리즈</mark></td><td>1993년 미국 NSA가 설계, NIST에서 발표. SHA-0, SHA-1(160비트, 취약), <b>SHA-2</b>(SHA-224/256/384/512), SHA-3</td></tr>
<tr><td><mark>MD5</mark></td><td>1991년 R. Rivest가 MD4를 대체하기 위해 고안. 블록 크기 512비트, 키 길이(해시값) <b>128비트</b>. 충돌 취약</td></tr>
<tr><td><mark>N-NASH</mark></td><td>1989년 일본 전신전화주식회사(NTT)에서 발표. 블록 크기와 키 길이 모두 128비트</td></tr>
<tr><td><mark>SNEFRU</mark></td><td>1990년 R.C. Merkle이 발표. 32비트 프로세서에서 구현을 용이하게 할 목적. 128/256비트</td></tr>
<tr><td>HAS-160</td><td>한국 전자서명 표준용 해시</td></tr>
</table>
<h3>해시 관련 개념</h3>
<ul>
<li><b>솔트</b>(Salt): 같은 비밀번호도 다른 해시값이 나오도록 추가하는 랜덤 값</li>
<li><b>키 스트레칭</b>: 해시를 여러 번 반복해 무차별 대입 공격 시간을 늘림 (PBKDF2, bcrypt, scrypt, Argon2)</li>
<li><b>MAC/HMAC</b>: 비밀키를 사용한 해시로 무결성 + 인증</li>
<li><b>전자서명</b>: 송신자의 개인키로 서명, 수신자는 송신자의 공개키로 검증 → 인증·무결성·부인 방지</li>
<li><b>PKI</b>(공개키 기반 구조): 인증기관(CA)이 공개키 인증서(X.509) 발급</li>
</ul>
<div class="trap"><strong>공개키 암호의 두 용도</strong>기밀성: 수신자의 <b>공개키</b>로 암호화 → 수신자의 개인키로 복호화 / 전자서명: 송신자의 <b>개인키</b>로 서명 → 송신자의 공개키로 검증</div>

<h2>코드오류</h2>
<p>소프트웨어 구현 단계에서 개발자들이 코딩 중 실수하기 쉬운 형(Type) 변환, 자원 반환 등의 오류를 예방하기 위한 보안 점검 항목들입니다.</p>
<table>
<tr><th>약점</th><th>설명</th><th>대책</th></tr>
<tr><td><mark>널 포인터 역참조</mark></td><td>널 포인터가 가리키는 메모리에 어떠한 값을 저장할 때 발생. 많은 라이브러리 함수들이 오류 시 널 값을 반환하는데, 반환값을 검사하지 않고 사용</td><td>널이 될 수 있는 포인터를 사용하기 전에 널 값인지 검사</td></tr>
<tr><td><mark>부적절한 자원 해제</mark></td><td>자원을 반환하는 코드를 누락하거나 프로그램 오류로 할당된 자원을 반환하지 못해 자원이 고갈(메모리 누수, 파일 핸들·DB 커넥션 누수)</td><td>프로그램 내 자원 반환 코드 확인, 오류로 함수가 중간 종료되었을 때도 반환되도록(finally, try-with-resources)</td></tr>
<tr><td><mark>해제된 자원 사용</mark></td><td>이미 사용이 종료되어 반환된 메모리를 참조(Use After Free). 예상치 못한 값·코드 실행</td><td>반환된 메모리에 접근할 수 없도록 주소를 저장하고 있는 포인터 초기화</td></tr>
<tr><td><mark>초기화되지 않은 변수 사용</mark></td><td>변수 선언 후 값이 부여되지 않은 변수를 사용. 임의 값(쓰레기 값) 사용</td><td>변수 선언 시 초기화</td></tr>
<tr><td>정수 오버플로</td><td>정수형 범위를 넘어선 값</td><td>입력값 범위 검사</td></tr>
</table>
<h3>스택 가드 / 메모리 보호</h3>
<ul>
<li><b>스택 가드</b>(Stack Guard): 주소가 저장되는 스택에서 발생하는 보안 약점을 막는 기술. 메모리상에서 프로그램의 복귀 주소와 변수 사이에 특정 값(<b>카나리</b>)을 저장했다가 그 값이 변경되면 오버플로 상태로 판단해 실행 중단</li>
<li><b>ASLR</b>(Address Space Layout Randomization): 메모리 공격을 방어하기 위해 주소 공간 배치를 난수화. 실행 시마다 메모리 주소를 변경</li>
<li><b>DEP/NX</b>: 데이터 영역에서 코드 실행 방지</li>
</ul>

<h2>캡슐화</h2>
<p>정보 은닉이 필요한 중요한 데이터와 기능성을 불충분하게 캡슐화하거나 잘못 사용함으로써 발생할 수 있는 문제를 예방하기 위한 보안 점검 항목들입니다.</p>
<table>
<tr><th>약점</th><th>설명</th><th>대책</th></tr>
<tr><td><mark>잘못된 세션에 의한 정보 노출</mark></td><td>다중 스레드 환경에서 멤버 변수에 정보를 저장할 때 발생</td><td>멤버 변수보다 지역 변수 활용해 변수의 범위 제한</td></tr>
<tr><td><mark>제거되지 않고 남은 디버그 코드</mark></td><td>개발 중에 버그 수정이나 결과값 확인을 위해 남겨둔 코드들로 인해 발생. 민감 정보 노출, 인증 우회</td><td>소프트웨어 배포 전 코드 검사로 남아 있는 디버그 코드 삭제</td></tr>
<tr><td><mark>시스템 데이터 정보 노출</mark></td><td>시스템의 내부 정보를 시스템 메시지 등을 통해 외부로 출력하도록 코딩했을 때 발생</td><td>노출되는 메시지에 최소한의 정보만 포함</td></tr>
<tr><td><mark>Public 메소드로부터 반환된 Private 배열</mark></td><td>선언된 클래스 내에서만 접근 가능한 Private 배열을 모든 클래스에서 접근 가능한 Public 메소드에서 반환할 때 발생. 배열의 주소가 외부에 공개되어 외부에서 접근 가능</td><td>Private 배열을 별도의 메소드를 통해 조작하거나, 동일한 형태의 복제본으로 반환받은 후 값을 전달</td></tr>
<tr><td><mark>Private 배열에 Public 데이터 할당</mark></td><td>Private 배열에 Public으로 선언된 데이터 또는 메소드의 파라미터를 저장할 때 발생. Private 배열에 외부에서 접근 가능</td><td>Public으로 선언된 데이터를 Private 배열에 저장할 때 레퍼런스가 아닌 값을 직접 저장(복사)</td></tr>
</table>
<h3>접근 제어자와 캡슐화</h3>
<p>멤버 변수는 <code>private</code>으로 선언하고 getter/setter로 접근 통제. 내부 배열을 그대로 반환하지 말고 복사본(<code>arr.clone()</code>)을 반환.</p>

<h2>API 오용</h2>
<p>API를 잘못 사용하거나 보안에 취약한 API를 사용하지 않도록 하기 위한 보안 점검 항목입니다.</p>
<table>
<tr><th>약점</th><th>설명</th><th>대책</th></tr>
<tr><td><mark>DNS lookup에 의존한 보안 결정</mark></td><td>도메인명에 의존해 인증이나 접근 통제 등의 보안 결정을 내리는 경우 발생. DNS 서버를 오염(DNS 스푸핑)시키면 공격자가 보안 결정 우회 가능</td><td>DNS 검색을 통해 도메인 이름을 비교하지 않고 <b>IP 주소를 직접 비교</b></td></tr>
<tr><td><mark>취약한 API 사용</mark></td><td>보안 문제로 사용이 금지된 API를 사용하거나, 잘못된 방식으로 API를 사용했을 때 발생. C의 <code>gets()</code>, <code>strcpy()</code>, <code>strcat()</code>, <code>sprintf()</code> 등은 버퍼 오버플로 위험</td><td>보안 문제로 금지된 함수는 안전한 함수로 대체(<code>fgets</code>, <code>strncpy</code>, <code>strncat</code>, <code>snprintf</code>), API의 매뉴얼을 참고해 보안이 보장되는 인터페이스 사용</td></tr>
<tr><td>오래된·지원 종료 라이브러리 사용</td><td>알려진 취약점(CVE)이 있는 버전</td><td>최신 버전 유지, 의존성 취약점 점검(SCA)</td></tr>
</table>
<h3>시간 및 상태 (참고)</h3>
<ul>
<li><b>경쟁 조건(TOCTOU)</b>: 검사 시점(Time Of Check)과 사용 시점(Time Of Use)이 달라 생기는 보안 약점 — 동기화 구문으로 한 번에 하나의 프로세스만 접근</li>
<li><b>종료되지 않는 반복문 또는 재귀 함수</b>: 종료 조건이 없어 무한 반복, 자원 고갈 — 종료 조건 명시</li>
</ul>
`,
      quiz: [
        { q: '다음 중 대칭키(개인키) 암호 알고리즘이 아닌 것은?', o: ['DES', 'AES', 'SEED', 'RSA'], a: 3, e: 'RSA는 공개키(비대칭키) 알고리즘입니다.' },
        { q: '큰 숫자를 소인수분해하기 어렵다는 것에 기반한 공개키 암호 알고리즘은?', o: ['RSA', 'ECC', 'ElGamal', 'Diffie-Hellman'], a: 0, e: 'RSA.' },
        { q: '한국인터넷진흥원(KISA)에서 개발한 블록 크기 128비트의 대칭키 블록 암호 알고리즘은?', o: ['ARIA', 'SEED', 'IDEA', 'Skipjack'], a: 1, e: 'SEED(KISA). ARIA는 국가보안기술연구소 주도.' },
        { q: '20명이 서로 대칭키 암호로 통신할 때 필요한 키의 수는?', o: ['20', '40', '190', '380'], a: 2, e: 'n(n−1)/2 = 20×19/2 = 190.' },
        { q: '1991년 R. Rivest가 MD4를 대체하기 위해 고안했으며 128비트 해시값을 생성하는 알고리즘은?', o: ['SHA-1', 'MD5', 'N-NASH', 'SNEFRU'], a: 1, e: 'MD5.' },
        { q: '메모리상에서 복귀 주소와 변수 사이에 특정 값을 저장했다가 그 값이 변경되면 오버플로로 판단해 실행을 중단하는 기술은?', o: ['스택 가드', 'ASLR', 'DEP', '샌드박스'], a: 0, e: '스택 가드(카나리 값).' },
        { q: '시큐어 코딩 보안 약점 중 "제거되지 않고 남은 디버그 코드"가 속한 범주는?', o: ['코드 오류', '캡슐화', 'API 오용', '에러 처리'], a: 1, e: '캡슐화.' },
        { q: 'DNS lookup에 의존한 보안 결정 약점에 대한 대책은?', o: ['도메인 이름으로 비교한다.', 'IP 주소를 직접 비교한다.', 'DNS 캐시를 늘린다.', '오류 메시지를 숨긴다.'], a: 1, e: 'IP 주소로 직접 비교합니다. (API 오용)' },
        { q: '이미 반환된 메모리를 참조해 예상치 못한 값이나 코드를 실행하게 되는 보안 약점은?', o: ['널 포인터 역참조', '해제된 자원 사용', '초기화되지 않은 변수 사용', '부적절한 자원 해제'], a: 1, e: '해제된 자원 사용(Use After Free) — 코드 오류 범주.' },
        { type: 'short', q: '임의 길이의 입력을 고정 길이 값으로 변환하며 복호화가 거의 불가능한 일방향 함수를 무엇이라 하는가?', ans: ['해시', 'Hash', '해시 함수', '해시함수'], e: '해시(Hash): SHA, MD5 등.' },
        { q: "다음 중 해시 알고리즘이 아닌 것은?", o: ["HAS-160", "SHA-256", "AES", "MD5"], a: 2, e: "AES는 대칭키 블록 암호입니다." },
        { q: "블록 암호 운용 모드 중 평문 블록을 이전 암호문 블록과 XOR한 뒤 암호화하는 방식은?", o: ["CTR", "ECB", "CBC", "OFB"], a: 2, e: "ECB는 블록을 독립적으로 암호화해 같은 평문이 같은 암호문이 됩니다." },
        { q: "NULL로 설정된 포인터를 참조해 프로그램이 비정상 종료되는 보안 약점은?", o: ["정수 오버플로", "경쟁 조건", "널 포인터 역참조", "해제된 자원 사용"], a: 2, e: "코드 오류 범주입니다." },
        { q: "API 오용 범주에 해당하는 보안 약점은?", o: ["SQL 삽입", "부적절한 인가", "취약한 API 사용", "크로스사이트 스크립트"], a: 2, e: "API 오용: DNS lookup에 의존한 보안 결정, 취약한 API 사용." }
      ] }
  ] },
  // ============================================================ 3. 시스템 보안 구축
  { no: 3, title: '시스템 보안 구축', subs: [
    { no: 1, title: '시스템 보안 설계', topics: ['서비스 공격 유형', '서버 인증', '서버 접근통제', '보안 아키텍처', '보안 프레임워크'],
      lead: 'DoS·DDoS를 포함한 공격 기법, 인증 유형, 접근 통제, 보안 아키텍처와 ISMS·ISO 27001 등 프레임워크를 정리합니다. 약술형·단답형으로 매우 자주 나옵니다.',
      html: R`
<h2>서비스 공격 유형</h2>
<h3>서비스 거부(DoS) 공격</h3>
<p><mark>DoS</mark>(Denial of Service)는 표적이 되는 서버의 자원을 고갈시킬 목적으로 다수의 공격자 또는 시스템에서 대량의 데이터를 한 곳의 서버에 집중적으로 전송해 서버의 정상적인 기능을 방해하는 것입니다.</p>
<table>
<tr><th>공격</th><th>설명</th></tr>
<tr><td><mark>Ping of Death</mark></td><td>Ping 명령을 전송할 때 패킷의 크기를 인터넷 프로토콜 허용 범위(65,536바이트) 이상으로 전송해 공격 대상의 네트워크를 마비</td></tr>
<tr><td><mark>SMURFING</mark>(스머핑)</td><td>IP나 ICMP의 특성을 악용해 엄청난 양의 데이터를 한 사이트에 집중적으로 보냄. 출발지 IP를 공격 대상으로 위조해 <b>브로드캐스트 주소</b>로 ICMP Echo 요청 → 응답이 공격 대상에 집중</td></tr>
<tr><td><mark>SYN Flooding</mark></td><td>TCP의 3-way handshake 과정을 악용. 공격자가 가상의 클라이언트로 위장해 SYN만 대량 전송하고 ACK를 보내지 않아 서버의 대기 큐를 가득 채움</td></tr>
<tr><td><mark>TearDrop</mark></td><td>데이터 송수신 과정에서 패킷의 크기가 커 여러 개로 분할되어 전송될 때 분할 순서를 알 수 있도록 Fragment Offset 값을 함께 전송하는데, 이 값을 변경시켜 수신 측에서 패킷을 재조립할 때 오류로 인한 과부하 발생</td></tr>
<tr><td><mark>LAND Attack</mark></td><td>패킷을 전송할 때 송신 IP 주소와 수신 IP 주소를 모두 <b>공격 대상의 IP 주소</b>로 해 공격 대상에게 전송. 자기 자신에게 무한 응답</td></tr>
<tr><td><mark>DDoS</mark>(분산 서비스 거부)</td><td>여러 곳에 분산된 공격 지점(좀비 PC)에서 한 곳의 서버에 대해 서비스 거부 공격. 도구: <b>Trinoo</b>(UDP Flood), <b>TFN</b>(UDP Flood, TCP SYN Flood, ICMP Echo, 스머핑), <b>TFN2K</b>, <b>Stacheldraht</b>(암호화 통신)</td></tr>
<tr><td>UDP Flooding, ICMP Flooding</td><td>대량의 UDP/ICMP 패킷 전송</td></tr>
<tr><td>HTTP GET Flooding, Slowloris</td><td>애플리케이션 계층(L7) DoS. Slowloris는 HTTP 헤더를 천천히 보내 연결 유지</td></tr>
<tr><td>Bonk / Boink</td><td>프로토콜의 오류 제어를 이용. 패킷 시퀀스 번호를 조작</td></tr>
</table>
<p>DDoS 구성: 공격자(Attacker) → 핸들러/마스터(Master) → 에이전트(Agent, 좀비 PC, 봇) → 공격 대상. 여러 좀비 PC들의 네트워크를 <b>봇넷</b>(Botnet)이라 합니다.</p>
<h3>네트워크 침해 공격</h3>
<table>
<tr><th>공격</th><th>설명</th></tr>
<tr><td><mark>스미싱</mark>(Smishing)</td><td>문자 메시지(SMS)를 이용해 사용자의 개인 신용 정보를 빼내는 수법</td></tr>
<tr><td><mark>스피어 피싱</mark></td><td>특정 대상을 선정한 후 그 대상에게 일반적인 이메일로 위장한 메일을 지속적으로 발송해 링크나 첨부 파일 클릭 유도</td></tr>
<tr><td><mark>파밍</mark>(Pharming)</td><td>DNS를 변조하거나 호스트 파일을 조작해 사용자가 정상 주소를 입력해도 가짜 사이트로 유도</td></tr>
<tr><td><mark>APT</mark>(지능형 지속 위협)</td><td>다양한 IT 기술과 방식들을 이용해 조직적으로 특정 기업이나 조직 네트워크에 침투해 활동 거점을 마련한 뒤 때를 기다리면서 보안을 무력화시키고 정보를 수집한 다음 외부로 빼돌리는 형태의 공격. 내부자 메일·관리 시스템·무작위 감염</td></tr>
<tr><td><mark>무작위 대입 공격</mark>(Brute Force)</td><td>암호화된 문서의 암호키를 찾아내기 위해 적용 가능한 모든 값을 대입</td></tr>
<tr><td><mark>사전 공격</mark>(Dictionary)</td><td>자주 쓰이는 단어 목록으로 비밀번호 대입</td></tr>
<tr><td><mark>큐싱</mark>(Qshing)</td><td>QR 코드를 통해 악성 앱의 다운로드를 유도하거나 악성 프로그램을 설치하도록 하는 금융 사기 기법</td></tr>
<tr><td><mark>SQL 삽입</mark></td><td>(4.2.1 참고)</td></tr>
<tr><td><mark>크로스사이트 스크립팅</mark>(XSS)</td><td>(4.2.1 참고)</td></tr>
<tr><td><mark>스니핑</mark>(Sniffing)</td><td>네트워크의 중간에서 남의 패킷 정보를 <b>도청</b>하는 해킹 유형. 수동적 공격</td></tr>
<tr><td><mark>스푸핑</mark>(Spoofing)</td><td>신뢰할 수 있는 사용자로 <b>위장</b>. IP 스푸핑, ARP 스푸핑(MAC 주소 위조), DNS 스푸핑, 이메일 스푸핑</td></tr>
<tr><td><mark>네트워크 스캐너</mark></td><td>네트워크 하드웨어 및 소프트웨어 구성의 취약점 파악을 위해 공격자가 취약한 부분을 탐색 (nmap)</td></tr>
<tr><td><mark>패스워드 크래킹</mark></td><td>사전 공격, 무차별 공격, 패스워드 하이브리드 공격, 레인보우 테이블 공격</td></tr>
<tr><td><mark>IP 스푸핑</mark></td><td>침입자가 인증된 컴퓨팅 시스템인 것처럼 속여 타깃 시스템의 정보를 빼내기 위해 본인의 패킷 헤더를 인증된 호스트의 IP 주소로 위조해 타깃에 전송</td></tr>
<tr><td><mark>ARP 스푸핑</mark></td><td>공격자가 특정 호스트의 MAC 주소를 자신의 MAC 주소로 위조한 ARP Reply를 만들어 희생자에게 지속적으로 전송해 희생자의 ARP Cache Table을 변경</td></tr>
<tr><td><mark>ICMP Redirect</mark></td><td>ICMP 리다이렉트 메시지를 위조해 패킷의 경로를 공격자 쪽으로 변경</td></tr>
<tr><td><mark>트로이 목마</mark></td><td>정상적인 기능을 하는 프로그램으로 위장해 프로그램 내에 숨어 있다가 해당 프로그램이 동작할 때 활성화되어 부작용을 일으킴. <b>자기 복제 능력 없음</b></td></tr>
<tr><td><mark>바이러스 / 웜</mark></td><td>바이러스: 다른 프로그램을 감염시켜 자기 복제(숙주 필요) / 웜: 네트워크를 통해 스스로 복제·전파(숙주 불필요)</td></tr>
<tr><td><mark>랜섬웨어</mark></td><td>사용자의 파일을 암호화하고 복호화 키를 대가로 금전 요구</td></tr>
<tr><td><mark>키로거</mark>(Key Logger)</td><td>사용자의 키보드 입력을 가로채 ID·비밀번호 탈취</td></tr>
<tr><td><mark>백도어</mark>(Back Door)</td><td>시스템 설계자가 서비스 기술자나 유지보수 프로그램 작성자의 액세스 편의를 위해 시스템 보안을 제거해 만든 비밀 통로. 탐지: 무결성 검사, 로그 분석, SetUID 파일 검사, 현재 동작 중인 프로세스·열린 포트 확인, 바이러스·백도어 탐지 툴</td></tr>
<tr><td><mark>루트킷</mark>(Rootkit)</td><td>시스템 침입 후 침입 사실을 숨긴 채 차후 침입을 위한 백도어, 트로이 목마 설치, 원격 접근, 내부 사용 흔적 삭제 등 관리자 권한 획득 도구 모음</td></tr>
<tr><td><mark>제로데이 공격</mark></td><td>보안 취약점이 발견되었을 때 그 취약점의 존재 자체가 널리 공표되기 전(패치 전)에 이루어지는 공격</td></tr>
<tr><td><mark>워터링 홀</mark>(Watering Hole)</td><td>목표 조직이 자주 방문하는 웹 사이트를 사전에 감염시켜 목표 조직의 일원이 웹 사이트에 방문했을 때 악성 코드에 감염</td></tr>
<tr><td><mark>사회 공학</mark>(Social Engineering)</td><td>컴퓨터 보안에 있어 인간 상호 작용의 깊은 신뢰를 바탕으로 사람들을 속여 정상 보안 절차를 깨트리기 위한 비기술적 침입 수단</td></tr>
<tr><td><mark>다크 데이터</mark></td><td>특정 목적을 가지고 데이터를 수집했지만 이후 활용되지 않고 저장만 되어 있는 대량의 데이터</td></tr>
<tr><td><mark>타이포스쿼팅</mark></td><td>네티즌들이 사이트에 접속할 때 주소를 잘못 입력하거나 철자를 빠뜨리는 실수를 이용하기 위해 유사한 유명 도메인을 미리 등록하는 것 (URL 하이재킹)</td></tr>
<tr><td><mark>크립토재킹</mark></td><td>악성 코드를 설치해 사용자의 컴퓨팅 자원을 몰래 암호화폐 채굴에 사용</td></tr>
<tr><td><mark>공급망 공격</mark></td><td>소프트웨어 개발·배포 과정(업데이트 서버, 라이브러리)에 악성 코드를 심어 유포</td></tr>
<tr><td><mark>Evil Twin</mark></td><td>정상 무선 AP처럼 위장한 가짜 AP</td></tr>
<tr><td><mark>Tabnabbing</mark></td><td>사용자가 다른 탭을 보는 사이 기존 탭을 피싱 페이지로 바꿈</td></tr>
<tr><td><mark>블루버그 / 블루스나프 / 블루재킹</mark></td><td>블루투스 취약점 공격: 장비 간 연결 허점으로 공격 / 장비의 파일 접근 / 스팸 메시지 전송</td></tr>
</table>

<h2>서버 인증</h2>
<p><mark>인증</mark>(Authentication)은 다중 사용자 컴퓨터 시스템이나 네트워크 시스템에서 로그인을 요청한 사용자의 정보를 확인하고 접근 권한을 검증하는 보안 절차입니다.</p>
<h3>인증 유형</h3>
<table>
<tr><th>유형</th><th>설명</th><th>예</th></tr>
<tr><td><mark>지식 기반 인증</mark>(Something You Know)</td><td>사용자가 기억하고 있는 정보</td><td>ID/패스워드, PIN</td></tr>
<tr><td><mark>소유 기반 인증</mark>(Something You Have)</td><td>사용자가 소유하고 있는 것</td><td>신분증, 메모리 카드, 스마트 카드, OTP</td></tr>
<tr><td><mark>생체 기반 인증</mark>(Something You Are)</td><td>사용자의 고유한 신체적 특징</td><td>지문, 홍채/망막, 얼굴, 음성, 정맥</td></tr>
<tr><td><mark>행위 기반 인증</mark>(Something You Do)</td><td>사용자의 행동 정보</td><td>서명, 몸짓, 키보드 입력 패턴</td></tr>
<tr><td><mark>위치 기반 인증</mark>(Somewhere You Are)</td><td>인증을 시도하는 위치의 적절성</td><td>GPS, IP 주소</td></tr>
</table>
<p><b>다중 요소 인증</b>(MFA): 서로 다른 유형의 인증을 2가지 이상 결합(2FA). 같은 유형 두 개(비밀번호 + PIN)는 다중 요소가 아님.</p>
<h3>인증 기술</h3>
<ul>
<li><mark>SSO</mark>(Single Sign On): 한 번의 로그인으로 개인이 가진 모든 계정 정보에 접근</li>
<li><mark>OTP</mark>: 일회용 비밀번호(시간 동기, 이벤트 동기, 질의-응답)</li>
<li><mark>커버로스</mark>(Kerberos): 1980년대 MIT에서 개발. 대칭키 암호 기반 티켓 인증 프로토콜. 인증 서버(AS), 티켓 발급 서버(TGS)</li>
<li><mark>RADIUS / TACACS+</mark>: 원격 사용자 인증·권한·계정 관리(AAA) 프로토콜</li>
<li><mark>OAuth</mark>: 비밀번호를 제공하지 않고 다른 서비스에 접근 권한(토큰)을 위임하는 개방형 표준 / <b>OpenID Connect</b>: OAuth 기반 인증 계층</li>
<li><mark>FIDO</mark>: 비밀번호 없이 생체 인증 등으로 로그인하는 표준(패스키)</li>
<li><mark>CAPTCHA</mark>: 사람과 컴퓨터를 구별하는 자동 계정 생성 방지 기술</li>
</ul>

<h2>서버 접근통제</h2>
<p><mark>접근 통제</mark>(Access Control)는 사람이나 프로세스가 시스템이나 파일에 읽기, 쓰기, 실행 등의 접근 여부를 허가하거나 거부하는 기능입니다.</p>
<h3>접근 통제 정책</h3>
<table>
<tr><th>정책</th><th>권한 부여</th><th>접근 결정</th><th>정책 변경</th><th>장점</th></tr>
<tr><td><mark>MAC</mark>(강제적)</td><td>시스템</td><td>보안 등급(Label)</td><td>고정적(변경 어려움)</td><td>안정적, 중앙 집중</td></tr>
<tr><td><mark>DAC</mark>(임의적)</td><td>데이터 소유자</td><td>신분(Identity)</td><td>변경 용이</td><td>구현 용이, 유연함</td></tr>
<tr><td><mark>RBAC</mark>(역할 기반)</td><td>중앙 관리자</td><td>역할(Role)</td><td>변경 용이</td><td>관리 용이</td></tr>
</table>
<h3>접근 통제 메커니즘</h3>
<ul>
<li><b>ACL</b>(접근 제어 목록): 객체를 기준으로 누가 어떤 권한을 갖는지 목록화</li>
<li><b>CL</b>(능력 목록, Capability List): 주체를 기준으로 접근 가능한 객체와 권한 목록</li>
<li>보안 등급, 패스워드, 암호화</li>
</ul>
<h3>접근 통제 보안 모델</h3>
<ul>
<li><b>벨-라파듈라(BLP)</b>: 기밀성. No Read Up, No Write Down</li>
<li><b>비바(Biba)</b>: 무결성. No Read Down, No Write Up</li>
<li><b>클락-윌슨</b>: 무결성(상업용)</li>
<li><b>만리장성</b>: 이해 충돌 방지</li>
<li>접근 통제 행렬(Access Control Matrix): 주체(행) × 객체(열)의 권한</li>
</ul>
<h3>서버 접근 통제 기술</h3>
<p>TCP Wrapper(서비스별 접근 IP 통제), 방화벽, 서버 접근 제어 솔루션(게이트웨이 방식·에이전트 방식), 계정 관리(최소 권한, 불필요 계정 삭제, root 원격 접속 제한), sudo.</p>

<h2>보안 아키텍처</h2>
<p><mark>보안 아키텍처</mark>(Security Architecture)는 정보 시스템의 무결성, 가용성, 기밀성을 확보하기 위해 보안 요소 및 보안 체계를 식별하고 이들 간의 관계를 정의한 구조입니다. 관리적·물리적·기술적 보안 개념의 수립, 보안 관리 능력의 향상, 일관된 보안 수준을 유지할 수 있습니다.</p>
<h3>보안 통제 유형</h3>
<ul>
<li><b>관리적 보안</b>: 정책, 조직, 교육, 절차, 감사</li>
<li><b>물리적 보안</b>: 출입 통제, CCTV, 시설 보호</li>
<li><b>기술적 보안</b>: 방화벽, 암호화, 인증, 접근 통제</li>
<li>기능에 따라: 예방(Preventive), 탐지(Detective), 교정(Corrective), 억제(Deterrent), 복구(Recovery), 보완(Compensating)</li>
</ul>
<h3>보안 설계 원칙</h3>
<ul>
<li><b>최소 권한</b>(Least Privilege): 필요한 최소한의 권한만 부여</li>
<li><b>심층 방어</b>(Defense in Depth): 여러 겹의 보안 계층</li>
<li><b>직무 분리</b>(Separation of Duties)</li>
<li><b>기본 거부</b>(Fail-safe Defaults, Default Deny)</li>
<li><b>제로 트러스트</b>(Zero Trust): "절대 신뢰하지 말고 항상 검증하라" — 내부망도 신뢰하지 않고 모든 접근을 검증</li>
<li><b>DMZ</b>: 외부 공개 서버(웹, 메일)를 내부망과 분리한 중간 영역</li>
</ul>

<h2>보안 프레임워크</h2>
<p><mark>보안 프레임워크</mark>는 안전한 정보 시스템 환경을 유지하고 보안 수준을 향상시키기 위한 체계입니다.</p>
<table>
<tr><th>프레임워크</th><th>설명</th></tr>
<tr><td><mark>ISO 27001</mark></td><td>정보보안 관리를 위한 <b>국제 표준</b>. 일종의 보안 인증이자 가장 대표적인 ISMS(정보보호 관리체계) 표준. 영국의 BS7799를 기반으로 구성</td></tr>
<tr><td><mark>ISMS-P</mark></td><td>정보보호 및 개인정보보호 관리체계 인증(국내, KISA). 관리체계 수립 및 운영, 보호대책 요구사항, 개인정보 처리 단계별 요구사항</td></tr>
<tr><td><mark>ISMS</mark></td><td>정보보호 관리체계. 정보 자산의 기밀성·무결성·가용성을 실현하기 위한 관리적·기술적 수단과 절차 및 과정을 체계적으로 관리·운용</td></tr>
<tr><td>ISO 27002</td><td>정보보안 통제 지침(실무 가이드)</td></tr>
<tr><td>NIST CSF</td><td>미국 사이버 보안 프레임워크: 식별(Identify) → 보호(Protect) → 탐지(Detect) → 대응(Respond) → 복구(Recover) (+ 거버넌스)</td></tr>
<tr><td>CC(Common Criteria, ISO 15408)</td><td>정보보호 시스템 평가 기준(국제 공통 평가 기준). 평가 보증 등급 EAL1~EAL7</td></tr>
<tr><td>PIMS / PIPL</td><td>개인정보보호 관리체계(현재 ISMS-P로 통합)</td></tr>
</table>
<h3>정보보호 관련 법규</h3>
<p>개인정보보호법, 정보통신망 이용촉진 및 정보보호 등에 관한 법률(정보통신망법), 신용정보법, 정보통신기반 보호법, 전자서명법.</p>
<h3>개인정보 보호 개념</h3>
<ul>
<li><b>개인정보 비식별화</b>: 가명 처리, 총계 처리, 데이터 값 삭제, 범주화, 데이터 마스킹</li>
<li><b>k-익명성</b>: 같은 값을 가진 레코드가 최소 k개 이상, <b>l-다양성</b>, <b>t-근접성</b></li>
<li><b>개인정보 영향평가</b>(PIA), <b>개인정보 보호책임자</b>(CPO)</li>
</ul>
`,
      quiz: [
        { q: '패킷 전송 시 송신 IP 주소와 수신 IP 주소를 모두 공격 대상의 IP 주소로 지정해 보내는 공격은?', o: ['Ping of Death', 'LAND Attack', 'TearDrop', 'SMURFING'], a: 1, e: 'LAND Attack.' },
        { q: '출발지 IP를 공격 대상으로 위조해 브로드캐스트 주소로 ICMP Echo 요청을 보내 응답이 공격 대상에 집중되게 하는 공격은?', o: ['SYN Flooding', 'SMURFING', 'Ping of Death', 'TearDrop'], a: 1, e: '스머핑(SMURFING).' },
        { q: 'TCP 3-way handshake를 악용해 SYN 패킷만 대량으로 보내 서버의 대기 큐를 가득 채우는 공격은?', o: ['SYN Flooding', 'UDP Flooding', 'LAND Attack', 'Bonk'], a: 0, e: 'SYN Flooding.' },
        { q: '패킷 재조립 시 Fragment Offset 값을 변경시켜 수신 측에 과부하를 일으키는 공격은?', o: ['TearDrop', 'Ping of Death', 'Smurf', 'Trinoo'], a: 0, e: 'TearDrop.' },
        { q: '다음 중 DDoS 공격 도구가 아닌 것은?', o: ['Trinoo', 'TFN', 'Stacheldraht', 'Nmap'], a: 3, e: 'Nmap은 네트워크 스캐너입니다.' },
        { q: '목표 조직이 자주 방문하는 웹 사이트를 사전에 감염시켜 방문 시 악성 코드에 감염되게 하는 공격은?', o: ['스피어 피싱', '워터링 홀', '파밍', '스미싱'], a: 1, e: '워터링 홀(Watering Hole).' },
        { q: '정상 프로그램으로 위장해 숨어 있다가 실행 시 활성화되며 자기 복제 능력이 없는 악성 코드는?', o: ['웜', '바이러스', '트로이 목마', '랜섬웨어'], a: 2, e: '트로이 목마.' },
        { q: '인증 유형 중 "지문, 홍채"가 해당하는 것은?', o: ['지식 기반', '소유 기반', '생체 기반', '위치 기반'], a: 2, e: '생체 기반(Something You Are).' },
        { q: '한 번의 로그인으로 여러 시스템에 접근할 수 있게 하는 인증 기술은?', o: ['OTP', 'SSO', 'MFA', 'CAPTCHA'], a: 1, e: 'SSO(Single Sign On).' },
        { q: '접근 통제 정책 중 주체와 객체의 보안 등급을 비교해 시스템이 접근 권한을 부여하는 것은?', o: ['DAC', 'MAC', 'RBAC', 'ABAC'], a: 1, e: 'MAC(강제적 접근 통제).' },
        { q: '영국의 BS7799를 기반으로 구성된 정보보안 관리 국제 표준은?', o: ['ISO 9001', 'ISO 27001', 'ISO 12207', 'ISO 15504'], a: 1, e: 'ISO 27001.' },
        { q: '"절대 신뢰하지 말고 항상 검증하라"는 원칙으로 내부망도 신뢰하지 않는 보안 모델은?', o: ['심층 방어', '제로 트러스트', 'DMZ', '최소 권한'], a: 1, e: '제로 트러스트(Zero Trust).' },
        { type: 'short', q: '특정 조직을 목표로 다양한 기술로 오랜 기간 침투해 거점을 마련한 뒤 정보를 수집·유출하는 지능형 지속 위협 공격의 영문 약어는?', ans: ['APT'], e: 'APT(Advanced Persistent Threat).' },
        { type: 'short', q: '보안 취약점이 공표되거나 패치가 나오기 전에 그 취약점을 이용해 이루어지는 공격은?', ans: ['제로데이 공격', '제로 데이 공격', 'Zero Day Attack', '제로데이', 'Zero-Day'], e: '제로데이(Zero-Day) 공격.' },
        { q: "Ping of Death 공격에 대한 설명으로 옳은 것은?", o: ["송신·수신 IP를 모두 공격 대상으로 설정한다.", "Fragment Offset을 조작한다.", "ICMP 패킷을 정상 크기보다 아주 크게 만들어 보내 대상 시스템을 마비시킨다.", "SYN 패킷만 대량으로 보낸다."], a: 2, e: "LAND: 같은 IP / SYN Flooding: SYN만 / TearDrop: Offset 조작." },
        { q: "인증 유형 중 OTP 토큰, 스마트카드처럼 사용자가 가진 것으로 인증하는 것은?", o: ["지식 기반", "소유 기반", "위치 기반", "생체 기반"], a: 1, e: "지식: 비밀번호 / 소유: OTP·카드 / 생체: 지문·홍채." },
        { q: "정보보호 및 개인정보보호 관리체계에 대한 국내 통합 인증 제도는?", o: ["ISO 9001", "CMMI", "SPICE", "ISMS-P"], a: 3, e: "ISMS-P(한국인터넷진흥원)." }
      ] },
    { no: 2, title: '시스템 보안 구현', topics: ['로그 분석', '보안 솔루션', '취약점 분석'],
      lead: '리눅스·윈도우 로그 파일, 방화벽·IDS·IPS 등 보안 솔루션, 취약점 분석 절차와 도구를 정리합니다.',
      html: R`
<h2>로그 분석</h2>
<p><mark>로그</mark>(Log)는 시스템 사용에 대한 모든 내역을 기록해 놓은 것으로, 시스템 침해 사고 발생 시 해킹의 흔적이나 공격 기법을 파악할 수 있습니다. 로그 분석으로 이상 징후를 탐지합니다.</p>
<h3>리눅스(LINUX) 로그</h3>
<table>
<tr><th>로그</th><th>파일명</th><th>내용</th><th>확인 명령</th></tr>
<tr><td><mark>wtmp</mark></td><td>/var/log/wtmp</td><td>성공한 로그인/로그아웃 정보, 시스템 부팅·종료 정보</td><td><code>last</code></td></tr>
<tr><td><mark>utmp</mark></td><td>/var/run/utmp</td><td><b>현재 로그인한 사용자</b>의 상태 정보</td><td><code>who</code>, <code>w</code>, <code>users</code></td></tr>
<tr><td><mark>btmp</mark></td><td>/var/log/btmp</td><td><b>실패한 로그인</b> 정보</td><td><code>lastb</code></td></tr>
<tr><td><mark>lastlog</mark></td><td>/var/log/lastlog</td><td>각 사용자의 마지막 로그인 정보</td><td><code>lastlog</code></td></tr>
<tr><td><mark>secure</mark></td><td>/var/log/secure</td><td>원격 접속 등 인증·보안 관련 로그(SSH, su)</td><td><code>cat</code></td></tr>
<tr><td><mark>messages</mark></td><td>/var/log/messages</td><td>시스템 전반의 로그(커널, 데몬)</td><td><code>cat</code></td></tr>
<tr><td><mark>dmesg</mark></td><td>/var/log/dmesg</td><td>부팅 시 커널 메시지(장치 인식)</td><td><code>dmesg</code></td></tr>
<tr><td><mark>xferlog</mark></td><td>/var/log/xferlog</td><td>FTP 파일 전송 내역</td><td><code>cat</code></td></tr>
<tr><td><mark>sulog</mark></td><td>/var/log/sulog</td><td>su(사용자 전환) 명령 사용 기록</td><td><code>cat</code></td></tr>
<tr><td><mark>pacct</mark></td><td>/var/account/pacct</td><td>사용자가 실행한 명령 기록</td><td><code>lastcomm</code></td></tr>
<tr><td>maillog, cron</td><td>/var/log/maillog, cron</td><td>메일, 예약 작업 로그</td><td></td></tr>
</table>
<p>리눅스 로그 관리: <b>syslog/rsyslog</b>(설정 파일 <code>/etc/rsyslog.conf</code>), <b>logrotate</b>(로그 순환·압축·삭제), 로그 레벨(emerg, alert, crit, err, warning, notice, info, debug).</p>
<h3>윈도우(Windows) 로그</h3>
<p><b>이벤트 뷰어</b>(Event Viewer)로 확인. 응용 프로그램 로그, <b>보안 로그</b>(로그인 성공·실패, 감사 정책), 시스템 로그(드라이버, 서비스), Setup 로그, Forwarded Events. 이벤트 유형: 오류, 경고, 정보, 성공 감사, 실패 감사.</p>
<h3>로그 분석 관련</h3>
<ul>
<li>웹 서버 로그: access log(접속 기록: IP, 시간, 요청 URL, 응답 코드), error log</li>
<li><b>SIEM</b>으로 여러 장비 로그 통합 상관 분석</li>
<li>로그 무결성: 로그 서버 분리 저장, 해시값, WORM 저장소, 접근 통제, 보존 기간 준수</li>
</ul>

<h2>보안 솔루션</h2>
<table>
<tr><th>솔루션</th><th>설명</th></tr>
<tr><td><mark>방화벽</mark>(Firewall)</td><td>기업 내부, 외부 간 트래픽을 모니터링해 시스템의 접근을 허용하거나 차단. 패킷 필터링(IP·포트 기반), 애플리케이션 게이트웨이(프록시), 상태 검사(Stateful Inspection)</td></tr>
<tr><td><mark>웹 방화벽</mark>(WAF)</td><td>웹 기반 공격(SQL 삽입, XSS 등)을 방어하기 위해 웹 서버에 특화된 방화벽. 웹 관련 공격을 감시하고 공격이 웹 서버에 도달하기 전 차단</td></tr>
<tr><td><mark>IDS</mark>(침입 탐지 시스템)</td><td>네트워크에 발생하는 이벤트를 모니터링하고 비인가 사용자에 의한 자원 접근과 보안 정책 위반 행위(침입)를 실시간으로 <b>탐지</b>. <b>오용 탐지</b>(Misuse, 시그니처 기반: 알려진 공격 패턴과 일치 시) / <b>이상 탐지</b>(Anomaly, 행위 기반: 평균적 정상 상태와 비교해 벗어날 때, 제로데이 탐지 가능). HIDS(호스트 기반) / NIDS(네트워크 기반)</td></tr>
<tr><td><mark>IPS</mark>(침입 방지 시스템)</td><td>네트워크에 대한 공격이나 침입을 실시간으로 <b>차단</b>. 방화벽과 IDS를 결합한 형태. 인라인 방식</td></tr>
<tr><td><mark>NAC</mark>(네트워크 접근 제어)</td><td>단말기가 내부 네트워크에 접속을 시도할 때 이를 제어하고 통제하는 기능을 제공. 바이러스나 웜 등 보안 위협으로부터 네트워크 보호. 백신·패치 상태 검사</td></tr>
<tr><td><mark>DLP</mark>(데이터 유출 방지)</td><td>내부 정보의 외부 유출을 방지. 사내 직원이 사용하는 PC와 네트워크상의 모든 정보를 검색하고 메일, 메신저, 웹하드, 네트워크 프린터 등의 사용자 행위를 탐지·통제</td></tr>
<tr><td><mark>ESM</mark>(통합 보안 관리)</td><td>다양한 장비에서 생성되는 로그 및 보안 이벤트를 통합 관리. 방화벽, IDS, IPS 등 이기종 보안 솔루션의 이벤트를 통합 모니터링</td></tr>
<tr><td><mark>SIEM</mark></td><td>다양한 보안 장비와 서버, 네트워크 장비 등으로부터 보안 로그와 이벤트 정보를 수집한 후 정보들 간의 연관성을 분석해 위협 상황을 인지하고 침해 사고에 신속하게 대응. ESM의 진화형(빅데이터 기반)</td></tr>
<tr><td><mark>VPN</mark></td><td>인터넷 같은 공중망에 인증, 암호화, 터널링 기술을 활용해 마치 전용망을 사용하는 효과를 가지는 보안 솔루션. IPSec VPN(3계층), SSL VPN(4~7계층)</td></tr>
<tr><td><mark>UTM</mark>(통합 위협 관리)</td><td>방화벽, IDS, IPS, VPN, 안티바이러스, 이메일 필터링 등 다양한 보안 기능을 하나의 장비로 통합</td></tr>
<tr><td><mark>Anti-DDoS</mark></td><td>DDoS 공격 트래픽 탐지·차단(트래픽 우회·정화)</td></tr>
<tr><td><mark>EDR / XDR</mark></td><td>엔드포인트(단말)에서 위협을 탐지·대응 / 단말·네트워크·클라우드 통합 탐지 대응</td></tr>
<tr><td><mark>SOAR</mark></td><td>보안 오케스트레이션·자동화·대응. 보안 이벤트 대응을 자동화</td></tr>
<tr><td><mark>허니팟</mark>(Honeypot)</td><td>비정상적인 접근을 탐지하기 위해 의도적으로 설치해 둔 함정 시스템. 공격자를 유인해 공격 기법 분석. 허니넷(여러 허니팟의 네트워크)</td></tr>
<tr><td><mark>Secure OS</mark></td><td>보안 커널을 갖춘 운영체제 (4.1.3 참고)</td></tr>
<tr><td><mark>스팸 차단 솔루션</mark></td><td>메일 서버 앞단에 위치해 프록시 메일 서버로 동작. 스팸 메일·악성 코드 차단</td></tr>
<tr><td><mark>DRM</mark></td><td>디지털 저작권 관리 (1과목 1.7.1 참고)</td></tr>
<tr><td><mark>TCP Wrapper</mark></td><td>외부에서 접근하는 클라이언트의 IP를 확인해 서비스(telnet, ftp 등) 접근을 허용·차단</td></tr>
<tr><td><mark>Tripwire</mark></td><td>크래커가 침입해 백도어를 만들어 놓거나 설정 파일을 변경했을 때 분석하는 도구. 파일의 해시값으로 <b>무결성</b> 검사</td></tr>
<tr><td><mark>tcpdump / Wireshark</mark></td><td>네트워크 패킷 캡처·분석 도구</td></tr>
</table>
<div class="memo"><strong>IDS vs IPS</strong>IDS = 탐지(알림) 중심, 미러링 방식 / IPS = 탐지 + 실시간 차단, 인라인 방식 / 방화벽 = 정책(IP·포트) 기반 허용·차단</div>

<h2>취약점 분석</h2>
<p><mark>취약점 분석</mark>은 정보 시스템에 존재하는 보안 약점(취약점)을 찾아내고 그 위험도를 평가해 조치 방안을 마련하는 활동입니다. 「정보통신기반 보호법」에 따라 주요 정보통신기반시설은 정기적으로 취약점 분석·평가를 수행합니다.</p>
<h3>취약점 분석·평가 절차</h3>
<ol>
<li><b>취약점 분석·평가 계획 수립</b>: 대상, 범위, 일정, 인력, 방법</li>
<li><b>대상 선별</b>: 정보 시스템 자산 식별 및 중요도 산정</li>
<li><b>취약점 분석 수행</b>: 관리적·물리적·기술적 취약점 진단 (체크리스트, 진단 도구, 모의 해킹)</li>
<li><b>위험 평가</b>: 자산 가치 × 위협 × 취약점으로 위험도 산정, 우선순위 결정</li>
<li><b>보호 대책 수립 및 이행</b>: 조치 계획, 이행 점검</li>
</ol>
<h3>취약점 분석 방법</h3>
<table>
<tr><th>방법</th><th>설명</th></tr>
<tr><td><mark>정적 분석</mark>(SAST)</td><td>소스 코드를 실행하지 않고 분석해 보안 약점 발견 (Sparrow, Fortify, SonarQube)</td></tr>
<tr><td><mark>동적 분석</mark>(DAST)</td><td>실행 중인 애플리케이션에 요청을 보내 취약점 발견 (OWASP ZAP, Burp Suite)</td></tr>
<tr><td><mark>모의 해킹</mark>(Penetration Test)</td><td>실제 공격자처럼 시스템에 침투를 시도해 취약점 확인. 블랙박스(정보 없이)·화이트박스(정보 제공)·그레이박스</td></tr>
<tr><td><mark>SCA</mark>(소프트웨어 구성 분석)</td><td>오픈소스 라이브러리의 알려진 취약점·라이선스 점검</td></tr>
<tr><td>퍼징(Fuzzing)</td><td>무작위·비정상 입력을 대량 주입해 오류·취약점 발견</td></tr>
<tr><td>취약점 스캐너</td><td>네트워크·서버의 알려진 취약점 자동 점검 (Nessus, OpenVAS, nmap)</td></tr>
</table>
<h3>서버 취약점 점검 항목 예 (주요정보통신기반시설 가이드)</h3>
<ul>
<li>계정 관리: root 원격 접속 제한, 패스워드 복잡성, 계정 잠금 임계값, 불필요한 계정 제거</li>
<li>파일 및 디렉터리 관리: 주요 파일 권한(/etc/passwd 644, /etc/shadow 400), SetUID·SetGID 설정 파일 점검, world writable 파일 점검</li>
<li>서비스 관리: 불필요한 서비스(Finger, Anonymous FTP, r 계열) 비활성화, 최신 패치</li>
<li>로그 관리: 정기적 로그 검토, 로그 기록 정책</li>
</ul>
<h3>위험 관리</h3>
<p>위험 = 자산 × 위협 × 취약점. 위험 대응 전략: <b>위험 회피</b>(위험이 있는 활동 중단), <b>위험 감소</b>(대책 적용), <b>위험 전가</b>(보험, 아웃소싱), <b>위험 수용</b>(감수).</p>
`,
      quiz: [
        { q: '리눅스에서 현재 로그인한 사용자의 상태 정보를 담고 있는 로그 파일은?', o: ['wtmp', 'utmp', 'btmp', 'lastlog'], a: 1, e: 'utmp(who, w 명령). wtmp는 로그인·로그아웃 이력, btmp는 실패한 로그인.' },
        { q: '리눅스에서 실패한 로그인 시도 정보를 기록하며 lastb 명령으로 확인하는 로그는?', o: ['wtmp', 'utmp', 'btmp', 'secure'], a: 2, e: 'btmp.' },
        { q: '네트워크에 대한 공격을 실시간으로 탐지할 뿐 아니라 차단까지 수행하는 보안 솔루션은?', o: ['IDS', 'IPS', 'DLP', 'ESM'], a: 1, e: 'IPS(침입 방지 시스템).' },
        { q: '알려진 공격 패턴(시그니처)과 일치할 때 침입으로 탐지하는 IDS 방식은?', o: ['오용 탐지', '이상 탐지', '행위 기반 탐지', '통계 기반 탐지'], a: 0, e: '오용 탐지(Misuse Detection). 이상 탐지는 정상 상태에서 벗어날 때 탐지.' },
        { q: '내부 정보의 외부 유출을 방지하기 위해 메일, 메신저, 웹하드 등 사용자 행위를 탐지·통제하는 솔루션은?', o: ['NAC', 'DLP', 'WAF', 'VPN'], a: 1, e: 'DLP(Data Loss Prevention).' },
        { q: '단말기가 내부 네트워크에 접속할 때 보안 상태를 검사하고 접근을 통제하는 솔루션은?', o: ['NAC', 'SIEM', 'UTM', 'IDS'], a: 0, e: 'NAC(Network Access Control).' },
        { q: '공격자를 유인하기 위해 의도적으로 설치해 둔 함정 시스템은?', o: ['허니팟', 'DMZ', '프록시', 'Tripwire'], a: 0, e: '허니팟(Honeypot).' },
        { q: '파일의 해시값을 이용해 시스템 파일의 무결성을 검사하고 백도어 설치나 설정 변경을 탐지하는 도구는?', o: ['Tripwire', 'tcpdump', 'Nmap', 'TCP Wrapper'], a: 0, e: 'Tripwire.' },
        { q: '보험 가입처럼 위험을 제3자에게 넘기는 위험 대응 전략은?', o: ['위험 회피', '위험 감소', '위험 전가', '위험 수용'], a: 2, e: '위험 전가.' },
        { type: 'short', q: '여러 보안 장비·서버의 로그와 이벤트를 수집해 상관관계를 분석하고 위협을 탐지·대응하는, ESM이 발전한 형태의 보안 솔루션은? (영문 약어)', ans: ['SIEM'], e: 'SIEM(Security Information and Event Management).' },
        { q: "리눅스에서 커널과 시스템 데몬의 일반 메시지를 기록하는 로그 파일은?", o: ["/var/log/btmp", "/var/log/messages", "/var/log/lastlog", "/var/log/wtmp"], a: 1, e: "wtmp: 로그인 기록, btmp: 실패한 로그인, lastlog: 마지막 로그인." },
        { q: "웹 애플리케이션의 HTTP 트래픽을 검사해 SQL 삽입, XSS 같은 공격을 차단하는 방화벽은?", o: ["NAC", "DLP", "IDS", "WAF"], a: 3, e: "WAF(Web Application Firewall)." },
        { q: "방화벽, IPS, VPN, 안티바이러스 등 여러 보안 기능을 하나의 장비에 통합한 솔루션은?", o: ["ESM", "DRM", "DLP", "UTM"], a: 3, e: "UTM(Unified Threat Management)." }
      ] }
  ] }
);
