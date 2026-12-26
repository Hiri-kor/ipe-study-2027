IPE.add({
  id: 'p', no: 0, kind: 'practical', title: '정보처리 실무 (실기)',
  desc: '필답형 2시간 30분. 필기에서 빠진 실기 범위, C·Java·Python 코드 추적, SQL 작성, 단답·약술 키워드',
  majors: [
  // ============================================================ 1. 실기 안내
  { no: 1, title: '실기 시험 안내', subs: [
    { no: 1, title: '시험 구성과 12개 출제 영역', topics: ['시험 형식', '12개 출제 영역과 학습 페이지', '실기 공부 순서'],
      lead: '실기는 필기 범위 대부분에 더해 필기에서 빠진 항목까지 묻습니다. 영역별로 어느 페이지를 보면 되는지 정리했습니다.',
      html: R`
<h2>시험 형식</h2>
<table>
<tr><th>항목</th><th>내용</th></tr>
<tr><td>과목</td><td>정보처리 실무</td></tr>
<tr><td>방식</td><td><b>필답형</b> (단답형, 약술형, 코드 결과 작성, SQL 작성, 계산)</td></tr>
<tr><td>시간</td><td>2시간 30분</td></tr>
<tr><td>합격 기준</td><td>100점 만점에 <b>60점 이상</b></td></tr>
<tr><td>문항</td><td>보통 20문항 내외, 문항별 배점 상이(부분 점수가 없는 경우가 많음)</td></tr>
<tr><td>출제기준</td><td>2027년 기준은 2026년과 동일(필기만 4과목으로 개편)</td></tr>
</table>
<div class="trap"><strong>실기 채점 주의</strong>영문 약어는 철자까지 정확히, 순서를 묻는 문제는 순서대로, "기호로 쓰시오"는 기호로만 답해야 합니다. 코드 결과는 공백·줄바꿈까지 정확히 씁니다.</div>

<h2>12개 출제 영역과 학습 페이지</h2>
<p>큐넷에 게시된 출제기준(2027.1.1~2029.12.31)의 실기 주요항목·세부항목과, 이 사이트에서 해당 내용을 다루는 페이지입니다. 실기 세세항목은 용어가 아니라 "~할 수 있다" 형태의 수행 능력 문장이라 세부항목까지만 적었습니다.</p>
<table>
<tr><th>실기 영역(주요항목)</th><th>출제기준 세부항목</th><th>주요 내용</th><th>볼 페이지</th></tr>
<tr><td>1. 요구사항 확인</td><td>현행 시스템 분석하기 / 요구사항 확인하기 / 분석모델 확인하기</td><td>현행 시스템 분석, 요구사항 분석 기법, UML, 애자일</td><td><a href="#/p/p-2-1">실기 2.1</a>, <a href="#/p/s1-1-1">1.1.1</a>, <a href="#/p/s1-1-2">1.1.2</a></td></tr>
<tr><td>2. 데이터 입출력 구현</td><td>논리 데이터저장소 확인하기 / 물리 데이터저장소 설계하기 / 데이터 조작 프로시저 작성하기 / 데이터 조작 프로시저 최적화하기</td><td>논리·물리 데이터 저장소, 자료구조, 데이터 조작 프로시저</td><td><a href="#/p/p-2-2">실기 2.2</a>, <a href="#/p/s3-2-1">3.2.1</a>, 2과목 전체</td></tr>
<tr><td>3. 통합 구현</td><td>연계 데이터 구성하기 / 연계 메커니즘 구성하기 / 내외부 연계 모듈 구현하기</td><td>연계 모듈, 연계 방식(EAI, ESB), 형상 관리</td><td><a href="#/p/s1-4-3">1.4.3</a>, <a href="#/p/s1-6-1">1.6.1</a>, <a href="#/p/s1-6-2">1.6.2</a></td></tr>
<tr><td>4. 서버프로그램 구현</td><td>개발환경 구축하기 / 공통 모듈 구현하기 / 서버 프로그램 구현하기 / 배치 프로그램 구현하기</td><td>개발환경, 공통 모듈(결합도·응집도), 배치</td><td><a href="#/p/s3-1-1">3.1.1</a>~<a href="#/p/s3-1-3">3.1.3</a>, <a href="#/p/s1-3-1">1.3.1</a></td></tr>
<tr><td>5. 인터페이스 구현</td><td>인터페이스 설계서 확인하기 / 인터페이스 기능 구현하기 / 인터페이스 구현 검증하기</td><td>인터페이스 설계·기능 구현·검증 도구, 보안</td><td><a href="#/p/s1-9-1">1.9.1</a>~<a href="#/p/s1-9-3">1.9.3</a></td></tr>
<tr><td>6. 화면 설계</td><td>UI 요구사항 확인하기 / UI 설계하기</td><td>UI 요구사항, UI 설계 원칙, 프로토타입</td><td><a href="#/p/s1-2-1">1.2.1</a>, <a href="#/p/s1-2-2">1.2.2</a></td></tr>
<tr><td>7. 애플리케이션 테스트 관리</td><td>애플리케이션 테스트케이스 설계하기 / 애플리케이션 통합 테스트하기 / 애플리케이션 성능 개선하기</td><td>테스트 케이스, 블랙·화이트박스, 통합 테스트, 성능 개선</td><td><a href="#/p/s1-8-1">1.8.1</a>~<a href="#/p/s1-8-3">1.8.3</a></td></tr>
<tr><td>8. SQL 응용</td><td>절차형 SQL 작성하기 / 응용 SQL 작성하기</td><td>DDL·DML·DCL 작성, 절차형 SQL, 결과 계산</td><td><a href="#/p/p-4-1">실기 4.1</a>, <a href="#/p/s2-1-1">2.1.1</a>~<a href="#/p/s2-2-2">2.2.2</a></td></tr>
<tr><td>9. 소프트웨어 개발 보안 구축</td><td>SW개발 보안 설계하기 / SW개발 보안 구현하기</td><td>시큐어 코딩, 암호화, 공격 기법</td><td><a href="#/p/s4-2-1">4.2.1</a>, <a href="#/p/s4-2-2">4.2.2</a>, <a href="#/p/s4-3-1">4.3.1</a></td></tr>
<tr><td>10. 프로그래밍 언어 활용</td><td>기본문법 활용하기 / 언어특성 활용하기 / 라이브러리 활용하기</td><td>C·Java·Python 코드 결과</td><td><a href="#/p/p-3-1">실기 3.1</a>~<a href="#/p/p-3-3">3.3</a>, <a href="#/p/s3-2-1">3.2.1</a>~<a href="#/p/s3-2-3">3.2.3</a></td></tr>
<tr><td>11. 응용 SW 기초 기술 활용</td><td>운영체제 기초 활용하기 / 데이터베이스 기초 활용하기 / 네트워크 기초 활용하기 / 기본 개발환경 구축</td><td>운영체제, 네트워크, DB 활용, 개발환경</td><td><a href="#/p/s3-3-1">3.3.1</a>~<a href="#/p/s3-3-3">3.3.3</a>, 계산 연습 <a href="#/p/p-5-4">실기 5.4</a></td></tr>
<tr><td>12. 제품소프트웨어 패키징</td><td>제품소프트웨어 패키징하기 / 제품소프트웨어 매뉴얼 작성하기 / 제품소프트웨어 버전관리하기</td><td>패키징, DRM, 매뉴얼, 버전 관리, 빌드 도구</td><td><a href="#/p/s1-7-1">1.7.1</a>~<a href="#/p/s1-7-3">1.7.3</a></td></tr>
</table>
<p>신기술 용어와 보안 솔루션(<a href="#/p/s4-1-1">4.1.1</a>~<a href="#/p/s4-3-2">4.3.2</a>), 디자인 패턴(<a href="#/p/s1-3-2">1.3.2</a>)도 실기 단답형 단골입니다.</p>

<h2>실기 공부 순서</h2>
<ol>
<li><b>코드 문제부터</b>: 배점이 크고 매회 C·Java·Python이 여러 문제 나옵니다. 실기 3장의 문제를 손으로 추적하면서 풉니다.</li>
<li><b>SQL</b>: 직접 작성하는 문제와 결과 행 수를 묻는 문제가 나옵니다. 실기 4장.</li>
<li><b>단답·약술 키워드</b>: 디자인 패턴, 테스트 기법, 공격 기법, 신기술 용어를 영문 약어까지 외웁니다. 실기 5장과 필기 페이지의 표.</li>
<li>틀린 문제는 <a href="#/wrong">오답노트</a>에서 반복하고, <a href="#/drill">실기 랜덤 20문제</a>로 마무리합니다.</li>
</ol>
`,
      quiz: [
        { q: '정보처리기사 실기 시험의 방식과 합격 기준으로 옳은 것은?', o: ['객관식, 과목당 40점 이상', '필답형, 100점 만점 60점 이상', '작업형, 70점 이상', '필답형, 과목당 60점 이상'], a: 1, e: "실기는 2시간 30분 동안 답을 직접 쓰는 필답형이며, 100점 만점에 60점 이상이면 합격합니다. 과목당 40점 이상과 전 과목 평균 60점 이상을 함께 보는 것은 객관식인 필기시험입니다." }
      ] }
  ] },
  // ============================================================ 2. 필기에서 빠진 실기 범위
  { no: 2, title: '필기에서 빠진 실기 범위', subs: [
    { no: 1, title: '현행 시스템 분석', topics: ['현행 시스템 파악 절차', '개발 기술 환경 분석', '오픈소스 라이선스'],
      lead: '2027 필기에서는 빠졌지만 실기 출제기준(요구사항 확인)에는 남아 있는 항목입니다.',
      html: R`
<h2>현행 시스템 파악 절차</h2>
<p>현행 시스템 분석은 새로 개발할 시스템의 개발 범위를 명확히 설정하기 위해 현행 시스템이 어떤 하위 시스템으로 구성되어 있고, 어떤 기술 요소를 사용하고 있는지 파악하는 활동입니다.</p>
<table>
<tr><th>단계</th><th>파악 내용</th></tr>
<tr><td>1단계</td><td><b>시스템 구성 현황</b>(업무 기준 기간·지원 업무 시스템 구분), <b>시스템 기능 현황</b>(단위 업무 시스템별 주요 기능), <b>시스템 인터페이스 현황</b>(주고받는 데이터 종류, 형식, 프로토콜, 연계 유형, 주기)</td></tr>
<tr><td>2단계</td><td><b>아키텍처 구성 현황</b>(계층별 기술 요소), <b>소프트웨어 구성 현황</b>(소프트웨어 제품명, 용도, 라이선스 적용 방식, 라이선스 수)</td></tr>
<tr><td>3단계</td><td><b>하드웨어 구성 현황</b>(서버 주요 사양, 수량, 이중화 여부), <b>네트워크 구성 현황</b>(네트워크 장비 위치, 연결 구조, 보안 취약성)</td></tr>
</table>
<div class="memo"><strong>파악 순서</strong>구성·기능·인터페이스 → 아키텍처·소프트웨어 → 하드웨어·네트워크</div>
<h3>플랫폼 기능 분석</h3>
<p>플랫폼은 애플리케이션을 구동시키는 데 필요한 소프트웨어 환경(운영체제, 하드웨어, 프레임워크). 기능 분석 방법: 사용자 인터뷰, 성능 테스트, 산업 동향 조사. 성능 분석 항목: <b>가용성, 응답 시간, 정보 처리 속도, 사용률</b>.</p>

<h2>개발 기술 환경 분석</h2>
<table>
<tr><th>대상</th><th>고려사항</th></tr>
<tr><td>운영체제</td><td><b>가용성</b>(장기간 시스템 운영 시 장애 발생 가능성, 패치 설치를 위한 재부팅), <b>성능</b>(대규모 동시 사용자 요청 처리, 대규모·대용량 파일 작업 처리, 지원 가능한 메모리 크기), <b>기술 지원</b>(제작업체의 안정적인 기술 지원, 여러 사용자들 간의 정보 공유, 오픈소스 여부), <b>주변 기기</b>(설치 가능한 하드웨어, 여러 주변 기기 지원), <b>구축 비용</b>(지원 가능한 하드웨어 비용, 설치할 응용 프로그램의 라이선스 정책 및 비용, 유지 및 관리 비용, <b>총 소유 비용 TCO</b>)</td></tr>
<tr><td>네트워크</td><td>네트워크 구성도, 서버 간 연결, 보안 취약성, 장애 대응(이중화)</td></tr>
<tr><td>DBMS</td><td><b>가용성</b>(장기간 운영 시 장애 가능성, 백업·복구 편의성, DBMS 이중화·복제 지원), <b>성능</b>(대규모 데이터 처리 성능, 대량 거래 처리 성능, 다양한 튜닝 옵션 지원, 비용 기반 질의 최적화 지원), <b>기술 지원</b>, <b>상호 호환성</b>(설치 가능한 운영체제 종류, JDBC·ODBC와의 호환 여부), <b>구축 비용</b>(라이선스 정책 및 비용, 유지·관리 비용, TCO)</td></tr>
<tr><td>미들웨어(WAS)</td><td><b>가용성</b>, <b>성능</b>(다양한 설정 옵션, 가비지 컬렉션 다양한 옵션), <b>기술 지원</b>, <b>구축 비용</b></td></tr>
</table>
<h3>요구사항 정의 관련(실기 보충)</h3>
<ul>
<li>요구사항 분석 시 <b>요구사항 분류, 개념 모델링, 요구사항 할당, 요구사항 협상, 정형 분석</b></li>
<li>요구사항 명세 기법: 정형 명세(Z, VDM, Petri-net), 비정형 명세(자연어, FSM, Decision Table, ER, State Chart)</li>
<li>요구사항 확인: 동료 검토, 워크스루, 인스펙션 (1.4.1 참고)</li>
</ul>

<h2>오픈소스 라이선스</h2>
<p>오픈소스(Open Source)는 누구나 별다른 제한 없이 사용할 수 있도록 소스 코드를 공개한 소프트웨어입니다. 오픈소스 사용 시 라이선스 종류, 사용자 수, 기술의 지속 가능성을 고려합니다.</p>
<table>
<tr><th>라이선스</th><th>특징</th></tr>
<tr><td><mark>GPL</mark></td><td>소스 코드를 수정·배포할 때 <b>파생 저작물도 GPL로 공개</b>해야 함(카피레프트)</td></tr>
<tr><td><mark>LGPL</mark></td><td>라이브러리로 링크만 하는 경우 공개 의무 없음, 라이브러리 수정 시 공개</td></tr>
<tr><td><mark>MPL</mark></td><td>수정한 소스 파일만 공개</td></tr>
<tr><td><mark>BSD / MIT</mark></td><td>저작권 표시만 하면 수정·배포·상업적 이용 자유, 소스 공개 의무 없음</td></tr>
<tr><td><mark>Apache</mark></td><td>BSD와 유사, 특허권 관련 조항 포함</td></tr>
</table>
`,
      quiz: [
        { type: 'short', q: '현행 시스템 파악 절차 중 1단계에서 파악하는 3가지 현황은? (구성·기능·○○○○○ 현황)', ans: ['인터페이스', '시스템 인터페이스', '인터페이스 현황'], e: '현행 시스템 파악의 1단계는 시스템 구성 현황, 시스템 기능 현황, 시스템 인터페이스 현황입니다. 2단계는 아키텍처 구성과 소프트웨어 구성, 3단계는 하드웨어 구성과 네트워크 구성을 파악합니다.' },
        { type: 'short', q: '운영체제·DBMS 선정 시 구축 비용 측면에서 고려하는, 하드웨어·소프트웨어 도입부터 유지보수까지 드는 전체 비용을 뜻하는 영문 약어는?', ans: ['TCO'], e: 'TCO(Total Cost of Ownership, 총 소유 비용)는 도입 가격뿐 아니라 설치, 교육, 운영, 유지보수까지 사용 기간 전체에 드는 비용입니다. 운영체제·DBMS를 고를 때 초기 가격만 보지 않고 TCO를 비교합니다.' },
        { q: '오픈소스 라이선스 중 수정·배포 시 파생 저작물의 소스 코드도 같은 라이선스로 공개해야 하는 것은?', o: ['MIT', 'BSD', 'GPL', 'Apache'], a: 2, e: '파생 저작물의 소스까지 공개해야 하는 카피레프트 라이선스는 GPL입니다. MIT, BSD, Apache는 저작권 표시 등만 지키면 소스를 공개하지 않고도 배포할 수 있습니다.' },
        { q: '현행 시스템 파악 3단계에서 파악하는 것은?', o: ['시스템 기능 현황', '소프트웨어 구성 현황', '하드웨어·네트워크 구성 현황', '아키텍처 구성 현황'], a: 2, e: "1단계는 시스템 구성·기능·인터페이스, 2단계는 아키텍처와 소프트웨어 구성, 3단계는 하드웨어와 네트워크 구성을 파악합니다. 단계마다 무엇을 보는지 짝지어 외웁니다." },
        { type: 'short', q: "현행 시스템 파악 절차의 2단계에서 소프트웨어 구성 현황과 함께 파악하는 것으로, 계층별로 어떤 기술 요소를 쓰는지 나타낸 현황은? (○○○○ 구성 현황)", ans: ["아키텍처", "아키텍처 구성", "아키텍처 구성 현황", "Architecture", "아키텍쳐", "아키텍쳐 구성 현황"], e: "2단계에서는 아키텍처 구성과 소프트웨어 구성을 파악합니다. 1단계는 시스템 구성·기능·인터페이스, 3단계는 하드웨어와 네트워크 구성입니다." },
        { type: 'short', q: "소프트웨어를 자유롭게 쓰고 고칠 수 있게 하되, 그것으로 만든 저작물도 같은 조건으로 공개하게 하는 오픈소스 라이선스의 성격은?", ans: ["카피레프트", "Copyleft", "카피 레프트"], e: "저작권(Copyright)에 빗댄 말로 카피레프트라고 하며 GPL이 대표적입니다. BSD나 MIT는 저작권 표시만 지키면 소스를 공개하지 않아도 되어 카피레프트가 아닙니다." },
        { type: 'short', q: "GPL보다 조건이 느슨해, 라이브러리로 링크해서 쓰기만 하면 내 프로그램의 소스 코드를 공개하지 않아도 되는 라이선스는? (영문 약어)", ans: ["LGPL", "GNU LGPL", "Lesser GPL"], e: "LGPL입니다. 다만 라이브러리 자체를 고쳐 배포하면 고친 라이브러리의 소스는 공개해야 합니다. GPL은 결합해서 만든 프로그램 전체를 GPL로 공개해야 합니다." },
        { type: 'short', q: "수정한 소스 파일은 공개해야 하지만, 함께 쓰는 다른 파일은 공개하지 않아도 되는 모질라 재단의 오픈소스 라이선스는? (영문 약어)", ans: ["MPL", "Mozilla Public License", "모질라 퍼블릭 라이선스"], e: "MPL은 공개 의무가 파일 단위입니다. GPL은 파생 저작물 전체, LGPL은 라이브러리를 기준으로 공개 의무를 따집니다." },
        { type: 'short', q: "소스 공개 의무가 없는 점은 BSD와 비슷하지만, 특허권 사용에 관한 조항을 담고 있는 오픈소스 라이선스는?", ans: ["Apache", "아파치", "Apache License", "아파치 라이선스", "Apache License 2.0", "Apache 2.0"], e: "특허권 조항이 있으면 아파치 라이선스입니다. BSD와 MIT는 저작권 표시만 요구하는 짧은 라이선스로 특허에 관한 내용이 따로 없습니다." },
        { type: 'short', q: "Z, VDM, Petri-net처럼 수학적인 표기로 요구사항을 정확하고 모호하지 않게 적는 명세 기법은?", ans: ["정형 명세", "정형 명세 기법", "정형 명세기법", "정형적 명세", "Formal Specification"], e: "수학적 표기를 쓰면 정형 명세입니다. 비정형 명세는 자연어나 그림으로 적어 이해하기 쉽지만, 사람마다 다르게 읽을 수 있습니다." },
        { type: 'short', q: "요구사항 검토 방법 중 작성자를 제외한 다른 전문가들이 명세서를 검토해 결함을 찾는, 가장 공식적인 방법은?", ans: ["인스펙션", "Inspection"], e: "작성자가 아닌 전문가가 결함을 찾는 공식적인 검토는 인스펙션입니다. 워크스루는 명세서를 미리 나누어 준 뒤 짧은 회의로 오류를 일찍 찾는 비교적 가벼운 방법입니다." },
        { type: 'short', q: "요구사항 검토 방법 중 명세서를 미리 나누어 주어 읽게 한 뒤, 짧은 검토 회의를 열어 오류를 일찍 찾는 방법은?", ans: ["워크스루", "Walkthrough", "Walk-through", "워크 스루"], e: "사전에 자료를 나누어 주고 짧은 회의로 검토하면 워크스루입니다. 인스펙션은 작성자를 뺀 전문가들이 체계적으로 결함을 찾는 더 공식적인 검토입니다." },
        { type: 'short', q: "응답 시간, 보안, 가용성처럼 시스템이 하는 일이 아니라 갖추어야 할 품질이나 제약을 정한 요구사항은?", ans: ["비기능 요구사항", "비기능적 요구사항", "비기능", "Non-functional Requirement", "비기능 요구"], e: "품질과 제약을 정하면 비기능 요구사항입니다. 회원 가입이나 주문처럼 시스템이 제공해야 할 일을 정하면 기능 요구사항입니다." },
        { type: 'short', q: "현행 시스템 파악 1단계에서 단위 업무 시스템마다 어떤 주요 기능을 제공하는지 정리하는 현황은? (시스템 ○○ 현황)", ans: ["기능", "시스템 기능 현황", "기능 현황", "시스템 기능"], e: "1단계는 시스템 구성 현황, 시스템 기능 현황, 시스템 인터페이스 현황입니다. 단위 업무 시스템별 주요 기능을 적는 것이 기능 현황이고, 주고받는 데이터의 종류·형식·프로토콜·주기를 적는 것이 인터페이스 현황입니다." },
        { type: 'short', q: "현행 시스템 파악 2단계에서 소프트웨어 제품명, 용도, 라이선스 적용 방식, 라이선스 수를 정리하는 현황은?", ans: ["소프트웨어 구성 현황", "소프트웨어 구성", "소프트웨어", "SW 구성 현황"], e: "2단계는 계층별 기술 요소를 적는 아키텍처 구성 현황과, 쓰고 있는 소프트웨어 제품과 라이선스를 적는 소프트웨어 구성 현황입니다. 라이선스 수까지 파악해야 새 시스템의 비용을 계산할 수 있습니다." },
        { type: 'short', q: "현행 시스템 파악 3단계에서 서버의 주요 사양, 수량, 이중화 여부를 정리하는 현황은?", ans: ["하드웨어 구성 현황", "하드웨어 구성", "하드웨어", "HW 구성 현황"], e: "3단계는 하드웨어 구성 현황과 네트워크 구성 현황입니다. 서버 사양·수량·이중화 여부는 하드웨어, 네트워크 장비의 위치·연결 구조·보안 취약성은 네트워크 구성 현황에 적습니다." },
        { type: 'short', q: "자연어, 유한 상태 기계(FSM), 결정 테이블, ER 다이어그램, State Chart처럼 수학 기호 없이 요구사항을 적는 명세 기법은?", ans: ["비정형 명세", "비정형 명세 기법", "비정형 명세기법", "비정형적 명세", "Informal Specification"], e: "비정형 명세는 자연어나 그림으로 적어 이해하기 쉽지만 뜻이 모호할 수 있습니다. Z, VDM, Petri-net처럼 수학적 표기로 정확하게 적는 것은 정형 명세입니다." },
        { type: 'short', q: "요구사항 분석 활동 중, 이해관계자들의 요구사항이 서로 충돌하거나 자원이 부족할 때 우선순위를 정하고 합의를 이끌어 내는 활동은?", ans: ["요구사항 협상", "협상", "요구사항협상", "Requirements Negotiation"], e: "요구사항 분석은 요구사항 분류, 개념 모델링, 요구사항 할당, 요구사항 협상, 정형 분석으로 이루어집니다. 모든 요구를 다 들어줄 수 없으므로 충돌하는 요구는 협상으로 조정합니다." },
        { type: 'short', q: "저작권 표시만 남기면 수정·배포·상업적 이용이 자유롭고, 고친 소스 코드를 공개할 의무도 없는 대표적인 오픈소스 라이선스를 하나 쓰시오.", ans: ["MIT", "BSD", "MIT License", "BSD License", "MIT 라이선스", "BSD 라이선스"], e: "BSD와 MIT 라이선스는 저작권 표시만 하면 되고 소스 공개 의무가 없어 가장 느슨합니다. GPL은 파생 저작물도 공개해야 하는 카피레프트이고, Apache는 BSD와 비슷하지만 특허권 조항이 있습니다." },
        { type: 'short', q: "DBMS를 고를 때 살피는 항목 중, 설치할 수 있는 운영체제의 종류와 JDBC·ODBC를 지원하는지를 확인하는 항목은?", ans: ["상호 호환성", "호환성", "상호호환성", "Interoperability"], e: "DBMS의 고려사항은 가용성, 성능, 기술 지원, 상호 호환성, 구축 비용입니다. 운영체제와 접속 API(JDBC·ODBC)에 맞는지는 상호 호환성에서 봅니다." }
      ] },
    { no: 2, title: '데이터 입출력 구현', topics: ['논리·물리 데이터 저장소', '데이터 조작 프로시저 작성', '데이터 조작 프로시저 최적화'],
      lead: '필기에서는 빠지고 실기에만 남은 "데이터 입출력 구현"입니다. 자료구조는 3과목 3.2.1에서 다룹니다.',
      html: R`
<h2>논리·물리 데이터 저장소</h2>
<p>데이터 저장소는 소프트웨어 개발 과정에서 다루는 데이터들을 논리적인 구조로 조직하거나 물리적인 공간에 구축한 것입니다.</p>
<ul>
<li><b>논리 데이터 저장소</b>: 데이터 및 데이터 간의 연관성, 제약 조건을 식별해 논리적인 구조로 조직화(논리 데이터 모델: 개체, 속성, 관계, 정규화 — 2과목 3장)</li>
<li><b>물리 데이터 저장소</b>: 논리 데이터 저장소에 저장된 데이터와 구조들을 소프트웨어가 운용될 환경의 물리적 특성을 고려해 하드웨어적인 저장 장치에 저장(테이블, 인덱스, 뷰, 파티션 — 2과목 4장)</li>
</ul>
<h3>논리 데이터 모델 → 물리 데이터 모델 변환</h3>
<p>엔터티 → 테이블, 속성 → 컬럼, 주식별자 → 기본키, 외래 식별자 → 외래키, 관계 → 관계. 슈퍼타입·서브타입 변환(슈퍼타입 기준 / 서브타입 기준 / 개별타입 기준).</p>
<h3>참조 무결성 제약 조건 (실기 단골)</h3>
<table>
<tr><th>제약</th><th>설명</th></tr>
<tr><td>제한(Restricted)</td><td>다른 테이블이 참조하고 있을 경우 연산 거부</td></tr>
<tr><td>연쇄(Cascade)</td><td>참조되는 테이블에서 튜플을 삭제하면 참조하는 테이블에서도 해당 튜플 삭제</td></tr>
<tr><td>널 값(Nullify)</td><td>참조되는 튜플이 삭제되면 참조하는 테이블의 외래키 값을 NULL로</td></tr>
</table>
<div class="memo"><strong>참조할 때의 옵션</strong><b>RESTRICT</b>=참조하는 행이 있으면 거부 / <b>CASCADE</b>=참조하는 행도 함께 삭제·수정 / <b>SET NULL</b>=외래키를 NULL로 바꿈.</div>

<h2>데이터 조작 프로시저 작성</h2>
<p>데이터 조작 프로시저는 응용 프로그램이 데이터베이스의 데이터를 조회·삽입·수정·삭제하도록 작성한 SQL과 프로그램입니다. 절차형 SQL(프로시저, 트리거, 사용자 정의 함수 — 2과목 1.1)과 응용 프로그램의 DB 접근 기술을 포함합니다.</p>
<h3>DBMS 접속 기술</h3>
<table>
<tr><th>기술</th><th>설명</th></tr>
<tr><td><mark>JDBC</mark></td><td>Java 언어로 다양한 종류의 데이터베이스에 접속하고 SQL 문을 수행할 때 사용되는 표준 API. 1997년 Sun Microsystems</td></tr>
<tr><td><mark>ODBC</mark></td><td>데이터베이스에 접근하기 위한 표준 개방형 API. 개발 언어에 관계없이 사용 가능. 1992년 MS</td></tr>
<tr><td><mark>MyBatis</mark></td><td>JDBC로 데이터베이스에 접속하는 작업을 쉽게 할 수 있도록 지원하는 <b>SQL Mapping 기반</b> 오픈소스 접속 프레임워크. SQL을 XML 파일로 분리해 관리</td></tr>
</table>
<h3>ORM (Object-Relational Mapping)</h3>
<p><mark>ORM</mark>은 객체지향 프로그래밍의 <b>객체</b>(Object)와 관계형 데이터베이스의 <b>데이터</b>(Relation)를 연결(Mapping)하는 기술입니다. SQL을 직접 작성하지 않고 객체로 DB를 다룹니다.</p>
<ul>
<li>프레임워크: <b>JPA</b>, <b>Hibernate</b>(Java), Django ORM, SQLAlchemy(Python), Entity Framework(.NET), Sequelize(Node.js)</li>
<li>장점: 직관적·가독성 좋은 코드, 재사용·유지보수 용이, DBMS 종속성 감소 / 단점: 복잡한 쿼리는 성능 저하·작성 어려움, 학습 비용</li>
<li><b>ORM 매핑 불일치</b>(Paradigm Mismatch): 세분성, 상속성, 일치(식별성), 연관성, 탐색</li>
</ul>
<h3>동적 SQL vs 정적 SQL</h3>
<ul>
<li><b>정적 SQL</b>: SQL 문이 고정되어 컴파일 시점에 결정. 빠르고 안정적</li>
<li><b>동적 SQL</b>: 실행 시점에 조건에 따라 SQL을 조합. 유연하지만 SQL 삽입 위험 → 바인딩 변수 사용</li>
</ul>
[[code]]
// JDBC 기본 흐름
Connection conn = DriverManager.getConnection(url, user, pw);
PreparedStatement ps = conn.prepareStatement("SELECT 이름 FROM 학생 WHERE 학번 = ?");
ps.setInt(1, 2027001);
ResultSet rs = ps.executeQuery();
while (rs.next()) System.out.println(rs.getString("이름"));
rs.close(); ps.close(); conn.close();
[[/code]]
<div class="memo"><strong>DB 연결 기술</strong><b>JDBC</b>=Java에서 DB에 연결하는 API / <b>ODBC</b>=언어와 DBMS에 관계없는 표준 API / <b>MyBatis</b>=SQL을 XML로 분리해 객체와 연결 / <b>ORM</b>=객체와 테이블을 자동으로 연결.</div>

<h2>데이터 조작 프로시저 최적화</h2>
<p>데이터 조작 프로시저의 성능을 향상시키기 위해 쿼리 성능을 개선하는 것입니다. 실행 계획 분석, 인덱스 활용, SQL 재작성, 힌트 사용 등(2과목 4.5 SQL 성능 튜닝 참고).</p>
<h3>쿼리 성능 측정·개선 도구</h3>
<ul>
<li><b>APM</b>(Application Performance Management): 애플리케이션 성능 관리 — 리소스 방식(Nagios, Zabbix, Cacti), 엔드투엔드 방식(VisualVM, 제니퍼, 스카우터)</li>
<li><b>TKPROF</b>: 실행되는 SQL 문은 모두 SQL 트레이스 파일에 저장되는데, 이 파일을 사람이 읽기 쉬운 형태로 변환해 분석</li>
<li><b>EXPLAIN PLAN</b>: SQL 문의 실행 계획(분석, 해석) 정보 확인</li>
</ul>
<h3>최적화 방법</h3>
<ul>
<li><b>옵티마이저</b> 이해: 규칙 기반(RBO) / 비용 기반(CBO)</li>
<li><b>힌트</b>로 실행 계획 제어: <code>/*+ INDEX */</code>, <code>/*+ FULL */</code>, <code>/*+ USE_NL */</code></li>
<li>부분 범위 처리, 인덱스 스캔 활용, 불필요한 정렬 제거, 조인 순서·방식 조정</li>
<li>프로시저 내부: 커서 대신 집합 연산, 대량 처리(BULK COLLECT, FORALL), 반복문 안의 SQL 최소화, 바인드 변수</li>
</ul>
<p>자료구조(스택, 큐, 트리, 그래프, 순회)는 2027 기준에서 3과목으로 옮겨졌으니 <a href="#/p/s3-2-1">3.2.1 기본문법 활용</a>에서 공부하세요.</p>
`,
      quiz: [
        { type: 'short', q: '객체지향 프로그래밍의 객체와 관계형 데이터베이스의 데이터를 연결(Mapping)하는 기술은? (영문 약어)', ans: ['ORM'], e: 'ORM(Object-Relational Mapping)은 객체와 관계형 데이터베이스의 테이블을 자동으로 이어 주어, SQL을 직접 쓰지 않고 객체를 다루듯 데이터를 저장·조회하게 합니다. JPA, Hibernate, Django ORM 등이 있습니다. 객체와 테이블의 구조 차이(상속, 연관 관계 등)는 패러다임 불일치라고 합니다.' },
        { type: 'short', q: 'JDBC로 DB에 접속하는 작업을 쉽게 지원하며 SQL을 XML로 분리하는 SQL Mapping 기반 오픈소스 접속 프레임워크는?', ans: ['MyBatis', '마이바티스', 'mybatis'], e: 'SQL을 XML 파일로 분리해 객체와 연결하는 SQL Mapping 프레임워크는 MyBatis입니다. SQL을 직접 쓴다는 점이 SQL을 자동으로 만들어 주는 ORM(Hibernate 등)과 다릅니다.' },
        { type: 'short', q: 'SQL 트레이스 파일을 사람이 읽기 쉬운 형태로 변환해 주는 Oracle 성능 분석 도구는?', ans: ['TKPROF', 'tkprof'], e: 'SQL 트레이스 파일은 그대로 읽기 어려우므로 TKPROF로 변환해 실행 횟수, 처리 시간, 읽은 블록 수 등을 확인합니다. EXPLAIN PLAN은 실행하지 않고 실행 계획만 보여주는 명령이라 구분합니다.' },
        { q: 'Java 언어로 다양한 데이터베이스에 접속하고 SQL을 수행하는 표준 API는?', o: ['ODBC', 'JDBC', 'ORM', 'JPA'], a: 1, e: 'Java에서 DB에 접속하는 표준 API는 JDBC입니다. ODBC는 언어에 관계없이 쓰는 마이크로소프트의 표준, ORM은 객체와 테이블을 연결하는 기술, JPA는 Java의 ORM 표준입니다.' },
        { type: 'short', q: "개발 언어나 DBMS의 종류와 관계없이 데이터베이스에 접근할 수 있도록 마이크로소프트가 만든 표준 개방형 API는? (영문 약어)", ans: ["ODBC", "Open Database Connectivity"], e: "언어와 관계없이 쓰면 ODBC(Open Database Connectivity)입니다. JDBC는 Java에서 데이터베이스에 접속하는 API입니다." },
        { type: 'short', q: "SQL을 어떤 방법과 순서로 실행할지 여러 실행 계획을 비교해 가장 효율적인 것을 고르는 DBMS의 구성 요소는?", ans: ["옵티마이저", "Optimizer", "질의 최적화기", "최적화기"], e: "실행 계획을 세우는 것은 옵티마이저입니다. 힌트는 개발자가 옵티마이저에게 원하는 실행 방법을 알려 주는 것이고, EXPLAIN PLAN은 세워진 계획을 확인하는 명령입니다." },
        { type: 'short', q: "테이블과 인덱스의 통계 정보로 예상 비용을 계산해, 비용이 가장 적은 실행 계획을 고르는 옵티마이저는? (영문 약어)", ans: ["CBO", "Cost Based Optimizer", "비용 기반 옵티마이저", "비용기반 옵티마이저"], e: "통계 정보로 비용을 계산하면 비용 기반 옵티마이저(CBO)입니다. 규칙 기반 옵티마이저(RBO)는 미리 정해 둔 우선순위 규칙에 따라 실행 계획을 고릅니다." },
        { type: 'short', q: "SQL 문에 /*+ INDEX(...) */처럼 적어, 옵티마이저에게 원하는 실행 방법을 알려 주는 것은?", ans: ["힌트", "Hint", "SQL 힌트", "옵티마이저 힌트"], e: "실행 방법을 직접 알려 주는 것은 힌트입니다. 통계 정보가 부족하거나 옵티마이저의 선택이 알맞지 않을 때 인덱스나 조인 방식을 지정하려고 씁니다." },
        { type: 'short', q: "외래키에 지정하는 옵션으로, 부모 테이블의 행을 삭제하면 그 행을 참조하는 자식 테이블의 행도 함께 삭제하는 것은? (영문)", ans: ["CASCADE", "ON DELETE CASCADE", "연쇄"], e: "함께 삭제하면 CASCADE입니다. RESTRICT는 참조하는 행이 있으면 삭제를 거부하고, SET NULL은 자식의 외래키 값만 NULL로 바꿉니다." },
        { type: 'short', q: "SQL 문장을 미리 정해 두지 않고, 실행할 때 조건에 따라 문자열로 조합해 실행하는 방식의 SQL은?", ans: ["동적 SQL", "Dynamic SQL", "동적SQL", "다이나믹 SQL"], e: "실행 시점에 조합하면 동적 SQL입니다. 유연하지만 입력값을 그대로 이어 붙이면 SQL 삽입에 약합니다. 정적 SQL은 문장이 고정되어 있어 미리 검사하고 최적화하기 쉽습니다." },
        { type: 'short', q: "SQL의 값 자리를 비워 두고 실행할 때 값을 따로 넣는 변수로, SQL 삽입을 막고 실행 계획을 다시 쓸 수 있게 하는 것은?", ans: ["바인드 변수", "바인딩 변수", "Bind Variable", "바인드변수", "바인딩변수"], e: "값을 따로 넣는 바인드 변수를 쓰면 입력값이 SQL 문법으로 해석되지 않습니다. Java에서는 PreparedStatement의 물음표 자리에 setInt, setString 등으로 값을 넣습니다." },
        { type: 'short', q: "애플리케이션의 응답 시간과 자원 사용량을 계속 살펴 성능을 관리하는 활동이나 도구를 뜻하는 영문 약어는? (예: 제니퍼, 스카우터)", ans: ["APM", "Application Performance Management", "Application Performance Monitoring"], e: "APM은 애플리케이션의 성능을 관리합니다. Nagios나 Zabbix처럼 자원을 살피는 방식과, 제니퍼나 스카우터처럼 요청의 처음부터 끝까지 살피는 방식이 있습니다." },
        { type: 'short', q: "외래키의 값은 참조하는 테이블의 기본키에 있는 값이거나 NULL이어야 한다는 제약은? (○○ 무결성)", ans: ["참조", "참조 무결성", "Referential Integrity", "참조무결성"], e: "외래키에 관한 것은 참조 무결성입니다. 개체 무결성은 기본키가 NULL이거나 중복될 수 없다는 것, 도메인 무결성은 속성의 값이 정해진 범위 안에 있어야 한다는 것입니다." },
        { type: 'short', q: "외래키 옵션 중, 부모 테이블의 행이 삭제되면 그 행을 참조하던 자식 테이블의 외래키 값을 NULL로 바꾸는 것은? (영문)", ans: ["SET NULL", "ON DELETE SET NULL", "SETNULL", "Nullify"], e: "SET NULL은 자식 행을 지우지 않고 외래키만 NULL로 바꿉니다. 자식 행까지 함께 지우는 것은 CASCADE, 참조하는 행이 있으면 삭제를 거부하는 것은 RESTRICT입니다." },
        { type: 'short', q: "외래키 옵션 중, 자식 테이블에 참조하는 행이 남아 있으면 부모 테이블 행의 삭제나 수정을 거부하는 것은? (영문)", ans: ["RESTRICT", "ON DELETE RESTRICT", "Restricted"], e: "RESTRICT(제한)는 참조하는 행이 있으면 연산 자체를 거부해 고아 행이 생기지 않게 합니다. CASCADE는 함께 삭제하고, SET NULL은 외래키를 NULL로 바꿉니다." },
        { type: 'short', q: "SQL 문이 프로그램에 고정되어 있어 컴파일할 때 결정되고, 빠르고 안정적이지만 조건에 따라 바꾸기 어려운 SQL은?", ans: ["정적 SQL", "Static SQL", "정적SQL", "스태틱 SQL"], e: "정적 SQL은 문장이 미리 정해져 있어 빠르고 안전합니다. 실행할 때 조건에 따라 문자열로 조합하는 동적 SQL은 유연하지만 SQL 삽입을 막으려면 바인드 변수를 써야 합니다." },
        { type: 'short', q: "SQL 문을 실제로 실행하지 않고, 어떤 인덱스와 조인 방법을 쓸지 등 실행 계획 정보를 확인하는 명령은?", ans: ["EXPLAIN PLAN", "EXPLAIN", "EXPLAIN PLAN FOR"], e: "EXPLAIN PLAN은 옵티마이저가 고른 실행 계획을 보여 줍니다. 실제로 실행된 SQL의 트레이스 파일을 읽기 쉽게 바꾸는 것은 TKPROF로, 둘을 함께 써서 느린 쿼리를 찾습니다." },
        { type: 'short', q: "통계 정보 대신 미리 정해 둔 우선순위 규칙(예: 인덱스가 있으면 인덱스를 먼저 씀)에 따라 실행 계획을 고르는 옵티마이저는? (영문 약어)", ans: ["RBO", "Rule Based Optimizer", "규칙 기반 옵티마이저", "규칙기반 옵티마이저"], e: "RBO는 정해진 규칙의 순위로 실행 계획을 고릅니다. 테이블과 인덱스의 통계로 예상 비용을 계산해 가장 싼 계획을 고르는 것은 CBO이며, 요즘 DBMS는 주로 CBO를 씁니다." },
        { type: 'short', q: "ORM에서 객체와 관계형 테이블이 세분성, 상속성, 식별성(일치), 연관성, 탐색 방식에서 서로 맞지 않아 생기는 문제를 뜻하는 말은?", ans: ["패러다임 불일치", "Paradigm Mismatch", "매핑 불일치", "패러다임불일치", "객체-관계 불일치", "임피던스 불일치"], e: "객체는 상속과 참조로 연결되고 테이블은 외래키와 조인으로 연결되는 등 표현 방식이 달라 생기는 차이를 패러다임 불일치라고 합니다. ORM 프레임워크(JPA, Hibernate 등)가 이 차이를 대신 맞춰 줍니다." },
        { type: 'short', q: "JDBC에서 PreparedStatement로 SELECT 문을 실행해 결과 행들을 ResultSet으로 돌려받는 메소드는?", ans: ["executeQuery", "executeQuery()", "ps.executeQuery()", "ps.executeQuery"], e: "SELECT처럼 결과 행이 있는 문장은 executeQuery()로 실행해 ResultSet을 받고 rs.next()로 한 행씩 읽습니다. INSERT·UPDATE·DELETE는 executeUpdate()로 실행하며 바뀐 행의 수를 돌려받습니다." }
      ] }
  ] },
  // ============================================================ 3. 코드 추적
  { no: 3, title: '프로그래밍 언어 — 코드 추적', subs: [
    { no: 1, title: 'C 언어', topics: ['C 코드 추적 요령', '자주 나오는 패턴'],
      lead: '포인터, 배열, 구조체, 재귀, static, switch 같은 실기 단골 패턴입니다. 종이에 변수 표를 그리며 직접 풀어 보세요.',
      html: R`
<h2>C 코드 추적 요령</h2>
<ul>
<li>변수 값이 바뀔 때마다 <b>표</b>를 그려 기록합니다(반복문은 회차별로).</li>
<li><code>printf</code>의 서식(<code>%d</code>, <code>%c</code>, <code>%s</code>)과 공백·줄바꿈(<code>\n</code>)을 정확히 옮깁니다.</li>
<li>정수 나눗셈은 몫만 남습니다(<code>7/2 = 3</code>), <code>%</code>는 나머지.</li>
<li>배열 인덱스는 0부터, 문자열 끝에는 <code>'\0'</code>이 있습니다.</li>
</ul>

<h2>자주 나오는 패턴</h2>
<table>
<tr><th>패턴</th><th>포인트</th></tr>
<tr><td>포인터와 배열</td><td><code>*(p + i) == p[i] == a[i]</code>, <code>p++</code>는 다음 원소로 이동, <code>*p + 1</code>은 값에 1을 더함(우선순위)</td></tr>
<tr><td>값 전달 vs 주소 전달</td><td>값으로 넘기면 원본 변화 없음, 주소(<code>&amp;a</code>)로 넘겨 <code>*x</code>를 바꾸면 원본 변화</td></tr>
<tr><td>static 지역 변수</td><td>처음 한 번만 초기화되고 함수 호출이 끝나도 값 유지</td></tr>
<tr><td>재귀</td><td>호출 트리를 그리고, 가장 깊은 호출부터 값을 돌려받으며 계산</td></tr>
<tr><td>switch</td><td><code>break</code>가 없으면 아래 case로 계속 실행(fall-through)</td></tr>
<tr><td>구조체</td><td><code>s.멤버</code>, 포인터는 <code>p-&gt;멤버</code></td></tr>
<tr><td>2차원 배열</td><td><code>a[행][열]</code>, 대각선은 <code>a[i][i]</code>, 역대각선은 <code>a[i][n-1-i]</code></td></tr>
<tr><td>문자열</td><td><code>strlen</code>은 <code>'\0'</code> 제외 길이, <code>s + 2</code>는 3번째 글자부터의 문자열</td></tr>
</table>
[[code]]
/* 2진수 변환 (자주 나오는 형태) */
int n = 13, bin[8], i = 0;
while (n > 0) { bin[i++] = n % 2; n /= 2; }
for (int j = i - 1; j >= 0; j--) printf("%d", bin[j]);   /* 1101 */
[[/code]]
<div class="trap"><strong>포인터와 static</strong><code>*p + 1</code>은 <b>값</b>에 1을 더하고, <code>*(p + 1)</code>은 <b>다음 칸의 값</b>입니다. <code>static</code> 지역 변수는 처음 한 번만 초기화되고, 함수가 끝나도 값이 남습니다.</div>
`,
      quiz: [
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
int main() {
    int a[] = {10, 20, 30, 40, 50};
    int *p = a + 1;
    printf("%d ", *p + 1);
    printf("%d ", *(p + 2));
    p += 2;
    printf("%d", p[1]);
    return 0;
}`, ans: ['21 40 50'], e: 'p는 a[1](20). *p+1 = 21, *(p+2) = a[3] = 40, p += 2 → a[3], p[1] = a[4] = 50.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
int f(int n) {
    if (n <= 2) return 1;
    return f(n - 1) + f(n - 2);
}
int main() {
    printf("%d", f(7));
    return 0;
}`, ans: ['13'], e: 'f(1)과 f(2)는 1이고 그 뒤로는 앞의 두 값을 더하는 피보나치 수열입니다. f(3) = 2, f(4) = 3, f(5) = 5, f(6) = 8, f(7) = 5 + 8 = 13입니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
int counter() {
    static int c = 0;
    c += 2;
    return c;
}
int main() {
    int s = 0;
    for (int i = 0; i < 3; i++) s += counter();
    printf("%d", s);
    return 0;
}`, ans: ['12'], e: 'static 지역 변수는 처음 한 번만 0으로 초기화되고 함수가 끝나도 값이 남습니다. 그래서 counter()는 2, 4, 6을 돌려주고 합은 12입니다. static이 없으면 매번 0에서 시작해 2 × 3 = 6이 됩니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
struct st { char name[10]; int score; };
int main() {
    struct st s[3] = {{"kim", 80}, {"lee", 95}, {"park", 70}};
    struct st *p = s;
    int max = 0;
    for (int i = 0; i < 3; i++)
        if ((p + i)->score > s[max].score) max = i;
    printf("%s %d", s[max].name, (p + 2)->score);
    return 0;
}`, ans: ['lee 70'], e: 'p는 배열 s의 첫 원소를 가리키므로 (p + i)->score는 s[i].score와 같습니다. 반복문이 점수가 가장 큰 lee(95)의 인덱스 1을 max에 남기고, (p + 2)->score는 세 번째 원소 park의 70입니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
#include <string.h>
int main() {
    char str[] = "PROGRAM";
    int cnt = 0;
    for (int i = 0; str[i] != '\0'; i++)
        if (str[i] == 'R') cnt++;
    printf("%d %d", cnt, (int)strlen(str));
    return 0;
}`, ans: ['2 7'], e: 'PROGRAM에는 R이 두 번 나오므로 cnt는 2이고, strlen은 끝의 널 문자를 세지 않으므로 길이는 7입니다. 서식 사이의 빈칸까지 2 7로 출력됩니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
int main() {
    int n = 3, r = 0;
    switch (n) {
        case 1: r += 1;
        case 3: r += 3;
        case 5: r += 5; break;
        default: r += 100;
    }
    printf("%d", r);
    return 0;
}`, ans: ['8'], e: 'switch는 맞는 case에서 시작해 break를 만날 때까지 아래 case도 계속 실행합니다(fall-through). n = 3이라 case 3의 r += 3과 case 5의 r += 5를 실행하고 break로 빠져 8입니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
int main() {
    int a[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
    int sum = 0;
    for (int i = 0; i < 3; i++) sum += a[i][2 - i];
    printf("%d", sum);
    return 0;
}`, ans: ['15'], e: 'i가 0, 1, 2일 때 a[i][2 − i]는 a[0][2] = 3, a[1][1] = 5, a[2][0] = 7로, 오른쪽 위에서 왼쪽 아래로 내려가는 대각선입니다. 합은 15입니다. a[i][i]였다면 1 + 5 + 9로 합은 같은 15지만 고르는 칸은 다릅니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
int main() {
    int i = 0, sum = 0;
    while (i < 10) {
        i++;
        if (i % 2 == 0) continue;
        sum += i;
    }
    printf("%d", sum);
    return 0;
}`, ans: ['25'], e: 'i가 짝수이면 continue 때문에 더하지 않고 다음 반복으로 넘어가므로 홀수만 더합니다. 1 + 3 + 5 + 7 + 9 = 25입니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
void swap1(int x, int y) { int t = x; x = y; y = t; }
void swap2(int *x, int *y) { int t = *x; *x = *y; *y = t; }
int main() {
    int a = 3, b = 7;
    swap1(a, b);
    printf("%d %d ", a, b);
    swap2(&a, &b);
    printf("%d %d", a, b);
    return 0;
}`, ans: ['3 7 7 3'], e: 'swap1은 값을 복사해 받으므로(값에 의한 호출) 함수 안의 x, y만 바뀌고 main의 a, b는 그대로 3 7입니다. swap2는 주소를 받아 *x, *y로 원본을 직접 고치므로(주소에 의한 호출) a = 7, b = 3이 됩니다. 그래서 3 7 7 3입니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
int main() {
    int n = 13, bin[8], i = 0;
    while (n > 0) { bin[i++] = n % 2; n /= 2; }
    for (int j = i - 1; j >= 0; j--) printf("%d", bin[j]);
    return 0;
}`, ans: ['1101'], e: '2로 나눈 나머지가 1, 0, 1, 1 순서로 bin에 저장되고, 두 번째 반복문이 뒤에서부터 출력하므로 13의 2진수인 1101이 나옵니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
int main() {
    char s[] = "KOREA";
    char *p = s;
    printf("%c", *(p + 3));
    printf("%s", p + 2);
    return 0;
}`, ans: ['EREA'], e: 'p는 KOREA의 첫 글자를 가리킵니다. *(p + 3)은 인덱스 3의 문자 E, p + 2는 인덱스 2부터 널 문자 전까지의 문자열 REA라서 이어 출력하면 EREA입니다.' },
        { type: 'short', q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int a[5] = {5, 3, 8, 1, 4};
    int i, j, t;
    for (i = 0; i < 4; i++)
        for (j = 0; j < 4 - i; j++)
            if (a[j] > a[j + 1]) { t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; }
    for (i = 0; i < 5; i++) printf("%d", a[i]);
    return 0;
}`, ans: ["13458"], e: "버블 정렬(오름차순)입니다. 한 바퀴마다 인접한 두 값을 비교해 큰 값을 뒤로 보내므로 가장 큰 값이 맨 끝에 자리 잡습니다. 1회전 뒤 3 5 1 4 8, 2회전 3 1 4 5 8, 3회전 1 3 4 5 8입니다. %d를 공백 없이 찍으므로 13458입니다." },
        { type: 'short', q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int a = 12, b = 10;
    printf("%d %d %d %d", a & b, a | b, a ^ b, a << 2);
    return 0;
}`, ans: ["8 14 6 48"], e: "12 = 1100, 10 = 1010. & → 1000(8), | → 1110(14), ^ → 0110(6), 12 << 2 = 12 × 4 = 48." },
        { type: 'short', q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int a = 0, b = 5;
    if (a != 0 && b++ > 3) printf("X");
    if (a == 0 || b++ > 3) printf("Y");
    printf("%d", b);
    return 0;
}`, ans: ["Y5"], e: "&&는 앞이 거짓이면, ||는 앞이 참이면 뒤를 계산하지 않습니다(단축 평가). 두 번 모두 b++가 실행되지 않아 b는 5." },
        { type: 'short', q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
struct node { int v; struct node *next; };
int main() {
    struct node a = {1, NULL}, b = {2, NULL}, c = {3, NULL};
    a.next = &b; b.next = &c;
    struct node *p = &a;
    int s = 0;
    while (p != NULL) { s = s * 10 + p->v; p = p->next; }
    printf("%d", s);
    return 0;
}`, ans: ["123"], e: "a.next = &b, b.next = &c로 a → b → c 연결 리스트가 됩니다. p가 a부터 next를 따라가며 s = s × 10 + v를 하므로 0 → 1 → 12 → 123이고, c의 next가 NULL이라 반복이 끝납니다. p->v는 (*p).v와 같습니다." },
        { type: 'short', q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
void r(char *s) {
    if (*s == '\0') return;
    r(s + 1);
    printf("%c", *s);
}
int main() {
    r("ABCD");
    return 0;
}`, ans: ["DCBA"], e: "r은 먼저 r(s + 1)로 다음 글자로 들어가고, 돌아온 뒤에 자기 글자를 출력합니다. 가장 깊은 D부터 출력하며 돌아 나오므로 DCBA로 거꾸로 찍힙니다. printf가 재귀 호출보다 앞에 있었다면 ABCD입니다." },
        { type: 'short', q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int a[3][4] = {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}};
    int *p = &a[0][0];
    printf("%d %d %d", *(p + 5), *(*(a + 2) + 1), a[1][3]);
    return 0;
}`, ans: ["6 10 8"], e: "2차원 배열은 행 순서로 연속 저장됩니다. p + 5 → 6번째 값 6, *(*(a + 2) + 1) = a[2][1] = 10, a[1][3] = 8." },
        { type: 'short', q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int x = 7, y = 3;
    int m = (x > y) ? x-- : y++;
    printf("%d %d %d", m, x, y);
    return 0;
}`, ans: ["7 6 3"], e: "x > y가 참이라 x--가 선택됩니다. 후위 감소라 m에는 7이 들어가고 x는 6이 됩니다. y++는 실행되지 않습니다." },
        { type: 'short', q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int cnt = 0;
    for (int n = 2; n <= 20; n++) {
        int p = 1;
        for (int d = 2; d * d <= n; d++)
            if (n % d == 0) { p = 0; break; }
        cnt += p;
    }
    printf("%d", cnt);
    return 0;
}`, ans: ["8"], e: "안쪽 반복은 2부터 √n까지(d × d ≤ n) 나누어떨어지는 수가 있는지 보고, 있으면 p = 0으로 소수가 아님을 표시합니다. 2~20의 소수는 2, 3, 5, 7, 11, 13, 17, 19의 8개입니다. 2와 3은 처음부터 d × d > n이라 안쪽 반복을 돌지 않고 p = 1로 남습니다." },
        { type: 'short', q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
#include <string.h>
int main() {
    char a[20] = "IPE", b[10] = "2027";
    strcat(a, b);
    printf("%d %s %d", (int)strlen(a), a, strcmp("abc", "abd") < 0);
    return 0;
}`, ans: ["7 IPE2027 1"], e: "strcat으로 \"IPE2027\"(길이 7). strcmp(\"abc\", \"abd\")는 c < d라 음수 → < 0은 참(1)." },
        { type: 'short', q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int a = 10;
    int *p = &a;
    int **pp = &p;
    **pp += 5;
    *p *= 2;
    printf("%d", a);
    return 0;
}`, ans: ["30"], e: "p는 a의 주소, pp는 p의 주소이므로 *p와 **pp는 모두 a 자신입니다. **pp += 5로 a = 15, *p *= 2로 a = 30입니다. *pp까지만 쓰면 p(주소)이고, **pp까지 가야 값입니다." },
        { type: 'short', q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int g = 10;
void f() {
    int g = 1;
    g++;
    printf("%d ", g);
}
int main() {
    f();
    g += 5;
    printf("%d", g);
    return 0;
}`, ans: ["2 15"], e: "f 안에서 선언한 int g는 지역 변수라 같은 이름의 전역 g를 가립니다. 지역 g가 1 → 2가 되어 2를 찍고, 함수가 끝나면 사라집니다. main의 g는 전역 변수라 10 + 5 = 15입니다." },
        { type: 'short', q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int n = 2, s = 0;
    switch (n) {
        case 1: s += 1;
        case 2: s += 2;
        default: s += 10;
        case 3: s += 3; break;
        case 4: s += 4;
    }
    printf("%d", s);
    return 0;
}`, ans: ["15"], e: "case 2부터 break를 만날 때까지 아래로 실행합니다(default도 지나감): 2 + 10 + 3 = 15." },
        { type: 'short', q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    char c = 'A';
    c += 2;
    printf("%c%d", c, c - 'A');
    return 0;
}`, ans: ["C2"], e: "문자는 아스키 코드 정수로 저장되어 계산할 수 있습니다. 'A'(65) + 2 = 67은 'C'라 %c로 찍으면 C, c − 'A' = 67 − 65 = 2를 %d로 찍으면 2입니다. 붙여 찍으므로 C2입니다." },
        { type: 'short', q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
#include <string.h>
int main() {
    char *s[] = {"apple", "kiwi", "banana"};
    int i, max = 0;
    for (i = 1; i < 3; i++)
        if (strlen(s[i]) > strlen(s[max])) max = i;
    printf("%s %c", s[max], s[1][2]);
    return 0;
}`, ans: ["banana w"], e: "max는 0(apple, 5글자)에서 시작해 kiwi(4글자)는 짧아 그대로, banana(6글자)는 더 길어 max = 2가 됩니다. s[1][2]는 두 번째 문자열 kiwi의 인덱스 2, 곧 세 번째 글자 w입니다. 인덱스는 0부터 셉니다." },
        { type: 'short', q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int i = 0, s = 0;
    do {
        i++;
        if (i % 3 == 0) continue;
        s += i;
    } while (i < 10);
    printf("%d", s);
    return 0;
}`, ans: ["37"], e: "do-while은 조건을 뒤에서 검사합니다. i를 먼저 1 늘린 뒤 3의 배수(3, 6, 9)면 continue로 s += i를 건너뛰는데, do-while에서 continue는 아래의 조건식 while (i < 10)으로 갑니다. 1~10의 합 55에서 3 + 6 + 9 = 18을 빼면 37입니다." },
        { type: 'short', q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int n = 29, c = 0;
    while (n) {
        c += n & 1;
        n >>= 1;
    }
    printf("%d", c);
    return 0;
}`, ans: ["4"], e: "n & 1은 맨 오른쪽 비트(1이면 1, 0이면 0)이고, n >>= 1은 오른쪽으로 한 칸 밀어 다음 비트를 봅니다. 29는 2진수 11101이라 1이 4개이고, n이 0이 되면 반복이 끝납니다. 2진수의 1의 개수를 세는 대표적인 코드입니다." },
        { type: 'short', q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int cnt = 0;
void hanoi(int n, int from, int to, int via) {
    if (n == 0) return;
    hanoi(n - 1, from, via, to);
    cnt++;
    hanoi(n - 1, via, to, from);
}
int main() {
    hanoi(4, 1, 3, 2);
    printf("%d", cnt);
    return 0;
}`, ans: ["15"], e: "원판 n개를 옮기려면 n − 1개를 보조 기둥으로 옮기고(재귀), 가장 큰 원판을 한 번 옮긴 뒤(cnt++), n − 1개를 다시 목표 기둥으로 옮깁니다. 그래서 T(n) = 2T(n − 1) + 1, T(0) = 0이고 T(n) = 2ⁿ − 1입니다. n = 4면 15입니다." },
        { type: 'short', q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
struct item { int price; int qty; };
int total(struct item *p, int n) {
    int s = 0;
    for (int i = 0; i < n; i++)
        s += (p + i)->price * (p + i)->qty;
    return s;
}
int main() {
    struct item a[3] = {{100, 2}, {50, 3}, {30, 5}};
    printf("%d %d", total(a, 3), total(a + 1, 2));
    return 0;
}`, ans: ["500 300"], e: "total(a, 3) = 200 + 150 + 150 = 500. a + 1부터 2개면 150 + 150 = 300." },
        { type: 'short', q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    char *p = "COMPUTER";
    printf("%c ", *p + 2);
    printf("%c ", *(p + 2));
    printf("%s", p + 5);
    return 0;
}`, ans: ["E M TER"], e: "*p + 2는 'C'에 2를 더한 'E', *(p + 2)는 세 번째 문자 'M', p + 5는 여섯 번째 문자부터 끝까지 \"TER\"." },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
#define SQ(x) x * x
#define SQ2(x) ((x) * (x))
int main() {
    printf("%d %d", SQ(2 + 3), SQ2(2 + 3));
    return 0;
}`, ans: ['11 25'], e: '매크로는 계산이 아니라 글자를 그대로 바꿔 넣습니다. SQ(2 + 3)은 2 + 3 * 2 + 3이 되어 곱셈이 먼저 계산되므로 11입니다. 인자와 전체를 괄호로 감싼 SQ2는 (2 + 3) * (2 + 3) = 25입니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
int main() {
    int a = -7, b = 2;
    printf("%d %d %d", a / b, a % b, 7 % -2);
    return 0;
}`, ans: ['-3 -1 1'], e: 'C99부터 정수 나눗셈은 0 쪽으로 버립니다. −7 / 2 = −3.5 → −3이고, 나머지는 a − (a / b) × b = −7 − (−6) = −1입니다. 나머지의 부호는 나누어지는 수(왼쪽)를 따르므로 7 % −2는 1입니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
int add(int a, int b) { return a + b; }
int mul(int a, int b) { return a * b; }
int main() {
    int (*fp)(int, int) = add;
    int r = fp(3, 4);
    fp = mul;
    r = fp(r, 2);
    printf("%d", r);
    return 0;
}`, ans: ['14'], e: 'fp는 int 두 개를 받아 int를 돌려주는 함수를 가리키는 포인터입니다. 처음에는 add를 가리켜 3 + 4 = 7이 되고, mul로 바꾼 뒤 7 × 2 = 14가 됩니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
struct point { int x, y; };
void move1(struct point p) { p.x += 10; }
void move2(struct point *p) { p->x += 10; p->y *= 2; }
int main() {
    struct point a = {1, 2};
    move1(a);
    move2(&a);
    printf("%d %d", a.x, a.y);
    return 0;
}`, ans: ['11 4'], e: 'move1은 구조체를 복사해서 받으므로 원본 a는 바뀌지 않습니다. move2는 주소를 받아 p->x, p->y로 원본을 고치므로 x = 1 + 10 = 11, y = 2 × 2 = 4입니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
int main() {
    int a[] = {5, 2, 4, 1, 3};
    int n = 5, moves = 0;
    for (int i = 1; i < n; i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            j--;
            moves++;
        }
        a[j + 1] = key;
    }
    for (int i = 0; i < n; i++) printf("%d", a[i]);
    printf(" %d", moves);
    return 0;
}`, ans: ['12345 7'], e: '삽입 정렬은 앞쪽의 정렬된 부분에서 key가 들어갈 자리를 찾아 큰 값을 한 칸씩 뒤로 밉니다. 미는 횟수는 앞의 값이 뒤의 값보다 큰 쌍(역순 쌍)의 수와 같습니다. 5와 뒤의 4개, 2와 1, 4와 1·3으로 모두 7번입니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
int main() {
    int a[] = {3, 8, 12, 17, 25, 31, 40, 52};
    int lo = 0, hi = 7, key = 31, cnt = 0;
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        cnt++;
        if (a[mid] == key) { printf("%d %d", mid, cnt); return 0; }
        else if (a[mid] < key) lo = mid + 1;
        else hi = mid - 1;
    }
    printf("-1 %d", cnt);
    return 0;
}`, ans: ['5 2'], e: '첫 비교는 mid = (0 + 7) / 2 = 3, a[3] = 17 < 31이라 lo = 4가 됩니다. 두 번째 비교는 mid = (4 + 7) / 2 = 5, a[5] = 31로 찾았습니다. 인덱스 5와 비교 횟수 2가 출력됩니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
int main() {
    int i = 10, a = 0, b = 0;
    while (i < 5) { a++; i++; }
    i = 10;
    do { b++; i++; } while (i < 5);
    printf("%d %d %d", a, b, i);
    return 0;
}`, ans: ['0 1 11'], e: 'while은 조건을 먼저 검사해 10 < 5가 거짓이므로 한 번도 실행하지 않습니다(a = 0). do-while은 몸체를 먼저 한 번 실행한 뒤 조건을 검사하므로 b = 1이 되고, i는 11이 됩니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
int main() {
    char s[] = "Gisa2027 Note";
    int digit = 0;
    for (int i = 0; s[i]; i++) {
        if (s[i] >= 'a' && s[i] <= 'z') s[i] = s[i] - 32;
        else if (s[i] >= 'A' && s[i] <= 'Z') s[i] = s[i] + 32;
        else if (s[i] >= '0' && s[i] <= '9') digit++;
    }
    printf("%s %d", s, digit);
    return 0;
}`, ans: ['gISA2027 nOTE 4'], e: '아스키 코드에서 소문자는 대문자보다 32 큽니다. 그래서 소문자는 32를 빼 대문자로, 대문자는 32를 더해 소문자로 바꿉니다. 숫자 2, 0, 2, 7은 그대로 두고 4개를 셉니다. 빈칸은 어느 조건에도 맞지 않아 그대로입니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
int main() {
    int i = 0, s = 0;
    while (i++ < 5) s += i;
    printf("%d %d", i, s);
    return 0;
}`, ans: ['6 15'], e: 'i++ < 5는 비교에 증가하기 전의 값을 쓰고 비교 뒤에 i를 1 늘립니다. 반복문 안에서 i는 1, 2, 3, 4, 5이고 s = 15입니다. 마지막 검사에서 5 < 5가 거짓이 된 뒤에도 i가 1 늘어 6이 됩니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
int main() {
    int a[3][4] = {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 1, 2, 3}};
    int best = 0, bestSum = 0, col = 0;
    for (int i = 0; i < 3; i++) {
        int sum = 0;
        for (int j = 0; j < 4; j++) sum += a[i][j];
        if (sum > bestSum) { bestSum = sum; best = i; }
    }
    for (int i = 0; i < 3; i++) col += a[i][1];
    printf("%d %d %d", best, bestSum, col);
    return 0;
}`, ans: ['1 26 9'], e: '행의 합은 10, 26, 15이므로 가장 큰 행은 1번(두 번째 행)이고 합은 26입니다. 1번 열(두 번째 열)의 합은 a[0][1] + a[1][1] + a[2][1] = 2 + 6 + 1 = 9입니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
int main() {
    int a[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
    int *p = &a[0][0];
    printf("%d ", *(*(a + 1) + 2));
    printf("%d ", *(a[2] + 1));
    printf("%d", *(p + 4) + **a);
    return 0;
}`, ans: ["6 8 6"], e: "*(a + 1)은 1행(4, 5, 6)이고 거기서 + 2 칸이면 a[1][2] = 6. a[2] + 1은 a[2][1] = 8. 2차원 배열은 메모리에 한 줄로 이어져 있으므로 p + 4는 다섯 번째 원소 a[1][1] = 5, **a는 a[0][0] = 1 → 6." },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
struct emp {
    char name[8];
    int age;
};
int main() {
    struct emp e[3] = {{"kim", 25}, {"lee", 31}, {"park", 28}};
    struct emp *p = e;
    p++;
    printf("%s ", p->name);
    printf("%d ", (p + 1)->age);
    printf("%c", (*p).name[1] + 1);
    return 0;
}`, ans: ["lee 28 f"], e: "p++로 p는 e[1](lee, 31)을 가리킵니다. p->name = lee, (p + 1)->age는 e[2]의 나이 28. (*p).name[1]은 lee의 두 번째 글자 e이고, 문자 코드에 1을 더해 %c로 찍으면 f입니다. p->x와 (*p).x는 같은 뜻입니다." },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
#define N 4
int q[N], front = 0, rear = 0;
void enq(int x) {
    if ((rear + 1) % N == front) { printf("F "); return; }
    rear = (rear + 1) % N;
    q[rear] = x;
}
int deq() {
    front = (front + 1) % N;
    return q[front];
}
int main() {
    enq(1); enq(2); enq(3); enq(4);
    printf("%d ", deq());
    enq(5);
    printf("%d ", deq());
    printf("%d ", deq());
    printf("%d", deq());
    return 0;
}`, ans: ["F 1 2 3 5"], e: "원형 큐는 한 칸을 비워 두어 가득 참과 빔을 구별하므로 크기 4에 3개만 들어갑니다. 1, 2, 3을 넣고(rear = 3) enq(4)에서 (3 + 1) % 4 = 0 = front라 F를 찍습니다. deq로 1을 빼면 front = 1, enq(5)는 rear가 0으로 돌아가 q[0]에 들어갑니다. 이어서 2, 3, 그리고 front가 0으로 돌아와 5가 나옵니다." },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
int st[10], top = -1;
void push(int x) { st[++top] = x; }
int pop() { return st[top--]; }
int main() {
    push(3);
    push(5);
    push(pop() * 2);
    push(7);
    int a = pop();
    int b = pop();
    push(a - b);
    printf("%d %d", top, st[top]);
    return 0;
}`, ans: ["1 -3"], e: "스택: [3] → [3, 5] → 5를 꺼내 10을 넣어 [3, 10] → [3, 10, 7]. a = 7, b = 10을 꺼내면 [3], a - b = -3을 넣어 [3, -3]. top은 0부터 세므로 1, st[1] = -3입니다." },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
#include <string.h>
int isPal(char *s) {
    int i = 0, j = strlen(s) - 1;
    while (i < j) {
        if (s[i] != s[j]) return 0;
        i++; j--;
    }
    return 1;
}
int main() {
    char *w[] = {"level", "gisa", "noon", "abca"};
    int i, c = 0;
    for (i = 0; i < 4; i++) {
        if (isPal(w[i])) { c++; printf("%c", w[i][0]); }
    }
    printf(" %d", c);
    return 0;
}`, ans: ["ln 2"], e: "isPal은 양 끝에서 안쪽으로 오며 글자를 비교해 회문(앞뒤가 같은 말)이면 1입니다. level과 noon만 회문이고 abca는 b와 c가 달라 0입니다. 회문인 단어의 첫 글자 l, n을 찍고 개수 2를 찍습니다." },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
void rev(int *a, int n) {
    int *l = a, *r = a + n - 1, t;
    while (l < r) {
        t = *l;
        *l++ = *r;
        *r-- = t;
    }
}
int main() {
    int a[] = {1, 2, 3, 4, 5, 6};
    rev(a + 1, 4);
    for (int i = 0; i < 6; i++) printf("%d", a[i]);
    return 0;
}`, ans: ["154326"], e: "rev(a + 1, 4)는 a[1]부터 4칸(2, 3, 4, 5)만 뒤집습니다. *l++ = *r는 *l에 대입한 뒤 l을 한 칸 옮깁니다. 2↔5, 3↔4를 바꾸면 1 5 4 3 2 6이 됩니다." },
      ] },
    { no: 2, title: 'Java', topics: ['Java 코드 추적 요령', '자주 나오는 패턴'],
      lead: '오버라이딩과 동적 바인딩, 필드 숨김, static, 생성자 순서, 문자열 비교, 정수 나눗셈 같은 함정을 연습합니다.',
      html: R`
<h2>Java 코드 추적 요령</h2>
<ul>
<li><b>메소드는 실제 객체(new 뒤의 클래스)</b>의 것이 실행되고(동적 바인딩), <b>필드는 변수의 선언 타입</b> 기준으로 접근합니다(필드는 오버라이딩되지 않음).</li>
<li>자식 객체 생성 시 <b>부모 생성자 → 자식 생성자</b> 순서. <code>super(...)</code>, <code>this(...)</code>는 생성자 첫 줄에서 다른 생성자를 호출합니다.</li>
<li>static 변수는 모든 객체가 공유합니다.</li>
<li><code>System.out.print</code>는 줄바꿈 없음, <code>println</code>은 줄바꿈.</li>
<li>문자열 + 숫자는 문자열 연결, 왼쪽부터 계산: <code>1 + 2 + "a"</code> = <code>"3a"</code>, <code>"a" + 1 + 2</code> = <code>"a12"</code>.</li>
</ul>
<div class="memo"><strong>문자열과 + 연산</strong>왼쪽부터 차례로 계산합니다. <code>1 + 2 + "a"</code>는 <b>3a</b>, <code>"a" + 1 + 2</code>는 <b>a12</b>입니다.</div>

<h2>자주 나오는 패턴</h2>
<table>
<tr><th>패턴</th><th>포인트</th></tr>
<tr><td>문자열 비교</td><td><code>==</code>는 참조(주소) 비교, <code>equals()</code>는 내용 비교. 리터럴은 상수 풀을 공유해 <code>==</code>도 true, <code>new String</code>은 새 객체</td></tr>
<tr><td>오버로딩</td><td>인자 타입·개수에 맞는 메소드 선택</td></tr>
<tr><td>정수 연산</td><td><code>int</code>끼리 나누면 몫만, 결과를 double에 넣어도 이미 버려진 값</td></tr>
<tr><td>배열</td><td><code>length</code>(필드), 향상된 for <code>for (int v : arr)</code></td></tr>
<tr><td>예외</td><td>예외가 난 줄 이후는 실행 안 됨, 일치하는 첫 catch만 실행, finally는 항상</td></tr>
<tr><td>추상 클래스·인터페이스</td><td>부모 타입 배열에 자식 객체를 담아 다형성</td></tr>
</table>
<div class="trap"><strong>== vs equals, 필드 vs 메소드</strong><code>==</code>는 같은 <b>객체</b>인지, <code>equals</code>는 <b>내용</b>이 같은지 봅니다. 부모 타입 변수에 자식 객체를 넣으면 <b>메소드는 자식 것</b>, <b>필드는 부모 것</b>이 쓰입니다.</div>
`,
      quiz: [
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
class Parent {
    int x = 10;
    void show() { System.out.print("P" + x); }
}
class Child extends Parent {
    int x = 20;
    void show() { System.out.print("C" + x); }
}
public class Main {
    public static void main(String[] args) {
        Parent p = new Child();
        p.show();
        System.out.print(p.x);
    }
}`, ans: ['C2010'], e: '메소드는 재정의(오버라이딩)되면 실제 객체(Child)의 것이 실행되어 C20을 찍습니다(동적 바인딩). 필드는 재정의되지 않고 이름만 같은 별개의 변수라, 변수의 선언 타입(Parent)을 따라 p.x = 10입니다. 이어 찍으므로 C2010입니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
class Counter {
    static int count = 0;
    int id;
    Counter() { count++; id = count; }
}
public class Main {
    public static void main(String[] args) {
        Counter a = new Counter();
        Counter b = new Counter();
        Counter c = new Counter();
        System.out.print(a.id + b.id + c.id + Counter.count);
    }
}`, ans: ['9'], e: 'count는 static이라 모든 객체가 하나를 함께 쓰고, 생성할 때마다 1씩 늘어 3이 됩니다. id는 객체마다 따로 있어 그때의 count 값 1, 2, 3이 들어갑니다. 출력식은 모두 int라 문자열 연결이 아니라 덧셈으로 1 + 2 + 3 + 3 = 9입니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
public class Main {
    public static void main(String[] args) {
        String a = "java";
        String b = "java";
        String c = new String("java");
        System.out.print((a == b) + " " + (a == c) + " " + a.equals(c));
    }
}`, ans: ['true false true'], e: '리터럴은 같은 객체(true), new String은 다른 객체(false), equals는 내용 비교(true).' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
class A {
    A() { System.out.print("1"); }
    A(int n) { this(); System.out.print("2"); }
}
class B extends A {
    B() { super(5); System.out.print("3"); }
}
public class Main {
    public static void main(String[] args) {
        new B();
    }
}`, ans: ['123'], e: 'new B()는 B()를 부르고, B()의 첫 줄 super(5)가 A(int)를 부릅니다. A(int)의 첫 줄 this()가 A()를 불러 1을 찍고, A(int)로 돌아와 2, 마지막으로 B()로 돌아와 3을 찍습니다. 부모 쪽 생성자부터 끝나므로 123입니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
public class Main {
    static int calc(int a, int b) { return a + b; }
    static double calc(double a, double b) { return a * b; }
    static String calc(String a, int b) { return a + b; }
    public static void main(String[] args) {
        System.out.println(calc(2, 3) + " " + calc(2.0, 3.0) + " " + calc("2", 3));
    }
}`, ans: ['5 6.0 23'], e: '오버로딩은 인자의 타입으로 메소드를 고릅니다. calc(2, 3)은 int 버전으로 5, calc(2.0, 3.0)은 double 버전으로 곱한 6.0, calc("2", 3)은 String 버전이라 문자열 연결로 23입니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
abstract class Shape { abstract double area(); }
class Rect extends Shape {
    int w, h;
    Rect(int w, int h) { this.w = w; this.h = h; }
    double area() { return w * h; }
}
class Tri extends Shape {
    int b, h;
    Tri(int b, int h) { this.b = b; this.h = h; }
    double area() { return b * h / 2; }
}
public class Main {
    public static void main(String[] args) {
        Shape[] s = { new Rect(3, 4), new Tri(5, 3) };
        double sum = 0;
        for (Shape x : s) sum += x.area();
        System.out.print(sum);
    }
}`, ans: ['19.0'], e: 'Rect의 area는 3 × 4 = 12를 double로 돌려줘 12.0입니다. Tri의 b * h / 2는 int끼리 계산이라 15 / 2 = 7(소수점 버림)이 먼저 나온 뒤 double 7.0이 됩니다. 합은 19.0이고, double은 정수 값이어도 .0을 붙여 찍습니다. 2.0으로 나눴다면 7.5였습니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
public class Main {
    public static void main(String[] args) {
        int[] a = new int[3];
        try {
            a[3] = 10;
            System.out.print("A");
        } catch (ArithmeticException e) {
            System.out.print("B");
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.print("C");
        } finally {
            System.out.print("D");
        }
    }
}`, ans: ['CD'], e: '길이 3인 배열의 인덱스는 0~2라 a[3]에서 ArrayIndexOutOfBoundsException이 발생해 A는 출력되지 않습니다. 첫 catch(ArithmeticException)는 맞지 않아 건너뛰고 둘째 catch에서 C, finally는 항상 실행되어 D입니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
public class Main {
    static int f(int n) {
        if (n == 0) return 0;
        return n % 10 + f(n / 10);
    }
    public static void main(String[] args) {
        System.out.print(f(1234));
    }
}`, ans: ['10'], e: 'n % 10은 마지막 자리, n / 10은 마지막 자리를 뺀 수입니다. f(1234) = 4 + f(123) = 4 + 3 + f(12) = 4 + 3 + 2 + f(1) = 4 + 3 + 2 + 1 + f(0) = 10으로, 각 자릿수의 합입니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
public class Main {
    public static void main(String[] args) {
        int[] arr = {3, 1, 4, 1, 5, 9, 2, 6};
        int max = arr[0], min = arr[0];
        for (int v : arr) {
            if (v > max) max = v;
            if (v < min) min = v;
        }
        System.out.print(max - min);
    }
}`, ans: ['8'], e: '반복문이 끝나면 max는 9, min은 1이므로 9 − 1 = 8이 출력됩니다. max와 min을 첫 값인 3으로 시작해도 배열 전체를 비교하므로 결과는 같습니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
public class Main {
    public static void main(String[] args) {
        System.out.print(1 + 2 + "A" + 1 + 2);
    }
}`, ans: ['3A12'], e: '+는 왼쪽부터 계산합니다. 1 + 2는 숫자 덧셈으로 3, 여기에 "A"를 더하면 문자열 "3A"가 되고, 그 뒤의 1과 2는 문자열에 이어 붙어 "3A12"입니다. 문자열이 맨 앞에 오면 뒤의 숫자는 모두 이어 붙습니다.' },
        { type: 'short', q: "다음 Java 코드의 출력 결과는?", code: R`
abstract class Shape { abstract int area(); }
class Sq extends Shape {
    int a;
    Sq(int a) { this.a = a; }
    int area() { return a * a; }
}
class Re extends Shape {
    int w, h;
    Re(int w, int h) { this.w = w; this.h = h; }
    int area() { return w * h; }
}
public class Main {
    public static void main(String[] args) {
        Shape[] s = { new Sq(3), new Re(2, 5), new Sq(2) };
        int sum = 0;
        for (Shape x : s) sum += x.area();
        System.out.print(sum);
    }
}`, ans: ["23"], e: "배열의 타입은 Shape지만 각 칸의 실제 객체에 맞는 area()가 불립니다(동적 바인딩). Sq(3)은 9, Re(2, 5)는 10, Sq(2)는 4로 합 23입니다. 추상 클래스 Shape는 직접 new 할 수 없고, 자식 클래스가 area()를 반드시 구현해야 합니다." },
        { type: 'short', q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    public static void main(String[] args) {
        String s = "Information";
        System.out.print(s.length() + s.substring(2, 5) + s.indexOf("o") + s.charAt(s.length() - 1));
    }
}`, ans: ["11for3n"], e: "length() = 11, substring(2, 5) = \"for\"(2~4), indexOf(\"o\") = 3, 마지막 글자 n. 숫자 + 문자열은 문자열 연결." },
        { type: 'short', q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder("JAVA");
        sb.append(17).reverse().insert(0, "#");
        System.out.print(sb);
    }
}`, ans: ["#71AVAJ"], e: "StringBuilder는 자기 자신을 고친 뒤 자신을 돌려주어 메소드를 이어 쓸 수 있습니다. append(17)로 JAVA17, reverse()로 71AVAJ, insert(0, \"#\")로 맨 앞에 #을 넣어 #71AVAJ입니다. String과 달리 바꿀 때마다 새 객체를 만들지 않습니다." },
        { type: 'short', q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    static void change(int[] a, int b) {
        a[0] = 100;
        b = 100;
    }
    public static void main(String[] args) {
        int[] arr = {1, 2};
        int x = 1;
        change(arr, x);
        System.out.print(arr[0] + " " + x);
    }
}`, ans: ["100 1"], e: "자바는 언제나 값을 복사해 넘기지만, 배열 변수의 값은 배열을 가리키는 참조입니다. 그래서 a[0] = 100은 같은 배열을 고쳐 arr[0]도 100이 됩니다. int b는 x의 값만 복사한 것이라 b = 100은 x에 영향이 없어 1입니다." },
        { type: 'short', q: "다음 Java 코드의 출력 결과는?", code: R`
class A {
    int f(int n) { return n + 1; }
}
class B extends A {
    int f(int n) { return super.f(n) * 2; }
}
public class Main {
    public static void main(String[] args) {
        A o = new B();
        System.out.print(o.f(3));
    }
}`, ans: ["8"], e: "o의 선언 타입은 A지만 실제 객체는 B라 B의 f(3)이 실행됩니다(동적 바인딩). 그 안의 super.f(3)은 부모 A의 f로 3 + 1 = 4를 돌려주고, 여기에 2를 곱해 8입니다." },
        { type: 'short', q: "다음 Java 코드의 출력 결과는?", code: R`
class P {
    static String s() { return "P"; }
    String i() { return "P"; }
}
class C extends P {
    static String s() { return "C"; }
    String i() { return "C"; }
}
public class Main {
    public static void main(String[] args) {
        P o = new C();
        System.out.print(o.s() + o.i());
    }
}`, ans: ["PC"], e: "static 메소드는 재정의되지 않고 변수의 선언 타입(P) 기준으로 호출됩니다(숨김). 인스턴스 메소드는 실제 객체(C) 기준." },
        { type: 'short', q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    static int f() {
        try {
            throw new RuntimeException();
        } catch (Exception e) {
            return 1;
        } finally {
            System.out.print("F");
        }
    }
    public static void main(String[] args) {
        System.out.print(f());
    }
}`, ans: ["F1"], e: "catch에서 return 1을 하기 전에 finally가 먼저 실행되어 F를 출력하고, 그다음 반환값 1이 출력됩니다." },
        { type: 'short', q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    public static void main(String[] args) {
        int a = 7, b = 2;
        double d = a / b;
        double e = (double) a / b;
        char c = 'a';
        c += 1;
        System.out.print(d + " " + e + " " + c + (int) c);
    }
}`, ans: ["3.0 3.5 b98"], e: "a / b는 정수 나눗셈 3이 double로 바뀌어 3.0, (double)a / b = 3.5. c는 'b', (int)c = 98." },
        { type: 'short', q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    public static void main(String[] args) {
        int[][] a = new int[3][];
        for (int i = 0; i < 3; i++) {
            a[i] = new int[i + 1];
            for (int j = 0; j <= i; j++) a[i][j] = i + j;
        }
        int s = 0;
        for (int[] r : a) for (int v : r) s += v;
        System.out.print(s + " " + a[2].length);
    }
}`, ans: ["12 3"], e: "new int[3][]은 행만 만들고 각 행의 길이는 나중에 정하는 가변 배열입니다. i행은 길이 i + 1이고 a[i][j] = i + j라 [0], [1, 2], [2, 3, 4]가 됩니다. 합은 0 + 3 + 9 = 12, a[2].length는 3입니다." },
        { type: 'short', q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    static int gcd(int a, int b) {
        return b == 0 ? a : gcd(b, a % b);
    }
    public static void main(String[] args) {
        System.out.print(gcd(84, 36) + " " + 84 * 36 / gcd(84, 36));
    }
}`, ans: ["12 252"], e: "유클리드 호제법: gcd(84, 36) → gcd(36, 12) → gcd(12, 0) = 12. 최소공배수 = 84 × 36 / 12 = 252." },
        { type: 'short', q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    public static void main(String[] args) {
        String k = "B";
        int s = 0;
        switch (k) {
            case "A": s += 1;
            case "B": s += 2;
            case "C": s += 3; break;
            default: s += 4;
        }
        System.out.print(s);
    }
}`, ans: ["5"], e: "switch는 일치하는 case \"B\"에서 시작해 break까지 아래로 계속 실행합니다(fall-through). s += 2와 s += 3을 실행한 뒤 break로 빠져 5이고, case \"A\"와 default는 실행되지 않습니다." },
        { type: 'short', q: "다음 Java 코드의 출력 결과는?", code: R`
import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> L = new ArrayList<>(Arrays.asList(5, 3, 8));
        L.add(1);
        L.remove(Integer.valueOf(3));
        L.remove(0);
        Collections.sort(L);
        System.out.print(L);
    }
}`, ans: ["[1, 8]"], e: "[5, 3, 8, 1] → 값 3 삭제 [5, 8, 1] → 0번 인덱스 삭제 [8, 1] → 정렬 [1, 8]." },
        { type: 'short', q: "다음 Java 코드의 출력 결과는?", code: R`
import java.util.*;
public class Main {
    public static void main(String[] args) {
        Map<Character, Integer> m = new HashMap<>();
        for (char c : "banana".toCharArray()) m.put(c, m.getOrDefault(c, 0) + 1);
        System.out.print(m.get('a') + "" + m.get('n') + m.size());
    }
}`, ans: ["323"], e: "banana의 글자 수: a 3, n 2, b 1 → 서로 다른 글자 3개. \"\" + 3 + 2 + 3 = \"323\"." },
        { type: 'short', q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    public static void main(String[] args) {
        int x = 5;
        System.out.print((x << 1) + " " + (x >> 1) + " " + (~x) + " " + (x % 2 == 1 ? "odd" : "even"));
    }
}`, ans: ["10 2 -6 odd"], e: "5 << 1 = 10, 5 >> 1 = 2, ~5 = −(5 + 1) = −6, 5 % 2 == 1 → odd." },
        { type: 'short', q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    public static void main(String[] args) {
        int[] a = {3, 9, 1, 7};
        for (int i = 0; i < a.length - 1; i++) {
            int m = i;
            for (int j = i + 1; j < a.length; j++) if (a[j] > a[m]) m = j;
            int t = a[i]; a[i] = a[m]; a[m] = t;
        }
        for (int v : a) System.out.print(v);
    }
}`, ans: ["9731"], e: "선택 정렬입니다. i번째 자리에 남은 값 중 가장 큰 값(a[j] > a[m])의 위치 m을 찾아 맞바꿉니다. 3 9 1 7 → 9 3 1 7 → 9 7 1 3 → 9 7 3 1로 내림차순이 되고, 공백 없이 찍어 9731입니다. 부등호가 <였다면 오름차순입니다." },
        { type: 'short', q: "다음 Java 코드의 출력 결과는?", code: R`
interface Op { int apply(int a, int b); }
public class Main {
    static int run(Op op, int a, int b) { return op.apply(a, b); }
    public static void main(String[] args) {
        Op add = (a, b) -> a + b;
        System.out.print(run(add, 3, 4) + run((a, b) -> a * b, 3, 4));
    }
}`, ans: ["19"], e: "Op는 추상 메소드가 하나뿐인 함수형 인터페이스라 람다식으로 구현할 수 있습니다. run(add, 3, 4)는 3 + 4 = 7, 두 번째는 3 × 4 = 12입니다. 두 결과가 모두 int라 print 안의 +는 문자열 연결이 아닌 덧셈이 되어 19입니다. 앞에 \"\" +를 붙였다면 712였습니다." },
        { type: 'short', q: "다음 Java 코드의 출력 결과는?", code: R`
class A {
    int x = 1;
    A() { init(); }
    void init() { x = 2; }
}
class B extends A {
    int y = 5;
    void init() { x = 3; y = 10; }
}
public class Main {
    public static void main(String[] args) {
        B b = new B();
        System.out.print(b.x + " " + b.y);
    }
}`, ans: ["3 5"], e: "A의 필드 초기화(x = 1) → A 생성자가 재정의된 B의 init() 호출(x = 3, y = 10) → 그 뒤 B의 필드 초기화로 y = 5가 됩니다." },
        { type: 'short', q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    static int div(int a, int b) {
        try {
            return a / b;
        } catch (ArithmeticException e) {
            System.out.print("E");
            return -1;
        } finally {
            System.out.print("F");
        }
    }
    public static void main(String[] args) {
        System.out.print(div(6, 3));
        System.out.print(div(1, 0));
    }
}`, ans: ["F2EF-1"], e: "finally는 return 값이 돌아가기 전에 실행됩니다. div(6, 3): F 출력 후 2 / div(1, 0): E, F 출력 후 −1." },
        { type: 'short', q: "다음 Java 코드의 출력 결과는?", code: R`
import java.util.*;
public class Main {
    public static void main(String[] args) {
        Deque<Integer> s = new ArrayDeque<>();
        for (int v : new int[]{3, 1, 4, 2, 5}) {
            while (!s.isEmpty() && s.peek() > v) s.pop();
            s.push(v);
        }
        System.out.print(s.size() + " " + s.peek());
    }
}`, ans: ["3 5"], e: "자기보다 큰 값을 꺼낸 뒤 넣습니다(아래→위). [3] → [1] → [1, 4] → [1, 2] → [1, 2, 5]. 크기 3, 맨 위 값 5." },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
class A {
    static { System.out.print("S"); }
    { System.out.print("I"); }
    A() { System.out.print("C"); }
}
public class Main {
    public static void main(String[] args) {
        new A();
        new A();
    }
}`, ans: ['SICIC'], e: 'static 블록은 클래스가 처음 쓰일 때 한 번만 실행됩니다(S). 인스턴스 초기화 블록은 객체를 만들 때마다 생성자보다 먼저 실행됩니다(I → C). 객체를 두 번 만들었으므로 S I C I C입니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
public class Main {
    static String f(long x) { return "long"; }
    static String f(double x) { return "double"; }
    static String f(Integer x) { return "Integer"; }
    public static void main(String[] args) {
        int a = 5;
        float b = 1.5f;
        System.out.print(f(a) + " " + f(b) + " " + f(Integer.valueOf(a)));
    }
}`, ans: ['long double Integer'], e: '오버로딩에서 int는 박싱(Integer)보다 기본형 넓히기(long)를 먼저 고릅니다. float는 double로 넓혀집니다. Integer 객체는 Integer를 받는 메소드와 정확히 맞습니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
public class Main {
    public static void main(String[] args) {
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;
        System.out.print((a == b) + " " + (c == d) + " " + c.equals(d));
    }
}`, ans: ['true false true'], e: 'Integer.valueOf는 −128~127을 미리 만들어 둔 객체로 돌려주므로 127끼리 ==는 같은 객체라 true입니다. 128은 새 객체라 ==(주소 비교)는 false이고, equals(값 비교)는 true입니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
public class Main {
    public static void main(String[] args) {
        int max = Integer.MAX_VALUE;
        long big = max + 1;
        long ok = max + 1L;
        System.out.print(big + " " + ok);
    }
}`, ans: ['-2147483648 2147483648'], e: 'max + 1은 int끼리의 계산이라 넘쳐서 −2147483648이 된 뒤 long에 들어갑니다. 1L처럼 한쪽을 long으로 쓰면 long으로 계산해 2147483648이 됩니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
interface Greet {
    String name();
    default String hello() { return "Hi " + name(); }
}
class Kim implements Greet {
    public String name() { return "Kim"; }
}
class Lee implements Greet {
    public String name() { return "Lee"; }
    public String hello() { return "Hello " + name(); }
}
public class Main {
    public static void main(String[] args) {
        Greet[] g = { new Kim(), new Lee() };
        for (Greet x : g) System.out.print(x.hello() + "/");
    }
}`, ans: ['Hi Kim/Hello Lee/'], e: 'default 메소드는 인터페이스에 몸체가 있는 메소드라 구현 클래스가 재정의하지 않으면 그대로 쓰입니다(Kim). Lee는 hello를 재정의했으므로 자기 메소드가 호출됩니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
class P {
    int x = 1;
    int get() { return x; }
}
class C extends P {
    int x = 2;
    int get() { return x; }
    int both() { return this.x * 10 + super.x; }
}
public class Main {
    public static void main(String[] args) {
        P p = new C();
        System.out.print(p.x + " " + p.get() + " " + ((C) p).both());
    }
}`, ans: ['1 2 21'], e: '필드는 재정의되지 않고 변수의 선언 타입을 따르므로 p.x는 P의 1입니다. 메소드는 실제 객체(C)의 get이 호출되어 C의 x인 2를 돌려줍니다. both는 this.x(2) × 10 + super.x(1) = 21입니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
import java.util.*;
public class Main {
    public static void main(String[] args) {
        String[] words = {"db", "os", "db", "net", "os", "db"};
        Map<String, Integer> m = new HashMap<>();
        for (String w : words) m.put(w, m.getOrDefault(w, 0) + 1);
        System.out.print(m.get("db") + " " + m.get("os") + " " + m.getOrDefault("sw", 0) + " " + m.size());
    }
}`, ans: ['3 2 0 3'], e: 'getOrDefault는 키가 없으면 기본값(0)을 돌려주므로 처음 나온 단어는 1, 다시 나오면 1씩 늘어납니다. db 3번, os 2번이고 sw는 없어 0, 서로 다른 키는 db·os·net 3개입니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
public class Main {
    public static void main(String[] args) {
        String s = "10,25,7,8";
        String[] p = s.split(",");
        int sum = 0;
        for (String x : p) sum += Integer.parseInt(x);
        System.out.print(p.length + " " + sum + " " + (p[0] + p[2]));
    }
}`, ans: ['4 50 107'], e: 'split(",")으로 나눈 조각은 4개이고 parseInt로 숫자로 바꿔 더하면 10 + 25 + 7 + 8 = 50입니다. p[0] + p[2]는 문자열끼리 이어 붙여 "10" + "7" = "107"입니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
public class Main {
    static int cnt = 0;
    static int comb(int n, int r) {
        cnt++;
        if (r == 0 || r == n) return 1;
        return comb(n - 1, r - 1) + comb(n - 1, r);
    }
    public static void main(String[] args) {
        System.out.print(comb(5, 2) + " " + cnt);
    }
}`, ans: ['10 19'], e: 'comb는 파스칼의 삼각형 관계 C(n, r) = C(n−1, r−1) + C(n−1, r)로 계산하므로 C(5, 2) = 10입니다. 1을 돌려주는 끝 호출이 10번이고, 그 위의 호출은 9번이라 모두 19번 호출됩니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
public class Main {
    public static void main(String[] args) {
        int[][] a = { {1, 2, 3}, {4, 5, 6} };
        int[][] t = new int[3][2];
        for (int i = 0; i < 2; i++)
            for (int j = 0; j < 3; j++)
                t[j][i] = a[i][j];
        int s = 0;
        for (int[] row : t) s += row[1];
        System.out.print(t.length + " " + t[2][0] + " " + s);
    }
}`, ans: ['3 3 15'], e: 't[j][i] = a[i][j]는 행과 열을 바꾸는 전치입니다. t는 {1, 4}, {2, 5}, {3, 6}의 3행이 되어 길이 3, t[2][0] = 3입니다. 각 행의 1번 값은 4 + 5 + 6 = 15입니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
class Conn {
    private static Conn inst;
    private static int made = 0;
    private int use = 0;
    private Conn() { made++; }
    static Conn get() {
        if (inst == null) inst = new Conn();
        return inst;
    }
    int hit() { return ++use; }
    static int count() { return made; }
}
public class Main {
    public static void main(String[] args) {
        Conn a = Conn.get();
        Conn b = Conn.get();
        a.hit();
        b.hit();
        System.out.print(Conn.get().hit() + " " + Conn.count() + " " + (a == b));
    }
}`, ans: ["3 1 true"], e: "싱글톤 패턴입니다. 생성자가 private이고 get()은 처음 한 번만 객체를 만들어 같은 객체를 돌려줍니다. a, b, Conn.get()이 모두 같은 객체라 hit()가 세 번 쌓여 3, 생성자는 한 번만 불려 1, a == b는 true입니다." },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
public class Main {
    static String f(int k) {
        String r = "";
        try {
            int[] a = new int[2];
            if (k == 0) r += 10 / k;
            a[k] = 1;
            r += "A";
        } catch (ArithmeticException e) {
            r += "B";
        } catch (Exception e) {
            r += "C";
        } finally {
            r += "D";
        }
        return r + "E";
    }
    public static void main(String[] args) {
        System.out.print(f(0) + f(1) + f(5));
    }
}`, ans: ["BDEADECDE"], e: "f(0)은 10 / 0에서 ArithmeticException → B, finally의 D, E. f(1)은 예외 없이 A, D, E. f(5)는 a[5]에서 ArrayIndexOutOfBoundsException이 나는데, ArithmeticException이 아니므로 위에서부터 맞는 catch를 찾아 Exception에서 C, 이어서 D, E. finally는 예외가 있든 없든 실행됩니다." },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
class A {
    String name() { return "A"; }
    String who() { return "[" + name() + "]"; }
}
class B extends A {
    String name() { return "B"; }
    String who() { return super.who() + super.name(); }
}
class C extends B {
    String name() { return "C"; }
}
public class Main {
    public static void main(String[] args) {
        A x = new C();
        System.out.print(x.who() + " " + new B().who());
    }
}`, ans: ["[C]A [B]A"], e: "x는 C 객체이고 C에는 who()가 없어 B의 who()가 실행됩니다. super.who()는 A의 who()인데, 그 안의 name()은 실제 객체(C)의 것이 불려 [C]가 됩니다(동적 바인딩). super.name()은 B의 부모인 A의 name()이라 A. new B()도 같은 방식으로 [B]A입니다." },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> list = new ArrayList<>(Arrays.asList(5, 1, 4, 2, 3));
        list.remove(1);
        list.remove(Integer.valueOf(2));
        list.add(1, 9);
        System.out.print(list + " " + list.indexOf(3));
    }
}`, ans: ["[5, 9, 4, 3] 3"], e: "remove(1)은 int 인자라 1번 위치의 원소(1)를 지워 [5, 4, 2, 3]. remove(Integer.valueOf(2))는 객체 인자라 값 2를 지워 [5, 4, 3]. add(1, 9)는 1번 위치에 끼워 넣어 [5, 9, 4, 3], 3의 위치는 3입니다." },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
public class Main {
    static <T extends Comparable<T>> T max(T a, T b) {
        return a.compareTo(b) >= 0 ? a : b;
    }
    public static void main(String[] args) {
        System.out.print(max(3, 7) + max("apple", "banana") + max('x', 'b'));
    }
}`, ans: ["7bananax"], e: "제네릭 메서드 max는 compareTo로 더 큰 값을 돌려줍니다. 숫자는 7, 문자열은 사전 순으로 banana, 문자는 x. 왼쪽부터 더하므로 7(Integer) + \"banana\"에서 문자열이 되고, 이어서 x가 붙습니다." },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
public class Main {
    public static void main(String[] args) {
        String[] g = {"B", "A", "C", "F"};
        int s = 0;
        for (String x : g) {
            switch (x) {
                case "A": s += 4;
                case "B": s += 3; break;
                case "C": s += 2;
                default: s += 1;
            }
        }
        System.out.print(s);
    }
}`, ans: ["14"], e: "break가 없으면 아래 case로 계속 내려갑니다(fall-through). B는 3, A는 4 + 3 = 7, C는 2 + 1 = 3, F는 default의 1. 합은 3 + 7 + 3 + 1 = 14입니다." },
      ] },
    { no: 3, title: 'Python', topics: ['Python 코드 추적 요령', '자주 나오는 패턴'],
      lead: '리스트 참조와 복사, 슬라이싱, 딕셔너리·집합, 컴프리헨션, 클래스를 연습합니다.',
      html: R`
<h2>Python 코드 추적 요령</h2>
<ul>
<li><code>b = a</code>는 같은 리스트를 가리킴(별칭), <code>a[:]</code>나 <code>a.copy()</code>는 복사본.</li>
<li>슬라이싱 <code>s[시작:끝:간격]</code>에서 끝은 포함하지 않음, 음수 인덱스는 뒤에서부터.</li>
<li><code>/</code>는 실수 나눗셈(<code>7/2 = 3.5</code>), <code>//</code>는 몫, <code>**</code>는 거듭제곱.</li>
<li><code>print(a, b)</code>는 공백으로 구분, <code>sep</code>, <code>end</code>로 바꿀 수 있음.</li>
<li><code>range(a, b, c)</code>는 a부터 b 미만까지 c씩.</li>
</ul>
<div class="memo"><strong>슬라이싱과 별칭</strong><code>a[1:4]</code>는 1, 2, 3번까지이고 <b>끝 번호 4는 빠집니다</b>. <code>b = a</code>는 복사가 아니라 같은 리스트를 가리키므로 b를 바꾸면 a도 바뀝니다. 복사하려면 <code>a[:]</code>를 씁니다.</div>

<h2>자주 나오는 패턴</h2>
<table>
<tr><th>패턴</th><th>포인트</th></tr>
<tr><td>리스트 메소드</td><td><code>append</code>(끝에 추가), <code>insert(i, x)</code>, <code>remove(x)</code>(값 삭제), <code>pop()</code>(마지막 꺼냄), <code>extend</code>, <code>sort</code>, <code>reverse</code>, <code>index</code>, <code>count</code></td></tr>
<tr><td>집합 연산</td><td><code>|</code> 합집합, <code>&amp;</code> 교집합, <code>-</code> 차집합, <code>^</code> 대칭차</td></tr>
<tr><td>딕셔너리</td><td><code>d[k] = v</code>, <code>d.get(k, 기본값)</code>, <code>keys()</code>, <code>values()</code>, <code>items()</code></td></tr>
<tr><td>문자열</td><td><code>split</code>, <code>join</code>, <code>upper</code>, <code>lower</code>, <code>replace</code>, <code>strip</code>, <code>find</code>, f-string</td></tr>
<tr><td>클래스</td><td><code>__init__</code>(생성자), <code>self</code>, 클래스 변수와 인스턴스 변수, 상속 <code>class B(A):</code>, <code>super().__init__()</code></td></tr>
<tr><td>람다·map·filter</td><td><code>lambda x: x * 2</code>, <code>list(map(f, a))</code>, <code>list(filter(f, a))</code></td></tr>
</table>
`,
      quiz: [
        { type: 'short', q: '다음 Python 코드의 출력 결과는?', code: R`
a = [1, 2, 3]
b = a
b.append(4)
c = a[:]
c.append(5)
print(len(a), len(c))`, ans: ['4 5'], e: 'b = a는 리스트를 복사하지 않고 같은 리스트에 이름을 하나 더 붙입니다. 그래서 b.append(4)로 a도 [1, 2, 3, 4]입니다. a[:]는 슬라이싱으로 새 리스트(얕은 복사)를 만들어, c에 5를 넣어도 a는 그대로입니다. 길이는 4와 5입니다.' },
        { type: 'short', q: '다음 Python 코드의 출력 결과는?', code: R`
s = "INFORMATION"
print(s[2:5] + s[-3:])`, ans: ['FORION'], e: '인덱스는 0부터이고 끝 번호는 넣지 않습니다. s[2:5]는 2·3·4번 글자 FOR, s[-3:]는 뒤에서 세 글자 ION이라 이어 붙이면 FORION입니다.' },
        { type: 'short', q: '다음 Python 코드의 출력 결과는?', code: R`
d = {'a': 1, 'b': 2}
d['c'] = d['a'] + d['b']
d['a'] = 10
total = 0
for k in d:
    total += d[k]
print(total)`, ans: ['15'], e: 'c에는 그때의 a와 b를 더한 값 3이 들어가고, 나중에 a를 10으로 바꿔도 c는 바뀌지 않습니다. 사전을 for로 돌면 키가 나오므로 10 + 2 + 3 = 15입니다.' },
        { type: 'short', q: '다음 Python 코드의 출력 결과는?', code: R`
a = {1, 2, 3, 4}
b = {3, 4, 5}
print(len(a | b), len(a & b), sorted(a - b))`, ans: ['5 2 [1, 2]', '5 2 [1,2]'], e: 'a | b는 합집합 {1, 2, 3, 4, 5}로 5개, a & b는 교집합 {3, 4}로 2개, a - b는 a에만 있는 {1, 2}입니다. 집합은 순서가 없으므로 sorted로 정렬해 리스트 [1, 2]로 출력합니다.' },
        { type: 'short', q: '다음 Python 코드의 출력 결과는?', code: R`
r = [i * i for i in range(1, 8) if i % 3 == 1]
print(r)`, ans: ['[1, 16, 49]', '[1,16,49]'], e: 'range(1, 8)은 1부터 7까지이고, 그중 3으로 나눈 나머지가 1인 수는 1, 4, 7입니다. 각각 제곱하면 1, 16, 49이고, 리스트라서 대괄호와 쉼표까지 출력됩니다.' },
        { type: 'short', q: '다음 Python 코드의 출력 결과는?', code: R`
class Account:
    rate = 0.1
    def __init__(self, money):
        self.money = money
    def add(self):
        self.money += self.money * Account.rate
        return self

acc = Account(1000)
acc.add().add()
print(int(acc.money))`, ans: ['1210'], e: 'add()가 self를 돌려주므로 이어서 호출할 수 있습니다. 10%씩 두 번 늘어 1000 → 1100 → 1210이 되고, int()로 정수로 바꿔 출력합니다.' },
        { type: 'short', q: '다음 Python 코드의 출력 결과는?', code: R`
nums = [5, 3, 8, 1]
print(sorted(nums, reverse=True)[1], list(map(lambda x: x * 2, nums))[2])`, ans: ['5 16'], e: 'sorted(…, reverse=True)는 원본을 두고 내림차순 새 리스트 [8, 5, 3, 1]을 만들어 [1]은 5입니다. map은 원래 순서대로 두 배를 해 [10, 6, 16, 2]이므로 [2]는 16입니다. sorted는 nums 자체를 바꾸지 않습니다(바꾸려면 nums.sort()).' },
        { type: 'short', q: '다음 Python 코드의 출력 결과는?', code: R`
s = "a,b,,c"
parts = s.split(",")
print(len(parts), "-".join(parts).upper())`, ans: ['4 A-B--C'], e: "split(\",\")은 쉼표마다 자르므로 쉼표 두 개 사이의 빈 문자열도 원소가 되어 ['a', 'b', '', 'c'] 4개입니다. \"-\".join은 원소 사이에 -를 넣어 a-b--c가 되고, upper()로 대문자 A-B--C입니다." },
        { type: 'short', q: '다음 Python 코드의 출력 결과는?', code: R`
n = 1234
r = 0
while n > 0:
    n, d = divmod(n, 10)
    r = r * 10 + d
print(r)`, ans: ['4321'], e: 'divmod(n, 10)은 몫과 나머지를 함께 돌려줍니다. 끝자리 4, 3, 2, 1이 차례로 d에 들어가고 r에 10을 곱해 가며 더하므로 4321이 됩니다.' },
        { type: 'short', q: '다음 Python 코드의 출력 결과는?', code: R`
a = [10, 20, 30, 40, 50]
a.insert(1, 15)
a.remove(30)
print(a.pop(), a[2], len(a))`, ans: ['50 20 4'], e: 'insert → [10,15,20,30,40,50], remove(30) → [10,15,20,40,50], pop() → 50, 이후 [10,15,20,40]: a[2] = 20, 길이 4.' },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
d = {'a': 1, 'b': 2}
d['c'] = 3
d['a'] += 10
print(len(d), d['a'], list(d.keys())[-1])`, ans: ["3 11 c"], e: "키 'c' 추가로 3개, 'a'는 1 + 10 = 11, 딕셔너리는 넣은 순서를 유지하므로 마지막 키는 'c'." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
a = [x * 2 for x in range(1, 10) if x % 3 == 0]
print(a, sum(a))`, ans: ["[6, 12, 18] 36"], e: "리스트 컴프리헨션은 for로 값을 돌며 if 조건을 통과한 것만 앞의 식으로 바꿉니다. range(1, 10)은 1~9이고 그중 3의 배수 3, 6, 9를 두 배 하면 [6, 12, 18], 합은 36입니다. range의 끝 값 10은 들어가지 않습니다." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
s = "Hello World"
print(s.upper().count('L'), s.find('o'), s.replace('l', '').lower())`, ans: ["3 4 heo word"], e: "upper() → 'HELLO WORLD'에서 L은 3개, 'o'의 첫 위치 4, 'l'을 지우면 'Heo Word' → 소문자." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
s = "PYTHON2027"
print(s[::2], s[-4:], s[::-1][:3])`, ans: ["PTO22 2027 720"], e: "s[::2]는 0, 2, 4, 6, 8번 글자 → PTO22. s[-4:] → 2027. 뒤집은 문자열의 앞 세 글자 → 720." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
a, b, c = 1, 2, 3
a, b = b + c, a
c *= a
print(a, b, c)`, ans: ["5 1 15"], e: "a, b = b + c, a는 오른쪽을 모두 먼저 계산해 (5, 1)을 만든 뒤 한꺼번에 대입합니다. 그래서 b에는 바뀌기 전의 a인 1이 들어갑니다. c *= a는 3 × 5 = 15입니다. a = b + c와 b = a를 두 줄로 나눠 썼다면 b도 5가 됩니다." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
def f(*args, k=2):
    return sum(args) * k
print(f(1, 2, 3), f(4, k=3))`, ans: ["12 12"], e: "*args는 위치 인자를 튜플로 모으고, 그 뒤의 k는 이름을 붙여야만 줄 수 있는 인자(기본값 2)입니다. f(1, 2, 3)은 (1 + 2 + 3) × 2 = 12, f(4, k=3)은 4 × 3 = 12입니다. f(4, 3)으로 쓰면 3도 args에 들어가 (4 + 3) × 2 = 14가 됩니다." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
class A:
    def __init__(self):
        self.v = 1
    def get(self):
        return self.v
class B(A):
    def __init__(self):
        super().__init__()
        self.v += 10
    def get(self):
        return super().get() * 2
print(B().get())`, ans: ["22"], e: "B 생성: 부모 생성자로 v = 1, 이어서 v += 10 → 11. get()은 부모 get(11) × 2 = 22." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
a = [1, 2, 3, 4, 5, 6]
b = list(map(lambda x: x ** 2, filter(lambda x: x % 2 == 0, a)))
print(b)`, ans: ["[4, 16, 36]"], e: "안쪽의 filter가 먼저 짝수(x % 2 == 0)인 2, 4, 6만 남기고, 바깥의 map이 각각 제곱해 4, 16, 36이 됩니다. map과 filter는 리스트가 아니라 반복 가능한 객체를 돌려주므로 list()로 감싸야 [4, 16, 36]으로 찍힙니다." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
n = 0
for i in range(1, 10):
    if i * i > 30:
        break
    n += i
else:
    n = -1
print(n, i)`, ans: ["15 6"], e: "i = 6일 때 36 > 30이라 break → else는 실행되지 않습니다. n = 1+2+3+4+5 = 15." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
print(7 // 2, -7 // 2, 7 % 3, -7 % 3, 2 ** 10)`, ans: ["3 -4 1 2 1024"], e: "//는 내림 나눗셈이라 −7 // 2 = −4. 나머지는 나누는 수의 부호를 따라 −7 % 3 = 2. 2 ** 10 = 1024." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
a = [[0] * 3 for _ in range(2)]
b = [[0] * 3] * 2
a[0][0] = 1
b[0][0] = 1
print(a, b)`, ans: ["[[1, 0, 0], [0, 0, 0]] [[1, 0, 0], [1, 0, 0]]"], e: "[[0] * 3] * 2는 같은 리스트를 두 번 참조하므로 한 칸을 바꾸면 두 행이 함께 바뀝니다. 컴프리헨션은 행마다 새 리스트를 만듭니다." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
a = {1, 2, 3, 4}
b = {3, 4, 5}
print(len(a | b), sorted(a ^ b))`, ans: ["5 [1, 2, 5]"], e: "|는 합집합 {1, 2, 3, 4, 5}라 len은 5입니다. ^는 대칭 차집합으로 한쪽에만 있는 원소 {1, 2, 5}이고, 집합은 순서가 없어 sorted로 정렬한 리스트 [1, 2, 5]로 찍습니다. &는 교집합 {3, 4}, -는 차집합(a - b는 {1, 2})입니다." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
def f(n):
    if n <= 1:
        return n
    return f(n - 1) + f(n - 2)
print([f(i) for i in range(8)])`, ans: ["[0, 1, 1, 2, 3, 5, 8, 13]"], e: "f(n)은 앞의 두 값을 더하는 피보나치 수열이고 f(0) = 0, f(1) = 1입니다. range(8)은 0부터 7까지이므로 값 8개가 리스트로 출력됩니다." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
words = "kiwi apple fig banana".split()
words.sort(key=len)
print(words[0], words[-1], '-'.join(w[0] for w in words))`, ans: ["fig banana f-k-a-b"], e: "길이 기준 정렬: fig(3), kiwi(4), apple(5), banana(6). 첫 글자를 \"-\"로 연결." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
scores = {'kim': 80, 'lee': 95, 'park': 70}
best = max(scores, key=scores.get)
passed = {k: v for k, v in scores.items() if v >= 80}
print(best, len(passed), sum(passed.values()))`, ans: ["lee 2 175"], e: "max(…, key=scores.get)은 값이 가장 큰 키 lee. 80점 이상은 kim, lee → 2명, 합 175." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
def add(x, lst=[]):
    lst.append(x)
    return len(lst)

print(add(1), add(2), add(3, []))`, ans: ["1 2 1"], e: "기본값 리스트는 함수를 정의할 때 한 번만 만들어져 호출 사이에 공유됩니다. 세 번째 호출은 새 리스트를 넘겨 길이가 1입니다." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
def f(x):
    try:
        r = 10 // x
    except ZeroDivisionError:
        return 'Z'
    else:
        return str(r)
    finally:
        print('F', end='')

print(f(5) + f(0))`, ans: ["FF2Z"], e: "f(5)와 f(0)을 먼저 계산하면서 finally의 F가 두 번 출력되고, 마지막에 \"2\" + \"Z\"가 출력됩니다." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
names = ['a', 'b', 'c']
vals = [3, 1, 2]
s = 0
for i, (n, v) in enumerate(zip(names, vals), 1):
    if n != 'b':
        s += i * v
print(s)`, ans: ["9"], e: "enumerate의 시작 번호가 1입니다. a: 1 × 3 = 3, b는 건너뜀, c: 3 × 2 = 6 → 9." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
def g(n):
    a = 1
    while a < n:
        yield a
        a *= 3

print(list(g(30)), sum(g(10)))`, ans: ["[1, 3, 9, 27] 13", "[1,3,9,27] 13"], e: "yield는 값을 하나씩 내보내는 제너레이터를 만듭니다. g(30)은 1, 3, 9, 27, g(10)은 1, 3, 9로 합이 13입니다." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
def counter():
    n = 0
    def inc(step=1):
        nonlocal n
        n += step
        return n
    return inc

a = counter()
b = counter()
a(); a(5)
print(a(), b(2))`, ans: ["7 2"], e: "inc는 바깥 함수의 n을 nonlocal로 고쳐 씁니다. a와 b는 counter()를 따로 불러 n을 따로 가지므로 a는 1 → 6 → 7, b는 처음 호출이라 2입니다." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
x = 10
def f():
    global x
    x += 5
    return x
def g():
    x = 100
    return x
print(f(), g(), x)`, ans: ["15 100 15"], e: "f는 global x로 전역 변수를 고쳐 15가 되고, g의 x = 100은 함수 안에서만 쓰는 지역 변수라 전역 x에는 영향이 없습니다. 그래서 마지막 x는 15입니다." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
a, *b, c = [1, 2, 3, 4, 5]
first, *rest = "KOREA"
print(sum(b), c, len(rest), rest[-1])`, ans: ["9 5 4 A"], e: "*b는 앞뒤에 하나씩 주고 남은 것을 리스트로 받습니다. b = [2, 3, 4]라 합이 9, c = 5입니다. 문자열도 풀리므로 rest = ['O', 'R', 'E', 'A']로 4개, 마지막은 A입니다." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
class Member:
    count = 0
    def __init__(self):
        Member.count += 1
        self.count = 100

m1 = Member()
m2 = Member()
m2.count += 1
print(Member.count, m1.count, m2.count)`, ans: ["2 100 101"], e: "Member.count는 클래스 변수라 객체를 만들 때마다 1씩 늘어 2입니다. self.count = 100은 객체마다 따로 생기는 인스턴스 변수로 클래스 변수를 가리고, m2만 1을 더해 101입니다." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
class Vec:
    def __init__(self, x, y):
        self.x, self.y = x, y
    def __add__(self, o):
        return Vec(self.x + o.x, self.y + o.y)
    def __str__(self):
        return f"({self.x},{self.y})"

v = Vec(1, 2) + Vec(3, 4) + Vec(-1, 0)
print(v)`, ans: ["(3,6)"], e: "+ 연산은 __add__를 부르고, print는 __str__이 돌려준 글자를 출력합니다. (1+3-1, 2+4+0) = (3, 6)이고 __str__에 공백을 넣지 않았으므로 (3,6)입니다." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
s = "ABZ"
r = ""
for ch in s:
    r += chr((ord(ch) - ord('A') + 3) % 26 + ord('A'))
print(r, ord('a') - ord('A'))`, ans: ["DEC 32"], e: "알파벳을 3칸씩 미는 카이사르 암호입니다. A → D, B → E, Z는 % 26으로 처음으로 돌아가 C가 됩니다. 소문자 a(97)와 대문자 A(65)의 코드 차이는 32입니다." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
cnt = {}
for ch in "banana":
    cnt[ch] = cnt.get(ch, 0) + 1
items = sorted(cnt.items(), key=lambda t: (-t[1], t[0]))
print(items[0][0], items[-1], cnt.get('z', -1))`, ans: ["a ('b', 1) -1", "a ('b',1) -1"], e: "banana의 개수는 b 1, a 3, n 2입니다. 개수가 많은 순, 같으면 글자 순으로 정렬해 첫째는 a, 마지막은 ('b', 1)입니다. 없는 키 z는 get이 기본값 -1을 돌려줍니다." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
a, b = 12, 10
print(a & b, a | b, a ^ b, a << 2, a >> 1, ~a)`, ans: ["8 14 6 48 6 -13"], e: "12는 1100, 10은 1010입니다. & 1000 = 8, | 1110 = 14, ^ 0110 = 6, << 2는 ×4로 48, >> 1은 ÷2로 6, ~a는 -(a+1)이라 -13입니다." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
m = [[1, 2, 3], [4, 5, 6]]
t = [list(r) for r in zip(*m)]
print(len(t), t[2], sum(r[0] for r in t))`, ans: ["3 [3, 6] 6", "3 [3,6] 6"], e: "zip(*m)은 행렬의 같은 열끼리 묶어 행과 열을 바꿉니다(전치). t = [[1, 4], [2, 5], [3, 6]]이라 행이 3개, t[2]는 [3, 6], 각 행의 첫 값 합은 1 + 2 + 3 = 6입니다." },
        { type: 'short', q: "다음 Python 코드의 출력 결과는?", code: R`
s = 0
for i in range(10, 0, -3):
    if i % 2 == 0:
        continue
    s += i
print(s, list(range(10, 0, -3)))`, ans: ["8 [10, 7, 4, 1]", "8 [10,7,4,1]"], e: "range(10, 0, -3)은 10에서 3씩 줄여 0 직전까지인 10, 7, 4, 1입니다. 짝수(10, 4)는 continue로 건너뛰고 7 + 1 = 8입니다." },
        { type: 'short', q: '다음 Python 코드의 출력 결과는?', code: R`
class Animal:
    def __init__(self, name):
        self.name = name
    def sound(self):
        return "..."
    def speak(self):
        return self.name + ":" + self.sound()
class Dog(Animal):
    def __init__(self, name, n):
        super().__init__(name)
        self.n = n
    def sound(self):
        return "W" * self.n
class Puppy(Dog):
    def sound(self):
        return super().sound() + "!"
pets = [Animal("A"), Dog("D", 2), Puppy("P", 1)]
print(" ".join(p.speak() for p in pets))`, ans: ["A:... D:WW P:W!"], e: "speak()는 Animal에만 있지만 그 안의 self.sound()는 실제 객체의 메서드가 불립니다. Dog는 super().__init__으로 name을 정하고 sound는 W를 n번. Puppy는 Dog의 __init__을 물려받고, super().sound()로 Dog의 W에 !를 붙입니다." },
        { type: 'short', q: '다음 Python 코드의 출력 결과는?', code: R`
from collections import deque
st, q = [], deque()
for x in [3, 1, 4, 1, 5]:
    st.append(x)
    q.append(x)
st.pop()
st.pop()
q.popleft()
print(st[-1], q[0], st + list(q))`, ans: ["4 1 [3, 1, 4, 1, 4, 1, 5]"], e: "리스트를 스택으로 쓰면 pop()은 맨 뒤(나중에 넣은 것)를 뺍니다: 5, 1을 빼 [3, 1, 4], 맨 위 st[-1] = 4. deque를 큐로 쓰면 popleft()는 맨 앞(먼저 넣은 것)을 빼 [1, 4, 1, 5], 맨 앞 q[0] = 1. 두 리스트를 + 로 이어 붙입니다." },
        { type: 'short', q: '다음 Python 코드의 출력 결과는?', code: R`
items = [("pen", 1500, 3), ("note", 2000, 2)]
total = 0
for name, price, qty in items:
    total += price * qty
print(f"{total:,} {total / 3:.1f} {len(items):03d}")`, ans: ["8,500 2833.3 002"], e: "total = 1500 × 3 + 2000 × 2 = 8500. {:,}는 천 단위 쉼표, {:.1f}는 소수 첫째 자리까지(8500 / 3 = 2833.33…→ 2833.3), {:03d}는 세 자리로 맞추고 빈 곳을 0으로 채웁니다." },
        { type: 'short', q: '다음 Python 코드의 출력 결과는?', code: R`
a = [1, 2]
b = a
a += [3]
a = a + [4]
b.append([5, 6])
b.extend([7])
print(len(a), len(b), b[3])`, ans: ["4 5 [5, 6]"], e: "a += [3]은 같은 리스트를 고치므로 b도 [1, 2, 3]. a = a + [4]는 새 리스트를 만들어 a에만 붙여 a는 [1, 2, 3, 4]. b.append([5, 6])는 리스트 하나를 원소로 넣고, extend([7])는 원소를 하나씩 넣어 b는 [1, 2, 3, [5, 6], 7]입니다." },
        { type: 'short', q: '다음 Python 코드의 출력 결과는?', code: R`
scores = {"kim": 85, "lee": 92, "park": 85, "choi": 70}
passed = {k: v for k, v in scores.items() if v >= 80}
rank = sorted(passed, key=lambda k: (-passed[k], k))
print(rank, sum(passed.values()))`, ans: ["['lee', 'kim', 'park'] 262"], e: "딕셔너리 컴프리헨션으로 80점 이상만 남깁니다(kim, lee, park). 정렬 키 (-점수, 이름)은 점수 내림차순, 점수가 같으면 이름 오름차순이라 lee(92), kim(85), park(85). 합은 85 + 92 + 85 = 262입니다." },
        { type: 'short', q: '다음 Python 코드의 출력 결과는?', code: R`
s = "  Data,Base,,SQL  "
t = s.strip().split(",")
u = [w.lower() for w in t if w]
print(len(t), "/".join(u), s.count(" "), "sql" in u)`, ans: ["4 data/base/sql 4 True"], e: "strip()은 양 끝 공백만 지웁니다. 쉼표로 나누면 쉼표 두 개 사이의 빈 문자열까지 4개(Data, Base, 빈 문자열, SQL). if w로 빈 문자열을 빼고 소문자로 바꿔 /로 잇습니다. 원래 s의 공백은 앞 2개 + 뒤 2개 = 4개입니다." },
      ] }
  ] },
  // ============================================================ 4. SQL 작성
  { no: 4, title: 'SQL 작성', subs: [
    { no: 1, title: 'SQL 작성과 결과 계산', topics: ['예제 테이블', 'SQL 작성 체크리스트'],
      lead: '실기는 SQL을 직접 쓰거나 빈칸을 채우거나 결과(행 수, 값)를 계산하는 문제가 나옵니다. 아래 예제 테이블로 문제를 풉니다.',
      html: R`
<h2>예제 테이블</h2>
<p>아래 문제들은 이 <b>학생</b>, <b>학과</b>, <b>수강</b> 테이블을 사용합니다. 수강 테이블의 학번은 학생 테이블의 학번을 참조합니다.</p>
<p><b>학생</b></p>
<table>
<tr><th>학번</th><th>이름</th><th>학과</th><th>학년</th><th>점수</th></tr>
<tr><td>1</td><td>김가</td><td>컴퓨터</td><td>2</td><td>85</td></tr>
<tr><td>2</td><td>이나</td><td>전자</td><td>3</td><td>90</td></tr>
<tr><td>3</td><td>박다</td><td>컴퓨터</td><td>3</td><td>70</td></tr>
<tr><td>4</td><td>최라</td><td>전자</td><td>1</td><td>NULL</td></tr>
<tr><td>5</td><td>정마</td><td>컴퓨터</td><td>2</td><td>95</td></tr>
</table>
<p><b>학과</b></p>
<table>
<tr><th>학과</th><th>건물</th></tr>
<tr><td>컴퓨터</td><td>공학관</td></tr>
<tr><td>전자</td><td>IT관</td></tr>
<tr><td>기계</td><td>공학관</td></tr>
</table>
<p><b>수강</b></p>
<table>
<tr><th>학번</th><th>과목</th><th>학점</th></tr>
<tr><td>1</td><td>DB</td><td>4.0</td></tr>
<tr><td>1</td><td>OS</td><td>3.5</td></tr>
<tr><td>2</td><td>DB</td><td>3.0</td></tr>
<tr><td>3</td><td>NET</td><td>4.5</td></tr>
<tr><td>5</td><td>DB</td><td>4.5</td></tr>
<tr><td>5</td><td>OS</td><td>2.5</td></tr>
</table>

<h2>SQL 작성 체크리스트</h2>
<ul>
<li>문자열은 작은따옴표 <code>'컴퓨터'</code>, 숫자는 따옴표 없이</li>
<li>NULL 비교는 <code>IS NULL</code>, 집계 함수는 NULL을 제외(<code>COUNT(*)</code>만 포함)</li>
<li>그룹 조건은 <code>HAVING</code>, 개별 행 조건은 <code>WHERE</code></li>
<li>정렬 기본은 <code>ASC</code>, 내림차순은 <code>DESC</code></li>
<li>UPDATE는 <code>UPDATE 테이블 SET 컬럼 = 값 WHERE 조건</code>, DELETE는 <code>DELETE FROM 테이블 WHERE 조건</code></li>
<li>INSERT는 <code>INSERT INTO 테이블(컬럼들) VALUES (값들)</code></li>
<li>ALTER는 <code>ALTER TABLE 테이블 ADD 컬럼 타입</code>, 권한은 <code>GRANT 권한 ON 테이블 TO 사용자</code></li>
<li>세미콜론(<code>;</code>)으로 끝내고, 키워드 철자를 정확히</li>
</ul>
[[code]]
-- 학과별 평균 점수를 높은 순으로
SELECT 학과, AVG(점수) AS 평균
FROM 학생
GROUP BY 학과
ORDER BY 평균 DESC;

-- 공학관에 있는 학과의 학생 이름
SELECT s.이름
FROM 학생 s JOIN 학과 d ON s.학과 = d.학과
WHERE d.건물 = '공학관';

-- 점수가 없는 학생 삭제
DELETE FROM 학생 WHERE 점수 IS NULL;
[[/code]]
<div class="trap"><strong>NULL과 HAVING</strong>NULL은 <code>= NULL</code>이 아니라 <code>IS NULL</code>로 찾습니다. <code>COUNT(*)</code>는 NULL도 세고 <code>COUNT(열)</code>은 세지 않습니다. <b>WHERE</b>는 묶기 전, <b>HAVING</b>은 묶은 뒤의 조건입니다.</div>
`,
      quiz: [
        { type: 'short', q: '예제 학생 테이블에서 다음 SQL의 결과 값은?<br><code>SELECT COUNT(*) FROM 학생 WHERE 학과 = \'컴퓨터\' AND 점수 &gt;= 80;</code>', ans: ['2', '2개', '2명'], e: '학과가 컴퓨터이면서 점수가 80 이상인 학생은 김가(85)와 정마(95) 두 명입니다. COUNT(*)는 조건에 맞는 행의 수를 세므로 2가 나옵니다.' },
        { type: 'short', q: '예제 학생 테이블에서 <code>SELECT COUNT(점수) FROM 학생;</code>의 결과 값은?', ans: ['4', '4개'], e: 'COUNT(컬럼)은 NULL을 빼고 셉니다. 학생은 5명이지만 점수가 NULL인 학생이 1명 있어 4입니다. COUNT(*)는 NULL과 상관없이 행을 모두 세어 5입니다.' },
        { type: 'short', q: '예제 학생 테이블에서 <code>SELECT AVG(점수) FROM 학생 WHERE 학과 = \'전자\';</code>의 결과 값은?', ans: ['90', '90.0'], e: 'AVG 같은 집계 함수는 NULL을 빼고 계산합니다. 전자과는 이나(90)와 최라(NULL)인데 최라를 빼고 90 하나로 평균을 내 90입니다. NULL을 0으로 보고 45로 계산하지 않습니다.' },
        { type: 'short', q: '예제 학생 테이블에서 다음 SQL의 결과를 "학과 개수" 형식으로 쓰시오.<br><code>SELECT 학과, COUNT(*) FROM 학생 GROUP BY 학과 HAVING COUNT(*) &gt;= 3;</code>', ans: ['컴퓨터 3'], e: '학과별로 묶으면 컴퓨터 3명, 전자 2명입니다. HAVING COUNT(*) &gt;= 3이 묶은 결과를 걸러 3명 이상인 컴퓨터만 남습니다.' },
        { type: 'short', q: '예제 학생(5행)과 학과(3행) 테이블을 조건 없이 CROSS JOIN 하면 결과 행 수는?', ans: ['15', '15행', '15개'], e: '조건 없이 CROSS JOIN 하면 학생 한 행마다 학과의 모든 행이 붙으므로 5 × 3 = 15행입니다. 두 행 수를 더하는 것이 아닙니다.' },
        { type: 'short', q: '예제 학생 테이블에서 <code>SELECT DISTINCT 학과 FROM 학생;</code>의 결과 행 수는?', ans: ['2', '2행', '2개'], e: 'DISTINCT는 중복된 값을 한 번만 남깁니다. 학생 테이블의 학과 값은 컴퓨터와 전자 두 가지이므로 2행입니다.' },
        { type: 'short', q: '3학년 학생의 점수를 5점씩 올리는 SQL의 빈칸을 채우시오.<br><code>UPDATE 학생 (  ①  ) 점수 = 점수 + 5 WHERE 학년 = 3;</code>', ans: ['SET'], e: 'UPDATE 문은 UPDATE 테이블 SET 컬럼 = 값 WHERE 조건; 형식입니다. SET 뒤에 바꿀 컬럼과 새 값을 적고, WHERE를 빼면 모든 행이 바뀌므로 조건을 꼭 확인합니다.' },
        { type: 'short', q: '이름이 "김"으로 시작하는 학생을 조회하는 조건의 빈칸을 채우시오.<br><code>SELECT * FROM 학생 WHERE 이름 (  ①  );</code>', ans: ["LIKE '김%'", 'LIKE "김%"', 'LIKE 김%'], e: "LIKE '김%'에서 %는 0글자 이상의 아무 문자열을 뜻합니다. 정확히 한 글자를 뜻하는 _를 쓰면 '김_'은 두 글자 이름만 찾고, 등호(=)로 쓰면 %를 글자 그대로 비교합니다." },
        { type: 'short', q: '학생 테이블에 VARCHAR(20) 타입의 "주소" 컬럼을 추가하는 SQL을 쓰시오.', ans: ['ALTER TABLE 학생 ADD 주소 VARCHAR(20);', 'ALTER TABLE 학생 ADD 주소 VARCHAR(20)', 'ALTER TABLE 학생 ADD COLUMN 주소 VARCHAR(20);', 'ALTER TABLE 학생 ADD COLUMN 주소 VARCHAR(20)'], e: '테이블 구조를 바꾸는 DDL은 ALTER TABLE입니다. 컬럼 추가는 ALTER TABLE 학생 ADD 주소 VARCHAR(20);이고, 컬럼을 바꿀 때는 MODIFY(또는 ALTER COLUMN), 지울 때는 DROP COLUMN을 씁니다.' },
        { type: 'short', q: '사용자 hong에게 학생 테이블의 SELECT 권한을 부여하는 SQL을 쓰시오.', ans: ['GRANT SELECT ON 학생 TO hong;', 'GRANT SELECT ON 학생 TO hong'], e: '권한을 줄 때는 GRANT 권한 ON 테이블 TO 사용자, 거둘 때는 REVOKE 권한 ON 테이블 FROM 사용자입니다. TO와 FROM을 바꿔 쓰지 않도록 주의하세요.' },
        { type: 'short', q: '학생 테이블에서 점수가 높은 순으로, 점수가 같으면 이름 오름차순으로 정렬하는 ORDER BY 절을 쓰시오.', ans: ['ORDER BY 점수 DESC, 이름 ASC', 'ORDER BY 점수 DESC, 이름', 'ORDER BY 점수 DESC, 이름 ASC;', 'ORDER BY 점수 DESC, 이름;'], e: '높은 순은 내림차순 DESC, 이름 순은 오름차순 ASC입니다. 먼저 쓴 점수로 정렬하고 점수가 같은 행만 이름으로 다시 정렬합니다. ASC는 기본값이라 생략할 수 있습니다.' },
        { type: 'short', q: '예제 학생 테이블에서 <code>SELECT COUNT(*) FROM 학생 WHERE 점수 &gt; (SELECT AVG(점수) FROM 학생);</code>의 결과 값은?', ans: ['2', '2명', '2개'], e: '서브쿼리부터 계산합니다. AVG는 NULL(최라)을 빼고 (85 + 90 + 70 + 95) / 4 = 85입니다. 85보다 큰(같은 값은 제외) 점수는 이나 90, 정마 95로 2명입니다. 점수가 NULL인 최라는 비교 결과가 UNKNOWN이라 세지 않습니다.' },
        { type: 'short', q: '역할 <code>조회자</code>를 사용자 hong에게 부여하는 SQL을 쓰시오.', ans: ['GRANT 조회자 TO hong;', 'GRANT 조회자 TO hong'], e: '권한이나 역할을 주는 DCL은 GRANT 역할 TO 사용자; 형식이라 GRANT 조회자 TO hong;입니다. 다시 빼앗을 때는 REVOKE 조회자 FROM hong;처럼 TO 대신 FROM을 씁니다.' },
        { type: 'short', q: "예제 수강 테이블에서 <code>SELECT COUNT(DISTINCT 학번) FROM 수강;</code>의 결과 값은?", ans: ["4", "4명", "4개"], e: "수강 테이블에는 학번 1, 2, 3, 5가 여러 번 나오지만 DISTINCT가 중복을 빼고 세므로 4입니다. DISTINCT 없이 COUNT(학번)이면 수강 행의 수(NULL 제외)를 셉니다." },
        { type: 'short', q: "예제 테이블에서 다음 SQL의 결과를 쓰시오. (여러 행이면 쉼표로 구분)<br><code>SELECT s.이름 FROM 학생 s JOIN 수강 c ON s.학번 = c.학번 WHERE c.과목 = 'OS' ORDER BY s.이름;</code>", ans: ["김가, 정마", "김가 정마"], e: "수강 테이블에서 과목이 OS인 행의 학번은 1과 5입니다. 학번으로 조인하면 김가와 정마가 나오고, 이름 오름차순이라 김가가 먼저입니다." },
        { type: 'short', q: "예제 테이블에서 다음 SQL의 결과 값은?<br><code>SELECT COUNT(*) FROM 학생 s LEFT JOIN 수강 c ON s.학번 = c.학번 WHERE c.학번 IS NULL;</code>", ans: ["1", "1명", "1개"], e: "LEFT JOIN은 수강 기록이 없는 학생도 남기고 수강 쪽 칼럼을 NULL로 채웁니다. 수강 기록이 없는 학생은 최라 1명." },
        { type: 'short', q: "예제 수강 테이블에서 다음 SQL의 결과를 \"학번 평균\" 형식으로 쓰시오. (여러 행이면 쉼표로 구분)<br><code>SELECT 학번, AVG(학점) FROM 수강 GROUP BY 학번 HAVING AVG(학점) &gt;= 3.5 ORDER BY 학번;</code>", ans: ["1 3.75, 3 4.5, 5 3.5"], e: "학번별 평균: 1 → (4.0 + 3.5) / 2 = 3.75, 2 → 3.0, 3 → 4.5, 5 → (4.5 + 2.5) / 2 = 3.5. 3.5 이상만 출력." },
        { type: 'short', q: "예제 테이블에서 다음 SQL의 결과를 쓰시오. (여러 행이면 쉼표로 구분)<br><code>SELECT 이름 FROM 학생 WHERE 학번 IN (SELECT 학번 FROM 수강 WHERE 과목 = 'DB') AND 학년 = 2 ORDER BY 학번;</code>", ans: ["김가, 정마", "김가 정마"], e: "서브쿼리가 먼저 DB를 수강한 학번 1, 2, 5를 돌려주고, 바깥 쿼리가 그중 2학년인 학생을 학번 순으로 고릅니다. 학번 2의 이나는 3학년이라 빠지고 학번 1의 김가와 학번 5의 정마가 남습니다." },
        { type: 'short', q: "예제 테이블에서 다음 SQL의 결과 값은?<br><code>SELECT COUNT(*) FROM 학과 d WHERE NOT EXISTS (SELECT * FROM 학생 s WHERE s.학과 = d.학과);</code>", ans: ["1", "1개"], e: "NOT EXISTS는 서브쿼리 결과가 한 행도 없을 때 참입니다. 학과마다 소속 학생을 찾아보면 기계 학과만 학생이 없으므로 1입니다." },
        { type: 'short', q: "예제 수강 테이블에서 다음 SQL의 결과를 \"과목 최고학점\" 형식으로 쓰시오. (여러 행이면 쉼표로 구분)<br><code>SELECT 과목, MAX(학점) FROM 수강 GROUP BY 과목 ORDER BY 과목;</code>", ans: ["DB 4.5, NET 4.5, OS 3.5"], e: "GROUP BY 과목으로 묶은 뒤 그룹마다 MAX를 구합니다. DB는 4.0, 3.0, 4.5 중 4.5, NET은 4.5 하나, OS는 3.5, 2.5 중 3.5입니다. ORDER BY 과목은 글자 순이라 DB, NET, OS 순서로 나옵니다." },
        { type: 'short', q: "예제 학생 테이블에서 다음 SQL을 차례로 실행했을 때 마지막 SELECT의 결과 값은?", code: R`
UPDATE 학생 SET 점수 = 점수 + 10 WHERE 학과 = '컴퓨터' AND 점수 < 90;
SELECT SUM(점수) FROM 학생;`, ans: ["360"], e: "컴퓨터학과이면서 90점 미만인 김가(85 → 95), 박다(70 → 80)만 바뀝니다. 합계는 NULL을 빼고 95 + 90 + 80 + 95 = 360." },
        { type: 'short', q: "예제 수강 테이블에서 다음 SQL을 차례로 실행했을 때 마지막 SELECT의 결과 값은?", code: R`
DELETE FROM 수강 WHERE 학점 < 3.5;
SELECT COUNT(*) FROM 수강;`, ans: ["4", "4개", "4행"], e: "DELETE는 조건에 맞는 행을 지웁니다. 학점이 3.5 미만인 2번 DB(3.0)와 5번 OS(2.5) 2행이 지워지고, 3.5인 행은 미만이 아니라 남습니다. 6 − 2 = 4행입니다. WHERE가 없으면 모든 행이 지워집니다." },
        { type: 'short', q: "예제 테이블에서 다음 SQL의 결과 행 수는?<br><code>SELECT 학과 FROM 학생 UNION ALL SELECT 학과 FROM 학과;</code>", ans: ["8", "8행", "8개"], e: "UNION ALL은 중복을 제거하지 않아 5 + 3 = 8행. UNION이었다면 컴퓨터, 전자, 기계 3행." },
        { type: 'short', q: "예제 학생 테이블에서 다음 SQL의 결과를 쓰시오. (여러 행이면 쉼표로 구분)<br><code>SELECT 이름 FROM 학생 WHERE 점수 BETWEEN 80 AND 90 ORDER BY 점수 DESC;</code>", ans: ["이나, 김가", "이나 김가"], e: "BETWEEN 80 AND 90은 80 이상 90 이하로 양 끝을 포함합니다. 해당하는 학생은 90점 이나와 85점 김가이고, ORDER BY 점수 DESC로 높은 점수부터 출력합니다." },
        { type: 'short', q: "학년이 3인 학생의 학번과 이름만 보여 주는 뷰 <code>V3</code>를 만드는 SQL을 쓰시오.", ans: ["CREATE VIEW V3 AS SELECT 학번, 이름 FROM 학생 WHERE 학년 = 3;", "CREATE VIEW V3 AS SELECT 학번, 이름 FROM 학생 WHERE 학년 = 3"], e: "뷰는 CREATE VIEW 뷰이름 AS 뒤에 SELECT 문을 붙여 만듭니다. 보여 줄 열(학번, 이름)은 SELECT에, 행의 조건(학년 = 3)은 WHERE에 씁니다." },
        { type: 'short', q: "수강 테이블에 학번 4, 과목 DB, 학점 4.0인 행을 추가하는 SQL을 쓰시오.", ans: ["INSERT INTO 수강 VALUES (4, 'DB', 4.0);", "INSERT INTO 수강 VALUES (4, 'DB', 4.0)", "INSERT INTO 수강(학번, 과목, 학점) VALUES (4, 'DB', 4.0);", "INSERT INTO 수강(학번, 과목, 학점) VALUES (4, 'DB', 4.0)"], e: "INSERT INTO 테이블 [(칼럼, …)] VALUES (값, …); 형식입니다. 칼럼 목록을 빼면 테이블에 정의된 칼럼 순서대로 모든 값을 넣어야 합니다. 문자열 'DB'는 작은따옴표로 감싸고 숫자는 그대로 씁니다." },
        { type: 'short', q: "학생 테이블에서 1학년 학생을 모두 삭제하는 SQL을 쓰시오.", ans: ["DELETE FROM 학생 WHERE 학년 = 1;", "DELETE FROM 학생 WHERE 학년 = 1", "DELETE 학생 WHERE 학년 = 1;"], e: "DELETE FROM 테이블 WHERE 조건; 형식이며 조건을 빼면 모든 행이 지워집니다. 테이블 자체를 없애는 DROP TABLE, 구조는 남기고 모든 행을 한 번에 비우는 TRUNCATE와 구별하세요." },
        { type: 'short', q: "학생 테이블의 이름 칼럼에 인덱스 <code>idx_name</code>을 만드는 SQL을 쓰시오.", ans: ["CREATE INDEX idx_name ON 학생(이름);", "CREATE INDEX idx_name ON 학생(이름)", "CREATE INDEX idx_name ON 학생 (이름);"], e: "인덱스는 CREATE [UNIQUE] INDEX 인덱스명 ON 테이블(칼럼); 형식으로 만듭니다. 따라서 CREATE INDEX idx_name ON 학생(이름);이고, UNIQUE를 붙이면 중복 값을 막는 고유 인덱스가 됩니다." },
        { type: 'short', q: "학과별 학생 수를 구해 3명 이상인 학과만 출력하는 SQL의 빈칸을 채우시오.<br><code>SELECT 학과, COUNT(*) FROM 학생 GROUP BY 학과 (  ①  ) COUNT(*) &gt;= 3;</code>", ans: ["HAVING"], e: "GROUP BY로 묶은 그룹에 조건을 걸 때는 HAVING을 씁니다. WHERE는 묶기 전의 개별 행에 조건을 걸므로 COUNT(*) 같은 집계 함수를 조건에 쓸 수 없습니다." },
        { type: 'short', q: "사용자 hong에게서 학생 테이블의 UPDATE 권한을 회수하는 SQL을 쓰시오.", ans: ["REVOKE UPDATE ON 학생 FROM hong;", "REVOKE UPDATE ON 학생 FROM hong"], e: "권한 부여는 GRANT 권한 ON 테이블 TO 사용자;, 회수는 REVOKE 권한 ON 테이블 FROM 사용자;입니다. 부여는 TO, 회수는 FROM이라는 짝을 기억하세요. 받은 사람이 그 권한을 다른 사람에게 다시 줄 수 있게 하려면 GRANT 뒤에 WITH GRANT OPTION을 붙입니다." },
        { type: 'short', q: "학과 테이블을 삭제하면서 이를 참조하는 제약 조건·뷰까지 함께 삭제하도록 빈칸을 채우시오.<br><code>DROP TABLE 학과 (  ①  );</code>", ans: ["CASCADE"], e: "DROP TABLE 학과 CASCADE;는 학과를 참조하는 제약 조건(외래키)과 뷰까지 함께 지웁니다. RESTRICT는 참조하는 객체가 하나라도 있으면 삭제를 거부합니다. 외래키의 ON DELETE CASCADE(참조되는 행을 지우면 참조하는 행도 지움)와는 지우는 대상이 다릅니다." },
        { type: 'short', q: "예제 학생 테이블에서 다음 SQL의 결과 값은?<br><code>SELECT SUM(CASE WHEN 점수 &gt;= 85 THEN 1 ELSE 0 END) FROM 학생;</code>", ans: ["3", "3명", "3개"], e: "85점 이상은 김가(85), 이나(90), 정마(95) → 3. 점수가 NULL인 최라는 조건이 참이 아니므로 ELSE의 0이 됩니다." },
        { type: 'short', q: "예제 테이블에서 다음 SQL의 결과를 \"건물 개수\" 형식으로 쓰시오. (여러 행이면 쉼표로 구분)<br><code>SELECT d.건물, COUNT(*) FROM 학생 s JOIN 학과 d ON s.학과 = d.학과 GROUP BY d.건물 ORDER BY COUNT(*) DESC;</code>", ans: ["공학관 3, IT관 2", "공학관 3 IT관 2"], e: "컴퓨터 학생 3명은 공학관, 전자 학생 2명은 IT관입니다. 기계 학과는 학생이 없어 조인 결과에 없습니다." },
        { type: 'short', q: "예제 학생 테이블에서 다음 SQL의 결과를 쓰시오. (여러 행이면 쉼표로 구분)<br><code>SELECT 이름 FROM 학생 s WHERE 점수 = (SELECT MAX(점수) FROM 학생 WHERE 학과 = s.학과) ORDER BY 학번;</code>", ans: ["이나, 정마", "이나 정마"], e: "바깥 행의 학과(s.학과)를 안쪽 서브쿼리가 쓰는 상관 서브쿼리라, 학생마다 자기 학과의 최고점과 비교합니다. 컴퓨터의 최고점은 95(정마), 전자는 NULL을 뺀 90(이나)입니다. ORDER BY 학번으로 이나(2번), 정마(5번) 순서입니다." },
        { type: 'short', q: "예제 테이블에서 다음 SQL의 결과를 쓰시오.<br><code>SELECT 이름 FROM 학생 WHERE 학번 NOT IN (SELECT 학번 FROM 수강);</code>", ans: ["최라"], e: "NOT IN은 서브쿼리 결과에 없는 값만 고릅니다. 수강 테이블에 있는 학번은 1, 2, 3, 5이므로 학생 중 학번 4인 최라만 남습니다." },
        { type: 'short', q: "수강 테이블에서 과목이 'OS'인 행의 학점을 모두 4.0으로 바꾸는 SQL을 쓰시오.", ans: ["UPDATE 수강 SET 학점 = 4.0 WHERE 과목 = 'OS';", "UPDATE 수강 SET 학점 = 4 WHERE 과목 = 'OS';"], e: "UPDATE 테이블 SET 칼럼 = 값 WHERE 조건; 형식입니다. 과목이 'OS'인 1번과 5번의 두 행이 4.0으로 바뀝니다. WHERE를 빼면 모든 행의 학점이 4.0이 되므로 조건을 꼭 확인합니다." },
        { type: 'short', q: "예제 학생 테이블에서 다음 SQL의 결과 값은?<br><code>SELECT COUNT(*) FROM 학생 WHERE 점수 = NULL;</code>", ans: ["0", "0명", "0개"], e: "NULL은 \"값이 없음\"이라 = NULL 비교는 참도 거짓도 아닌 UNKNOWN이 되어 어떤 행도 고르지 않습니다. 점수가 없는 최라를 찾으려면 WHERE 점수 IS NULL(결과 1)로 써야 합니다. 반대는 IS NOT NULL입니다." },
        { type: 'short', q: "예제 학생 테이블에서 다음 SQL의 결과를 \"AVG 결과 나눗셈 결과\" 형식으로 쓰시오.<br><code>SELECT AVG(점수), SUM(점수) / COUNT(*) FROM 학생;</code>", ans: ["85 68"], e: "집계 함수는 NULL을 빼고 계산합니다. AVG(점수)는 점수가 있는 4명의 평균 340 / 4 = 85이고, COUNT(*)는 NULL이 있는 행까지 세어 5이므로 SUM(점수) / COUNT(*) = 340 / 5 = 68입니다. 최라를 0점으로 치고 평균을 내려면 AVG(COALESCE(점수, 0))처럼 씁니다." },
        { type: 'short', q: "예제 수강 테이블에서 다음 SQL의 결과 값은?<br><code>SELECT COUNT(*) FROM 수강 WHERE 과목 LIKE '__';</code>", ans: ["5", "5개", "5행"], e: "LIKE의 _는 정확히 한 글자, %는 0글자 이상을 뜻합니다. '__'는 딱 두 글자인 값만 맞으므로 DB 3행과 OS 2행, 모두 5행이고 세 글자인 NET은 빠집니다. LIKE '%'였다면 6행 모두입니다." },
        { type: 'short', q: "예제 학생 테이블에서 다음 SQL의 결과를 \"학과 평균\" 형식으로 쓰시오.<br><code>SELECT 학과, AVG(점수) FROM 학생 GROUP BY 학과 HAVING AVG(점수) &gt;= 85;</code>", ans: ["전자 90"], e: "컴퓨터는 (85 + 70 + 95) / 3 ≈ 83.33이라 HAVING에서 빠집니다. 전자는 이나 90과 최라 NULL인데, AVG는 NULL을 빼고 계산하므로 90 / 1 = 90입니다. NULL을 0으로 쳤다면 45가 되어 빠졌을 것입니다." },
        { type: 'short', q: "예제 테이블에서 다음 SQL의 결과를 \"이름 개수\" 형식으로 쓰시오. (여러 행이면 쉼표로 구분)<br><code>SELECT s.이름, COUNT(c.과목) FROM 학생 s LEFT JOIN 수강 c ON s.학번 = c.학번 GROUP BY s.학번, s.이름 ORDER BY s.학번;</code>", ans: ["김가 2, 이나 1, 박다 1, 최라 0, 정마 2"], e: "LEFT JOIN은 수강 기록이 없는 최라도 남기고, 수강 쪽 칼럼은 NULL로 채웁니다. COUNT(c.과목)은 NULL을 세지 않아 최라는 0입니다. COUNT(*)로 썼다면 행 자체를 세어 최라도 1이 됩니다." },
        { type: 'short', q: "예제 테이블에서 다음 SQL의 결과 행 수는?<br><code>SELECT 학번 FROM 학생 WHERE 학과 = '컴퓨터' INTERSECT SELECT 학번 FROM 수강;</code>", ans: ["3", "3행", "3개"], e: "INTERSECT는 두 결과에 모두 있는 행(교집합)만 남깁니다. 컴퓨터학과 학번은 1, 3, 5이고 수강한 학번은 1, 2, 3, 5이므로 공통인 1, 3, 5의 3행입니다. 수강 테이블에 학번 1과 5가 두 번씩 있어도 INTERSECT는 중복을 없앱니다." },
        { type: 'short', q: "예제 테이블에서 다음 SQL의 결과를 쓰시오.<br><code>SELECT 학번 FROM 학생 EXCEPT SELECT 학번 FROM 수강;</code>", ans: ["4", "4번"], e: "EXCEPT(오라클은 MINUS)는 앞 결과에서 뒤 결과에 있는 행을 뺀 차집합입니다. 학생 1~5에서 수강한 1, 2, 3, 5를 빼면 4만 남습니다. NOT IN (SELECT 학번 FROM 수강)과 같은 결과입니다." },
        { type: 'short', q: "예제 수강 테이블에서 다음 SQL의 결과 값은?<br><code>SELECT COUNT(*) FROM 수강 c WHERE 학점 &gt; (SELECT AVG(학점) FROM 수강 WHERE 과목 = c.과목);</code>", ans: ["3", "3개", "3행"], e: "바깥 행의 과목(c.과목)을 안쪽에서 쓰는 상관 서브쿼리라, 행마다 그 과목의 평균과 비교합니다. DB 평균 (4.0 + 3.0 + 4.5) / 3 ≈ 3.83보다 큰 4.0, 4.5 두 행, OS 평균 3.0보다 큰 3.5 한 행, NET은 한 행뿐이라 평균과 같아 빠집니다. 모두 3행입니다." },
        { type: 'short', q: "수강 테이블을 만들 때 학번이 학생 테이블의 학번을 참조하도록 빈칸을 채우시오.<br><code>CREATE TABLE 수강 (학번 INT, 과목 VARCHAR(10), 학점 DECIMAL(2,1), FOREIGN KEY (학번) (  ①  ) 학생(학번));</code>", ans: ["REFERENCES"], e: "외래키는 FOREIGN KEY (칼럼) REFERENCES 참조테이블(칼럼)으로 정합니다. 참조되는 학생(학번)은 기본키나 UNIQUE여야 하고, 수강에는 학생에 없는 학번을 넣을 수 없습니다(참조 무결성)." },
        { type: 'short', q: "학생이 삭제되면 그 학생의 수강 행도 자동으로 함께 삭제되도록 빈칸을 채우시오.<br><code>FOREIGN KEY (학번) REFERENCES 학생(학번) ON DELETE (  ①  )</code>", ans: ["CASCADE"], e: "ON DELETE CASCADE는 참조되는 행이 지워지면 참조하는 행도 함께 지웁니다. SET NULL은 참조하는 칼럼을 NULL로 바꾸고, RESTRICT(NO ACTION)는 참조하는 행이 있으면 삭제를 막습니다." },
        { type: 'short', q: "학년에 1부터 4까지만 들어갈 수 있도록 제약 조건의 빈칸을 채우시오.<br><code>CREATE TABLE 학생 (학번 INT PRIMARY KEY, 이름 VARCHAR(10) NOT NULL, 학년 INT (  ①  ) (학년 BETWEEN 1 AND 4));</code>", ans: ["CHECK"], e: "값의 범위나 조건을 제한하는 제약은 CHECK입니다. PRIMARY KEY는 NULL과 중복을 막고, NOT NULL은 빈 값만 막으며, UNIQUE는 중복만 막습니다(NULL은 허용)." },
        { type: 'short', q: "학생 테이블에서 \"주소\" 칼럼을 삭제하는 SQL을 쓰시오.", ans: ["ALTER TABLE 학생 DROP COLUMN 주소;", "ALTER TABLE 학생 DROP COLUMN 주소", "ALTER TABLE 학생 DROP 주소;", "ALTER TABLE 학생 DROP 주소"], e: "칼럼을 지우는 것도 테이블 구조를 바꾸는 ALTER TABLE입니다. ALTER TABLE 학생 DROP COLUMN 주소;로 쓰고, DROP TABLE 학생은 테이블 전체를 지우므로 다릅니다." },
        { type: 'short', q: "점수가 90점 이상인 학생의 학번과 이름을 이미 만들어 둔 우수학생 테이블에 한 번에 복사하도록 빈칸을 채우시오.<br><code>INSERT INTO 우수학생 (학번, 이름) (  ①  ) 학번, 이름 FROM 학생 WHERE 점수 &gt;= 90;</code>", ans: ["SELECT"], e: "INSERT INTO 테이블 (칼럼들) 뒤에 VALUES 대신 SELECT 문을 쓰면 조회 결과를 여러 행 한꺼번에 넣습니다. 예제에서는 이나(90)와 정마(95) 두 행이 들어갑니다." }
      ] },
    { no: 2, title: '관계대수·정규화 실기형', topics: ['관계대수 기호 쓰기', '정규화 서술', '키와 무결성'],
      lead: '관계대수 기호, 정규화 단계, 이상 현상을 실기 단답형으로 연습합니다.',
      html: R`
<h2>관계대수 기호 쓰기</h2>
<table>
<tr><th>연산</th><th>기호</th><th>영문</th></tr>
<tr><td>셀렉트</td><td>σ</td><td>Select</td></tr>
<tr><td>프로젝트</td><td>π</td><td>Project</td></tr>
<tr><td>조인</td><td>⋈</td><td>Join</td></tr>
<tr><td>디비전</td><td>÷</td><td>Division</td></tr>
<tr><td>합집합 / 교집합 / 차집합 / 카티션 프로덕트</td><td>∪ / ∩ / − / ×</td><td>Union / Intersection / Difference / Cartesian Product</td></tr>
</table>
<p>예: 학생 테이블에서 학년이 3인 튜플의 이름만 → <code>π<sub>이름</sub>(σ<sub>학년=3</sub>(학생))</code></p>
<div class="memo"><strong>순수 관계 연산자</strong><b>σ</b>(셀렉트)=행 / <b>π</b>(프로젝트)=열 / <b>⋈</b>(조인)=공통 속성으로 연결 / <b>÷</b>(디비전)=상대의 모든 값을 가진 것.</div>

<h2>정규화 서술</h2>
<ul>
<li>1NF: 도메인이 원자값</li>
<li>2NF: <b>부분 함수적 종속</b> 제거</li>
<li>3NF: <b>이행적 함수적 종속</b> 제거</li>
<li>BCNF: 결정자이면서 후보키가 아닌 것 제거</li>
<li>4NF: 다치 종속 제거 / 5NF: 조인 종속 제거</li>
<li>이상 현상: 삽입 이상, 삭제 이상, 갱신 이상</li>
</ul>
<p>자세한 설명은 <a href="#/p/s2-3-1">2.3.1</a>, <a href="#/p/s2-3-2">2.3.2</a>.</p>
<div class="memo"><strong>정규화 단계에서 없애는 것</strong><b>1NF</b> 원자값이 아닌 값 / <b>2NF</b> 부분 함수 종속 / <b>3NF</b> 이행 함수 종속 / <b>BCNF</b> 후보키가 아닌 결정자 / <b>4NF</b> 다치 종속 / <b>5NF</b> 조인 종속.</div>

<h2>키와 무결성</h2>
<table>
<tr><th>용어</th><th>뜻</th></tr>
<tr><td>슈퍼키</td><td>유일성만 만족(최소성은 없어도 됨)</td></tr>
<tr><td>후보키</td><td>유일성 + 최소성</td></tr>
<tr><td>기본키 / 대체키</td><td>후보키 중 고른 것 / 고르고 남은 것</td></tr>
<tr><td>외래키</td><td>다른 릴레이션의 기본키를 참조</td></tr>
<tr><td>개체 무결성</td><td>기본키는 NULL·중복 불가</td></tr>
<tr><td>참조 무결성</td><td>외래키는 참조하는 기본키 값이거나 NULL</td></tr>
<tr><td>도메인 무결성</td><td>속성 값은 정해진 도메인 안에서만</td></tr>
</table>
<p>릴레이션 용어: 행 = 튜플, 열 = 속성, 속성 개수 = <b>차수</b>, 튜플 개수 = <b>카디널리티</b>, 속성이 가질 수 있는 값의 집합 = <b>도메인</b>. 관계대수는 절차적, 관계해석은 비절차적 언어입니다. 관계대수는 집합 연산이라 π의 결과에서 중복 튜플이 사라집니다.</p>
`,
      quiz: [
        { type: 'short', q: '관계대수에서 릴레이션의 조건을 만족하는 튜플(행)을 선택하는 연산의 기호는?', ans: ['σ', '시그마'], e: '조건에 맞는 행을 고르는 Select 연산의 기호는 σ(시그마)입니다. 열을 고르는 Project는 π, 두 릴레이션을 잇는 Join은 ⋈, Division은 ÷를 씁니다.' },
        { type: 'short', q: '관계대수에서 릴레이션의 특정 속성(열)만 추출하는 연산의 영문 이름은?', ans: ['Project', 'PROJECT', '프로젝트', 'Projection', '프로젝션'], e: '열만 뽑아내는 연산은 Project이고 기호는 π입니다. 행을 고르는 Select(σ)가 수평 연산인 것과 달리 Project는 수직 연산이며, 결과에서 중복은 제거됩니다.' },
        { type: 'short', q: '1NF를 만족하면서 기본키가 아닌 모든 속성이 기본키에 완전 함수적 종속을 만족하도록 부분 함수적 종속을 제거한 정규형은?', ans: ['2NF', '제2정규형', '2정규형'], e: '기본키의 일부에만 종속되는 부분 함수적 종속을 없애 완전 함수적 종속으로 만들면 2NF입니다. 1NF는 원자값, 3NF는 이행적 함수적 종속 제거가 조건입니다.' },
        { type: 'short', q: '튜플의 일부 속성만 갱신되어 데이터 불일치가 발생하는 이상 현상은?', ans: ['갱신 이상', '갱신이상', '수정 이상', 'Update Anomaly'], e: '중복된 값 가운데 일부 튜플만 고쳐 서로 달라지는 것이 갱신 이상입니다. 넣을 때 원하지 않는 값까지 필요하면 삽입 이상, 지울 때 필요한 정보까지 사라지면 삭제 이상입니다.' },
        { type: 'short', q: 'A → B, B → C일 때 A → C가 성립하는 종속을 제거하는 정규형은?', ans: ['3NF', '제3정규형', '3정규형'], e: 'A가 B를 거쳐 C를 결정하는 이행적 함수적 종속을 제거하면 3NF입니다. 2NF는 부분 함수적 종속 제거, BCNF는 모든 결정자를 후보키로 만드는 것이 조건입니다.' },
        { type: 'short', q: "릴레이션 R(차수 3, 카디널리티 4)과 S(차수 2, 카디널리티 5)를 카티션 프로덕트한 결과의 차수와 카디널리티를 \"차수 카디널리티\" 형식으로 쓰시오.", ans: ["5 20", "5, 20"], e: "카티션 프로덕트(×)는 R의 튜플마다 S의 모든 튜플을 붙입니다. 그래서 속성 수인 차수는 더하고(3 + 2 = 5), 튜플 수인 카디널리티는 곱합니다(4 × 5 = 20). 합집합·교집합·차집합은 두 릴레이션의 차수와 도메인이 같아야(합병 가능) 할 수 있습니다." },
        { type: 'short', q: "관계대수에서 두 릴레이션에 공통으로 존재하는 튜플만 구하는 연산의 기호를 쓰시오.", ans: ["∩", "교집합", "INTERSECTION", "Intersection"], e: "교집합(∩, Intersection)은 두 릴레이션에 모두 있는 튜플만 남깁니다. 합집합 ∪는 어느 한쪽에라도 있는 튜플, 차집합 −는 한쪽에만 있는 튜플, 카티션 프로덕트 ×는 모든 튜플의 조합입니다." },
        { type: 'short', q: "다치 종속(MVD)을 제거하는 정규형은?", ans: ["4NF", "제4정규형", "4정규형"], e: "1NF 원자값 → 2NF 부분 함수 종속 제거 → 3NF 이행적 종속 제거 → BCNF 결정자가 후보키 → 4NF 다치 종속 제거 → 5NF 조인 종속 제거." },
        { type: 'short', q: "릴레이션의 모든 결정자가 후보키가 되도록 분해한 정규형은?", ans: ["BCNF", "보이스-코드 정규형", "보이스코드정규형"], e: "BCNF(보이스-코드 정규형)는 3NF보다 강한 조건으로, 결정자이면서 후보키가 아닌 것이 있으면 분해합니다. 3NF는 키가 아닌 속성의 이행 종속만 없애지만, BCNF는 모든 결정자가 후보키여야 합니다. 다음 단계인 4NF는 다치 종속을 없앱니다." },
        { type: 'short', q: "조인 종속을 제거해 후보키를 통하지 않는 조인 종속이 없도록 한 정규형은?", ans: ["5NF", "제5정규형", "5정규형"], e: "5NF(프로젝트-조인 정규형, PJNF)는 모든 조인 종속이 후보키를 통해서만 성립하도록 분해한 정규형입니다. 다치 종속을 제거하는 4NF의 다음 단계입니다." },
        { type: 'short', q: "관계대수에서 두 릴레이션을 공통 속성으로 연결하는 연산의 기호를 쓰시오.", ans: ["⋈", "조인", "Join", "JOIN"], e: "공통 속성의 값이 같은 튜플끼리 이어 붙이는 연산이 Join(⋈)입니다. 행을 고르는 Select는 σ, 열을 고르는 Project는 π, 상대 릴레이션의 모든 값을 가진 튜플을 구하는 Division은 ÷입니다." },
        { type: 'short', q: "합병 가능한 두 릴레이션 R(튜플 4개)과 S(튜플 3개)에 똑같은 튜플이 2개 있다. R ∪ S의 튜플 수를 쓰시오.", ans: ["5", "5개"], e: "합집합은 두 릴레이션의 튜플을 모으되 중복은 한 번만 남깁니다. 4 + 3 − 2 = 5개입니다. 교집합 R ∩ S는 공통 튜플 2개, 카티션 프로덕트 R × S는 4 × 3 = 12개입니다." },
        { type: 'short', q: "합병 가능한 두 릴레이션 R(튜플 5개)과 S(튜플 4개)에 똑같은 튜플이 3개 있다. R − S의 튜플 수를 쓰시오.", ans: ["2", "2개"], e: "차집합 R − S는 R에는 있고 S에는 없는 튜플만 남기므로 5 − 3 = 2개입니다. 순서를 바꾼 S − R은 4 − 3 = 1개라서 차집합은 교환법칙이 성립하지 않습니다." },
        { type: 'short', q: "다음 학생 테이블에 관계대수식을 적용한 결과를 학번 순서대로 쓰시오.", code: R`
[학생]
학번   이름   학년
1001   김철   3
1002   이영   2
1003   박민   3
1004   최수   1

π이름(σ학년=3(학생))
`, ans: ["김철, 박민", "김철,박민", "김철 박민"], e: "안쪽의 σ학년=3이 먼저 학년이 3인 행(1001, 1003)을 고르고, 바깥의 π이름이 그 행들의 이름 열만 남깁니다. SQL로는 SELECT 이름 FROM 학생 WHERE 학년 = 3과 같습니다." },
        { type: 'short', q: "다음 두 테이블에 관계대수식을 적용한 결과(학번)를 작은 학번부터 쓰시오.", code: R`
[수강]             [과목]
학번   과목        과목
1001   DB          DB
1001   OS          OS
1002   DB
1003   DB
1003   OS
1003   NW
1004   OS

수강 ÷ 과목
`, ans: ["1001, 1003", "1001,1003", "1001 1003"], e: "Division은 과목 테이블의 모든 값(DB, OS)을 가진 학번을 구합니다. 1001과 1003은 둘 다 들었고, 1003이 NW를 더 들은 것은 상관없습니다. 1002는 OS, 1004는 DB가 없어 빠집니다." },
        { type: 'short', q: "학생(학번, 이름, 학과코드, 학과명)의 기본키가 학번이고 학번 → 학과코드, 학과코드 → 학과명이 성립한다. 이 릴레이션이 만족하는 가장 높은 정규형을 쓰시오.", ans: ["2NF", "제2정규형", "2정규형"], e: "기본키가 학번 하나라 부분 함수적 종속은 없으므로 2NF는 만족합니다. 하지만 학번 → 학과코드 → 학과명의 이행적 함수적 종속이 있어 3NF는 아닙니다. 학과(학과코드, 학과명)를 따로 떼면 3NF가 됩니다." },
        { type: 'short', q: "수강(학번, 과목코드, 학생이름) 테이블에서 아직 수강 신청을 하지 않은 학생은 과목코드가 없어 학생 정보를 넣을 수 없다. 이 이상 현상을 쓰시오.", ans: ["삽입 이상", "삽입이상", "Insertion Anomaly"], e: "넣으려는 데이터 외에 원하지 않는 값(기본키의 일부인 과목코드)까지 있어야 삽입할 수 있는 것이 삽입 이상입니다. 학생 정보를 학생 테이블로 분리하는 정규화로 해결합니다." },
        { type: 'short', q: "한 학생의 하나뿐인 수강 기록을 지웠더니 그 학생의 이름 정보까지 함께 사라졌다. 이 이상 현상을 쓰시오.", ans: ["삭제 이상", "삭제이상", "Deletion Anomaly"], e: "튜플을 지울 때 지우려던 것과 상관없는 정보까지 함께 사라지는 것이 삭제 이상입니다. 중복된 값의 일부만 고쳐져 서로 달라지는 것은 갱신 이상, 원하지 않는 값까지 있어야 넣을 수 있는 것은 삽입 이상입니다." },
        { type: 'short', q: "다음 학생 테이블에 관계대수식을 적용한 결과의 튜플 수를 쓰시오.", code: R`
[학생]
학번   이름   학년
1001   김철   3
1002   이영   2
1003   박민   3
1004   최수   1
1005   정우   2

π학년(학생)
`, ans: ["3", "3개"], e: "관계대수는 집합 연산이라 결과에 같은 튜플이 두 번 나오지 않습니다. 학년 열만 남기면 3, 2, 3, 1, 2인데 중복을 없애 3, 2, 1의 3개입니다. SQL의 SELECT 학년 FROM 학생은 중복을 남겨 5행이고, DISTINCT를 붙여야 3행이 됩니다." },
        { type: 'short', q: "다음 두 테이블을 자연 조인한 결과의 차수와 카디널리티를 \"차수 카디널리티\" 형식으로 쓰시오.", code: R`
[학생]                     [학과]
학번   이름   학과코드      학과코드   학과명
1001   김철   C1            C1         컴퓨터
1002   이영   C2            C2         전자
1003   박민   C1            C3         기계
1004   최수   C9

학생 ⋈ 학과   (자연 조인, 공통 속성 학과코드)
`, ans: ["4 3", "4, 3"], e: "자연 조인은 공통 속성(학과코드)이 같은 튜플끼리 잇고 공통 속성은 한 번만 남깁니다. 속성은 학번, 이름, 학과코드, 학과명의 4개(차수)이고, 짝이 있는 김철·이영·박민 3개(카디널리티)입니다. 짝이 없는 최수(C9)와 기계(C3)는 빠지며, 이들을 남기려면 외부 조인을 씁니다." },
        { type: 'short', q: "수강(학번, 과목, 교수)에서 (학번, 과목) → 교수, 교수 → 과목이 성립한다. 교수 한 명은 한 과목만 가르친다. 이 릴레이션이 만족하는 가장 높은 정규형을 쓰시오.", ans: ["3NF", "제3정규형", "제 3정규형", "3정규형"], e: "후보키는 (학번, 과목)과 (학번, 교수)라서 모든 속성이 어떤 후보키에 속하고, 부분·이행 종속이 걸리는 키가 아닌 속성이 없어 3NF입니다. 하지만 결정자인 교수가 후보키가 아니므로 BCNF는 아닙니다. 교수 → 과목을 따로 떼어 (교수, 과목)과 (학번, 교수)로 나누면 BCNF가 됩니다." },
        { type: 'short', q: "함수적 종속 X → Y에서, Y의 값을 결정하는 쪽인 X를 무엇이라 하는가?", ans: ["결정자", "Determinant"], e: "X → Y는 X의 값이 정해지면 Y의 값이 하나로 정해진다는 뜻이고, X를 결정자, Y를 종속자라고 합니다. BCNF는 모든 결정자가 후보키여야 합니다." },
        { type: 'short', q: "릴레이션에서 튜플을 유일하게 구별하는 유일성은 만족하지만, 최소성은 만족하지 않을 수 있는 키는?", ans: ["슈퍼키", "Super Key", "수퍼키", "슈퍼 키"], e: "유일성만 만족하면 슈퍼키, 유일성과 최소성을 모두 만족하면 후보키입니다. 예를 들어 학번이 후보키라면 (학번, 이름)은 슈퍼키이지만 이름을 빼도 구별되므로 최소성이 없습니다." },
        { type: 'short', q: "후보키 가운데 기본키로 선택되지 않고 남은 키를 무엇이라 하는가?", ans: ["대체키", "Alternate Key", "보조키", "대체 키"], e: "후보키 중 하나를 기본키로 고르고 남은 것이 대체키(보조키)입니다. 예를 들어 학번과 주민번호가 모두 후보키이고 학번을 기본키로 정하면 주민번호가 대체키입니다. 다른 릴레이션의 기본키를 참조하는 것은 외래키입니다." },
        { type: 'short', q: "기본키를 이루는 속성은 NULL 값이나 중복 값을 가질 수 없다는 무결성 제약 조건은?", ans: ["개체 무결성", "개체무결성", "Entity Integrity"], e: "기본키에 NULL과 중복을 막는 것이 개체 무결성입니다. 외래키 값은 참조하는 릴레이션의 기본키 값이거나 NULL이어야 한다는 것은 참조 무결성, 속성 값이 정해진 도메인 안에 있어야 한다는 것은 도메인 무결성입니다." },
        { type: 'short', q: "하나의 속성이 가질 수 있는 같은 타입의 원자값들의 집합을 무엇이라 하는가? (예: 성별 속성의 {남, 여})", ans: ["도메인", "Domain"], e: "속성이 가질 수 있는 값의 범위가 도메인입니다. 릴레이션 용어로 행은 튜플, 열은 속성, 속성의 개수는 차수(Degree), 튜플의 개수는 카디널리티(Cardinality)입니다." },
        { type: 'short', q: "릴레이션에서 속성(열)의 개수를 무엇이라 하는가?", ans: ["차수", "Degree", "디그리"], e: "속성의 개수는 차수(Degree), 튜플(행)의 개수는 카디널리티(Cardinality)입니다. 튜플은 넣고 지울 때마다 바뀌지만 속성의 개수는 스키마를 바꾸지 않는 한 그대로입니다." },
        { type: 'short', q: "A → B이고 B → C일 때 A → C가 성립하는 함수적 종속을 무엇이라 하는가?", ans: ["이행적 함수 종속", "이행적 함수적 종속", "이행 함수 종속", "이행 종속", "이행적 종속", "Transitive Dependency"], e: "A가 B를 거쳐 C를 결정하므로 이행적 함수 종속입니다. 이를 없애 A → B와 B → C를 서로 다른 릴레이션으로 나누는 것이 3NF입니다. 기본키의 일부에만 종속되는 것은 부분 함수 종속이고, 이를 없애면 2NF입니다." },
        { type: 'short', q: "고객 테이블의 전화번호 칸 하나에 \"010-1111, 010-2222\"처럼 여러 값이 들어 있다. 모든 속성의 도메인이 원자값만 갖도록 고친 정규형은?", ans: ["1NF", "제1정규형", "제 1정규형", "1정규형"], e: "한 칸에 여러 값(다중값, 반복 그룹)이 있으면 1NF를 어긴 것입니다. 전화번호를 행으로 나누거나 따로 고객전화 테이블로 빼서 모든 값을 원자값으로 만들면 1NF가 됩니다." },
        { type: 'short', q: "정규화된 데이터 모델을 시스템 성능 향상과 개발·운영 편의를 위해 의도적으로 통합·중복·분리하는 과정은?", ans: ["반정규화", "역정규화", "Denormalization", "비정규화"], e: "조회할 때마다 조인이 많아 느리면, 일부러 테이블을 합치거나 칼럼을 중복해 두는 반정규화(역정규화)를 합니다. 조회는 빨라지지만 데이터가 여러 곳에 있어 갱신할 때 일관성을 지키는 비용이 늘어납니다." },
        { type: 'short', q: "원하는 정보가 무엇인지만 정의하는 비절차적 언어로, 수학의 프레디킷 해석에 기반한 관계 데이터 언어는? (관계대수와 짝을 이룬다)", ans: ["관계해석", "관계 해석", "Relational Calculus"], e: "관계대수는 원하는 결과를 얻는 방법(순서)을 적는 절차적 언어이고, 관계해석은 원하는 것이 무엇인지만 적는 비절차적 언어입니다. 코드(E. F. Codd)가 제안했고, 튜플 관계해석과 도메인 관계해석이 있으며 표현 능력은 관계대수와 같습니다." }
      ] }
  ] },
  // ============================================================ 5. 단답·약술 종합
  { no: 5, title: '단답·약술 키워드', subs: [
    { no: 1, title: '소프트웨어 공학·테스트', topics: ['핵심 키워드 정리'],
      lead: '디자인 패턴, 결합도·응집도, 테스트 기법, 형상 관리 등 공학 영역 단답형 문제를 모았습니다.',
      html: R`
<h2>핵심 키워드 정리</h2>
<p>실기 단답형은 정의를 보고 용어를 맞히는 문제가 대부분입니다. 아래 문제로 연습하고, 모르는 것은 링크된 필기 페이지에서 다시 보세요.</p>
<ul>
<li>디자인 패턴 23가지와 분류: <a href="#/p/s1-3-2">1.3.2</a></li>
<li>결합도·응집도 순서: <a href="#/p/s1-3-1">1.3.1</a></li>
<li>테스트 기법·오라클·원리·레벨: <a href="#/p/s1-8-1">1.8.1</a>, <a href="#/p/s1-8-2">1.8.2</a></li>
<li>UML 다이어그램과 관계: <a href="#/p/s1-1-1">1.1.1</a></li>
<li>형상 관리, 빌드 도구: <a href="#/p/s1-6-2">1.6.2</a>, <a href="#/p/s1-7-3">1.7.3</a></li>
<li>UI 설계 원칙, 미들웨어, EAI: <a href="#/p/s1-2-1">1.2.1</a>, <a href="#/p/s1-4-3">1.4.3</a></li>
</ul>
<h3>디자인 패턴: 상황을 보고 이름 쓰기</h3>
<p>실기는 패턴의 정의보다 "이런 상황에 쓰는 패턴은?"으로 묻는 일이 많습니다. 상황의 단서가 되는 말을 묶어 외웁니다.</p>
<table>
<tr><th>분류</th><th>패턴</th><th>상황의 단서</th></tr>
<tr><td rowspan="5">생성</td><td>Abstract Factory</td><td>테마·플랫폼마다 관련 객체를 한 벌(제품군)로 생성</td></tr>
<tr><td>Builder</td><td>복잡한 객체를 단계별로 설정한 뒤 build()로 조립</td></tr>
<tr><td>Factory Method</td><td>어떤 객체를 만들지 하위 클래스가 결정</td></tr>
<tr><td>Prototype</td><td>원본을 clone()으로 복제해 새 객체</td></tr>
<tr><td>Singleton</td><td>인스턴스 하나, private 생성자와 getInstance()</td></tr>
<tr><td rowspan="7">구조</td><td>Adapter</td><td>맞지 않는 인터페이스를 변환(Wrapper)</td></tr>
<tr><td>Bridge</td><td>기능 계층과 구현 계층을 분리해 따로 확장</td></tr>
<tr><td>Composite</td><td>폴더-파일 같은 트리, 개별·복합 객체를 똑같이</td></tr>
<tr><td>Decorator</td><td>감쌀 때마다 기능 추가(커피에 우유·시럽)</td></tr>
<tr><td>Facade</td><td>여러 서브시스템 앞의 단순한 창구 하나</td></tr>
<tr><td>Flyweight</td><td>같은 데이터는 객체 하나를 공유해 메모리 절약</td></tr>
<tr><td>Proxy</td><td>대리 객체가 접근 제어·지연 로딩</td></tr>
<tr><td rowspan="11">행위</td><td>Chain of Responsibility</td><td>처리할 수 있을 때까지 다음 객체로 넘김(결재 단계)</td></tr>
<tr><td>Command</td><td>요청을 객체로, 큐·기록·실행 취소</td></tr>
<tr><td>Interpreter</td><td>작은 언어의 문법을 클래스로 표현해 해석</td></tr>
<tr><td>Iterator</td><td>hasNext()·next()로 내부 구조와 상관없이 차례로</td></tr>
<tr><td>Mediator</td><td>중재자(채팅방)를 거쳐 M:N → 1:N</td></tr>
<tr><td>Memento</td><td>상태를 저장했다가 복원(Ctrl+Z)</td></tr>
<tr><td>Observer</td><td>상태가 바뀌면 구독자들에게 자동 통지(1:N)</td></tr>
<tr><td>State</td><td>상태마다 행위가 달라짐, 상태를 클래스로(자판기)</td></tr>
<tr><td>Strategy</td><td>알고리즘을 캡슐화해 골라 갈아 끼움</td></tr>
<tr><td>Template Method</td><td>상위가 순서(골격)를 정하고 단계만 하위가 구현</td></tr>
<tr><td>Visitor</td><td>구조는 그대로 두고 새 연산을 별도 클래스로 추가</td></tr>
</table>
<h3>테스트 기법·용어 한 줄 정리</h3>
<table>
<tr><th>구분</th><th>용어</th><th>단서</th></tr>
<tr><td rowspan="8">블랙박스</td><td>동등(동치) 분할</td><td>유효·무효 구간의 대표값</td></tr>
<tr><td>경계값 분석</td><td>구간의 경계(59, 60, 100, 101)</td></tr>
<tr><td>원인-결과 그래프</td><td>입력 조건과 출력의 관계를 그래프로 → 결정 테이블</td></tr>
<tr><td>결정 테이블</td><td>조건 조합마다 행위를 표로</td></tr>
<tr><td>상태 전이</td><td>상태와 이벤트에 따른 전이</td></tr>
<tr><td>오류 예측</td><td>경험·직관으로 오류가 날 값(보충적)</td></tr>
<tr><td>비교 검사</td><td>여러 버전에 같은 입력을 넣어 결과 비교</td></tr>
<tr><td>페어와이즈</td><td>모든 값의 2개 조합만 덮어 케이스 축소</td></tr>
<tr><td rowspan="6">화이트박스</td><td>기초 경로 검사</td><td>맥케이브, 순환 복잡도 V(G) = E − N + 2</td></tr>
<tr><td>구문 커버리지</td><td>모든 문장을 한 번 이상</td></tr>
<tr><td>결정(분기) 커버리지</td><td>전체 조건식이 참·거짓 한 번씩</td></tr>
<tr><td>조건 커버리지</td><td>개별 조건식이 참·거짓 한 번씩</td></tr>
<tr><td>MC/DC</td><td>개별 조건이 독립적으로 결과를 바꿈</td></tr>
<tr><td>다중 조건 커버리지</td><td>개별 조건의 모든 조합(2ⁿ)</td></tr>
<tr><td rowspan="5">통합·레벨</td><td>스텁 / 드라이버</td><td>하향식에서 하위 대신 / 상향식에서 상위 대신</td></tr>
<tr><td>알파 / 베타 테스트</td><td>개발자 장소에서 지켜봄 / 사용자 환경, 개발자 없음</td></tr>
<tr><td>회귀 테스트</td><td>고친 뒤 기존 기능이 그대로인지</td></tr>
<tr><td>스모크 테스트</td><td>새 빌드의 핵심 기능만 짧게</td></tr>
<tr><td>테스트 오라클</td><td>결과가 맞는지 판단할 기대값(참·샘플링·추정·일관성)</td></tr>
<tr><td rowspan="3">원리</td><td>결함 집중</td><td>결함은 소수 모듈에 몰림(파레토)</td></tr>
<tr><td>살충제 패러독스</td><td>같은 케이스 반복 → 새 결함 못 찾음</td></tr>
<tr><td>오류-부재의 궤변</td><td>결함이 없어도 요구를 못 채우면 품질이 낮음</td></tr>
</table>
<h3>통합·인터페이스·화면·서버·빌드 한 줄 정리</h3>
<table>
<tr><th>영역</th><th>헷갈리는 짝</th></tr>
<tr><td>EAI 유형</td><td>Point-to-Point(1:1) / Hub &amp; Spoke(허브 하나, 단일 장애 지점) / Message Bus(미들웨어 버스) / Hybrid(그룹 안 Hub, 그룹 사이 Bus)</td></tr>
<tr><td>데이터 형식</td><td>JSON(key: value, AJAX에서 많이 씀) / XML(사용자 정의 태그) / YAML(들여쓰기)</td></tr>
<tr><td>테스트 프레임워크</td><td>xUnit(JUnit 등) / STAF(분산 환경 데몬) / FitNesse(웹 기반) / NTAF(FitNesse + STAF, NHN) / Selenium(여러 브라우저) / watir(Ruby)</td></tr>
<tr><td>UI 유형</td><td>CLI(명령어) / GUI(아이콘·마우스) / NUI(신체 동작) / VUI(음성) / OUI(사물, IoT)</td></tr>
<tr><td>UI 설계 산출물</td><td>와이어프레임(선으로 뼈대) → 스토리보드(설명·흐름 추가) → 프로토타입(동작함) / 목업(보기만, 기능 없음)</td></tr>
<tr><td>서버 객체</td><td>DAO(DB 접근) / DTO(데이터 전달, getter·setter) / VO(읽기 전용 값) / Service(로직) / Controller(요청)</td></tr>
<tr><td>빌드·CI</td><td>Ant(XML, 자유) / Maven(pom.xml, 의존성) / Gradle(Groovy·Kotlin DSL, 안드로이드) / Jenkins(CI 서버)</td></tr>
<tr><td>테스트 오라클</td><td>참(모든 입력) / 샘플링(몇몇 입력) / 추정·휴리스틱(나머지 추정) / 일관성 검사(변경 전후 비교)</td></tr>
<tr><td>통합 테스트</td><td>빅뱅(한꺼번에, 드라이버·스텁 없음) / 하향식(스텁) / 상향식(드라이버) / 샌드위치(둘 다)</td></tr>
</table>
`,
      quiz: [
        { type: 'short', q: '하나의 객체 상태가 바뀌면 그 객체에 의존하는 다른 객체들에게 연락이 가고 자동으로 내용이 갱신되는 일대다 의존성을 갖는 디자인 패턴은?', ans: ['Observer', '옵저버', 'observer', 'Observer 패턴', '옵서버'], e: '한 객체가 바뀌면 의존하는 객체들에 자동으로 알려 주는 행위 패턴이 Observer입니다. 뉴스 구독처럼 하나의 변화가 여러 곳에 전달되는 구조입니다.' },
        { type: 'short', q: '설정 관리자 객체를 프로그램 전체에서 단 하나만 만들어 함께 쓰려고, 생성자를 private로 막고 getInstance()가 늘 같은 객체를 돌려주게 했다. 이 디자인 패턴의 이름을 쓰시오.', ans: ['Singleton', '싱글톤', 'singleton', 'Singleton 패턴', '싱글턴'], e: '인스턴스를 하나만 만들고 어디서나 그것을 쓰게 하는 생성 패턴이 Singleton입니다. 객체 생성을 하위 클래스에 맡기는 Factory Method, 복잡한 객체를 단계별로 조립하는 Builder와 구별합니다.' },
        { type: 'short', q: '기존 클래스를 감싸 호환되지 않는 인터페이스를 원하는 인터페이스로 변환하는 구조 패턴은?', ans: ['Adapter', '어댑터', 'adapter', 'Adapter 패턴'], e: '맞지 않는 인터페이스를 감싸서 바꿔 주는 패턴이 Adapter입니다. 같은 구조 패턴인 Decorator는 감싸서 기능을 덧붙이고, Facade는 복잡한 서브시스템 앞에 단순한 창구를 둡니다.' },
        { type: 'short', q: '모듈 간 인터페이스로 배열이나 레코드 등의 자료 구조가 전달되는 결합도는?', ans: ['스탬프 결합도', 'Stamp Coupling', '스탬프결합도', '스탬프'], e: '배열이나 레코드 같은 자료 구조를 넘기면 스탬프 결합도입니다. 단순한 값만 넘기면 자료 결합도, 다른 모듈의 동작을 정하는 신호를 넘기면 제어 결합도입니다.' },
        { type: 'short', q: '모듈 내부의 모든 기능 요소들이 단일 문제와 연관되어 수행되는, 가장 바람직한 응집도는?', ans: ['기능적 응집도', '기능 응집도', 'Functional Cohesion', '기능적'], e: '모든 요소가 한 가지 일만을 위해 모인 기능적 응집도가 가장 강하고 바람직합니다. 반대로 서로 관련 없는 요소가 모인 우연적 응집도가 가장 약합니다.' },
        { type: 'short', q: '입력값의 범위가 1~100인 기능을 시험하려고 0, 1, 100, 101을 테스트 데이터로 골랐다. 이처럼 범위의 끝과 바로 바깥 값을 고르는 블랙박스 테스트 기법을 쓰시오.', ans: ['경계값 분석', '경계값분석', 'Boundary Value Analysis', '경계값 분석 테스트', '경곗값 분석'], e: '오류가 범위의 가운데보다 양쪽 끝에서 많이 생긴다는 점을 이용해 경계와 그 바로 바깥 값을 넣어 보는 경계값 분석입니다. 동치 분할은 같은 결과가 나오는 그룹마다 대표값을 고른다는 점이 다릅니다.' },
        { type: 'short', q: '테스트 결과가 참인지 거짓인지 판단하기 위해 사전에 정의된 참값을 입력해 비교하는 기법은?', ans: ['테스트 오라클', '테스트오라클', 'Test Oracle', '오라클'], e: '결과가 맞는지 판단하는 기준이 테스트 오라클입니다. 모든 입력에 답을 주는 참, 일부에만 주는 샘플링, 나머지는 추정하는 휴리스틱, 변경 전후를 비교하는 일관성 검사 오라클이 있습니다.' },
        { type: 'short', q: '통합 테스트에서 상위 모듈 없이 하위 모듈을 테스트하기 위해 임시로 작성하는 상위 모듈은?', ans: ['테스트 드라이버', '드라이버', 'Test Driver', 'Driver'], e: '상향식 통합에서 아직 없는 상위 모듈을 대신해 하위 모듈을 호출하는 것이 테스트 드라이버입니다. 하향식에서 하위 모듈을 대신하는 것은 스텁입니다.' },
        { type: 'short', q: '개발자의 장소에서 사용자가 개발자 앞에서 수행하는 인수 테스트는?', ans: ['알파 테스트', '알파테스트', 'Alpha Test', '알파'], e: '개발자의 장소에서 개발자와 함께 하면 알파 테스트입니다. 베타 테스트는 여러 사용자가 자신의 환경에서 개발자 없이 직접 써 보는 것입니다.' },
        { type: 'short', q: '소프트웨어 형상 관리 절차 4단계를 순서대로 쓰시오. (식별 → ○○ → ○○ → 기록)', ans: ['식별 통제 감사 기록', '식별-통제-감사-기록', '식별, 통제, 감사, 기록', '통제 감사', '통제, 감사'], e: '형상 관리는 관리할 항목을 정하는 식별 → 변경 요청을 검토·승인하는 통제 → 기준선의 무결성을 확인하는 감사 → 변경 내용을 기록·보고하는 기록 순서로 진행합니다.' },
        { type: 'short', q: 'UI 설계 원칙 4가지 중 "누구나 쉽게 이해하고 사용할 수 있어야 한다"는 원칙은?', ans: ['직관성'], e: '누구나 쉽게 이해하고 쓸 수 있으면 직관성입니다. 유효성은 목적을 정확히 이루는 것, 학습성은 쉽게 배우는 것, 유연성은 요구를 최대한 받아들이고 실수를 줄이는 것입니다.' },
        { type: 'short', q: '메시지 기반의 비동기형 메시지를 전달하는 미들웨어는? (영문 약어)', ans: ['MOM'], e: 'MOM(Message Oriented Middleware)은 메시지를 큐에 넣어 두고 받는 쪽이 나중에 꺼내 처리하는 비동기 방식의 미들웨어입니다. 서로 다른 시스템을 느슨하게 연결하며, 원격 프로시저를 바로 호출하는 RPC와 구별합니다.' },
        { type: 'short', q: 'EAI 구축 유형 중 애플리케이션 사이에 미들웨어(버스)를 두어 처리하는 방식은?', ans: ['Message Bus', '메시지 버스', 'ESB', 'Message Bus 방식'], e: '애플리케이션 사이에 미들웨어(버스)를 두면 Message Bus(ESB 방식)입니다. 1:1로 직접 이으면 Point-to-Point, 가운데 허브로 모으면 Hub &amp; Spoke, 둘을 섞으면 Hybrid입니다.' },
        { type: 'short', q: '제어 흐름 그래프에서 노드 8개, 간선 11개일 때 맥케이브 순환 복잡도는?', ans: ['5'], e: '맥케이브 순환 복잡도는 V(G) = 간선 수 − 노드 수 + 2이므로 11 − 8 + 2 = 5입니다. 독립적인 실행 경로의 수를 뜻하며, 경로를 모두 지나려면 그만큼의 테스트 케이스가 필요합니다.' },
        { type: 'short', q: '유스케이스 다이어그램에서 기본 유스케이스 수행 시 특정 조건을 만족할 때만 실행되는 관계는? (영문)', ans: ['extend', '확장', 'Extend', '<<extend>>'], e: '확장(extend)은 기본 유스케이스를 수행하다가 특정 조건을 만족할 때만 확장 유스케이스가 실행되는 관계입니다. 포함(include)은 기본 유스케이스를 실행할 때 반드시 함께 실행되는 관계입니다.' },
        { type: 'short', q: "이미 개발된 소프트웨어를 분석해 설계 정보나 명세를 다시 찾아내는 작업은?", ans: ["역공학", "Reverse Engineering", "리버스 엔지니어링"], e: "역공학(Reverse Engineering)입니다. 재공학(Re-engineering)은 기존 시스템을 분석해 구조를 개선하고 다시 만드는 전체 활동으로, 역공학을 포함합니다." },
        { type: 'short', q: "프로그램의 모든 명령문을 적어도 한 번씩 실행하도록 테스트 케이스를 설계하는 화이트박스 테스트 커버리지는?", ans: ["구문 커버리지", "문장 커버리지", "Statement Coverage", "구문(문장) 커버리지", "문장 검증 기준", "구문"], e: "구문(문장) 커버리지입니다. 결정(분기) 커버리지는 결정문의 전체 조건식이 참과 거짓을 각각 한 번 이상 갖도록 합니다." },
        { type: 'short', q: "구현부에서 추상층을 분리해, 서로 독립적으로 확장할 수 있게 하는 구조 디자인 패턴은?", ans: ["Bridge", "브리지", "브릿지", "Bridge 패턴", "브리지 패턴", "브릿지 패턴"], e: "Bridge 패턴입니다. 비슷해 보이는 Adapter는 이미 있는 인터페이스를 맞추기 위해 변환하는 패턴입니다." },
        { type: 'short', q: "상위 클래스에서는 객체를 만드는 인터페이스만 정하고, 어떤 클래스의 객체를 만들지는 하위 클래스가 정하게 하는 생성 패턴은?", ans: ["Factory Method", "팩토리 메소드", "팩토리 메서드", "팩토리메소드", "팩토리메서드"], e: "하위 클래스가 만들 객체를 정하면 Factory Method입니다. Abstract Factory는 서로 관련된 여러 객체를 한 묶음으로 만드는 인터페이스를 제공합니다." },
        { type: 'short', q: "여러 알고리즘을 각각 캡슐화해 두고, 필요에 따라 서로 바꿔 쓸 수 있게 하는 행위 패턴은?", ans: ["Strategy", "전략", "전략 패턴", "스트래티지", "스트레티지"], e: "알고리즘을 바꿔 끼우면 Strategy입니다. State는 객체의 상태에 따라 동작이 바뀌고, Template Method는 뼈대는 상위 클래스에 두고 일부 단계만 하위 클래스가 정합니다." },
        { type: 'short', q: "객체의 구조와 처리 기능을 분리해, 구조는 바꾸지 않고 새로운 기능을 더할 수 있게 하는 행위 패턴은?", ans: ["Visitor", "방문자", "비지터", "방문자 패턴"], e: "처리 기능을 따로 떼어 각 객체를 찾아다니며 수행하게 하면 Visitor입니다. Iterator는 내부 구조를 드러내지 않고 원소에 차례로 접근하게 하는 패턴입니다." },
        { type: 'short', q: "접근하기 어려운 객체나 만드는 데 비용이 큰 객체를 대신해, 그 객체로 가는 접근을 제어하는 대리 객체를 두는 구조 패턴은?", ans: ["Proxy", "프록시", "프록시 패턴"], e: "대리 객체가 접근을 제어하면 Proxy입니다. Decorator도 객체를 감싸지만 목적이 기능을 덧붙이는 데 있고, Adapter는 인터페이스를 맞추려고 감쌉니다." },
        { type: 'short', q: "한 모듈이 다른 모듈의 내부 기능이나 내부 자료를 직접 참조하거나 수정하는, 가장 강한 결합도는?", ans: ["내용 결합도", "Content Coupling", "내용결합도", "내용"], e: "다른 모듈의 안을 직접 건드리면 내용 결합도이며 가장 피해야 합니다. 공유 데이터 영역을 함께 쓰는 것은 공통 결합도, 값만 주고받는 것은 가장 약한 자료 결합도입니다." },
        { type: 'short', q: "모듈 안에서 한 활동의 출력이 다음 활동의 입력으로 쓰이는 응집도는?", ans: ["순차적 응집도", "순차 응집도", "Sequential Cohesion", "순차적", "순차적응집도"], e: "출력이 바로 다음 입력이 되면 순차적 응집도입니다. 같은 입력과 출력을 쓰는 활동이 모이면 교환적 응집도, 정해진 순서대로 실행될 뿐이면 절차적 응집도입니다." },
        { type: 'short', q: "입력값의 범위를 같은 결과가 나오는 그룹으로 나누고, 그룹마다 대표값을 골라 시험하는 블랙박스 테스트 기법은?", ans: ["동치 분할", "동등 분할", "동치 분할 검사", "동등 분할 테스트", "동치분할", "동등분할", "Equivalence Partitioning", "동치 클래스 분해", "균등 분할"], e: "그룹마다 대표값을 고르면 동치(동등) 분할입니다. 경계값 분석은 그룹이 바뀌는 경계와 그 주변의 값을 골라 시험합니다." },
        { type: 'short', q: "오류를 고치거나 기능을 바꾼 뒤, 그 변경 때문에 다른 부분에 새로운 오류가 생기지 않았는지 다시 확인하는 테스트는?", ans: ["회귀 테스트", "Regression Test", "리그레션 테스트", "회귀테스트", "회귀", "Regression Testing"], e: "변경 뒤에 기존 기능을 다시 확인하면 회귀 테스트입니다. 스모크 테스트는 새 빌드의 핵심 기능이 동작하는지만 짧게 확인해 본격적인 테스트를 시작할지 정합니다." },
        { type: 'short', q: "같은 테스트 케이스를 되풀이하면 더 이상 새로운 결함을 찾지 못한다는 테스트 원리는?", ans: ["살충제 패러독스", "살충제 역설", "Pesticide Paradox", "살충제 파라독스"], e: "같은 살충제에 벌레가 내성을 갖는 것에 빗댄 살충제 패러독스입니다. 결함 집중은 적은 수의 모듈에 결함이 몰려 있다는 원리로, 서로 다릅니다." },
        { type: 'short', q: "결정문 안에 있는 개별 조건식 각각이 참과 거짓을 적어도 한 번씩 갖도록 테스트 케이스를 설계하는 커버리지는?", ans: ["조건 커버리지", "Condition Coverage", "조건커버리지", "조건 검증 기준"], e: "개별 조건식이 기준이면 조건 커버리지입니다. 결정(분기) 커버리지는 조건식을 합친 결정문 전체가 참과 거짓을 한 번씩 갖게 하고, 둘을 모두 만족하면 조건/결정 커버리지입니다." },
        { type: 'short', q: "객체지향 설계 원칙(SOLID) 중 기존 코드를 고치지 않고 기능을 더할 수 있어야 한다는 원칙은?", ans: ["개방-폐쇄 원칙", "개방 폐쇄 원칙", "OCP", "Open-Closed Principle", "개방폐쇄 원칙", "개방-폐쇄의 원칙"], e: "확장에는 열려 있고 수정에는 닫혀 있어야 한다는 개방-폐쇄 원칙(OCP)입니다. 단일 책임 원칙(SRP)은 클래스가 하나의 책임만, 인터페이스 분리 원칙(ISP)은 쓰지 않는 메소드에 의존하지 않게 하는 것입니다." },
        { type: 'short', q: "XP의 실천 방법 중 두 사람이 한 컴퓨터 앞에서 함께 코드를 작성하고 검토하는 것은?", ans: ["짝 프로그래밍", "페어 프로그래밍", "Pair Programming", "짝프로그래밍", "페어프로그래밍"], e: "두 사람이 함께 작성하면 짝 프로그래밍입니다. 테스트 주도 개발(TDD)은 테스트를 먼저 쓰고 코드를 작성하는 것이고, 리팩토링은 기능은 그대로 두고 코드의 구조를 고치는 것입니다." },
        { type: 'short', q: "웹 서비스에서 HTTP 등을 이용해 XML 형식의 메시지를 주고받는 프로토콜은? (영문 약어)", ans: ["SOAP", "Simple Object Access Protocol"], e: "XML 메시지를 주고받는 프로토콜은 SOAP입니다. WSDL은 웹 서비스의 이름과 위치 등을 적은 명세, UDDI는 웹 서비스를 등록하고 찾는 저장소입니다." },
        { type: 'short', q: "윈도 테마와 맥 테마마다 버튼·체크박스·스크롤바를 한 벌로 맞춰 만들어야 한다. 구체 클래스를 지정하지 않고 서로 관련된 객체들의 묶음(제품군)을 만드는 인터페이스를 둔다. 이 디자인 패턴의 이름을 쓰시오.", ans: ["Abstract Factory", "추상 팩토리", "추상팩토리", "Abstract Factory Pattern", "앱스트랙트 팩토리", "Kit"], e: "관련된 객체들의 묶음(제품군)을 한꺼번에 만드는 생성 패턴은 Abstract Factory입니다. 어떤 객체 하나를 만들지 하위 클래스가 정하는 것은 Factory Method라 구별합니다." },
        { type: 'short', q: "주문 객체에 메뉴, 옵션, 배달 주소, 결제 수단을 한 단계씩 설정한 뒤 마지막에 build()를 불러 완성한다. 복잡한 객체의 생성 과정과 표현을 분리해 단계별로 조립한다. 이 디자인 패턴의 이름을 쓰시오.", ans: ["Builder", "빌더", "Builder Pattern"], e: "복잡한 객체를 단계별로 조립하고 생성 과정과 표현을 분리하는 생성 패턴은 Builder입니다. 같은 조립 순서로 서로 다른 표현의 객체를 만들 수 있습니다." },
        { type: 'short', q: "설정이 복잡한 문서 양식 객체를 매번 처음부터 만들지 않고, 만들어 둔 원본 객체를 clone()으로 복제한 뒤 조금씩 고쳐 쓴다. 이 디자인 패턴의 이름을 쓰시오.", ans: ["Prototype", "프로토타입", "원형"], e: "원본 객체를 복제(clone)해 새 객체를 만드는 생성 패턴은 Prototype입니다. 생성 비용이 큰 객체를 빠르게 만들 때 씁니다." },
        { type: 'short', q: "폴더 안에 파일과 또 다른 폴더가 들어가는 트리 구조에서, 파일과 폴더를 같은 인터페이스(getSize())로 똑같이 다룬다. 이 디자인 패턴의 이름을 쓰시오.", ans: ["Composite", "컴포지트", "복합체"], e: "개별 객체(파일)와 복합 객체(폴더)를 트리 구조로 묶어 같은 방법으로 다루는 구조 패턴은 Composite입니다. 폴더의 크기는 안에 든 것들의 getSize()를 더해 구합니다." },
        { type: 'short', q: "커피 객체를 우유·시럽·휘핑 객체로 차례로 감싸, 감쌀 때마다 가격과 설명이 하나씩 더해지게 했다. 상속 대신 감싸기로 객체에 기능을 동적으로 덧붙인다. 이 디자인 패턴의 이름을 쓰시오.", ans: ["Decorator", "데코레이터", "장식자"], e: "객체를 감싸 기능(책임)을 동적으로 더하는 구조 패턴은 Decorator입니다. 감싸는 패턴 중 Adapter는 인터페이스를 바꾸고, Proxy는 접근을 제어한다는 점이 다릅니다." },
        { type: 'short', q: "주문을 처리하려면 재고·결제·배송·알림 서브시스템을 모두 불러야 해서, 이것들을 대신 호출해 주는 단순한 창구 객체 하나만 바깥에 제공했다. 이 디자인 패턴의 이름을 쓰시오.", ans: ["Facade", "퍼사드", "파사드", "Façade"], e: "복잡한 서브시스템 앞에 단순한 통합 인터페이스(창구)를 두는 구조 패턴은 Facade입니다. 바깥 코드는 창구 하나만 알면 되어 결합도가 낮아집니다." },
        { type: 'short', q: "게임 화면에 나무 10만 그루를 그릴 때, 모양과 질감처럼 같은 데이터는 객체 하나를 함께 쓰고 위치만 나무마다 따로 두어 메모리를 줄였다. 이 디자인 패턴의 이름을 쓰시오.", ans: ["Flyweight", "플라이웨이트", "플라이급"], e: "공유할 수 있는 부분을 객체 하나로 함께 써서 메모리를 아끼는 구조 패턴은 Flyweight입니다. 공유하는 내부 상태와 객체마다 다른 외부 상태(위치)를 나눕니다." },
        { type: 'short', q: "결재 요청이 금액에 따라 팀장 → 부장 → 사장 순으로 넘어가며, 처리할 수 있는 사람이 처리하고 아니면 다음 사람에게 넘긴다. 이 디자인 패턴의 이름을 쓰시오.", ans: ["Chain of Responsibility", "책임 연쇄", "책임연쇄", "책임 연쇄 패턴", "CoR"], e: "요청을 처리할 수 있는 객체가 나올 때까지 사슬을 따라 넘기는 행위 패턴은 Chain of Responsibility(책임 연쇄)입니다. 요청하는 쪽은 누가 처리할지 몰라도 됩니다." },
        { type: 'short', q: "편집기의 복사·붙여넣기·삭제 요청을 각각 execute()와 undo()를 가진 객체로 만들어 기록에 쌓고, 실행 취소도 할 수 있게 했다. 이 디자인 패턴의 이름을 쓰시오.", ans: ["Command", "커맨드", "명령"], e: "요청 자체를 객체로 캡슐화해 큐에 넣거나 기록하고 실행 취소할 수 있게 하는 행위 패턴은 Command입니다. 상태를 저장해 되돌리는 Memento와 달리 요청(동작)을 객체로 만듭니다." },
        { type: 'short', q: "간단한 계산식 언어의 문법 규칙을 각각 클래스로 표현하고, 입력한 문장을 그 규칙에 따라 해석해 값을 계산한다. 이 디자인 패턴의 이름을 쓰시오.", ans: ["Interpreter", "인터프리터", "해석자"], e: "언어의 문법을 클래스로 표현하고 문장을 해석하는 행위 패턴은 Interpreter입니다. SQL이나 정규식처럼 작은 언어를 처리할 때 씁니다." },
        { type: 'short', q: "배열, 연결 리스트, 트리처럼 내부 구조가 달라도 hasNext()와 next()만으로 요소를 하나씩 차례로 꺼낸다. 이 디자인 패턴의 이름을 쓰시오.", ans: ["Iterator", "이터레이터", "반복자"], e: "내부 표현을 드러내지 않고 모음의 요소에 차례로 접근하게 하는 행위 패턴은 Iterator입니다. Java의 Iterator, Python의 for 문이 이 방식입니다." },
        { type: 'short', q: "채팅방의 사용자들이 서로 직접 메시지를 주고받지 않고 채팅방 객체를 거치게 해, 객체 사이의 M:N 관계를 1:N으로 줄였다. 이 디자인 패턴의 이름을 쓰시오.", ans: ["Mediator", "미디에이터", "중재자"], e: "객체들이 서로 직접 참조하지 않고 중재자를 거쳐 상호작용하게 하는 행위 패턴은 Mediator입니다. 한 객체의 변화를 의존 객체들에 알리는 Observer와 구별합니다." },
        { type: 'short', q: "그림판에서 Ctrl+Z를 누르면 직전 상태로 돌아가도록, 객체의 내부 상태를 캡슐화를 깨지 않고 따로 저장해 두었다가 복원한다. 이 디자인 패턴의 이름을 쓰시오.", ans: ["Memento", "메멘토", "기념품"], e: "객체의 상태를 저장해 두었다가 이전 상태로 되돌리는 행위 패턴은 Memento입니다. 실행 취소(Undo)와 되돌리기 지점을 만들 때 씁니다." },
        { type: 'short', q: "자판기 객체가 '동전 없음', '동전 있음', '품절'일 때 같은 버튼을 눌러도 다르게 동작하도록, 상태를 각각 클래스로 만들어 바꿔 끼운다. 이 디자인 패턴의 이름을 쓰시오.", ans: ["State", "스테이트", "상태"], e: "객체의 상태에 따라 행위가 달라지도록 상태를 클래스로 만드는 행위 패턴은 State입니다. 알고리즘을 골라 갈아 끼우는 Strategy와 구조는 비슷하지만, State는 상태가 바뀌면서 행위가 저절로 바뀝니다." },
        { type: 'short', q: "보고서를 만드는 순서(데이터 읽기 → 가공 → 출력)는 상위 클래스가 정해 두고, 가공 단계만 하위 클래스마다 다르게 구현한다. 이 디자인 패턴의 이름을 쓰시오.", ans: ["Template Method", "템플릿 메소드", "템플릿 메서드", "템플릿메소드", "Template Method Pattern"], e: "상위 클래스가 알고리즘의 골격을 정하고 세부 단계만 하위 클래스가 구현하는 행위 패턴은 Template Method입니다. 객체 생성만 하위 클래스에 맡기는 Factory Method와 구별합니다." },
        { type: 'short', q: "로그인 화면에서 '아이디 맞음/틀림'과 '비밀번호 맞음/틀림' 조건의 모든 조합마다 어떤 동작을 해야 하는지 표로 정리해 테스트 케이스를 만들었다. 이 블랙박스 테스트 기법은?", ans: ["결정 테이블", "결정 테이블 테스트", "의사결정 테이블", "의사 결정 테이블", "Decision Table", "결정표"], e: "조건과 그에 따른 행위의 조합을 표로 정리해 테스트하는 기법은 결정 테이블입니다. 조건 사이의 관계를 먼저 그래프로 그린 뒤 결정 테이블로 바꾸는 것은 원인-결과 그래프입니다." },
        { type: 'short', q: "주문이 '접수 → 결제 완료 → 배송 중 → 배송 완료'로 바뀌는 흐름에서, 각 상태에서 취소 이벤트가 오면 올바른 상태로 바뀌는지 테스트했다. 이 블랙박스 테스트 기법은?", ans: ["상태 전이", "상태 전이 테스트", "상태전이", "State Transition", "State Transition Testing"], e: "상태와 이벤트에 따라 다음 상태로 올바르게 바뀌는지를 보는 기법은 상태 전이 테스트입니다. 상태 전이도나 상태 전이표를 그려 모든 전이를 지나가게 케이스를 만듭니다." },
        { type: 'short', q: "입력 조건(원인)들과 출력(결과) 사이의 논리 관계를 그래프로 그린 뒤 결정 테이블로 바꿔, 효용성이 높은 테스트 케이스를 골라내는 블랙박스 기법은?", ans: ["원인-결과 그래프", "원인 결과 그래프", "원인-효과 그래프", "원인결과그래프", "Cause-Effect Graph", "Cause Effect Graphing"], e: "원인-결과 그래프는 입력 조건 사이의 관계와 출력에 미치는 영향을 그래프로 분석해 꼭 필요한 케이스만 고릅니다. 블랙박스 기법 암기는 동경원오비(동등 분할, 경계값, 원인-결과, 오류 예측, 비교 검사)입니다." },
        { type: 'short', q: "테스터가 과거 경험과 감각으로 0으로 나누기, 빈 입력, 아주 긴 문자열처럼 오류가 날 것 같은 값을 골라 다른 기법을 보충하는 블랙박스 기법은?", ans: ["오류 예측", "오류 예측 검사", "오류예측", "Error Guessing"], e: "경험과 직관으로 오류가 생길 만한 곳을 예상해 테스트하는 보충적 기법은 오류 예측입니다. 정해진 규칙이 없어 테스터의 경험에 크게 좌우됩니다." },
        { type: 'short', q: "같은 기능을 하는 여러 버전의 프로그램에 같은 테스트 데이터를 넣고 결과가 같은지 비교하는 블랙박스 기법은?", ans: ["비교 검사", "비교 테스트", "비교검사", "Comparison Testing", "Comparison"], e: "여러 버전에 같은 입력을 주어 출력을 비교하는 것은 비교 검사입니다. 결과가 다르면 어느 한쪽에 결함이 있다고 봅니다." },
        { type: 'short', q: "if (a > 0 && b > 0) 문장에서 전체 조건식의 결과가 참인 경우와 거짓인 경우를 각각 한 번 이상 실행하도록 테스트 케이스를 만들었다. 이 커버리지는?", ans: ["결정 커버리지", "분기 커버리지", "결정(분기) 커버리지", "Decision Coverage", "Branch Coverage"], e: "전체 조건식의 결과가 참·거짓을 한 번씩 갖게 하는 것은 결정(분기) 커버리지입니다. a > 0, b > 0처럼 개별 조건마다 참·거짓을 갖게 하는 것은 조건 커버리지입니다." },
        { type: 'short', q: "각 개별 조건이 다른 조건과 상관없이 전체 조건식의 결과를 독립적으로 바꿀 수 있음을 보이도록 테스트 케이스를 만드는 커버리지는? (영문 약어)", ans: ["MC/DC", "MCDC", "변경 조건/결정 커버리지", "변경 조건 결정 커버리지", "Modified Condition/Decision Coverage"], e: "MC/DC(변경 조건/결정 커버리지)는 조건 하나만 바꿨을 때 전체 결과가 바뀌는 쌍을 조건마다 보여야 합니다. 항공 소프트웨어처럼 안전이 중요한 분야에서 씁니다. 모든 조합을 다 실행하는 것은 다중 조건 커버리지입니다." },
        { type: 'short', q: "개별 조건식이 가질 수 있는 참·거짓의 모든 조합을 100% 실행하는 커버리지는? (조건이 2개면 4가지 조합)", ans: ["다중 조건 커버리지", "다중조건 커버리지", "다중 조건", "Multiple Condition Coverage"], e: "다중 조건 커버리지는 조건이 n개면 2ⁿ가지 조합을 모두 실행하므로 가장 강하지만 케이스가 많습니다. 조건/결정 커버리지는 전체와 개별 조건이 각각 참·거짓을 한 번씩만 가지면 됩니다." },
        { type: 'short', q: "하향식 통합 테스트에서 아직 만들지 않은 하위 모듈 대신 호출되어, 정해진 값만 돌려주는 임시 모듈은?", ans: ["테스트 스텁", "스텁", "Stub", "Test Stub"], e: "하위 모듈을 대신하는 임시 모듈은 스텁으로 하향식 통합에서 씁니다. 상향식 통합에서 아직 없는 상위 모듈을 대신해 하위 모듈을 호출하는 것은 테스트 드라이버입니다." },
        { type: 'short', q: "개발자 없이 실제 사용자 환경에서 사용자가 직접 써 보고, 발견한 오류를 기록해 개발자에게 보고하는 인수 테스트는?", ans: ["베타 테스트", "베타테스트", "Beta Test", "Beta Testing"], e: "실제 사용 환경에서 개발자 없이 하는 것은 베타 테스트입니다. 개발자의 장소에서 개발자가 지켜보는 가운데 사용자가 하는 것은 알파 테스트입니다." },
        { type: 'short', q: "맥케이브가 제안한 화이트박스 기법으로, 순환 복잡도로 독립된 실행 경로의 수를 구해 그만큼 테스트 케이스를 만드는 것은?", ans: ["기초 경로 검사", "기본 경로 검사", "기초 경로 테스트", "Base Path Testing", "Basis Path Testing"], e: "기초 경로 검사는 제어 흐름 그래프에서 V(G) = E − N + 2로 독립 경로 수를 구하고, 모든 독립 경로를 한 번씩 지나는 케이스를 만듭니다. 조건·루프·데이터 흐름 검사는 제어 구조 검사입니다." },
        { type: 'short', q: "변수가 많아 모든 조합을 테스트할 수 없을 때, 모든 변수 값의 2개씩 조합만이라도 한 번씩 나오게 해 테스트 케이스 수를 크게 줄이는 기법은?", ans: ["페어와이즈", "페어와이즈 테스트", "Pairwise", "Pairwise Testing"], e: "페어와이즈는 대부분의 결함이 두 값의 조합에서 생긴다는 점을 이용해 2개 조합만 모두 덮도록 케이스를 고릅니다. 모든 조합을 실행할 때보다 케이스 수가 훨씬 적습니다." },
        { type: 'short', q: "새 빌드가 나오면 본격적인 테스트를 시작하기 전에, 핵심 기능이 기본적으로 동작하는지만 짧게 확인하는 테스트는?", ans: ["스모크 테스트", "스모크테스트", "Smoke Test", "Smoke Testing"], e: "핵심 기능만 빠르게 확인해 본격적인 테스트를 해도 되는지 정하는 것은 스모크 테스트입니다. 고친 뒤 기존 기능이 그대로 동작하는지 다시 보는 것은 회귀 테스트입니다." },
        { type: 'short', q: "결함의 대부분은 소수의 특정 모듈에 몰려 있다는 소프트웨어 테스트 원칙은? (파레토 법칙과 관련)", ans: ["결함 집중", "결함집중", "결함 집중 원칙", "Defect Clustering"], e: "결함 집중은 80%의 결함이 20%의 모듈에서 나온다는 파레토 법칙과 같은 뜻으로, 결함이 많은 모듈을 더 집중해 테스트합니다. 같은 케이스를 반복하면 새 결함을 못 찾는 것은 살충제 패러독스입니다." },
        { type: 'short', q: "결함을 모두 찾아 고쳤더라도 사용자의 요구를 만족하지 못하면 품질이 높다고 할 수 없다는 소프트웨어 테스트 원칙은?", ans: ["오류-부재의 궤변", "오류 부재의 궤변", "오류부재의 궤변", "Absence of Errors Fallacy"], e: "오류-부재의 궤변은 결함이 없다는 것만으로는 좋은 소프트웨어가 아니라는 원칙입니다. 그래서 검증(명세대로 만들었는가)뿐 아니라 확인(사용자가 원하는 것인가)도 해야 합니다." },
        { type: 'short', q: "애플리케이션끼리 중간 장치 없이 1:1로 직접 연결하는 EAI 구축 유형으로, 가장 단순하지만 변경과 재사용이 어려운 것은?", ans: ["Point-to-Point", "Point to Point", "포인트 투 포인트", "P2P", "포인트투포인트"], e: "1:1로 바로 잇는 것이 Point-to-Point입니다. 허브 하나를 거치면 Hub & Spoke, 애플리케이션 사이에 미들웨어(버스)를 두면 Message Bus, 그룹 안은 Hub & Spoke이고 그룹 사이는 Message Bus면 Hybrid입니다." },
        { type: 'short', q: "단일 접점인 허브를 거쳐 데이터를 주고받는 EAI 구축 유형으로, 확장과 유지보수가 쉽지만 허브에 장애가 나면 전체가 영향을 받는 것은?", ans: ["Hub & Spoke", "Hub and Spoke", "Hub&Spoke", "허브 앤 스포크", "허브앤스포크", "허브 앤드 스포크"], e: "바퀴의 중심축(Hub)과 바큇살(Spoke)처럼 모든 연결이 허브를 거치는 방식입니다. 연결 수가 줄어 관리가 쉽지만 허브가 단일 장애 지점이 됩니다. 1:1로 바로 잇는 Point-to-Point와 비교됩니다." },
        { type: 'short', q: "그룹 안에서는 Hub & Spoke 방식을, 그룹 사이에서는 Message Bus 방식을 쓰는 EAI 구축 유형은?", ans: ["Hybrid", "하이브리드", "Hybrid 방식"], e: "두 방식을 섞어 쓰면 Hybrid입니다. 필요한 경우 한 가지 방식으로 EAI를 구현할 수 있고, 데이터 병목을 줄일 수 있습니다. Message Bus는 미들웨어를 두어 확장성이 뛰어나고 대용량 처리에 알맞습니다." },
        { type: 'short', q: "속성-값 쌍(key: value)으로 이루어진 가벼운 데이터 교환 형식으로, 비동기 통신(AJAX)에서 XML 대신 많이 쓰는 것은?", ans: ["JSON", "JavaScript Object Notation"], e: "JSON은 {\"name\": \"kim\"}처럼 속성과 값의 쌍으로 데이터를 나타냅니다. 사용자 정의 태그로 구조화하는 XML보다 짧고 읽기 쉬워 웹 API에서 널리 씁니다. 들여쓰기로 사람이 읽기 쉽게 만든 형식은 YAML입니다." },
        { type: 'short', q: "웹 페이지 전체를 새로 고치지 않고, JavaScript로 서버와 비동기로 데이터를 주고받아 페이지의 일부만 바꾸는 기술은?", ans: ["AJAX", "Ajax", "Asynchronous JavaScript and XML"], e: "AJAX(Asynchronous JavaScript and XML)는 화면을 그대로 둔 채 필요한 데이터만 받아 바꿉니다. 이름에 XML이 들어 있지만 요즘은 주로 JSON을 주고받습니다." },
        { type: 'short', q: "JUnit(Java), NUnit(.NET), CppUnit(C++)처럼 언어마다 있는 단위 테스트 프레임워크를 통틀어 부르는 이름은?", ans: ["xUnit", "x Unit", "엑스유닛"], e: "여러 언어용 단위 테스트 프레임워크를 묶어 xUnit이라 합니다. 공통으로 테스트 픽스처(setUp·tearDown), 테스트 케이스, 단언(assert)으로 이루어집니다." },
        { type: 'short', q: "서비스 호출과 컴포넌트 재사용 등 다양한 환경을 지원하며, 각 테스트 대상 분산 환경에 데몬을 두어 테스트를 수행하고 통합·자동화하는 테스트 프레임워크는?", ans: ["STAF"], e: "분산 환경마다 데몬을 두는 것이 STAF의 특징입니다. 웹 기반으로 테스트 케이스를 설계·실행·확인하면 FitNesse, 둘의 장점을 합친 NHN의 프레임워크는 NTAF입니다." },
        { type: 'short', q: "웹 기반으로 테스트 케이스의 설계, 실행, 결과 확인을 지원하는 테스트 프레임워크는?", ans: ["FitNesse", "피트니스"], e: "웹에서 표로 테스트 케이스를 작성하고 실행할 수 있는 것이 FitNesse입니다. 분산 환경에 데몬을 두는 STAF, 둘을 합친 NTAF와 구별하세요." },
        { type: 'short', q: "NHN이 만든 테스트 자동화 프레임워크로, 웹 기반 협업을 돕는 FitNesse와 분산 환경에서 재사용·확장이 쉬운 STAF의 장점을 합친 것은? (영문 약어)", ans: ["NTAF"], e: "NHN Test Automation Framework의 줄임말인 NTAF입니다. FitNesse(웹 기반 협업)와 STAF(분산 환경, 재사용·확장)의 장점을 합쳤습니다." },
        { type: 'short', q: "여러 브라우저를 지원하며 웹 애플리케이션을 테스트하는 프레임워크로, 테스트 스크립트 언어를 몰라도 테스트를 만들 수 있게 해 주는 도구는?", ans: ["Selenium", "셀레늄", "셀레니움"], e: "Selenium은 다양한 브라우저와 언어를 지원하는 웹 애플리케이션 테스트 도구입니다. Ruby 기반 웹 애플리케이션 테스트 프레임워크는 watir입니다." },
        { type: 'short', q: "Ruby를 사용하는 웹 애플리케이션 테스트 프레임워크로, 모든 언어 기반의 웹 애플리케이션 테스트와 브라우저 호환성 테스트를 할 수 있는 것은?", ans: ["watir", "Watir", "와티르"], e: "Ruby 기반이면 watir입니다. 여러 브라우저와 언어를 지원하는 웹 테스트 도구로는 Selenium이 있습니다." },
        { type: 'short', q: "터치, 제스처, 음성처럼 사람의 자연스러운 신체 동작으로 기기를 조작하는 사용자 인터페이스 유형은? (영문 약어)", ans: ["NUI", "Natural User Interface", "Natural UI"], e: "자연스러운(Natural) 동작으로 조작하면 NUI입니다. 명령어 글자로 조작하면 CLI, 아이콘과 마우스는 GUI, 음성만 쓰면 VUI, 모든 사물이 입출력 장치가 되면 OUI입니다." },
        { type: 'short', q: "모든 사물이 입출력 장치가 되는, 사물 인터넷(IoT) 환경을 위한 사용자 인터페이스 유형은? (영문 약어)", ans: ["OUI", "Organic User Interface", "Organic UI"], e: "유기적(Organic)인 UI라는 뜻의 OUI입니다. 터치·제스처 같은 신체 동작으로 조작하는 NUI, 음성으로 조작하는 VUI와 구별하세요." },
        { type: 'short', q: "UI 설계에서 화면 단위의 레이아웃을 선으로 대략 그린 뼈대 산출물은?", ans: ["와이어프레임", "Wireframe", "와이어 프레임"], e: "선(Wire)으로 뼈대만 그리면 와이어프레임입니다. 여기에 콘텐츠 설명·화면 흐름·기능 설명을 더하면 스토리보드, 실제처럼 동작하게 만들면 프로토타입, 실제와 비슷하지만 기능 없는 정적 모형은 목업입니다." },
        { type: 'short', q: "와이어프레임에 콘텐츠 설명, 화면 이동 흐름, 기능 설명 등을 더해, 디자이너와 개발자가 최종적으로 참고하는 화면 설계 산출물은?", ans: ["스토리보드", "Storyboard", "스토리 보드"], e: "화면(UI)과 설명(디스크립션)을 함께 담은 설계서가 스토리보드입니다. 뼈대만 그린 와이어프레임 다음 단계이고, 이를 바탕으로 프로토타입을 만듭니다." },
        { type: 'short', q: "실제 화면과 비슷하게 만든 정적인 시각 디자인 모형으로, 실제로 동작하는 기능은 없는 것은?", ans: ["목업", "Mockup", "Mock-up", "목 업"], e: "보기만 실제와 같고 동작하지 않으면 목업(Mockup)입니다. 인터랙션을 넣어 실제처럼 동작하게 만든 모형은 프로토타입입니다." },
        { type: 'short', q: "서버 프로그램에서 데이터베이스에 접근해 데이터를 조회·조작하는 기능을 전담하는 객체는? (영문 약어)", ans: ["DAO", "Data Access Object"], e: "DB 접근을 맡는 객체가 DAO(Data Access Object)입니다. 계층 사이에 데이터를 실어 나르는 객체는 DTO, 값 자체를 나타내는 읽기 전용 객체는 VO, 비즈니스 로직은 Service, 요청을 받는 것은 Controller입니다." },
        { type: 'short', q: "계층(프로세스) 사이에 데이터를 전달하려고 만든 객체로, 로직 없이 getter와 setter만 가진 것은? (영문 약어)", ans: ["DTO", "Data Transfer Object"], e: "데이터 전달(Transfer)용 객체가 DTO입니다. 값을 바꿀 수 없는 읽기 전용 객체인 VO, DB 접근을 맡는 DAO와 구별하세요." },
        { type: 'short', q: "모듈 구조에서 어떤 모듈을 제어(호출)하는 상위 모듈의 수를 무엇이라 하는가?", ans: ["Fan-In", "Fan In", "팬인", "팬 인", "FanIn"], e: "나를 부르는 상위 모듈 수가 Fan-In, 내가 부르는 하위 모듈 수가 Fan-Out입니다. 공통 모듈은 Fan-In이 높을수록 재사용이 잘 된 것이고, Fan-Out은 낮게(보통 7 ± 2 이하) 유지하는 것이 좋습니다." },
        { type: 'short', q: "리눅스 crontab으로 매일 새벽 3시 정각에 작업을 실행하려고 한다. 시간 필드(분 시 일 월 요일) 다섯 개를 쓰시오.", ans: ["0 3 * * *"], e: "crontab의 다섯 필드는 분, 시, 일, 월, 요일 순서입니다. 0분 3시에 매일·매월·모든 요일이라 0 3 * * *입니다. 3 0 * * *로 쓰면 밤 0시 3분이 됩니다. Quartz는 초 필드부터 시작합니다." },
        { type: 'short', q: "Java 기반의 오픈소스 CI(지속적 통합) 서버로, 저장소에 코드가 올라올 때마다 자동으로 빌드·테스트하는 도구는?", ans: ["Jenkins", "젠킨스"], e: "지속적 통합 서버의 대표가 Jenkins입니다. 빌드 스크립트를 실행하는 도구로는 XML 기반의 Ant, pom.xml로 의존성을 관리하는 Maven, Groovy·Kotlin DSL을 쓰는 Gradle이 있습니다." },
        { type: 'short', q: "Ant와 Maven을 보완한 빌드 도구로, Groovy(또는 Kotlin) 기반 DSL로 스크립트를 쓰고 안드로이드 스튜디오의 공식 빌드 도구인 것은?", ans: ["Gradle", "그레이들", "그래들"], e: "Gradle은 작업을 태스크로 정의하고, 이전 결과를 재사용하는 증분 빌드와 캐시로 빠릅니다. pom.xml로 의존성과 생명주기를 정하는 것은 Maven, XML로 자유롭게 쓰는 것은 Ant입니다." },
        { type: 'short', q: "아파치의 빌드 도구로, pom.xml에 프로젝트 정보와 의존성(라이브러리)을 적어 관리하고 정해진 생명주기를 따르는 것은?", ans: ["Maven", "메이븐", "Apache Maven"], e: "pom.xml로 의존성을 관리하면 Maven입니다. Ant는 규칙이 없어 자유롭지만 복잡해지기 쉽고, Gradle은 Groovy·Kotlin DSL로 더 간결하게 씁니다." },
        { type: 'short', q: "모든 테스트 케이스의 입력에 대해 기대 결과를 제공해, 발생한 모든 오류를 검출할 수 있는 테스트 오라클은?", ans: ["참 오라클", "True 오라클", "참(True) 오라클", "True Oracle", "참오라클"], e: "모든 입력에 기대 결과가 있으면 참(True) 오라클입니다. 몇몇 입력에만 있으면 샘플링 오라클, 일부만 주고 나머지는 추정하면 추정(휴리스틱) 오라클, 변경 전후 결과가 같은지 보면 일관성 검사 오라클입니다." },
        { type: 'short', q: "특정한 몇몇 테스트 케이스의 입력값에 대해서만 기대 결과를 제공하는 테스트 오라클은?", ans: ["샘플링 오라클", "Sampling 오라클", "Sampling Oracle", "샘플링오라클"], e: "일부 표본(Sample)에만 기대 결과를 주면 샘플링 오라클입니다. 모든 입력에 주면 참 오라클이고, 나머지를 추정으로 처리하면 추정(휴리스틱) 오라클입니다." },
        { type: 'short', q: "애플리케이션을 변경했을 때, 테스트 케이스를 수행한 전과 후의 결과값이 같은지 확인하는 테스트 오라클은?", ans: ["일관성 검사 오라클", "일관성 오라클", "Consistent 오라클", "일관성검사 오라클"], e: "변경 전후의 결과가 같은지(일관성) 보면 일관성 검사 오라클입니다. 회귀 테스트에서 많이 씁니다." },
        { type: 'short', q: "통합 테스트에서 모든 모듈을 한꺼번에 결합해 테스트하는 비점증적 방식으로, 드라이버와 스텁이 필요 없지만 결함 위치를 찾기 어려운 것은?", ans: ["빅뱅", "빅뱅 통합", "Big Bang", "빅뱅 테스트", "빅뱅 통합 테스트"], e: "한 번에 다 붙이면 빅뱅입니다. 점증적 방식으로는 위에서 아래로 스텁을 쓰는 하향식, 아래에서 위로 드라이버를 쓰는 상향식, 둘을 섞어 스텁과 드라이버가 모두 필요한 샌드위치(혼합식)가 있습니다." },
        { type: 'short', q: "상위 모듈은 하향식으로, 하위 모듈은 상향식으로 통합해 병렬로 테스트할 수 있고 스텁과 드라이버가 모두 필요한 통합 테스트 방식은?", ans: ["샌드위치", "샌드위치 통합", "혼합식", "Sandwich", "혼합식 통합", "샌드위치 통합 테스트"], e: "두 방향을 섞으면 샌드위치(혼합식)입니다. 하향식은 아래 모듈 대신 스텁, 상향식은 위 모듈 대신 드라이버를 쓰므로 둘을 섞으면 둘 다 필요합니다. 빅뱅은 둘 다 필요 없습니다." },
        { type: 'short', q: "드라이버, 스텁, 테스트 슈트, 테스트 케이스, 테스트 스크립트, 목 오브젝트처럼 테스트를 지원하려고 만든 코드와 데이터의 묶음은?", ans: ["테스트 하네스", "Test Harness", "테스트하네스"], e: "테스트 실행을 돕는 도구 묶음이 테스트 하네스(Test Harness)입니다. 그 안에서 테스트 케이스를 모아 놓은 것이 테스트 슈트, 정해진 입력에 예정된 행위를 하는 객체가 목 오브젝트입니다." },
        { type: 'short', q: "개발이 끝난 뒤 사용자가 요구사항을 만족하는지 직접 확인하는 테스트 레벨은? (알파·베타 테스트가 여기에 속한다)", ans: ["인수 테스트", "Acceptance Test", "인수테스트", "승인 테스트"], e: "테스트 레벨은 단위 → 통합 → 시스템 → 인수 테스트 순서입니다. 인수 테스트는 사용자가 확인하며, 개발자 환경에서 사용자가 하는 알파 테스트와 실제 사용자 환경에서 하는 베타 테스트가 있습니다." }
      ] },
    { no: 2, title: '보안·네트워크·신기술', topics: ['핵심 키워드 정리', '헷갈리는 짝 한 줄 정리'],
      lead: '공격 기법, 보안 솔루션, 암호 알고리즘, 네트워크 프로토콜, 신기술 약어를 단답형으로 연습합니다.',
      html: R`
<h2>핵심 키워드 정리</h2>
<ul>
<li>공격 기법(DoS, 스푸핑, APT 등)·인증·접근 통제: <a href="#/p/s4-3-1">4.3.1</a></li>
<li>보안 솔루션·로그: <a href="#/p/s4-3-2">4.3.2</a></li>
<li>암호 알고리즘·시큐어 코딩: <a href="#/p/s4-2-1">4.2.1</a>, <a href="#/p/s4-2-2">4.2.2</a></li>
<li>OSI 7계층, IP, TCP/UDP, 라우팅: <a href="#/p/s3-3-2">3.3.2</a></li>
<li>네트워크·SW·HW·DB 신기술: <a href="#/p/s4-1-1">4.1.1</a>~<a href="#/p/s4-1-4">4.1.4</a></li>
</ul>
<h2>헷갈리는 짝 한 줄 정리</h2>
<table>
<tr><th>구분</th><th>이것</th><th>저것</th></tr>
<tr><td>DoS</td><td>Ping of Death: 허용 크기(65,536바이트)를 넘는 Ping 패킷</td><td>TearDrop: 조각의 Fragment Offset 조작 / LAND: 송신·수신 IP를 같게</td></tr>
<tr><td>속이기</td><td>스미싱: 문자 메시지(SMS) / 스피어 피싱: 특정 대상 메일</td><td>파밍: DNS·hosts 조작으로 바른 주소도 가짜 사이트로</td></tr>
<tr><td>웹</td><td>XSS: 사용자 브라우저에서 악성 스크립트 실행</td><td>CSRF: 사용자 권한으로 원하지 않은 요청 전송</td></tr>
<tr><td>침입 후</td><td>루트킷: 흔적을 숨기는 관리자 권한 도구 모음</td><td>봇넷: 좀비 PC들의 네트워크, C&amp;C 서버가 명령</td></tr>
<tr><td>솔루션</td><td>NAC: 단말의 내부망 접속 통제 / DLP: 내부 정보 유출 방지</td><td>UTM: 여러 보안 기능을 장비 하나로 / WAF: 웹 공격 전용 방화벽 / 허니팟: 함정 시스템</td></tr>
<tr><td>암호</td><td>SEED: KISA / ARIA: 국가보안기술연구소 / ECC: 타원 곡선, 짧은 키</td><td>HMAC: 비밀키 해시로 무결성+인증 / PKI: CA가 인증서로 공개키 보증</td></tr>
<tr><td>접근 통제</td><td>BLP: 기밀성, 위로 읽기·아래로 쓰기 금지</td><td>Biba: 무결성, 아래로 읽기·위로 쓰기 금지</td></tr>
<tr><td>네트워크</td><td>RIP·OSPF: AS 내부 라우팅 / BGP: AS 사이, 경로 벡터</td><td>듀얼 스택: IPv4·IPv6 둘 다 / 터널링: IPv6를 IPv4에 담기 / DMZ: 공개 서버 영역</td></tr>
<tr><td>신기술</td><td>엣지: 현장 가까이 처리 / 포그: 클라우드와 기기 사이 / 디지털 트윈: 가상 쌍둥이</td><td>FaaS(서버리스): 함수 단위 실행 / 피코넷: 블루투스·UWB 소형망 / 블록체인: 분산 저장으로 위변조 방지</td></tr>
</table>
`,
      quiz: [
        { type: 'short', q: '공격자가 송신 IP와 수신 IP를 모두 공격 대상 IP로 설정해 보내는 서비스 거부 공격은?', ans: ['LAND Attack', 'LAND', '랜드 어택', 'Land Attack', '랜드'], e: '송신 IP와 수신 IP를 같게 만들어 대상이 자기 자신에게 계속 응답하게 하는 LAND Attack입니다. 스머핑은 송신 IP만 공격 대상으로 속이고 브로드캐스트 주소로 보낸다는 점이 다릅니다.' },
        { type: 'short', q: '특정 호스트의 MAC 주소를 자신의 MAC 주소로 위조한 응답을 보내 상대의 캐시 테이블을 변경하는 공격은?', ans: ['ARP 스푸핑', 'ARP Spoofing', 'ARP스푸핑'], e: 'IP 주소에 짝지어진 MAC 주소를 속여 패킷을 자기에게 오게 하는 ARP 스푸핑입니다. IP 스푸핑은 IP 주소를, DNS 스푸핑은 도메인의 IP 주소를 속입니다.' },
        { type: 'short', q: '네트워크 중간에서 남의 패킷 정보를 도청하는 수동적 공격은?', ans: ['스니핑', 'Sniffing', 'sniffing'], e: '지나가는 패킷을 엿보기만 하는 수동적 공격은 스니핑(Sniffing)입니다. 스푸핑은 주소 등을 속여 접근하는 공격으로, 단순히 엿보는 스니핑과 구분합니다.' },
        { type: 'short', q: '침입을 실시간으로 탐지할 뿐 아니라 차단까지 수행하는 보안 시스템은? (영문 약어)', ans: ['IPS'], e: '차단까지 하면 IPS(침입 방지 시스템)입니다. IDS(침입 탐지 시스템)는 탐지해서 알리기만 하므로 \'차단\'이 있는지 보고 구분합니다.' },
        { type: 'short', q: '미국 NIST가 DES를 대체하기 위해 선정한, 블록 크기 128비트의 대칭키 암호 알고리즘은?', ans: ['AES'], e: 'DES를 대체한 미국 표준은 AES입니다. 블록은 128비트이고 키는 128·192·256비트를 쓸 수 있습니다. DES는 블록 64비트, 키 56비트입니다.' },
        { type: 'short', q: '1978년 MIT의 라이베스트, 샤미르, 애들먼이 만든 소인수분해 기반 공개키 알고리즘은?', ans: ['RSA'], e: '세 사람(Rivest, Shamir, Adleman)의 앞 글자를 딴 RSA입니다. 큰 수의 소인수분해가 어렵다는 점을 이용하며 암호화와 전자서명에 모두 씁니다.' },
        { type: 'short', q: '웹 페이지에 악의적인 스크립트를 삽입해 방문자의 쿠키나 세션을 탈취하는 공격은? (영문 약어)', ans: ['XSS'], e: '방문자의 브라우저에서 악성 스크립트가 실행되게 하는 공격은 XSS(Cross Site Scripting)입니다. CSRF는 사용자가 모르는 사이에 서버로 요청을 보내게 하는 공격입니다.' },
        { type: 'short', q: 'TCP/IP 기반 IoT용 발행-구독 방식의 경량 메시지 프로토콜은?', ans: ['MQTT'], e: '브로커를 사이에 두고 발행자와 구독자가 메시지를 주고받는 가벼운 프로토콜은 MQTT입니다. 저전력·저대역폭 환경에 알맞아 IoT에서 많이 씁니다.' },
        { type: 'short', q: '네트워크를 소프트웨어로 제어·관리하며 제어부와 전달부를 분리하는 기술의 영문 약어는?', ans: ['SDN'], e: '제어부와 전달부를 나눠 네트워크를 소프트웨어로 관리하면 SDN(Software Defined Networking)입니다. SDS는 저장 장치, SDDC는 데이터 센터 전체를 소프트웨어로 관리하는 것입니다.' },
        { type: 'short', q: '같은 네트워크의 192.168.0.10에 프레임을 보내려는데 그 장비의 MAC 주소를 모른다. 브로드캐스트로 "이 IP 주소를 가진 장비는 MAC 주소를 알려 달라"고 묻는 프로토콜을 영문 약어로 쓰시오.', ans: ['ARP', 'Address Resolution Protocol'], e: 'IP 주소로 MAC 주소를 알아내면 ARP입니다. 반대로 MAC 주소로 IP 주소를 알아내는 것은 RARP이고, DNS는 도메인 이름을 IP 주소로 바꿉니다.' },
        { type: 'short', q: '거리 벡터 알고리즘을 사용하며 최대 홉 수가 15로 제한되는 내부 라우팅 프로토콜은?', ans: ['RIP', 'Routing Information Protocol'], e: '거리 벡터 방식이고 최대 홉 수가 15이면 RIP입니다. OSPF는 홉 수 제한이 없는 링크 상태 방식의 내부 라우팅 프로토콜이고, BGP는 자율 시스템 사이에 쓰는 외부 라우팅 프로토콜입니다.' },
        { type: 'short', q: 'OSI 7계층 중 경로 설정(라우팅)을 담당하는 계층은?', ans: ['네트워크 계층', '네트워크', 'Network Layer', '3계층', '네트워크층'], e: 'IP 주소로 경로를 정하는 것은 3계층인 네트워크 계층입니다. 2계층인 데이터 링크 계층은 이웃한 장비 사이의 전송, 4계층인 전송 계층은 종단 간 전송을 맡습니다.' },
        { type: 'short', q: '소프트웨어 개발에 필요한 플랫폼을 서비스로 제공하는 클라우드 서비스 유형은? (영문 약어)', ans: ['PaaS'], e: '개발 플랫폼을 제공하면 PaaS입니다. IaaS는 서버·저장 장치 같은 인프라, SaaS는 완성된 소프트웨어를 서비스로 제공합니다.' },
        { type: 'short', q: '사용자의 역할에 따라 접근 권한을 부여하는 접근 통제 정책은? (영문 약어)', ans: ['RBAC'], e: 'RBAC(Role Based Access Control)는 사용자 개인이 아니라 직무(역할)에 권한을 주고 사용자에게 역할을 배정합니다. 보안 등급 규칙으로 정하는 MAC(강제적), 소유자가 정하는 DAC(임의적)와 구별합니다.' },
        { type: 'short', q: '리눅스 서버에서 누가 언제 로그인하고 로그아웃했는지 last 명령으로 확인했다. 이 명령이 읽는, 성공한 로그인 기록이 쌓이는 로그 파일의 이름을 쓰시오.', ans: ['wtmp', '/var/log/wtmp'], e: '성공한 로그인·로그아웃 기록은 wtmp에 남고 last로 봅니다. 실패한 로그인은 btmp(lastb), 현재 로그인한 사용자는 utmp(who, w)로 확인합니다.' },
        { type: 'short', q: '마이크로소프트가 기존 SDLC를 개선한 보안 개발 방법론의 영문 약어는?', ans: ['SDL'], e: 'SDL(Security Development Lifecycle)은 마이크로소프트가 기존 SDLC의 각 단계에 교육, 위협 모델링, 보안 테스트 같은 보안 활동을 넣은 보안 개발 방법론입니다. OWASP의 CLASP, Seven Touchpoints도 보안 개발 방법론입니다.' },
        { type: 'short', q: '내부 정보가 외부로 유출되는 것을 방지하는 보안 솔루션의 영문 약어는?', ans: ['DLP'], e: 'DLP(Data Loss Prevention)는 메일·USB·출력 등으로 내부 정보가 나가는 것을 감시하고 막습니다. DRM은 문서 자체를 암호화해 권한 있는 사람만 열게 하는 기술입니다.' },
        { type: 'short', q: '목표 조직이 자주 방문하는 웹 사이트를 감염시켜 방문자를 공격하는 기법은?', ans: ['워터링 홀', '워터링홀', 'Watering Hole'], e: '먹이가 물가에 오기를 기다리는 사자처럼 대상이 자주 가는 사이트에 숨어 기다리는 워터링 홀입니다. 스피어 피싱은 특정 대상에게 속이는 메일을 직접 보낸다는 점이 다릅니다.' },
        { type: 'short', q: "사람의 신뢰나 심리를 이용해 사용자를 속여 비밀번호 같은 비밀 정보를 얻어 내는, 비기술적인 공격 방법은?", ans: ["사회공학", "사회 공학", "Social Engineering", "사회공학 기법", "사회공학적 공격", "사회공학 공격"], e: "기술의 허점이 아니라 사람의 신뢰·호기심·두려움을 이용하는 공격이 사회공학(Social Engineering)입니다. 관리자를 사칭한 전화로 비밀번호를 묻거나, 어깨 너머로 엿보는 숄더 서핑, 쓰레기통 뒤지기 등이 있습니다. 피싱·스미싱도 사회공학을 쓰는 공격입니다." },
        { type: 'short', q: "IPv6의 주소 유형 3가지는 유니캐스트, 멀티캐스트와 무엇인가? 같은 주소를 가진 여러 인터페이스 중 가장 가까운 곳으로 전달한다.", ans: ["애니캐스트", "Anycast", '에니캐스트'], e: "애니캐스트(Anycast)입니다. IPv4에 있던 브로드캐스트는 IPv6에서 없어지고 멀티캐스트가 그 역할을 합니다." },
        { type: 'short', q: "MIT에서 개발한 대칭키 암호 기반의 티켓 인증 프로토콜로, 인증 서버(AS)와 티켓 발급 서버(TGS)를 사용하는 것은?", ans: ["커버로스", "Kerberos", "케르베로스"], e: "커버로스(Kerberos)입니다. 한 번 인증받으면 티켓으로 여러 서비스를 이용할 수 있어 SSO에 쓰입니다." },
        { type: 'short', q: "사용자의 파일을 암호화해 쓰지 못하게 한 뒤, 풀어 주는 대가로 돈을 요구하는 악성 프로그램은?", ans: ["랜섬웨어", "Ransomware", "랜섬 웨어"], e: "몸값(Ransom)을 요구해 랜섬웨어입니다. 키로거는 키보드 입력을 가로채고, 루트킷은 침입한 흔적과 악성 프로그램을 숨기는 도구 모음입니다." },
        { type: 'short', q: "TCP 연결 과정에서 SYN만 대량으로 보내고 마지막 ACK를 보내지 않아, 서버의 대기 큐를 가득 채우는 공격은?", ans: ["SYN Flooding", "SYN 플러딩", "SYN Flood", "TCP SYN Flooding", "SYN 플러드"], e: "연결을 끝맺지 않은 요청으로 대기 큐를 채우면 SYN Flooding입니다. Ping of Death는 허용 크기를 넘는 ICMP 패킷, TearDrop은 조각의 순서 값을 조작한 패킷을 보냅니다." },
        { type: 'short', q: "한 번만 로그인하면 연결된 여러 시스템을 다시 로그인하지 않고 이용할 수 있게 하는 인증 기술은? (영문 약어)", ans: ["SSO", "Single Sign On", "Single Sign-On", "싱글 사인온"], e: "한 번의 로그인으로 여러 시스템을 쓰면 SSO입니다. 커버로스는 SSO를 구현할 때 쓰는 티켓 방식의 인증 프로토콜입니다." },
        { type: 'short', q: "비밀번호를 해시하기 전에 덧붙이는 임의의 값으로, 같은 비밀번호라도 해시 결과가 달라지게 하는 것은?", ans: ["솔트", "Salt"], e: "솔트를 덧붙이면 미리 계산해 둔 해시 표(레인보우 테이블)로 비밀번호를 찾기 어려워집니다. 해시를 여러 번 되풀이해 계산 시간을 늘리는 것은 키 스트레칭입니다." },
        { type: 'short', q: "다익스트라 알고리즘으로 최단 경로를 찾는 링크 상태 방식의 내부 라우팅 프로토콜은? (영문 약어)", ans: ["OSPF", "Open Shortest Path First"], e: "링크 상태 방식이고 다익스트라 알고리즘을 쓰면 OSPF입니다. RIP는 벨만-포드 알고리즘을 쓰는 거리 벡터 방식이고 최대 홉 수가 15입니다." },
        { type: 'short', q: "IP 계층에서 패킷의 인증과 암호화를 제공하며, AH와 ESP 프로토콜을 사용하는 보안 프로토콜은? (영문)", ans: ["IPSec", "IP Security", "IPsec 프로토콜"], e: "IP 계층에서 보호하면 IPSec입니다. AH는 무결성과 인증을, ESP는 여기에 암호화까지 제공합니다. SSL/TLS는 전송 계층과 응용 계층 사이에서 동작합니다." },
        { type: 'short', q: "여러 대의 컴퓨터를 묶어 대용량 데이터를 분산 저장하고 처리하는, HDFS와 맵리듀스로 이루어진 오픈소스 프레임워크는?", ans: ["하둡", "Hadoop", "아파치 하둡", "Apache Hadoop"], e: "HDFS로 저장하고 맵리듀스로 처리하는 프레임워크는 하둡입니다. 스쿱은 하둡과 관계형 데이터베이스 사이에서 데이터를 옮기는 도구입니다." },
        { type: 'short', q: "대량의 데이터에서 변수 사이의 관계나 일정한 패턴을 찾아내는 기법은? (예: 연관 규칙, 분류, 군집)", ans: ["데이터 마이닝", "Data Mining", "데이터마이닝"], e: "데이터에서 패턴을 캐내면 데이터 마이닝입니다. OLAP은 데이터를 여러 차원에서 요약해 보는 분석이고, 데이터 웨어하우스는 분석할 데이터를 모아 둔 저장소입니다." },
        { type: 'short', q: "공개된 여러 웹 서비스의 정보나 기능을 조합해 새로운 서비스를 만드는 기술은?", ans: ["매시업", "Mashup", "매쉬업", "매시업 서비스"], e: "지도와 부동산 정보를 합친 서비스처럼 여러 서비스를 섞으면 매시업입니다. SOA는 업무 기능을 서비스 단위로 나누어 조립하는 소프트웨어 구조를 말합니다." },
        { type: 'short', q: "무선 LAN 보안 방식 WPA가 WEP의 약점을 보완하려고 쓴, 패킷마다 다른 키를 만드는 암호화 프로토콜은? (영문 약어)", ans: ["TKIP", "Temporal Key Integrity Protocol"], e: "WPA는 TKIP로 패킷마다 다른 키를 만듭니다. WEP은 고정된 키를 써서 쉽게 뚫렸고, WPA2는 AES 기반의 CCMP를 써서 더 안전합니다." },
        { type: 'short', q: "공개키 인증서가 폐기되었는지를 인증서마다 실시간으로 확인하는 프로토콜은? (영문 약어)", ans: ["OCSP", "Online Certificate Status Protocol"], e: "하나씩 실시간으로 확인하면 OCSP입니다. CRL은 폐기된 인증서의 목록으로, 목록을 내려받아 그 안에 있는지 찾아보는 방식입니다." },
        { type: 'short', q: "사설 IP 주소와 공인 IP 주소를 서로 변환해, 하나의 공인 주소로 여러 내부 기기가 인터넷을 쓰게 하는 기술은? (영문 약어)", ans: ["NAT", "Network Address Translation"], e: "사설 주소와 공인 주소를 바꾸면 NAT입니다. DHCP는 기기에 IP 주소를 자동으로 나누어 주고, ARP는 IP 주소로 MAC 주소를 알아냅니다." },
        { type: 'short', q: "Ping 명령을 보낼 때 패킷 크기를 IP가 허용하는 최대 크기(65,536바이트)보다 크게 만들어 전송해, 공격 대상의 네트워크를 마비시키는 서비스 거부 공격은?", ans: ["Ping of Death", "죽음의 핑", "핑 오브 데스", "PoD"], e: "허용 크기를 넘는 Ping 패킷을 보내면 Ping of Death입니다. 조각난 패킷의 Fragment Offset을 조작하면 TearDrop, 출발지 IP를 공격 대상으로 위조해 브로드캐스트로 ICMP를 보내면 스머핑(Smurfing)입니다." },
        { type: 'short', q: "큰 패킷이 여러 조각으로 나뉘어 전송될 때, 재조립 순서를 알려 주는 Fragment Offset 값을 조작해 수신 측이 패킷을 다시 맞추지 못하고 과부하에 빠지게 하는 공격은?", ans: ["TearDrop", "Teardrop", "티어드롭", "티어 드롭"], e: "조각(Fragment)의 순서 값을 엉망으로 만들어 재조립 오류를 일으키면 TearDrop입니다. 패킷 크기 자체를 키우는 Ping of Death와 구별하세요." },
        { type: 'short', q: "택배 조회를 사칭한 문자 메시지에 링크를 넣어 누르게 한 뒤, 악성 앱 설치나 개인 정보 입력을 유도해 금융 정보를 빼내는 수법은?", ans: ["스미싱", "Smishing"], e: "문자 메시지(SMS)와 피싱(Phishing)을 합친 말이 스미싱입니다. 특정 대상을 골라 메일을 보내면 스피어 피싱, DNS나 hosts 파일을 조작해 가짜 사이트로 보내면 파밍입니다." },
        { type: 'short', q: "사용자가 은행 주소를 정확히 입력했는데도 가짜 사이트로 연결되었다. DNS를 변조하거나 hosts 파일을 조작해 이렇게 유도하는 공격은?", ans: ["파밍", "Pharming"], e: "주소를 바르게 입력해도 가짜 사이트로 가게 만들면 파밍(Pharming)입니다. 피싱은 가짜 메일·링크를 눌러야 속지만, 파밍은 주소를 바꿔치기해 정상 접속도 속입니다." },
        { type: 'short', q: "서버와 클라이언트 사이의 정상 연결을 RST 패킷으로 끊고, 가로챈 세션 정보로 공격자가 그 연결을 이어받는 공격은? 탐지할 때는 ACK Storm이나 비동기화 상태를 살핀다.", ans: ["세션 하이재킹", "Session Hijacking", "세션하이재킹", "세션 가로채기"], e: "남의 세션을 가로채 이어받으면 세션 하이재킹입니다. 서버와 클라이언트의 순서 번호가 어긋나 ACK 패킷이 계속 오가는 ACK Storm, 패킷 재전송 증가, 예상치 못한 접속 리셋이 탐지 단서입니다." },
        { type: 'short', q: "로그인한 사용자가 공격자가 꾸민 링크를 누르자, 사용자도 모르게 그 사용자의 권한으로 비밀번호 변경 요청이 서버에 전송되었다. 사용자의 의지와 무관하게 위조된 요청을 보내게 하는 공격은? (영문 약어)", ans: ["CSRF", "XSRF", "사이트 간 요청 위조", "Cross-Site Request Forgery"], e: "사용자의 권한으로 원하지 않은 요청이 서버에 가면 CSRF(사이트 간 요청 위조)입니다. XSS는 사용자의 브라우저에서 악성 스크립트를 실행하는 공격입니다." },
        { type: 'short', q: "시스템에 침입한 뒤 침입 사실을 숨기고, 다음 침입을 위한 백도어·트로이 목마 설치와 사용 흔적 삭제 등을 하는 관리자 권한 획득 도구 모음은?", ans: ["루트킷", "Rootkit", "루트 킷"], e: "관리자(root) 권한을 얻고 흔적을 숨기는 도구 모음(kit)이라 루트킷입니다. 정상 프로그램으로 위장해 숨어드는 것은 트로이 목마, 인증 없이 드나드는 뒷문은 백도어입니다." },
        { type: 'short', q: "보안 취약점이 발견되었지만 아직 널리 알려지거나 보안 패치가 나오기 전에, 그 틈을 노려 이루어지는 공격은?", ans: ["제로데이 공격", "제로데이", "제로 데이", "Zero-Day", "Zero Day", "Zero-Day Attack", "0-day"], e: "패치가 나오기 전, 대응할 시간이 0일이라는 뜻에서 제로데이 공격입니다. 목표가 자주 가는 사이트를 미리 감염시키는 워터링 홀과 구별하세요." },
        { type: 'short', q: "악성 코드에 감염된 여러 좀비 PC들로 이루어진 네트워크를 무엇이라 하는가? 공격자는 C&C 서버로 이들에게 공격 명령을 내린다.", ans: ["봇넷", "Botnet", "봇 넷"], e: "좀비 PC(봇)들의 네트워크가 봇넷(Botnet)입니다. 공격자가 C&C(Command & Control) 서버로 봇넷에 명령을 내려 DDoS 공격 등을 합니다." },
        { type: 'short', q: "직원 노트북이 사내망에 접속하려 할 때 백신이 최신인지, 보안 패치가 적용되었는지를 먼저 검사해 기준에 못 미치면 접속을 막는 보안 솔루션은? (영문 약어)", ans: ["NAC", "Network Access Control", "네트워크 접근 제어"], e: "단말기가 내부망에 접속하는 것을 제어·통제하면 NAC(네트워크 접근 제어)입니다. 내부 정보가 밖으로 나가는 것을 막는 DLP와 방향이 반대입니다." },
        { type: 'short', q: "방화벽, IDS, IPS, VPN, 안티바이러스, 이메일 필터링 등 여러 보안 기능을 하나의 장비로 통합한 보안 솔루션은? (영문 약어)", ans: ["UTM", "Unified Threat Management", "통합 위협 관리"], e: "여러 보안 기능을 장비 하나에 모으면 UTM(통합 위협 관리)입니다. 여러 보안 장비의 로그와 이벤트를 모아 통합 관리하는 ESM, 그 정보의 연관성을 분석하는 SIEM과 구별하세요." },
        { type: 'short', q: "SQL 삽입이나 XSS처럼 웹 애플리케이션을 노리는 공격을 웹 서버에 도달하기 전에 탐지·차단하는, 웹 서버에 특화된 방화벽은? (영문 약어)", ans: ["WAF", "웹 방화벽", "웹방화벽", "Web Application Firewall"], e: "웹 서버 앞에서 웹 공격을 막는 방화벽은 WAF(웹 방화벽)입니다. 일반 방화벽은 주로 IP·포트로 걸러 내고, WAF는 HTTP 요청 내용까지 살핍니다." },
        { type: 'short', q: "공격자를 유인해 공격 기법을 분석하려고 일부러 취약한 것처럼 꾸며 설치해 둔 함정 시스템은?", ans: ["허니팟", "Honeypot", "Honey Pot", "허니 팟"], e: "꿀단지로 공격자를 꾀어내는 함정 시스템이 허니팟(Honeypot)입니다. 허니팟 여러 대로 이루어진 네트워크는 허니넷이라고 합니다." },
        { type: 'short', q: "메시지와 비밀키를 함께 해시 함수에 넣어 만든 값으로, 메시지가 바뀌지 않았는지(무결성)와 키를 가진 상대가 보냈는지(인증)를 함께 확인하는, 해시 기반 메시지 인증 코드는? (영문 약어)", ans: ["HMAC", "Hash-based MAC", "Hash-based Message Authentication Code"], e: "비밀키를 쓰는 해시로 무결성과 인증을 함께 확인하면 HMAC입니다. 키 없이 해시만 쓰면 무결성만 확인되고, 송신자의 개인키로 서명하는 전자서명은 부인 방지까지 됩니다." },
        { type: 'short', q: "인증기관(CA)이 공개키 인증서(X.509)를 발급·관리해, 어떤 공개키가 정말 그 사람의 것인지 보증하는 기반 구조는? (영문 약어)", ans: ["PKI", "공개키 기반 구조", "공개 키 기반 구조", "Public Key Infrastructure"], e: "인증기관이 인증서로 공개키의 주인을 보증하는 체계가 PKI(공개키 기반 구조)입니다. 폐기된 인증서는 CRL 목록을 내려받거나 OCSP로 실시간 확인합니다." },
        { type: 'short', q: "RSA의 대안으로, 이산 대수 문제를 타원 곡선 위로 옮겨 더 짧은 키로 같은 보안 강도를 내는 공개키 암호는? (영문 약어)", ans: ["ECC", "타원 곡선 암호", "타원곡선 암호", "Elliptic Curve Cryptography"], e: "타원 곡선을 쓰는 공개키 암호가 ECC입니다. 1985년 밀러와 코블리츠가 제안했습니다. RSA는 소인수분해, ElGamal과 Diffie-Hellman은 이산 대수 문제에 기반합니다." },
        { type: 'short', q: "한국인터넷진흥원(KISA)이 개발한, 블록 크기 128비트의 국산 대칭키 블록 암호 알고리즘은?", ans: ["SEED", "시드"], e: "KISA가 만든 국산 블록 암호는 SEED입니다. 같은 국산 128비트 블록 암호라도 국가보안기술연구소가 학·연·관과 함께 만든 것은 ARIA, 경량 환경용은 LEA입니다." },
        { type: 'short', q: "IPv4에서 IPv6로 옮겨 가는 동안, 한 장비가 IPv4와 IPv6 프로토콜을 모두 갖추고 통신 상대에 따라 골라 쓰는 전환 기술은?", ans: ["듀얼 스택", "Dual Stack", "듀얼스택"], e: "두 프로토콜을 함께 올려 두면 듀얼 스택입니다. IPv6 패킷을 IPv4 패킷 안에 넣어 보내는 것은 터널링, 주소를 바꿔 주는 것은 주소 변환(NAT-PT)입니다." },
        { type: 'short', q: "서로 다른 자율 시스템(AS) 사이에서 경로 벡터 방식으로 라우팅 정보를 주고받는 외부 라우팅 프로토콜은? (영문 약어)", ans: ["BGP", "Border Gateway Protocol"], e: "AS와 AS 사이(외부)의 라우팅은 BGP입니다. AS 안(내부)에서는 거리 벡터 방식의 RIP, 링크 상태 방식의 OSPF를 씁니다." },
        { type: 'short', q: "자율 주행 차량처럼 응답이 빨라야 하는 곳에서, 데이터를 멀리 있는 중앙 클라우드 대신 데이터가 생긴 현장 가까이에서 처리해 지연 시간을 줄이는 기술은?", ans: ["엣지 컴퓨팅", "에지 컴퓨팅", "엣지컴퓨팅", "Edge Computing"], e: "현장 가까이(엣지)에서 처리하면 엣지 컴퓨팅입니다. 클라우드와 IoT 장치 사이의 중간 계층에서 처리하면 포그 컴퓨팅입니다." },
        { type: 'short', q: "P2P 네트워크 참여자들의 장비에 거래 정보를 나누어 저장해, 중앙 관리자 없이도 거래 기록의 위변조를 어렵게 하는 기술은?", ans: ["블록체인", "Blockchain", "블록 체인"], e: "거래 정보를 참여자들에게 분산 저장해 위변조를 막는 기술이 블록체인입니다. 중앙 저장소 없이 모든 거래 목록을 참여자가 나누어 갖는 방식 자체는 분산 원장 기술(DLT)이라고 합니다." },
        { type: 'short', q: "공장 설비를 컴퓨터 속에 똑같은 가상 모델로 만들어 두고, 실제 설비 대신 가상 모델로 고장과 성능을 시뮬레이션하는 기술은?", ans: ["디지털 트윈", "디지털트윈", "Digital Twin"], e: "물리적 사물과 똑같은 쌍둥이(Twin)를 가상으로 만들면 디지털 트윈입니다. 실제 자산 대신 소프트웨어 모델로 시험해 비용과 위험을 줄입니다." },
        { type: 'short', q: "블루투스나 UWB로 여러 개의 독립된 통신 장치가 작은 무선 통신망을 이루는 기술은? 이런 망을 여럿 이으면 스캐터넷이 된다.", ans: ["피코넷", "PICONET", "Piconet"], e: "블루투스·UWB 장치들이 이루는 작은 망이 피코넷(PICONET)이고, 피코넷을 여럿 이으면 스캐터넷입니다. 장치가 움직이며 기지국 없이 망을 이루는 것은 MANET입니다." },
        { type: 'short', q: "서버를 직접 준비하거나 관리하지 않고, 요청이 올 때 함수 단위의 코드만 실행되며 쓴 만큼만 비용을 내는 클라우드 서비스 형태는? (AWS Lambda가 대표적, 영문 약어)", ans: ["FaaS", "Function as a Service", "서버리스", "Serverless"], e: "함수 단위로 실행하는 서비스가 FaaS(Function as a Service)이고, 흔히 서버리스라고 부릅니다. 개발 플랫폼을 주면 PaaS, 서버·저장 장치 같은 인프라를 주면 IaaS입니다." },
        { type: 'short', q: "무결성을 강조하는 접근 통제 모델로, 자신보다 낮은 등급의 정보는 읽지 못하고(No Read Down) 높은 등급에는 쓰지 못하게(No Write Up) 하는 모델은?", ans: ["비바", "Biba", "비바 모델", "Biba 모델", "Biba Model", "비바 무결성 모델"], e: "무결성을 지키려고 아래로 읽기·위로 쓰기를 막으면 비바(Biba) 모델입니다. 기밀성을 지키는 벨-라파둘라(BLP) 모델은 반대로 위로 읽기·아래로 쓰기를 막습니다." },
        { type: 'short', q: "웹·메일 서버처럼 외부에 공개해야 하는 서버를 두려고, 외부망과 내부망 사이에 따로 분리해 둔 중간 영역은? (영문 약어)", ans: ["DMZ", "비무장 지대", "비무장지대", "Demilitarized Zone"], e: "외부 공개 서버를 내부망과 떼어 두는 중간 영역이 DMZ입니다. 공개 서버가 뚫려도 내부망까지 바로 들어오지 못하게 막는 완충 지대 역할을 합니다." },
        { type: 'short', q: "리눅스 서버에서 FTP로 어떤 파일이 언제 전송되었는지 확인하려고 할 때 보는 로그 파일의 이름은?", ans: ["xferlog", "/var/log/xferlog"], e: "FTP 파일 전송(transfer) 기록은 xferlog에 남습니다. 성공한 로그인 기록은 wtmp, 실패한 로그인은 btmp, su 명령 사용 기록은 sulog입니다." },
      ] },
    { no: 3, title: '약술형 서술 연습', topics: ['약술형 답안 작성 요령', '자주 나오는 약술 주제'],
      lead: '실기에는 개념을 2~3문장으로 쓰는 약술형 문제가 나옵니다. 답을 직접 써 본 뒤 모범 답안·핵심 키워드와 비교해 스스로 채점하세요.',
      html: R`
<h2>약술형 답안 작성 요령</h2>
<ul>
<li><b>정의 → 특징(또는 차이) → 예</b> 순서로 2~3문장에 담습니다. 길게 쓰는 것보다 핵심 키워드가 들어갔는지가 중요합니다.</li>
<li>비교 문제(A와 B의 차이)는 같은 기준으로 나란히 씁니다. 예: "TCP는 연결형으로 신뢰성을 보장하고, UDP는 비연결형으로 빠르다."</li>
<li>"~가지를 쓰시오"는 개수를 정확히 맞추고, 순서를 묻는 문제는 순서대로 씁니다.</li>
<li>영문 약어는 풀네임을 함께 쓰면 안전합니다. 예: ACID(원자성·일관성·독립성·영속성).</li>
</ul>
<div class="memo info"><strong>채점 방식</strong>이 페이지의 문제는 자동 채점을 하지 않습니다. "모범 답안과 비교"를 누르면 내 답안에 들어간 핵심 키워드가 초록색으로 표시됩니다. 의미가 같으면 맞힌 것으로 직접 고르세요. 틀렸다고 고른 문제는 오답노트에 들어갑니다.</div>

<h2>자주 나오는 약술 주제</h2>
<table>
<tr><th>영역</th><th>주제</th></tr>
<tr><td>소프트웨어 공학</td><td>결합도·응집도, 형상 관리, 애자일과 폭포수, 오버로딩·오버라이딩, DRM</td></tr>
<tr><td>테스트</td><td>블랙박스·화이트박스, 살충제 패러독스, 회귀 테스트, 스텁·드라이버</td></tr>
<tr><td>데이터베이스</td><td>ACID, 정규화·이상 현상, 반정규화, 인덱스, 뷰, 2단계 커밋</td></tr>
<tr><td>운영체제·네트워크</td><td>교착상태 조건, 스래싱, TCP와 UDP</td></tr>
<tr><td>보안·신기술</td><td>SQL 삽입, XSS와 CSRF, 대칭키와 공개키, 솔트, 오용·이상 탐지, 제로 트러스트, 클라우드 유형</td></tr>
</table>
`,
      quiz: [
        { type: "essay", q: "좋은 모듈 설계를 결합도와 응집도 관점에서 서술하시오.", keys: ["결합도", "응집도", "독립성", "유지보수"], model: "모듈 간의 결합도는 낮추고 모듈 내부의 응집도는 높여 모듈의 독립성을 높여야 한다. 그러면 한 모듈의 변경이 다른 모듈에 주는 영향이 줄어 유지보수가 쉬워진다." },
        { type: "essay", q: "트랜잭션의 4가지 특성(ACID)을 각각 한 줄로 서술하시오.", keys: ["원자성|Atomicity", "일관성|Consistency", "독립성|격리성|Isolation", "영속성|지속성|Durability"], model: "원자성: 트랜잭션의 연산은 모두 반영되거나 전혀 반영되지 않아야 한다. 일관성: 실행 후에도 데이터베이스는 일관된 상태를 유지해야 한다. 독립성(격리성): 실행 중인 트랜잭션에 다른 트랜잭션이 끼어들 수 없다. 영속성: 완료된 결과는 장애가 나도 영구히 유지되어야 한다." },
        { type: "essay", q: "정규화의 목적과, 정규화를 하지 않았을 때 생길 수 있는 이상 현상 3가지를 서술하시오.", keys: ["중복", "삽입 이상", "삭제 이상", "갱신 이상|수정 이상"], model: "정규화는 데이터 중복을 최소화해 이상 현상을 방지하는 것이 목적이다. 이상 현상에는 불필요한 데이터까지 함께 넣어야 하는 삽입 이상, 필요한 정보까지 함께 지워지는 삭제 이상, 중복 데이터 중 일부만 바뀌어 불일치가 생기는 갱신 이상이 있다." },
        { type: "essay", q: "반정규화의 개념과 단점을 서술하시오.", keys: ["성능", "중복", "정합성|일관성", "조인"], model: "반정규화는 정규화된 모델에서 조회 성능 향상을 위해 의도적으로 중복을 허용하거나 테이블을 통합·분할하는 기법이다. 조인을 줄여 조회는 빨라지지만, 중복 데이터 때문에 정합성(일관성)이 떨어지고 입력·수정·삭제 처리가 복잡해질 수 있다." },
        { type: "essay", q: "블랙박스 테스트와 화이트박스 테스트의 차이를 기법 예와 함께 서술하시오.", keys: ["내부 구조|내부 논리|소스 코드", "명세|요구사항|기능", "동등 분할|동치 분할|경계값", "기초 경로|커버리지|조건 검사|루프 검사"], model: "화이트박스 테스트는 소스 코드의 내부 구조와 논리를 보고 모든 경로를 검사하는 방법으로 기초 경로 검사, 조건 검사, 루프 검사가 있다. 블랙박스 테스트는 내부를 보지 않고 요구사항 명세의 기능이 올바르게 동작하는지 입력과 출력으로 검사하며 동등 분할, 경계값 분석, 원인-결과 그래프가 있다." },
        { type: "essay", q: "테스트 원리 중 살충제 패러독스의 의미와 대응 방법을 서술하시오.", keys: ["같은 테스트 케이스|동일한 테스트 케이스", "새로운 결함", "주기적|검토|개선"], model: "동일한 테스트 케이스로 반복해서 테스트하면 더 이상 새로운 결함을 찾지 못하는 현상이다. 이를 막으려면 테스트 케이스를 주기적으로 검토하고 개선·추가해야 한다." },
        { type: "essay", q: "회귀 테스트의 정의를 서술하시오.", keys: ["수정|변경", "새로운 오류|새로운 결함|영향", "반복"], model: "오류를 제거하거나 기능을 수정·변경한 뒤, 그 변경으로 인해 기존 기능에 새로운 오류가 생기지 않았는지 이미 수행한 테스트를 반복해 확인하는 테스트이다." },
        { type: "essay", q: "통합 테스트에서 테스트 스텁과 테스트 드라이버의 차이를 서술하시오.", keys: ["하향식", "스텁|Stub", "상향식", "드라이버|Driver"], model: "테스트 스텁은 하향식 통합 테스트에서 아직 개발되지 않은 하위 모듈을 대신하는 가상의 모듈이고, 테스트 드라이버는 상향식 통합 테스트에서 하위 모듈을 호출하는 가상의 상위 모듈이다." },
        { type: "essay", q: "SQL 삽입(SQL Injection) 공격의 원리와 대응 방안을 서술하시오.", keys: ["입력", "SQL", "조작|변조|삽입", "PreparedStatement|바인딩|매개변수화", "검증|필터링"], model: "사용자 입력값에 악의적인 SQL 구문을 넣어 쿼리를 조작함으로써 인증을 우회하거나 DB 정보를 유출하는 공격이다. PreparedStatement 같은 바인딩 매개변수를 사용해 입력값이 쿼리 구조를 바꾸지 못하게 하고, 입력값을 검증·필터링해 막는다." },
        { type: "essay", q: "XSS와 CSRF의 차이를 서술하시오.", keys: ["스크립트", "브라우저", "요청 위조|위조된 요청", "의도하지 않은|의도와 무관"], model: "XSS는 웹 페이지에 악성 스크립트를 삽입해 이를 본 사용자의 브라우저에서 실행되게 하여 쿠키·세션 등을 탈취하는 공격이다. CSRF는 사용자가 자신의 의도와 무관하게 공격자가 원하는 요청(수정·삭제·등록 등)을 특정 웹 사이트에 보내게 하는 요청 위조 공격이다." },
        { type: "essay", q: "대칭키 암호와 공개키(비대칭키) 암호의 차이를 서술하시오.", keys: ["같은 키|동일한 키", "공개키", "개인키|비밀키", "속도|빠르|느리", "키 분배|키 관리|키의 수"], model: "대칭키 암호는 암호화와 복호화에 같은 키를 사용해 속도가 빠르지만 키 분배가 어렵고 사용자가 늘면 키 수가 많아진다. 공개키 암호는 공개키로 암호화하고 개인키로 복호화해 키 분배가 쉽지만 속도가 느리다." },
        { type: "essay", q: "비밀번호를 해시로 저장할 때 솔트(Salt)를 사용하는 이유를 서술하시오.", keys: ["솔트|Salt", "레인보우 테이블", "같은 비밀번호|동일한 비밀번호", "다른 해시"], model: "비밀번호에 임의의 값(솔트)을 덧붙여 해시하면 같은 비밀번호라도 서로 다른 해시값이 나온다. 그래서 미리 계산해 둔 해시표를 이용하는 레인보우 테이블 공격을 어렵게 만든다." },
        { type: "essay", q: "교착상태(Deadlock)의 발생 조건 4가지를 서술하시오.", keys: ["상호 배제", "점유와 대기", "비선점", "환형 대기|순환 대기"], model: "상호 배제(한 번에 한 프로세스만 자원 사용), 점유와 대기(자원을 가진 채 다른 자원을 기다림), 비선점(다른 프로세스의 자원을 강제로 빼앗을 수 없음), 환형 대기(프로세스들이 원형으로 서로의 자원을 기다림)의 네 조건이 모두 성립할 때 발생한다." },
        { type: "essay", q: "스래싱(Thrashing)의 개념과 해결 방법을 서술하시오.", keys: ["페이지 교체|페이지 부재", "다중 프로그래밍", "워킹 셋|Working Set", "PFF|페이지 부재 빈도"], model: "프로세스 처리 시간보다 페이지 교체(페이지 부재 처리) 시간이 더 많아져 CPU 이용률이 급격히 떨어지는 현상이다. 다중 프로그래밍 정도를 낮추거나, 워킹 셋을 유지하거나, 페이지 부재 빈도(PFF)에 따라 프레임 수를 조절해 해결한다." },
        { type: "essay", q: "TCP와 UDP의 차이를 서술하시오.", keys: ["연결형", "비연결형", "신뢰성", "흐름 제어|순서 제어|재전송", "속도|실시간"], model: "TCP는 3-way handshake로 연결을 맺는 연결형 프로토콜로 흐름 제어·순서 제어·재전송으로 신뢰성을 보장한다. UDP는 비연결형으로 신뢰성은 보장하지 않지만 헤더가 단순하고 빨라 실시간 스트리밍 등에 적합하다." },
        { type: "essay", q: "소프트웨어 형상 관리의 개념과 절차를 서술하시오.", keys: ["변경", "식별", "통제", "감사", "기록"], model: "형상 관리는 소프트웨어 개발 과정의 산출물과 그 변경 사항을 체계적으로 관리하는 활동이다. 형상 식별(관리 대상 정하고 번호 부여) → 형상 통제(변경 요청 검토·승인) → 형상 감사(변경의 정확성 검토) → 형상 기록(변경 내용 기록·보고) 순으로 진행한다." },
        { type: "essay", q: "인덱스의 장점과 단점을 서술하시오.", keys: ["검색|조회", "속도", "저장 공간|공간", "삽입|수정|삭제|갱신", "성능 저하|오버헤드"], model: "인덱스는 검색(조회) 속도를 높여 준다. 하지만 별도의 저장 공간이 필요하고, 데이터를 삽입·수정·삭제할 때마다 인덱스도 갱신해야 해서 변경 작업의 성능이 떨어질 수 있다." },
        { type: "essay", q: "뷰(View)의 장점과 단점을 각각 서술하시오.", keys: ["논리적 독립성", "보안", "ALTER|변경할 수 없", "인덱스"], model: "장점: 논리적 데이터 독립성을 제공하고, 필요한 데이터만 보여 주어 보안 관리가 쉬우며, 복잡한 질의를 단순하게 만든다. 단점: 정의를 ALTER로 변경할 수 없어 삭제 후 다시 만들어야 하고, 독립적인 인덱스를 가질 수 없으며, 뷰를 통한 삽입·수정·삭제에 제약이 있다." },
        { type: "essay", q: "오버로딩(Overloading)과 오버라이딩(Overriding)의 차이를 서술하시오.", keys: ["같은 이름", "매개변수", "상속", "재정의"], model: "오버로딩은 한 클래스 안에서 이름은 같지만 매개변수의 개수나 타입이 다른 메소드를 여러 개 정의하는 것이다. 오버라이딩은 상속 관계에서 상위 클래스의 메소드를 하위 클래스에서 같은 시그니처로 재정의하는 것이다." },
        { type: "essay", q: "애자일(Agile) 방법론의 특징을 폭포수 모델과 비교해 서술하시오.", keys: ["변화", "반복|스프린트|이터레이션", "고객", "순차|선형"], model: "폭포수 모델은 각 단계를 끝내야 다음 단계로 넘어가는 선형 순차적 방식이라 변경에 약하다. 애자일은 짧은 주기(스프린트)로 반복 개발하며 고객과 계속 소통하고 피드백을 반영해 요구사항 변화에 유연하게 대응한다." },
        { type: "essay", q: "DRM의 개념과 구성 요소 2가지 이상을 서술하시오.", keys: ["저작권", "클리어링 하우스", "패키저", "DRM 컨트롤러|보안 컨테이너"], model: "DRM은 디지털 콘텐츠의 저작권을 보호하기 위해 콘텐츠의 생성부터 유통·이용까지 권한을 관리하는 기술이다. 구성 요소로는 라이선스 발급·결제를 관리하는 클리어링 하우스, 콘텐츠를 암호화해 묶는 패키저, 이용 권한을 통제하는 DRM 컨트롤러, 보안 컨테이너 등이 있다." },
        { type: "essay", q: "클라우드 서비스 유형 IaaS, PaaS, SaaS의 차이를 서술하시오.", keys: ["인프라|서버", "플랫폼|개발 환경", "소프트웨어|애플리케이션"], model: "IaaS는 서버·스토리지·네트워크 같은 인프라를, PaaS는 애플리케이션 개발·실행에 필요한 플랫폼(개발 환경)을, SaaS는 완성된 소프트웨어(애플리케이션)를 서비스로 제공한다." },
        { type: "essay", q: "제로 트러스트(Zero Trust) 보안 모델을 서술하시오.", keys: ["신뢰하지|신뢰 없음", "검증", "내부", "최소 권한"], model: "\"절대 신뢰하지 말고 항상 검증하라\"는 원칙으로, 내부망에 있더라도 사용자와 기기를 기본적으로 신뢰하지 않고 접근할 때마다 인증·검증하며 최소 권한만 부여하는 보안 모델이다." },
        { type: "essay", q: "침입 탐지 시스템(IDS)의 오용 탐지와 이상 탐지를 비교해 서술하시오.", keys: ["시그니처|패턴", "알려진 공격", "정상", "새로운 공격|알려지지 않은"], model: "오용 탐지는 이미 알려진 공격 패턴(시그니처)과 일치하면 침입으로 판단해 오탐이 적지만 새로운 공격은 탐지하기 어렵다. 이상 탐지는 정상 행위 기준에서 벗어나는 행위를 침입으로 판단해 알려지지 않은 새로운 공격도 탐지할 수 있지만 오탐이 많을 수 있다." },
        { type: "essay", q: "2단계 커밋(2PC, Two-Phase Commit)을 서술하시오.", keys: ["분산", "준비|Prepare", "커밋|Commit", "코디네이터|조정자"], model: "분산 트랜잭션의 원자성을 보장하는 프로토콜이다. 1단계(준비)에서 코디네이터가 모든 참여 노드에 커밋할 수 있는지 묻고, 2단계(커밋)에서 모두 준비 완료라고 응답하면 커밋을, 하나라도 실패하면 모두 롤백하도록 지시한다." },
        { type: "essay", q: "프로세스와 스레드의 차이를 자원 사용 관점에서 서술하시오.", keys: ["실행 중인 프로그램", "실행 단위|실행 흐름", "공유", "독립|별도"], model: "프로세스는 실행 중인 프로그램으로, 운영체제로부터 독립된 메모리 공간과 자원을 할당받는다. 스레드는 프로세스 안의 실행 단위로, 같은 프로세스의 스레드끼리 코드·데이터·힙 영역과 자원을 공유하고 스택과 레지스터만 별도로 가진다. 그래서 스레드는 생성과 문맥 교환 비용이 적지만 공유 자원에 대한 동기화가 필요하다." },
        { type: "essay", q: "가상 머신(VM)과 컨테이너의 차이를 운영체제 관점에서 서술하시오.", keys: ["하이퍼바이저", "게스트 운영체제|게스트 OS", "커널", "공유", "가볍|빠르|빠른"], model: "가상 머신은 하이퍼바이저 위에서 게스트 운영체제 전체를 실행해 격리 수준이 높지만 무겁고 시작이 느리다. 컨테이너는 호스트 운영체제의 커널을 공유하면서 애플리케이션과 필요한 라이브러리만 격리해 실행하므로 가볍고 시작이 빠르다." }
      ] },
    { no: 4, title: '운영체제·네트워크 계산', topics: ['페이지 교체 계산', 'CPU 스케줄링 계산', '서브넷 계산', '권한과 운영체제 용어'],
      lead: '페이지 교체 부재 횟수, 스케줄링 대기·반환 시간, 서브넷 주소, chmod 권한처럼 직접 계산해 답을 쓰는 문제와 운영체제 용어를 연습합니다.',
      html: R`
<h2>페이지 교체 계산</h2>
<p>프레임 3개, 참조 순서 2 3 2 1 5 2 4 5 3 2 5 2일 때 부재 횟수(빈 프레임을 채울 때도 부재로 셈):</p>
<table>
<tr><th>방식</th><th>내보낼 페이지</th><th>부재</th></tr>
<tr><td>FIFO</td><td>가장 먼저 들어온 것</td><td>9</td></tr>
<tr><td>LRU</td><td>가장 오래 쓰지 않은 것</td><td>7</td></tr>
<tr><td>OPT</td><td>앞으로 가장 오래 쓰지 않을 것</td><td>6</td></tr>
</table>
<div class="trap"><strong>풀이 요령</strong>표로 참조마다 프레임 상태를 적고, 부재일 때만 표시합니다. FIFO는 들어온 순서, LRU는 마지막으로 쓴 시각을 따로 적어 두면 틀리지 않습니다. FIFO만 프레임을 늘렸는데 부재가 늘 수 있습니다(벨레이디의 모순).</div>

<h2>CPU 스케줄링 계산</h2>
<ul>
<li>반환 시간 = 끝난 시각 − 도착 시각, 대기 시간 = 반환 시간 − 실행 시간</li>
<li>SJF(비선점): 실행 중이던 것이 끝난 뒤, 와 있는 것 중 실행 시간이 가장 짧은 것</li>
<li>SRT(선점): 새 프로세스가 오면 남은 시간을 비교해 더 짧으면 CPU를 빼앗음</li>
<li>HRN: 우선순위 = (대기 시간 + 서비스 시간) / 서비스 시간, 클수록 먼저</li>
<li>라운드 로빈: 할당량만큼 돌고 줄 뒤로. 새로 온 프로세스와 같은 시각이면 문제의 규칙을 확인</li>
</ul>

<h2>서브넷 계산</h2>
<table>
<tr><th>CIDR</th><th>마지막 옥텟 마스크</th><th>블록 크기</th><th>호스트 수</th></tr>
<tr><td>/24</td><td>0</td><td>256</td><td>254</td></tr>
<tr><td>/25</td><td>128</td><td>128</td><td>126</td></tr>
<tr><td>/26</td><td>192</td><td>64</td><td>62</td></tr>
<tr><td>/27</td><td>224</td><td>32</td><td>30</td></tr>
<tr><td>/28</td><td>240</td><td>16</td><td>14</td></tr>
<tr><td>/29</td><td>248</td><td>8</td><td>6</td></tr>
<tr><td>/30</td><td>252</td><td>4</td><td>2</td></tr>
</table>
<p>호스트 수 = 2<sup>호스트 비트</sup> − 2(네트워크 주소와 브로드캐스트 주소 제외). 주소가 속한 블록의 첫 주소가 네트워크 주소, 마지막 주소가 브로드캐스트 주소입니다. 자세한 설명은 <a href="#/p/s3-3-2">3.3.2</a>.</p>

<h2>권한과 운영체제 용어</h2>
<ul>
<li>chmod 숫자: r = 4, w = 2, x = 1을 소유자·그룹·그 밖 순서로 더함(rwxr-x--x = 751). umask는 뺄 권한(파일 666 − 022 = 644, 디렉터리 777 − 022 = 755)</li>
<li>교착상태 네 조건: 상호 배제, 점유와 대기, 비선점, 환형 대기</li>
<li>프로세스 상태: 준비 → (디스패치) 실행 → (타이머 런아웃) 준비, 실행 → (입출력) 대기 → (웨이크 업) 준비. 바꿀 때 PCB에 저장하고 불러오는 것이 문맥 교환</li>
<li>스래싱, 워킹 셋, 구역성(시간·공간), 세마포어(P·V), 모니터</li>
</ul>
<p>자세한 설명은 <a href="#/p/s3-3-1">3.3.1</a>.</p>
`,
      quiz: [
        { type: 'short', q: "페이지 프레임 3개로 다음 순서로 페이지를 참조한다. FIFO 교체 방식을 쓸 때 페이지 부재는 몇 번 일어나는가?<br>참조 순서: 2 3 2 1 5 2 4 5 3 2 5 2, 프레임 3개, 처음에는 모두 비어 있음", ans: ["9", "9번", "9회"], e: "FIFO는 가장 먼저 들어온 페이지를 내보냅니다. 2·3·1을 채우는 3번, 5(2를 내보냄)·2(3)·4(1)·3(5)·5(2)·2(4)에서 6번, 모두 9번입니다. 처음 빈 프레임을 채울 때도 부재로 셉니다." },
        { type: 'short', q: "페이지 프레임 3개로 다음 순서로 페이지를 참조한다. LRU 교체 방식을 쓸 때 페이지 부재는 몇 번 일어나는가?<br>참조 순서: 2 3 2 1 5 2 4 5 3 2 5 2, 프레임 3개, 처음에는 모두 비어 있음", ans: ["7", "7번", "7회"], e: "LRU는 가장 오랫동안 쓰지 않은 페이지를 내보냅니다. 2·3·1을 채우는 3번, 5(3을 내보냄, 2는 방금 썼음)·4(1)·3(2)·2(4)에서 4번, 모두 7번입니다. 같은 순서라도 FIFO보다 2번 적습니다." },
        { type: 'short', q: "페이지 프레임 3개로 다음 순서로 페이지를 참조한다. 앞으로 가장 오랫동안 쓰지 않을 페이지를 내보내는 OPT(최적) 교체 방식을 쓸 때 페이지 부재는 몇 번 일어나는가?<br>참조 순서: 2 3 2 1 5 2 4 5 3 2 5 2, 프레임 3개, 처음에는 모두 비어 있음", ans: ["6", "6번", "6회"], e: "OPT는 앞으로의 참조를 보고 가장 늦게(또는 다시는) 쓸 페이지를 내보냅니다. 2·3·1을 채우는 3번, 5(다시 안 쓰는 1을 내보냄)·4(가장 늦게 쓰는 2)·2(다시 안 쓰는 4)에서 3번, 모두 6번입니다. 부재가 가장 적지만 미래를 알아야 해서 실제로는 쓸 수 없고 비교 기준으로 씁니다." },
        { type: 'short', q: "FIFO 교체 방식에서 프레임 수를 3개에서 4개로 늘렸는데 페이지 부재가 9번에서 10번으로 오히려 늘었다(참조 순서 1 2 3 4 1 2 5 1 2 3 4 5). 이 현상을 무엇이라 하는가?", ans: ["벨레이디의 모순", "벨레이디 모순", "Belady's Anomaly", "벨레이디의 이상", "Belady 모순", "벨라디의 모순"], e: "프레임을 늘리면 보통 부재가 줄지만, FIFO에서는 거꾸로 늘 수 있는데 이를 벨레이디의 모순(Belady's Anomaly)이라 합니다. LRU와 OPT에서는 생기지 않습니다." },
        { type: 'short', q: "다음 프로세스를 비선점 SJF로 스케줄링할 때 평균 대기 시간은? (도착 시간, 실행 시간) P1(0, 8), P2(1, 4), P3(2, 9), P4(3, 5)", ans: ["7.75", "7.75초", "7.75ms"], e: "비선점이라 0초에 혼자 와 있던 P1이 8초까지 실행합니다. 그다음 와 있는 것 중 짧은 순서로 P2(8~12), P4(12~17), P3(17~26). 대기 시간 = 시작 시각 − 도착 시각으로 P1 0, P2 7, P4 9, P3 15, 평균 31 / 4 = 7.75입니다." },
        { type: 'short', q: "같은 프로세스 P1(0, 8), P2(1, 4), P3(2, 9), P4(3, 5)를 남은 실행 시간이 가장 짧은 프로세스가 CPU를 빼앗는 선점 방식(SRT)으로 스케줄링할 때 평균 대기 시간은? (도착 시간, 실행 시간)", ans: ["6.5", "6.5초", "6.50"], e: "1초에 P2(4)가 오면 P1의 남은 시간 7보다 짧아 CPU를 빼앗습니다. P1(0~1), P2(1~5), P4(5~10), P1(10~17), P3(17~26). 대기 시간 = 끝난 시각 − 도착 − 실행으로 P1 9, P2 0, P4 2, P3 15, 평균 26 / 4 = 6.5입니다. 비선점 SJF(7.75)보다 짧습니다." },
        { type: 'short', q: "HRN 스케줄링에서 다음 중 가장 먼저 실행되는 프로세스는? (대기 시간, 서비스 시간) A(5, 5), B(10, 20), C(6, 2), D(8, 4)", ans: ["C"], e: "HRN의 우선순위 = (대기 시간 + 서비스 시간) / 서비스 시간이고 클수록 먼저입니다. A 10/5 = 2, B 30/20 = 1.5, C 8/2 = 4, D 12/4 = 3이라 C입니다. 오래 기다린 프로세스의 우선순위가 올라가 SJF의 기아 현상을 줄입니다." },
        { type: 'short', q: "시간 할당량이 3인 라운드 로빈으로 다음 프로세스를 스케줄링할 때 평균 반환 시간은? (도착 시간, 실행 시간) P1(0, 5), P2(1, 3), P3(2, 1). 새로 도착한 프로세스는 할당량을 다 쓴 프로세스보다 먼저 줄을 선다. (소수 셋째 자리에서 반올림해 둘째 자리까지)", ans: ["6.33"], e: "P1(0~3) 동안 P2, P3가 도착해 줄은 P2, P3, P1입니다. P2(3~6, 끝), P3(6~7, 끝), P1(7~9, 끝). 반환 시간 = 끝난 시각 − 도착 시각으로 P1 9, P2 5, P3 5, 평균 19 / 3 ≈ 6.33입니다." },
        { type: 'short', q: "192.168.10.0/26 네트워크에서 호스트에 줄 수 있는 IP 주소는 몇 개인가?", ans: ["62", "62개"], e: "/26이면 32 − 26 = 6비트가 호스트 부분이라 2⁶ = 64개 주소가 있습니다. 그중 맨 앞 네트워크 주소와 맨 뒤 브로드캐스트 주소는 호스트에 줄 수 없어 64 − 2 = 62개입니다." },
        { type: 'short', q: "IP 주소 200.1.1.130/27이 속한 네트워크의 브로드캐스트 주소는?", ans: ["200.1.1.159"], e: "/27은 마지막 옥텟의 앞 3비트가 네트워크라 32개씩 나뉩니다(0, 32, 64, 96, 128, 160 …). 130은 128~159 블록이라 네트워크 주소는 200.1.1.128, 브로드캐스트 주소는 블록의 마지막인 200.1.1.159입니다." },
        { type: 'short', q: "CIDR 표기 /28에 해당하는 서브넷 마스크를 점으로 구분한 10진수로 쓰시오.", ans: ["255.255.255.240"], e: "/28은 앞 28비트가 1입니다. 앞 세 옥텟은 255, 마지막 옥텟은 1111 0000(2) = 128 + 64 + 32 + 16 = 240이라 255.255.255.240입니다. 호스트 비트 4개로 블록 크기는 16입니다." },
        { type: 'short', q: "192.168.1.0/24를 같은 크기의 서브넷 4개로 나눌 때, 세 번째 서브넷의 브로드캐스트 주소는?", ans: ["192.168.1.191"], e: "4개로 나누려면 2비트를 빌려 /26이 되고 블록 크기는 256 / 4 = 64입니다. 서브넷은 0~63, 64~127, 128~191, 192~255이고 세 번째의 브로드캐스트 주소는 192.168.1.191입니다." },
        { type: 'short', q: "리눅스에서 소유자는 읽기·쓰기·실행, 그룹은 읽기·실행, 그 밖의 사용자는 실행만 할 수 있도록(rwxr-x--x) 권한을 바꾸는 명령의 숫자를 쓰시오. chmod (  ①  ) file", ans: ["751"], e: "r = 4, w = 2, x = 1을 자리마다 더합니다. 소유자 rwx = 7, 그룹 r-x = 5, 그 밖 --x = 1이라 751입니다. 기호로는 chmod u=rwx,g=rx,o=x file입니다." },
        { type: 'short', q: "umask가 022일 때 새로 만든 일반 파일의 권한을 숫자로 쓰시오. (일반 파일의 기본 권한은 666)", ans: ["644"], e: "umask는 기본 권한에서 뺄 권한입니다. 일반 파일은 666에서 022를 빼 644(rw-r--r--)이고, 디렉터리는 777에서 빼 755입니다. 파일은 기본으로 실행 권한을 주지 않습니다." },
        { type: 'short', q: "교착상태의 필요 조건 가운데, 프로세스가 자원을 하나 이상 가진 채로 다른 프로세스가 가진 자원을 기다리는 조건은?", ans: ["점유와 대기", "점유 대기", "Hold and Wait", "점유와대기", "보유와 대기"], e: "교착상태의 네 조건은 상호 배제, 점유와 대기, 비선점, 환형 대기이고 넷이 모두 성립해야 생깁니다. 하나라도 깨면 예방되며, 은행원 알고리즘은 안전 상태일 때만 자원을 주어 회피하는 방법입니다." },
        { type: 'short', q: "프로세스가 실행하는 시간보다 페이지 교체에 쓰는 시간이 더 많아져 CPU 이용률이 급격히 떨어지는 현상은?", ans: ["스래싱", "Thrashing", "쓰레싱"], e: "다중 프로그래밍 정도가 지나치게 높아 페이지 부재가 끊임없이 일어나는 것이 스래싱입니다. 자주 쓰는 페이지 묶음을 메모리에 두는 워킹 셋, 부재 빈도(PFF)로 프레임 수를 조절해 막습니다." },
        { type: 'short', q: "CPU가 실행 중인 프로세스를 바꿀 때, 지금 프로세스의 상태를 PCB에 저장하고 다음 프로세스의 상태를 PCB에서 불러오는 과정은?", ans: ["문맥 교환", "Context Switching", "문맥교환", "컨텍스트 스위칭", "Context Switch"], e: "문맥 교환(Context Switching)은 레지스터·프로그램 카운터 같은 실행 상태를 PCB에 저장하고 불러오는 일입니다. 이 시간에는 실제 작업을 하지 못하므로 잦으면 오버헤드가 커집니다(라운드 로빈의 할당량이 너무 작을 때)." },
        { type: 'short', q: "다익스트라가 제안한 상호 배제 기법으로, 정수 변수와 P(대기) 연산·V(신호) 연산으로 공유 자원에 들어가는 프로세스 수를 제한하는 것은?", ans: ["세마포어", "Semaphore", "세마포"], e: "세마포어 S에서 P 연산은 S를 1 줄이고(0보다 작아지면 기다림), V 연산은 1 늘려 기다리는 프로세스를 깨웁니다. 0과 1만 쓰면 이진 세마포어로 상호 배제가 됩니다. 공유 자원과 연산을 하나의 모듈로 묶은 것은 모니터입니다." },
        { type: 'short', q: "프로세스가 실행되는 동안 일부 페이지만 집중적으로 참조하는 성질로, 시간적·공간적 성질로 나뉘며 워킹 셋과 캐시의 근거가 되는 것은?", ans: ["구역성", "지역성", "Locality", "참조 지역성", "국부성"], e: "구역성(지역성, Locality)에는 최근 참조한 곳을 곧 다시 참조하는 시간 구역성(반복문, 스택)과, 참조한 곳 근처를 참조하는 공간 구역성(배열 순회, 순차 코드)이 있습니다. 캐시와 워킹 셋이 이 성질을 이용합니다." },
        { type: 'short', q: "프로세스의 상태 가운데, 실행에 필요한 자원을 모두 갖추고 CPU만 배정받기를 기다리는 상태는?", ans: ["준비", "준비 상태", "Ready", "레디"], e: "생성 → 준비(Ready) → 실행(Running)으로 가고, 입출력 등을 기다리면 대기(Blocked, Waiting)가 됩니다. 디스패치는 준비 → 실행, 할당 시간이 끝나면(타이머 런아웃) 실행 → 준비, 입출력이 끝나면(웨이크 업) 대기 → 준비입니다." }
      ] }
  ] }
  ]
});
