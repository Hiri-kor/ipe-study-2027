IPE.add({
  id: 's3', no: 3, kind: 'written', title: '프로그래밍 언어 활용',
  desc: '서버 프로그램·배치, C/Java/Python 문법, 자료구조, 운영체제, 네트워크, 개발환경',
  majors: [
  // ============================================================ 1. 서버프로그램 구현
  { no: 1, title: '서버프로그램 구현', subs: [
    { no: 1, title: '개발환경 구축', topics: ['개발환경 구축', '서버 개발 프레임워크'],
      lead: '개발에 필요한 하드웨어·소프트웨어 환경과 서버 개발 프레임워크(Spring, Django 등)를 정리합니다.',
      html: R`
<h2>개발환경 구축</h2>
<p>개발환경 구축은 응용 소프트웨어 개발을 위해 개발 프로젝트를 이해하고 소프트웨어 및 하드웨어 장비를 구축하는 것입니다.</p>
<h3>하드웨어 환경</h3>
<table>
<tr><th>구분</th><th>설명</th></tr>
<tr><td>클라이언트</td><td>서버와 통신하는 PC, 스마트폰 등. 웹 브라우저 또는 클라이언트 프로그램</td></tr>
<tr><td><mark>웹 서버</mark>(Web Server)</td><td>클라이언트로부터 직접 요청을 받아 처리. 저용량의 <b>정적 파일</b>(HTML, CSS, 이미지) 제공 — Apache HTTP Server, Nginx, IIS, GWS</td></tr>
<tr><td><mark>웹 애플리케이션 서버</mark>(WAS)</td><td>사용자에게 <b>동적 서비스</b> 제공, 웹 서버와 DB 서버 또는 웹 서버와 파일 서버 사이에서 인터페이스 역할 — Tomcat, Undertow, JEUS, WebLogic, WebSphere</td></tr>
<tr><td><mark>데이터베이스 서버</mark>(DB Server)</td><td>DB와 이를 관리하는 DBMS 운영 — MySQL, Oracle, MS-SQL, PostgreSQL</td></tr>
<tr><td>파일 서버</td><td>DB에 저장하기에는 비효율적이거나 서비스 제공을 목적으로 유지하는 파일들을 저장 — AWS S3</td></tr>
</table>
<p>서버는 쓰임에 따라 <b>개발 서버</b>(개발자가 만들고 고치는 곳) → <b>테스트 서버</b>(기능 검증) → <mark>스테이징 서버</mark>(운영에 배포하기 직전, 운영과 거의 같은 환경에서 최종 점검) → <b>운영 서버</b>(실제 사용자가 쓰는 곳)로 나누어 둡니다.</p>
<h3>소프트웨어 환경</h3>
<ul>
<li><b>시스템 소프트웨어</b>: 운영체제(Windows, Linux, UNIX), 웹 서버·WAS 운영 소프트웨어, DBMS</li>
<li><b>개발 소프트웨어</b>:
  <ul>
  <li>요구사항 관리 도구: JFeature, JRequire, Trac, Redmine, OSRMT</li>
  <li>설계/모델링 도구: ArgoUML, DB Designer, StarUML</li>
  <li>구현 도구: Eclipse, IntelliJ IDEA, Visual Studio, NetBeans, Node.js</li>
  <li>테스트 도구: JUnit, CppUnit, JMeter, SpringTest</li>
  <li>형상 관리 도구: Git, CVS, Subversion, Mercurial</li>
  <li>빌드 도구: Ant, Maven, Gradle, Jenkins</li>
  </ul></li>
</ul>
<h3>웹 서버 기능</h3>
<p>HTTP/HTTPS 지원, 통신 기록(Communication Log), 정적 파일 관리, 대역폭 제한(Bandwidth Throttling), 가상 호스팅(Virtual Hosting: 하나의 서버로 여러 도메인 이름 연결), 인증(Authentication).</p>
<div class="trap"><strong>웹 서버 vs WAS</strong><b>웹 서버</b>(Apache, Nginx)는 HTML·이미지 같은 <b>정적</b> 파일을, <b>WAS</b>(Tomcat, JEUS, WebLogic)는 프로그램을 실행해 만든 <b>동적</b> 결과를 제공합니다.</div>

<h2>서버 개발 프레임워크</h2>
<p>서버 개발 프레임워크는 서버 프로그램 개발 시 다양한 네트워크 설정, 요청 및 응답 처리, 아키텍처 모델 구현 등을 손쉽게 처리할 수 있도록 클래스나 인터페이스를 제공하는 소프트웨어입니다. 대부분 <b>MVC 패턴</b>을 기반으로 합니다.</p>
<table>
<tr><th>프레임워크</th><th>언어</th><th>설명</th></tr>
<tr><td><mark>Spring</mark></td><td>Java</td><td>JAVA 기반. 동적인 웹 사이트 개발. 전자정부 표준 프레임워크의 기반 기술. DI(의존성 주입), AOP(관점 지향 프로그래밍)</td></tr>
<tr><td><mark>Node.js</mark></td><td>JavaScript</td><td>JavaScript 기반. 실시간으로 입출력이 빈번한 애플리케이션에 적합. 비동기·이벤트 기반, 단일 스레드 (Express.js)</td></tr>
<tr><td><mark>Django</mark></td><td>Python</td><td>Python 기반. 컴포넌트의 재사용과 플러그인화를 강조해 신속한 개발 지원 (MTV 패턴)</td></tr>
<tr><td><mark>Codeigniter</mark></td><td>PHP</td><td>PHP 기반. 인터페이스가 간편하며 서버 자원을 적게 사용</td></tr>
<tr><td><mark>Ruby on Rails</mark></td><td>Ruby</td><td>Ruby 기반. 테스트를 위한 웹 서버 지원, 데이터베이스 작업 단순화, 자동화로 개발 시간 단축</td></tr>
<tr><td>Flask, FastAPI</td><td>Python</td><td>경량 마이크로 프레임워크 / 비동기 API</td></tr>
</table>
<h3>프레임워크 특성 (재확인)</h3>
<p>모듈화, 재사용성, 확장성, 제어의 역흐름(IoC). (1과목 1.5.2 소프트웨어 개발 프레임워크 참고)</p>
<h3>Spring 핵심 개념</h3>
<ul>
<li><b>DI</b>(Dependency Injection, 의존성 주입): 객체가 필요로 하는 의존 객체를 외부(컨테이너)에서 주입</li>
<li><b>AOP</b>(Aspect Oriented Programming): 로깅·트랜잭션·보안처럼 여러 곳에 흩어진 공통 관심사를 분리</li>
<li><b>POJO</b>: 특정 프레임워크에 종속되지 않은 평범한 자바 객체</li>
</ul>
<div class="memo"><strong>프레임워크와 언어</strong><b>Spring</b>=Java / <b>Django</b>=Python / <b>Ruby on Rails</b>=Ruby / <b>Laravel</b>=PHP / <b>Node.js(Express)</b>=JavaScript. Spring의 <b>DI</b>는 필요한 객체를 밖에서 넣어 주는 것, <b>AOP</b>는 로깅·보안처럼 여러 곳에 쓰는 기능을 따로 떼어 내는 것입니다.</div>
`,
      quiz: [
        { q: '사용자의 요청에 따라 프로그램을 실행하고 DB를 조회해, 그때그때 다른 결과를 만들어 주는 서버는?', o: ['웹 서버', 'WAS', '파일 서버', 'DNS 서버'], a: 1, e: "WAS(Tomcat, JEUS 등)는 프로그램을 실행해 DB를 조회하고 동적인 결과를 만듭니다. 웹 서버는 HTML이나 이미지 같은 정적 파일을, 파일 서버는 파일을, DNS 서버는 도메인의 IP 주소를 제공합니다." },
        { q: '다음 중 웹 서버가 아닌 것은?', o: ['Apache HTTP Server', 'Nginx', 'IIS', 'JEUS'], a: 3, e: 'JEUS는 Java 애플리케이션을 실행하는 WAS입니다. Apache HTTP Server, Nginx, IIS는 HTML·이미지 같은 정적 파일을 내려 주는 웹 서버입니다.' },
        { q: 'Python 기반으로 컴포넌트의 재사용과 플러그인화를 강조해 신속한 개발이 가능하도록 지원하는 프레임워크는?', o: ['Spring', 'Django', 'Codeigniter', 'Node.js'], a: 1, e: 'Python 기반이면 Django입니다. Spring은 Java, Codeigniter는 PHP 프레임워크이고, Node.js는 JavaScript 실행 환경입니다.' },
        { q: '서버 개발 프레임워크에 대한 설명으로 틀린 것은?', o: ['대부분 MVC 패턴을 기반으로 한다.', '서버 프로그램 개발 시 요청·응답 처리를 쉽게 해 준다.', 'Spring은 PHP 기반 프레임워크이다.', 'Node.js는 JavaScript 기반이다.'], a: 2, e: 'Spring은 Java 기반, Codeigniter가 PHP 기반입니다. 나머지 셋은 서버 개발 프레임워크에 대한 바른 설명입니다.' },
        { q: '웹 서버의 기능 중 하나의 서버로 여러 개의 도메인 이름을 연결하는 기능은?', o: ['대역폭 제한', '가상 호스팅', '통신 기록', '인증'], a: 1, e: "가상 호스팅(Virtual Hosting)은 서버 한 대로 여러 도메인의 사이트를 운영하게 합니다. 대역폭 제한은 네트워크 사용량 조절, 통신 기록은 로그 저장, 인증은 사용자 확인 기능입니다." },
        { q: "다음 중 WAS(Web Application Server)가 아닌 것은?", o: ["Tomcat", "WebLogic", "JEUS", "Nginx"], a: 3, e: "Nginx는 정적 파일을 처리하고 요청을 나눠 주는 웹 서버입니다. Tomcat, WebLogic, JEUS는 서블릿·JSP 같은 동적 처리를 실행하는 WAS입니다." },
        { q: "Node.js에 대한 설명으로 옳은 것은?", o: ["서버에서 JavaScript를 실행하는 런타임이다.", "Java 기반의 서버 개발용 프레임워크이다.", "PHP 기반의 서버 개발용 프레임워크이다.", "Python 기반의 서버 개발용 프레임워크이다."], a: 0, e: "Express는 Node.js 기반 웹 프레임워크입니다. Node.js는 비동기 이벤트 방식으로 동작해 동시에 들어오는 많은 요청을 처리하기 좋습니다." },
        { q: "웹 서버의 기능 중 서버와 클라이언트 간 데이터 전송 속도를 제한하는 기능은?", o: ["대역폭 제한", "인증", "가상 호스팅", "통신 기록"], a: 0, e: "웹 서버 기능: HTTP 처리, 통신 기록, 가상 호스팅, 인증, 대역폭 제한 등." },
        { q: "Ruby 기반의 서버 개발 프레임워크는?", o: ["Spring", "Django", "Rails", "Express"], a: 2, e: "Ruby 기반 프레임워크는 Ruby on Rails(줄여서 Rails)입니다. Django는 Python, Spring은 Java, Express는 Node.js 기반입니다." },
        { q: "소스 코드의 변경 이력을 관리하는 형상(버전) 관리 도구가 아닌 것은?", o: ["JUnit", "CVS", "SVN", "Git"], a: 0, e: "JUnit은 Java 단위 테스트 프레임워크입니다. Git·SVN·CVS는 버전 관리 도구입니다." },
        { q: "Groovy 기반 DSL로 빌드 스크립트를 작성하며 안드로이드의 기본 빌드 도구로 쓰이는 것은?", o: ["Ant", "Make", "Gradle", "Maven"], a: 2, e: "Gradle은 Groovy(또는 Kotlin) 스크립트로 빌드를 정의합니다. Maven은 XML(pom.xml), Ant는 XML(build.xml). Make는 Makefile에 규칙을 적으며 주로 C·C++ 프로그램을 빌드할 때 씁니다." },
        { q: "XML 형식의 POM(Project Object Model) 파일로 라이브러리 의존성과 빌드 과정을 관리하는 Java 빌드 도구는?", o: ["Gradle", "Maven", "npm", "Jenkins"], a: 1, e: "Maven은 pom.xml에 의존성을 선언하면 저장소에서 자동으로 내려받습니다. Gradle은 Groovy나 Kotlin 스크립트로 빌드를 적고, npm은 Node.js의 패키지 관리자, Jenkins는 빌드와 배포를 자동으로 실행하는 CI 도구입니다." },
        { q: "개발자가 코드를 올릴 때마다 자동으로 빌드·테스트해 통합하는 지속적 통합(CI) 도구는?", o: ["Jenkins", "Maven", "Eclipse", "Redmine"], a: 0, e: "Jenkins는 Java 기반 CI/CD 도구입니다. Eclipse는 IDE, Redmine은 프로젝트·이슈 관리 도구입니다. Maven은 통합 과정에서 불러 쓰는 빌드 도구입니다." },
        { q: "Node.js 위에서 동작하는 JavaScript 기반 웹 서버 프레임워크는?", o: ["Express", "Laravel", "Spring", "Django"], a: 0, e: "Express(Node.js), Django(Python), Spring(Java), Laravel(PHP)." },
        { q: "개발 환경 구축 시 하드웨어 환경(서버 구성)에 해당하지 않는 것은?", o: ["컴파일러", "웹 서버", "DB 서버", "WAS"], a: 0, e: "하드웨어 환경은 클라이언트와 서버(웹 서버, WAS, DB 서버, 파일 서버)로 구성됩니다. 컴파일러는 소프트웨어 환경입니다." },
        { q: "Python 기반의 가벼운 마이크로 웹 프레임워크로, 필요한 기능만 골라 확장해 쓰는 것은?", o: ["Flask", "Laravel", "Spring", "Express"], a: 0, e: "Flask입니다. 같은 Python 기반인 Django는 관리자 화면, ORM 등 많은 기능을 기본으로 제공합니다. Laravel은 PHP, Spring은 Java, Express는 Node.js 기반입니다." },
        { q: "Spring 프레임워크에서 객체가 사용할 다른 객체를 직접 만들지 않고 컨테이너가 외부에서 넣어 주는 것은?", o: ["객체 관계 매핑(ORM)", "가비지 컬렉션(GC)", "의존성 주입(DI)", "메소드 오버로딩"], a: 2, e: "DI(Dependency Injection)는 제어의 역흐름(IoC)을 구현하는 방법으로, 객체 사이의 결합도를 낮춥니다. ORM은 객체와 테이블을 연결하고, 가비지 컬렉션은 쓰지 않는 객체의 메모리를 회수하며, 오버로딩은 이름이 같은 메소드를 매개변수만 달리해 여러 개 만드는 것입니다." },
        { q: "다음 중 PHP 기반의 서버 개발 프레임워크는?", o: ["Django", "Laravel", "Ruby on Rails", "Spring"], a: 1, e: "Laravel, CodeIgniter가 PHP 기반입니다. Django는 Python, Ruby on Rails는 Ruby, Spring은 Java 기반입니다." },
        { q: "클라이언트의 요청을 대신 받아 내부의 웹 서버나 WAS로 전달하고, 내부 서버를 외부에 드러내지 않는 서버는?", o: ["DHCP 서버", "리버스 프록시", "DNS 서버", "메일 서버"], a: 1, e: "리버스 프록시는 부하 분산, 캐싱, SSL 처리도 맡을 수 있으며 Nginx가 대표적입니다. 포워드 프록시는 내부 사용자를 대신해 외부에 접속합니다. DHCP 서버는 IP 주소를 자동으로 나누어 주고, DNS 서버는 도메인 이름을 IP 주소로 바꿉니다." },
        { q: "운영 서버에 배포하기 직전에, 운영과 거의 같은 환경에서 최종 점검을 하는 서버는?", o: ["형상 관리 서버", "로컬 개발 환경", "스테이징 서버", "파일 서버"], a: 2, e: "보통 로컬 → 개발 서버 → 스테이징 서버 → 운영 서버 순으로 배포합니다. 형상 관리 서버는 소스의 변경 이력을, 파일 서버는 함께 쓰는 파일을 보관합니다." },
        { q: "서버 환경에 대한 설명으로 옳지 않은 것은?", o: ["웹 서버는 HTML이나 이미지 같은 정적 파일을 제공한다.", "WAS는 프로그램을 실행해 동적인 결과를 만든다.", "스테이징 서버는 배포 직전에 최종 점검을 하는 곳이다.", "개발 서버는 일반 사용자가 실제로 쓰는 서버이다."], a: 3, e: "일반 사용자가 실제로 쓰는 것은 운영 서버입니다. 개발 서버는 개발자가 만들고 고치는 곳이며, 개발, 테스트, 스테이징, 운영 서버의 순서로 거쳐 배포합니다." },
        { q: "웹 서버와 WAS에 대한 설명으로 옳은 것을 모두 고른 것은?<ul class=\"sts\"><li>ㄱ. 가상 호스팅은 서버 여러 대를 하나로 합치는 기능이다.</li><li>ㄴ. Tomcat과 JEUS는 WAS이다.</li><li>ㄷ. 웹 서버는 DB에 직접 접속해 동적인 결과를 만든다.</li><li>ㄹ. Apache와 Nginx는 웹 서버이다.</li></ul>", o: ["ㄱ, ㄴ", "ㄱ, ㄹ", "ㄴ, ㄷ", "ㄴ, ㄹ"], a: 3, e: "프로그램을 실행해 DB의 데이터로 동적인 결과를 만드는 것은 WAS입니다. 가상 호스팅은 서버 한 대로 여러 도메인 이름의 사이트를 운영하는 기능입니다." },
        { q: "다음은 웹 개발 환경에 대한 설명이다. ㉠, ㉡에 들어갈 말로 옳은 것은?<p class=\"fill\">프로그램을 실행해 그때그때 다른 결과를 만들어 내는 Tomcat은 <b>㉠</b>이고, 로깅처럼 여러 곳에서 쓰는 기능을 따로 떼어 내는 Spring의 특징은 <b>㉡</b>이다.</p>", o: ["㉠ WAS, ㉡ AOP", "㉠ WAS, ㉡ DI", "㉠ 웹 서버, ㉡ AOP", "㉠ 웹 서버, ㉡ DI"], a: 0, e: "WAS는 동적인 결과를, 웹 서버(Apache, Nginx)는 HTML이나 이미지 같은 정적 파일을 제공합니다. AOP는 공통 관심사를 분리하는 것이고, DI는 필요한 객체를 밖에서 넣어 주는 것입니다." }
      ] },
    { no: 2, title: '서버 프로그램 구현', topics: ['보안 취약성 식별', 'API'],
      lead: '서버 프로그램의 공통 모듈과 업무 로직, 보안 취약점(시큐어 코딩), API(REST 등)를 정리합니다.',
      html: R`
<h2>보안 취약성 식별</h2>
<p>보안 취약성은 정보 시스템에 불법적인 사용이 가능한 위협이 될 수 있는 프로그램상의 결함입니다. 서버 프로그램 구현 시 보안 취약성을 식별하고 <b>시큐어 코딩</b>으로 제거합니다. (상세한 시큐어 코딩 가이드는 4과목 4.2 소프트웨어 개발 보안 구축 참고)</p>
<h3>주요 보안 취약점</h3>
<table>
<tr><th>취약점</th><th>설명</th></tr>
<tr><td>메모리 버퍼 오버플로</td><td>연속된 메모리 공간을 사용하는 프로그램에서 할당된 메모리의 범위를 넘어선 위치에서 자료를 읽거나 쓰려고 할 때 발생. 프로그램 오동작, 악의적 코드 실행</td></tr>
<tr><td>허용되지 않는 서비스 접근</td><td>네트워크 장비가 기본 설정 상태로 서비스 포트가 열려 있어 인증 없이 접근</td></tr>
<tr><td>검증되지 않은 입력 값</td><td>입력값 검증 없이 처리하면 SQL 삽입, XSS 등 공격에 노출</td></tr>
<tr><td>보안 기능 결함</td><td>인증·접근 제어·암호화 미흡</td></tr>
<tr><td>스레드 결함</td><td>동시 접근 시 경쟁 조건(Race Condition)</td></tr>
</table>
<h3>서버 프로그램 구현 요소</h3>
<ul>
<li><b>공통 모듈</b>: 여러 프로그램에서 공통으로 사용(날짜 처리, 로그인, 메시지 처리). 재사용성 향상</li>
<li><b>업무 프로그램</b>: 구현할 업무에 맞게 DTO(VO), DAO, Service, Controller로 계층화
  <ul>
  <li><mark>DTO</mark>(Data Transfer Object): 프로세스 간 데이터 전달용 객체(로직 없이 getter/setter)</li>
  <li><mark>VO</mark>(Value Object): 값 자체를 표현하는 <b>읽기 전용</b> 객체</li>
  <li><mark>DAO</mark>(Data Access Object): 데이터베이스에 접근해 데이터를 조회·조작하는 객체</li>
  <li><b>Service</b>: 비즈니스 로직 처리</li>
  <li><b>Controller</b>: 사용자 요청을 받아 Service 호출 후 결과를 View로 전달</li>
  </ul></li>
</ul>
<div class="memo"><strong>서버 프로그램의 객체 역할</strong><b>Controller</b>=요청을 받음 / <b>Service</b>=업무 처리 / <b>DAO</b>=DB에 접근 / <b>DTO</b>=계층 사이에 데이터를 나름 / <b>VO</b>=값이 바뀌지 않는(읽기 전용) 객체.</div>

<h2>API</h2>
<p><mark>API</mark>(Application Programming Interface)는 응용 프로그램 개발 시 운영체제나 프로그래밍 언어 등에 있는 라이브러리를 이용할 수 있도록 규칙 등을 정의해 놓은 인터페이스입니다. 공개된 API를 <b>Open API</b>라고 합니다.</p>
<ul>
<li>종류: Windows API, 단일 유닉스 규격(SUS), Java API, 웹 API(REST, SOAP, GraphQL)</li>
<li><b>REST API</b>: 자원(URI) + 행위(HTTP 메소드) + 표현(JSON/XML)
  <ul>
  <li>GET(조회), POST(생성), PUT(전체 수정), PATCH(부분 수정), DELETE(삭제)</li>
  <li>특징: 무상태성(Stateless), 캐시 가능, 계층화, 클라이언트-서버 구조, 균일한 인터페이스</li>
  </ul></li>
<li><b>HTTP 상태 코드</b>: 2xx 성공(200 OK, 201 Created), 3xx 리다이렉션(301, 302, 304), 4xx 클라이언트 오류(400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found), 5xx 서버 오류(500 Internal Server Error, 503 Service Unavailable)</li>
<li>API 보안: API 키, OAuth 2.0(권한 위임), JWT(토큰 기반 인증), HTTPS, 호출 제한(Rate Limiting)</li>
</ul>
<div class="memo"><strong>HTTP 메소드와 CRUD</strong><b>POST</b>=생성 / <b>GET</b>=조회 / <b>PUT</b>=전체 수정 / <b>PATCH</b>=일부 수정 / <b>DELETE</b>=삭제.</div>
<div class="trap"><strong>401 vs 403</strong><b>401</b>은 <b>인증</b>이 안 된 것(누구인지 모름), <b>403</b>은 <b>권한</b>이 없는 것(누구인지는 알지만 허용하지 않음)입니다.</div>
`,
      quiz: [
        { q: '데이터베이스에 접근해 데이터를 조회·조작하는 기능을 전담하는 객체는?', o: ['DTO', 'VO', 'DAO', 'Controller'], a: 2, e: "DAO(Data Access Object)는 DB에 접근하는 코드를 한곳에 모은 객체입니다. DTO는 계층 사이에 데이터를 나르고, VO는 값이 바뀌지 않는 읽기 전용 객체이며, Controller는 요청을 받아 흐름을 정합니다." },
        { q: '프로세스 사이에서 데이터를 전송하기 위한 객체로, 로직 없이 데이터만 담는 것은?', o: ['DAO', 'DTO', 'Service', 'Proxy'], a: 1, e: 'DTO(Data Transfer Object)는 계층이나 프로세스 사이에서 데이터를 옮기려고 필드와 getter·setter만 둔 객체로, 업무 로직이 없습니다. VO(Value Object)는 값 자체를 나타내는 읽기 전용 객체이고, DAO는 데이터베이스에 접근하는 객체입니다.' },
        { q: 'REST API에서 자원을 생성할 때 주로 사용하는 HTTP 메소드는?', o: ['GET', 'POST', 'DELETE', 'HEAD'], a: 1, e: 'POST: 생성, GET: 조회, PUT/PATCH: 수정, DELETE: 삭제. HEAD는 GET과 같지만 본문 없이 응답 헤더만 받습니다.' },
        { q: 'HTTP 상태 코드 404의 의미는?', o: ['서버 내부 오류', '자원을 찾을 수 없음', '인증 필요', '요청 성공'], a: 1, e: '404 Not Found는 서버에는 닿았지만 요청한 자원이 없다는 뜻입니다. 서버 내부 오류는 500, 인증 필요는 401, 요청 성공은 200입니다.' },
        { q: '할당된 메모리 범위를 넘어선 위치에 자료를 쓰려고 할 때 발생하는 보안 취약점은?', o: ['버퍼 오버플로', 'XSS', 'CSRF', '세션 하이재킹'], a: 0, e: '할당된 버퍼의 범위를 넘어 쓰면 메모리 버퍼 오버플로입니다. XSS는 웹 페이지에 스크립트를 넣는 공격, CSRF는 사용자가 원하지 않은 요청을 보내게 하는 공격, 세션 하이재킹은 남의 세션을 가로채는 공격입니다.' },
        { q: "API(Application Programming Interface)에 대한 설명으로 옳은 것은?", o: ["다른 프로그램의 기능을 쓸 수 있게 한 인터페이스이다.", "소스 코드를 기계어로 번역하는 프로그램이다.", "편집기와 디버거를 하나로 묶은 개발 도구이다.", "소스 코드의 변경 이력을 관리하는 도구이다."], a: 0, e: "API는 다른 프로그램의 기능을 정해진 방법으로 불러 쓰게 한 약속입니다. Windows API, Java API, 누구나 쓸 수 있게 공개한 Open API가 예입니다. 소스 코드를 번역하는 것은 컴파일러, 편집기와 디버거를 묶은 것은 IDE, 변경 이력을 관리하는 것은 형상 관리 도구입니다." },
        { q: "REST API 설계 원칙으로 옳은 것은?", o: ["자원은 URI로, 행위는 HTTP 메소드로 표현한다.", "URI에 동사를 넣어 행위를 표현한다.", "모든 요청을 POST로 보낸다.", "서버가 클라이언트의 세션 상태를 반드시 저장한다."], a: 0, e: "REST는 무상태(Stateless)이며 GET/POST/PUT/DELETE로 행위를 나타냅니다. URI에는 동사 대신 자원을 나타내는 명사를 쓰며, 모든 요청을 POST로 보내면 메소드만 보고 행위를 구별할 수 없습니다." },
        { q: "HTTP 상태 코드 500의 의미는?", o: ["권한 없음", "요청 성공", "요청한 자원 없음", "서버 내부 오류"], a: 3, e: "200 성공, 401 인증 필요, 403 권한 없음, 404 없음, 500 서버 오류." },
        { q: "사용자 입력값을 검증하지 않고 system() 같은 함수에 넘겨, 공격자가 서버의 파일을 지우는 작업까지 실행할 수 있게 되는 보안 취약점은?", o: ["XSS", "운영체제 명령어 삽입", "메모리 버퍼 오버플로", "CSRF"], a: 1, e: "입력값이 명령어의 일부로 실행되는 운영체제 명령어 삽입입니다. 허용 목록으로 입력값을 검증해 막습니다. XSS는 브라우저에서 스크립트를 실행하고, CSRF는 사용자의 권한으로 원하지 않은 요청을 보냅니다." },
        { q: "REST API에서 자원을 삭제할 때 사용하는 HTTP 메소드는?", o: ["DELETE", "POST", "PUT", "GET"], a: 0, e: "REST에서는 DELETE로 자원을 삭제합니다. GET은 조회, POST는 생성, PUT은 자원 전체를 수정할 때 쓰며, 일부만 수정할 때는 PATCH를 씁니다." },
        { q: "HTTP 상태 코드 중 요청이 정상적으로 처리되었음을 뜻하는 것은?", o: ["200", "301", "403", "503"], a: 0, e: "200 OK는 요청이 정상적으로 처리되었다는 응답입니다. 2xx는 성공, 3xx는 리다이렉션(301 영구 이동), 4xx는 클라이언트 오류(403 접근 거부, 404 없음), 5xx는 서버 오류(503 서비스 불가)입니다." },
        { q: "HTTP 상태 코드 403의 의미는?", o: ["요청한 자원을 찾을 수 없음", "권한이 없어 접근이 거부됨", "요청 성공", "서버 내부 오류"], a: 1, e: "403 Forbidden: 서버가 요청을 이해했지만 권한이 없어 거부합니다. 자원을 찾을 수 없으면 404, 성공이면 200, 서버 내부 오류이면 500입니다." },
        { q: "MVC 패턴에서 사용자의 요청을 받아 알맞은 업무 처리를 부르고, 그 결과를 어느 화면에 보일지 정하는 구성 요소는?", o: ["Repository", "Controller", "View", "Model"], a: 1, e: "Model은 데이터·로직, View는 화면, Controller는 요청 처리와 흐름 제어를 맡습니다. Controller가 Model을 호출하고 결과를 View로 넘깁니다. Repository는 데이터를 저장하고 꺼내는 일을 맡는 객체로, MVC의 세 요소에 들지 않습니다." },
        { q: "업무 프로그램 구현에서 비즈니스 로직을 처리하며 Controller와 DAO 사이에 위치하는 계층은?", o: ["Service", "View", "DTO", "VO"], a: 0, e: "일반적인 흐름: Controller → Service(업무 로직) → DAO(DB 접근). View는 화면을 보여 주고, DTO와 VO는 계층 사이에서 값을 담아 나르는 객체입니다." },
        { q: "외부 입력값이 파일 경로를 만드는 데 그대로 쓰여, \"../\" 등으로 허가되지 않은 파일에 접근하게 되는 보안 약점은?", o: ["XSS", "경쟁 조건", "CSRF", "경로 조작"], a: 3, e: "경로 조작은 입력값에서 경로 이동 문자를 제거하거나 허용된 경로만 쓰도록 막습니다. 영어로는 Path Traversal이라고 합니다. XSS는 웹 페이지에 스크립트를 넣는 것, CSRF는 사용자가 모르게 요청을 보내게 하는 것, 경쟁 조건은 실행 순서에 따라 결과가 달라지는 것입니다." },
        { q: "값 자체를 표현하며 읽기 전용(불변)으로 쓰이고, 같은 값이면 같은 객체로 보는 객체는?", o: ["VO", "Controller", "DTO", "DAO"], a: 0, e: "VO(Value Object)는 읽기 전용 값 객체, DTO(Data Transfer Object)는 계층 간에 데이터를 전달하는 객체, DAO(Data Access Object)는 DB 접근을 맡는 객체입니다." },
        { q: "REST API에서 지정한 자원의 내용 전체를 보낸 데이터로 바꿀 때 사용하는 HTTP 메소드는?", o: ["GET", "DELETE", "HEAD", "PUT"], a: 3, e: "PUT은 자원 전체를 교체하고, PATCH는 일부만 수정합니다. HEAD는 본문 없이 응답 헤더만 요청합니다. GET은 조회, DELETE는 삭제에 씁니다." },
        { q: "로그인하지 않은 사용자가 인증이 필요한 자원을 요청했을 때 돌려주는 HTTP 상태 코드는?", o: ["301", "401", "404", "503"], a: 1, e: "401은 인증이 필요함, 403은 인증과 관계없이 권한이 없음을 뜻합니다. 301은 영구 이동, 503은 서비스를 일시적으로 이용할 수 없음입니다." },
        { q: "HTTP 메소드 중 같은 요청을 여러 번 보내면 결과가 달라질 수 있어 멱등성이 보장되지 않는 것은?", o: ["POST", "GET", "PUT", "DELETE"], a: 0, e: "POST로 자원을 생성하는 요청을 두 번 보내면 자원이 두 개 만들어질 수 있습니다. GET, PUT, DELETE는 여러 번 요청해도 서버의 최종 상태가 같습니다." },
        { q: "서버에 로그인 상태를 저장하지 않고, 서명된 토큰에 사용자 정보를 담아 요청마다 확인하는 인증 방식에 쓰이는 것은?", o: ["JWT", "세션 ID", "OTP", "CAPTCHA"], a: 0, e: "JWT(JSON Web Token)는 헤더, 페이로드, 서명으로 구성됩니다. 페이로드는 암호화된 것이 아니므로 비밀번호 같은 중요 정보를 넣으면 안 됩니다. 세션 ID는 서버에 저장해 둔 로그인 상태를 찾는 값, OTP는 한 번만 쓰는 비밀번호, CAPTCHA는 사람인지 확인하는 장치입니다." },
        { q: "REST의 특징 중 무상태성(Stateless)에 대한 설명으로 옳은 것은?", o: ["서버가 사용자의 이전 요청을 모두 기억한다.", "응답을 캐시에 저장할 수 없다.", "자원에 URI를 붙이지 않는다.", "서버가 이전 요청의 상태를 저장하지 않는다."], a: 3, e: "요청마다 필요한 정보가 모두 들어 있어 서버가 이전 상태를 저장하지 않는 것이 무상태성입니다. 어느 서버가 요청을 받아도 처리할 수 있어 서버를 늘리기 쉽습니다." },
        { q: "데이터베이스 연결을 미리 여러 개 만들어 두고, 필요할 때 빌려 쓰고 돌려주는 방식은?", o: ["스레드 덤프", "커넥션 풀", "인덱스 스캔", "가비지 컬렉션"], a: 1, e: "요청마다 연결을 새로 만들고 끊는 비용을 줄입니다. 사용한 연결을 반납하지 않으면 풀의 연결이 모자라게 됩니다. 스레드 덤프는 실행 중인 스레드의 상태를 남긴 기록, 인덱스 스캔은 인덱스로 데이터를 찾는 방법, 가비지 컬렉션은 쓰지 않는 메모리의 회수입니다." },
        { q: "REST API에 대한 설명으로 옳지 않은 것은?", o: ["자원을 URI로 나타내고 HTTP 메소드로 동작을 정한다.", "GET은 자원을 조회할 때 쓴다.", "DELETE는 자원을 삭제할 때 쓴다.", "서버가 클라이언트의 상태를 반드시 저장해야 한다."], a: 3, e: "REST는 무상태(Stateless)가 원칙이라 서버가 클라이언트의 상태를 저장하지 않고, 요청마다 처리에 필요한 정보를 모두 담아 보냅니다. 그래서 서버를 늘리기가 쉽습니다." },
        { q: "다음은 HTTP에 대한 설명이다. ㉠, ㉡에 들어갈 말로 옳은 것은?<p class=\"fill\">자료의 일부만 고칠 때는 <b>㉠</b> 메소드를 쓰고, 로그인은 했지만 그 자료를 볼 권한이 없으면 서버는 <b>㉡</b> 상태 코드를 보낸다.</p>", o: ["㉠ PATCH, ㉡ 401", "㉠ PATCH, ㉡ 403", "㉠ PUT, ㉡ 403", "㉠ PUT, ㉡ 401"], a: 1, e: "PATCH는 일부 수정, PUT은 전체 수정입니다. 403은 누구인지는 알지만 허용하지 않는 것이고, 401은 인증이 되지 않아 누구인지 모르는 것입니다." }
      ] },
    { no: 3, title: '배치 프로그램 구현', topics: ['배치 프로그램'],
      lead: '사용자 개입 없이 일괄 처리하는 배치 프로그램의 요건, 유형, 스케줄러, cron 표현식을 정리합니다.',
      html: R`
<h2>배치 프로그램</h2>
<p><mark>배치 프로그램</mark>은 사용자와의 상호작용 없이 여러 작업들을 미리 정해진 일련의 순서에 따라 <b>일괄적으로 처리</b>하는 것입니다.</p>
<h3>배치 프로그램의 필수 요소</h3>
<table>
<tr><th>요소</th><th>설명</th></tr>
<tr><td><mark>대용량 데이터</mark></td><td>대량의 데이터를 가져오거나, 전달하거나, 계산하는 등의 처리 가능</td></tr>
<tr><td><mark>자동화</mark></td><td>심각한 오류가 발생하는 상황을 제외하고는 사용자의 개입 없이 동작</td></tr>
<tr><td><mark>견고성</mark></td><td>잘못된 데이터나 데이터 중복 등의 상황으로 중단되는 일 없이 수행</td></tr>
<tr><td><mark>안정성·신뢰성</mark></td><td>오류가 발생하면 오류의 발생 위치, 시간 등을 추적할 수 있어야 함</td></tr>
<tr><td><mark>성능</mark></td><td>다른 응용 프로그램의 수행을 방해하지 않고, 지정된 시간 내에 처리 완료</td></tr>
</table>
<div class="memo"><strong>배치 필수 요소</strong><span class="mnemo">대자견안성</span> — 대용량·자동화·견고성·안정성(신뢰성)·성능</div>
<div class="trap"><strong>함정</strong><b>이벤트</b> 배치는 조건이 맞으면, <b>온디맨드</b> 배치는 사용자가 요청하면, <b>정기</b> 배치는 정해진 시각에 실행합니다. 리눅스 crontab은 <b>분</b>부터 5개 필드이고, Quartz는 <b>초</b>부터 시작합니다. 사용자와 주고받으며 처리하면 배치가 아닙니다.</div>
<h3>배치 프로그램 유형</h3>
<ul>
<li><mark>이벤트 배치</mark>: 사전에 정의해 둔 조건 충족 시 자동으로 실행</li>
<li><mark>온디맨드 배치</mark>: 사용자의 명시적 요구가 있을 때마다 실행</li>
<li><mark>정기 배치</mark>: 정해진 시점(주로 야간)에 정기적으로 실행</li>
</ul>
<h3>배치 스케줄러</h3>
<p>일괄 처리 작업이 설정된 주기에 맞춰 자동으로 수행되도록 지원하는 도구.</p>
<table>
<tr><th>도구</th><th>설명</th></tr>
<tr><td><mark>스프링 배치</mark>(Spring Batch)</td><td>Spring Source 사와 Accenture 사가 공동 개발. 로그 관리, 추적, 트랜잭션 관리, 작업 처리 통계, 작업 재시작 등 다양한 기능 제공. 구성: Job, Job Launcher, Step, Job Repository</td></tr>
<tr><td><mark>Quartz</mark></td><td>스프링 프레임워크에 플러그인되어 수행하는 작업과 실행 스케줄을 정의하는 트리거를 분리해 유연성 제공하는 오픈소스 라이브러리</td></tr>
<tr><td><mark>cron</mark></td><td>리눅스의 기본 스케줄러 도구. crontab 명령어로 작업 예약 파일 생성·수정·삭제</td></tr>
</table>
<h3>스프링 배치의 구성</h3>
<ul>
<li><b>Job</b>(배치 작업 하나) 안에 여러 <b>Step</b>(단계)이 있고, Step은 <b>ItemReader</b>(읽기) → <b>ItemProcessor</b>(가공) → <b>ItemWriter</b>(쓰기)로 이루어집니다. 실행 기록은 JobRepository에 남고, JobLauncher가 Job을 실행합니다.</li>
<li><mark>청크 지향 처리</mark>(Chunk-oriented Processing): 데이터를 정해진 개수(청크)씩 묶어 읽고 처리한 뒤, <b>그 묶음 단위로 커밋</b>합니다. 중간에 실패해도 끝난 청크까지는 남아 있어 그다음부터 다시 시작할 수 있습니다.</li>
<li>태스크릿(Tasklet): 파일 삭제처럼 한 번에 끝나는 단순 작업을 Step 하나로 처리하는 방식.</li>
</ul>

<h3>cron 표현식</h3>
<p>리눅스 crontab: <code>분 시 일 월 요일 명령</code> (5개 필드). Quartz는 <code>초 분 시 일 월 요일 [연도]</code> (6~7개).</p>
[[code]]
# 분  시  일  월  요일   명령
  0   2   *   *   *     /home/batch/backup.sh     # 매일 02:00
  */10 *  *   *   *     /home/batch/check.sh      # 10분마다
  30  18  *   *   1-5   /home/batch/report.sh     # 평일 18:30
  0   0   1   *   *     /home/batch/monthly.sh    # 매월 1일 0시
[[/code]]
<p>특수 문자: <code>*</code>(모든 값), <code>?</code>(조건 없음, 일·요일에서 사용 — Quartz), <code>-</code>(범위), <code>,</code>(여러 값), <code>/</code>(시작/증가), <code>L</code>(마지막), <code>W</code>(가장 가까운 평일), <code>#</code>(몇째 주 무슨 요일).</p>
<p>요일: 0과 7 = 일요일, 1 = 월요일 ... 6 = 토요일 (리눅스 cron).</p>
`,
      quiz: [
        { q: '배치 프로그램의 필수 요소가 아닌 것은?', o: ['대용량 데이터', '자동화', '견고성', '대화형 처리'], a: 3, e: "배치는 정해진 시간에 사람의 조작 없이 대량으로 처리하므로 대화형 처리는 어울리지 않습니다. 필수 요소는 대용량 데이터, 자동화, 견고성, 안정성(신뢰성), 성능입니다." },
        { q: '사전에 정의해 둔 조건이 충족되면 자동으로 실행되는 배치 유형은?', o: ['이벤트 배치', '온디맨드 배치', '정기 배치', '실시간 배치'], a: 0, e: '조건이 충족되면 저절로 실행되면 이벤트 배치입니다. 온디맨드 배치는 사용자가 요청할 때, 정기 배치는 정해진 시점(주로 야간)에 실행됩니다.' },
        { q: '리눅스 crontab에서 "0 2 * * *"의 의미는?', o: ['매시 2분', '매일 02시 00분', '매월 2일 0시', '매주 화요일 0시'], a: 1, e: "crontab은 분, 시, 일, 월, 요일 순서로 적습니다. 0 2는 2시 0분이고 나머지가 모두 *이므로 매일 실행됩니다. 매시 2분이라면 2 * * * *로 적습니다." },
        { q: '스프링 프레임워크에 플러그인되어 작업과 실행 스케줄을 정의하는 트리거를 분리한 오픈소스 스케줄러는?', o: ['Quartz', 'cron', 'Jenkins', 'Ant'], a: 0, e: '스프링에 플러그인되어 작업(Job)과 트리거를 분리하면 Quartz입니다. cron은 UNIX·Linux의 기본 스케줄러, Jenkins는 CI 서버, Ant는 빌드 도구입니다.' },
        { type: 'short', q: '로그 관리, 추적, 트랜잭션 관리, 작업 재시작 등을 지원하며, Java의 대표적인 오픈소스 프레임워크를 바탕으로 Accenture 사가 공동 개발에 참여한 일괄 처리 프레임워크는?', ans: ['스프링 배치', 'Spring Batch', '스프링배치'], e: 'Spring Source와 Accenture가 함께 만든 배치 프레임워크는 스프링 배치(Spring Batch)입니다. 스케줄러인 Quartz와 달리 대용량 데이터를 처리하는 작업 자체를 담당합니다.' },
        { q: "배치 프로그램 필수 요소 중 잘못된 데이터나 중복 데이터 같은 비정상 상황에서도 동작이 중단되지 않아야 한다는 것은?", o: ["대용량 데이터", "견고성", "안정성", "자동화"], a: 1, e: "견고성은 잘못된 데이터가 들어와도 멈추지 않는 것입니다. 자동화는 사람의 개입 없이 실행되는 것, 안정성은 문제가 생겼을 때 어디서 왜 생겼는지 추적할 수 있는 것을 말합니다. 대용량 데이터는 많은 양의 데이터를 처리할 수 있어야 한다는 것입니다." },
        { q: "배치 유형 중 사용자가 요청할 때 실행되는 것은?", o: ["정기 배치", "이벤트 배치", "온디맨드 배치", "실시간 배치"], a: 2, e: "정기: 정해진 시점 / 이벤트: 조건 충족 시 / 온디맨드: 사용자 요청 시." },
        { q: "crontab에서 \"*/10 * * * *\"의 의미는?", o: ["매시 10분에 실행", "매월 10일에 실행", "매일 10시에 실행", "10분마다 실행"], a: 3, e: "맨 앞 분 자리의 */10은 10분 간격이라는 뜻입니다. 매시 10분에 실행하려면 <code>10 * * * *</code>처럼 숫자만 씁니다. 자리는 분, 시, 일, 월, 요일 순서입니다." },
        { q: "crontab에서 \"0 9 * * 1-5\"의 의미는?", o: ["9분마다 실행", "매월 1~5일 오전 9시에 실행", "월~금요일 오전 9시에 실행", "매일 오전 9시에 실행"], a: 2, e: "분, 시, 일, 월, 요일 순서이므로 0 9는 오전 9시 정각, 마지막의 1-5는 월요일부터 금요일입니다. 매월 1~5일이라면 세 번째 자리에 적어 0 9 1-5 * *가 됩니다." },
        { q: "배치 프로그램의 필수 요소 중 \"주어진 시간 안에 처리를 끝내야 하고, 동시에 동작하는 다른 애플리케이션의 수행을 방해하지 않아야 한다\"는 것은?", o: ["성능", "대용량 데이터", "자동화", "견고성"], a: 0, e: "정한 시간 안에 끝내고 다른 애플리케이션을 방해하지 않는 것은 성능입니다. 견고성은 비정상 데이터에도 멈추지 않는 것, 자동화는 사람의 개입 없이 실행되는 것입니다." },
        { q: "배치 프로그램의 필수 요소 중 \"어떤 문제가 생겼는지, 언제 발생했는지 추적할 수 있어야 한다\"는 것은?", o: ["대용량 데이터", "자동화", "견고성", "안정성(신뢰성)"], a: 3, e: "견고성은 잘못된 데이터에도 중단되지 않는 것, 안정성은 문제의 원인과 시점을 추적할 수 있는 것입니다. 자동화는 사람이 개입하지 않아도 실행되는 것, 대용량 데이터는 많은 양의 데이터를 처리할 수 있는 것입니다." },
        { q: "crontab 항목 \"30 1 1 * *\"의 의미는?", o: ["1월 1일 01시 30분에만 실행", "매주 월요일 01시 30분에 실행", "매월 1일 01시 30분에 실행", "매일 01시 30분에 실행"], a: 2, e: "필드 순서: 분 시 일 월 요일. 분 30, 시 1, 일 1, 월 *, 요일 * → 매월 1일 01:30." },
        { q: "매일 자정, 매월 말일처럼 정해진 시점에 실행되는 배치 유형은?", o: ["온디맨드 배치", "이벤트성 배치", "정기 배치", "대화형 배치"], a: 2, e: "배치 유형: 정기 배치(정해진 시점), 이벤트성 배치(조건 충족 시), 온디맨드 배치(사용자 요청 시)." },
        { q: "리눅스 crontab 항목의 시간 필드 5개를 왼쪽부터 순서대로 나열한 것은?", o: ["초 분 시 일 월", "시 분 일 월 요일", "분 시 일 월 요일", "요일 월 일 시 분"], a: 2, e: "분(0~59) 시(0~23) 일(1~31) 월(1~12) 요일(0~7, 0과 7은 일요일) 순서이고 그 뒤에 실행할 명령을 씁니다. 초를 적는 자리는 없으므로 분이 가장 먼저 옵니다." },
        { q: "crontab에서 \"0 0 * * 0\"의 의미는?", o: ["매일 0시 0분에 실행", "매월 1일 0시 0분에 실행", "매시 정각에 실행", "매주 일요일 0시 0분에 실행"], a: 3, e: "다섯 번째 자리(요일)의 0은 일요일이므로 매주 일요일 0시 0분에 실행합니다. 매일 0시는 0 0 * * *, 매월 1일 0시는 0 0 1 * *, 매시 정각은 0 * * * *입니다." },
        { q: "배치 프로그램의 필수 요소 중 \"심각한 오류 상황을 제외하고는 사용자의 개입 없이 동작해야 한다\"는 것은?", o: ["견고성", "자동화", "안정성", "성능"], a: 1, e: "배치 프로그램의 필수 요소는 대용량 데이터 처리, 자동화, 견고성, 안정성(신뢰성), 성능입니다." },
        { q: "crontab에서 \"0 */6 * * *\"의 의미는?", o: ["6분마다 실행", "매일 6시 0분에 실행", "6시간마다 정각에 실행", "매월 6일 0시에 실행"], a: 2, e: "시 필드의 */6은 6시간 간격이고 분 필드가 0이므로 0시, 6시, 12시, 18시 정각에 실행합니다. 매일 6시에만 실행하려면 시 필드에 6만 씁니다." },
        { q: "스프링 배치에서 데이터를 일정한 개수씩 묶어 읽고 처리한 뒤, 그 묶음 단위로 커밋하는 방식은?", o: ["청크 지향 처리", "온디맨드 처리", "스풀링", "페일오버"], a: 0, e: "ItemReader로 읽고 ItemProcessor로 처리해 ItemWriter로 묶음 단위로 저장합니다. 중간에 실패해도 이미 커밋한 묶음은 유지됩니다. 온디맨드는 요청이 있을 때 실행하는 것, 스풀링은 출력할 데이터를 디스크에 모아 두는 것, 페일오버는 장애가 났을 때 예비 시스템으로 넘기는 것입니다." },
        { q: "스프링 배치에서 Step 하나가 데이터를 처리하는 구성 요소의 순서로 옳은 것은?", o: ["ItemWriter → ItemProcessor → ItemReader", "ItemReader → ItemProcessor → ItemWriter", "ItemProcessor → ItemReader → ItemWriter", "JobLauncher → ItemWriter → ItemReader"], a: 1, e: "ItemReader가 읽고, ItemProcessor가 가공하고, ItemWriter가 씁니다. 여러 Step이 모여 Job 하나가 되고, JobLauncher가 Job을 실행합니다." },
        { q: "배치 프로그램에 대한 설명으로 옳지 않은 것은?", o: ["정기 배치는 정해진 시각에 실행된다.", "이벤트 배치는 미리 정한 조건이 맞으면 실행된다.", "온디맨드 배치는 사용자가 요청할 때 실행된다.", "잘못된 데이터를 만나면 전체가 멈추는 것이 바람직하다."], a: 3, e: "배치 프로그램은 잘못되거나 중복된 데이터를 만나도 중단되지 않고 처리를 이어 가는 견고성이 필요합니다. 대신 오류가 난 위치와 시간을 기록해 나중에 추적할 수 있게 합니다." },
        { q: "배치 스케줄러에 대한 설명으로 옳은 것을 모두 고른 것은?<ul class=\"sts\"><li>ㄱ. crontab의 첫째 필드는 월을 나타낸다.</li><li>ㄴ. Quartz는 데이터베이스를 설계하는 도구이다.</li><li>ㄷ. cron은 리눅스의 기본 작업 예약 도구이다.</li><li>ㄹ. 스프링 배치는 실패한 작업을 다시 시작하는 기능을 제공한다.</li></ul>", o: ["ㄴ, ㄷ", "ㄴ, ㄹ", "ㄷ, ㄹ", "ㄱ, ㄷ, ㄹ"], a: 2, e: "crontab은 분, 시, 일, 월, 요일의 순서로 적으므로 첫째 필드는 분입니다. Quartz는 수행할 작업과 실행 시각을 정하는 트리거를 나누어 관리하는 스케줄링 라이브러리입니다." },
        { q: "다음은 배치 프로그램에 대한 설명이다. ㉠, ㉡에 들어갈 말로 옳은 것은?<p class=\"fill\">정해진 시각이 아니라 특정 조건을 만족하면 실행되는 것은 <b>㉠</b> 배치이고, 리눅스 <code>crontab</code>에서 맨 앞의 필드는 <b>㉡</b>이다.</p>", o: ["㉠ 이벤트, ㉡ 초", "㉠ 온디맨드, ㉡ 분", "㉠ 이벤트, ㉡ 분", "㉠ 온디맨드, ㉡ 초"], a: 2, e: "이벤트 배치는 조건이 맞으면, 온디맨드 배치는 사용자가 요청하면, 정기 배치는 정해진 시각에 실행합니다. crontab은 분부터 다섯 필드이고, 초부터 적는 것은 Quartz입니다." }
      ] }
  ] },
  // ============================================================ 2. 프로그래밍 언어 활용
  { no: 2, title: '프로그래밍 언어 활용', subs: [
    { no: 1, title: '기본문법 활용', topics: ['데이터 타입', '자료구조', '변수', '연산자'],
      lead: 'C·Java·Python의 데이터 타입, 변수, 연산자와 2027 기준에서 이 항목으로 옮겨온 자료구조(스택·큐·트리·그래프)를 정리합니다.',
      html: R`
<h2>데이터 타입</h2>
<p>데이터 타입은 변수에 저장될 데이터의 형식입니다.</p>
<h3>C / Java 기본 타입</h3>
<table>
<tr><th>분류</th><th>C</th><th>Java</th><th>크기</th></tr>
<tr><td>문자</td><td><code>char</code></td><td><code>char</code>(유니코드)</td><td>C 1바이트 / Java 2바이트</td></tr>
<tr><td>정수</td><td><code>short</code>, <code>int</code>, <code>long</code>, <code>long long</code></td><td><code>byte</code>(1), <code>short</code>(2), <code>int</code>(4), <code>long</code>(8)</td><td>int 4바이트</td></tr>
<tr><td>실수</td><td><code>float</code>(4), <code>double</code>(8)</td><td><code>float</code>(4), <code>double</code>(8)</td><td></td></tr>
<tr><td>논리</td><td>없음(0=거짓, 나머지 참) / <code>_Bool</code></td><td><code>boolean</code>(true/false)</td><td>1바이트</td></tr>
</table>
<p>Java 문자열은 <code>String</code> 클래스(참조형), C 문자열은 <code>char</code> 배열 + 널 문자(<code>'\0'</code>).</p>
<h3>Python 데이터 타입</h3>
<table>
<tr><th>타입</th><th>예</th><th>특징</th></tr>
<tr><td><code>int, float, complex</code></td><td><code>10, 3.14, 1+2j</code></td><td>정수 크기 제한 없음</td></tr>
<tr><td><code>str</code></td><td><code>'abc'</code></td><td>변경 불가(immutable)</td></tr>
<tr><td><code>bool</code></td><td><code>True, False</code></td><td></td></tr>
<tr><td><mark>list</mark></td><td><code>[1, 2, 3]</code></td><td>순서 있음, <b>변경 가능</b>, 중복 허용</td></tr>
<tr><td><mark>tuple</mark></td><td><code>(1, 2, 3)</code></td><td>순서 있음, <b>변경 불가</b></td></tr>
<tr><td><mark>set</mark></td><td><code>{1, 2, 3}</code></td><td>순서 없음, <b>중복 불가</b></td></tr>
<tr><td><mark>dict</mark></td><td><code>{'a': 1}</code></td><td>키-값 쌍, 키 중복 불가</td></tr>
</table>
<h3>형변환</h3>
<ul>
<li>자동(묵시적) 형변환: 작은 타입 → 큰 타입 (int → double)</li>
<li>강제(명시적) 형변환: <code>(int) 3.7</code> → 3 (소수점 버림) / Python <code>int('10')</code>, <code>str(10)</code></li>
<li>C/Java 정수 나눗셈: <code>7 / 2</code> = 3 (정수끼리는 몫만) / <code>7.0 / 2</code> = 3.5 / Python <code>7 / 2</code> = 3.5, <code>7 // 2</code> = 3</li>
</ul>

<h2>자료구조</h2>
<p>2027 출제기준에서 자료구조는 이 세세항목으로 옮겨졌습니다. 데이터를 효율적으로 저장·처리하기 위한 구조입니다.</p>
<table>
<tr><th>분류</th><th>자료구조</th></tr>
<tr><td><mark>선형 구조</mark></td><td>배열, 선형 리스트(연속 리스트, 연결 리스트), 스택, 큐, 데크</td></tr>
<tr><td><mark>비선형 구조</mark></td><td>트리, 그래프</td></tr>
</table>
<h3>배열과 연결 리스트</h3>
<ul>
<li><b>배열</b>(연속 리스트): 같은 타입 데이터를 연속된 메모리에 저장. 인덱스로 빠른 접근(O(1)), 삽입·삭제 시 자료 이동 필요</li>
<li><b>연결 리스트</b>: 노드(데이터 + 포인터)로 연결. 삽입·삭제 쉬움, 포인터를 위한 추가 공간 필요, 접근 속도 느림(O(n)). 단순·이중·원형 연결 리스트</li>
</ul>
<h3>스택 (Stack)</h3>
<p><mark>LIFO</mark>(Last In First Out): 가장 나중에 삽입된 자료가 가장 먼저 삭제. 한쪽 끝(Top)에서만 삽입(PUSH)·삭제(POP).</p>
<ul>
<li>활용: 함수 호출(서브루틴 복귀 주소), 인터럽트 처리, 재귀 호출, 후위 표기법 연산, 깊이 우선 탐색(DFS), 웹 브라우저 뒤로가기, 실행 취소(Undo)</li>
<li>Overflow: 꽉 찬 스택에 PUSH / Underflow: 빈 스택에서 POP</li>
</ul>
<div class="memo"><strong>스택 연산 예</strong>PUSH A, PUSH B, POP, PUSH C, PUSH D, POP, POP → 출력 순서 <b>B, D, C</b>, 스택에 A 남음</div>
<h3>큐 (Queue)</h3>
<p><mark>FIFO</mark>(First In First Out): 먼저 삽입된 자료가 먼저 삭제. 한쪽(Rear)에서 삽입, 다른 쪽(Front)에서 삭제.</p>
<ul>
<li>활용: 운영체제의 작업 스케줄링, 프린터 스풀, 너비 우선 탐색(BFS), 버퍼</li>
<li><b>원형 큐</b>: 선형 큐의 공간 낭비 해결</li>
<li><mark>데크</mark>(Deque): 양쪽 끝에서 삽입·삭제 모두 가능. 입력 제한 데크(Scroll), 출력 제한 데크(Shelf)</li>
<li>우선순위 큐: 우선순위가 높은 원소부터 삭제(힙으로 구현)</li>
</ul>
<h3>트리 (Tree)</h3>
<p>정점(노드)과 선분(간선)으로 이루어진, <b>사이클이 없는</b> 계층 구조 그래프.</p>
<table>
<tr><th>용어</th><th>설명</th></tr>
<tr><td>근 노드(Root)</td><td>트리의 맨 위 노드</td></tr>
<tr><td>디그리(Degree, 차수)</td><td>각 노드에서 뻗어 나온 가지의 수</td></tr>
<tr><td>단말 노드(Leaf)</td><td>자식이 없는 노드(디그리 0)</td></tr>
<tr><td>트리의 디그리</td><td>노드들의 디그리 중 가장 큰 값</td></tr>
<tr><td>레벨 / 깊이(Depth)</td><td>근 노드 레벨 1 기준 각 노드의 층 / 트리의 최대 레벨</td></tr>
<tr><td>형제 노드(Sibling)</td><td>같은 부모를 가진 노드</td></tr>
</table>
<h4>이진 트리</h4>
<ul>
<li>차수가 2 이하인 트리. 레벨 i의 최대 노드 수 2^(i−1), 깊이 k의 최대 노드 수 2^k − 1</li>
<li><b>포화 이진 트리</b>: 모든 레벨이 꽉 참 / <b>완전 이진 트리</b>: 마지막 레벨을 제외하고 꽉 차고, 마지막 레벨은 왼쪽부터 채움 / <b>사향 트리</b>: 한쪽으로 치우침</li>
<li>단말 노드 수 n₀ = 차수 2인 노드 수 n₂ + 1</li>
</ul>
<h4>트리 순회</h4>
<table>
<tr><th>순회</th><th>순서</th><th>기억법</th></tr>
<tr><td><mark>전위</mark>(Preorder)</td><td>Root → Left → Right</td><td>루트가 앞</td></tr>
<tr><td><mark>중위</mark>(Inorder)</td><td>Left → Root → Right</td><td>루트가 가운데</td></tr>
<tr><td><mark>후위</mark>(Postorder)</td><td>Left → Right → Root</td><td>루트가 뒤</td></tr>
</table>
[[code]]
        A
       / \
      B   C
     / \   \
    D   E   F

전위: A B D E C F
중위: D B E A C F
후위: D E B F C A
[[/code]]
<p>노드 옆의 숫자가 방문하는 순서입니다.</p>
<div class="figs">
<figure><svg class="fig" viewBox="0 0 150 124" width="150" role="img" aria-label="전위: A, B, D, E, C, F 순서로 방문">
<line class="l" x1="75" y1="22" x2="42" y2="62"/>
<line class="l" x1="75" y1="22" x2="108" y2="62"/>
<line class="l" x1="42" y1="62" x2="22" y2="104"/>
<line class="l" x1="42" y1="62" x2="62" y2="104"/>
<line class="l" x1="108" y1="62" x2="128" y2="104"/>
<circle class="n" cx="75" cy="22" r="12"/>
<circle class="n" cx="42" cy="62" r="12"/>
<circle class="n" cx="108" cy="62" r="12"/>
<circle class="n" cx="22" cy="104" r="12"/>
<circle class="n" cx="62" cy="104" r="12"/>
<circle class="n" cx="128" cy="104" r="12"/>
<text x="75" y="26" text-anchor="middle">A</text>
<text x="42" y="66" text-anchor="middle">B</text>
<text x="108" y="66" text-anchor="middle">C</text>
<text x="22" y="108" text-anchor="middle">D</text>
<text x="62" y="108" text-anchor="middle">E</text>
<text x="128" y="108" text-anchor="middle">F</text>
<text x="92" y="14" text-anchor="middle" class="num">1</text>
<text x="59" y="54" text-anchor="middle" class="num">2</text>
<text x="125" y="54" text-anchor="middle" class="num">5</text>
<text x="39" y="96" text-anchor="middle" class="num">3</text>
<text x="79" y="96" text-anchor="middle" class="num">4</text>
<text x="145" y="96" text-anchor="middle" class="num">6</text>
</svg><figcaption><b>전위</b>: A B D E C F<br>루트가 맨 먼저</figcaption></figure>
<figure><svg class="fig" viewBox="0 0 150 124" width="150" role="img" aria-label="중위: D, B, E, A, C, F 순서로 방문">
<line class="l" x1="75" y1="22" x2="42" y2="62"/>
<line class="l" x1="75" y1="22" x2="108" y2="62"/>
<line class="l" x1="42" y1="62" x2="22" y2="104"/>
<line class="l" x1="42" y1="62" x2="62" y2="104"/>
<line class="l" x1="108" y1="62" x2="128" y2="104"/>
<circle class="n" cx="75" cy="22" r="12"/>
<circle class="n" cx="42" cy="62" r="12"/>
<circle class="n" cx="108" cy="62" r="12"/>
<circle class="n" cx="22" cy="104" r="12"/>
<circle class="n" cx="62" cy="104" r="12"/>
<circle class="n" cx="128" cy="104" r="12"/>
<text x="75" y="26" text-anchor="middle">A</text>
<text x="42" y="66" text-anchor="middle">B</text>
<text x="108" y="66" text-anchor="middle">C</text>
<text x="22" y="108" text-anchor="middle">D</text>
<text x="62" y="108" text-anchor="middle">E</text>
<text x="128" y="108" text-anchor="middle">F</text>
<text x="92" y="14" text-anchor="middle" class="num">4</text>
<text x="59" y="54" text-anchor="middle" class="num">2</text>
<text x="125" y="54" text-anchor="middle" class="num">5</text>
<text x="39" y="96" text-anchor="middle" class="num">1</text>
<text x="79" y="96" text-anchor="middle" class="num">3</text>
<text x="145" y="96" text-anchor="middle" class="num">6</text>
</svg><figcaption><b>중위</b>: D B E A C F<br>왼쪽 다음에 루트</figcaption></figure>
<figure><svg class="fig" viewBox="0 0 150 124" width="150" role="img" aria-label="후위: D, E, B, F, C, A 순서로 방문">
<line class="l" x1="75" y1="22" x2="42" y2="62"/>
<line class="l" x1="75" y1="22" x2="108" y2="62"/>
<line class="l" x1="42" y1="62" x2="22" y2="104"/>
<line class="l" x1="42" y1="62" x2="62" y2="104"/>
<line class="l" x1="108" y1="62" x2="128" y2="104"/>
<circle class="n" cx="75" cy="22" r="12"/>
<circle class="n" cx="42" cy="62" r="12"/>
<circle class="n" cx="108" cy="62" r="12"/>
<circle class="n" cx="22" cy="104" r="12"/>
<circle class="n" cx="62" cy="104" r="12"/>
<circle class="n" cx="128" cy="104" r="12"/>
<text x="75" y="26" text-anchor="middle">A</text>
<text x="42" y="66" text-anchor="middle">B</text>
<text x="108" y="66" text-anchor="middle">C</text>
<text x="22" y="108" text-anchor="middle">D</text>
<text x="62" y="108" text-anchor="middle">E</text>
<text x="128" y="108" text-anchor="middle">F</text>
<text x="92" y="14" text-anchor="middle" class="num">6</text>
<text x="59" y="54" text-anchor="middle" class="num">3</text>
<text x="125" y="54" text-anchor="middle" class="num">5</text>
<text x="39" y="96" text-anchor="middle" class="num">1</text>
<text x="79" y="96" text-anchor="middle" class="num">2</text>
<text x="145" y="96" text-anchor="middle" class="num">4</text>
</svg><figcaption><b>후위</b>: D E B F C A<br>루트가 맨 나중</figcaption></figure>
</div>
<h4>수식 표기법</h4>
<ul>
<li>전위(Prefix): <code>+AB</code> / 중위(Infix): <code>A+B</code> / 후위(Postfix): <code>AB+</code></li>
<li>중위 → 후위 변환: 연산 우선순위대로 괄호를 묶고, 연산자를 해당 괄호의 뒤로 옮긴 뒤 괄호 제거. <code>A*B+C</code> → <code>((A*B)+C)</code> → <code>AB*C+</code></li>
<li>중위 → 전위: 연산자를 괄호의 앞으로. <code>A*B+C</code> → <code>+*ABC</code></li>
</ul>
<h4>이진 탐색 트리 / 힙</h4>
<ul>
<li><b>이진 탐색 트리</b>: 왼쪽 서브트리 &lt; 루트 &lt; 오른쪽 서브트리. 중위 순회 시 오름차순</li>
<li><b>힙</b>: 완전 이진 트리, 최대 힙(부모 ≥ 자식), 최소 힙(부모 ≤ 자식)</li>
<li><b>AVL 트리</b>: 균형 이진 탐색 트리(좌우 높이 차 1 이하), <b>B-트리</b>: 다진 균형 트리(인덱스)</li>
</ul>
<h3>그래프 (Graph)</h3>
<p>정점(Vertex)과 간선(Edge)의 집합. G = (V, E).</p>
<ul>
<li><b>방향 그래프</b>: 간선에 방향 있음. n개 정점의 최대 간선 수 <b>n(n−1)</b></li>
<li><b>무방향 그래프</b>: 방향 없음. n개 정점의 최대 간선 수 <b>n(n−1)/2</b></li>
<li>완전 그래프: 최대 간선 수를 가진 그래프 / 가중치 그래프 / 사이클</li>
<li>표현: <b>인접 행렬</b>(2차원 배열), <b>인접 리스트</b></li>
<li>탐색: <mark>DFS</mark>(깊이 우선, <b>스택</b>/재귀), <mark>BFS</mark>(너비 우선, <b>큐</b>)</li>
<li><b>신장 트리</b>(Spanning Tree): 모든 정점을 포함하고 사이클이 없는 부분 그래프(간선 수 n−1). <b>최소 비용 신장 트리</b>: 크루스칼(Kruskal: 가중치가 작은 간선부터, 사이클이 생기지 않게), 프림(Prim: 한 정점에서 시작해 확장)</li>
<li>최단 경로: 다익스트라(Dijkstra), 벨만-포드, 플로이드-워셜</li>
</ul>
<div class="memo"><strong>정점 5개</strong>무방향 완전 그래프 간선 = 5×4/2 = <b>10</b> / 방향 완전 그래프 간선 = 5×4 = <b>20</b></div>

<h2>변수</h2>
<p>변수는 컴퓨터가 명령을 처리하는 도중 발생하는 값을 저장하기 위한 공간으로, 변할 수 있는 값을 의미합니다.</p>
<h3>변수명 작성 규칙</h3>
<ul>
<li>영문 대문자/소문자, 숫자, 밑줄(_) 사용 가능 (Java는 <code>$</code>도 가능)</li>
<li><b>첫 글자는 숫자로 시작할 수 없음</b></li>
<li>글자 수 제한 없음, <b>공백 포함 불가</b></li>
<li><b>예약어</b>(int, if, for, class 등) 사용 불가</li>
<li>대소문자 구분 (<code>Score</code> ≠ <code>score</code>)</li>
</ul>
<p>표기법: 카멜 표기법(<code>userName</code>), 파스칼 표기법(<code>UserName</code>), 스네이크 표기법(<code>user_name</code>), 헝가리안 표기법(<code>strName</code>, 접두어에 타입).</p>
<h3>기억 클래스 (C)</h3>
<table>
<tr><th>기억 클래스</th><th>기억 영역</th><th>특징</th></tr>
<tr><td><code>auto</code></td><td>스택</td><td>함수 내 지역 변수(기본), 함수 종료 시 소멸</td></tr>
<tr><td><code>register</code></td><td>CPU 레지스터</td><td>빠른 접근, 주소 연산자 사용 불가</td></tr>
<tr><td><code>static</code></td><td>데이터 영역</td><td>프로그램 종료까지 값 유지, <b>초기화는 한 번만</b></td></tr>
<tr><td><code>extern</code></td><td>데이터 영역</td><td>다른 파일에 선언된 전역 변수 참조</td></tr>
</table>
<p>Java: 지역 변수, 인스턴스 변수(객체마다), <b>클래스(static) 변수</b>(모든 객체가 공유). 상수는 <code>final</code>(Java), <code>const</code>(C).</p>
<h3>포인터 (C)</h3>
<ul>
<li><code>int *p = &amp;a;</code> — p는 a의 주소를 저장, <code>*p</code>는 a의 값</li>
<li><code>&amp;</code>: 주소 연산자 / <code>*</code>: 간접(역참조) 연산자</li>
<li>배열 이름은 배열의 시작 주소: <code>arr[i] == *(arr + i)</code>, <code>&amp;arr[i] == arr + i</code></li>
<li>포인터 연산: <code>p + 1</code>은 자료형 크기만큼 이동 (int면 4바이트)</li>
</ul>

<h2>연산자</h2>
<h3>연산자 종류</h3>
<table>
<tr><th>분류</th><th>연산자</th></tr>
<tr><td>산술</td><td><code>+ - * / %</code>(나머지), <code>++ --</code>(증감), Python <code>//</code>(몫), <code>**</code>(거듭제곱)</td></tr>
<tr><td>관계</td><td><code>== != &gt; &gt;= &lt; &lt;=</code> (결과 참/거짓)</td></tr>
<tr><td>논리</td><td><code>! &amp;&amp; ||</code> (Python <code>not and or</code>)</td></tr>
<tr><td>비트</td><td><code>&amp;</code>(AND) <code>|</code>(OR) <code>^</code>(XOR) <code>~</code>(NOT) <code>&lt;&lt;</code>(왼쪽 시프트, ×2ⁿ) <code>&gt;&gt;</code>(오른쪽 시프트, ÷2ⁿ)</td></tr>
<tr><td>대입</td><td><code>= += -= *= /= %= &lt;&lt;= &gt;&gt;=</code></td></tr>
<tr><td>조건(삼항)</td><td><code>조건 ? 참값 : 거짓값</code> (Python <code>참값 if 조건 else 거짓값</code>)</td></tr>
</table>
<h3>연산자 우선순위 (C/Java, 높음 → 낮음)</h3>
<p><mark>단항(! ~ ++ -- 형변환 sizeof) → 산술(* / % → + -) → 시프트(&lt;&lt; &gt;&gt;) → 관계(&lt; &lt;= &gt; &gt;= → == !=) → 비트(&amp; → ^ → |) → 논리(&amp;&amp; → ||) → 조건(?:) → 대입(= += ...) → 순서(,)</mark></p>
<div class="memo"><strong>우선순위 암기</strong><span class="mnemo">단산시관비논조대순</span> — 단항·산술·시프트·관계·비트·논리·조건·대입·순서. 단항·조건·대입은 오른쪽→왼쪽 결합</div>
<div class="trap"><strong>함정</strong><b>7 / 2</b>는 C·Java에서 3, Python에서 3.5입니다. <b>-7을 2로 나눈 몫</b>은 C·Java의 -7 / 2가 -3(0 쪽으로 버림), Python의 -7 // 2가 -4(작은 쪽으로 내림)입니다. <b>^</b>는 거듭제곱이 아니라 XOR이고, Python의 거듭제곱은 **입니다.</div>
<h3>증감 연산자</h3>
<ul>
<li><code>++a</code>(전위): 먼저 증가하고 값을 사용 / <code>a++</code>(후위): 값을 먼저 사용하고 증가</li>
<li><code>a = 5; b = a++; c = ++a;</code> → b는 5를 받고 a=6, 이어서 a=7로 만든 뒤 c는 7을 받음 → a = 7, b = 5, c = 7</li>
<li>주의: <code>a++ + ++a</code>처럼 한 식에서 같은 변수를 두 번 이상 바꾸면 C 표준에서 <b>정의되지 않은 동작</b>이라 컴파일러마다 결과가 다를 수 있습니다.</li>
</ul>
<h3>비트 연산 예</h3>
<p><code>5 &amp; 3</code> = 0101 &amp; 0011 = 0001 = <b>1</b> / <code>5 | 3</code> = 0111 = <b>7</b> / <code>5 ^ 3</code> = 0110 = <b>6</b> / <code>~5</code> = <b>−6</b>(2의 보수) / <code>5 &lt;&lt; 2</code> = <b>20</b> / <code>20 &gt;&gt; 2</code> = <b>5</b></p>
<h3>단락 평가 (Short-circuit)</h3>
<p><code>A &amp;&amp; B</code>에서 A가 거짓이면 B를 평가하지 않음 / <code>A || B</code>에서 A가 참이면 B를 평가하지 않음. 오른쪽 식에 증감 연산이 있으면 결과가 달라지니 주의.</p>
<h3>코드 결과 문제에서 자주 보는 것</h3>
<table>
<tr><th>코드</th><th>읽는 방법</th></tr>
<tr><td>반복문</td><td><code>continue</code>는 이번 회차만 건너뛰고 <code>break</code>는 반복을 끝냄. <code>do-while</code>은 조건이 거짓이어도 한 번은 실행. Python <code>range(2, 11, 3)</code>은 2, 5, 8(끝값 11은 빠짐)</td></tr>
<tr><td><code>switch</code></td><td><code>break</code>가 없으면 아래 case까지 이어서 실행</td></tr>
<tr><td>참·거짓(C)</td><td>비교·논리 연산의 결과는 참이면 1, 거짓이면 0. 0이 아닌 값은 모두 참이라 <code>!3</code>은 0</td></tr>
<tr><td>배열 초기화(C)</td><td><code>int a[2][3] = {{1, 2}, {4}};</code>처럼 일부만 적으면 나머지 칸은 0</td></tr>
<tr><td>포인터와 덧셈</td><td><code>*(p + 2)</code>는 두 칸 뒤의 값, <code>*p + 2</code>는 지금 값에 2를 더한 것</td></tr>
<tr><td>문자와 정수</td><td><code>'A' + 2</code>를 <code>%c</code>로 찍으면 C, <code>%d</code>로 찍으면 67. Python의 <code>"10" * 2</code>는 1010</td></tr>
</table>
`,
      quiz: [
        { q: '스택에 A, B, C를 순서대로 PUSH한 뒤 POP을 2번 했을 때 출력되는 순서는?', o: ['A, B', 'C, B', 'B, C', 'A, C'], a: 1, e: '스택은 나중에 넣은 것이 먼저 나오는 LIFO 구조이므로 마지막에 넣은 C가 먼저, 다음에 B가 나옵니다. A, B 순서로 나오는 것은 큐(FIFO)입니다.' },
        { q: '다음 중 스택을 이용하는 연산이 아닌 것은?', o: ['재귀 호출', '후위 표기법 계산', '깊이 우선 탐색', '선택 정렬'], a: 3, e: "선택 정렬은 가장 작은 값을 찾아 자리를 바꿀 뿐 스택이 필요 없습니다. 재귀 호출, 후위 표기법 계산, 깊이 우선 탐색은 가장 나중 것부터 꺼내는 스택을 쓰고, 너비 우선 탐색은 큐를 씁니다." },
        { q: '양쪽 끝에서 삽입과 삭제가 모두 가능한 자료구조는?', o: ['스택', '큐', '데크(Deque)', '트리'], a: 2, e: "데크(Double Ended Queue)는 양쪽 끝에서 모두 넣고 뺄 수 있습니다. 스택은 한쪽 끝에서만 넣고 빼며(후입선출), 큐는 한쪽으로 넣고 반대쪽으로 뺍니다(선입선출)." },
        { q: '트리 A(B(D, E), C(-, F))의 중위 순회 결과는? (A 루트, B·C는 A의 자식, D·E는 B의 자식, F는 C의 오른쪽 자식)', o: ['A B D E C F', 'D B E A C F', 'D E B F C A', 'D B E C F A'], a: 1, e: "중위 순회는 왼쪽 → 루트 → 오른쪽입니다. 왼쪽 부분 트리 B에서 D, B, E, 그다음 루트 A, 오른쪽 C는 왼쪽 자식이 없어 C, F 순서입니다. A B D E C F는 전위, D E B F C A는 후위 순회입니다." },
        { q: '중위 표기식 A*B+C를 후위 표기식으로 바꾼 것은?', o: ['AB*C+', '+*ABC', 'ABC*+', 'AB+C*'], a: 0, e: '곱셈이 먼저이므로 ((A*B)+C)로 묶고, 연산자를 각 괄호 뒤로 옮기면 AB*C+입니다. +*ABC는 연산자를 앞으로 옮긴 전위 표기입니다. ABC*+는 A+B*C를, AB+C*는 (A+B)*C를 후위 표기로 바꾼 것입니다.' },
        { q: '정점이 6개인 무방향 완전 그래프의 간선 수는?', o: ['21', '15', '30', '36'], a: 1, e: "완전 그래프는 모든 정점이 서로 연결되므로 간선 수는 n(n − 1) / 2 = 6 × 5 / 2 = 15입니다. 방향 그래프라면 양쪽 방향을 따로 세어 n(n − 1) = 30이 됩니다." },
        { q: '너비 우선 탐색(BFS)에 사용하는 자료구조는?', o: ['스택', '큐', '힙', '해시 테이블'], a: 1, e: 'BFS는 먼저 발견한 정점을 먼저 방문하므로 FIFO 구조인 큐를 씁니다. 깊이 우선 탐색(DFS)은 되돌아가야 하므로 스택이나 재귀 호출을 씁니다. 힙은 우선순위 큐를 만들 때, 해시 테이블은 키로 값을 바로 찾을 때 씁니다.' },
        { q: '변수명으로 사용할 수 없는 것은? (C 언어)', o: ['_count', 'score2', '2score', 'totalSum'], a: 2, e: '변수명은 숫자로 시작할 수 없으므로 2score는 오류입니다. 영문자나 밑줄(_)로 시작하고 그 뒤에는 숫자도 쓸 수 있으므로 나머지는 모두 올바릅니다.' },
        { q: 'C/Java에서 연산자 우선순위가 가장 높은 것은?', o: ['&&', '==', '+', '!'], a: 3, e: "단항 연산자 !가 가장 먼저이고, 그다음 산술(+), 관계(==), 논리(&&) 순서입니다. 대체로 단항 → 산술 → 관계 → 논리 → 조건 → 대입의 순서로 계산합니다." },
        { q: 'C에서 정수형 변수 a = 5일 때, 5 ^ 3의 결과는?', o: ['1', '6', '7', '125'], a: 1, e: "^는 두 비트가 다를 때만 1이 되는 XOR입니다. 0101 ^ 0011 = 0110이므로 6입니다. AND(&)라면 1, OR(|)라면 7이고, C에서 ^는 거듭제곱이 아니므로 125가 되지 않습니다." },
        { q: 'Python에서 변경할 수 없고(immutable) 순서가 있는 자료형은?', o: ['list', 'tuple', 'set', 'dict'], a: 1, e: '순서가 있고 만든 뒤 바꿀 수 없으면 tuple입니다. list는 순서가 있지만 바꿀 수 있고, set은 순서와 중복이 없으며, dict는 키로 값을 찾고 내용을 바꿀 수 있습니다.' },
        { type: 'short', q: '다음 C 코드의 출력 결과는?', code: R`
#include <stdio.h>
int main() {
    int a = 5, b, c;
    b = a++;
    c = ++a;
    printf("%d %d %d", a, b, c);
    return 0;
}`, ans: ['7 5 7'], e: 'b = a++는 5를 먼저 대입하고 a=6, c = ++a는 a=7로 만든 뒤 7을 대입 → a=7, b=5, c=7. 후위 증가(a++)는 값을 쓴 뒤 늘리고, 전위 증가(++a)는 늘린 뒤 값을 씁니다.' },
        { type: 'short', q: '이진 트리에서 차수가 2인 노드가 5개일 때 단말 노드의 수는?', ans: ['6', '6개'], e: '이진 트리에서는 항상 단말 노드 수가 차수 2인 노드 수보다 하나 많습니다(n₀ = n₂ + 1). 따라서 5 + 1 = 6개입니다.' },
        { q: "다음 C 코드의 출력 결과는?", code: "\n#include <stdio.h>\nint main() {\n    int x = 10, y = 3;\n    printf(\"%d %d\", x / y, x % y);\n    return 0;\n}", o: ["3.33 1", "3 1", "3 0", "1 3"], a: 1, e: "정수끼리 나누면 소수점 아래를 버리므로 10 / 3은 3이고, %는 나머지이므로 10 % 3은 1입니다. 3.33이 나오려면 x나 y 중 하나가 실수여야 합니다." },
        { q: "다음 C 코드의 출력 결과는?", code: "\n#include <stdio.h>\nint main() {\n    int i, s = 0;\n    for (i = 1; i <= 10; i += 3)\n        s += i;\n    printf(\"%d\", s);\n    return 0;\n}", o: ['12', '15', '22', '10'], a: 2, e: "i는 1에서 시작해 3씩 늘어 1, 4, 7, 10이 되고, 13은 조건 i &lt;= 10을 만족하지 않아 끝납니다. 따라서 합은 1 + 4 + 7 + 10 = 22입니다. 10을 빠뜨리면 12가 됩니다." },
        { q: "다음 Python 코드의 출력 결과는?", code: "\nprint(7 // 2, 7 % 2, 2 ** 3)", o: ["3.5 1 8", "3 1 8", "3 1 6", "4 1 8"], a: 1, e: "//는 몫만 구하므로 3, %는 나머지라 1, **는 거듭제곱이라 2³ = 8입니다. 7 / 2로 쓰면 3.5가 되고, 2 ** 3을 곱셈으로 잘못 보면 6이 됩니다." },
        { q: "다음 Java 코드의 출력 결과는?", code: "\npublic class Main {\n    public static void main(String[] args) {\n        int[] a = {1, 2, 3};\n        int s = 0;\n        for (int v : a) s += v * v;\n        System.out.print(s);\n    }\n}", o: ["6", "12", "14", "36"], a: 2, e: "배열의 각 값을 제곱해 더하므로 1 + 4 + 9 = 14입니다. 제곱하지 않고 더하면 6, 더한 뒤 제곱하면 36이 되므로 주의합니다." },
        { q: "큐에 A, B, C를 차례로 넣고(enqueue) 하나를 꺼낸(dequeue) 뒤 D를 넣었다. 다음에 꺼내지는 원소는?", o: ["B", "D", "A", "C"], a: 0, e: "큐는 먼저 넣은 것이 먼저 나옵니다(FIFO). A가 먼저 나가고 D는 맨 뒤에 들어가 B, C, D 순서로 남으므로 다음은 B입니다. 스택이라면 가장 나중에 넣은 D가 나옵니다." },
        { q: "후위 표기식 \"3 4 + 2 *\"를 계산한 결과는?", o: ['10', '11', '14', '9'], a: 2, e: "후위 표기식은 연산자를 만날 때마다 바로 앞의 두 값을 계산합니다. 3 4 +는 7이고, 7 2 *는 14입니다. 중위 표기로 쓰면 (3 + 4) * 2이고, 11은 3 + 4 * 2로 잘못 계산한 값입니다." },
        { q: "루트가 A이고, A의 왼쪽 자식 B·오른쪽 자식 C, B의 왼쪽 자식 D, C의 왼쪽 자식 E·오른쪽 자식 F인 이진 트리를 전위 순회한 결과는?", o: ["D B A E C F", "A B D C E F", "A B C D E F", "D B E F C A"], a: 1, e: "전위 순회는 루트 → 왼쪽 → 오른쪽이므로 A, B, D, C, E, F입니다. D B A E C F는 중위, D B E F C A는 후위, A B C D E F는 층마다 읽는 레벨 순회의 결과입니다." },
        { q: "다음 Python 코드의 출력 결과는?", code: "\na = [1, 2, 3]\nb = a * 2\na.append(4)\nprint(len(b), b[-1])", o: ["6 3", "8 4", "7 4", "6 4"], a: 0, e: "a * 2는 새 리스트 [1, 2, 3, 1, 2, 3]을 만듭니다. 이후 a에 4를 붙여도 b는 그대로라 길이 6, 마지막 값 3." },
        { q: "다음 C 코드의 출력 결과는?", code: "\n#include <stdio.h>\nint main() {\n    int a = 10, b = 3;\n    printf(\"%d %d %.1f\", a / b, a % b, (float)a / b);\n    return 0;\n}", o: ["3 1 3.0", "3 1 3.3", "3 0 3.3", "3.3 1 3.3"], a: 1, e: "정수끼리 나누면 몫만 남아 3, 나머지 1. (float)로 바꾼 뒤 나누면 3.333… → %.1f로 3.3." },
        { q: "해싱에서 충돌(Collision)을 해결하는 방법이 아닌 것은?", o: ["선형 조사법", "이차 조사법", "체이닝", "이진 탐색"], a: 3, e: "충돌 해결: 개방 주소법(선형·이차 조사, 이중 해싱), 체이닝. 이진 탐색은 정렬된 자료의 탐색 방법입니다." },
        { q: "이진 탐색(Binary Search)을 적용하기 위한 전제 조건은?", o: ["데이터가 연결 리스트로 저장되어야 한다.", "데이터의 개수가 홀수여야 한다.", "데이터에 중복이 없어야 한다.", "데이터가 정렬되어 있어야 한다."], a: 3, e: "이진 탐색은 정렬된 배열에서 가운데 값과 비교해 범위를 절반씩 줄입니다. 위치로 바로 찾을 수 있는 배열이 알맞고, 개수나 중복 여부는 상관없습니다." },
        { q: "평균 시간 복잡도가 O(n log n)인 정렬 알고리즘은?", o: ["삽입 정렬", "선택 정렬", "버블 정렬", "퀵 정렬"], a: 3, e: "퀵·힙·병합 정렬은 평균 O(n log n), 버블·삽입·선택 정렬은 O(n²)." },
        { q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int i = 3, j;
    j = i++ + 2;
    printf("%d %d", i, j);
    return 0;
}`, o: ["3 5", "4 5", "3 6", "4 6"], a: 1, e: "후위 증가이므로 증가 전 값 3으로 계산해 j = 5가 되고, 그 뒤 i가 4가 됩니다." },
        { q: "루트의 깊이를 1이라고 할 때, 깊이가 4인 포화 이진 트리의 전체 노드 수는?", o: ["8", "15", "16", "31"], a: 1, e: "깊이가 k인 포화 이진 트리의 전체 노드 수는 2ᵏ − 1이므로 2⁴ − 1 = 15입니다. 8은 마지막 단계에 있는 노드 수(2³)이고, 31은 깊이가 5일 때의 전체 노드 수입니다." },
        { q: "다음 Python 코드의 출력 결과는?", code: R`
a = [1, 2, 3]
print(a * 2, len(a + [4]))`, o: ["[2, 4, 6] 4", "[2, 4, 6] 3", "[1, 2, 3, 1, 2, 3] 4", "[1, 2, 3, 1, 2, 3] 3"], a: 2, e: "리스트 * 2는 각 값을 두 배로 만드는 것이 아니라 리스트를 두 번 이어 붙입니다. a + [4]는 원소가 4개인 새 리스트입니다." },
        { q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int a = 6, b = 3;
    printf("%d %d %d", a & b, a | b, a >> 1);
    return 0;
}`, o: ["1 1 3", "2 7 3", "2 9 12", "3 6 3"], a: 1, e: "6 = 110(2), 3 = 011(2) → AND 010 = 2, OR 111 = 7. 6 >> 1은 오른쪽으로 한 비트 밀어 3입니다." },
        { q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    public static void main(String[] args) {
        int x = 5, y = 10;
        boolean r = x > 3 || ++y > 10;
        System.out.print(r + " " + y);
    }
}`, o: ["true 11", "false 10", "false 11", "true 10"], a: 3, e: "||는 왼쪽이 참이면 오른쪽을 계산하지 않는 단락 평가를 합니다. x > 3이 참이라 ++y가 실행되지 않으므로 결과는 true이고 y는 처음 값 10 그대로입니다." },
        { q: "배열과 비교한 연결 리스트(Linked List)의 특징으로 옳은 것은?", o: ["다른 자료를 옮기지 않고 삽입·삭제할 수 있다.", "인덱스로 원하는 원소에 바로 접근할 수 있다.", "반드시 연속된 기억 공간에 저장해야 한다.", "포인터를 저장할 공간이 필요 없다."], a: 0, e: "연결 리스트는 노드의 포인터만 바꾸면 되지만, 원하는 원소를 찾으려면 처음부터 차례로 따라가야 하고 포인터를 저장할 공간이 더 필요합니다." },
        { q: "중위 표기식 (A+B)*C를 전위(Prefix) 표기식으로 바꾼 것은?", o: ["AB+C*", "+A*BC", "*+ABC", "*A+BC"], a: 2, e: "연산자를 피연산자 앞에 씁니다. (A+B) → +AB, 전체 → *+ABC. AB+C*는 후위 표기식입니다. +A*BC는 A+B*C를, *A+BC는 A*(B+C)를 전위 표기로 바꾼 것입니다." },
        { q: "정점이 7개인 연결 그래프에서 만든 신장 트리의 간선 수는?", o: ["5개", "6개", "7개", "8개"], a: 1, e: "신장 트리는 모든 정점을 포함하면서 사이클이 없는 부분 그래프로, 간선 수는 정점 수 - 1입니다. 따라서 7 - 1 = 6개이고, 간선이 하나라도 더 있으면 사이클이 생깁니다." },
        { q: "마지막 레벨을 제외한 모든 레벨이 꽉 차 있고, 마지막 레벨은 왼쪽부터 채워진 트리는?", o: ["사향 트리", "신장 트리", "완전 이진 트리", "AVL 트리"], a: 2, e: "완전 이진 트리의 정의이며 힙이 이 모양을 씁니다. 사향 트리는 한쪽으로 치우친 트리, 신장 트리는 그래프의 모든 정점을 사이클 없이 이은 것, AVL 트리는 좌우 높이 차가 1 이하인 이진 탐색 트리입니다." },
        { q: "이진 탐색 트리를 중위 순회(Inorder)했을 때 나오는 값의 순서는?", o: ["오름차순", "내림차순", "입력한 순서", "레벨이 낮은 순서"], a: 0, e: "이진 탐색 트리는 왼쪽 서브트리 값이 루트보다 작고 오른쪽 서브트리 값이 루트보다 큽니다. 중위 순회는 왼쪽, 루트, 오른쪽 순서로 방문하므로 오름차순으로 나옵니다. 내림차순은 오른쪽, 루트, 왼쪽 순서로 방문할 때 나오고, 레벨이 낮은 순서로 방문하는 것은 너비 우선 탐색입니다." },
        { q: "최소 비용 신장 트리를 만들 때, 한 정점에서 시작해 연결된 정점을 하나씩 넓혀 가는 알고리즘은?", o: ["크루스칼(Kruskal)", "다익스트라(Dijkstra)", "플로이드(Floyd)", "프림(Prim)"], a: 3, e: "프림은 한 정점에서 시작해 확장합니다. 크루스칼은 정점과 상관없이 가중치가 작은 간선부터 사이클이 생기지 않게 고릅니다. 다익스트라는 한 정점에서 다른 정점까지, 플로이드는 모든 정점 사이의 최단 경로를 구합니다." },
        { q: "C언어의 기억 클래스 가운데, 선언한 변수에 주소 연산자(&amp;)를 쓸 수 없는 것은?", o: ["auto", "static", "extern", "register"], a: 3, e: "register는 변수를 메모리 대신 CPU 레지스터에 두어 달라고 요청하는 것이라 주소를 구할 수 없습니다. auto는 함수 안의 보통 지역 변수, static은 프로그램이 끝날 때까지 값을 유지하는 변수, extern은 다른 파일에 있는 전역 변수를 가져다 쓰는 선언입니다." },
        { q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int a = 3, b = 4, c = 3;
    int r1, r2, r3;
    r1 = b <= 4 || c == 2;
    r2 = (a > 0) && (b < 5);
    r3 = !c;
    printf("%d", r1 + r2 + r3);
    return 0;
}`, o: ["0", "1", "2", "3"], a: 2, e: "관계·논리 연산의 결과는 참이면 1, 거짓이면 0입니다. b &lt;= 4가 참이라 r1은 1, a &gt; 0과 b &lt; 5가 모두 참이라 r2도 1입니다. c는 0이 아니므로 참이고 !c는 0이라 합은 2입니다." },
        { q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int i = 0;
    while (1) {
        if (i == 4) break;
        ++i;
    }
    printf("i = %d", i);
    return 0;
}`, o: ["i = 0", "i = 3", "i = 4", "i = 5"], a: 2, e: "while (1)은 조건이 항상 참이라 break를 만나야 끝납니다. i는 0부터 1씩 커지다가 4가 되면 ++i를 실행하기 전에 break로 빠져나오므로 4가 출력됩니다." },
        { q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int a = 5, b = 9;
    printf("%d", a ^ b | a & b);
    return 0;
}`, o: ["1", "12", "13", "14"], a: 2, e: "비트 연산자의 우선순위는 &amp;, ^, | 순서입니다. 5는 0101, 9는 1001이므로 a &amp; b는 0001(1), a ^ b는 1100(12)이고, 둘을 |로 합치면 1101이라 13입니다." },
        { q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int a[] = {3, 6, 9, 12};
    int *p = a;
    printf("%d ", *(p + 2));
    printf("%d", *p + 2);
    return 0;
}`, o: ["9 5", "9 9", "6 5", "5 9"], a: 0, e: "*(p + 2)는 p에서 두 칸 뒤에 있는 a[2]의 값 9입니다. *p + 2는 *가 +보다 먼저라 a[0]의 값 3에 2를 더한 5입니다. 괄호가 어디에 있는지로 주소를 옮기는지 값을 더하는지가 갈립니다." },
        { q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int a[2][3] = {{1, 2}, {4}};
    printf("%d ", a[0][2]);
    printf("%d", a[1][0] + a[1][1]);
    return 0;
}`, o: ["0 4", "4 4", "0 5", "2 4"], a: 0, e: "배열을 일부만 초기화하면 나머지 칸은 0이 됩니다. 첫 행은 {1, 2, 0}, 둘째 행은 {4, 0, 0}이므로 a[0][2]는 0이고, a[1][0] + a[1][1]은 4 + 0 = 4입니다." },
        { q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int cnt = 0;
    for (int i = 1; i <= 4; i++)
        for (int j = i; j <= 4; j++)
            cnt++;
    printf("%d", cnt);
    return 0;
}`, o: ["10", "12", "16", "20"], a: 0, e: "안쪽 반복문은 j가 i부터 시작하므로 i가 1일 때 4번, 2일 때 3번, 3일 때 2번, 4일 때 1번 실행됩니다. 모두 더하면 4 + 3 + 2 + 1 = 10입니다. j가 1부터 시작했다면 16번입니다." },
        { q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int n = 5;
    do {
        printf("%d", n);
        n -= 2;
    } while (n > 0);
    return 0;
}`, o: ["5", "53", "531", "5310"], a: 2, e: "do-while은 본문을 먼저 실행한 뒤 조건을 봅니다. 5를 찍고 3, 3을 찍고 1, 1을 찍고 -1이 되며, -1 &gt; 0이 거짓이라 끝납니다. 줄바꿈이나 공백이 없어 531로 이어집니다." },
        { q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    int s = 0;
    for (int i = 0; i < 4; i++) {
        switch (i % 3) {
            case 0: s += 1;
            case 1: s += 2; break;
            case 2: s += 4;
        }
    }
    printf("%d", s);
    return 0;
}`, o: ["7", "8", "9", "12"], a: 3, e: "case 0에는 break가 없어 case 1까지 이어서 실행되므로 1 + 2 = 3이 더해집니다. i가 0이면 3, 1이면 2, 2면 4, 3이면 3 % 3이 0이라 다시 3이 더해져 모두 12입니다. break가 있다고 보면 8로 잘못 계산합니다." },
        { q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    public static void main(String[] args) {
        int a = 10;
        a %= 4;
        a <<= 2;
        a -= 3;
        System.out.print(a);
    }
}`, o: ["5", "8", "11", "13"], a: 0, e: "복합 대입 연산자를 차례로 계산합니다. 10을 4로 나눈 나머지는 2, 2를 왼쪽으로 두 칸 옮기면 2 × 4 = 8, 여기서 3을 빼면 5입니다. &lt;&lt;는 한 칸마다 2를 곱하는 것과 같습니다." },
        { q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    public static void main(String[] args) {
        int s = 0;
        for (int i = 1; i <= 10; i++) {
            if (i % 3 == 0) continue;
            if (i > 7) break;
            s += i;
        }
        System.out.print(s);
    }
}`, o: ["10", "12", "15", "19"], a: 3, e: "continue는 이번 회차만 건너뛰고, break는 반복문을 끝냅니다. 3과 6은 continue로 빠지고 i가 8이 되면 break로 끝나므로 1 + 2 + 4 + 5 + 7 = 19입니다." },
        { q: "다음 Python 코드의 출력 결과는?", code: R`
s = 0
for i in range(2, 11, 3):
    s += i
print(s)`, o: ["10", "13", "15", "26"], a: 2, e: "range(2, 11, 3)은 2부터 3씩 커지며 11은 포함하지 않으므로 2, 5, 8이고 합은 15입니다. 끝값인 11까지 더하면 26이 되어 틀립니다." },
        { q: "다음 Python 코드의 출력 결과는?", code: R`
n = 10
c = 0
while n > 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = n * 3 + 1
    c += 1
print(c)`, o: ["5", "6", "7", "8"], a: 1, e: "짝수면 2로 나누고 홀수면 3을 곱해 1을 더합니다. 10 → 5 → 16 → 8 → 4 → 2 → 1로 여섯 번 바뀐 뒤 n이 1이 되어 반복이 끝납니다. 처음 값 10까지 세면 7로 잘못 셉니다." },
        { q: "다음 Python 코드의 출력 결과는?", code: R`
a = "10"
b = 20
print(a * 2, int(a) + b)`, o: ["1010 30", "20 30", "1010 1020", "20 1020"], a: 0, e: "따옴표로 묶은 \"10\"은 문자열이라 * 2는 두 번 이어 붙인 1010입니다. int(a)로 정수로 바꾼 뒤에는 10 + 20 = 30으로 계산됩니다. 문자열과 정수를 그대로 더하면 TypeError가 납니다." },
        { q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    char c = 'A';
    for (int i = 0; i < 3; i++)
        printf("%c", c + i * 2);
    return 0;
}`, o: ["ACE", "ABC", "BDF", "CEG"], a: 0, e: "문자는 코드값인 정수로 계산되므로 'A'에 0, 2, 4를 더하면 A, C, E가 됩니다. %c로 출력해 문자로 보이고, %d로 출력했다면 65, 67, 69입니다." },
        { q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int f(int n) {
    if (n <= 1) return 1;
    return n * f(n - 2);
}
int main() {
    printf("%d", f(7));
    return 0;
}`, o: ["28", "105", "210", "5040"], a: 1, e: "자기 자신을 부를 때 n이 2씩 줄어듭니다. f(7) = 7 × f(5) = 7 × 5 × f(3) = 7 × 5 × 3 × f(1)이고 f(1)은 1이라 105입니다. 1씩 줄어드는 팩토리얼로 보면 5040이 됩니다." },
        { q: "스택과 큐에 대한 설명으로 옳지 않은 것은?", o: ["스택은 나중에 넣은 자료가 먼저 나온다.", "큐는 먼저 넣은 자료가 먼저 나온다.", "큐는 한쪽 끝에서만 넣고 꺼낸다.", "함수를 부를 때 돌아올 주소는 스택에 저장한다."], a: 2, e: "큐는 한쪽 끝(rear)에서 넣고 반대쪽 끝(front)에서 꺼내는 자료구조입니다. 한쪽 끝에서만 넣고 꺼내는 것은 스택이고, 양쪽 끝에서 모두 넣고 꺼내는 것은 데크입니다." },
        { q: "트리와 그래프에 대한 설명으로 옳은 것을 모두 고른 것은?<ul class=\"sts\"><li>ㄱ. 깊이 우선 탐색에는 스택을 쓴다.</li><li>ㄴ. 신장 트리에는 사이클이 없다.</li><li>ㄷ. 이진 트리는 자식이 둘 이하인 노드로 이루어진다.</li><li>ㄹ. 전위 순회는 루트를 맨 마지막에 방문한다.</li></ul>", o: ["ㄴ, ㄷ", "ㄷ, ㄹ", "ㄱ, ㄴ, ㄷ", "ㄱ, ㄴ, ㄹ"], a: 2, e: "전위 순회는 루트, 왼쪽, 오른쪽의 순서로 루트를 가장 먼저 방문합니다. 루트를 맨 마지막에 방문하는 것은 왼쪽, 오른쪽, 루트 순서인 후위 순회입니다." },
        { q: "다음은 연산의 결과에 대한 설명이다. ㉠, ㉡에 들어갈 말로 옳은 것은?<p class=\"fill\"><code>7 / 2</code>의 값은 Java에서 <b>㉠</b>이고 Python에서 <b>㉡</b>이다.</p>", o: ["㉠ 3, ㉡ 3.0", "㉠ 4, ㉡ 3.5", "㉠ 4, ㉡ 3.0", "㉠ 3, ㉡ 3.5"], a: 3, e: "Java와 C에서는 정수끼리 나누면 소수점 아래를 버려 3이 되고, Python의 / 연산자는 정수끼리 나누어도 실수를 돌려주어 3.5가 됩니다. Python에서 몫만 구하려면 //를 씁니다." }
      ] },
    { no: 2, title: '언어특성 활용', topics: ['절차적 프로그래밍 언어', '객체지향 프로그래밍 언어', '스크립트 언어', '선언형 언어'],
      lead: '프로그래밍 패러다임별 특징과 대표 언어, Java 객체지향 문법(클래스, 상속, 오버라이딩, 추상 클래스, 인터페이스)을 정리합니다.',
      html: R`
<h2>절차적 프로그래밍 언어</h2>
<p>일련의 처리 절차를 정해진 문법에 따라 <b>순서대로</b> 기술하는 언어. 프로그램이 처리되는 절차를 명시하며, 함수(프로시저) 단위로 구성합니다.</p>
<ul>
<li>특징: 컴퓨터의 처리 구조와 유사해 실행 속도 빠름, 같은 코드를 복사하지 않고 다른 위치에서 호출해 사용 가능, 모듈 구성 용이, 구조적 프로그래밍 가능</li>
<li>단점: 프로그램 분석 어려움, 유지보수·코드 수정 어려움</li>
<li>대표 언어:
  <ul>
  <li><b>C</b>: 1972년 데니스 리치. UNIX 운영체제 구성 목적, 고급·저급 언어 특징 모두, 이식성 좋음, 포인터</li>
  <li><b>ALGOL</b>: 수치 계산·논리 연산 위한 과학 기술 계산용 언어, PASCAL과 C의 모체</li>
  <li><b>COBOL</b>: 사무 처리용 언어, 영어 문장 형식</li>
  <li><b>FORTRAN</b>: 과학 기술 계산용, 수학·공학 공식 표현</li>
  <li>BASIC, PASCAL</li>
  </ul></li>
</ul>
<h3>C 언어 핵심 문법</h3>
[[code]]
#include <stdio.h>

int sum(int arr[], int n) {          /* 배열은 주소로 전달 */
    int s = 0;
    for (int i = 0; i < n; i++) s += arr[i];
    return s;
}

int main(void) {
    int a[5] = {1, 2, 3, 4, 5};
    int *p = a;                       /* p는 a[0]의 주소 */
    printf("%d\n", *(p + 2));         /* 3 */
    printf("%d\n", sum(a, 5));        /* 15 */

    char s[] = "KOREA";
    printf("%c %s\n", s[1], s + 2);   /* O REA */
    return 0;
}
[[/code]]
<p>printf 서식: <code>%d</code> 10진 정수, <code>%o</code> 8진, <code>%x</code> 16진, <code>%c</code> 문자, <code>%s</code> 문자열, <code>%f</code> 실수, <code>%5d</code> 5칸 오른쪽 정렬, <code>%-5d</code> 왼쪽 정렬, <code>%.2f</code> 소수 둘째 자리. 이스케이프: <code>\n</code> 줄바꿈, <code>\t</code> 탭, <code>\0</code> 널 문자.</p>
<p>구조체: <code>struct</code>로 여러 타입을 묶음. 멤버 접근 <code>변수.멤버</code>, 포인터로는 <code>포인터-&gt;멤버</code> (= <code>(*포인터).멤버</code>).</p>
<p>공용체: <code>union</code>은 구조체와 쓰는 법이 비슷하지만 <b>모든 멤버가 같은 메모리를 함께 씁니다</b>. 그래서 크기는 멤버의 합이 아니라 가장 큰 멤버에 맞춰지고, 한 멤버에 값을 넣으면 다른 멤버의 값도 바뀝니다.</p>

<h2>객체지향 프로그래밍 언어</h2>
<p>현실 세계의 개체를 <b>객체</b>로 표현하고, 객체 간 메시지 교환으로 프로그램을 구성하는 언어. 캡슐화, 상속, 다형성, 추상화, 정보 은닉 (1과목 1.3.2 참고).</p>
<ul>
<li>장점: 상속으로 재사용·확장 용이, 사용자와 개발자 사이의 이해 쉬움, 대형 프로젝트 적합</li>
<li>단점: 구현 시 처리 시간 지연</li>
<li>대표 언어: <b>Java</b>(썬 마이크로시스템즈, JVM으로 플랫폼 독립적, 바이트 코드), <b>C++</b>(C에 객체지향 추가), <b>C#</b>(MS), <b>Smalltalk</b>(최초의 순수 객체지향, GUI 제공), Python, Kotlin, Swift</li>
</ul>
<h3>Java 객체지향 문법</h3>
[[code]]
abstract class Animal {                 // 추상 클래스: 객체 생성 불가
    protected String name;
    Animal(String name) { this.name = name; }
    abstract String sound();            // 추상 메소드: 하위에서 반드시 구현
    void print() { System.out.println(name + ": " + sound()); }
}

class Dog extends Animal {              // 상속
    Dog(String name) { super(name); }   // 부모 생성자 호출
    @Override
    String sound() { return "멍멍"; }   // 오버라이딩
}

interface Runner { void run(); }        // 인터페이스: 추상 메소드 집합

class Cheetah extends Animal implements Runner {
    Cheetah() { super("치타"); }
    String sound() { return "..."; }
    public void run() { System.out.println("빠르게"); }
}

public class Main {
    public static void main(String[] args) {
        Animal a = new Dog("바둑이");    // 업캐스팅: 부모 타입으로 자식 객체 참조
        a.print();                       // 바둑이: 멍멍 (동적 바인딩 → 자식 메소드)
    }
}
[[/code]]
<table>
<tr><th>개념</th><th>설명</th></tr>
<tr><td><mark>오버로딩</mark></td><td>같은 클래스에서 <b>이름은 같고 매개변수의 개수나 타입이 다른</b> 메소드 여러 개 정의 (반환형만 다른 것은 불가)</td></tr>
<tr><td><mark>오버라이딩</mark></td><td>상위 클래스의 메소드를 하위 클래스에서 <b>같은 시그니처로 재정의</b>. 부모 타입 변수로 호출해도 실제 객체(자식)의 메소드 실행</td></tr>
<tr><td><code>this</code> / <code>super</code></td><td>현재 객체 / 부모 객체 참조. <code>super()</code>는 부모 생성자 호출(생성자 첫 줄)</td></tr>
<tr><td><code>static</code></td><td>클래스 소속. 객체 생성 없이 <code>클래스명.멤버</code>로 사용, 모든 객체가 공유. static 메소드는 오버라이딩되지 않음(숨김)</td></tr>
<tr><td><code>final</code></td><td>변수: 상수 / 메소드: 오버라이딩 금지 / 클래스: 상속 금지</td></tr>
<tr><td><code>abstract</code></td><td>추상 클래스·메소드. 추상 클래스는 <code>new</code> 불가</td></tr>
<tr><td><code>interface</code></td><td>추상 메소드와 상수의 집합. <code>implements</code>로 구현, 다중 구현 가능</td></tr>
<tr><td>접근 제어자</td><td><code>public</code>(모두) &gt; <code>protected</code>(같은 패키지 + 상속) &gt; <code>default</code>(같은 패키지) &gt; <code>private</code>(같은 클래스)</td></tr>
</table>
<div class="trap"><strong>생성자 실행 순서</strong>자식 객체를 생성하면 <b>부모 생성자가 먼저</b> 실행된 뒤 자식 생성자가 실행됩니다. 실기 코드 추적의 단골 포인트입니다.</div>

<h2>스크립트 언어</h2>
<p>HTML 문서 안에 직접 프로그래밍 언어를 삽입해 사용하거나, 별도의 컴파일 없이 <b>인터프리터</b>로 바로 실행하는 언어.</p>
<table>
<tr><th>구분</th><th>설명</th><th>언어</th></tr>
<tr><td><mark>클라이언트용</mark></td><td>사용자의 웹 브라우저에서 해석·실행</td><td><b>JavaScript</b>(웹 페이지 동작 제어, 프로토타입 기반 객체지향), VBScript</td></tr>
<tr><td><mark>서버용</mark></td><td>서버에서 해석·실행 후 결과만 클라이언트로 전송</td><td><b>PHP</b>(Linux, Unix, Windows), <b>ASP</b>(Windows), <b>JSP</b>(Java 기반), Python</td></tr>
</table>
<ul>
<li><b>Python</b>: 귀도 반 로섬. 객체지향·인터프리터, 들여쓰기로 블록 구분, 문법 간결</li>
<li><b>쉘 스크립트</b>: 유닉스/리눅스 쉘 명령어를 나열(bash, sh, csh, ksh). 제어문: if, case, for, while, until, select</li>
<li><b>Basic</b>: 절차적·객체지향 지원, 교육용</li>
<li>특징: 개발 빠름, 컴파일 없이 실행, 실행 속도는 컴파일 언어보다 느림, 동적 타이핑</li>
</ul>
<h3>Python 핵심 문법</h3>
[[code]]
a = [1, 2, 3, 4, 5]
print(a[1:4])      # [2, 3, 4]     슬라이싱 [시작:끝(미포함)]
print(a[::-1])     # [5, 4, 3, 2, 1]
print(a[-1])       # 5

a.append(6)        # 끝에 추가
a.insert(0, 0)     # 0번 위치에 0 삽입
a.remove(3)        # 값 3 삭제
print(a.pop())     # 마지막 원소 꺼냄: 6

d = {'kim': 90, 'lee': 85}
for k, v in d.items():
    print(k, v)

s = {1, 2, 3}
s.add(4); s.update([5, 6]); s.remove(1)

print(" ".join(["a", "b"]))       # a b
print("a,b,c".split(","))         # ['a', 'b', 'c']
print([x * 2 for x in range(5)])  # [0, 2, 4, 6, 8]
print(list(range(1, 10, 3)))      # [1, 4, 7]
[[/code]]

<h2>선언형 언어</h2>
<p>프로그램이 수행해야 할 <b>문제(무엇)</b>를 기술하는 언어. "어떻게"(How)가 아니라 "무엇"(What)을 기술하며, 특정 알고리즘을 명시하지 않고 목표만 명시합니다.</p>
<table>
<tr><th>분류</th><th>설명</th><th>언어</th></tr>
<tr><td><mark>함수형 언어</mark></td><td>수학적 함수를 조합해 문제를 해결. 순수 함수, 불변성, 재귀, 고차 함수</td><td><b>LISP</b>(인공지능, 리스트 처리), Haskell, Erlang, Scala, Clojure</td></tr>
<tr><td><mark>논리형 언어</mark></td><td>규칙(사실과 규칙)에 대한 논리적 추론으로 문제 해결</td><td><b>PROLOG</b>(인공지능, 전문가 시스템)</td></tr>
<tr><td>마크업·질의 언어</td><td>문서 구조·데이터 질의를 선언</td><td><b>HTML</b>, <b>XML</b>, <b>SQL</b></td></tr>
</table>
<div class="memo"><strong>명령형 vs 선언형</strong>명령형(절차적·객체지향) = 어떻게(How) / 선언형(함수형·논리형·SQL·HTML) = 무엇을(What)</div>
<h3>코드 결과 문제에서 자주 보는 것</h3>
<table>
<tr><th>언어</th><th>읽는 방법</th></tr>
<tr><td>Java</td><td>재정의한 메소드는 <b>실제 객체</b>의 것, 필드는 변수의 <b>선언 타입</b>의 것. <code>static</code> 변수는 모든 객체가 함께 씀. <code>this(10)</code>은 같은 클래스의 다른 생성자를 부름. <code>String</code>의 메소드는 새 문자열을 돌려줄 뿐 원래 문자열은 그대로</td></tr>
<tr><td>Python 묶음</td><td><code>a[-3:]</code>은 뒤에서 세 개, <code>a[:2]</code>는 앞에서 두 개. <code>d.get("z", 0)</code>은 키가 없으면 0을 돌려주고 키를 만들지는 않음. 집합은 중복이 없고 <code>&amp;</code> 교집합, <code>|</code> 합집합, <code>-</code> 차집합</td></tr>
<tr><td>Python 함수</td><td><code>filter</code>는 거르고 <code>map</code>은 바꿈. <code>[x * y for x in a for y in b]</code>는 앞의 for가 바깥 반복. <code>def f(a, b=2)</code>에서 b를 주지 않으면 2</td></tr>
</table>
`,
      quiz: [
        { q: '프로그램이 수행해야 할 문제(무엇)를 기술하는 선언형 언어가 아닌 것은?', o: ['LISP', 'PROLOG', 'SQL', 'C'], a: 3, e: 'C는 처리 순서(어떻게)를 하나씩 적는 절차적(명령형) 언어입니다. LISP는 함수형, PROLOG는 논리형, SQL은 질의어로 모두 무엇을 원하는지 기술하는 선언형 언어입니다.' },
        { q: '서버에서 해석되어 실행된 후 결과만 클라이언트로 보내는 서버용 스크립트 언어가 아닌 것은?', o: ['PHP', 'ASP', 'JSP(Java Server Pages)', 'JavaScript'], a: 3, e: 'JavaScript는 클라이언트용 스크립트 언어입니다(Node.js 제외). PHP, ASP, JSP는 서버에서 실행되고 브라우저에는 그 결과로 만들어진 HTML만 보냅니다.' },
        { q: '1972년 데니스 리치가 UNIX 운영체제 구성을 목적으로 개발한 절차적 언어는?', o: ['C', 'ALGOL', 'COBOL', 'FORTRAN'], a: 0, e: '데니스 리치가 UNIX를 만들려고 개발한 언어가 C입니다. ALGOL은 수치 계산과 논리 연산, COBOL은 사무 처리, FORTRAN은 과학 기술 계산을 위해 만들어졌습니다.' },
        { q: 'Java에서 상위 클래스의 메소드를 하위 클래스에서 같은 시그니처로 재정의하는 것은?', o: ['오버로딩', '오버라이딩', '캡슐화', '인스턴스화'], a: 1, e: '상위 클래스의 메소드를 같은 시그니처로 다시 정의하면 오버라이딩입니다. 오버로딩은 한 클래스에서 이름은 같고 매개변수의 개수나 타입이 다른 메소드를 여러 개 두는 것입니다. 캡슐화는 데이터와 메소드를 하나로 묶는 것, 인스턴스화는 클래스로 객체를 만드는 것입니다.' },
        { q: 'Java에서 클래스 선언 시 상속을 금지하는 키워드는?', o: ['static', 'final', 'abstract', 'private'], a: 1, e: "final을 붙인 클래스는 상속할 수 없고, final 메소드는 오버라이딩할 수 없습니다. abstract는 반대로 상속해서 완성해야 하고, static은 객체 없이 쓰는 멤버, private은 접근 범위를 정합니다." },
        { q: 'Java 접근 제어자 중 같은 패키지 내부와 상속 관계의 하위 클래스에서 접근 가능한 것은?', o: ['public', 'protected', 'default', 'private'], a: 1, e: '같은 패키지와 다른 패키지의 하위 클래스까지 허용하면 protected입니다. default는 같은 패키지만, private는 같은 클래스만, public은 어디서나 접근할 수 있습니다.' },
        { type: 'short', q: '다음 Python 코드의 출력 결과는?', code: R`
a = [1, 2, 3, 4, 5, 6]
print(a[1:5:2])`, ans: ['[2, 4]', '[2,4]'], e: 'a[1:5:2]는 인덱스 1부터 5 직전까지 2칸씩 건너뛰므로 인덱스 1, 3의 값 2와 4를 고릅니다. 끝 인덱스 5는 포함되지 않아 a[5]의 6은 빠집니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
class A {
    A() { System.out.print("A"); }
}
class B extends A {
    B() { System.out.print("B"); }
}
public class Main {
    public static void main(String[] args) {
        new B();
    }
}`, ans: ['AB'], e: 'new B()를 부르면 B의 생성자가 맨 먼저 super()로 부모 A의 생성자를 부릅니다. 그래서 A가 먼저 출력되고 이어서 B가 출력되어 AB입니다.' },
        { q: "다음 중 객체지향 프로그래밍 언어가 아닌 것은?", o: ["Java", "C", "C#", "C++"], a: 1, e: "C에는 클래스와 상속이 없으므로 절차적 언어입니다. 여기에 객체지향 기능을 더한 것이 C++이고, Java와 C#도 클래스를 바탕으로 하는 객체지향 언어입니다." },
        { q: "스크립트 언어의 특징으로 옳은 것은?", o: ["반드시 기계어로 컴파일한 뒤 실행한다.", "소스 코드를 별도 컴파일 없이 인터프리터가 해석해 실행한다.", "실행 속도가 컴파일 언어보다 항상 빠르다.", "모든 변수의 자료형을 반드시 선언해야 한다."], a: 1, e: "JavaScript, Python, PHP, Shell 같은 스크립트 언어는 인터프리터가 소스를 바로 해석합니다. 그래서 보통 컴파일 언어보다 느리고, 자료형을 선언하지 않아도 되는 경우가 많습니다." },
        { q: "Java 인터페이스(interface)에 대한 설명으로 옳은 것은?", o: ["new로 직접 인스턴스를 만들 수 있다.", "extends로 상속하며 하나만 구현할 수 있다.", "한 클래스가 여러 인터페이스를 구현할 수 있다.", "모든 메소드는 private이어야 한다."], a: 2, e: "Java에서 클래스는 하나만 상속(extends)할 수 있지만 인터페이스는 여러 개를 구현(implements)할 수 있습니다. 인터페이스는 new로 직접 만들 수 없고, 추상 메소드는 public입니다." },
        { q: "객체지향의 특징 중 상위 클래스의 속성과 메소드를 하위 클래스가 물려받아 사용하는 것은?", o: ["다형성", "추상화", "캡슐화", "상속"], a: 3, e: "상속(Inheritance)은 상위 클래스의 속성과 메소드를 물려받아 재사용하고 확장하는 것입니다. 캡슐화는 데이터와 메소드를 묶는 것, 추상화는 공통된 핵심만 뽑는 것, 다형성은 같은 호출이 다르게 동작하는 것입니다." },
        { q: "도형 목록을 돌며 똑같이 draw()를 호출했더니 원 객체는 원을, 사각형 객체는 사각형을 그렸다. 이 동작을 가능하게 하는 객체지향의 특징은?", o: ["상속", "캡슐화", "정보 은닉", "다형성"], a: 3, e: "호출하는 쪽은 draw() 하나만 부르고 실제 동작은 객체마다 다르므로 다형성(Polymorphism)입니다. 여기서는 하위 클래스가 draw()를 재정의(오버라이딩)했습니다. 상속은 물려받는 것, 정보 은닉은 내부를 감추는 것입니다." },
        { q: "Java에서 객체를 만들지 않고 클래스 이름으로 바로 호출할 수 있는 메소드에 붙이는 키워드는?", o: ["abstract", "static", "final", "private"], a: 1, e: "static 메소드는 클래스에 속하므로 클래스명.메소드()로 호출합니다. abstract는 구현을 하위 클래스에 맡기고, final은 재정의를 막으며, private은 같은 클래스 안에서만 부르게 합니다." },
        { q: "Java 추상 클래스에 대한 설명으로 옳은 것은?", o: ["다른 클래스를 상속받을 수 없다.", "추상 메소드를 가질 수 있고 객체를 만들 수 없다.", "가진 메소드가 모두 추상 메소드여야만 한다.", "new로 바로 객체를 만들 수 있다."], a: 1, e: "추상 클래스는 일반 메소드와 추상 메소드를 함께 가질 수 있고, 하위 클래스가 추상 메소드를 구현한 뒤 객체를 만듭니다. 추상 클래스도 다른 클래스를 상속받을 수 있지만, new로 바로 객체를 만들 수는 없습니다." },
        { q: "선언형 언어 중 사실과 규칙을 논리식으로 표현해 문제를 푸는 논리형 언어는?", o: ["Haskell", "Prolog", "SQL", "LISP"], a: 1, e: "Prolog는 논리형, LISP·Haskell은 함수형 언어입니다. SQL은 원하는 데이터의 조건을 적는 질의 언어입니다. 넷 다 선언형 언어입니다." },
        { q: "다음 Python 코드의 출력 결과는?", code: "\nclass Animal:\n    def sound(self):\n        return \"...\"\nclass Dog(Animal):\n    def sound(self):\n        return \"Woof\"\nfor a in [Animal(), Dog()]:\n    print(a.sound(), end=\"/\")", o: ["Woof/.../", ".../.../", ".../Woof/", "Woof/Woof/"], a: 2, e: "Dog는 sound를 오버라이딩했으므로 Animal 객체는 \"...\", Dog 객체는 \"Woof\"를 반환합니다." },
        { q: "Java에서 하위 클래스의 생성자가 상위 클래스의 생성자를 호출할 때 사용하는 것은?", o: ["super()", "this()", "extends", "new"], a: 0, e: "super()는 상위 클래스의 생성자, this()는 같은 클래스의 다른 생성자를 호출합니다. 둘 다 생성자의 첫 문장이어야 합니다. extends는 상속을 선언하고, new는 객체를 만듭니다." },
        { q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    static void f(int x) { System.out.print("I"); }
    static void f(double x) { System.out.print("D"); }
    static void f(String x) { System.out.print("S"); }
    public static void main(String[] args) {
        f(3); f(3.0); f("3");
    }
}`, o: ["III", "DDS", "ISD", "IDS"], a: 3, e: "오버로딩된 메소드는 인수의 타입으로 고릅니다. 3은 int 버전이라 I, 3.0은 double 버전이라 D, \"3\"은 String 버전이라 S를 출력해 IDS입니다." },
        { q: "다음 중 함수형 프로그래밍 언어가 아닌 것은?", o: ["LISP", "Haskell", "COBOL", "Scheme"], a: 2, e: "COBOL은 사무 처리용 절차적(명령형) 언어입니다. LISP, Scheme, Haskell은 함수형 언어로 분류합니다." },
        { q: "다음 Python 코드의 출력 결과는?", code: R`
class A:
    n = 0
    def __init__(self):
        A.n += 1

x = A()
y = A()
print(A.n, x.n)`, o: ["1 1", "2 1", "2 2", "0 0"], a: 2, e: "n은 모든 객체가 함께 쓰는 클래스 변수입니다. 객체를 두 번 만들어 2가 되고, x에는 따로 n이 없으므로 x.n도 클래스 변수의 값 2입니다." },
        { q: "Java에서 한 클래스 안에 이름은 같고 매개변수의 개수나 타입이 다른 메소드를 여러 개 정의하는 것은?", o: ["오버로딩(Overloading)", "오버라이딩(Overriding)", "캡슐화(Encapsulation)", "직렬화(Serialization)"], a: 0, e: "오버라이딩은 상속받은 메소드를 하위 클래스에서 다시 정의하는 것입니다. 반환형만 다른 것은 오버로딩이 아닙니다. 캡슐화는 데이터와 메소드를 묶는 것, 직렬화는 객체를 저장하거나 보낼 수 있는 바이트열로 바꾸는 것입니다." },
        { q: "소스 코드를 바이트코드로 컴파일한 뒤 가상 머신(JVM)에서 실행해, 운영체제가 달라도 같은 프로그램을 실행할 수 있는 언어는?", o: ["C", "PHP", "어셈블리어", "Java"], a: 3, e: "Java 컴파일러(javac)가 만든 .class 파일을 각 운영체제용 JVM이 실행합니다. C와 어셈블리어는 CPU와 운영체제에 맞는 기계어로 바꿔 실행하고, PHP는 주로 웹 서버에서 실행하는 스크립트 언어입니다." },
        { q: "C 언어에서 int a와 char c[4]를 멤버로 갖는 공용체(union)의 크기는? (int는 4바이트)", o: ["1바이트", "4바이트", "5바이트", "8바이트"], a: 1, e: "공용체는 모든 멤버가 같은 메모리를 함께 쓰므로 가장 큰 멤버에 크기를 맞춥니다. 두 멤버가 모두 4바이트라 4바이트입니다. 같은 멤버로 구조체를 만들면 각자 자리를 차지해 8바이트가 됩니다." },
        { q: "다음 Java 코드의 출력 결과는?", code: R`
class P {
    int f(int x) { return x + 3; }
}
class C extends P {
    int f(int x) { return x * 2; }
}
public class Main {
    public static void main(String[] args) {
        P p = new C();
        System.out.print(p.f(4));
    }
}`, o: ["7", "8", "11", "15"], a: 1, e: "변수의 타입은 P이지만 실제로 만든 객체는 C입니다. 재정의한 메소드는 실제 객체의 것이 실행되므로 4 × 2 = 8입니다. 부모의 메소드가 실행된다고 보면 7이 됩니다." },
        { q: "다음 Java 코드의 출력 결과는?", code: R`
class A {
    static int s = 0;
    int n = 0;
    void inc() { s++; n++; }
}
public class Main {
    public static void main(String[] args) {
        A a = new A(), b = new A();
        a.inc();
        a.inc();
        b.inc();
        System.out.print(A.s + " ");
        System.out.print(a.n + " " + b.n);
    }
}`, o: ["3 2 1", "2 2 1", "3 3 3", "1 2 1"], a: 0, e: "static 변수 s는 클래스에 하나뿐이라 모든 객체가 함께 쓰고, n은 객체마다 따로 있습니다. inc()가 모두 세 번 불려 s는 3이고, a의 n은 2, b의 n은 1입니다." },
        { q: "다음 Java 코드의 출력 결과는?", code: R`
class P {
    String n = "P";
}
class C extends P {
    String n = "C";
    String get() { return n + super.n; }
}
public class Main {
    public static void main(String[] args) {
        P p = new C();
        System.out.print(p.n);
        System.out.print(((C) p).get());
    }
}`, o: ["PCP", "CCP", "PCC", "CPC"], a: 0, e: "필드는 재정의되지 않아 변수의 선언 타입을 따르므로 p.n은 부모의 P입니다. get()은 자식 클래스 안에서 실행되어 n은 자기 필드 C, super.n은 부모 필드 P입니다. 이어 붙이면 PCP입니다." },
        { q: "다음 Java 코드의 출력 결과는?", code: R`
interface S { int a(); }
class X implements S {
    public int a() { return 2; }
}
class Y implements S {
    public int a() { return 5; }
}
public class Main {
    public static void main(String[] args) {
        S[] s = { new X(), new Y(), new X() };
        int sum = 0;
        for (S v : s) sum += v.a();
        System.out.print(sum);
    }
}`, o: ["5", "6", "7", "9"], a: 3, e: "인터페이스 타입의 배열에는 그 인터페이스를 구현한 어떤 객체든 담을 수 있고, a()를 부르면 각 객체의 것이 실행됩니다. 2 + 5 + 2 = 9입니다." },
        { q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    public static void main(String[] args) {
        String a = "ab";
        a.toUpperCase();
        a += "c";
        System.out.print(a + a.length());
    }
}`, o: ["abc3", "ABc3", "ABC3", "ab2"], a: 0, e: "String은 바꿀 수 없는 객체라 toUpperCase()는 새 문자열을 돌려줄 뿐이고, 결과를 받지 않았으므로 a는 그대로 ab입니다. a += \"c\"는 이어 붙인 새 문자열을 a에 다시 넣으므로 abc가 되고 길이는 3입니다." },
        { q: "다음 Java 코드의 출력 결과는?", code: R`
class T {
    int v;
    T() { this(10); }
    T(int v) { this.v = v + 1; }
}
public class Main {
    public static void main(String[] args) {
        int a = new T().v;
        int b = new T(3).v;
        System.out.print(a + b);
    }
}`, o: ["10", "13", "14", "15"], a: 3, e: "매개변수가 없는 생성자는 this(10)으로 다른 생성자를 불러 v가 11이 됩니다. new T(3)은 v가 4이므로 합은 15입니다. 1을 더하는 것을 빠뜨리면 13, 한 번만 더하면 14가 됩니다." },
        { q: "다음 Python 코드의 출력 결과는?", code: R`
class A:
    def __init__(self):
        self.x = 3

class B(A):
    def __init__(self, y):
        super().__init__()
        self.y = y
    def s(self):
        return self.x + self.y

b = B(5)
print(b.x, b.y, b.s())`, o: ["3 5 8", "0 5 5", "5 5 10", "5 3 8"], a: 0, e: "super().__init__()이 부모의 생성자를 실행해 x에 3을 넣고, 이어서 y에 5를 넣습니다. s()는 둘을 더해 8입니다. super().__init__()을 부르지 않았다면 x가 만들어지지 않아 오류가 납니다." },
        { q: "다음 Python 코드의 출력 결과는?", code: R`
a = [10, 20, 30, 40, 50]
print(a[-3:], a[:2])`, o: ["[30, 40, 50] [10, 20]", "[30, 40, 50] [10, 20, 30]", "[30, 40] [10, 20]", "[50, 40, 30] [10, 20]"], a: 0, e: "a[-3:]은 뒤에서 세 번째부터 끝까지라 [30, 40, 50]이고, a[:2]는 처음부터 2번 앞까지라 [10, 20]입니다. 끝 번호의 원소는 들어가지 않고, 간격을 -1로 주지 않는 한 순서는 뒤집히지 않습니다." },
        { q: "다음 Python 코드의 출력 결과는?", code: R`
d = {"a": 1, "b": 2}
d["a"] = 5
d["c"] = d.get("z", 0) + 3
print(len(d), sum(d.values()))`, o: ["3 10", "4 11", "3 6", "4 10"], a: 0, e: "이미 있는 키 a에 넣으면 값만 5로 바뀌고, get(\"z\", 0)은 키가 없어 0을 돌려줄 뿐 z를 만들지는 않습니다. c는 0 + 3 = 3이므로 키는 a, b, c의 3개, 값의 합은 5 + 2 + 3 = 10입니다." },
        { q: "다음 Python 코드의 출력 결과는?", code: R`
a = {1, 2, 3, 2}
b = {2, 3, 4}
print(len(a), a & b, a - b)`, o: ["3 {2, 3} {1}", "4 {2, 3} {1}", "3 {1, 2, 3, 4} {1}", "3 {2, 3} {4}"], a: 0, e: "집합은 중복을 허용하지 않아 a는 {1, 2, 3}이고 크기는 3입니다. &amp;는 양쪽에 모두 있는 교집합 {2, 3}, -는 a에만 있는 차집합 {1}입니다. 모두 합치는 합집합은 |입니다." },
        { q: "다음 Python 코드의 출력 결과는?", code: R`
a = [1, 2, 3, 4]
b = filter(lambda x: x % 2, a)
print(list(map(lambda x: x + 3, b)))`, o: ["[4, 6]", "[5, 7]", "[4, 5, 6, 7]", "[1, 3]"], a: 0, e: "filter가 먼저 2로 나눈 나머지가 0이 아닌(참인) 홀수 1과 3만 남기고, map이 그 값에 3을 더해 [4, 6]이 됩니다. filter는 거르고 map은 바꾼다고 구분합니다." },
        { q: "다음 Python 코드의 출력 결과는?", code: R`
a = [1, 2]
b = [3, 4]
print([x * y for x in a for y in b])`, o: ["[3, 4, 6, 8]", "[3, 6, 4, 8]", "[3, 8]", "[4, 5, 5, 6]"], a: 0, e: "for가 두 개인 내포는 앞의 for가 바깥 반복입니다. x가 1일 때 y가 3, 4라 3, 4가 나오고, x가 2일 때 6, 8이 나옵니다. 같은 자리끼리만 곱한 [3, 8]은 zip을 썼을 때의 결과입니다." },
        { q: "다음 Python 코드의 출력 결과는?", code: R`
def f(a, b=2):
    return a * b

print(f(3), f(3, 4), f(b=1, a=5))`, o: ["6 12 5", "6 12 1", "2 12 5", "6 7 5"], a: 0, e: "b를 주지 않은 f(3)은 기본값 2를 써서 3 × 2 = 6, f(3, 4)는 12입니다. f(b=1, a=5)처럼 이름을 붙이면 순서와 상관없이 a가 5, b가 1이 되어 5입니다." },
        { q: "객체지향 언어의 특징에 대한 설명으로 옳지 않은 것은?", o: ["캡슐화는 데이터와 메소드를 하나로 묶는 것이다.", "상속은 상위 클래스의 속성과 메소드를 물려받는 것이다.", "정보 은닉은 내부 데이터를 모두 공개하는 것이다.", "추상화는 중요한 특징만 골라 나타내는 것이다."], a: 2, e: "정보 은닉은 객체 안의 데이터를 밖에서 직접 건드리지 못하게 감추고, 정해진 메소드로만 다루게 하는 것입니다. Java에서는 private으로 감추고 공개된 메소드로 접근합니다." },
        { q: "Java의 클래스와 상속에 대한 설명으로 옳은 것을 모두 고른 것은?<ul class=\"sts\"><li>ㄱ. 추상 클래스로는 객체를 바로 만들 수 없다.</li><li>ㄴ. 한 클래스는 여러 인터페이스를 구현할 수 있다.</li><li>ㄷ. 한 클래스는 여러 클래스를 extends로 상속할 수 있다.</li><li>ㄹ. final 메소드는 자식 클래스에서 재정의할 수 있다.</li></ul>", o: ["ㄱ, ㄴ", "ㄴ, ㄷ", "ㄴ, ㄹ", "ㄱ, ㄷ, ㄹ"], a: 0, e: "Java는 클래스의 다중 상속을 허용하지 않아 extends 뒤에는 클래스를 하나만 적습니다. final을 붙인 메소드는 재정의할 수 없고, final 클래스는 상속할 수 없습니다." },
        { q: "다음은 상속과 프로그래밍 패러다임에 대한 설명이다. ㉠, ㉡에 들어갈 말로 옳은 것은?<p class=\"fill\">자식 객체를 만들면 <b>㉠</b> 생성자의 본문이 먼저 실행되며, SQL처럼 무엇을 구할지만 적는 언어는 <b>㉡</b> 언어이다.</p>", o: ["㉠ 부모, ㉡ 선언형", "㉠ 부모, ㉡ 명령형", "㉠ 자식, ㉡ 선언형", "㉠ 자식, ㉡ 명령형"], a: 0, e: "자식 생성자는 먼저 부모 생성자를 호출하므로 부모 쪽 본문이 먼저 실행됩니다. 선언형은 무엇을, 명령형은 어떻게를 적습니다. 절차적·객체지향 언어는 명령형, 함수형·논리형 언어와 SQL은 선언형입니다." }
      ] },
    { no: 3, title: '라이브러리 활용', topics: ['라이브러리', '데이터 입출력', '예외 처리', '프로토타입'],
      lead: '언어별 표준 라이브러리, 입출력 함수, 예외 처리(try-catch-finally), 함수 프로토타입을 정리합니다.',
      html: R`
<h2>라이브러리</h2>
<p><mark>라이브러리</mark>는 프로그램을 효율적으로 개발할 수 있도록 자주 사용하는 함수나 데이터들을 미리 만들어 모아 놓은 집합체입니다.</p>
<ul>
<li><b>표준 라이브러리</b>: 프로그래밍 언어에 기본적으로 포함</li>
<li><b>외부 라이브러리</b>: 별도의 파일을 설치해야 하는 라이브러리(개발자들이 필요한 기능을 만들어 공유)</li>
</ul>
<h3>C 표준 라이브러리 (헤더 파일)</h3>
<table>
<tr><th>헤더</th><th>기능</th><th>주요 함수</th></tr>
<tr><td><code>stdio.h</code></td><td>데이터 입출력</td><td>printf, scanf, fprintf, fscanf, fopen, fclose, getchar, putchar, gets, puts</td></tr>
<tr><td><code>math.h</code></td><td>수학 함수</td><td>sqrt, pow, abs(정수는 stdlib), fabs, sin, cos, exp, log, ceil, floor</td></tr>
<tr><td><code>string.h</code></td><td>문자열 처리</td><td><b>strlen</b>(길이), <b>strcpy</b>(복사), <b>strcat</b>(연결), <b>strcmp</b>(비교: 같으면 0), strncpy, strchr, strstr</td></tr>
<tr><td><code>stdlib.h</code></td><td>자료형 변환, 난수, 메모리 할당</td><td><b>atoi</b>(문자열→정수), atof, itoa, <b>rand</b>, srand, <b>malloc</b>, calloc, realloc, <b>free</b>, exit, qsort</td></tr>
<tr><td><code>time.h</code></td><td>시간 처리</td><td>time, clock, difftime</td></tr>
<tr><td><code>ctype.h</code></td><td>문자 분류·변환</td><td>isdigit, isalpha, isupper, toupper, tolower</td></tr>
</table>
<h3>Java 표준 라이브러리 (패키지)</h3>
<table>
<tr><th>패키지</th><th>내용</th></tr>
<tr><td><code>java.lang</code></td><td>기본 클래스. <b>import 없이 사용</b>. String, System, Math, Integer, Thread, Object</td></tr>
<tr><td><code>java.util</code></td><td>날짜, 컬렉션(ArrayList, HashMap, HashSet, LinkedList, Stack, Queue), Scanner, Random</td></tr>
<tr><td><code>java.io</code></td><td>파일 입출력, 스트림 (InputStream, BufferedReader, File)</td></tr>
<tr><td><code>java.net</code></td><td>네트워크 (Socket, URL)</td></tr>
<tr><td><code>java.awt</code> / <code>javax.swing</code></td><td>GUI</td></tr>
<tr><td><code>java.sql</code></td><td>JDBC 데이터베이스 연결</td></tr>
</table>
<h3>Python 표준 라이브러리 (모듈)</h3>
<p><code>math</code>(수학), <code>random</code>(난수), <code>datetime</code>/<code>time</code>(날짜·시간), <code>os</code>(운영체제), <code>sys</code>(인터프리터), <code>re</code>(정규표현식), <code>json</code>, <code>collections</code>, <code>itertools</code>. 사용: <code>import math</code>, <code>from math import sqrt</code>. 외부 라이브러리는 <code>pip install</code>.</p>
<div class="memo"><strong>C 헤더 파일</strong><b>stdio.h</b>=입출력(printf, scanf) / <b>stdlib.h</b>=변환·메모리·난수(atoi, malloc, free, rand) / <b>string.h</b>=문자열(strlen, strcpy, strcmp) / <b>math.h</b>=수학(sqrt, pow).</div>

<h2>데이터 입출력</h2>
<h3>C 입출력</h3>
[[code]]
int n; char name[20];
scanf("%d", &n);          /* 변수 주소(&)를 전달 */
scanf("%s", name);        /* 배열 이름은 이미 주소 → & 불필요 */
printf("%d %s\n", n, name);

FILE *fp = fopen("data.txt", "r");   /* "r" 읽기, "w" 쓰기, "a" 추가 */
fscanf(fp, "%d", &n);
fclose(fp);
[[/code]]
<h3>Java 입출력</h3>
[[code]]
Scanner sc = new Scanner(System.in);
int n = sc.nextInt();
String s = sc.next();      // 공백 전까지 / nextLine(): 줄 전체
System.out.print("줄바꿈 없음");
System.out.println("줄바꿈");
System.out.printf("%d %s%n", n, s);
[[/code]]
<h3>Python 입출력</h3>
[[code]]
n = int(input())                     # 입력은 항상 문자열 → 형변환
a, b = map(int, input().split())     # 한 줄에 여러 값
print(a, b, sep=",", end="!\n")      # 구분자, 끝 문자 지정
print(f"합계: {a + b}")               # f-string
print("%d %.2f" % (10, 3.14159))     # 10 3.14
[[/code]]

<h2>예외 처리</h2>
<p><mark>예외</mark>(Exception)는 프로그램 실행 중 발생하는 오류입니다. 예외 처리는 오류가 발생했을 때 프로그램이 비정상 종료되지 않고 정해진 처리를 하도록 하는 것입니다.</p>
<p>예외 원인: 컴퓨터 하드웨어 문제, 운영체제 설정 실수, 라이브러리 손상, 사용자 입력 실수, 존재하지 않는 파일 열기, 0으로 나누기, 배열 범위 초과, 널 참조.</p>
<h3>Java 예외 처리</h3>
[[code]]
try {
    int[] a = new int[3];
    a[5] = 10;                               // 예외 발생
    System.out.println("실행 안 됨");
} catch (ArrayIndexOutOfBoundsException e) {
    System.out.println("배열 범위 초과");
} catch (Exception e) {
    System.out.println("기타 예외");
} finally {
    System.out.println("항상 실행");         // 예외 여부와 무관
}
[[/code]]
<ul>
<li><code>try</code>: 예외 발생 가능 코드 / <code>catch</code>: 예외 처리(위에서부터 일치하는 첫 블록만 실행) / <code>finally</code>: 항상 실행</li>
<li><code>throw</code>: 예외를 직접 발생 / <code>throws</code>: 메소드에서 예외를 호출한 쪽으로 넘김</li>
<li>Java 주요 예외: <code>ArithmeticException</code>(0으로 나누기), <code>ArrayIndexOutOfBoundsException</code>, <code>NullPointerException</code>, <code>NumberFormatException</code>, <code>ClassCastException</code>, <code>ClassNotFoundException</code>, <code>FileNotFoundException</code>, <code>IOException</code>, <code>InterruptedException</code></li>
<li>Checked Exception(컴파일 시 처리 강제, IOException) / Unchecked Exception(RuntimeException 하위, 처리 선택)</li>
</ul>
<h3>Python 예외 처리</h3>
[[code]]
try:
    x = 10 / 0
except ZeroDivisionError as e:
    print("0으로 나눌 수 없음")
except (ValueError, TypeError):
    print("값 또는 타입 오류")
else:
    print("예외가 없을 때만 실행")
finally:
    print("항상 실행")

raise ValueError("직접 발생")
[[/code]]
<p>Python 주요 예외: <code>ZeroDivisionError</code>, <code>IndexError</code>, <code>KeyError</code>, <code>ValueError</code>, <code>TypeError</code>, <code>NameError</code>, <code>FileNotFoundError</code>, <code>AttributeError</code>.</p>
<p>C 언어는 예외 처리 구문이 없어 반환값(-1, NULL)이나 <code>errno</code>로 오류를 확인합니다.</p>
<div class="trap"><strong>throw vs throws</strong><b>throw</b>는 메소드 <b>안에서</b> 예외를 직접 일으키고, <b>throws</b>는 메소드 <b>선언부에</b> 적어 예외 처리를 호출한 쪽에 넘깁니다. <b>Checked</b> 예외(IOException 등)는 컴파일할 때 처리를 강제하고, <b>Unchecked</b> 예외(NullPointerException 등)는 강제하지 않습니다.</div>

<h2>프로토타입</h2>
<p><mark>함수 프로토타입</mark>(Prototype, 원형)은 함수를 사용하기 전에 함수의 이름, 반환형, 매개변수 타입을 컴파일러에 미리 알려 주는 <b>선언</b>입니다. C 언어에서 함수 정의가 호출보다 뒤에 있을 때 필요합니다.</p>
[[code]]
#include <stdio.h>

int add(int a, int b);        /* 프로토타입 선언 (매개변수 이름 생략 가능: int add(int, int);) */

int main(void) {
    printf("%d\n", add(3, 4)); /* 7 */
    return 0;
}

int add(int a, int b) {        /* 함수 정의 */
    return a + b;
}
[[/code]]
<ul>
<li>프로토타입은 보통 헤더 파일(<code>.h</code>)에 모아 둠</li>
<li>컴파일러가 인자 개수·타입을 검사해 오류를 미리 발견</li>
<li>참고: <b>JavaScript의 프로토타입</b>은 다른 개념으로, 객체가 다른 객체(프로토타입)로부터 속성과 메소드를 상속받는 메커니즘입니다 (<code>prototype</code> 체인).</li>
<li>참고: 개발 방법론의 <b>프로토타이핑</b>(견본품 제작)과도 구분하세요.</li>
</ul>
<h3>코드 결과 문제에서 자주 보는 것</h3>
<table>
<tr><th>언어</th><th>읽는 방법</th></tr>
<tr><td>C</td><td>문자열은 <code>'\0'</code>에서 끝나 중간에 넣으면 <code>strlen</code>과 <code>%s</code>도 거기까지. <code>%03d</code>는 앞을 0으로 채운 세 자리, <code>%.3f</code>는 소수 셋째 자리까지</td></tr>
<tr><td>Java</td><td><code>substring(3, 7)</code>은 3번부터 6번 글자까지, <code>indexOf</code>는 0부터 센 위치. <code>list.add(1, 9)</code>는 1번 자리에 끼워 넣고 <code>list.remove(0)</code>은 0번 자리를 지움. 예외가 나면 그 아래는 건너뛰고 catch, finally 순서</td></tr>
<tr><td>Python</td><td><code>math.ceil(3.2)</code>는 4, <code>math.floor(-3.2)</code>는 -4, <code>int(-3.9)</code>는 -3(0 쪽으로 버림). <code>strip()</code>은 양 끝의 공백만, <code>replace(" ", "")</code>는 모든 공백을 지움</td></tr>
</table>
`,
      quiz: [
        { q: 'C 언어에서 문자열을 정수형으로 변환하는 atoi 함수가 정의된 헤더 파일은?', o: ['stdio.h', 'string.h', 'stdlib.h', 'math.h'], a: 2, e: "atoi는 stdlib.h에 있으며 malloc, free, rand도 같은 헤더에 있습니다. stdio.h는 printf 같은 입출력, string.h는 strlen 같은 문자열 처리, math.h는 sqrt 같은 수학 함수를 담고 있습니다." },
        { q: 'C 언어 string.h에 정의된 함수 중 두 문자열을 비교해 같으면 0을 반환하는 함수는?', o: ['strlen', 'strcpy', 'strcat', 'strcmp'], a: 3, e: '두 문자열을 비교해 같으면 0을 돌려주는 함수가 strcmp입니다. strlen은 길이를 구하고, strcpy는 복사하며, strcat은 뒤에 이어 붙입니다.' },
        { q: 'Java에서 import 없이 기본적으로 사용할 수 있는 패키지는?', o: ['java.util', 'java.io', 'java.lang', 'java.net'], a: 2, e: 'String, System, Math 등이 들어 있는 java.lang은 자동으로 포함됩니다. java.util(Scanner, ArrayList), java.io, java.net은 import 문이 필요합니다.' },
        { q: 'Java 예외 처리에서 예외 발생 여부와 관계없이 항상 실행되는 블록은?', o: ['try', 'catch', 'finally', 'throw'], a: 2, e: '예외가 나든 나지 않든 실행되는 블록이 finally이며 파일이나 연결을 닫을 때 씁니다. try는 예외가 날 수 있는 코드, catch는 예외가 났을 때만 실행되는 코드이고, throw는 예외를 일으키는 명령입니다.' },
        { q: 'Java에서 배열의 범위를 벗어난 인덱스에 접근할 때 발생하는 예외는?', o: ['NullPointerException', 'ArrayIndexOutOfBoundsException', 'ArithmeticException', 'StringIndexOutOfBoundsException'], a: 1, e: '배열의 범위를 벗어나면 ArrayIndexOutOfBoundsException이 발생합니다. StringIndexOutOfBoundsException은 문자열의 범위를 벗어났을 때, NullPointerException은 null인 참조를 쓸 때, ArithmeticException은 정수를 0으로 나눌 때 발생합니다.' },
        { q: 'C에서 함수 정의가 호출 위치보다 뒤에 있을 때, 컴파일러에 함수의 반환형과 매개변수 타입을 미리 알려 주는 것은?', o: ['함수 프로토타입', '매크로', '포인터', '구조체'], a: 0, e: '함수의 형태만 미리 알려 주는 선언이 함수 프로토타입(원형 선언)이며 <code>int add(int, int);</code>처럼 씁니다. 매크로는 #define으로 코드를 치환하고, 구조체는 여러 자료형을 하나로 묶습니다.' },
        { type: 'short', q: '다음 Java 코드의 출력 결과는?', code: R`
public class Main {
    public static void main(String[] args) {
        try {
            int x = 10 / 0;
            System.out.print("A");
        } catch (ArithmeticException e) {
            System.out.print("B");
        } finally {
            System.out.print("C");
        }
        System.out.print("D");
    }
}`, ans: ['BCD'], e: '0으로 나누는 순간 예외 → A는 실행되지 않고 catch(B) → finally(C) → 이후 D. finally는 예외가 나든 안 나든 실행되고, catch가 예외를 처리했으므로 프로그램이 멈추지 않고 D까지 출력합니다.' },
        { q: "C 언어에서 실행 중에 메모리를 동적으로 할당하는 함수는?", o: ["memset", "malloc", "free", "memcpy"], a: 1, e: "malloc은 실행 중에 필요한 크기만큼 메모리를 할당하고, 다 쓰면 free로 돌려줍니다. 둘 다 stdlib.h에 있습니다. memset은 이미 있는 메모리를 한 값으로 채우고, memcpy는 메모리의 내용을 복사합니다." },
        { q: "Python에서 파일을 열어 읽다가 예외가 나도, 나지 않아도 반드시 파일을 닫으려고 한다. close()를 넣기에 알맞은 블록은?", o: ["except", "finally", "else", "raise"], a: 1, e: "finally는 예외가 났든 나지 않았든 실행되므로 자원을 정리하는 코드를 둡니다. except에 두면 예외가 났을 때만, else에 두면 예외가 없을 때만 닫힙니다. raise는 예외를 일으키는 명령입니다." },
        { q: "C 언어에서 표준 입력으로부터 서식에 맞춰 값을 읽는 함수는?", o: ["puts", "printf", "scanf", "getchar"], a: 2, e: "scanf는 <code>scanf(\"%d\", &amp;n);</code>처럼 서식에 맞춰 값을 읽어 변수의 주소에 저장합니다. printf와 puts는 출력 함수이고, getchar는 서식 없이 문자 하나를 읽습니다." },
        { q: "C 언어 string.h에서 두 문자열을 이어 붙이는 함수는?", o: ["strcat", "strcpy", "strcmp", "strlen"], a: 0, e: "strcat 연결, strcpy 복사, strlen 길이, strcmp 비교." },
        { q: "Java에서 문자열 \"123\"을 정수 123으로 바꾸는 메소드는?", o: ["Math.round()", "Integer.parseInt()", "Integer.toString()", "String.valueOf()"], a: 1, e: "Integer.parseInt(\"123\") → 123. String.valueOf와 Integer.toString은 반대로 문자열을 만듭니다. Math.round()는 실수를 반올림합니다." },
        { q: "Python의 open() 함수에서 기존 내용을 지우고 새로 쓰는 파일 모드는?", o: ["w", "a", "rb", "r"], a: 0, e: "'r' 읽기, 'w' 쓰기(덮어쓰기), 'a' 이어 쓰기, 'rb' 바이너리 읽기." },
        { q: "Java에서 정수를 0으로 나눌 때 발생하는 예외는?", o: ["ClassCastException", "ArithmeticException", "NumberFormatException", "NullPointerException"], a: 1, e: "정수를 0으로 나누면 ArithmeticException이 발생합니다. 실수끼리 나누면 예외 대신 Infinity가 됩니다. NumberFormatException은 숫자가 아닌 문자열을 숫자로 바꿀 때, ClassCastException은 잘못된 형 변환 때 발생합니다." },
        { q: "Python 예외 처리에서 try 블록에서 예외가 발생하지 않았을 때만 실행되는 블록은?", o: ["else", "finally", "raise", "except"], a: 0, e: "try → except(예외 시) → else(예외가 없을 때) → finally(항상). raise는 예외를 일부러 일으키는 문장입니다." },
        { q: "Python에서 외부 라이브러리(패키지)를 설치할 때 사용하는 도구는?", o: ["apt", "pip", "npm", "javac"], a: 1, e: "pip install 패키지명. apt는 리눅스 패키지, npm은 Node.js 패키지 관리 도구입니다. javac는 Java 소스를 바이트 코드로 바꾸는 컴파일러입니다." },
        { q: "C 언어에서 <code>char s[10] = \"HELLO\";</code>일 때 strlen(s)와 sizeof(s)의 값을 순서대로 나열한 것은?", o: ["5, 5", "5, 10", "6, 10", "10, 10"], a: 1, e: "strlen은 널 문자를 뺀 문자열 길이 5, sizeof는 배열 전체 크기 10바이트입니다." },
        { q: "Java에서 null인 참조 변수로 메소드를 호출할 때 발생하는 예외는?", o: ["ClassCastException", "NumberFormatException", "ArithmeticException", "NullPointerException"], a: 3, e: "참조 변수가 null이라 가리키는 객체가 없는데 메소드나 필드를 쓰면 NullPointerException이 발생합니다. ClassCastException은 잘못된 형 변환, NumberFormatException은 숫자가 아닌 문자열을 숫자로 바꿀 때 발생합니다." },
        { q: "C 언어에서 malloc으로 할당한 메모리를 반납하는 함수는?", o: ["free", "delete", "realloc", "calloc"], a: 0, e: "free를 호출하지 않으면 메모리 누수가 생깁니다. calloc은 0으로 초기화해 할당, realloc은 크기 변경, delete는 C++의 연산자입니다." },
        { q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    printf("%x %o", 26, 8);
    return 0;
}`, o: ["1a 10", "26 8", "1a 8", "16 10"], a: 0, e: "%x는 16진수, %o는 8진수로 출력합니다. 26 = 16 + 10 → 1a, 8 → 10." },
        { q: "Java 컬렉션 중 같은 값을 중복해서 저장하지 않는 것은?", o: ["ArrayList", "HashSet", "LinkedList", "Vector"], a: 1, e: "Set 계열(HashSet, TreeSet)은 중복을 허용하지 않습니다. List 계열은 순서가 있고 중복을 허용합니다. ArrayList, LinkedList, Vector는 모두 List 계열입니다." },
        { q: "Python의 <code>random.randint(1, 6)</code>이 돌려주는 값은?", o: ["1 이상 6 미만의 정수", "0 이상 1 미만의 실수", "1 이상 6 이하의 정수", "1부터 6까지 섞은 리스트"], a: 2, e: "randint는 양 끝 값을 모두 포함합니다. random.random()은 0 이상 1 미만의 실수를 돌려줍니다. 리스트를 섞는 함수는 random.shuffle()입니다." },
        { q: "Java에서 메소드 선언부에 적어, 발생한 예외의 처리를 그 메소드를 호출한 쪽으로 넘기는 키워드는?", o: ["throws", "throw", "catch", "finally"], a: 0, e: "throws는 선언부에 적어 예외 처리를 호출한 쪽에 맡깁니다. throw는 메소드 안에서 예외를 직접 일으키고, catch는 예외를 받아 처리하며, finally는 예외가 나든 안 나든 실행됩니다." },
        { q: "Java의 Checked Exception에 해당하는 것은?", o: ["NullPointerException", "ArithmeticException", "IOException", "ArrayIndexOutOfBoundsException"], a: 2, e: "IOException은 컴파일할 때 처리를 강제하는 Checked 예외입니다. 나머지 셋은 RuntimeException의 하위 클래스인 Unchecked 예외라서 처리하지 않아도 컴파일됩니다." },
        { q: "C언어에서 isdigit(), toupper() 함수를 쓰려면 포함해야 하는 헤더 파일은?", o: ["string.h", "ctype.h", "stdlib.h", "math.h"], a: 1, e: "문자를 분류하거나 바꾸는 함수는 ctype.h에 있습니다. string.h는 strlen 같은 문자열 함수, stdlib.h는 malloc·atoi·rand, math.h는 sqrt·pow 같은 수학 함수를 담고 있습니다." },
        { q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
#include <string.h>
int main() {
    char a[10] = "Hello";
    a[3] = '\0';
    printf("%s %d", a, (int)strlen(a));
    return 0;
}`, o: ["Hel 3", "Hello 5", "Hel 5", "Hel 10"], a: 0, e: "C의 문자열은 '\\0'을 만나면 끝난 것으로 봅니다. a[3]에 '\\0'을 넣으면 %s는 그 앞의 Hel까지만 출력하고 strlen도 3을 돌려줍니다. 배열의 크기 10은 sizeof로 구하는 값입니다." },
        { q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
#include <ctype.h>
int main() {
    char s[] = "c98";
    printf("%c", toupper(s[0]));
    printf("%d", isdigit(s[1]) != 0);
    printf("%d", isalpha(s[2]) != 0);
    return 0;
}`, o: ["C10", "C11", "c10", "C01"], a: 0, e: "toupper는 소문자를 대문자로 바꿔 C를 돌려줍니다. isdigit는 숫자이면 0이 아닌 값을 돌려주므로 '9'에는 참(1), isalpha는 영문자인지 보므로 '8'에는 거짓(0)입니다." },
        { q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
#include <stdlib.h>
int main() {
    printf("%d", atoi("15") + abs(-7));
    return 0;
}`, o: ["8", "15", "22", "23"], a: 2, e: "atoi는 문자열 \"15\"를 정수 15로 바꾸고, abs는 절댓값을 구해 7을 돌려주므로 합은 22입니다. 절댓값을 구하지 않고 -7을 그대로 더하면 8이 됩니다. 두 함수 모두 stdlib.h에 있습니다." },
        { q: "다음 C 코드의 출력 결과는?", code: R`
#include <stdio.h>
int main() {
    printf("%03d|%.3f", 7, 2.5);
    return 0;
}`, o: ["007|2.500", "7|2.5", "007|2.5", "700|2.500"], a: 0, e: "%03d는 세 자리로 맞추고 빈 앞자리를 0으로 채워 007이 됩니다. %.3f는 소수점 아래를 세 자리까지 출력하므로 2.500입니다. 0은 뒤가 아니라 앞에 채워집니다." },
        { q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    public static void main(String[] args) {
        int[] a = {1, 2};
        try {
            System.out.print(a[1]);
            System.out.print(a[2]);
            System.out.print("X");
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.print("E");
        } finally {
            System.out.print("F");
        }
    }
}`, o: ["2EF", "2XF", "EF", "2E"], a: 0, e: "a[1]의 2는 이미 출력된 뒤입니다. a[2]는 범위를 벗어나 예외가 나므로 그 아래의 X는 건너뛰고 catch의 E, 이어서 finally의 F가 출력됩니다. finally는 예외를 잡은 뒤에도 실행됩니다." },
        { q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    static void f(int n) {
        if (n > 2)
            throw new RuntimeException("big");
        System.out.print("ok");
    }
    public static void main(String[] args) {
        try {
            f(1);
            f(5);
            f(2);
        } catch (RuntimeException e) {
            System.out.print(e.getMessage());
        }
    }
}`, o: ["okbig", "okbigok", "bigok", "okokbig"], a: 0, e: "f(1)은 ok를 출력하고, f(5)는 throw로 예외를 던져 바로 catch로 넘어갑니다. getMessage()는 예외를 만들 때 넣은 글 big을 돌려줍니다. 예외가 난 뒤의 f(2)는 실행되지 않습니다." },
        { q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    public static void main(String[] args) {
        int a = Math.max(3, Math.abs(-9));
        long b = Math.round(2.5);
        System.out.print(a + b);
    }
}`, o: ["5", "6", "11", "12"], a: 3, e: "Math.abs(-9)는 9이고 3과 비교해 큰 값은 9입니다. Math.round(2.5)는 반올림해 3이므로 합은 12입니다. Python의 round(2.5)는 가까운 짝수인 2가 되는 것과 다릅니다." },
        { q: "다음 Java 코드의 출력 결과는?", code: R`
public class Main {
    public static void main(String[] args) {
        String s = "programming";
        System.out.print(s.substring(3, 7));
        System.out.print(s.indexOf("g"));
    }
}`, o: ["gram3", "gramm3", "ogra2", "gram4"], a: 0, e: "글자 위치는 0부터 셉니다. substring(3, 7)은 3번부터 7번 앞까지라 gram이고, indexOf(\"g\")는 처음 나오는 g의 위치인 3입니다. 끝 번호의 글자까지 넣으면 gramm으로 틀립니다." },
        { q: "다음 Java 코드의 출력 결과는?", code: R`
import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> list = new ArrayList<>();
        list.add(3);
        list.add(1);
        list.add(2);
        list.add(1, 9);
        list.remove(0);
        System.out.print(list);
    }
}`, o: ["[9, 1, 2]", "[3, 1, 2]", "[9, 3, 1, 2]", "[3, 9, 1]"], a: 0, e: "add(1, 9)는 1번 자리에 9를 끼워 넣어 [3, 9, 1, 2]가 됩니다. remove(0)은 0번 자리의 3을 지우므로 [9, 1, 2]가 남습니다. 정수를 넣으면 값이 아니라 위치로 지웁니다." },
        { q: "다음 Python 코드의 출력 결과는?", code: R`
try:
    x = int("a1")
except ValueError:
    print("V", end="")
else:
    print("L", end="")
finally:
    print("F", end="")`, o: ["VF", "VLF", "LF", "V"], a: 0, e: "\"a1\"은 정수로 바꿀 수 없어 ValueError가 나고 V가 출력됩니다. else는 예외가 없을 때만 실행되므로 L은 나오지 않고, finally의 F는 언제나 출력됩니다." },
        { q: "다음 Python 코드의 출력 결과는?", code: R`
import math
a = math.ceil(3.2)
b = math.floor(-3.2)
print(a, b, int(-3.9))`, o: ["4 -4 -3", "4 -3 -3", "3 -4 -4", "4 -4 -4"], a: 0, e: "ceil은 크거나 같은 가장 작은 정수라 3.2는 4, floor는 작거나 같은 가장 큰 정수라 -3.2는 -4입니다. int는 소수점 아래를 버려 0 쪽으로 가므로 -3.9는 -3입니다." },
        { q: "다음 Python 코드의 출력 결과는?", code: R`
s = " a,b , c"
a = len(s.split(","))
b = s.strip()[0]
print(a, b, s.replace(" ", ""))`, o: ["3 a a,b,c", "2 a a,b,c", "3 a a b c", "4 a abc"], a: 0, e: "쉼표가 두 개라 split(\",\")은 세 조각으로 나눕니다. strip()은 양 끝의 공백만 없애 첫 글자가 a가 되고, replace(\" \", \"\")는 가운데 공백까지 모두 지워 a,b,c가 됩니다." },
        { q: "예외 처리에 대한 설명으로 옳지 않은 것은?", o: ["try 블록에는 예외가 생길 수 있는 코드를 둔다.", "catch 블록은 위에서부터 차례로 맞는 것을 찾는다.", "finally 블록은 예외가 생겼을 때만 실행된다.", "throw는 예외를 직접 일으킬 때 쓴다."], a: 2, e: "finally 블록은 예외가 생겼는지와 관계없이 실행됩니다. 그래서 파일이나 연결을 닫는 것처럼 꼭 해야 할 정리 작업을 여기에 둡니다." },
        { q: "C 언어의 표준 함수에 대한 설명으로 옳은 것을 모두 고른 것은?<ul class=\"sts\"><li>ㄱ. strcmp는 두 문자열이 같으면 1을 돌려준다.</li><li>ㄴ. strlen은 끝의 널 문자를 빼고 길이를 센다.</li><li>ㄷ. malloc으로 얻은 메모리는 free로 돌려준다.</li><li>ㄹ. atoi는 정수를 문자열로 바꾸는 함수이다.</li></ul>", o: ["ㄱ, ㄴ", "ㄴ, ㄷ", "ㄷ, ㄹ", "ㄱ, ㄴ, ㄹ"], a: 1, e: "strcmp는 두 문자열이 같을 때 0을 돌려줍니다. atoi는 이름 그대로 문자열(ASCII)을 정수(integer)로 바꾸는 함수이며 stdlib.h에 있습니다." },
        { q: "다음은 Java의 예외 처리에 대한 설명이다. ㉠, ㉡에 들어갈 말로 옳은 것은?<p class=\"fill\">메소드 안에서 예외를 직접 일으킬 때는 <code><b>㉠</b></code> 문을 쓰고, IOException처럼 컴파일할 때 처리를 강제하는 것은 <b>㉡</b> 예외이다.</p>", o: ["㉠ throw, ㉡ Unchecked", "㉠ throw, ㉡ Checked", "㉠ throws, ㉡ Checked", "㉠ throws, ㉡ Unchecked"], a: 1, e: "throw는 예외를 일으키고, throws는 메소드 선언부에 적어 처리를 호출한 쪽에 넘깁니다. Checked 예외는 컴파일할 때 처리했는지 검사하고, NullPointerException 같은 Unchecked 예외는 검사하지 않습니다." }
      ] }
  ] }
  ]
});
