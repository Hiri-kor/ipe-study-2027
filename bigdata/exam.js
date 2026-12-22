// 빅데이터분석기사 설정. 각 값의 뜻은 정처기 설정(assets/exam-ipe.js)의 설명과 같다.
window.EXAM = {
  id: 'bigdata',
  name: '빅데이터분석기사', title: '빅데이터분석기사 2027 학습노트',
  source: '데이터자격검정',
  keys: { study: 'bigdata2027-study-v1', seen: 'bigdata2027-seen-version', legacyDraft: null },
  groups: { written: '필기 · 4과목 80문항', practical: '실기 · 작업형' },
  home: {
    h1: '빅데이터분석기사, 2027 출제기준 순서로',
    lead: '데이터자격검정이 공개한 출제기준의 과목 → 주요항목 → 세부항목 순서로 목차를 짰고, 세세항목마다 설명을 넣었습니다. 진도와 오답은 정처기와 따로 이 브라우저에 저장되고, 로그인하면 여러 기기에서 이어집니다.',
    facts: [['필기', '4과목 · 80문항 · 2시간'], ['필기 합격', '과목 40점↑ · 평균 60점↑'], ['실기', 'CBT · 3시간'], ['실기 합격', '100점 만점 60점↑']],
    changes: '<h2>시험 안내</h2>' +
      '<ul><li>필기는 과목마다 20문항씩 모두 80문항이고, 객관식입니다.</li>' +
      '<li>과목마다 100점 만점으로 40점 이상, 네 과목 평균 60점 이상이면 필기 합격입니다.</li></ul>',
    note: '시험 일정과 출제기준 원문은 데이터자격검정(dataq.or.kr)의 공고로 최종 확인하세요.'
  },
  mock: { minutes: 120, per: 20 },
  minMc: 50,      // 과목마다 객관식이 이만큼 있어야 검사를 통과한다
  pmock: null,    // 실기 문제를 만들 때 정한다
  drillAreas: [{ id: 'all', name: '전체', group: true, pre: ['p-'] }],
  importer: {
    words: [
      ['s1', /기획/],
      ['s2', /탐색/],
      ['s3', /모델링/],
      ['s4', /결과\s*해석/],
      ['p', /실기|작업형/]
    ],
    old5: false,
    headExample: '1과목 : 빅데이터 분석 기획',
    template: {
      title: '2026년 필기 CBT',
      items: [
        { subject: 1, q: '빅데이터의 3V에 들지 않는 것은?', o: ['Volume', 'Velocity', 'Variety', 'Visualization'], a: 4, my: 2, e: '3V는 크기·속도·다양성' },
        { subject: 3, q: '연관규칙 A → B의 향상도가 1일 때의 뜻은?', o: ['양의 관계', '음의 관계', '서로 독립', '알 수 없음'], a: 3, e: '메모: 지지도·신뢰도·향상도 식 다시 보기' },
        { subject: 2, type: 'short', q: '제1사분위수가 20, 제3사분위수가 50일 때 사분위수 범위(IQR)는?', ans: ['30'], e: '50 - 20 = 30' }
      ]
    },
    prompt: '아래 빅데이터분석기사 CBT 문제들을 이 JSON 형식으로 바꿔 줘. 설명 없이 JSON만 출력해.\n' +
      '- title: 시험 이름(예: 2026년 필기)\n- subject: 과목 번호 1~4 (1 빅데이터 분석 기획, 2 빅데이터 탐색, 3 빅데이터 모델링, 4 빅데이터 결과해석)\n' +
      '- q: 문제, o: 보기 배열, a: 정답 번호(1부터), my: 내가 고른 번호(모르면 생략), e: 해설, code: 코드가 있으면 코드만 따로\n' +
      '- 보기가 없는 문제는 type: "short", ans: 인정 답 배열'
  },
  searchHint: '예: PCA, SVM',
  other: { name: '정처기', path: '../' }
};
