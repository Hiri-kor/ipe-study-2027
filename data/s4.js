IPE.add({
  id: 's4', no: 4, kind: 'written', title: '정보시스템 구축관리',
  desc: 'IT 신기술(네트워크·SW·HW·DB), 소프트웨어 개발 보안, 시스템 보안',
  majors: [
  { no: 1, title: 'IT프로젝트 정보시스템 구축관리', subs: [
    { no: 1, title: '네트워크 구축 관리', topics: ['IT 신기술 및 네트워크 장비 트렌드 정보', '네트워크 장비(라우터, 백본스위치 등)'],
      lead: '네트워크 신기술 용어(SDN, 메시 네트워크, IoT, 5G 등)와 네트워크 장비·구축 기술을 정리합니다. 약어 문제가 많이 나옵니다.',
      html: R`
<h2>IT 신기술 및 네트워크 장비 트렌드 정보</h2>
<table>
<tr><th>용어</th><th>설명</th></tr>
<tr><td><mark>SDN</mark>(Software Defined Networking)</td><td>네트워크를 컴퓨터처럼 모델링해 여러 사용자가 각각의 소프트웨어로 네트워킹을 가상화해 제어·관리. 하드웨어에 의존하지 않고 소프트웨어로 네트워크 경로 설정·제어. 제어부(Control Plane)와 데이터 전달부(Data Plane) 분리, OpenFlow</td></tr>
<tr><td><mark>NFV</mark>(Network Function Virtualization)</td><td>네트워크 장비(방화벽, 라우터 등)의 기능을 범용 서버에서 소프트웨어로 가상화</td></tr>
<tr><td><mark>메시 네트워크</mark>(Mesh Network)</td><td>차세대 이동통신, 홈 네트워킹, 공공 안전 등 특수 목적을 위한 새로운 방식의 네트워크. 대규모 디바이스의 네트워크 생성에 최적화</td></tr>
<tr><td><mark>Wi-SUN</mark></td><td>스마트 그리드와 같은 장거리 무선 통신을 필요로 하는 사물 인터넷(IoT) 서비스를 위한 저전력 장거리(LPWA) 통신 기술</td></tr>
<tr><td><mark>NFC</mark></td><td>고주파(13.56MHz)를 이용한 근거리(10cm 이내) 무선 통신 기술. 결제, 교통카드</td></tr>
<tr><td><mark>UWB</mark>(Ultra-WideBand)</td><td>짧은 거리에서 많은 양의 디지털 데이터를 낮은 전력으로 전송하기 위한 초광대역 무선 기술. 정밀 위치 측정</td></tr>
<tr><td><mark>피코넷</mark>(PICONET)</td><td>여러 개의 독립된 통신 장치가 블루투스 기술이나 UWB 통신 기술을 사용해 통신망을 형성하는 무선 네트워크 기술</td></tr>
<tr><td><mark>MANET</mark>(Mobile Ad-hoc Network)</td><td>네트워크 장치를 필요로 하지 않고 네트워크 토폴로지를 동적으로 변화시킬 수 있는 <b>애드혹 네트워크</b>. 이동 단말기만으로 구성(긴급 구조, 전쟁터)</td></tr>
<tr><td><mark>VANET</mark></td><td>차량 간 통신(V2V), 차량-인프라 통신(V2I)을 위한 애드혹 네트워크</td></tr>
<tr><td><mark>BLE</mark>(Bluetooth Low Energy)</td><td>저전력 블루투스. 비콘(Beacon)</td></tr>
<tr><td><mark>Zigbee</mark></td><td>저전력·저속·근거리 무선 통신(IEEE 802.15.4). 홈 자동화, 센서 네트워크</td></tr>
<tr><td><mark>LoRa / LPWAN</mark></td><td>저전력 광역 통신망. 적은 전력으로 수 km 이상 통신, IoT</td></tr>
<tr><td><mark>IoT</mark>(사물 인터넷)</td><td>정보 통신 기술을 기반으로 실세계(Physical World)와 가상 세계(Virtual World)의 다양한 사물들을 인터넷으로 서로 연결해 진보된 서비스를 제공하는 서비스 기반 기술</td></tr>
<tr><td><mark>M2M</mark>(Machine to Machine)</td><td>무선 통신을 이용한 기계와 기계 사이의 통신</td></tr>
<tr><td><mark>모바일 컴퓨팅</mark></td><td>휴대형 기기로 이동하면서 자유로이 네트워크에 접속해 업무 처리</td></tr>
<tr><td><mark>클라우드 컴퓨팅</mark></td><td>각종 컴퓨팅 자원을 중앙 컴퓨터에 두고 인터넷 기능을 갖는 단말기로 언제 어디서나 인터넷을 통해 컴퓨터 작업 수행. 사설·공용·하이브리드 클라우드</td></tr>
<tr><td><mark>모바일 클라우드</mark>(MCC)</td><td>클라우드 서비스를 이용해 소비자와 소비자의 파트너가 모바일 기기로 클라우드 컴퓨팅 인프라를 구성해 여러 가지 정보와 자원을 공유</td></tr>
<tr><td><mark>인터클라우드</mark></td><td>각기 다른 클라우드 서비스를 연동하거나 컴퓨팅 자원의 동적 할당이 가능하도록 여러 클라우드 서비스 제공자들이 제공하는 클라우드 서비스나 자원을 연결</td></tr>
<tr><td><mark>멀티 클라우드</mark></td><td>여러 클라우드 서비스 제공자의 서비스를 함께 사용</td></tr>
<tr><td><mark>엣지 컴퓨팅</mark>(Edge Computing)</td><td>데이터를 중앙 서버가 아닌 데이터가 발생한 <b>현장 가까이(엣지)</b>에서 처리해 지연 시간 감소</td></tr>
<tr><td><mark>포그 컴퓨팅</mark>(Fog Computing)</td><td>클라우드와 IoT 장치 사이의 중간 계층에서 데이터를 처리</td></tr>
<tr><td><mark>그리드 컴퓨팅</mark></td><td>지리적으로 분산된 컴퓨팅 자원을 초고속 네트워크로 연결해 하나의 고성능 컴퓨터처럼 활용</td></tr>
<tr><td><mark>와이선</mark>(WSN, 무선 센서 네트워크)</td><td>각종 센서로 수집한 정보를 무선으로 수집할 수 있도록 구성한 네트워크</td></tr>
<tr><td><mark>USN</mark>(Ubiquitous Sensor Network)</td><td>각종 센서로 감지한 정보를 무선으로 수집할 수 있도록 구성한 네트워크</td></tr>
<tr><td><mark>SON</mark>(Self Organizing Network)</td><td>주변 상황에 맞추어 스스로 망을 구성하는 네트워크</td></tr>
<tr><td><mark>BcN</mark>(Broadband Convergence Network)</td><td>음성·데이터·유무선 등 통신·방송·인터넷이 융합된 품질 보장형 광대역 멀티미디어 서비스를 언제 어디서나 끊김 없이 이용할 수 있는 차세대 통합 네트워크</td></tr>
<tr><td><mark>5G / 6G</mark></td><td>5G: 초고속(eMBB), 초저지연(URLLC), 초연결(mMTC). 네트워크 슬라이싱(하나의 물리망을 여러 가상망으로)</td></tr>
<tr><td><mark>파장 분할 다중화</mark>(WDM)</td><td>광섬유를 이용한 통신 기술로, 파장이 서로 다른 복수의 신호를 보내 여러 대의 단말기가 동시에 통신 회선을 사용</td></tr>
<tr><td><mark>Li-Fi</mark></td><td>스펙트럼의 빛 파장을 이용한 고속 데이터 통신 기술</td></tr>
<tr><td><mark>MQTT</mark></td><td>IBM이 주도해 개발한 발행-구독(Publish-Subscribe) 기반 경량 메시지 프로토콜. TCP/IP 기반, 대역폭이 낮은 환경의 IoT</td></tr>
<tr><td><mark>CoAP</mark></td><td>제약된 장치(저전력 IoT)를 위한 웹 전송 프로토콜, UDP 기반</td></tr>
<tr><td><mark>NDN</mark>(Named Data Networking)</td><td>콘텐츠 자체의 정보와 라우터 기능만으로 데이터 전송을 수행하는 기술. 중심 네트워크 구조(CCN)</td></tr>
<tr><td><mark>저전력 블루투스, 비콘</mark></td><td>블루투스 4.0(BLE) 기반 근거리 위치 기반 서비스</td></tr>
<tr><td><mark>스마트 그리드</mark></td><td>전력망에 IT를 접목해 전력 공급자와 소비자가 실시간 정보 교환, 에너지 효율 최적화</td></tr>
<tr><td><mark>디지털 트윈</mark></td><td>물리적인 사물과 컴퓨터에 동일하게 표현되는 가상 모델. 실제 물리적 자산 대신 소프트웨어로 가상화해 시뮬레이션</td></tr>
<tr><td><mark>VPN</mark></td><td>공용 네트워크를 사설 네트워크처럼 사용하는 가상 사설망(터널링 + 암호화). IPSec VPN, SSL VPN</td></tr>
</table>

<h2>네트워크 장비(라우터, 백본스위치 등)</h2>
<h3>네트워크 장비 정리</h3>
<p>허브(물리), 리피터(물리), 브리지·L2 스위치(데이터 링크), 라우터·L3 스위치(네트워크), L4 스위치(전송, 로드 밸런싱), L7 스위치(응용), 게이트웨이. (3과목 3.3.2 참고)</p>
<h3>백본 스위치</h3>
<p><mark>백본 스위치</mark>(Backbone Switch)는 네트워크의 중심(코어)에 위치해 여러 네트워크를 연결하고 대용량 트래픽을 고속으로 처리하는 대형 스위치(주로 L3)입니다. 이중화(Redundancy)로 장애에 대비합니다.</p>
<h3>계층형 네트워크 설계</h3>
<ul>
<li><b>코어</b>(Core) 계층: 백본 스위치, 고속 전송</li>
<li><b>분배</b>(Distribution) 계층: 라우팅, 정책 적용, VLAN 간 통신</li>
<li><b>접근</b>(Access) 계층: 사용자 단말 연결(L2 스위치, 무선 AP)</li>
</ul>
<h3>네트워크 구축 관련 기술</h3>
<table>
<tr><th>기술</th><th>설명</th></tr>
<tr><td><mark>VLAN</mark></td><td>물리적 배치와 상관없이 논리적으로 LAN을 구성(브로드캐스트 도메인 분리)</td></tr>
<tr><td><mark>STP</mark>(Spanning Tree Protocol)</td><td>스위치 간 루프(Loop)를 방지하기 위해 경로를 차단</td></tr>
<tr><td>링크 집선(LACP)</td><td>여러 물리 링크를 하나의 논리 링크로 묶어 대역폭·이중화</td></tr>
<tr><td>VRRP / HSRP</td><td>라우터(게이트웨이) 이중화 프로토콜</td></tr>
<tr><td>QoS</td><td>트래픽 우선순위로 서비스 품질 보장</td></tr>
<tr><td>CSMA/CD</td><td>유선 이더넷의 매체 접근 제어(충돌 감지 후 재전송)</td></tr>
<tr><td>CSMA/CA</td><td>무선 LAN(IEEE 802.11)의 매체 접근 제어(충돌 회피)</td></tr>
</table>
<h3>IEEE 802 표준</h3>
<p>802.1(상위 계층 인터페이스), 802.2(LLC), <b>802.3(CSMA/CD 이더넷)</b>, 802.4(토큰 버스), 802.5(토큰 링), <b>802.11(무선 LAN, Wi-Fi)</b>, 802.15(블루투스·WPAN), 802.15.4(Zigbee).</p>
<p>802.11 버전: a(5GHz, 54Mbps), b(2.4GHz, 11Mbps), g(2.4GHz, 54Mbps), n(MIMO, 600Mbps), ac(5GHz, Gbps급), ax(Wi-Fi 6), be(Wi-Fi 7). 802.11e: QoS, 802.11i: 보안(WPA2).</p>
`,
      quiz: [
        { q: '네트워크를 컴퓨터처럼 모델링해 소프트웨어로 네트워크 경로를 설정·제어하며 제어부와 데이터 전달부를 분리하는 기술은?', o: ['SDN', 'NFC', 'WDM', 'VLAN'], a: 0, e: 'SDN(Software Defined Networking).' },
        { q: '네트워크 장치 없이 이동 단말기만으로 구성되며 토폴로지가 동적으로 변하는 애드혹 네트워크는?', o: ['MANET', 'BcN', 'USN', 'VPN'], a: 0, e: 'MANET(Mobile Ad-hoc Network).' },
        { q: '스마트 그리드와 같이 장거리 무선 통신이 필요한 IoT 서비스를 위한 저전력 장거리 통신 기술은?', o: ['Wi-SUN', 'NFC', 'UWB', 'Zigbee'], a: 0, e: 'Wi-SUN.' },
        { q: '여러 개의 독립된 통신 장치가 블루투스나 UWB 기술로 통신망을 형성하는 무선 네트워크 기술은?', o: ['피코넷', '메시 네트워크', '그리드', 'SAN'], a: 0, e: '피코넷(PICONET).' },
        { q: 'IBM이 주도해 개발한 발행-구독 기반의 경량 메시지 프로토콜로 IoT 환경에 적합한 것은?', o: ['MQTT', 'SNMP', 'SMTP', 'FTP'], a: 0, e: 'MQTT.' },
        { q: '데이터를 중앙 클라우드가 아닌 데이터 발생 현장 가까이에서 처리해 지연 시간을 줄이는 기술은?', o: ['그리드 컴퓨팅', '엣지 컴퓨팅', '인터클라우드', '메인프레임'], a: 1, e: '엣지 컴퓨팅.' },
        { q: '물리적 배치와 상관없이 논리적으로 LAN을 구성하는 기술은?', o: ['VLAN', 'VPN', 'STP', 'NAT'], a: 0, e: 'VLAN.' },
        { q: '무선 LAN에서 사용하는 매체 접근 제어 방식은?', o: ['CSMA/CD', 'CSMA/CA', 'Token Ring', 'ALOHA'], a: 1, e: '무선 = CSMA/CA(충돌 회피), 유선 이더넷 = CSMA/CD(충돌 감지).' },
        { type: 'short', q: '물리적인 사물과 동일하게 컴퓨터에 표현되는 가상 모델로, 실제 자산 대신 소프트웨어로 가상화해 시뮬레이션하는 기술은?', ans: ['디지털 트윈', 'Digital Twin', '디지털트윈'], e: '디지털 트윈.' },
        { q: "BLE(저전력 블루투스) 기반으로 근거리의 위치를 인식해 정보를 전달하는 기술은?", o: ["NFC", "Li-Fi", "비콘(Beacon)", "RFID"], a: 2, e: "비콘." },
        { q: "LED 조명의 가시광선을 이용해 데이터를 전송하는 무선 통신 기술은?", o: ["Zigbee", "LoRa", "Li-Fi", "Wi-Fi"], a: 2, e: "Li-Fi(Light Fidelity)." },
        { q: "여러 네트워크를 연결하는 중심(기간망)에서 대용량 트래픽을 처리하는 스위치는?", o: ["리피터", "더미 허브", "백본 스위치", "L2 스위치"], a: 2, e: "백본 스위치는 네트워크의 중추 역할을 합니다." },
        { q: "IEEE 802.15.4 기반의 저전력·저속 근거리 무선 통신으로 메시 네트워크를 구성하는 기술은?", o: ["Zigbee", "Wi-Fi", "LTE", "Li-Fi"], a: 0, e: "Zigbee." },
        { q: "13.56MHz 대역을 사용하는 비접촉식 근거리 무선 통신으로, 교통카드나 간편결제에 쓰이는 기술은?", o: ["Wi-Fi", "NFC", "Zigbee", "LoRa"], a: 1, e: "NFC(Near Field Communication)는 약 10cm 이내에서 통신합니다." },
        { q: "비면허 대역에서 수 km 이상을 저전력으로 통신하는 LPWAN 계열 IoT 통신 기술은?", o: ["RFID", "LoRa", "NFC", "Bluetooth"], a: 1, e: "LoRa(Long Range)는 저전력·장거리 IoT 통신 기술로, 망 규격은 LoRaWAN입니다." },
        { q: "방화벽, 라우터 같은 네트워크 기능을 전용 장비 대신 범용 서버에서 소프트웨어로 실행하는 기술은?", o: ["SDN", "NAT", "NFV", "VPN"], a: 2, e: "NFV(Network Functions Virtualization)는 기능을 가상화하고, SDN은 제어부를 분리해 소프트웨어로 경로를 제어합니다." },
        { q: "L4 스위치의 대표 기능으로, 여러 서버에 트래픽을 나누어 보내는 것은?", o: ["IP 주소 자동 할당", "로드 밸런싱", "MAC 주소 학습", "신호 증폭"], a: 1, e: "L4 스위치는 IP·포트 정보를 보고 서버 부하를 분산합니다." },
        { q: "OSI 1계층에서 약해진 신호를 증폭·재생해 전송 거리를 늘리는 장비는?", o: ["브리지", "리피터", "라우터", "L7 스위치"], a: 1, e: "리피터는 물리 계층 장비로 신호만 재생합니다." },
        { q: "인터넷 같은 공중망 위에 암호화된 터널을 만들어 사설망처럼 통신하는 기술은?", o: ["NAT", "VLAN", "VPN", "DMZ"], a: 2, e: "VPN(Virtual Private Network)은 IPSec, SSL 등으로 터널을 만듭니다." },
        { q: "하나의 공인 IP 주소로 여러 내부 호스트가 인터넷을 쓸 수 있도록 사설 IP와 공인 IP를 변환하는 기술은?", o: ["NAT", "DHCP", "ARP", "DNS"], a: 0, e: "NAT(Network Address Translation)는 공인 IP 부족 문제를 줄이고 내부 주소를 숨깁니다." }
      ] },
    { no: 2, title: 'SW 구축 관리', topics: ['IT 신기술 및 SW 개발 트렌드 정보', 'SW개발보안 정책'],
      lead: '소프트웨어 개발 신기술(AI, 블록체인, 빅데이터, 서비스형 클라우드 등)과 SW 개발 보안 정책을 정리합니다.',
      html: R`
<h2>IT 신기술 및 SW 개발 트렌드 정보</h2>
<h3>인공지능·데이터</h3>
<table>
<tr><th>용어</th><th>설명</th></tr>
<tr><td><mark>인공지능</mark>(AI)</td><td>인간의 두뇌와 같이 컴퓨터 스스로 추론·학습·판단 등 인간 지능적인 작업을 수행하는 시스템</td></tr>
<tr><td><mark>머신러닝</mark></td><td>데이터로부터 학습해 예측. <b>지도 학습</b>(정답 레이블: 분류·회귀), <b>비지도 학습</b>(레이블 없음: 군집화), <b>강화 학습</b>(보상으로 행동 학습)</td></tr>
<tr><td><mark>딥러닝</mark></td><td>인공 신경망을 여러 층으로 쌓은 머신러닝. CNN(이미지), RNN·LSTM(시계열·언어), <b>Transformer</b>(어텐션 기반)</td></tr>
<tr><td><mark>생성형 AI / LLM</mark></td><td>텍스트·이미지 등을 생성하는 AI. 대규모 언어 모델(LLM), 프롬프트 엔지니어링, <b>RAG</b>(검색 증강 생성: 외부 지식을 검색해 답변에 활용), <b>할루시네이션</b>(사실이 아닌 내용을 그럴듯하게 생성), 파인튜닝</td></tr>
<tr><td><mark>전문가 시스템</mark></td><td>특정 분야의 전문가가 수행하는 고도의 업무를 지원하기 위한 컴퓨터 응용 프로그램</td></tr>
<tr><td><mark>빅데이터</mark></td><td>기존의 관리 방법이나 분석 체계로는 처리하기 어려운 막대한 양의 정형·비정형 데이터 집합. 특성 3V(Volume, Velocity, Variety) + Veracity, Value</td></tr>
<tr><td><mark>하둡</mark>(Hadoop)</td><td>오픈소스 기반 분산 컴퓨팅 플랫폼. 일반 PC급 컴퓨터로 가상화된 대형 스토리지(HDFS)를 형성하고 그 안에 보관된 거대한 데이터 세트를 병렬 처리(맵리듀스)</td></tr>
<tr><td><mark>맵리듀스</mark>(MapReduce)</td><td>대용량 데이터를 분산 처리하기 위한 목적으로 개발된 프로그래밍 모델. Map(분할 처리) → Reduce(집계)</td></tr>
<tr><td><mark>스쿱</mark>(Sqoop)</td><td>하둡과 관계형 DB 간 데이터를 전송</td></tr>
<tr><td><mark>데이터 마이닝</mark></td><td>대량의 데이터를 분석해 데이터 속에 내재된 변수 사이의 상호 관계를 규명해 일정한 패턴을 찾아내는 기법 (연관 규칙, 분류, 군집)</td></tr>
<tr><td><mark>OLAP</mark></td><td>다차원으로 이루어진 데이터로부터 통계적인 요약 정보를 분석해 의사결정에 활용. 연산: Roll-up, Drill-down, Drill-through, Drill-across, Pivoting, Slicing, Dicing</td></tr>
<tr><td><mark>데이터 웨어하우스</mark>(DW)</td><td>의사결정 지원을 위해 여러 시스템의 데이터를 주제 중심으로 통합·저장. 데이터 마트(DM)는 특정 부서용 소규모 DW</td></tr>
<tr><td><mark>데이터 레이크</mark></td><td>정형·비정형 원시 데이터를 그대로 저장하는 저장소</td></tr>
<tr><td><mark>메타버스</mark></td><td>가상과 현실이 융합된 3차원 가상 세계</td></tr>
</table>
<h3>블록체인·분산 원장</h3>
<table>
<tr><th>용어</th><th>설명</th></tr>
<tr><td><mark>블록체인</mark></td><td>P2P 네트워크를 이용해 온라인 금융 거래 정보를 온라인 네트워크 참여자의 디지털 장비에 분산 저장하는 기술. 위변조 방지</td></tr>
<tr><td><mark>분산 원장 기술</mark>(DLT)</td><td>중앙 관리자나 중앙 데이터 저장소가 존재하지 않고 P2P 망 내의 참여자들에게 모든 거래 목록이 분산 저장되어 거래가 발생할 때마다 지속적으로 갱신</td></tr>
<tr><td><mark>스마트 계약</mark></td><td>조건이 충족되면 블록체인에서 자동으로 실행되는 계약 프로그램</td></tr>
<tr><td><mark>합의 알고리즘</mark></td><td>PoW(작업 증명), PoS(지분 증명), PBFT</td></tr>
<tr><td><mark>NFT</mark></td><td>대체 불가능 토큰. 블록체인 기반 디지털 자산의 소유권 증명</td></tr>
<tr><td><mark>DID</mark></td><td>탈중앙화 신원 증명. 개인이 자신의 신원 정보를 직접 관리</td></tr>
</table>
<h3>클라우드 서비스 유형</h3>
<table>
<tr><th>유형</th><th>설명</th></tr>
<tr><td><mark>IaaS</mark></td><td>Infrastructure as a Service. 서버, 스토리지, 네트워크 같은 <b>인프라</b>를 서비스로 제공 (AWS EC2)</td></tr>
<tr><td><mark>PaaS</mark></td><td>Platform as a Service. 소프트웨어 개발에 필요한 <b>플랫폼(개발 환경)</b>을 서비스로 제공 (Heroku, Google App Engine)</td></tr>
<tr><td><mark>SaaS</mark></td><td>Software as a Service. <b>소프트웨어</b> 자체를 서비스로 제공 (Gmail, Microsoft 365)</td></tr>
<tr><td><mark>BaaS</mark></td><td>Blockchain as a Service / Backend as a Service</td></tr>
<tr><td><mark>FaaS / 서버리스</mark></td><td>Function as a Service. 서버 관리 없이 함수 단위로 실행 (AWS Lambda)</td></tr>
</table>
<h3>소프트웨어 개발 트렌드</h3>
<table>
<tr><th>용어</th><th>설명</th></tr>
<tr><td><mark>SOA</mark>(서비스 지향 아키텍처)</td><td>기업의 소프트웨어 인프라인 정보시스템을 공유와 재사용이 가능한 <b>서비스 단위</b>로 개발. 계층: 표현, 업무 프로세스, 서비스 중간, 애플리케이션, 데이터 저장</td></tr>
<tr><td><mark>MSA</mark>(Microservice Architecture)</td><td>하나의 큰 애플리케이션을 여러 개의 작은 독립 서비스로 분리. 각 서비스는 독립 배포·확장, API로 통신</td></tr>
<tr><td><mark>DevOps</mark></td><td>개발(Development)과 운영(Operation)을 통합해 협업·자동화(CI/CD)로 빠른 배포. <b>DevSecOps</b>: 보안까지 통합</td></tr>
<tr><td><mark>매시업</mark>(Mashup)</td><td>웹에서 제공하는 정보 및 서비스를 이용해 새로운 소프트웨어나 서비스, 데이터베이스 등을 만드는 기술</td></tr>
<tr><td><mark>디지털 트윈</mark></td><td>현실 사물의 가상 모델(4.1.1 참고)</td></tr>
<tr><td><mark>로우코드/노코드</mark></td><td>코딩을 최소화하거나 없이 GUI로 애플리케이션 개발</td></tr>
<tr><td><mark>RPA</mark></td><td>Robotic Process Automation. 반복적 업무를 소프트웨어 로봇이 자동 처리</td></tr>
<tr><td><mark>증강현실(AR) / 가상현실(VR) / 혼합현실(MR) / 확장현실(XR)</mark></td><td>현실에 가상 정보를 덧씌움 / 완전한 가상 / 현실과 가상 상호작용 / 이들을 통칭</td></tr>
<tr><td><mark>시맨틱 웹</mark></td><td>컴퓨터가 정보 자원의 뜻을 이해하고 논리적 추론까지 할 수 있는 지능형 웹(온톨로지)</td></tr>
<tr><td><mark>오픈소스 라이선스</mark></td><td>GPL(파생물도 공개), LGPL, MIT·BSD·Apache(자유롭게 사용, 출처 표시)</td></tr>
<tr><td><mark>SBOM</mark></td><td>소프트웨어 자재 명세서. 소프트웨어 구성 요소(라이브러리·버전·라이선스) 목록 — 공급망 보안</td></tr>
<tr><td><mark>OTT</mark></td><td>인터넷을 통해 방송·영상 콘텐츠 제공</td></tr>
</table>
<h3>소프트웨어 관련 법·제도</h3>
<ul>
<li><b>소프트웨어 진흥법</b>: 소프트웨어 산업 진흥, 공공 SW 사업</li>
<li><b>소프트웨어 개발 보안 가이드</b>(행정안전부, KISA): 공공기관 정보화 사업에 시큐어 코딩 의무 적용</li>
</ul>

<h2>SW개발보안 정책</h2>
<p>SW 개발 보안(시큐어 코딩)은 소프트웨어 개발 과정에서 지켜야 할 일련의 보안 활동으로, 개발자의 실수·논리적 오류 등으로 발생할 수 있는 보안 취약점·약점을 최소화하는 것입니다.</p>
<h3>보안의 3대 요소</h3>
<table>
<tr><th>요소</th><th>설명</th></tr>
<tr><td><mark>기밀성</mark>(Confidentiality)</td><td>시스템 내의 정보와 자원은 <b>인가된 사용자에게만</b> 접근 허용. 정보가 전송 중에 노출되더라도 데이터를 읽을 수 없음(암호화)</td></tr>
<tr><td><mark>무결성</mark>(Integrity)</td><td>시스템 내의 정보는 오직 <b>인가된 사용자만 수정</b> 가능</td></tr>
<tr><td><mark>가용성</mark>(Availability)</td><td>인가받은 사용자는 시스템 내의 정보와 자원을 <b>언제라도 사용</b> 가능</td></tr>
</table>
<p>그 외: <b>인증</b>(Authentication: 사용자가 맞는지 확인), <b>부인 방지</b>(Non-repudiation: 송수신 사실을 부인하지 못하게 증거 제공).</p>
<h3>SW 개발 보안 관련 정책·기관</h3>
<ul>
<li><b>행정안전부</b>: SW 개발 보안 정책 총괄, 가이드 배포</li>
<li><b>KISA</b>(한국인터넷진흥원): SW 개발 보안 진단원 양성, 가이드 제작, 기술 지원</li>
<li><b>발주 기관</b>: 보안 요구사항 정의, 보안 약점 진단 확인</li>
<li><b>사업자</b>: 시큐어 코딩 적용, 보안 약점 제거</li>
<li><b>감리 법인</b>: 진단 결과 점검</li>
<li>공공기관 정보화 사업(감리 대상 사업)은 소프트웨어 보안 약점 진단 의무 — 진단 기준: <b>보안 약점 49개</b>(구현 단계 7개 범주)</li>
</ul>
<h3>SW 개발 보안 관련 용어</h3>
<table>
<tr><th>용어</th><th>설명</th></tr>
<tr><td>자산(Assets)</td><td>조직의 데이터 또는 조직의 소유자가 가치를 부여한 대상</td></tr>
<tr><td>위협(Threat)</td><td>조직이나 기업의 자산에 악영향을 끼칠 수 있는 사건이나 행위</td></tr>
<tr><td>취약점(Vulnerability)</td><td>위협이 발생하기 위한 사전 조건 (시스템의 약점)</td></tr>
<tr><td>위험(Risk)</td><td>위협이 취약점을 이용해 조직의 자산 손실 피해를 가져올 가능성</td></tr>
</table>
<h3>보안 약점 관리 체계</h3>
<ul>
<li><b>CWE</b>(Common Weakness Enumeration): 소프트웨어 보안 약점 분류 체계(MITRE)</li>
<li><b>CVE</b>(Common Vulnerabilities and Exposures): 공개된 보안 취약점 목록·식별 번호</li>
<li><b>CVSS</b>: 취약점의 심각도 점수 체계</li>
<li><b>OWASP Top 10</b>: 웹 애플리케이션 10대 보안 위험</li>
</ul>
`,
      quiz: [
        { q: '소프트웨어 개발에 필요한 플랫폼(개발 환경)을 서비스로 제공하는 클라우드 유형은?', o: ['IaaS', 'PaaS', 'SaaS', 'BaaS'], a: 1, e: 'PaaS(Platform as a Service).' },
        { q: '오픈소스 기반 분산 컴퓨팅 플랫폼으로, 일반 PC급 컴퓨터로 대형 스토리지를 형성해 거대한 데이터를 병렬 처리하는 것은?', o: ['하둡', '스쿱', 'OLAP', '매시업'], a: 0, e: '하둡(Hadoop).' },
        { q: '중앙 관리자 없이 P2P 망의 참여자들에게 모든 거래 목록이 분산 저장되는 기술은?', o: ['분산 원장 기술', '데이터 마이닝', '그리드 컴퓨팅', '시맨틱 웹'], a: 0, e: '분산 원장 기술(DLT).' },
        { q: '하나의 큰 애플리케이션을 독립적으로 배포 가능한 여러 개의 작은 서비스로 분리하는 아키텍처는?', o: ['SOA', 'MSA', 'MVC', 'Monolithic'], a: 1, e: 'MSA(Microservice Architecture).' },
        { q: '웹에서 제공하는 정보와 서비스를 이용해 새로운 서비스나 소프트웨어를 만드는 기술은?', o: ['매시업', '디지털 트윈', 'RPA', '스쿱'], a: 0, e: '매시업(Mashup).' },
        { q: '보안의 3대 요소 중 인가된 사용자만 정보를 수정할 수 있어야 한다는 것은?', o: ['기밀성', '무결성', '가용성', '부인 방지'], a: 1, e: '무결성.' },
        { q: '위협이 발생하기 위한 사전 조건으로 시스템의 약점을 의미하는 것은?', o: ['자산', '위협', '취약점', '위험'], a: 2, e: '취약점(Vulnerability).' },
        { q: '생성형 AI가 사실이 아닌 내용을 그럴듯하게 만들어 내는 현상은?', o: ['오버피팅', '할루시네이션', '파인튜닝', '임베딩'], a: 1, e: '할루시네이션(Hallucination).' },
        { type: 'short', q: '다차원 데이터에서 통계 요약 정보를 분석해 의사결정에 활용하며 Roll-up, Drill-down, Slicing 등의 연산을 사용하는 기술은? (영문 약어)', ans: ['OLAP'], e: 'OLAP(Online Analytical Processing).' },
        { q: "소프트웨어 로봇으로 사람이 반복하던 정형화된 업무를 자동화하는 기술은?", o: ["RPA", "RAID", "RFID", "RTOS"], a: 0, e: "RPA(Robotic Process Automation)." },
        { q: "서버를 직접 관리하지 않고 이벤트가 발생할 때 함수 단위 코드를 실행하고 사용한 만큼만 과금하는 클라우드 모델은?", o: ["IaaS", "온프레미스", "서버리스(FaaS)", "메인프레임"], a: 2, e: "서버리스 컴퓨팅(FaaS: Function as a Service)." },
        { q: "시큐어 코딩(Secure Coding)에 대한 설명으로 옳은 것은?", o: ["배포 후 침입을 탐지하는 장비이다.", "개발 단계에서 보안 약점을 제거하는 안전한 코딩 기법이다.", "건물 출입 통제 기법이다.", "네트워크 장비 설정 방법이다."], a: 1, e: "SW개발보안의 핵심 활동입니다." },
        { q: "머신러닝 모델이 학습 데이터에 지나치게 맞춰져 새로운 데이터에 대한 성능이 떨어지는 현상은?", o: ["할루시네이션", "정규화", "과소적합(Underfitting)", "과적합(Overfitting)"], a: 3, e: "과적합." },
        { q: "클라우드 서비스 유형 중 IaaS에 대한 설명으로 옳은 것은?", o: ["완성된 응용 소프트웨어를 서비스로 제공한다.", "서버, 스토리지, 네트워크 같은 인프라를 서비스로 제공한다.", "함수 단위 코드 실행 환경만 제공한다.", "개발 플랫폼을 서비스로 제공한다."], a: 1, e: "IaaS 인프라, PaaS 플랫폼, SaaS 소프트웨어, FaaS 함수(서버리스)." },
        { q: "개발(Development)과 운영(Operations)을 통합해 소프트웨어를 빠르고 안정적으로 배포하는 문화와 방법은?", o: ["DevOps", "DRM", "RPA", "OLTP"], a: 0, e: "DevOps는 CI/CD 자동화와 협업으로 배포 주기를 줄입니다." },
        { q: "컨테이너화된 애플리케이션의 배포·확장·관리를 자동화하는 오픈소스 오케스트레이션 플랫폼은?", o: ["하둡(Hadoop)", "텐서플로(TensorFlow)", "젠킨스(Jenkins)", "쿠버네티스(Kubernetes)"], a: 3, e: "쿠버네티스는 구글이 개발해 공개한 컨테이너 관리 플랫폼입니다." },
        { q: "디지털 콘텐츠의 불법 복제를 막고 허가된 사용자만 정해진 권한으로 이용하게 하는 기술은?", o: ["DLP", "NAC", "DRM", "SSO"], a: 2, e: "DRM(Digital Rights Management): 콘텐츠 제공자, 분배자, 패키저, 클리어링 하우스 등으로 구성됩니다." },
        { q: "블록체인에서 미리 정한 조건이 충족되면 계약 내용이 자동으로 실행되는 프로그램은?", o: ["작업 증명", "분산 원장", "스마트 계약", "해시 체인"], a: 2, e: "스마트 계약(Smart Contract)은 이더리움 등에서 코드로 실행됩니다." },
        { q: "정답(레이블)이 붙은 데이터로 모델을 학습시키는 머신러닝 방식은?", o: ["강화 학습", "군집 분석", "비지도 학습", "지도 학습"], a: 3, e: "지도 학습: 분류·회귀. 비지도 학습: 군집·차원 축소. 강화 학습: 보상 기반." },
        { q: "에이전트가 환경과 상호작용하며 보상을 최대화하는 방향으로 시행착오를 거쳐 학습하는 방식은?", o: ["강화 학습", "지도 학습", "비지도 학습", "전이 학습"], a: 0, e: "강화 학습은 게임, 로봇 제어 등에 쓰입니다." }
      ] },
    { no: 3, title: 'HW 구축 관리', topics: ['IT 신기술 및 서버장비 트렌드 정보', '서버장비 운영(Secure-OS, 운영체제, NAS, DAS, SAN, 고가용성 등)'],
      lead: '서버·하드웨어 신기술 용어와 서버 운영(Secure OS, 스토리지, 고가용성, RAID)을 정리합니다.',
      html: R`
<h2>IT 신기술 및 서버장비 트렌드 정보</h2>
<table>
<tr><th>용어</th><th>설명</th></tr>
<tr><td><mark>고가용성</mark>(HA, High Availability)</td><td>긴 시간 동안 안정적인 서비스 운영을 위해 장애 발생 시 즉시 다른 시스템으로 대체 가능한 환경을 구축하는 메커니즘. Hot Standby, Mutual Take Over, Concurrent Access</td></tr>
<tr><td><mark>3D Printing</mark></td><td>대상을 평면에 출력하는 것이 아니라 특수 소재를 이용해 3차원의 입체 공간에 실제 사물을 만들어 내는 것</td></tr>
<tr><td><mark>4D Printing</mark></td><td>특정 시간이나 환경 조건이 갖추어지면 스스로 형태를 변화시키거나 제조되는 자가 조립 제품을 3D 프린팅하는 기술</td></tr>
<tr><td><mark>RAID</mark></td><td>여러 개의 하드디스크로 디스크 배열을 구성해 파일을 구성하고 있는 데이터 블록들을 서로 다른 디스크들에 분산 저장하는 기술(아래 참고)</td></tr>
<tr><td><mark>앤 스크린</mark>(N-Screen)</td><td>N개의 서로 다른 단말기에서 동일한 콘텐츠를 자유롭게 이용할 수 있는 서비스</td></tr>
<tr><td><mark>컴패니언 스크린</mark>(Companion Screen)</td><td>TV 방송 시청 시 방송 내용을 공유하며 추가 기능을 수행할 수 있는 스마트폰, 태블릿 PC 등. 세컨드 스크린</td></tr>
<tr><td><mark>씬 클라이언트 PC</mark>(Thin Client PC)</td><td>하드디스크나 주변장치 없이 기본적인 메모리만 갖추고 서버와 네트워크로 운용되는 개인용 컴퓨터. 서버 기반 컴퓨팅</td></tr>
<tr><td><mark>블레이드 서버</mark>(Blade Server)</td><td>전원·냉각 장치를 공유하는 섀시에 얇은 서버 보드(블레이드)를 여러 장 꽂아 공간 효율을 높인 서버</td></tr>
<tr><td><mark>정보 공학 서버 가상화</mark></td><td>하나의 물리 서버에서 여러 가상 서버(VM) 운영. 하이퍼바이저(Type 1: 베어메탈, Type 2: 호스트형)</td></tr>
<tr><td><mark>패블릿</mark>(Phablet)</td><td>폰(Phone)과 태블릿(Tablet)의 합성어로 태블릿 기능을 포함한 5인치 이상의 대화면 스마트폰</td></tr>
<tr><td><mark>C형 USB</mark>(USB Type-C)</td><td>USB 표준 단자. 위아래 구분 없는 대칭형</td></tr>
<tr><td><mark>멤리스터</mark>(Memristor)</td><td>메모리(Memory)와 레지스터(Resistor)의 합성어. 이전의 상태를 모두 기억하는 메모리 소자</td></tr>
<tr><td><mark>MEMS</mark></td><td>초정밀 반도체 제조 기술을 바탕으로 센서, 액추에이터 등 기계 구조를 다양한 기술로 미세 가공해 전기 기계적 동작을 할 수 있도록 한 초미세 장치</td></tr>
<tr><td><mark>트러스트존</mark>(TrustZone)</td><td>하나의 프로세서 내부에 일반 애플리케이션을 처리하는 일반 구역(Normal World)과 보안이 필요한 애플리케이션을 처리하는 보안 구역(Secure World)으로 분할해 관리하는 하드웨어 기반 보안 기술 (ARM)</td></tr>
<tr><td><mark>엠디스크</mark>(M-DISC)</td><td>한 번의 기록만으로 자료를 영구 보관할 수 있는 광 저장 장치</td></tr>
<tr><td><mark>SSD</mark></td><td>반도체(플래시 메모리) 기반 저장 장치. HDD보다 빠르고 충격에 강함. NVMe</td></tr>
<tr><td><mark>GPU / NPU</mark></td><td>병렬 연산(그래픽·AI 학습) / 신경망 연산 전용 프로세서</td></tr>
<tr><td><mark>양자 컴퓨팅</mark></td><td>큐비트의 중첩·얽힘을 이용한 계산. 기존 공개키 암호(RSA) 위협 → <b>양자 내성 암호</b>(PQC) 필요</td></tr>
<tr><td><mark>그린 IT / 데이터센터</mark></td><td>에너지 효율화. PUE(전력 효율 지수 = 전체 전력 / IT 장비 전력, 1에 가까울수록 효율적)</td></tr>
</table>

<h2>서버장비 운영(Secure-OS, 운영체제, NAS, DAS, SAN, 고가용성 등)</h2>
<h3>Secure OS</h3>
<p><mark>Secure OS</mark>(보안 운영체제)는 기존의 운영체제에 내재된 보안 취약점을 해소하기 위해 <b>보안 기능을 갖춘 커널</b>을 이식해 외부 침입으로부터 시스템 자원을 보호하는 운영체제입니다.</p>
<ul>
<li>보안 기능: <b>식별 및 인증</b>, <b>임의적 접근 통제(DAC)</b>, <b>강제적 접근 통제(MAC)</b>, 객체 재사용 보호, 완전한 조정, 신뢰 경로, <b>감사 및 감사 기록 축소</b></li>
<li>보안 커널: 보안 기능을 갖춘 커널. 요건 — 격리성, 검증 가능성, 완전성(모든 접근 통제)</li>
<li>참조 모니터: 보호 대상 객체에 대한 접근 통제를 수행하는 추상 머신</li>
<li>예: SELinux, AppArmor</li>
</ul>
<h3>서버 운영체제</h3>
<p>UNIX(AIX, HP-UX, Solaris), LINUX(RHEL, Rocky, Ubuntu Server), Windows Server. 서버 OS 선정 시 안정성, 보안, 지원, 호환성, 라이선스 비용 고려.</p>
<h3>스토리지 (DAS / NAS / SAN)</h3>
<table>
<tr><th>구분</th><th>DAS</th><th>NAS</th><th>SAN</th></tr>
<tr><td>연결</td><td>서버에 직접 연결(전용 케이블)</td><td>네트워크(이더넷)로 연결</td><td>전용 광 채널 네트워크(Fibre Channel 스위치)</td></tr>
<tr><td>파일 공유</td><td>불가</td><td>가능(파일 단위)</td><td>가능(블록 단위)</td></tr>
<tr><td>특징</td><td>빠름, 저렴, 확장성 낮음</td><td>설치·관리 쉬움, 접속 증가 시 성능 저하</td><td>고성능, 확장성·가용성 높음, 비쌈</td></tr>
</table>
<h3>RAID</h3>
<table>
<tr><th>레벨</th><th>방식</th><th>특징</th></tr>
<tr><td>RAID 0</td><td><mark>스트라이핑</mark></td><td>데이터를 여러 디스크에 분산 저장. 속도 빠름, 중복 없어 하나만 고장 나도 전체 손실</td></tr>
<tr><td>RAID 1</td><td><mark>미러링</mark></td><td>같은 데이터를 두 디스크에 복제. 안정성 높음, 용량 50%</td></tr>
<tr><td>RAID 2</td><td>해밍 코드</td><td>비트 단위 오류 정정</td></tr>
<tr><td>RAID 3 / 4</td><td>패리티 전용 디스크</td><td>바이트 단위 / 블록 단위, 패리티 디스크에 병목</td></tr>
<tr><td>RAID 5</td><td><mark>분산 패리티</mark></td><td>패리티를 여러 디스크에 분산. 최소 3개, 디스크 1개 고장까지 복구</td></tr>
<tr><td>RAID 6</td><td>이중 분산 패리티</td><td>최소 4개, 디스크 2개 고장까지 복구</td></tr>
<tr><td>RAID 10(1+0)</td><td>미러링 + 스트라이핑</td><td>성능과 안정성 모두</td></tr>
</table>
<h3>고가용성(HA) 구성</h3>
<ul>
<li><b>Hot Standby</b>(Active-Standby): 가동 서버와 대기 서버, 장애 시 대기 서버로 전환(Failover)</li>
<li><b>Mutual Take Over</b>(상호 인수): 두 서버가 각자 업무를 수행하다 한쪽 장애 시 다른 쪽이 인수</li>
<li><b>Concurrent Access</b>(동시 접근, Active-Active): 여러 서버가 하나의 업무를 병렬 처리, 장애 시 나머지가 계속 처리</li>
<li>하트비트(Heartbeat): 서버 간 상태를 주기적으로 확인</li>
<li>가용성 지표: <b>MTBF</b>(평균 고장 간격), <b>MTTR</b>(평균 수리 시간), <b>가용성 = MTBF / (MTBF + MTTR)</b></li>
</ul>
<div class="memo"><strong>가용성 계산</strong>MTBF 99시간, MTTR 1시간 → 99 / (99 + 1) = <b>99%</b>. MTTF(평균 고장 시간)와 혼동 주의: MTBF = MTTF + MTTR</div>
<h3>서버 장비 운영 관리</h3>
<p>용량 계획(CPU·메모리·디스크 사용률 모니터링), 이중화 전원(UPS), 패치 관리, 백업, 로그 관리, 접근 통제, 장애 대응 절차.</p>
`,
      quiz: [
        { q: '하나의 프로세서 안에서 일반 구역과 보안 구역을 분할해 관리하는 하드웨어 기반 보안 기술은?', o: ['트러스트존', 'Secure OS', '멤리스터', 'MEMS'], a: 0, e: '트러스트존(TrustZone).' },
        { q: '이전의 상태를 모두 기억하는 메모리 소자로, 메모리와 레지스터의 합성어인 것은?', o: ['멤리스터', 'MEMS', '엠디스크', 'SSD'], a: 0, e: '멤리스터(Memristor).' },
        { q: 'Secure OS의 보안 기능이 아닌 것은?', o: ['식별 및 인증', '강제적 접근 통제', '감사 및 감사 기록 축소', '데이터 압축'], a: 3, e: '데이터 압축은 보안 기능이 아닙니다.' },
        { q: '패리티를 여러 디스크에 분산 저장하며 최소 3개의 디스크가 필요한 RAID 레벨은?', o: ['RAID 0', 'RAID 1', 'RAID 5', 'RAID 6'], a: 2, e: 'RAID 5.' },
        { q: '데이터를 여러 디스크에 나누어 저장해 속도는 빠르지만 중복이 없어 장애에 취약한 RAID 방식은?', o: ['미러링', '스트라이핑', '분산 패리티', '해밍 코드'], a: 1, e: 'RAID 0(스트라이핑).' },
        { q: 'MTBF가 98시간, MTTR이 2시간일 때 가용성은?', o: ['96%', '98%', '99%', '2%'], a: 1, e: '98 / (98 + 2) = 98%.' },
        { q: '하드디스크나 주변장치 없이 기본 메모리만 갖추고 서버와 네트워크로 운용되는 PC는?', o: ['씬 클라이언트 PC', '블레이드 서버', '패블릿', 'NAS'], a: 0, e: '씬 클라이언트(Thin Client).' },
        { type: 'short', q: '특정 시간이나 환경 조건이 갖추어지면 스스로 형태를 변화시키는 자가 조립 제품을 출력하는 기술은?', ans: ['4D 프린팅', '4D Printing', '4D프린팅'], e: '4D Printing.' },
        { q: "RAID 1에 대한 설명으로 옳은 것은?", o: ["데이터를 나누어 저장하는 스트라이핑 방식이다.", "같은 데이터를 두 디스크에 그대로 복사하는 미러링 방식이다.", "패리티를 여러 디스크에 분산 저장한다.", "이중 패리티를 사용한다."], a: 1, e: "RAID 0 스트라이핑, 1 미러링, 5 분산 패리티, 6 이중 패리티." },
        { q: "RAID 6의 특징으로 옳은 것은?", o: ["패리티 없이 스트라이핑만 한다.", "단일 패리티 디스크를 사용한다.", "패리티 없이 미러링만 한다.", "이중 패리티를 사용해 디스크 2개가 동시에 고장 나도 복구할 수 있다."], a: 3, e: "RAID 6은 최소 4개의 디스크가 필요합니다." },
        { q: "고가용성 구성 중 두 서버가 모두 서비스하다가 한 서버에 장애가 나면 남은 서버가 처리하는 방식은?", o: ["단일 서버 구성", "Active-Standby", "Active-Active", "콜드 스탠바이"], a: 2, e: "Active-Standby는 대기 서버가 평소에는 서비스하지 않습니다." },
        { q: "서버에 저장장치를 직접 연결하는 방식으로, 다른 서버와 저장장치를 공유하기 어려운 것은?", o: ["CDN", "SAN", "DAS", "NAS"], a: 2, e: "DAS(Direct Attached Storage)는 서버 전용, NAS는 LAN으로 파일 공유, SAN은 전용 망으로 블록 공유." },
        { q: "LAN을 통해 파일 서버 형태로 저장장치를 공유하는 스토리지 방식은?", o: ["DAS", "NAS", "SAN", "RAID"], a: 1, e: "NAS(Network Attached Storage)는 네트워크에 연결된 파일 저장소입니다." },
        { q: "광 채널(FC) 스위치 같은 전용 네트워크로 여러 서버와 저장장치를 연결해 블록 단위로 공유하는 스토리지 방식은?", o: ["NFS", "NAS", "DAS", "SAN"], a: 3, e: "SAN(Storage Area Network)은 빠르고 확장성이 좋지만 구축 비용이 큽니다." },
        { q: "고가용성 구성에서 평소에는 한 서버만 서비스하고, 장애가 나면 대기 서버가 넘겨받는 방식은?", o: ["Active-Standby", "라운드 로빈", "Active-Active", "로드 셰어링"], a: 0, e: "Active-Active는 두 서버가 함께 서비스하다가 한쪽 장애 시 남은 서버가 처리합니다." },
        { q: "장애가 발생했을 때 처리를 다른 시스템으로 자동 전환하는 것은?", o: ["스케일 업", "스케일 아웃", "페일오버(Failover)", "페일백(Failback)"], a: 2, e: "페일백은 복구 후 원래 시스템으로 되돌리는 것입니다." },
        { q: "서버의 수를 늘려 전체 처리 능력을 높이는 확장 방식은?", o: ["스케일 업", "스케일 아웃", "페일오버", "파티셔닝"], a: 1, e: "스케일 업은 한 서버의 CPU·메모리를 늘리는 수직 확장, 스케일 아웃은 서버를 추가하는 수평 확장입니다." },
        { q: "MTBF가 45시간, MTTR이 5시간인 시스템의 가용성은?", o: ["10%", "11%", "45%", "90%"], a: 3, e: "가용성 = MTBF / (MTBF + MTTR) = 45 / 50 = 90%." }
      ] },
    { no: 4, title: 'DB 구축 관리', topics: ['IT 신기술 및 데이터베이스 기술 트렌드 정보', '데이터베이스 관리기능', '데이터베이스 표준화'],
      lead: '데이터베이스 신기술 용어, DBMS의 기능과 DBA 역할, 데이터 표준화(용어·도메인·코드)를 정리합니다.',
      html: R`
<h2>IT 신기술 및 데이터베이스 기술 트렌드 정보</h2>
<table>
<tr><th>용어</th><th>설명</th></tr>
<tr><td><mark>빅데이터</mark></td><td>기존 방법으로 처리하기 어려운 대규모 정형·비정형 데이터 (4.1.2 참고)</td></tr>
<tr><td><mark>브로드 데이터</mark>(Broad Data)</td><td>다양한 채널에서 소비자와 상호작용을 통해 생성된 기업 마케팅에 있어 효율적이고 다양한 데이터. 이전에 사용하지 않거나 알지 못했던 새로운 데이터나 기존 데이터에 새로운 가치가 더해진 데이터</td></tr>
<tr><td><mark>메타 데이터</mark>(Meta Data)</td><td>일련의 데이터를 정의하고 설명해 주는 데이터(데이터에 관한 데이터)</td></tr>
<tr><td><mark>디지털 아카이빙</mark></td><td>디지털 정보 자원을 장기적으로 보존하기 위한 작업</td></tr>
<tr><td><mark>데이터 다이어트</mark>(Data Diet)</td><td>데이터를 삭제하는 것이 아니라 압축하고, 중복된 정보는 배제하고, 새로운 기준에 따라 나누어 저장하는 작업</td></tr>
<tr><td><mark>NoSQL</mark></td><td>Not Only SQL. 전통적인 RDBMS와 다른 DBMS. 데이터 저장에 고정된 테이블 스키마가 필요하지 않고 조인 연산 사용 불가, 수평적 확장 가능. 유형: 키-값(Redis, DynamoDB), 문서(MongoDB), 컬럼(Cassandra, HBase), 그래프(Neo4j)</td></tr>
<tr><td><mark>NewSQL</mark></td><td>RDBMS의 ACID와 NoSQL의 수평 확장성을 결합</td></tr>
<tr><td><mark>인메모리 DB</mark></td><td>데이터를 디스크가 아닌 주기억장치(메모리)에 저장해 고속 처리 (SAP HANA, Redis)</td></tr>
<tr><td><mark>하둡</mark>, 맵리듀스, 스쿱</td><td>대용량 분산 저장·처리 (4.1.2 참고)</td></tr>
<tr><td><mark>타조</mark>(Tajo)</td><td>오픈소스 기반 분산 컴퓨팅 플랫폼인 아파치 하둡 기반의 분산 데이터 웨어하우스 프로젝트 (국내 주도)</td></tr>
<tr><td><mark>데이터 마이닝</mark></td><td>대량 데이터에서 패턴을 찾아내는 기법</td></tr>
<tr><td><mark>OLAP</mark> / <mark>OLTP</mark></td><td>다차원 분석 / 온라인 트랜잭션 처리(실시간 다수 트랜잭션)</td></tr>
<tr><td><mark>DW</mark>, <mark>DM</mark>(데이터 마트)</td><td>의사결정용 통합 저장소 / 부서별 소규모</td></tr>
<tr><td><mark>ETL</mark></td><td>추출·변환·적재 (2과목 5.1 참고)</td></tr>
<tr><td><mark>마이데이터</mark></td><td>개인이 자신의 정보를 적극적으로 관리·통제하고 이를 신용·자산·건강 관리 등에 활용</td></tr>
<tr><td><mark>데이터 3법</mark></td><td>개인정보보호법, 정보통신망법, 신용정보법. <b>가명정보</b>(추가 정보 없이는 특정 개인을 알아볼 수 없게 처리한 정보) 개념 도입</td></tr>
<tr><td><mark>벡터 DB</mark></td><td>AI 임베딩(벡터)을 저장하고 유사도 검색을 수행하는 DB. RAG에 활용</td></tr>
</table>

<h2>데이터베이스 관리기능</h2>
<h3>DBMS의 필수 기능</h3>
<table>
<tr><th>기능</th><th>설명</th></tr>
<tr><td><mark>정의</mark>(Definition)</td><td>모든 응용 프로그램들이 요구하는 데이터 구조를 지원하기 위해 DB에 저장될 데이터의 형(Type)과 구조에 대한 정의, 이용 방식, 제약 조건 등을 명시</td></tr>
<tr><td><mark>조작</mark>(Manipulation)</td><td>데이터 검색, 갱신, 삽입, 삭제 등을 체계적으로 처리하기 위해 사용자와 DB 사이의 인터페이스 수단 제공</td></tr>
<tr><td><mark>제어</mark>(Control)</td><td>DB를 접근하는 갱신·삽입·삭제 작업이 정확하게 수행되어 데이터의 무결성이 유지되도록 제어. 정당한 사용자만 접근(보안), 병행 수행 시 결과 정확성 유지(병행 제어)</td></tr>
</table>
<h3>DBMS의 장단점</h3>
<ul>
<li>장점: 데이터 독립성(논리적·물리적), 중복 최소화, 데이터 공유, 일관성·무결성·보안 유지, 데이터 표준화, 최신 데이터 유지</li>
<li>단점: DB 전문가 부족, 전산화 비용 증가, 대용량 디스크 집중 접근으로 과부하, 파일 예비(Backup)와 회복(Recovery) 어려움, 시스템 복잡</li>
</ul>
<h3>데이터베이스 관리자(DBA)의 역할</h3>
<p>DB 구성 요소 결정, 개념 스키마 및 내부 스키마 정의, DB 저장 구조 및 접근 방법 정의, 보안 및 DB 접근 권한 부여 정책 수립, 장애 대비 백업·회복 절차 수립, 무결성 유지 제약 조건 정의, 데이터 사전 구성·관리, 시스템 성능 감시·분석, 사용자 요구 정보 결정·관리.</p>
<h3>DBMS 구성 요소</h3>
<ul>
<li><b>DDL 컴파일러</b>: DDL로 명세된 스키마를 내부 형태로 변환해 시스템 카탈로그에 저장</li>
<li><b>DML 예비 컴파일러</b>: 응용 프로그램에 삽입된 DML을 추출해 DML 컴파일러에 전달</li>
<li><b>질의어 처리기</b>: 질의문을 파싱·분석·컴파일</li>
<li><b>트랜잭션 관리자</b>: 무결성·권한 제어, 병행 제어, 회복</li>
<li><b>저장 데이터 관리자</b>: 디스크에 저장된 DB와 카탈로그 접근</li>
</ul>
<h3>데이터베이스의 특징</h3>
<p>실시간 접근성(Real Time Accessibility), 계속적인 변화(Continuous Evolution), 동시 공용(Concurrent Sharing), 내용에 의한 참조(Content Reference).</p>

<h2>데이터베이스 표준화</h2>
<p><mark>데이터 표준화</mark>는 시스템별로 산재해 있는 데이터 정보 요소에 대한 명칭, 정의, 형식, 규칙에 대한 원칙을 수립해 이를 전사적으로 적용하는 것입니다.</p>
<h3>데이터 표준화의 필요성·효과</h3>
<p>명칭의 통일로 인한 명확한 의사소통, 필요한 데이터의 소재 파악에 소요되는 시간 단축, 일관된 데이터 형식과 규칙의 적용으로 데이터 품질 향상, 데이터 변환·정제 비용 감소.</p>
<h3>데이터 표준화 구성 요소</h3>
<table>
<tr><th>요소</th><th>설명</th></tr>
<tr><td><mark>데이터 표준</mark></td><td><b>표준 단어</b>(업무에서 사용하는 의미의 최소 단위), <b>표준 도메인</b>(데이터 타입·길이 등 값의 범위), <b>표준 용어</b>(표준 단어의 조합, 예: 고객+번호), <b>표준 코드</b>(코드값과 의미)</td></tr>
<tr><td><mark>데이터 표준 관리 조직</mark></td><td>전사 데이터 관리자(DA), 업무 데이터 관리자, 데이터베이스 관리자(DBA)</td></tr>
<tr><td><mark>데이터 표준화 절차</mark></td><td>데이터 표준화 요구사항 수집 → 데이터 표준 정의 → 데이터 표준 확정 → 데이터 표준 관리</td></tr>
</table>
<h3>표준화 대상</h3>
<ul>
<li><b>명명 규칙</b>: 엔터티·속성·테이블·컬럼 이름 규칙 (한글명·영문명·약어)</li>
<li><b>도메인</b>: 금액, 날짜, 번호, 코드, 명칭 등 그룹별 데이터 타입·길이</li>
<li><b>코드</b>: 공통 코드 정의·관리</li>
<li><b>메타데이터</b>: 데이터 사전(Data Dictionary) 관리</li>
</ul>
<h3>데이터 아키텍처·거버넌스</h3>
<ul>
<li><b>데이터 거버넌스</b>: 전사 차원에서 데이터에 대해 정책, 지침, 표준, 전략, 방향을 수립하고 데이터를 관리하는 조직 및 서비스를 구축하는 체계</li>
<li><b>MDM</b>(Master Data Management): 고객·상품 등 기준 데이터를 일관되게 관리</li>
</ul>
`,
      quiz: [
        { q: 'DBMS의 필수 기능 중 데이터의 형과 구조, 제약 조건 등을 명시하는 기능은?', o: ['정의 기능', '조작 기능', '제어 기능', '회복 기능'], a: 0, e: '정의(Definition).' },
        { q: 'DBMS의 필수 기능 중 무결성 유지, 보안, 병행 제어를 수행하는 기능은?', o: ['정의 기능', '조작 기능', '제어 기능', '변환 기능'], a: 2, e: '제어(Control).' },
        { q: '고정된 테이블 스키마 없이 수평적 확장이 가능한 비관계형 데이터베이스는?', o: ['NoSQL', 'RDBMS', 'OLTP', 'ISAM'], a: 0, e: 'NoSQL.' },
        { q: '데이터를 삭제하는 것이 아니라 압축하고 중복을 배제하며 새로운 기준으로 나누어 저장하는 작업은?', o: ['데이터 다이어트', '디지털 아카이빙', '데이터 마이닝', '데이터 정제'], a: 0, e: '데이터 다이어트.' },
        { q: '데이터 표준 중 업무에서 사용하는 의미의 최소 단위는?', o: ['표준 단어', '표준 용어', '표준 도메인', '표준 코드'], a: 0, e: '표준 단어. 표준 용어는 표준 단어의 조합입니다.' },
        { type: 'short', q: '일련의 데이터를 정의하고 설명해 주는 "데이터에 관한 데이터"를 무엇이라 하는가?', ans: ['메타데이터', '메타 데이터', 'Meta Data', 'Metadata'], e: '메타데이터.' },
        { q: "DBMS 필수 기능 중 데이터의 검색·삽입·삭제·갱신을 지원하는 기능은?", o: ["제어 기능", "회복 기능", "조작 기능", "정의 기능"], a: 2, e: "DBMS 필수 기능: 정의, 조작, 제어." },
        { q: "문서(Document) 저장 방식의 대표적인 NoSQL 제품은?", o: ["Redis", "MongoDB", "Oracle", "Neo4j"], a: 1, e: "Redis: 키-값, Neo4j: 그래프, Oracle: 관계형." },
        { q: "데이터 표준화 대상으로 거리가 먼 것은?", o: ["표준 용어", "프로그램 소스 코드", "표준 도메인", "표준 단어"], a: 1, e: "데이터 표준: 단어, 용어, 도메인, 코드 등." },
        { q: "빅데이터의 3V에 해당하지 않는 것은?", o: ["Variety", "Velocity", "Volume", "Value"], a: 3, e: "3V: 크기(Volume), 속도(Velocity), 다양성(Variety). Value·Veracity를 더해 5V라 하기도 합니다." },
        { q: "대용량 데이터에서 숨겨진 패턴과 규칙을 찾아내는 기술은?", o: ["데이터 프로파일링", "데이터 다이어트", "데이터 마스킹", "데이터 마이닝"], a: 3, e: "데이터 마이닝." },
        { q: "데이터 웨어하우스의 일부로, 특정 부서나 업무 분야에 맞게 구성한 소규모 데이터 저장소는?", o: ["데이터 마이닝", "데이터 레이크", "OLTP", "데이터 마트"], a: 3, e: "데이터 레이크는 가공 전 원시 데이터를 형식에 상관없이 모아 둔 저장소입니다." },
        { q: "여러 원천 시스템에서 데이터를 추출해 변환한 뒤 데이터 웨어하우스에 적재하는 과정은?", o: ["CRUD", "OLAP", "ETL", "DDL"], a: 2, e: "ETL = Extract(추출), Transform(변환), Load(적재)." },
        { q: "NoSQL 저장 방식 중 키-값(Key-Value) 형태로 저장하는 대표 제품은?", o: ["MongoDB", "Neo4j", "Oracle", "Redis"], a: 3, e: "Redis(키-값), MongoDB(문서), Cassandra·HBase(컬럼), Neo4j(그래프)." },
        { q: "노드와 관계(간선)로 데이터를 표현하는 그래프형 NoSQL 데이터베이스는?", o: ["Redis", "Neo4j", "Cassandra", "MySQL"], a: 1, e: "그래프 DB는 관계 탐색(친구 추천, 경로 찾기)에 강합니다." },
        { q: "NoSQL의 특성인 BASE에 해당하지 않는 것은?", o: ["Atomicity", "Eventually Consistent", "Soft state", "Basically Available"], a: 0, e: "BASE: Basically Available, Soft state, Eventually Consistent. Atomicity는 관계형 DB 트랜잭션의 ACID 특성입니다." },
        { q: "표준 단어를 조합해 만들며, 업무에서 사용하는 데이터의 의미를 명확히 나타내는 데이터 표준 요소는?", o: ["표준 용어", "표준 도메인", "표준 코드", "메타데이터"], a: 0, e: "데이터 표준: 표준 단어 → 표준 용어(단어 조합), 표준 도메인(값의 형식·범위), 표준 코드(코드값)." },
        { q: "다수 사용자의 입력·수정·조회 트랜잭션을 온라인으로 실시간 처리하는 시스템은?", o: ["OLAP", "OLTP", "ETL", "데이터 마트"], a: 1, e: "OLTP는 운영 업무 처리, OLAP은 다차원 분석입니다." }
      ] }
  ] }
  ]
});
