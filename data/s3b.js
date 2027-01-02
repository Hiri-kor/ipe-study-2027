// 3과목 프로그래밍 언어 활용 — 주요항목 3
IPE.subjects.filter(function (s) { return s.id === 's3'; })[0].majors.push(
  { no: 3, title: '응용 SW 기초 기술 활용', subs: [
    { no: 1, title: '운영체제 기초 활용', topics: ['운영체제 종류', '메모리 관리', '프로세스 스케쥴링', '환경변수', '쉘 스크립트'],
      lead: '운영체제의 종류와 구조, 메모리 배치·교체 전략, 프로세스와 스케줄링 계산, 교착상태, 환경변수, 쉘 스크립트와 리눅스 명령어를 정리합니다. 계산 문제가 많습니다.',
      html: R`
<h2>운영체제 종류</h2>
<p><mark>운영체제</mark>(OS)는 컴퓨터 시스템의 자원을 효율적으로 관리하고 사용자가 컴퓨터를 편리하게 사용할 수 있도록 환경을 제공하는 시스템 소프트웨어입니다.</p>
<h3>운영체제의 목적(성능 평가 기준)</h3>
<table>
<tr><th>기준</th><th>설명</th></tr>
<tr><td><mark>처리 능력</mark>(Throughput)</td><td>일정 시간 내에 처리하는 일의 양</td></tr>
<tr><td><mark>반환 시간</mark>(Turn Around Time)</td><td>시스템에 작업을 의뢰한 시간부터 처리가 완료될 때까지 걸린 시간</td></tr>
<tr><td><mark>사용 가능도</mark>(Availability)</td><td>시스템을 사용할 필요가 있을 때 즉시 사용 가능한 정도</td></tr>
<tr><td><mark>신뢰도</mark>(Reliability)</td><td>시스템이 주어진 문제를 정확하게 해결하는 정도</td></tr>
</table>
<p>처리 능력·사용 가능도·신뢰도는 <b>높을수록</b>, 반환 시간은 <b>짧을수록</b> 좋습니다.</p>
<h3>운영체제의 종류</h3>
<table>
<tr><th>OS</th><th>특징</th></tr>
<tr><td>Windows</td><td>MS. GUI, 선점형 멀티태스킹, PnP(Plug and Play), OLE, 255자 긴 파일명, Single-User</td></tr>
<tr><td><mark>UNIX</mark></td><td>1960년대 AT&amp;T 벨 연구소. 대부분 <b>C 언어</b>로 작성되어 이식성 높음, 대화식, 다중 사용자(Multi-User)·다중 작업(Multi-Tasking), 트리 구조 파일 시스템, 서버용</td></tr>
<tr><td><mark>LINUX</mark></td><td>1991년 리누스 토르발스가 UNIX를 기반으로 개발. <b>오픈소스</b>, 대부분 특징이 UNIX와 동일</td></tr>
<tr><td>MacOS</td><td>애플. UNIX 기반, 그래픽 처리 우수</td></tr>
<tr><td>Android</td><td>구글. 리눅스 커널 기반 모바일 OS, 오픈소스, 자바·코틀린 앱</td></tr>
<tr><td>iOS</td><td>애플. 유닉스 기반 모바일 OS, 폐쇄형</td></tr>
</table>
<h3>UNIX 시스템 구성</h3>
<ul>
<li><mark>커널</mark>(Kernel): UNIX의 가장 핵심. 컴퓨터가 부팅될 때 주기억장치에 적재되어 상주하며 실행. 하드웨어 보호, 프로세스·기억장치·파일·입출력 관리, 프로세스 간 통신</li>
<li><mark>쉘</mark>(Shell): 사용자의 명령어를 인식해 프로그램을 호출하고 명령을 수행하는 <b>명령어 해석기</b>. 시스템과 사용자 간 인터페이스, 주기억장치에 상주하지 않고 보조기억장치에서 교체 처리 가능. Bourne Shell, C Shell, Korn Shell, Bash</li>
<li><b>유틸리티</b>: 일반 사용자가 작성한 응용 프로그램을 처리 (에디터, 컴파일러, 인터프리터, 디버거)</li>
</ul>
<h3>UNIX 파일 시스템 구조</h3>
<ul>
<li><b>부트 블록</b>: 부팅에 필요한 코드 / <b>슈퍼 블록</b>: 전체 파일 시스템 정보(블록 수, 빈 블록) / <b>데이터 블록</b>: 파일의 실제 내용</li>
<li><mark>i-node</mark>(아이노드) 블록: 파일마다 하나씩 있는 정보. 소유자(UID·GID), 접근 권한, 파일 크기, 생성·수정 시각, 링크 수, 데이터 블록의 주소. <b>파일 이름은 없음</b>(이름은 디렉터리에 저장)</li>
</ul>
<h3>운영체제 운용 기법</h3>
<p>일괄 처리(Batch) → 다중 프로그래밍 → 시분할(Time Sharing: 라운드 로빈 방식, 각 사용자에게 작은 시간 할당) → 다중 처리(Multi-Processing: 여러 CPU) → 실시간 처리(Real Time) → 다중 모드 → 분산 처리.</p>

<h2>메모리 관리</h2>
<h3>기억장치 관리 전략</h3>
<table>
<tr><th>전략</th><th>설명</th></tr>
<tr><td><mark>반입(Fetch) 전략</mark></td><td>보조기억장치의 프로그램·데이터를 <b>언제</b> 주기억장치로 적재할지 결정. 요구 반입(Demand Fetch) / 예상 반입(Anticipatory Fetch)</td></tr>
<tr><td><mark>배치(Placement) 전략</mark></td><td>새로 반입되는 프로그램을 주기억장치의 <b>어디에</b> 위치시킬지 결정. 최초·최적·최악 적합</td></tr>
<tr><td><mark>교체(Replacement) 전략</mark></td><td>주기억장치의 모든 영역이 사용 중일 때 <b>어떤 영역을 교체</b>할지 결정. FIFO, OPT, LRU, LFU, NUR, SCR</td></tr>
</table>
<h3>배치 전략</h3>
<ul>
<li><mark>최초 적합</mark>(First Fit): 들어갈 수 있는 크기의 빈 영역 중 <b>첫 번째</b> 분할 영역에 배치</li>
<li><mark>최적 적합</mark>(Best Fit): 들어갈 수 있는 빈 영역 중 <b>단편화를 가장 작게</b> 남기는 영역에 배치</li>
<li><mark>최악 적합</mark>(Worst Fit): 들어갈 수 있는 빈 영역 중 <b>단편화를 가장 많이</b> 남기는 영역에 배치</li>
</ul>
<div class="memo"><strong>계산 예</strong>빈 영역 순서: 10K, 25K, 15K, 30K / 요청 13K → 최초: 25K(2번) / 최적: 15K(3번, 남는 2K) / 최악: 30K(4번, 남는 17K)</div>
<h3>단편화</h3>
<ul>
<li><b>내부 단편화</b>: 분할된 영역이 할당될 프로그램보다 커서 할당 후 남는 빈 공간</li>
<li><b>외부 단편화</b>: 분할된 영역이 할당될 프로그램보다 작아서 할당될 수 없어 남는 빈 공간</li>
<li>해결: <b>통합</b>(Coalescing: 인접한 빈 공간을 합침), <b>압축</b>(Compaction, Garbage Collection: 흩어진 빈 공간을 하나로 모음), 재배치</li>
</ul>
<h3>가상기억장치</h3>
<p>보조기억장치의 일부를 주기억장치처럼 사용해 용량이 작은 주기억장치를 마치 큰 용량처럼 사용하는 기법. 블록 단위로 나누어 사용하므로 연속 할당 방식의 단편화 해결.</p>
<table>
<tr><th>기법</th><th>설명</th></tr>
<tr><td><mark>페이징</mark>(Paging)</td><td>프로그램을 <b>동일한 크기</b>의 페이지로 나누고 주기억장치도 같은 크기의 페이지 프레임으로 나눔. <b>외부 단편화 없음, 내부 단편화 발생 가능</b>. 주소 변환을 위해 페이지 맵 테이블 필요</td></tr>
<tr><td><mark>세그먼테이션</mark>(Segmentation)</td><td>프로그램을 <b>다양한 크기</b>의 논리적 단위(세그먼트)로 나눔. <b>내부 단편화 없음, 외부 단편화 발생 가능</b>. 세그먼트 맵 테이블, 기억장치 보호키</td></tr>
</table>
<h3>페이지 크기의 영향</h3>
<ul>
<li>페이지 크기가 <b>작으면</b>: 페이지 단편화 감소, 한 개의 페이지를 주기억장치로 이동하는 시간 감소, 불필요한 내용 적재 감소(효율적인 워킹 셋 유지) / 페이지 맵 테이블 크기 증가, 매핑 속도 늦어짐, 입출력 횟수 증가</li>
<li>페이지 크기가 <b>크면</b>: 페이지 맵 테이블 크기 감소, 매핑 속도 빨라짐, 입출력 효율성 증가 / 페이지 단편화 증가, 이동 시간 증가, 불필요한 내용까지 적재</li>
</ul>
<h3>페이지 교체 알고리즘</h3>
<table>
<tr><th>알고리즘</th><th>설명</th></tr>
<tr><td><mark>OPT</mark>(최적 교체)</td><td>앞으로 <b>가장 오랫동안 사용하지 않을</b> 페이지 교체. 벨레이디(Belady) 제안, 페이지 부재 횟수가 가장 적지만 실현 불가능</td></tr>
<tr><td><mark>FIFO</mark></td><td>각 페이지가 주기억장치에 적재될 때마다 시간을 기억해 <b>가장 먼저 들어와서 가장 오래 있었던</b> 페이지 교체. 벨레이디의 모순(프레임을 늘려도 부재가 늘 수 있음) 발생</td></tr>
<tr><td><mark>LRU</mark>(Least Recently Used)</td><td><b>최근에 가장 오랫동안 사용하지 않은</b> 페이지 교체. 계수기나 스택 사용</td></tr>
<tr><td><mark>LFU</mark>(Least Frequently Used)</td><td><b>사용 빈도가 가장 적은</b> 페이지 교체</td></tr>
<tr><td><mark>NUR</mark>(Not Used Recently)</td><td>최근에 사용하지 않은 페이지 교체. <b>참조 비트와 변형 비트</b> 사용</td></tr>
<tr><td><mark>SCR</mark>(Second Chance)</td><td>FIFO의 단점 보완. 참조 비트가 1이면 한 번 더 기회를 줌</td></tr>
</table>
<h4>LRU 계산 예 — 프레임 3개, 참조열 1 2 3 1 4 2 5</h4>
[[code]]
참조:  1   2   3   1   4   2   5
프레임 1   1   1   1   1   1   5
           2   2   2   4   4   4
               3   3   3   2   2
부재:  F   F   F   -   F   F   F    → 페이지 부재 6회
(4가 들어올 때 가장 오래 안 쓴 2 교체, 2가 들어올 때 3 교체, 5가 들어올 때 1 교체)
[[/code]]
<h3>가상기억장치 관련 개념</h3>
<ul>
<li><mark>지역성</mark>(Locality): 프로세스가 실행되는 동안 일부 페이지만 집중 참조 — 시간 지역성, 공간 지역성 (데닝 Denning)</li>
<li><mark>워킹 셋</mark>(Working Set): 프로세스가 일정 시간 동안 <b>자주 참조하는 페이지들의 집합</b>. 데닝 제안. 주기억장치에 상주시켜 페이지 부재·교체 현상 감소</li>
<li><mark>스래싱</mark>(Thrashing): 프로세스 처리 시간보다 <b>페이지 교체 시간이 더 많아지는</b> 현상. 다중 프로그래밍 정도가 높아지면 CPU 이용률이 높아지다가 어느 시점부터 급격히 감소. 해결: 다중 프로그래밍 정도 낮춤, 워킹 셋 유지, PFF(페이지 부재 빈도) 조절</li>
<li><b>프리페이징</b>(Prepaging): 처음의 과도한 페이지 부재를 방지하기 위해 필요할 것 같은 모든 페이지를 한꺼번에 페이지 프레임에 적재</li>
<li><b>페이지 부재 빈도(PFF)</b>: 페이지 부재율에 따라 프레임 수를 조절</li>
</ul>

<h2>프로세스 스케쥴링</h2>
<h3>프로세스</h3>
<p><mark>프로세스</mark>(Process)는 <b>실행 중인 프로그램</b>입니다. PCB를 가진 프로그램, 프로세서가 할당되는 실체, 비동기적 행위를 일으키는 주체.</p>
<p><b>PCB</b>(Process Control Block): 운영체제가 프로세스에 대한 중요한 정보를 저장하는 곳. 프로세스 식별자, 현재 상태, 포인터, 우선순위, CPU 레지스터 정보, 메모리 관리 정보, 입출력 상태 정보, 계정 정보.</p>
<h3>프로세스 상태 전이</h3>
<svg class="fig" viewBox="0 0 340 142" width="340" role="img" aria-label="프로세스 상태 전이: 접수에서 준비, Dispatch로 실행, 끝나면 완료. 실행에서 Timer Run Out이면 준비로, Block이면 대기로 가고, 대기에서 Wake Up이면 준비로 간다">
<rect class="n" x="2" y="22" width="42" height="32" rx="4"/>
<text x="23.0" y="42.5" text-anchor="middle">접수</text>
<rect class="n" x="62" y="22" width="48" height="32" rx="4"/>
<text x="86.0" y="42.5" text-anchor="middle">준비</text>
<rect class="n" x="206" y="22" width="48" height="32" rx="4"/>
<text x="230.0" y="42.5" text-anchor="middle">실행</text>
<rect class="n" x="292" y="22" width="46" height="32" rx="4"/>
<text x="315.0" y="42.5" text-anchor="middle">완료</text>
<rect class="n" x="134" y="106" width="48" height="32" rx="4"/>
<text x="158.0" y="126.5" text-anchor="middle">대기</text>
<line class="l" x1="44" y1="38" x2="52" y2="38"/><path class="k" d="M61 38L52 42.5L52 33.5Z"/>
<line class="l" x1="110" y1="31" x2="196" y2="31"/><path class="k" d="M205 31L196 35.5L196 26.5Z"/>
<line class="l" x1="206" y1="45" x2="120" y2="45"/><path class="k" d="M111 45L120 40.5L120 49.5Z"/>
<line class="l" x1="254" y1="38" x2="282" y2="38"/><path class="k" d="M291 38L282 42.5L282 33.5Z"/>
<line class="l" x1="226" y1="54" x2="188.2" y2="106.7"/><path class="k" d="M183 114L184.6 104.1L191.9 109.3Z"/>
<line class="l" x1="134" y1="114" x2="95.4" y2="62.2"/><path class="k" d="M90 55L99 59.5L91.8 64.9Z"/>
<text x="158" y="24" text-anchor="middle">Dispatch</text>
<text x="158" y="61" text-anchor="middle">Timer Run Out</text>
<text x="216" y="90" text-anchor="start">Block</text>
<text x="100" y="90" text-anchor="end">Wake Up</text>
</svg>
<p>작업은 제출 → 접수를 거쳐 준비 상태가 됩니다. 대기에서 실행으로 바로 가는 화살표는 없습니다.</p>
<ul>
<li><b>Dispatch</b>: 준비 상태의 프로세스 중 우선순위가 가장 높은 프로세스를 선정해 CPU 할당 (준비 → 실행)</li>
<li><b>Timer Run Out</b>: 할당 시간을 다 써서 CPU를 반납 (실행 → 준비)</li>
<li><b>Block</b>: 입출력 등 이벤트를 기다림 (실행 → 대기)</li>
<li><b>Wake Up</b>: 이벤트 완료 (대기 → 준비)</li>
<li><b>문맥 교환</b>(Context Switching): CPU를 다른 프로세스로 넘길 때 현재 프로세스 상태를 PCB에 저장하고 새 프로세스 상태를 적재</li>
</ul>
<h3>스레드 (Thread)</h3>
<p>프로세스 내에서의 작업 단위. 하나의 프로세스에 여러 스레드가 존재 가능(코드·데이터·파일 공유, 스택·레지스터는 각자). 경량 프로세스. 사용자 수준 스레드 / 커널 수준 스레드.</p>
<h3>스케줄링 기법</h3>
<p><b>선점(Preemptive)</b>: 다른 프로세스가 CPU를 강제로 빼앗을 수 있음(빠른 응답, 시분할) / <b>비선점(Non-Preemptive)</b>: 한 프로세스가 CPU를 할당받으면 끝날 때까지 사용.</p>
<table>
<tr><th>구분</th><th>기법</th><th>설명</th></tr>
<tr><td rowspan="4">비선점</td><td><mark>FCFS(FIFO)</mark></td><td>준비상태 큐에 <b>도착한 순서</b>대로 CPU 할당</td></tr>
<tr><td><mark>SJF</mark></td><td><b>실행 시간이 가장 짧은</b> 프로세스에 먼저 CPU 할당. 평균 대기 시간 최소, 기아 현상 가능</td></tr>
<tr><td><mark>HRN</mark></td><td>실행 시간이 긴 프로세스에 불리한 SJF 보완. <b>우선순위 = (대기 시간 + 서비스 시간) / 서비스 시간</b>. 값이 클수록 우선</td></tr>
<tr><td>우선순위, 기한부</td><td>우선순위 순 / 제한 시간 내 완료</td></tr>
<tr><td rowspan="4">선점</td><td><mark>RR</mark>(Round Robin)</td><td>FCFS + <b>시간 할당량(Time Slice)</b>. 할당 시간 내에 끝나지 않으면 준비 큐의 맨 뒤로. 시분할 시스템</td></tr>
<tr><td><mark>SRT</mark></td><td>SJF의 선점형. 남은 실행 시간이 더 짧은 프로세스가 도착하면 CPU를 빼앗음</td></tr>
<tr><td>MLQ</td><td>다단계 큐. 프로세스 그룹별 여러 준비 큐, 큐 간 이동 불가</td></tr>
<tr><td>MLFQ</td><td>다단계 피드백 큐. 큐 간 이동 가능(에이징)</td></tr>
</table>
<div class="memo"><strong>에이징(Aging)</strong>오래 기다린 프로세스의 우선순위를 높여 <b>기아 현상</b>(무한 대기)을 방지하는 기법</div>
<div class="trap"><strong>함정</strong><b>SJF와 HRN은 비선점</b>, <b>SRT와 RR은 선점</b>입니다. HRN은 값이 <b>클수록</b> 먼저 실행합니다. 은행원 알고리즘은 예방이 아니라 교착상태 <b>회피</b> 기법입니다. 페이징은 <b>내부</b> 단편화, 세그먼테이션은 <b>외부</b> 단편화가 생길 수 있습니다. LRU는 <b>오래</b> 안 쓴 것, LFU는 <b>적게</b> 쓴 것을 바꿉니다.</div>
<h4>계산 예 — 모두 0초 도착, 실행 시간 P1=6, P2=3, P3=8, P4=2</h4>
<ul>
<li><b>FCFS</b>(P1→P2→P3→P4): 대기 시간 P1=0, P2=6, P3=9, P4=17 → 평균 (0+6+9+17)/4 = <b>8</b></li>
<li><b>SJF</b>(P4→P2→P1→P3): 대기 시간 P4=0, P2=2, P1=5, P3=11 → 평균 (0+2+5+11)/4 = <b>4.5</b></li>
<li>반환 시간 = 대기 시간 + 실행 시간</li>
</ul>
<h4>HRN 계산 예</h4>
<p>A(대기 10, 서비스 5) → (10+5)/5 = 3 / B(대기 20, 서비스 20) → 40/20 = 2 / C(대기 6, 서비스 2) → 8/2 = 4 → 우선순위 <b>C → A → B</b></p>
<h4>작업 우선순위 조정 (리눅스 nice / renice)</h4>
<p>실기 출제기준은 "운영체제의 작업 우선순위 설정 방법으로 애플리케이션의 우선순위를 조정"하는 것을 요구합니다. 리눅스에서는 <mark>nice 값</mark>으로 조정하며, 범위는 <b>-20(가장 높은 우선순위) ~ 19(가장 낮은 우선순위)</b>, 기본값은 0입니다.</p>
[[code]]
nice -n 10 ./backup.sh       # 우선순위를 낮춰(nice 10) 실행
renice -n 5 -p 1234          # 실행 중인 프로세스(PID 1234)의 nice 값 변경
ps -l                        # NI 열에서 nice 값 확인 (top에서도 확인 가능)
[[/code]]
<p>일반 사용자는 nice 값을 올리는 것(우선순위 낮추기)만 할 수 있고, 값을 낮추는 것(우선순위 높이기)은 root만 할 수 있습니다. 윈도우는 작업 관리자의 "우선 순위 설정"이나 <code>start /low</code>, <code>start /high</code>로 조정합니다.</p>
<h3>교착상태 (Deadlock)</h3>
<p>둘 이상의 프로세스가 서로 상대방이 점유한 자원을 기다리며 무한정 대기하는 현상.</p>
<p><b>발생 필요충분조건</b>(4가지 모두 충족 시): <mark>상호 배제</mark>(한 번에 한 프로세스만 자원 사용), <mark>점유와 대기</mark>(자원을 가진 채 다른 자원 대기), <mark>비선점</mark>(자원을 강제로 빼앗을 수 없음), <mark>환형 대기</mark>(프로세스들이 원형으로 서로의 자원을 기다림)</p>
<table>
<tr><th>해결 방법</th><th>설명</th></tr>
<tr><td><mark>예방</mark>(Prevention)</td><td>4가지 조건 중 하나를 제거. 자원 낭비 큼</td></tr>
<tr><td><mark>회피</mark>(Avoidance)</td><td>발생 가능성을 배제하지 않고 적절히 피함. <b>은행원 알고리즘</b>(Banker's Algorithm, 다익스트라) — 안전 상태 유지</td></tr>
<tr><td><mark>발견</mark>(Detection)</td><td>교착상태 발생 여부를 점검(자원 할당 그래프)</td></tr>
<tr><td><mark>회복</mark>(Recovery)</td><td>교착상태 프로세스를 종료하거나 자원을 선점해 회복</td></tr>
</table>
<h3>상호 배제·동기화</h3>
<p>임계 구역(Critical Section: 한 번에 하나의 프로세스만 접근), <b>세마포어</b>(다익스트라, P(wait)·V(signal) 연산), 모니터.</p>
<h3>디스크 스케줄링</h3>
<p>디스크 헤드가 대기 중인 요청을 어떤 순서로 찾아갈지 정하는 방법입니다.</p>
<table>
<tr><th>기법</th><th>설명</th></tr>
<tr><td><mark>FCFS</mark></td><td>요청이 들어온 순서대로 처리</td></tr>
<tr><td><mark>SSTF</mark></td><td>지금 헤드 위치에서 <b>가장 가까운</b> 트랙부터 처리. 평균 탐색 거리는 짧지만 먼 요청에 <b>기아 현상</b>이 생길 수 있음</td></tr>
<tr><td><mark>SCAN</mark></td><td>한 방향으로 끝까지 가며 처리한 뒤 <b>방향을 바꿔</b> 처리(엘리베이터 방식)</td></tr>
<tr><td><mark>C-SCAN</mark></td><td><b>한 방향으로만</b> 처리. 끝에 닿으면 처리하지 않고 반대쪽 끝으로 돌아가 다시 같은 방향으로 처리</td></tr>
<tr><td>LOOK / C-LOOK</td><td>SCAN·C-SCAN과 같지만 끝까지 가지 않고 <b>마지막 요청</b>에서 돌아섬</td></tr>
</table>
<p>예: 헤드가 50번에 있고 대기 큐가 90, 45, 60, 10이면 FCFS의 이동 거리는 40 + 45 + 15 + 50 = <b>150</b>이고, SSTF는 45 → 60 → 90 → 10 순서로 5 + 15 + 30 + 80 = <b>130</b>입니다.</p>

<h2>환경변수</h2>
<p><mark>환경변수</mark>(Environment Variable)는 시스템 소프트웨어의 동작에 영향을 미치는 동적인 값들의 모임입니다. 변수명과 값으로 구성되며, 시스템 환경변수와 사용자 환경변수로 구분됩니다.</p>
<h3>Windows 환경변수</h3>
<p><code>set</code>으로 확인, <code>%변수명%</code>으로 참조.</p>
<table>
<tr><th>변수</th><th>의미</th></tr>
<tr><td><code>%PATH%</code></td><td>실행 파일을 찾는 경로</td></tr>
<tr><td><code>%USERNAME%</code></td><td>로그인한 사용자 이름</td></tr>
<tr><td><code>%USERPROFILE%</code></td><td>사용자 프로필 폴더</td></tr>
<tr><td><code>%HOMEDRIVE%</code> / <code>%HOMEPATH%</code></td><td>로그인 계정 드라이브 / 경로</td></tr>
<tr><td><code>%TEMP%</code> / <code>%TMP%</code></td><td>임시 파일 경로</td></tr>
<tr><td><code>%SYSTEMROOT%</code> / <code>%WINDIR%</code></td><td>Windows 설치 폴더</td></tr>
<tr><td><code>%COMPUTERNAME%</code>, <code>%OS%</code>, <code>%APPDATA%</code>, <code>%PROGRAMFILES%</code></td><td>컴퓨터 이름, OS 이름, 앱 데이터, 프로그램 설치 폴더</td></tr>
</table>
<h3>UNIX/LINUX 환경변수</h3>
<p><code>set</code>, <code>env</code>, <code>printenv</code>, <code>setenv</code>(csh)로 확인·설정. <code>$변수명</code>으로 참조. <code>export 변수=값</code>으로 하위 프로세스에 전달.</p>
<table>
<tr><th>변수</th><th>의미</th></tr>
<tr><td><code>$PATH</code></td><td>실행 파일을 찾는 경로</td></tr>
<tr><td><code>$HOME</code></td><td>사용자의 홈 디렉터리</td></tr>
<tr><td><code>$USER</code></td><td>사용자 이름</td></tr>
<tr><td><code>$SHELL</code></td><td>로그인해서 사용하는 쉘</td></tr>
<tr><td><code>$PWD</code></td><td>현재 작업 디렉터리</td></tr>
<tr><td><code>$LANG</code></td><td>기본 지원 언어</td></tr>
<tr><td><code>$TERM</code>, <code>$DISPLAY</code>, <code>$TMOUT</code></td><td>터미널 종류, X 윈도 표시 위치, 세션 타임아웃(초)</td></tr>
</table>

<h2>쉘 스크립트</h2>
<p><mark>쉘 스크립트</mark>(Shell Script)는 유닉스/리눅스 쉘이 해석하는 명령어들을 파일로 작성한 프로그램입니다. 반복 작업 자동화, 배치, 시스템 관리에 사용합니다.</p>
[[code]]
#!/bin/bash
# 첫 줄 #!(셔뱅)은 해석할 쉘 지정

NAME="ipe"                 # 변수 대입 (= 앞뒤 공백 없음)
echo "Hello $NAME"

if [ $1 -gt 10 ]; then     # $1: 첫 번째 인자
    echo "10보다 큼"
elif [ $1 -eq 10 ]; then
    echo "10"
else
    echo "작음"
fi

for i in 1 2 3; do
    echo $i
done

COUNT=0
while [ $COUNT -lt 3 ]; do
    COUNT=$((COUNT + 1))
done

case $1 in
    start) echo "시작" ;;
    stop)  echo "중지" ;;
    *)     echo "기타" ;;
esac
[[/code]]
<ul>
<li>제어문: <code>if</code>, <code>case</code>, <code>for</code>, <code>while</code>, <code>until</code>, <code>select</code></li>
<li>비교 연산: <code>-eq</code>(같음), <code>-ne</code>(다름), <code>-gt</code>(초과), <code>-ge</code>(이상), <code>-lt</code>(미만), <code>-le</code>(이하) / 파일: <code>-f</code>(파일 존재), <code>-d</code>(디렉터리), <code>-e</code>(존재)</li>
<li>특수 변수: <code>$0</code>(스크립트 이름), <code>$1~$9</code>(인자), <code>$#</code>(인자 개수), <code>$?</code>(직전 명령 종료 상태, 0=성공), <code>$$</code>(PID)</li>
<li>실행 권한: <code>chmod +x script.sh</code> 후 <code>./script.sh</code></li>
</ul>
<h3>주요 명령어 (Windows / LINUX)</h3>
<table>
<tr><th>기능</th><th>Windows(CLI)</th><th>UNIX/LINUX</th></tr>
<tr><td>디렉터리 목록</td><td><code>dir</code></td><td><code>ls</code></td></tr>
<tr><td>디렉터리 이동 / 생성 / 삭제</td><td><code>cd</code> / <code>md</code> / <code>rd</code></td><td><code>cd</code> / <code>mkdir</code> / <code>rmdir</code></td></tr>
<tr><td>파일 복사 / 이동 / 삭제</td><td><code>copy</code> / <code>move</code> / <code>del</code></td><td><code>cp</code> / <code>mv</code> / <code>rm</code></td></tr>
<tr><td>파일 내용 보기</td><td><code>type</code></td><td><code>cat</code></td></tr>
<tr><td>화면 지우기</td><td><code>cls</code></td><td><code>clear</code></td></tr>
<tr><td>속성(권한) 변경</td><td><code>attrib</code></td><td><code>chmod</code>(권한), <code>chown</code>(소유자), <code>chgrp</code>(그룹)</td></tr>
<tr><td>디스크 검사·포맷</td><td><code>chkdsk</code>, <code>format</code></td><td><code>fsck</code>, <code>mkfs</code></td></tr>
<tr><td>프로세스</td><td><code>tasklist</code>, <code>taskkill</code></td><td><code>ps</code>, <code>kill</code>, <code>top</code></td></tr>
</table>
<p>기타 LINUX: <code>pwd</code>(현재 경로), <code>find</code>(파일 찾기), <code>grep</code>(문자열 검색), <code>fork</code>(새 프로세스 생성), <code>exec</code>(새 프로세스 수행), <code>mount</code>, <code>uname</code>, <code>who</code>, <code>whoami</code>, <code>tar</code>(묶기), <code>gzip</code>(압축), <code>ln</code>(링크), <code>|</code>(파이프), <code>&gt;</code>(출력 리다이렉션), <code>&gt;&gt;</code>(추가).</p>
<h3>chmod 권한 (8진수)</h3>
<p>사용자(u)·그룹(g)·기타(o) 각각 읽기(r=4), 쓰기(w=2), 실행(x=1).</p>
<div class="memo"><strong>예</strong><code>chmod 754 file</code> → 사용자 rwx(7), 그룹 r-x(5), 기타 r--(4) → <code>-rwxr-xr--</code> / <code>chmod 644</code> → <code>rw-r--r--</code></div>
<p>umask: 새 파일 생성 시 제외할 권한. 기본 파일 666, 디렉터리 777에서 umask를 뺌 (umask 022 → 파일 644, 디렉터리 755).</p>
`,
      quiz: [
        { q: '운영체제의 성능 평가 기준이 아닌 것은?', o: ['처리 능력', '반환 시간', '사용 가능도', '비용'], a: 3, e: "운영체제의 성능은 처리 능력, 반환 시간, 사용 가능도, 신뢰도로 평가합니다. 비용은 구입할 때 따지는 요소일 뿐 성능 평가 기준이 아닙니다. 반환 시간은 짧을수록, 나머지는 높을수록 좋습니다." },
        { q: 'UNIX에서 사용자의 명령어를 인식해 프로그램을 호출하고 명령을 수행하는 명령어 해석기는?', o: ['커널', '쉘', '유틸리티', 'PCB'], a: 1, e: '사용자의 명령을 해석해 커널에 전달하는 것이 쉘(Shell)입니다. 커널은 프로세스·메모리 등을 관리하는 핵심 부분이고, 유틸리티는 편집기·컴파일러 같은 프로그램이며, PCB는 프로세스 정보를 저장하는 곳입니다.' },
        { q: '빈 영역이 10K, 25K, 15K, 30K 순서일 때, 13K 프로그램을 최적 적합(Best Fit)으로 배치하면 들어가는 영역은?', o: ['10K', '25K', '15K', '30K'], a: 2, e: "최적 적합은 들어갈 수 있는 영역 중 남는 공간이 가장 작은 곳에 넣으므로 2K만 남는 15K입니다. 최초 적합이라면 처음 만나는 25K, 최악 적합이라면 가장 큰 30K에 들어갑니다." },
        { q: '페이징 기법에 대한 설명으로 옳은 것은?', o: ['내부 단편화는 발생하지 않는다.', '외부 단편화는 발생하지 않는다.', '프로그램을 다양한 크기로 나눈다.', '세그먼트 맵 테이블을 사용한다.'], a: 1, e: "페이징은 메모리와 프로그램을 같은 크기로 나누므로 외부 단편화가 없지만, 마지막 페이지가 다 차지 않으면 내부 단편화가 생깁니다. 크기를 다양하게 나누는 것은 세그먼테이션입니다." },
        { q: '프로세스가 일정 시간 동안 자주 참조하는 페이지들의 집합은?', o: ['스래싱', '워킹 셋', '지역성', '프리페이징'], a: 1, e: '자주 참조하는 페이지의 집합이 워킹 셋(Working Set)이며, 이를 메모리에 유지하면 스래싱을 줄일 수 있습니다. 지역성은 일부 페이지만 집중해서 참조하는 성질, 프리페이징은 필요할 것 같은 페이지를 미리 올리는 것입니다.' },
        { q: '프로세스 처리 시간보다 페이지 교체 시간이 더 많아지는 현상은?', o: ['스래싱', '교착상태', '기아', '단편화'], a: 0, e: '페이지를 바꾸느라 정작 처리를 못 하는 현상이 스래싱(Thrashing)입니다. 교착상태는 서로의 자원을 기다리며 멈춘 것, 기아는 우선순위가 낮아 계속 밀리는 것, 단편화는 메모리에 쓰지 못하는 조각이 생기는 것입니다.' },
        { q: '페이지 교체 알고리즘 중 최근에 가장 오랫동안 사용하지 않은 페이지를 교체하는 것은?', o: ['FIFO', 'LRU', 'LFU', 'OPT'], a: 1, e: '가장 오래 쓰지 않은 페이지를 바꾸면 LRU입니다. FIFO는 가장 먼저 들어온 페이지, LFU는 사용 횟수가 가장 적은 페이지, OPT는 앞으로 가장 오래 쓰지 않을 페이지를 바꿉니다.' },
        { q: 'HRN 스케줄링에서 대기 시간 10, 서비스 시간 5인 프로세스의 우선순위 값은?', o: ['2', '3', '5', '15'], a: 1, e: 'HRN의 우선순위는 (대기 시간 + 서비스 시간) / 서비스 시간이므로 (10 + 5) / 5 = 3입니다. 값이 클수록 먼저 처리하므로 오래 기다린 작업도 밀리지 않습니다.' },
        { q: '교착상태 발생 조건이 아닌 것은?', o: ['상호 배제', '점유와 대기', '선점', '환형 대기'], a: 2, e: '교착상태의 조건은 선점이 아니라 비선점, 즉 남이 쓰는 자원을 빼앗을 수 없는 것입니다. 상호 배제, 점유와 대기, 비선점, 환형 대기의 네 가지가 모두 성립해야 교착상태가 생깁니다.' },
        { q: '교착상태 해결 방법 중 은행원 알고리즘이 해당하는 것은?', o: ['예방', '회피', '발견', '회복'], a: 1, e: '안전한 상태를 유지할 수 있을 때만 자원을 주는 은행원 알고리즘은 회피(Avoidance) 방법입니다. 예방은 네 가지 발생 조건 가운데 하나를 없애고, 발견은 교착상태가 생겼는지 점검하며, 회복은 프로세스를 끝내거나 자원을 빼앗아 풉니다.' },
        { q: '준비 상태의 프로세스 중 우선순위가 가장 높은 프로세스를 선정해 CPU를 할당하는 것은?', o: ['Dispatch', 'Wake Up', 'Block', 'Timer Run Out'], a: 0, e: '준비 상태의 프로세스에 CPU를 주어 실행 상태로 바꾸는 것이 Dispatch입니다. Wake Up은 대기 → 준비, Block은 실행 → 대기, Timer Run Out은 실행 → 준비로 바뀌는 것입니다.' },
        { q: 'UNIX/LINUX에서 현재 사용자의 홈 디렉터리를 나타내는 환경변수는?', o: ['$PATH', '$HOME', '$SHELL', '$PWD'], a: 1, e: '홈 디렉터리는 $HOME입니다. $PATH는 실행 파일을 찾는 경로, $SHELL은 사용하는 쉘 프로그램, $PWD는 현재 작업 디렉터리입니다.' },
        { q: '리눅스에서 파일 권한을 rwxr-x--x로 설정하는 명령은?', o: ['chmod 751', 'chmod 755', 'chmod 741', 'chmod 651'], a: 0, e: "r = 4, w = 2, x = 1을 더해 구합니다. 소유자 rwx = 7, 그룹 r-x = 5, 다른 사용자 --x = 1이므로 751입니다. 755는 다른 사용자도 읽을 수 있는 rwxr-xr-x입니다." },
        { type: 'short', q: '프레임 3개, 참조열이 1 2 3 4 1 2 5 1 2 3 4 5일 때 FIFO 페이지 교체 알고리즘의 페이지 부재 횟수는?', ans: ['9', '9회', '9번'], e: '1,2,3(F3) 4(F) 1(F) 2(F) 5(F) 1·2(히트) 3(F) 4(F) 5(히트) → 9회. 프레임 4개면 10회가 되는 벨레이디의 모순 예제입니다. 먼저 들어온 페이지부터 내보내므로 4는 1을, 1은 2를, 2는 3을, 5는 4를, 3은 1을, 4는 2를 밀어냅니다.' },
        { type: 'short', q: '모두 0초에 도착한 프로세스 P1(6), P2(3), P3(8), P4(2)를 SJF로 스케줄링할 때 평균 대기 시간은? (괄호 안은 실행 시간)', ans: ['4.5', '4.5초'], e: 'P4(0) → P2(2) → P1(5) → P3(11): (0+2+5+11)/4 = 4.5. SJF는 실행 시간이 짧은 것부터 처리합니다. 괄호 안은 시작 시각이고, 모두 0초에 도착했으므로 시작 시각이 곧 대기 시간입니다.' },
        { q: '리눅스에서 이미 실행 중인 프로세스의 우선순위(nice 값)를 변경하는 명령어는?', o: ['renice', 'nice', 'kill', 'chmod'], a: 0, e: 'nice는 새로 실행할 때, renice는 실행 중인 프로세스의 nice 값을 바꿉니다. 범위는 -20(높음) ~ 19(낮음). kill은 프로세스에 신호를 보내 주로 종료시키고, chmod는 파일 권한을 바꿉니다.' },
        { q: "다음 중 선점형 스케줄링 기법이 아닌 것은?", o: ["RR", "FCFS", "다단계 큐(MLQ)", "SRT"], a: 1, e: "비선점: FCFS, SJF, HRN, 우선순위(비선점). 선점: RR, SRT, 다단계 큐, 다단계 피드백 큐." },
        { q: "라운드 로빈(RR)에서 시간 할당량(Time Quantum)을 매우 크게 하면 어떤 기법과 같아지는가?", o: ["HRN", "SJF", "SRT", "FCFS"], a: 3, e: "할당 시간이 충분히 크면 각 프로세스가 끝날 때까지 실행되어 먼저 온 순서(FCFS)와 같아집니다. SJF는 실행 시간이 짧은 순서, SRT는 남은 시간이 짧은 순서, HRN은 대기 시간까지 반영한 응답률이 높은 순서로 처리합니다." },
        { q: "프로그램을 크기가 다른 논리적 단위로 나누어 메모리에 적재하는 기법은?", o: ["세그먼테이션", "페이징", "스와핑", "오버레이"], a: 0, e: "페이징은 같은 크기의 페이지, 세그먼테이션은 가변 크기의 논리적 단위(세그먼트)로 나눕니다. 스와핑은 프로세스를 통째로 내보내고 들이는 것, 오버레이는 큰 프로그램을 조각내 필요한 부분만 차례로 올리는 것입니다." },
        { q: "페이징 기법에서 주로 발생하는 단편화는?", o: ["내부 단편화", "논리 단편화", "외부 단편화", "단편화가 발생하지 않는다"], a: 0, e: "페이징은 마지막 페이지의 남는 공간 때문에 내부 단편화, 세그먼테이션은 외부 단편화가 생깁니다." },
        { q: "실행(Run) 중인 프로세스가 할당 시간을 모두 쓰면 어느 상태로 바뀌는가?", o: ["준비(Ready)", "종료(Terminate)", "생성(New)", "대기(Wait)"], a: 0, e: "타이머 런아웃(Timer Run Out)으로 준비 상태로 돌아갑니다. 입출력을 기다리면 대기 상태가 됩니다." },
        { q: "리눅스에서 현재 실행 중인 프로세스 목록을 확인하는 명령어는?", o: ["ls", "ps", "cd", "pwd"], a: 1, e: "ps는 프로세스 상태, ls는 파일 목록, cd는 디렉터리 이동, pwd는 현재 경로." },
        { q: "리눅스에서 파일의 소유자를 바꾸는 명령어는?", o: ["chown", "chmod", "chgrp", "umask"], a: 0, e: "chown 소유자 변경, chmod 권한 변경, chgrp 그룹 변경, umask 기본 권한 설정." },
        { q: "페이지 교체 알고리즘 중 사용 횟수가 가장 적은 페이지를 교체하는 것은?", o: ["OPT", "LFU", "FIFO", "LRU"], a: 1, e: "LFU(Least Frequently Used)는 사용 빈도, LRU는 가장 오래전 사용, OPT는 앞으로 가장 오래 쓰지 않을 페이지 기준. FIFO는 가장 먼저 들어온 페이지를 교체합니다." },
        { q: "프레임이 3개이고 참조열이 1, 2, 3, 1, 4, 2, 5일 때 LRU 페이지 교체 알고리즘의 페이지 부재 횟수는? (처음에는 모두 비어 있음)", o: ['4', '5', '6', '3'], a: 2, e: "1, 2, 3 부재 → 1 적중 → 4 부재(2 교체) → 2 부재(3 교체) → 5 부재(1 교체). 모두 6번입니다." },
        { q: "0초에 P1(실행 6초), P2(3초), P3(9초)이 순서대로 도착했다. FCFS로 스케줄링할 때 평균 대기 시간은?", o: ["5초", "6초", "9초", "11초"], a: 0, e: "대기 시간은 P1 0, P2 6, P3 9 → (0 + 6 + 9) / 3 = 5초. 평균 반환 시간은 (6 + 9 + 18) / 3 = 11초입니다." },
        { q: "다익스트라가 제안한 것으로, P 연산과 V 연산으로 공유 자원에 대한 상호 배제와 동기화를 구현하는 것은?", o: ["모니터", "은행원 알고리즘", "인터럽트", "세마포어"], a: 3, e: "P(wait)는 자원을 얻기 전에 값을 줄이고(없으면 대기), V(signal)는 자원을 반납하며 값을 늘립니다. 모니터는 공유 자원과 그것을 다루는 프로시저를 하나로 묶어 한 번에 한 프로세스만 들어가게 하는 동기화 방법, 은행원 알고리즘은 교착상태를 피하는 방법, 인터럽트는 사건이 생겼을 때 하던 일을 멈추고 먼저 처리하는 것입니다." },
        { q: "0초에 P1(실행 5초), P2(3초)가 순서대로 도착했다. 시간 할당량이 2초인 라운드 로빈으로 스케줄링할 때 P2가 끝나는 시각은?", o: ["5초", "6초", "7초", "8초"], a: 2, e: "P1(0~2) → P2(2~4) → P1(4~6) → P2(6~7, 완료) → P1(7~8, 완료)." },
        { q: "리눅스에서 현재 작업 중인 디렉터리의 절대 경로를 출력하는 명령어는?", o: ["cd", "pwd", "ls", "cat"], a: 1, e: "pwd(print working directory)입니다. cd는 디렉터리 이동, ls는 목록 보기, cat은 파일 내용 출력입니다." },
        { q: "리눅스 쉘 스크립트에서 스크립트에 전달된 인수의 개수를 나타내는 변수는?", o: ["$#", "$0", "$?", "$$"], a: 0, e: "$#은 스크립트에 전달된 인수의 개수이고, 각 인수는 $1, $2로 꺼냅니다. $0은 스크립트 이름, $?는 직전 명령의 종료 상태(0이면 정상), $$는 현재 쉘의 프로세스 번호입니다." },
        { q: 'UNIX 파일 시스템에서 파일의 소유자, 접근 권한, 크기, 데이터 블록의 주소를 저장하는 것은?', o: ['슈퍼 블록', 'i-node', '부트 블록', 'PCB'], a: 1, e: '파일마다 하나씩 있는 i-node에 저장합니다. 슈퍼 블록은 파일 시스템 전체 정보, 부트 블록은 부팅 코드, PCB는 프로세스의 정보를 담습니다.' },
        { q: "디스크 헤드가 50번 트랙에 있고 대기 큐가 95, 45, 62, 10 순서일 때, SSTF로 처리하는 순서는?", o: ["95 → 45 → 62 → 10", "45 → 62 → 95 → 10", "62 → 95 → 45 → 10", "45 → 10 → 62 → 95"], a: 1, e: "SSTF는 지금 위치에서 가장 가까운 트랙부터 처리합니다. 50에서 45(거리 5), 45에서 62(17), 62에서 95(33), 마지막이 10입니다. 들어온 순서대로 처리하면 FCFS입니다." },
        { q: "헤드가 한 방향으로만 움직이며 요청을 처리하고, 끝에 닿으면 처리하지 않고 반대쪽 끝으로 돌아가 다시 같은 방향으로 처리하는 디스크 스케줄링은?", o: ["SSTF", "FCFS", "SCAN", "C-SCAN"], a: 3, e: "한 방향으로만 처리하는 것이 C-SCAN(Circular SCAN)입니다. SCAN은 끝에서 방향을 바꿔 돌아오는 길에도 처리하고, SSTF는 가장 가까운 트랙부터, FCFS는 들어온 순서대로 처리합니다." },
        { q: "기억장치 관리 전략 중 새로 들어오는 프로그램을 주기억장치의 어느 위치에 넣을지 결정하는 것은?", o: ["반입(Fetch) 전략", "배치(Placement) 전략", "교체(Replacement) 전략", "회수(Recovery) 전략"], a: 1, e: "어디에 넣을지 정하는 것은 배치 전략이고 최초·최적·최악 적합이 있습니다. 반입 전략은 언제 가져올지, 교체 전략은 자리가 없을 때 무엇을 내보낼지 정합니다. 회수 전략은 이 분류에 없습니다." },
        { q: "기억장치 관리 전략 중 교체(Replacement) 전략에 해당하는 것끼리 묶은 것은?", o: ["First Fit, Best Fit", "FCFS, SJF", "FIFO, LRU", "Paging, Segmentation"], a: 2, e: "주기억장치가 가득 찼을 때 내보낼 페이지를 고르는 FIFO, LRU, OPT, LFU 등이 교체 전략입니다. First Fit과 Best Fit은 배치 전략, FCFS와 SJF는 CPU 스케줄링, Paging과 Segmentation은 가상기억장치를 나누는 기법입니다." },
        { q: "빈 영역 가운데 단편화를 가장 많이 남기는, 곧 가장 큰 영역에 프로그램을 배치하는 전략은?", o: ["최초 적합(First Fit)", "최적 적합(Best Fit)", "최악 적합(Worst Fit)", "다음 적합(Next Fit)"], a: 2, e: "남는 공간이 가장 큰 영역에 넣는 것이 최악 적합입니다. 최초 적합은 들어갈 수 있는 첫 영역, 최적 적합은 남는 공간이 가장 작은 영역에 넣습니다. 다음 적합은 지난번에 배치한 곳 다음부터 찾습니다." },
        { q: "참조 비트와 변형 비트를 두고, 최근에 사용하지 않은 페이지를 내보내는 페이지 교체 알고리즘은?", o: ["NUR", "OPT", "FIFO", "LFU"], a: 0, e: "두 비트로 최근 사용 여부를 확인하는 것은 NUR(Not Used Recently)입니다. OPT는 앞으로 가장 오래 쓰지 않을 페이지, FIFO는 가장 먼저 들어온 페이지, LFU는 사용 횟수가 가장 적은 페이지를 내보냅니다." },
        { q: "운영체제의 성능 평가 기준 중 시스템이 주어진 문제를 정확하게 해결하는 정도를 뜻하는 것은?", o: ["처리 능력", "반환 시간", "사용 가능도", "신뢰도"], a: 3, e: "정확하게 해결하는 정도는 신뢰도(Reliability)입니다. 처리 능력은 일정 시간에 처리하는 일의 양, 반환 시간은 작업을 맡기고 결과를 받을 때까지의 시간, 사용 가능도는 필요할 때 바로 쓸 수 있는 정도입니다." },
        { q: "준비 큐를 여러 개 두고, CPU를 오래 쓴 프로세스는 아래 큐로 내리고 오래 기다린 프로세스는 위 큐로 올리는 스케줄링 기법은?", o: ["다단계 큐(MLQ)", "라운드 로빈(RR)", "다단계 피드백 큐", "최소 잔여 시간(SRT)"], a: 2, e: "프로세스가 큐 사이를 옮겨 다닐 수 있는 것은 다단계 피드백 큐(MLFQ)입니다. 다단계 큐(MLQ)는 한 번 정해진 큐를 바꿀 수 없고, 라운드 로빈은 큐 하나에서 시간 할당량만큼 돌아가며, SRT는 남은 실행 시간이 가장 짧은 프로세스를 먼저 실행합니다." },
        { q: "프로세스와 스레드에 대한 설명으로 옳지 않은 것은?", o: ["프로세스는 실행 중인 프로그램이다.", "한 프로세스의 스레드들은 스택까지 모두 함께 쓴다.", "스레드는 프로세스 안에서 실행되는 흐름의 단위이다.", "PCB에는 프로세스의 상태와 우선순위가 저장된다."], a: 1, e: "같은 프로세스의 스레드들은 코드, 데이터, 힙 영역을 함께 쓰지만, 스택과 레지스터는 스레드마다 따로 가집니다. 함수 호출과 지역 변수가 서로 섞이면 안 되기 때문입니다." },
        { q: "페이징과 세그먼테이션에 대한 설명으로 옳은 것을 모두 고른 것은?<ul class=\"sts\"><li>ㄱ. 페이징은 같은 크기로 나누어 적재한다.</li><li>ㄴ. 스래싱은 페이지 교체에 시간을 너무 많이 쓰는 현상이다.</li><li>ㄷ. 세그먼테이션은 모두 같은 크기로 나눈다.</li><li>ㄹ. 페이징에서는 외부 단편화가 주로 생긴다.</li></ul>", o: ["ㄱ, ㄴ", "ㄱ, ㄷ", "ㄴ, ㄹ", "ㄱ, ㄴ, ㄹ"], a: 0, e: "페이징은 크기가 같아 외부 단편화는 없지만 마지막 페이지에 빈 곳이 남는 내부 단편화가 생깁니다. 세그먼테이션은 논리적 단위에 따라 크기가 서로 다르게 나누어 외부 단편화가 생길 수 있습니다." },
        { q: "교착상태에 대한 설명으로 옳은 것을 모두 고른 것은?<ul class=\"sts\"><li>ㄱ. 환형 대기는 프로세스들이 고리처럼 서로 기다리는 것이다.</li><li>ㄴ. 비선점은 남의 자원을 언제든 빼앗을 수 있는 것이다.</li><li>ㄷ. 점유와 대기는 자원을 가진 채 다른 자원을 기다리는 것이다.</li><li>ㄹ. 상호 배제는 자원을 한 번에 한 프로세스만 쓰는 것이다.</li></ul>", o: ["ㄱ, ㄴ", "ㄷ, ㄹ", "ㄱ, ㄷ, ㄹ", "ㄴ, ㄷ, ㄹ"], a: 2, e: "비선점은 다른 프로세스가 가진 자원을 다 쓸 때까지 강제로 빼앗을 수 없는 것입니다. 네 조건이 모두 있어야 교착상태가 생기므로 하나만 깨도 예방할 수 있습니다." },
        { q: "다음은 운영체제의 스케줄링과 메모리 관리에 대한 설명이다. ㉠, ㉡에 들어갈 말로 옳은 것은?<p class=\"fill\">남은 시간이 더 짧은 프로세스가 오면 CPU를 빼앗는 것은 <b>㉠</b>이고, 페이징 기법에서는 <b>㉡</b> 단편화가 생길 수 있다.</p>", o: ["㉠ SRT, ㉡ 외부", "㉠ SJF, ㉡ 내부", "㉠ SRT, ㉡ 내부", "㉠ SJF, ㉡ 외부"], a: 2, e: "SRT는 선점 방식, SJF는 실행 중인 것이 끝난 뒤에 고르는 비선점 방식입니다. 페이징은 크기가 같은 페이지를 다 채우지 못해 내부 단편화가, 세그먼테이션은 크기가 저마다 달라 외부 단편화가 생길 수 있습니다." }
      ] },
    { no: 2, title: '네트워크 기초 활용', topics: ['인터넷 구성의 개념', 'OSI 계층형 모델', 'IP', 'TCP/UDP'],
      lead: '네트워크 토폴로지와 장비, OSI 7계층, IPv4 서브네팅 계산, IPv6, TCP/UDP와 주요 프로토콜을 정리합니다.',
      html: R`
<h2>인터넷 구성의 개념</h2>
<p><mark>인터넷</mark>은 TCP/IP 프로토콜을 기반으로 전 세계 수많은 컴퓨터와 네트워크가 연결된 광범위한 통신망입니다.</p>
<h3>네트워크 분류</h3>
<ul>
<li><b>LAN</b>(근거리 통신망): 회사·학교 등 비교적 가까운 거리. 전송 거리 짧아 고속, 에러율 낮음. 이더넷(CSMA/CD), 토큰 링</li>
<li><b>MAN</b>(도시권), <b>WAN</b>(광대역 통신망: 국가·대륙 단위)</li>
</ul>
<h3>네트워크 토폴로지(망 구성 방식)</h3>
<table>
<tr><th>형태</th><th>설명</th></tr>
<tr><td><mark>성형</mark>(Star)</td><td>중앙 컴퓨터에 단말 장치들이 연결. 중앙 집중식, 중앙 장애 시 전체 마비</td></tr>
<tr><td><mark>링형</mark>(Ring)</td><td>인접한 컴퓨터와 단말기를 서로 연결해 원형. 양방향 전송 가능</td></tr>
<tr><td><mark>버스형</mark>(Bus)</td><td>한 개의 통신 회선에 여러 단말장치 연결. 단말 장치 추가·제거 쉬움</td></tr>
<tr><td><mark>계층형</mark>(Tree)</td><td>중앙 컴퓨터와 일정 지역의 단말장치까지는 하나의 통신 회선, 이웃 단말장치는 일정 지역 내 설치된 중간 단말장치로부터 다시 연결. 분산 처리</td></tr>
<tr><td><mark>망형</mark>(Mesh)</td><td>모든 지점의 컴퓨터와 단말장치를 서로 연결. 많은 양의 통신, 장애에 강함. 노드 n개일 때 필요한 회선 수 <b>n(n−1)/2</b>, 노드당 입출력 포트 <b>n−1</b></td></tr>
</table>
<h3>교환 방식 (회선 교환·패킷 교환)</h3>
<table>
<tr><th>방식</th><th>설명</th></tr>
<tr><td><mark>회선 교환</mark></td><td>통신 전에 물리적 경로를 설정하고 통신이 끝날 때까지 독점. 고정 대역폭, 전송 지연이 일정해 실시간 통신(전화)에 적합. 회선 이용 효율이 낮음</td></tr>
<tr><td><mark>패킷 교환</mark></td><td>메시지를 일정 길이의 <b>패킷</b>으로 나눠 전송. 여러 사용자가 회선을 공유하고, 각 노드가 패킷을 저장 후 전달(Store-and-Forward). 회선 효율이 높고 오류 시 재전송 가능</td></tr>
<tr><td>└ <b>가상 회선</b> 방식</td><td>전송 전에 논리적 경로(가상 회선)를 설정. 연결형, 패킷 순서 보장</td></tr>
<tr><td>└ <b>데이터그램</b> 방식</td><td>경로 설정 없이 패킷마다 독립적으로 최적 경로 선택. 비연결형, 도착 순서가 바뀔 수 있음(IP가 이 방식)</td></tr>
</table>
<p>패킷 교환망에서 경로를 정하는 라우팅 알고리즘은 <b>거리 벡터</b>(RIP: 홉 수 기준, 벨만-포드)와 <b>링크 상태</b>(OSPF: 다익스트라) 방식으로 나뉩니다. 자세한 내용은 아래 IP 항목의 라우팅 프로토콜을 보세요.</p>
<h3>네트워크 장비</h3>
<table>
<tr><th>장비</th><th>계층</th><th>설명</th></tr>
<tr><td>허브(Hub)</td><td>물리</td><td>여러 대 컴퓨터를 연결. 더미 허브(신호 공유), 스위칭 허브</td></tr>
<tr><td>리피터(Repeater)</td><td>물리</td><td>전송 신호 재생·증폭</td></tr>
<tr><td>브리지(Bridge)</td><td>데이터 링크</td><td>LAN과 LAN 연결, MAC 주소 기반, 트래픽 감소</td></tr>
<tr><td>스위치(L2 Switch)</td><td>데이터 링크</td><td>브리지와 같은 계층, 포트마다 전송 대역폭 보장, MAC 주소 기반</td></tr>
<tr><td><mark>라우터</mark>(Router)</td><td>네트워크</td><td>LAN과 LAN의 연결 기능에 데이터 전송의 <b>최적 경로</b>를 선택하는 기능 추가. IP 주소 기반</td></tr>
<tr><td>L3 스위치</td><td>네트워크</td><td>IP 기반 라우팅 기능을 가진 스위치</td></tr>
<tr><td><mark>게이트웨이</mark>(Gateway)</td><td>전송 이상(4~7)</td><td>프로토콜 구조가 다른 네트워크 연결. 프로토콜 변환</td></tr>
<tr><td>L4 스위치</td><td>전송</td><td>포트 정보로 부하 분산(로드 밸런싱)</td></tr>
<tr><td>L7 스위치</td><td>응용</td><td>URL, 쿠키 등 애플리케이션 데이터 기반 분산·보안</td></tr>
</table>

<h2>OSI 계층형 모델</h2>
<p><mark>OSI 7계층</mark>은 ISO에서 다른 시스템 간의 원활한 통신을 위해 제안한 통신 규약(Protocol)의 기준 모델입니다.</p>
<table>
<tr><th>계층</th><th>기능</th><th>단위</th><th>프로토콜/장비</th></tr>
<tr><td>7. <mark>응용</mark></td><td>사용자가 OSI 환경에 접근할 수 있도록 서비스 제공</td><td rowspan="3">메시지/데이터</td><td>HTTP, FTP, SMTP, Telnet, DNS, SNMP</td></tr>
<tr><td>6. <mark>표현</mark></td><td>코드 변환, 데이터 <b>암호화</b>, 데이터 <b>압축</b>, 구문 검색, 정보 형식(포맷) 변환, 문맥 관리</td><td>JPEG, MPEG, ASCII</td></tr>
<tr><td>5. <mark>세션</mark></td><td>송수신 측 간의 관련성 유지, <b>대화 제어</b>, 동기 제어(동기점)</td><td>SSH, TLS(일부)</td></tr>
<tr><td>4. <mark>전송</mark></td><td><b>종단 간</b>(End-to-End) 신뢰성 있고 투명한 데이터 전송, 오류 제어·흐름 제어</td><td>세그먼트</td><td>TCP, UDP / 게이트웨이</td></tr>
<tr><td>3. <mark>네트워크</mark></td><td>개방 시스템들 간의 네트워크 연결 관리, 데이터 교환 및 중계, <b>경로 설정</b>(Routing), 트래픽 제어</td><td>패킷</td><td>IP, ICMP, IGMP, ARP, RARP / 라우터</td></tr>
<tr><td>2. <mark>데이터 링크</mark></td><td>두 개의 인접한 개방 시스템 간 신뢰성 있고 효율적인 정보 전송. 흐름 제어, 프레임 동기화, 오류 제어, 순서 제어</td><td>프레임</td><td>HDLC, PPP, LLC, MAC, LAPB / 브리지, 스위치</td></tr>
<tr><td>1. <mark>물리</mark></td><td>전송에 필요한 두 장치 간의 실제 접속과 절단 등 기계적·전기적·기능적·절차적 특성</td><td>비트</td><td>RS-232C, X.21 / 허브, 리피터</td></tr>
</table>
<div class="memo"><strong>OSI 7계층 암기 (1→7)</strong><span class="mnemo">물데네전세표응</span> — 물리·데이터링크·네트워크·전송·세션·표현·응용 / "All People Seem To Need Data Processing"(7→1)</div>
<div class="trap"><strong>함정</strong>암호화·압축·코드 변환은 <b>표현</b> 계층, 대화 제어와 동기점은 <b>세션</b> 계층, 경로 설정은 <b>네트워크</b> 계층, 종단 간 전송은 <b>전송</b> 계층입니다. 데이터 단위는 전송이 세그먼트, 네트워크가 패킷, 데이터 링크가 프레임입니다. <b>ARP</b>는 IP를 MAC으로, <b>RARP</b>는 MAC을 IP로 바꿉니다. IPv6에는 <b>브로드캐스트가 없습니다</b>.</div>
<h3>데이터 링크 계층의 오류 제어</h3>
<table>
<tr><th>방식</th><th>설명</th></tr>
<tr><td><b>패리티 검사</b></td><td>1비트를 덧붙여 1의 개수를 짝수나 홀수로 맞춤. 짝수 개의 비트가 바뀌면 찾지 못함</td></tr>
<tr><td><mark>CRC</mark>(순환 중복 검사)</td><td>데이터를 생성 다항식으로 나눈 나머지(FCS)를 붙여 보내고, 받는 쪽이 다시 나누어 확인. 잇달아 여러 비트가 바뀌는 <b>집단 오류</b>도 검출</td></tr>
<tr><td><mark>해밍 코드</mark></td><td>오류를 찾을 뿐 아니라 <b>1비트 오류를 스스로 정정</b>(전진 오류 수정, FEC)</td></tr>
<tr><td><b>ARQ</b>(자동 반복 요청)</td><td>오류를 찾으면 재전송을 요청(후진 오류 수정, BEC). 정지-대기, Go-Back-N(오류 난 프레임부터 모두), 선택적 재전송(오류 난 프레임만)</td></tr>
</table>
<h3>TCP/IP 4계층</h3>
<p>응용 계층(OSI 5~7) → 전송 계층(4) → 인터넷 계층(3) → 네트워크 액세스 계층(1~2).</p>

<svg class="fig" viewBox="0 0 340 214" width="340" role="img" aria-label="OSI 7계층과 TCP/IP 4계층의 대응: 응용·표현·세션은 응용 계층, 전송은 전송 계층, 네트워크는 인터넷 계층, 데이터 링크와 물리는 네트워크 액세스 계층">
<text x="60" y="18" text-anchor="middle" font-weight="700">OSI 7계층</text>
<text x="164" y="18" text-anchor="middle" font-weight="700">데이터 단위</text>
<text x="276" y="18" text-anchor="middle" font-weight="700">TCP/IP 4계층</text>
<rect class="n" x="2" y="29" width="116" height="24"/>
<text x="60" y="45" text-anchor="middle">7. 응용</text>
<rect class="n" x="2" y="55" width="116" height="24"/>
<text x="60" y="71" text-anchor="middle">6. 표현</text>
<rect class="n" x="2" y="81" width="116" height="24"/>
<text x="60" y="97" text-anchor="middle">5. 세션</text>
<rect class="n" x="2" y="107" width="116" height="24"/>
<text x="60" y="123" text-anchor="middle">4. 전송</text>
<rect class="n" x="2" y="133" width="116" height="24"/>
<text x="60" y="149" text-anchor="middle">3. 네트워크</text>
<rect class="n" x="2" y="159" width="116" height="24"/>
<text x="60" y="175" text-anchor="middle">2. 데이터 링크</text>
<rect class="n" x="2" y="185" width="116" height="24"/>
<text x="60" y="201" text-anchor="middle">1. 물리</text>
<rect class="n" x="122" y="29" width="84" height="76"/>
<text x="164" y="71" text-anchor="middle">메시지</text>
<rect class="n" x="122" y="107" width="84" height="24"/>
<text x="164" y="123" text-anchor="middle">세그먼트</text>
<rect class="n" x="122" y="133" width="84" height="24"/>
<text x="164" y="149" text-anchor="middle">패킷</text>
<rect class="n" x="122" y="159" width="84" height="24"/>
<text x="164" y="175" text-anchor="middle">프레임</text>
<rect class="n" x="122" y="185" width="84" height="24"/>
<text x="164" y="201" text-anchor="middle">비트</text>
<rect class="sl" x="214" y="29" width="124" height="76"/>
<text x="276" y="71" text-anchor="middle">응용</text>
<rect class="sl" x="214" y="107" width="124" height="24"/>
<text x="276" y="123" text-anchor="middle">전송</text>
<rect class="sl" x="214" y="133" width="124" height="24"/>
<text x="276" y="149" text-anchor="middle">인터넷</text>
<rect class="sl" x="214" y="159" width="124" height="50"/>
<text x="276" y="188" text-anchor="middle">네트워크 액세스</text>
</svg>

<h2>IP</h2>
<p><mark>IP</mark>(Internet Protocol)는 네트워크 계층에서 데이터를 패킷 단위로 목적지까지 전달하는 프로토콜입니다. <b>비연결형</b>, 신뢰성 보장 없음(최선형 Best Effort), 데이터그램 방식.</p>
<h3>IPv4</h3>
<ul>
<li><b>32비트</b>, 8비트씩 4부분을 점(.)으로 구분한 10진수 (192.168.0.1)</li>
<li>네트워크 부분 + 호스트 부분</li>
</ul>
<table>
<tr><th>클래스</th><th>첫 옥텟 범위</th><th>기본 서브넷 마스크</th><th>용도</th></tr>
<tr><td>A</td><td>0~127</td><td>255.0.0.0 (/8)</td><td>국가·대형 통신망</td></tr>
<tr><td>B</td><td>128~191</td><td>255.255.0.0 (/16)</td><td>중대형 통신망</td></tr>
<tr><td>C</td><td>192~223</td><td>255.255.255.0 (/24)</td><td>소규모 통신망</td></tr>
<tr><td>D</td><td>224~239</td><td>-</td><td>멀티캐스트</td></tr>
<tr><td>E</td><td>240~255</td><td>-</td><td>실험용</td></tr>
</table>
<p>사설 IP: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16. 루프백: 127.0.0.1.</p>
<h3>서브네팅 (Subnetting)</h3>
<p>할당된 네트워크 주소를 다시 여러 개의 작은 네트워크로 나누는 것. <b>서브넷 마스크</b>로 네트워크 부분과 호스트 부분을 구분합니다.</p>
<ul>
<li>CIDR 표기: <code>/26</code> = 앞 26비트가 네트워크 → 255.255.255.192</li>
<li>서브넷당 IP 수 = 2^(호스트 비트 수) / 사용 가능 호스트 수 = 2^(호스트 비트) − 2 (네트워크 주소, 브로드캐스트 주소 제외)</li>
</ul>
<div class="memo"><strong>계산 예</strong>192.168.1.0/26 → 호스트 비트 6 → 서브넷당 64개 IP, 사용 가능 62개<br>서브넷: 0~63, 64~127, 128~191, 192~255<br>192.168.1.70이 속한 서브넷: 네트워크 주소 <b>192.168.1.64</b>, 브로드캐스트 <b>192.168.1.127</b></div>
<div class="memo"><strong>FLSM 예</strong>200.1.1.0/24를 3개 서브넷으로 균등 분할 → 2비트 빌림(2²=4 ≥ 3) → /26, 서브넷 마스크 255.255.255.192, 서브넷당 사용 가능 호스트 62개</div>
<h3>IPv6</h3>
<ul>
<li><b>128비트</b>, 16비트씩 8부분을 콜론(:)으로 구분한 16진수 (2001:0db8:85a3:0000:0000:8a2e:0370:7334)</li>
<li>0 생략: 연속된 0 블록은 <code>::</code>로 한 번만 생략 가능</li>
<li>주소 체계: <b>유니캐스트</b>(1:1), <b>멀티캐스트</b>(1:N), <b>애니캐스트</b>(가장 가까운 하나) — <b>브로드캐스트 없음</b></li>
<li>특징: 주소 공간 확장, 자동 설정(Plug and Play), 보안(IPSec 기본 지원), QoS 향상, 헤더 단순화, 확장 헤더</li>
<li>IPv4 → IPv6 전환 기술: <b>듀얼 스택</b>(두 주소 모두 사용), <b>터널링</b>(IPv6 패킷을 IPv4로 캡슐화), <b>주소 변환</b>(NAT-PT)</li>
</ul>
<h3>네트워크 계층 프로토콜</h3>
<ul>
<li><b>ICMP</b>: IP와 조합해 통신 중 발생하는 오류 처리와 전송 경로 변경 등 제어 메시지 관리 (ping, traceroute)</li>
<li><b>IGMP</b>: 멀티캐스트 그룹 관리</li>
<li><mark>ARP</mark>: <b>IP 주소 → MAC(물리) 주소</b> 변환 / <mark>RARP</mark>: <b>MAC 주소 → IP 주소</b> 변환</li>
<li><b>NAT</b>: 사설 IP ↔ 공인 IP 변환</li>
</ul>
<h3>라우팅 프로토콜</h3>
<table>
<tr><th>구분</th><th>프로토콜</th><th>설명</th></tr>
<tr><td rowspan="3">IGP(내부)</td><td><mark>RIP</mark></td><td>거리 벡터 알고리즘(벨만-포드). <b>홉 수</b>(최대 15)를 기준으로 최단 경로. 30초마다 라우팅 테이블 갱신, 소규모</td></tr>
<tr><td><mark>OSPF</mark></td><td>링크 상태 알고리즘(<b>다익스트라</b>). 대규모, 네트워크 변화에 빠르게 대응, 최단 경로 탐색에 다익스트라 사용</td></tr>
<tr><td>IGRP / EIGRP</td><td>시스코가 개발. 홉 수만 보지 않고 <b>대역폭·지연</b> 등을 함께 따짐. EIGRP는 IGRP를 개선한 것</td></tr>
<tr><td>EGP(외부)</td><td><mark>BGP</mark></td><td>자율 시스템(AS) 간 라우팅. 경로 벡터</td></tr>
</table>

<h2>TCP/UDP</h2>
<table>
<tr><th>구분</th><th><mark>TCP</mark></th><th><mark>UDP</mark></th></tr>
<tr><td>연결</td><td><b>연결형</b>(가상 회선, 3-way handshake)</td><td><b>비연결형</b></td></tr>
<tr><td>신뢰성</td><td>높음: 순서 제어, 오류 제어(재전송), 흐름 제어(슬라이딩 윈도우), 혼잡 제어</td><td>낮음: 전송 순서·도착 보장 안 함</td></tr>
<tr><td>속도</td><td>상대적으로 느림</td><td>빠름, 헤더 단순(8바이트)</td></tr>
<tr><td>용도</td><td>HTTP, FTP, SMTP, Telnet, SSH</td><td>DNS, DHCP, SNMP, TFTP, 실시간 스트리밍·VoIP·게임</td></tr>
<tr><td>전송 방식</td><td>1:1 (유니캐스트)</td><td>1:1, 1:N, N:N (브로드캐스트·멀티캐스트 가능)</td></tr>
</table>
<h3>TCP 연결</h3>
<ul>
<li><b>3-way Handshake</b>(연결 수립): SYN → SYN+ACK → ACK</li>
<li><b>4-way Handshake</b>(연결 종료): FIN → ACK → FIN → ACK</li>
<li>흐름 제어: 정지-대기(Stop and Wait), <b>슬라이딩 윈도우</b> / 혼잡 제어: 느린 시작(Slow Start), 혼잡 회피</li>
</ul>
<h3>응용 계층 프로토콜과 포트</h3>
<table>
<tr><th>프로토콜</th><th>포트</th><th>설명</th></tr>
<tr><td>FTP</td><td>20(데이터), 21(제어)</td><td>파일 전송</td></tr>
<tr><td>SSH</td><td>22</td><td>암호화된 원격 접속</td></tr>
<tr><td>Telnet</td><td>23</td><td>원격 접속(평문)</td></tr>
<tr><td>SMTP</td><td>25</td><td>전자우편 송신</td></tr>
<tr><td>DNS</td><td>53</td><td>도메인 이름 ↔ IP 주소 변환</td></tr>
<tr><td>DHCP</td><td>67, 68</td><td>IP 주소 자동 할당</td></tr>
<tr><td>HTTP / HTTPS</td><td>80 / 443</td><td>웹(하이퍼텍스트) 전송 / 암호화</td></tr>
<tr><td>POP3 / IMAP</td><td>110 / 143</td><td>전자우편 수신</td></tr>
<tr><td>SNMP</td><td>161</td><td>네트워크 장비 관리</td></tr>
</table>
<p>MIME: 전자우편으로 멀티미디어(텍스트 외) 데이터를 전송하기 위한 규약.</p>
`,
      quiz: [
        { q: 'OSI 7계층 중 데이터의 암호화, 압축, 코드 변환을 담당하는 계층은?', o: ['세션 계층', '표현 계층', '응용 계층', '전송 계층'], a: 1, e: '데이터의 표현 형식을 바꾸는 암호화, 압축, 코드 변환은 표현 계층이 맡습니다. 세션 계층은 대화의 시작·유지·종료, 응용 계층은 사용자 서비스, 전송 계층은 종단 간 전송을 담당합니다.' },
        { q: 'OSI 7계층 중 종단 간(End-to-End)에 데이터를 세그먼트 단위로 신뢰성 있게 전달하는 계층은?', o: ['네트워크 계층', '전송 계층', '데이터 링크 계층', '세션 계층'], a: 1, e: '종단 간 전송은 전송 계층이 맡으며 TCP와 UDP가 여기에 속합니다. 네트워크 계층은 경로 설정, 데이터 링크 계층은 바로 이웃한 장비 사이의 전송, 세션 계층은 대화의 관리를 담당합니다.' },
        { q: '네트워크 계층에서 동작하며 최적 경로를 선택하는 장비는?', o: ['허브', '브리지', '라우터', '리피터'], a: 2, e: 'IP 주소를 보고 최적 경로를 고르는 3계층 장비가 라우터입니다. 허브와 리피터는 신호를 전달하는 1계층 장비, 브리지는 MAC 주소를 보고 LAN을 잇는 2계층 장비입니다.' },
        { q: 'IP 주소를 MAC 주소로 변환하는 프로토콜은?', o: ['RARP', 'ARP', 'ICMP', 'DHCP'], a: 1, e: "ARP는 IP 주소로 MAC 주소를 알아내고, RARP는 반대로 MAC 주소로 IP 주소를 알아냅니다. ICMP는 오류와 상태를 알리고, DHCP는 IP 주소를 자동으로 나누어 줍니다." },
        { q: 'IPv6에 대한 설명으로 틀린 것은?', o: ['128비트 주소를 사용한다.', '16비트씩 8부분을 콜론으로 구분한다.', '브로드캐스트 주소를 사용한다.', 'IPSec을 기본으로 지원한다.'], a: 2, e: "IPv6는 유니캐스트, 멀티캐스트, 애니캐스트를 쓰며 브로드캐스트가 없습니다. 128비트 주소를 16비트씩 8부분으로 나누어 콜론으로 구분하고, IPSec으로 보안을 지원합니다." },
        { q: '192.168.1.0/26 네트워크에서 서브넷당 사용 가능한 호스트 수는?', o: ['128', '62', '64', '126'], a: 1, e: "/26은 네트워크가 26비트이므로 호스트에 6비트가 남아 2⁶ = 64개입니다. 여기에서 네트워크 주소와 브로드캐스트 주소를 빼면 쓸 수 있는 호스트는 62개입니다." },
        { q: '링크 상태 알고리즘(다익스트라)을 사용하는 대규모 네트워크용 라우팅 프로토콜은?', o: ['RIP', 'OSPF', 'BGP', 'EGP'], a: 1, e: "OSPF는 링크 상태와 다익스트라 알고리즘을 쓰는 대규모 네트워크용 내부 라우팅 프로토콜입니다. RIP는 거리 벡터 방식으로 최대 15홉이고, BGP와 EGP는 자율 시스템 사이에서 쓰는 외부 프로토콜입니다." },
        { q: 'UDP에 대한 설명으로 옳은 것은?', o: ['연결형 프로토콜이다.', '3-way handshake로 연결을 수립한다.', '흐름 제어와 순서 제어를 제공한다.', '실시간 스트리밍처럼 신뢰성보다 속도가 중요한 서비스에 적합하다.'], a: 3, e: "UDP는 연결을 맺지 않아 빠르지만 도착과 순서를 보장하지 않아 스트리밍처럼 속도가 중요한 곳에 씁니다. 3-way handshake로 연결하고 흐름과 순서를 제어하는 것은 TCP입니다." },
        { q: '망형(Mesh) 토폴로지에서 노드가 5개일 때 필요한 회선 수는?', o: ['5', '10', '20', '25'], a: 1, e: "망형은 모든 노드를 서로 직접 연결하므로 회선 수는 n(n − 1) / 2 = 5 × 4 / 2 = 10입니다. 노드마다 필요한 포트 수는 n − 1 = 4개이고, 노드가 5개인 링형이라면 회선은 5개입니다." },
        { q: 'DNS가 사용하는 기본 포트 번호는?', o: ['21', '25', '53', '23'], a: 2, e: "DNS는 53번 포트를 씁니다. 21은 FTP(제어), 23은 Telnet, 25는 SMTP의 포트입니다. 웹에 쓰는 HTTP 80, HTTPS 443과 SSH 22도 함께 외워 둡니다." },
        { type: 'short', q: 'IP 주소 192.168.10.150/27이 속한 서브넷의 브로드캐스트 주소는?', ans: ['192.168.10.159'], e: '/27 → 블록 크기 32: 128~159 구간 → 네트워크 192.168.10.128, 브로드캐스트 192.168.10.159. 구간의 첫 주소는 네트워크 주소, 마지막 주소는 브로드캐스트 주소라 호스트에는 129~158을 줄 수 있습니다.' },
        { type: 'short', q: 'IP와 조합해 통신 중 발생하는 오류 처리와 제어 메시지를 관리하며 ping 명령이 사용하는 프로토콜은? (영문 약어)', ans: ['ICMP', 'Internet Control Message Protocol', '인터넷 제어 메시지 프로토콜'], e: 'ICMP(Internet Control Message Protocol)는 목적지에 닿지 못함, 시간 초과 같은 오류·제어 메시지를 IP와 함께 전달합니다. ping은 ICMP Echo 요청과 응답으로 상대가 살아 있는지 확인합니다. IP 주소를 MAC 주소로 바꾸는 ARP와 구별합니다.' },
        { q: '패킷 교환 방식 중 경로를 미리 설정하지 않고 패킷마다 독립적으로 경로를 선택해, 도착 순서가 바뀔 수 있는 방식은?', o: ['데이터그램 방식', '가상 회선 방식', '회선 교환 방식', '메시지 교환 방식'], a: 0, e: "데이터그램 방식은 패킷마다 다른 경로로 갈 수 있어 순서가 바뀔 수 있습니다. 가상 회선 방식은 경로를 먼저 정해 순서를 지키고, 회선 교환은 통신하는 동안 전용 회선을 차지합니다. 메시지 교환은 패킷으로 나누지 않고 메시지 전체를 저장했다가 전달합니다." },
        { q: "IPv4 주소 클래스 중 B 클래스의 첫 번째 옥텟 범위는?", o: ["192~223", "0~127", "224~239", "128~191"], a: 3, e: "A 0~127, B 128~191, C 192~223, D 224~239(멀티캐스트)." },
        { q: "TCP 연결을 설정하는 3-way handshake의 순서로 옳은 것은?", o: ["FIN → ACK → SYN", "ACK → SYN → SYN+ACK", "SYN → ACK → FIN", "SYN → SYN+ACK → ACK"], a: 3, e: "클라이언트가 SYN을 보내면 서버가 SYN+ACK로 답하고, 클라이언트가 ACK를 보내면 연결됩니다. FIN은 연결을 설정할 때가 아니라 4-way handshake로 끊을 때 씁니다." },
        { q: "HTTP의 기본 포트 번호는?", o: ["21", "23", "80", "443"], a: 2, e: "HTTP의 기본 포트는 80이고, 암호화하는 HTTPS는 443입니다. 21은 파일 전송에 쓰는 FTP, 23은 원격 접속에 쓰는 Telnet의 포트입니다." },
        { q: "OSI 2계층(데이터 링크 계층)에서 동작하는 네트워크 장비는?", o: ["게이트웨이", "리피터", "라우터", "브리지"], a: 3, e: "브리지와 L2 스위치는 MAC 주소를 보고 전달하는 2계층 장비입니다. 리피터는 신호만 재생하는 1계층, 라우터는 IP 주소로 경로를 정하는 3계층, 게이트웨이는 주로 상위 계층에서 서로 다른 망을 잇습니다." },
        { q: "IPv6 주소의 길이는?", o: ['32비트', '64비트', '128비트', '48비트'], a: 2, e: 'IPv4는 32비트, IPv6는 128비트(16비트씩 8부분, 16진수 표기). 48비트는 MAC 주소의 길이입니다.' },
        { q: "네트워크에 접속한 호스트에 IP 주소, 서브넷 마스크, 게이트웨이 등을 자동으로 할당하는 프로토콜은?", o: ["DHCP", "SNMP", "DNS", "ARP"], a: 0, e: "DHCP는 호스트가 접속하면 IP 주소, 서브넷 마스크, 게이트웨이, DNS 서버 주소를 자동으로 빌려 줍니다. DNS는 도메인을 IP로 바꾸고, ARP는 IP를 MAC 주소로 바꾸며, SNMP는 네트워크 장비를 관리합니다." },
        { q: "최대 홉 수가 15로 제한되는 거리 벡터 방식의 라우팅 프로토콜은?", o: ["BGP", "OSPF", "IS-IS", "RIP"], a: 3, e: "RIP는 벨만-포드 알고리즘의 거리 벡터 방식이며 16홉 이상은 도달 불가로 봅니다. OSPF와 IS-IS는 링크 상태 방식의 내부 라우팅 프로토콜이고, BGP는 자율 시스템 사이에 쓰는 외부 라우팅 프로토콜입니다." },
        { q: "C 클래스 네트워크를 /28 서브넷 마스크로 나누면 만들어지는 서브넷의 수는?", o: ["8", "14", "16", "32"], a: 2, e: "C 클래스 기본 /24에서 4비트를 빌리면 2⁴ = 16개. 서브넷당 호스트는 2⁴ − 2 = 14개." },
        { q: "TCP의 특징이 아닌 것은?", o: ["데이터의 순서를 보장한다.", "혼잡 제어를 한다.", "흐름 제어를 한다.", "비연결형 서비스를 제공한다."], a: 3, e: "TCP는 연결형·신뢰성 보장(순서, 재전송, 흐름·혼잡 제어). 비연결형은 UDP입니다." },
        { q: "사설(Private) IP 주소가 아닌 것은?", o: ["192.168.0.1", "172.32.0.1", "10.0.0.1", "172.16.0.1"], a: 1, e: "사설 IP 대역: 10.0.0.0/8, 172.16.0.0~172.31.255.255, 192.168.0.0/16. 172.32.x.x는 공인 대역입니다." },
        { q: "메일 서버로 전자 우편을 보내거나 메일 서버끼리 전달할 때 사용하는 프로토콜은?", o: ["POP3", "SMTP", "IMAP", "FTP"], a: 1, e: "SMTP는 메일 전송, POP3와 IMAP은 메일 서버에서 메일을 받아 볼 때 사용합니다. FTP는 전자 우편이 아니라 파일을 주고받을 때 씁니다." },
        { q: "서브넷 마스크 255.255.255.224를 프리픽스 길이로 나타낸 것은?", o: ["/25", "/26", "/27", "/28"], a: 2, e: "224 = 11100000(2)이므로 24 + 3 = 27비트입니다. 서브넷마다 사용할 수 있는 호스트는 2⁵ − 2 = 30개입니다." },
        { q: "수신 측이 알려 준 버퍼의 여유만큼 확인 응답을 기다리지 않고 여러 패킷을 연속해서 보내는 흐름 제어 방식은?", o: ["슬라이딩 윈도우", "정지-대기(Stop-and-Wait)", "3-way handshake", "라운드 로빈"], a: 0, e: "슬라이딩 윈도우는 수신 측이 알려 준 윈도우 크기만큼은 확인 응답을 기다리지 않고 연속해서 보내고, 응답이 오면 창을 밀어 다음 패킷을 보냅니다. 정지-대기는 패킷 하나를 보내고 확인 응답을 받은 뒤에야 다음 패킷을 보냅니다. 3-way handshake는 연결을 맺는 절차이고, 라운드 로빈은 CPU 스케줄링 방식입니다." },
        { q: "OSI 7계층 중 전송 계층에서 다루는 데이터 단위(PDU)는?", o: ["비트", "프레임", "패킷", "세그먼트"], a: 3, e: "물리 계층은 비트, 데이터 링크 계층은 프레임, 네트워크 계층은 패킷, 전송 계층은 세그먼트(UDP는 데이터그램)입니다." },
        { q: "TCP 헤더의 제어 플래그 중 연결을 정상적으로 종료하려고 할 때 사용하는 것은?", o: ["SYN", "FIN", "PSH", "URG"], a: 1, e: "연결 종료는 FIN → ACK → FIN → ACK의 4-way handshake로 이루어집니다. SYN은 연결을 시작할 때 사용합니다. PSH는 받은 데이터를 버퍼에 모아 두지 말고 바로 응용 프로그램에 넘기라는 표시, URG는 긴급한 데이터가 있다는 표시입니다." },
        { q: "IP 주소 172.16.5.130/25가 속한 서브넷의 네트워크 주소는?", o: ["172.16.5.0", "172.16.5.64", "172.16.5.128", "172.16.5.129"], a: 2, e: "/25는 마지막 옥텟을 0~127, 128~255로 나눕니다. 130은 두 번째 범위이므로 네트워크 주소는 172.16.5.128, 브로드캐스트 주소는 172.16.5.255입니다." },
        { q: '데이터를 생성 다항식으로 나눈 나머지를 붙여 보내, 잇달아 여러 비트가 바뀌는 집단 오류까지 찾아내는 오류 검출 방식은?', o: ['패리티 검사', '해밍 코드', 'CRC', '슬라이딩 윈도우'], a: 2, e: 'CRC(순환 중복 검사)입니다. 패리티 검사는 짝수 개의 비트가 바뀌면 찾지 못하고, 해밍 코드는 1비트 오류를 정정하며, 슬라이딩 윈도우는 흐름 제어 방식입니다.' },
        { q: "시스코가 개발했으며, 홉 수만 보지 않고 대역폭과 지연 등을 함께 따져 경로를 고르는 내부 라우팅 프로토콜은?", o: ["EIGRP", "RIP", "BGP", "OSPF"], a: 0, e: "EIGRP는 IGRP를 개선한 내부 라우팅 프로토콜입니다. RIP는 홉 수만 기준으로 삼고, BGP는 자율 시스템 사이에서 쓰는 외부 라우팅 프로토콜이며, OSPF는 특정 회사의 것이 아닌 표준 프로토콜로 링크 상태를 바탕으로 경로를 고릅니다." },
        { q: "TCP와 UDP에 대한 설명으로 옳지 않은 것은?", o: ["TCP는 연결을 맺은 뒤에 데이터를 보낸다.", "TCP는 순서 제어와 흐름 제어를 한다.", "UDP는 헤더가 단순해 전송이 빠르다.", "UDP는 잃어버린 데이터를 스스로 다시 보낸다."], a: 3, e: "UDP는 연결을 맺지 않고 보내기만 하는 비신뢰성 프로토콜이라 도착을 확인하거나 재전송하지 않습니다. 확인 응답을 받고 재전송하는 것은 TCP입니다." },
        { q: "IP 주소와 IPv6에 대한 설명으로 옳은 것을 모두 고른 것은?<ul class=\"sts\"><li>ㄱ. IPv4 주소는 32비트이다.</li><li>ㄴ. 서브넷 마스크는 MAC 주소를 나누는 데 쓴다.</li><li>ㄷ. IPv6 주소는 64비트이다.</li><li>ㄹ. IPv6에는 애니캐스트 방식이 있다.</li></ul>", o: ["ㄱ, ㄴ", "ㄱ, ㄷ", "ㄱ, ㄹ", "ㄷ, ㄹ"], a: 2, e: "IPv6 주소는 128비트를 16비트씩 여덟 부분으로 나누어 적습니다. 서브넷 마스크는 IP 주소에서 네트워크 부분과 호스트 부분을 나누는 데 씁니다." },
        { q: "OSI 7계층에 대한 설명으로 옳은 것을 모두 고른 것은?<ul class=\"sts\"><li>ㄱ. 데이터 링크 계층은 이웃한 장치 사이의 오류와 흐름을 제어한다.</li><li>ㄴ. 전송 계층은 양 끝의 시스템 사이에 데이터를 전달한다.</li><li>ㄷ. 물리 계층은 IP 주소로 경로를 정한다.</li><li>ㄹ. 표현 계층은 데이터의 형식 변환과 암호화를 맡는다.</li></ul>", o: ["ㄱ, ㄴ", "ㄱ, ㄴ, ㄹ", "ㄱ, ㄷ, ㄹ", "ㄴ, ㄷ, ㄹ"], a: 1, e: "IP 주소로 경로를 정하는 것은 네트워크 계층입니다. 물리 계층은 케이블과 같은 매체로 비트를 전기나 빛의 신호로 바꿔 보내는 일을 합니다." },
        { q: "다음은 OSI 7계층에 대한 설명이다. ㉠, ㉡에 들어갈 말로 옳은 것은?<p class=\"fill\">암호화와 압축을 맡는 것은 <b>㉠</b> 계층이고, 전송 계층에서 다루는 데이터의 단위는 <b>㉡</b>이다.</p>", o: ["㉠ 표현, ㉡ 프레임", "㉠ 세션, ㉡ 세그먼트", "㉠ 세션, ㉡ 프레임", "㉠ 표현, ㉡ 세그먼트"], a: 3, e: "표현 계층은 암호화·압축·코드 변환을, 세션 계층은 대화 제어와 동기점을 맡습니다. 데이터 단위는 전송 계층이 세그먼트, 네트워크 계층이 패킷, 데이터 링크 계층이 프레임입니다." }
      ] },
    { no: 3, title: '기본 개발환경 구축', topics: ['웹서버', 'DB서버', '패키지'],
      lead: '웹 서버·WAS·DB 서버를 구성하고, 패키지(소프트웨어)를 설치·관리하는 방법을 정리합니다.',
      html: R`
<h2>웹서버</h2>
<p>웹 서버는 HTTP 요청을 받아 정적 콘텐츠(HTML, CSS, JS, 이미지)를 응답하는 서버입니다. 동적 처리는 WAS에 위임합니다.</p>
<h3>웹 시스템 구성</h3>
[[code]]
클라이언트(브라우저) → 웹 서버(정적, Nginx/Apache) → WAS(동적, Tomcat) → DB 서버
[[/code]]
<ul>
<li><b>웹 서버와 WAS를 분리하는 이유</b>: 정적 콘텐츠를 웹 서버가 빠르게 처리해 WAS 부하 감소, 보안(DB 접근은 WAS만), 여러 WAS로 로드 밸런싱, 장애 격리</li>
<li><b>리버스 프록시</b>: 클라이언트 요청을 내부 서버로 전달(Nginx). 로드 밸런싱, SSL 종료, 캐시</li>
<li><b>웹 서버 설정 항목</b>: 포트(80/443), 가상 호스트, 문서 루트(DocumentRoot), SSL 인증서, 접근 로그·에러 로그, 압축(gzip), 캐시 헤더, 접근 제어</li>
<li>대표 웹 서버: Apache HTTP Server(httpd, 모듈 확장, 설정 파일 <b>httpd.conf</b>), <b>Nginx</b>(이벤트 기반, 고성능 동시 접속), IIS(Windows), Lighttpd</li>
</ul>
<h3>WAS 구성</h3>
<p>WAS는 서블릿·JSP 등 동적 프로그램을 실행하는 컨테이너. Tomcat(서블릿 컨테이너), JBoss/WildFly, WebLogic, WebSphere, JEUS. 설정: JVM 메모리(힙 크기), 스레드 풀, DB 커넥션 풀(DBCP, HikariCP), 세션 관리, 배포(WAR 파일).</p>

<h2>DB서버</h2>
<p>DB 서버는 DBMS를 설치해 데이터를 저장·관리하고 질의를 처리하는 서버입니다.</p>
<h3>DBMS 종류</h3>
<table>
<tr><th>분류</th><th>제품</th></tr>
<tr><td>상용 RDBMS</td><td>Oracle, MS SQL Server, IBM DB2, Tibero(국산)</td></tr>
<tr><td>오픈소스 RDBMS</td><td>MySQL, MariaDB, PostgreSQL, SQLite(내장형)</td></tr>
<tr><td>NoSQL</td><td>MongoDB(문서), Redis(키-값, 인메모리), Cassandra·HBase(컬럼), Neo4j(그래프)</td></tr>
</table>
<h3>DB 서버 구축 시 고려사항</h3>
<ul>
<li>가용성(이중화·클러스터링·복제), 성능(메모리·디스크 I/O·인덱스), 기술 지원, 상호 호환성(운영체제·개발 언어), 구축 비용(라이선스, 유지보수)</li>
<li>초기 설정: 문자셋(UTF-8), 포트(MySQL 3306, Oracle 1521, PostgreSQL 5432, SQL Server 1433), 계정·권한, 백업 정책, 접속 허용 IP</li>
<li>DB 연결: JDBC(Java), ODBC, 커넥션 풀로 연결 재사용</li>
</ul>
<h3>NoSQL과 관련 개념</h3>
<ul>
<li><b>NoSQL</b>: 고정된 스키마 없이 대용량 비정형 데이터를 수평 확장(Scale-out)으로 처리. <b>BASE</b> 속성(Basically Available, Soft state, Eventually consistent)</li>
<li><b>CAP 이론</b>: 분산 시스템은 일관성(C), 가용성(A), 분할 내성(P) 중 둘만 동시에 만족 가능</li>
</ul>
<div class="memo"><strong>DB 기본 포트와 NoSQL</strong><b>MySQL</b> 3306 / <b>Oracle</b> 1521 / <b>PostgreSQL</b> 5432 / <b>SQL Server</b> 1433. NoSQL은 <b>Redis</b>=키-값, <b>MongoDB</b>=문서, <b>Cassandra</b>=칼럼, <b>Neo4j</b>=그래프로 짝지어 외웁니다.</div>

<h2>패키지</h2>
<p>패키지는 소프트웨어를 설치·배포하기 위해 실행 파일, 라이브러리, 설정 파일, 의존성 정보를 하나로 묶은 것입니다. <b>패키지 관리자</b>는 패키지 설치·업데이트·삭제와 의존성을 자동으로 처리합니다.</p>
<table>
<tr><th>환경</th><th>패키지 형식 / 관리자</th><th>명령 예</th></tr>
<tr><td>Debian/Ubuntu</td><td>.deb / <code>dpkg</code>, <code>apt</code></td><td><code>apt install nginx</code>, <code>apt update</code></td></tr>
<tr><td>RedHat/CentOS/Rocky</td><td>.rpm / <code>rpm</code>, <code>yum</code>, <code>dnf</code></td><td><code>yum install httpd</code></td></tr>
<tr><td>macOS</td><td><code>brew</code>(Homebrew)</td><td><code>brew install git</code></td></tr>
<tr><td>Windows</td><td><code>winget</code>, <code>choco</code>, MSI</td><td><code>winget install Git.Git</code></td></tr>
<tr><td>Python</td><td><code>pip</code>(PyPI)</td><td><code>pip install requests</code>, requirements.txt</td></tr>
<tr><td>JavaScript</td><td><code>npm</code>, <code>yarn</code>(npm 레지스트리)</td><td><code>npm install express</code>, package.json</td></tr>
<tr><td>Java</td><td>Maven, Gradle(중앙 저장소)</td><td>pom.xml, build.gradle</td></tr>
</table>
<h3>패키지 관리 고려사항</h3>
<ul>
<li><b>의존성</b>(Dependency) 관리: 필요한 다른 패키지를 함께 설치, 버전 충돌 방지</li>
<li><b>버전 고정</b>(lock 파일: package-lock.json, poetry.lock)으로 재현 가능한 빌드</li>
<li>공식 저장소·서명된 패키지 사용(공급망 보안), 라이선스 확인(GPL, MIT, Apache)</li>
<li>가상 환경 분리(Python venv, Docker 컨테이너)</li>
</ul>
<h3>컨테이너와 가상화</h3>
<ul>
<li><b>가상 머신</b>(VM): 하이퍼바이저 위에 게스트 OS 전체를 올림. 격리 강함, 무거움</li>
<li><b>컨테이너</b>(Docker): 호스트 OS 커널을 공유하고 애플리케이션과 의존성만 격리. 가볍고 빠름. 이미지(Dockerfile로 빌드) → 컨테이너(실행)</li>
<li><b>쿠버네티스</b>(Kubernetes): 컨테이너 오케스트레이션(배포·확장·복구 자동화)</li>
</ul>
<h3>Docker 기본 명령</h3>
<table>
<tr><th>명령</th><th>하는 일</th></tr>
<tr><td><code>docker build</code></td><td>Dockerfile로 이미지 만들기</td></tr>
<tr><td><code>docker pull</code> / <code>docker push</code></td><td>저장소에서 이미지 내려받기 / 올리기</td></tr>
<tr><td><code>docker images</code></td><td>내려받은(만든) 이미지 목록</td></tr>
<tr><td><code>docker run</code></td><td>이미지로 컨테이너를 만들어 실행</td></tr>
<tr><td><code>docker ps</code></td><td><b>실행 중인 컨테이너</b> 목록(<code>-a</code>를 붙이면 멈춘 것까지)</td></tr>
<tr><td><code>docker stop</code> / <code>docker rm</code></td><td>컨테이너 멈추기 / 지우기</td></tr>
</table>
<p>이미지를 올려 두고 내려받는 대표적인 공개 저장소는 <mark>Docker Hub</mark>입니다. 회사 안에서만 쓰는 저장소는 사설 레지스트리(Private Registry)라고 합니다.</p>

<div class="trap"><strong>가상 머신 vs 컨테이너</strong><b>가상 머신</b>은 저마다 <b>게스트 OS</b>를 갖고 있어 무겁고, <b>컨테이너</b>(Docker)는 호스트의 <b>커널을 함께 써서</b> 가볍고 빨리 시작합니다.</div>
`,
      quiz: [
        { q: '웹 서버와 WAS를 분리해 구성하는 이유로 거리가 먼 것은?', o: ['정적 콘텐츠를 웹 서버가 처리해 WAS 부하 감소', '여러 WAS로 로드 밸런싱', '보안 강화', 'SQL 실행 계획 개선'], a: 3, e: 'SQL 실행 계획은 DBMS에서 쿼리나 인덱스를 튜닝해 개선하므로 웹 서버를 나누는 것과 관계없습니다. 웹 서버를 따로 두면 정적 파일을 대신 처리하고, 여러 WAS로 요청을 나누며, WAS를 외부에 직접 드러내지 않을 수 있습니다.' },
        { q: 'Debian/Ubuntu 계열 리눅스에서 사용하는 패키지 관리 도구는?', o: ['yum', 'apt', 'rpm', 'brew'], a: 1, e: "Debian과 Ubuntu는 .deb 패키지를 apt로 관리합니다. yum과 rpm은 RedHat 계열에서 .rpm 패키지를 관리할 때 쓰고, brew(Homebrew)는 주로 macOS에서 씁니다." },
        { q: '호스트 OS의 커널을 공유하면서 애플리케이션과 의존성만 격리해 실행하는 기술은?', o: ['하이퍼바이저', '컨테이너', '에뮬레이터', '듀얼 부팅'], a: 1, e: '호스트 OS의 커널을 함께 쓰면 컨테이너이며 Docker가 대표적입니다. 하이퍼바이저는 가상 머신마다 게스트 OS를 따로 실행하므로 더 무겁습니다. 에뮬레이터는 다른 하드웨어를 소프트웨어로 흉내 내는 것, 듀얼 부팅은 한 컴퓨터에 OS를 두 개 설치하고 켤 때 고르는 것입니다.' },
        { q: '분산 시스템에서 일관성, 가용성, 분할 내성 중 동시에 두 가지만 만족할 수 있음을 설명하는 것은?', o: ['ACID', 'BASE', 'CAP 이론', '2PC'], a: 2, e: '일관성(C), 가용성(A), 분할 내성(P)의 앞 글자를 딴 CAP 이론입니다. ACID는 트랜잭션의 네 가지 특성, BASE는 일관성보다 가용성을 앞세우는 NoSQL의 특성, 2PC는 분산 트랜잭션을 두 단계로 확정하는 방법입니다.' },
        { q: 'MySQL의 기본 포트 번호는?', o: ['1521', '3306', '5432', '1433'], a: 1, e: 'MySQL 3306, Oracle 1521, PostgreSQL 5432, SQL Server 1433.' },
        { q: "RedHat 계열(RHEL, CentOS 등) 리눅스의 패키지 관리 명령은?", o: ["apt", "yum(dnf)", "brew", "choco"], a: 1, e: "RedHat 계열(RHEL, CentOS, Fedora)은 rpm 패키지를 yum으로 관리하며, 최근에는 dnf가 yum을 대신합니다. Debian 계열(Ubuntu)은 apt, macOS는 brew, Windows는 choco를 씁니다." },
        { q: "웹 서버가 직접 처리하는 정적 콘텐츠의 예로 옳은 것은?", o: ["HTML, CSS, 이미지 파일", "로그인 처리", "DB 조회 결과로 만드는 페이지", "결제 처리"], a: 0, e: "요청이 달라져도 내용이 같은 HTML, CSS, 이미지 같은 파일이 정적 콘텐츠입니다. 로그인, DB 조회, 결제처럼 요청마다 결과가 달라지는 동적 처리는 WAS가 맡습니다." },
        { q: "Docker에서 컨테이너 이미지를 만드는 절차를 적은 설정 파일은?", o: ["Dockerfile", "build.gradle", "pom.xml", "package.json"], a: 0, e: "Dockerfile에 기반 이미지와 실행할 명령을 적고 docker build로 이미지를 만듭니다. build.gradle은 Gradle, pom.xml은 Maven, package.json은 Node.js 프로젝트의 설정 파일입니다." },
        { q: "Apache HTTP Server의 주요 설정 파일은?", o: ["nginx.conf", "web.xml", "httpd.conf", "my.cnf"], a: 2, e: "web.xml은 Java 웹 애플리케이션 배포 설정, my.cnf는 MySQL, nginx.conf는 Nginx 설정 파일입니다." },
        { q: "Oracle 데이터베이스 리스너의 기본 포트 번호는?", o: ['27017', '1521', '3306', '5432'], a: 1, e: 'Oracle 1521, MySQL 3306, PostgreSQL 5432, MongoDB 27017.' },
        { q: "하이퍼바이저 위에서 게스트 운영체제 전체를 실행하는 방식은?", o: ["서버리스", "컨테이너", "가상 머신(VM)", "CGI"], a: 2, e: "가상 머신은 게스트 OS를 통째로 실행해 무겁고, 컨테이너는 호스트 커널을 공유해 가볍습니다. 서버리스는 서버를 직접 관리하지 않고 함수를 실행하는 방식이고, CGI는 웹 서버가 외부 프로그램을 실행하는 규약입니다." },
        { q: "Python 프로젝트마다 독립된 패키지 설치 공간을 만들어 버전 충돌을 막는 기능은?", o: ["crontab", "PATH 환경변수", "가상 환경(venv)", "Dockerfile"], a: 2, e: "python -m venv 폴더명 으로 만들고 활성화한 뒤 pip로 설치합니다. crontab은 예약 실행, PATH 환경변수는 실행 파일을 찾을 경로, Dockerfile은 컨테이너 이미지를 만드는 순서를 정합니다." },
        { q: "PostgreSQL의 기본 포트 번호는?", o: ['1521', '3306', '5432', '1433'], a: 2, e: 'PostgreSQL의 기본 포트는 5432입니다. 1521은 Oracle, 3306은 MySQL, 1433은 SQL Server의 기본 포트입니다.' },
        { q: "Docker에서 현재 실행 중인 컨테이너 목록을 확인하는 명령은?", o: ["docker images", "docker ps", "docker pull", "docker build"], a: 1, e: "docker ps -a는 멈춘 컨테이너까지 보여 줍니다. images는 이미지 목록, pull은 이미지 내려받기, build는 Dockerfile로 이미지 만들기입니다." },
        { q: "Node.js에서 패키지를 설치하고 의존성을 관리하는 기본 도구는?", o: ["pip", "Maven", "apt", "npm"], a: 3, e: "npm은 package.json에 의존성을 기록합니다. pip은 Python, Maven은 Java, apt는 Debian·Ubuntu 계열 리눅스의 도구입니다." },
        { q: "컨테이너 이미지를 올려 두고 내려받을 수 있는 대표적인 공개 저장소는?", o: ["Maven Central", "Docker Hub", "npm Registry", "PyPI"], a: 1, e: "docker pull은 기본적으로 Docker Hub에서 이미지를 내려받습니다. 나머지는 각각 Java, Node.js, Python 패키지 저장소입니다." },
        { q: "Docker에서 이미지로 컨테이너를 만들어 실행하는 명령은?", o: ["docker build", "docker ps", "docker run", "docker push"], a: 2, e: "docker run이 이미지로 컨테이너를 만들어 실행합니다. docker build는 Dockerfile로 이미지를 만들고, docker ps는 실행 중인 컨테이너 목록을 보이고, docker push는 이미지를 저장소에 올립니다." },
        { q: "가상 머신과 컨테이너에 대한 설명으로 옳지 않은 것은?", o: ["가상 머신은 하이퍼바이저 위에 게스트 운영체제를 올린다.", "컨테이너는 저마다 운영체제 전체를 따로 설치한다.", "Docker는 Dockerfile로 이미지를 만들어 컨테이너로 실행한다.", "쿠버네티스는 컨테이너의 배포와 확장을 자동화한다."], a: 1, e: "컨테이너는 호스트 운영체제의 커널을 함께 쓰고 애플리케이션과 필요한 파일만 따로 격리합니다. 그래서 운영체제를 통째로 올리는 가상 머신보다 가볍고 빨리 시작합니다." },
        { q: "다음은 가상화와 데이터베이스에 대한 설명이다. ㉠, ㉡에 들어갈 말로 옳은 것은?<p class=\"fill\">컨테이너는 호스트의 <b>㉠</b>을(를) 함께 쓰므로 가상 머신보다 가볍고, MySQL이 기본으로 쓰는 포트는 <b>㉡</b>번이다.</p>", o: ["㉠ 커널, ㉡ 3306", "㉠ 커널, ㉡ 1521", "㉠ 메모리 주소, ㉡ 3306", "㉠ 메모리 주소, ㉡ 1521"], a: 0, e: "컨테이너(Docker)는 호스트의 커널을 함께 써서 빨리 시작하고, 가상 머신은 저마다 게스트 OS를 갖고 있어 무겁습니다. 기본 포트는 MySQL 3306, Oracle 1521, PostgreSQL 5432입니다." }
      ] }
  ] }
);
