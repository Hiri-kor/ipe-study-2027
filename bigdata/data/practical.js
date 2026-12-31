IPE.add({
  id: 'p', no: 0, kind: 'practical', title: '빅데이터 분석 실무 (실기)',
  desc: '작업형 3시간. 제1유형 데이터 처리, 제2유형 모형 만들기, 제3유형 통계 검정. 데이터를 받아 Colab 등에서 풀고 답을 넣으면 채점',
  majors: [
  // ============================================================ 1. 실기 안내
  { no: 1, title: '실기 시험 안내', subs: [
    { no: 1, title: '시험 안내와 풀이 환경', topics: ['시험 구성과 배점', '풀이 환경', '시간 배분과 순서', '자주 하는 실수', '공식 실기 항목과 이 사이트'],
      lead: '실기는 데이터를 직접 다루는 작업형입니다. 유형별 배점과 풀이 환경, 자주 틀리는 점을 먼저 보고 연습 문제로 넘어가세요.',
      html: R`
<h2>시험 구성과 배점</h2>
<table>
<tr><th>유형</th><th>문제 수 · 배점</th><th>하는 일</th><th>답하는 방법</th></tr>
<tr><td><b>제1유형</b> 데이터 처리</td><td>3문제 · 각 10점</td><td>읽기, 결측값·이상값 처리, 변환, 집계, 날짜</td><td>계산한 값 하나를 답칸에 입력</td></tr>
<tr><td><b>제2유형</b> 모형 만들기</td><td>1문제 · 40점</td><td>전처리 → 학습 → 검증 → 평가 데이터 예측</td><td>예측 결과를 정해진 이름의 CSV 파일로 저장</td></tr>
<tr><td><b>제3유형</b> 통계 검정</td><td>2문제 · 각 15점</td><td>t검정, 카이제곱, 분산분석, 회귀, 로지스틱 회귀</td><td>한 문제에 소문항 여러 개, 값마다 입력</td></tr>
</table>
<ul>
<li>시험 시간은 3시간이고, 100점 만점에 <b>60점 이상</b>이면 합격입니다. 컴퓨터로 보는 시험(CBT)입니다.</li>
<li>유형 이름(제1·2·3유형)은 데이터자격검정의 공식 체험환경에서 확인했고, 문제 수와 배점은 한국데이터산업진흥원 자료를 옮긴 출판사 공지를 따랐습니다. 회차 공고에서 다시 확인하세요.</li>
<li>제2유형은 제출한 예측 파일을 평가지표(ROC-AUC, F1, RMSE 등)로 채점합니다. 그래서 이 사이트에서는 정답 파일과 체크리스트로 스스로 채점합니다.</li>
</ul>

<h2>풀이 환경</h2>
<p>시험은 웹 화면의 코드 편집기에서 Python(또는 R)으로 풉니다. 데이터자격검정 누리집에서 연결되는 <b>체험환경</b>에서 미리 써 보는 것이 가장 정확합니다.</p>
<ul>
<li>코드를 한 번에 실행하고 출력만 보여 주는 방식이라, 값을 보려면 <code>print()</code>로 출력합니다. 노트북처럼 마지막 줄의 값이 저절로 나오지 않습니다.</li>
<li>함수 이름이나 인자가 기억나지 않으면 <code>dir(pd)</code>, <code>help(pd.DataFrame.fillna)</code>로 찾아봅니다. 인터넷 검색은 할 수 없다고 생각하고 준비하세요.</li>
<li>이 사이트의 문제는 데이터를 내려받거나 <b>Colab용 코드 복사</b>로 읽는 코드를 복사해, Google Colab이나 내 컴퓨터의 Python에서 풉니다. 파일이 하나면 <code>df</code>, 여러 개면 파일 이름(<code>churn_train</code> 등)으로 읽습니다.</li>
</ul>
[[code]]
import pandas as pd
df = pd.read_csv('https://gisa-note.web.app/bigdata/files/shop.csv')
print(df.head())      # 앞 5행
print(df.info())      # 열 이름, 자료형, 결측이 아닌 값의 수
print(df.describe())  # 숫자 열의 요약 통계
[[/code]]

<h2>시간 배분과 순서</h2>
<table>
<tr><th>순서</th><th>시간(예)</th><th>이유</th></tr>
<tr><td>1. 제1유형 3문제</td><td>30분</td><td>짧고 점수가 확실합니다. 먼저 끝내 마음을 놓습니다.</td></tr>
<tr><td>2. 제3유형 2문제</td><td>40분</td><td>함수 이름만 알면 바로 풀립니다. 소문항마다 반올림 지시를 확인합니다.</td></tr>
<tr><td>3. 제2유형</td><td>60분</td><td>먼저 <b>돌아가는 단순한 모형으로 제출 파일을 만든 뒤</b> 시간이 남으면 성능을 올립니다.</td></tr>
<tr><td>4. 검토</td><td>남은 시간</td><td>제출 파일 이름·열 이름·행 수, 답칸의 반올림 자릿수를 다시 봅니다.</td></tr>
</table>

<div class="memo"><strong>외우기</strong>제1유형 3문제 × 10점, 제2유형 40점, 제3유형 2문제 × 15점. 60점이면 합격이므로 제2유형을 <b>파일까지 제출</b>하는 것이 가장 중요합니다. 저장은 <code>to_csv('result.csv', index=False)</code>.</div>

<h2>자주 하는 실수</h2>
<table>
<tr><th>실수</th><th>바로잡기</th></tr>
<tr><td>표준편차의 기준이 다름</td><td>pandas <code>.std()</code>는 표본표준편차(n−1로 나눔), numpy <code>np.std()</code>는 모표준편차(n으로 나눔)가 기본입니다. 문제가 어느 쪽인지 봅니다.</td></tr>
<tr><td>반올림 자릿수</td><td>"소수 셋째 자리에서 반올림해 둘째 자리까지"는 <code>round(x, 2)</code>. 계산 중간에는 반올림하지 않습니다.</td></tr>
<tr><td>결측값을 빼고 셀지 넣고 셀지</td><td><code>mean()</code>·<code>sum()</code>은 결측을 빼고 계산하고, <code>len()</code>·<code>shape</code>는 결측 행도 셉니다. <code>count()</code>는 결측을 뺀 개수입니다.</td></tr>
<tr><td>사분위수 계산</td><td><code>quantile(0.25)</code>(선형 보간)을 기본으로 씁니다. 이상값은 Q1 − 1.5·IQR 미만 또는 Q3 + 1.5·IQR 초과입니다.</td></tr>
<tr><td>학습·평가 데이터의 열이 다름</td><td>원-핫 인코딩은 두 데이터를 합친 뒤 하거나, 평가 데이터의 열을 학습 데이터에 맞춥니다.</td></tr>
<tr><td>평가 데이터의 행을 지움</td><td>평가 데이터는 결측이 있어도 지우지 않고 채웁니다. 제출한 행 수가 다르면 채점할 수 없습니다.</td></tr>
<tr><td>제출 파일에 인덱스가 붙음</td><td><code>to_csv('result.csv', index=False)</code>로 저장합니다.</td></tr>
<tr><td>검정 결과를 반대로 씀</td><td>p-value &lt; 유의수준이면 귀무가설 <b>기각</b>, 아니면 <b>채택</b>(기각하지 못함)입니다.</td></tr>
</table>

<h2>공식 실기 항목과 이 사이트</h2>
<p>출제기준의 실기 과목은 "빅데이터 분석 실무"이고, 주요항목과 세부항목은 아래와 같습니다. 오른쪽은 이 사이트에서 연습하는 곳입니다.</p>
<table>
<tr><th>주요항목</th><th>세부항목</th><th>연습하는 곳</th></tr>
<tr><td>데이터 수집 작업</td><td>데이터 수집하기</td><td><a href="#/p/p-2-1">제1유형</a></td></tr>
<tr><td>데이터 전처리 작업</td><td>데이터 정제하기, 데이터 변환하기</td><td><a href="#/p/p-2-1">제1유형</a>, <a href="#/p/p-3-1">제2유형</a></td></tr>
<tr><td>데이터 탐색 작업</td><td>기초통계 산출하기, 데이터 분포 분석하기, 변수간 관계 확인하기</td><td><a href="#/p/p-2-1">제1유형</a>, <a href="#/p/p-4-1">제3유형</a></td></tr>
<tr><td>데이터 모형 구축 작업</td><td>분석모형 선택하기, 분석모형 구축하기</td><td><a href="#/p/p-3-1">제2유형</a>, <a href="#/p/p-4-1">제3유형</a></td></tr>
<tr><td>데이터 모형 평가 작업</td><td>구축된 모형 평가하기, 분석결과 활용하기</td><td><a href="#/p/p-3-1">제2유형</a>, <a href="#/p/p-4-1">제3유형</a></td></tr>
</table>
<p>연습 데이터는 모두 이 사이트가 고정된 난수로 만든 가상 데이터입니다. 실제 기관이나 사람의 자료가 아닙니다.</p>
`,
      quiz: [] }
  ]},
  // ============================================================ 2. 제1유형
  { no: 2, title: '제1유형', subs: [
    { no: 1, title: '데이터 처리', topics: ['데이터 읽기와 확인', '결측값과 이상값', '변환과 파생 변수', '집계와 정렬', '날짜 다루기'],
      lead: 'pandas로 데이터를 읽고 정리해 값 하나를 구하는 유형입니다. 자주 쓰는 함수를 묶어 두고, 문제에서 바로 써 보세요.',
      html: R`
<h2>데이터 읽기와 확인</h2>
[[code]]
import pandas as pd
df = pd.read_csv('shop.csv')
df.shape            # (행 수, 열 수)
df.dtypes           # 열마다 자료형
df.isna().sum()     # 열마다 결측값 개수
df['region'].value_counts()   # 범주별 개수(많은 순)
df['region'].unique()         # 서로 다른 값
df.isna().mean()              # 열마다 결측 비율
# 두 표 합치기(열 이름이 같으면 on, 다르면 left_on·right_on)
library.merge(members, on='member_id')               # inner: 두 표에 다 있는 키만
library.merge(members, on='member_id', how='left')   # left: 왼쪽은 모두, 짝이 없으면 결측
pd.concat([a, b])                                    # 같은 열의 표를 아래로 잇기
[[/code]]
<p>파일이 두 개인 문제는 Colab용 코드가 파일 이름으로 변수를 만듭니다(<code>library.csv</code> → <code>library</code>). 평균을 "회원마다" 구하라면 회원 표를 왼쪽에 두고 left 조인해야 대출이 없는 회원도 들어갑니다.</p>
<p>조건으로 행 고르기는 <code>df[df['region'] == 'Seoul']</code>, 여러 조건은 <code>&amp;</code>(그리고)·<code>|</code>(또는)와 괄호로 묶습니다. 열까지 고르려면 <code>df.loc[조건, '열']</code>을 씁니다.</p>

<h2>결측값과 이상값</h2>
<table>
<tr><th>할 일</th><th>코드</th></tr>
<tr><td>결측 행 지우기</td><td><code>df.dropna(subset=['age'])</code></td></tr>
<tr><td>값으로 채우기</td><td><code>df['rating'].fillna(df['rating'].median())</code></td></tr>
<tr><td>그룹 평균으로 채우기</td><td><code>df['science'].fillna(df.groupby('class')['science'].transform('mean'))</code></td></tr>
<tr><td>앞의 값으로 채우기</td><td><code>s.ffill()</code> (예전 <code>fillna(method='ffill')</code>)</td></tr>
<tr><td>앞뒤 값 사이로 채우기</td><td><code>s.interpolate()</code> (선형 보간: 20, 결측, 30이면 25. 먼저 날짜 순으로 정렬)</td></tr>
<tr><td>IQR 이상값</td><td>Q1 = <code>quantile(0.25)</code>, Q3 = <code>quantile(0.75)</code>, IQR = Q3 − Q1, 범위 밖이면 이상값</td></tr>
<tr><td>표준화 점수</td><td>z = (x − 평균) / 표준편차, |z|가 크면(예: 3 이상) 이상값으로 봄</td></tr>
<tr><td>경계값으로 바꾸기</td><td><code>s.clip(s.quantile(0.05), s.quantile(0.95))</code></td></tr>
<tr><td>결측이 있는 행 모두 지우기</td><td><code>df.dropna()</code> (열마다 결측이 다른 행에 있으면 많이 줄어듦)</td></tr>
</table>
<div class="trap"><strong>채우기 전에 무엇을 기준으로 하는지</strong>"중앙값으로 채운 뒤"는 채우기 전 데이터의 중앙값입니다. 이상값을 먼저 지우라는 지시가 있으면 지운 뒤의 값으로 계산합니다.</div>

<h2>변환과 파생 변수</h2>
[[code]]
df['sales'] = df['price'] * df['qty']                    # 새 열
df['grade'] = df['math'].apply(lambda x: 'A' if x >= 90 else 'B')
df['age_band'] = pd.cut(df['age'], bins=[0, 29, 39, 49, 200], labels=['20s', '30s', '40s', '50+'])
# 최솟값-최댓값 정규화(0~1)
x = df['study_hours']
df['mm'] = (x - x.min()) / (x.max() - x.min())
# 표준화(표본표준편차)
df['z'] = (x - x.mean()) / x.std()
# 그 밖에 자주 쓰는 것
df['rating'].fillna(df['rating'].mode()[0])               # 최빈값으로 채우기(mode()는 Series라 [0])
np.log1p(df['price']).skew()     # 로그 변환 뒤 왜도(import numpy as np 필요, 첨도는 kurt())
df.drop_duplicates(subset=['member_id', 'title'])          # 지정한 열이 같은 행은 처음 것만
df['title'].str.split().str.len()                          # 단어 수(str.len()만 쓰면 글자 수)
df['address'].str.split('-').str[0]                        # 'Seoul-Mapo' → 'Seoul'
df['title'].str.split().str[-1]                            # 마지막 단어
df['points'].str.replace(',', '').str.replace('P', '').astype(float)   # '1,250P' → 1250.0

pd.to_datetime(df['order_date']).dt.quarter                # 분기(dt.month, dt.dayofweek도 같은 방식)
pd.qcut(df['math'], 4, labels=False)                       # 개수가 비슷한 4구간(pd.cut은 경계로 나눔)
df.groupby('class')['math'].rank(method='min', ascending=False)   # 반 안의 순위, 동점은 같은 순위
df.pivot_table(index='region', columns='category', values='price', aggfunc='mean')
df.melt(id_vars=['student_id'], value_vars=['math', 'english'], var_name='subject', value_name='score')   # 옆으로 펼친 열을 아래로 내리기
[[/code]]
<p>scikit-learn의 <code>MinMaxScaler</code>·<code>StandardScaler</code>도 같은 일을 합니다. 다만 <code>StandardScaler</code>는 모표준편차(n으로 나눔)를 쓰므로 pandas <code>std()</code>로 구한 값과 조금 다릅니다.</p>

<h2>집계와 정렬</h2>
[[code]]
df.groupby('region')['price'].mean()                       # 그룹별 평균
df.groupby(['region', 'category'])['sales'].sum()          # 두 기준
df.groupby('class')['math'].agg(['mean', 'std', 'count'])  # 여러 통계
df.sort_values('price', ascending=False).head(10)          # 큰 순서로 10개
df.nlargest(10, 'total')                                   # 같은 일
s.idxmax()   # 가장 큰 값의 인덱스(그룹 이름)
df.iloc[:int(len(df) * 0.7)]                               # 행 순서대로 앞 70%
# 상위 10개를 10번째로 큰 값으로 바꾸기
d = df.sort_values('price', ascending=False).reset_index(drop=True)
d.loc[:9, 'price'] = d.loc[9, 'price']
[[/code]]
<p><code>loc[:9]</code>는 끝 번호를 포함해 10개, <code>iloc[:9]</code>는 끝을 빼고 9개입니다. 정렬한 뒤 <code>reset_index(drop=True)</code>를 해야 번호가 0부터 새로 매겨집니다.</p>
<p><code>sort_values</code>는 같은 값이 있을 때 순서가 문제의 기준과 다를 수 있으므로, 순위가 경계에서 겹치지 않는지 한 번 확인합니다.</p>

<div class="memo"><strong>외우기</strong><code>.std()</code>·<code>.var()</code>는 pandas가 n − 1, numpy가 n으로 나눔 · 위에서 k개 <code>nlargest(k, 열)</code> · 범주별 수 <code>value_counts()</code> · 집단별 평균 <code>groupby(열)[값].mean()</code> · 집단 평균을 행마다 <code>transform('mean')</code></div>

<h2>날짜 다루기</h2>
[[code]]
df['order_date'] = pd.to_datetime(df['order_date'])
d = df['order_date'].dt
d.year, d.month, d.day, d.hour
d.day_of_week            # 월요일 0 ~ 일요일 6 (예전 이름 dayofweek)
d.day_name()             # 'Monday' ...
df.set_index('order_date').resample('MS')['qty'].sum()   # 월별 합계
s.rolling(7).mean()      # 7개씩 이동평균(처음 6개는 결측)
(df['end'] - df['start']).dt.days                       # 날짜 차이(일)
df.sort_values(['id', 'date']).groupby('id')['date'].diff().dt.days   # 묶음 안에서 바로 앞 날짜와의 간격(첫 행은 결측)
[[/code]]
`,
      quiz: [
        { type: 'task', q: '<code>region</code>이 <code>Seoul</code>인 주문의 <code>price</code> 평균을 구하시오. (소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['shop.csv'],
          parts: [{ q: 'price 평균', kind: 'num', ans: ['55296.42'], tol: 0.01 }],
          model: R`print(round(df[df['region'] == 'Seoul']['price'].mean(), 2))`,
          e: 'df[&#39;region&#39;] == &#39;Seoul&#39;로 참인 행만 고르고, 그 행의 price 열에 mean()을 씁니다. 반올림은 평균을 구한 뒤 마지막에 한 번만 round(값, 2)로 합니다.' },
        { type: 'task', q: '<code>discount</code>(할인율, %)의 결측값을 0으로 채우고 매출액 = <code>price</code> × <code>qty</code> × (1 − <code>discount</code>/100)을 만드시오. 카테고리(<code>category</code>)별 매출액 합계가 <b>두 번째로 큰</b> 카테고리 이름은?', files: ['shop.csv'],
          parts: [{ q: '카테고리 이름', kind: 'text', ans: ['Fashion'] }],
          model: R`df['discount'] = df['discount'].fillna(0)
df['sales'] = df['price'] * df['qty'] * (1 - df['discount'] / 100)
s = df.groupby('category')['sales'].sum().sort_values(ascending=False)
print(s.index[1])`,
          e: '그룹 합계를 큰 순서로 정렬하면 두 번째 인덱스가 답입니다. 결측을 채우지 않으면 그 행의 매출액이 결측이 되어 합계에서 빠집니다.' },
        { type: 'task', q: '<code>age</code>의 결측값을 뺀 값에서 IQR 방식(Q1 − 1.5×IQR 미만 또는 Q3 + 1.5×IQR 초과)으로 찾은 이상값의 개수는?', files: ['shop.csv'],
          parts: [{ q: '이상값 개수', kind: 'num', ans: ['8'] }],
          model: R`a = df['age'].dropna()
q1, q3 = a.quantile(0.25), a.quantile(0.75)
iqr = q3 - q1
print(((a < q1 - 1.5 * iqr) | (a > q3 + 1.5 * iqr)).sum())`,
          e: '입력 오류로 들어간 999 같은 값이 이상값으로 잡힙니다. 사분위수는 quantile의 기본(선형 보간)을 씁니다. 여기서는 Q1이 31, Q3이 46이라 8.5보다 작거나 68.5보다 큰 값이 해당하며, 71~75세 4건과 999로 적힌 4건을 합쳐 8개입니다.' },
        { type: 'task', q: '<code>rating</code>의 결측값을 rating의 중앙값으로 채웠다. 채우기 전 표본표준편차 − 채운 뒤 표본표준편차는? (소수 넷째 자리에서 반올림해 셋째 자리까지)', files: ['shop.csv'],
          parts: [{ q: '표준편차의 차이', kind: 'num', ans: ['0.054'], tol: 0.001 }],
          model: R`before = df['rating'].std()
after = df['rating'].fillna(df['rating'].median()).std()
print(round(before - after, 3))`,
          e: '같은 값(중앙값)을 여러 개 채우면 값이 가운데로 몰려 표준편차가 줄어듭니다. 채우기 전 값은 결측을 뺀 표준편차이고, 중앙값은 채우기 전 데이터로 구합니다. 결측 119개를 중앙값 4로 채우면 표준편차가 0.885에서 0.831로 줄어듭니다.' },
        { type: 'task', q: '<code>order_date</code>로 월을 뽑았을 때 주문 건수가 가장 많은 월은? (1~12의 숫자)', files: ['shop.csv'],
          parts: [{ q: '월', kind: 'num', ans: ['10'] }],
          model: R`d = pd.to_datetime(df['order_date'])
print(d.dt.month.value_counts().idxmax())`,
          e: 'to_datetime으로 바꾼 뒤 dt.month로 월을 뽑고, value_counts의 idxmax로 가장 많은 값을 찾습니다. 10월이 93건으로 가장 많고 3월이 92건으로 그다음입니다. max()를 쓰면 월이 아니라 건수가 나옵니다.' },
        { type: 'task', q: '주말(토요일·일요일)에 들어온 주문의 <code>qty</code> 합계는?', files: ['shop.csv'],
          parts: [{ q: 'qty 합계', kind: 'num', ans: ['561'] }],
          model: R`d = pd.to_datetime(df['order_date'])
print(df.loc[d.dt.day_of_week >= 5, 'qty'].sum())`,
          e: 'dt.day_of_week는 월요일 0부터 일요일 6까지의 번호라 5 이상이 토요일·일요일입니다. 날짜가 글자로 저장되어 있으면 먼저 pd.to_datetime으로 바꿔야 .dt를 쓸 수 있습니다.' },
        { type: 'task', q: '<code>price</code>가 상위 10%(0.9 분위수 이상)인 주문 중 <code>member</code>가 Y인 주문의 비율은? (소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['shop.csv'],
          parts: [{ q: '비율', kind: 'num', ans: ['0.43'], tol: 0.01 }],
          model: R`top = df[df['price'] >= df['price'].quantile(0.9)]
print(round((top['member'] == 'Y').mean(), 2))`,
          e: '먼저 상위 10%만 고른 다음 <code>member == \'Y\'</code>의 평균을 구합니다. 참은 1, 거짓은 0으로 계산되므로 참·거짓의 평균이 곧 참인 비율입니다.' },
        { type: 'task', q: '<code>age</code>가 100 이상인 값은 입력 오류다. 이 값을 결측으로 바꾼 뒤, age의 결측값을 성별(<code>gender</code>)별 age 평균으로 채우시오. age 전체 평균은? (소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['shop.csv'],
          parts: [{ q: 'age 평균', kind: 'num', ans: ['38.07'], tol: 0.01 }],
          model: R`df.loc[df['age'] >= 100, 'age'] = None
df['age'] = df['age'].fillna(df.groupby('gender')['age'].transform('mean'))
print(round(df['age'].mean(), 2))`,
          e: '오류 값을 먼저 결측으로 바꿔야 그룹 평균이 오류 값에 끌려가지 않습니다. transform은 원래 행 수 그대로 그룹 값을 돌려줍니다.' },
        { type: 'task', q: '지역(<code>region</code>)별 <code>price</code>의 표본표준편차가 가장 큰 지역은?', files: ['shop.csv'],
          parts: [{ q: '지역 이름', kind: 'text', ans: ['Daejeon'] }],
          model: R`print(df.groupby('region')['price'].std().idxmax())`,
          e: 'pandas의 std()는 기본으로 n − 1로 나누는 표본표준편차(ddof=1)입니다. groupby로 지역별 값을 구한 뒤 idxmax()로 가장 큰 값의 지역 이름을 꺼냅니다. NumPy의 np.std는 기본이 n으로 나누는 값이라 다릅니다.' },
        { type: 'task', q: '<code>delivery_days</code>가 전체 평균보다 큰 주문의 <code>rating</code> 평균은? (rating 결측은 빼고, 소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['shop.csv'],
          parts: [{ q: 'rating 평균', kind: 'num', ans: ['3.49'], tol: 0.01 }],
          model: R`late = df[df['delivery_days'] > df['delivery_days'].mean()]
print(round(late['rating'].mean(), 2))`,
          e: '먼저 전체 delivery_days 평균을 구해 그보다 큰 주문만 고른 뒤 rating 평균을 냅니다. pandas의 mean()은 결측(NaN)을 자동으로 빼고 계산하므로 따로 지우지 않아도 됩니다.' },
        { type: 'task', q: '<code>math</code>를 표준화(z = (x − 평균) / 표본표준편차)했을 때 z가 1.5 이상인 학생 수는?', files: ['students.csv'],
          parts: [{ q: '학생 수', kind: 'num', ans: ['29'] }],
          model: R`z = (df['math'] - df['math'].mean()) / df['math'].std()
print((z >= 1.5).sum())`,
          e: 'StandardScaler는 모표준편차를 써서 경계 근처 값의 판단이 달라질 수 있습니다. 문제의 정의대로 계산합니다. 평균 66.52에 표준편차 13.30의 1.5배를 더한 약 86.47점 이상인 학생을 세는 것과 같습니다.' },
        { type: 'task', q: '반(<code>class</code>)별 <code>math</code> 평균 중 가장 높은 반의 평균과 가장 낮은 반의 평균의 차이는? (소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['students.csv'],
          parts: [{ q: '평균의 차이', kind: 'num', ans: ['6.94'], tol: 0.01 }],
          model: R`m = df.groupby('class')['math'].mean()
print(round(m.max() - m.min(), 2))`,
          e: 'groupby로 반별 math 평균을 구하면 반 이름이 인덱스인 Series가 됩니다. 그 Series의 max()에서 min()을 빼면 가장 높은 반과 가장 낮은 반의 평균 차이입니다.' },
        { type: 'task', q: '<code>science</code>의 결측값을 반(<code>class</code>)별 science 평균으로 채운 뒤 science 전체 평균은? (소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['students.csv'],
          parts: [{ q: 'science 평균', kind: 'num', ans: ['58.77'], tol: 0.01 }],
          model: R`df['science'] = df['science'].fillna(df.groupby('class')['science'].transform('mean'))
print(round(df['science'].mean(), 2))`,
          e: 'groupby(...).transform("mean")은 행마다 그 반의 평균을 돌려주므로 fillna에 바로 넣을 수 있습니다.' },
        { type: 'task', q: '<code>absences</code>(결석 일수)에서 IQR 방식으로 찾은 이상값인 학생 수는?', files: ['students.csv'],
          parts: [{ q: '학생 수', kind: 'num', ans: ['8'] }],
          model: R`a = df['absences']
q1, q3 = a.quantile(0.25), a.quantile(0.75)
iqr = q3 - q1
print(((a < q1 - 1.5 * iqr) | (a > q3 + 1.5 * iqr)).sum())`,
          e: 'IQR = Q3 − Q1이고, Q1 − 1.5 × IQR보다 작거나 Q3 + 1.5 × IQR보다 큰 값을 이상값으로 봅니다. 결석 일수처럼 오른쪽으로 치우친 데이터는 위쪽 이상값이 주로 나옵니다. 여기서는 Q1이 1, Q3이 3이라 6일을 넘으면 이상값이고, 15일 이상 결석한 8명이 해당합니다.' },
        { type: 'task', q: '<code>science</code>가 결측인 학생을 뺀 뒤 math + english + science 합계가 큰 순서로 5명을 고르시오. 이 5명의 <code>study_hours</code> 평균은? (소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['students.csv'],
          parts: [{ q: 'study_hours 평균', kind: 'num', ans: ['5.14'], tol: 0.01 }],
          model: R`d = df.dropna(subset=['science']).copy()
d['total'] = d['math'] + d['english'] + d['science']
print(round(d.nlargest(5, 'total')['study_hours'].mean(), 2))`,
          e: 'nlargest(5, 열)은 sort_values(ascending=False).head(5)와 같습니다. 순위를 자를 때는 5위와 6위의 값이 같지 않은지 확인합니다(이 데이터는 256과 253).' },
        { type: 'task', q: '<code>study_hours</code>를 최솟값-최댓값 정규화(0~1)했을 때 0.6 이상인 학생 중 <code>club</code>이 Y인 학생 수는?', files: ['students.csv'],
          parts: [{ q: '학생 수', kind: 'num', ans: ['10'] }],
          model: R`x = df['study_hours']
mm = (x - x.min()) / (x.max() - x.min())
print(((mm >= 0.6) & (df['club'] == 'Y')).sum())`,
          e: '두 조건은 &로 묶고 각각 괄호로 감쌉니다. 정규화 값이 경계에 딱 걸리면 소수 계산 오차로 결과가 달라질 수 있으니, 연습할 때 경계 근처 값을 한 번 확인해 보세요.' },
        { type: 'task', q: '측정소(<code>station</code>)마다 날짜 순으로 <code>pm10</code>의 결측값을 바로 앞 날짜의 값으로 채우시오. North 측정소의 월별 pm10 평균 중 가장 큰 값은? (소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['air.csv'],
          parts: [{ q: '월평균 최댓값', kind: 'num', ans: ['74.48'], tol: 0.01 }],
          model: R`df['date'] = pd.to_datetime(df['date'])
df = df.sort_values(['station', 'date'])
df['pm10'] = df.groupby('station')['pm10'].ffill()
n = df[df['station'] == 'North']
print(round(n.groupby(n['date'].dt.month)['pm10'].mean().max(), 2))`,
          e: '두 측정소가 섞여 있으므로 측정소별로 ffill해야 다른 측정소의 값이 들어오지 않습니다. ffill은 위의 값을 아래로 채우므로 먼저 날짜 순으로 정렬하고, 채운 뒤에 North만 골라 월별 평균을 냅니다.' },
        { type: 'task', q: '<code>pm25</code>가 35를 넘은 날(결측 제외)의 수를 측정소별로 셀 때, North의 날 수 − South의 날 수는?', files: ['air.csv'],
          parts: [{ q: '날 수의 차이', kind: 'num', ans: ['25'] }],
          model: R`c = df[df['pm25'] > 35].groupby('station').size()
print(c['North'] - c['South'])`,
          e: '결측(NaN)은 35와 비교하면 거짓이 되어 따로 지우지 않아도 빠집니다. 남은 행을 station으로 묶어 size()로 날 수를 세고 North에서 South를 뺍니다.' },
        { type: 'task', q: '월로 계절을 만드시오(3~5월 봄, 6~8월 여름, 9~11월 가을, 12~2월 겨울). 두 측정소를 합쳐 계절별 <code>pm10</code> 평균(결측 제외)이 가장 높은 계절의 평균은? (소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['air.csv'],
          parts: [{ q: '가장 높은 계절 평균', kind: 'num', ans: ['63.87'], tol: 0.01 }],
          model: R`m = pd.to_datetime(df['date']).dt.month
season = m.map({3: '봄', 4: '봄', 5: '봄', 6: '여름', 7: '여름', 8: '여름',
                9: '가을', 10: '가을', 11: '가을', 12: '겨울', 1: '겨울', 2: '겨울'})
print(round(df.groupby(season)['pm10'].mean().max(), 2))`,
          e: 'map에 딕셔너리를 주면 값을 바꿔 줍니다. groupby에는 열 이름 대신 같은 길이의 Series를 줄 수 있습니다.' },
        { type: 'task', q: 'North 측정소의 <code>temp</code>를 날짜 순으로 놓고 7일 이동평균(그날 포함 앞의 7일, <code>rolling(7)</code>)을 구했을 때 가장 큰 값은? (소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['air.csv'],
          parts: [{ q: '이동평균 최댓값', kind: 'num', ans: ['28.87'], tol: 0.01 }],
          model: R`n = df[df['station'] == 'North'].sort_values('date')
print(round(n['temp'].rolling(7).mean().max(), 2))`,
          e: 'rolling(7)은 처음 6개가 결측이고, max()는 결측을 빼고 계산합니다. 측정소를 먼저 고르고 날짜로 정렬해야 이어지는 7일의 평균이 됩니다.' },
        { type: 'task', q: '<code>discount</code>(할인율, %)가 결측인 주문을 빼고, 카테고리(<code>category</code>)별로 할인을 받은(<code>discount</code>가 0보다 큰) 주문의 비율을 구하시오. 가장 높은 비율은? (소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['shop.csv'],
          parts: [{ q: '가장 높은 비율', kind: 'num', ans: ['0.63'], tol: 0.01 }],
          model: R`d = df.dropna(subset=['discount'])
print(round((d['discount'] > 0).groupby(d['category']).mean().max(), 2))`,
          e: '참·거짓의 평균은 참인 비율입니다. 결측을 빼지 않으면 결측이 0보다 크지 않은 것(거짓)으로 세어져 비율이 실제보다 낮아집니다.' },
        { type: 'task', q: '매출액 = <code>price</code> × <code>qty</code>로 월별 매출액 합계를 구하고, 전월 대비 증가율을 계산하시오. 증가율이 가장 큰 달은? (1~12의 숫자)', files: ['shop.csv'],
          parts: [{ q: '월(숫자만)', kind: 'num', ans: ['2'] }],
          model: R`month = pd.to_datetime(df['order_date']).dt.month
s = (df['price'] * df['qty']).groupby(month).sum()
print(s.pct_change().idxmax())`,
          e: 'pct_change()는 (이번 값 − 앞 값) / 앞 값을 계산합니다. 첫 달은 앞 달이 없어 결측이고 idxmax()가 알아서 건너뜁니다.' },
        { type: 'task', q: '지역(<code>region</code>)과 카테고리(<code>category</code>)의 조합마다 매출액(<code>price</code> × <code>qty</code>) 합계를 구할 때, 가장 큰 조합의 매출액 합계는? (정수)', files: ['shop.csv'],
          parts: [{ q: '매출액 합계', kind: 'num', ans: ['16480900'] }],
          model: R`df['amount'] = df['price'] * df['qty']
print(df.groupby(['region', 'category'])['amount'].sum().max())`,
          e: 'groupby에 열 이름을 목록으로 주면 조합마다 묶습니다. 어느 조합인지 알고 싶으면 max() 대신 idxmax()를 씁니다.' },
        { type: 'task', q: '<code>age</code>가 결측이거나 100 이상인 주문을 빼고 연령대(10대, 20대 … 10년 단위)를 만드시오. 주문이 50건 이상인 연령대 가운데 <code>qty</code> 평균이 가장 높은 연령대의 평균은? (소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['shop.csv'],
          parts: [{ q: '가장 높은 qty 평균', kind: 'num', ans: ['2.07'], tol: 0.01 }],
          model: R`d = df[df['age'] < 100]
g = d.groupby(d['age'] // 10 * 10)['qty'].agg(['mean', 'count'])
print(round(g.loc[g['count'] >= 50, 'mean'].max(), 2))`,
          e: '나이를 10으로 나눈 몫에 10을 곱하면 연령대가 됩니다. 결측은 100보다 작다는 비교가 거짓이라 함께 빠집니다. 건수가 적은 연령대는 평균이 흔들리므로 조건을 자주 겁니다.' },
        { type: 'task', q: '반(<code>class</code>)마다 <code>math</code> 점수가 가장 높은 학생(동점이면 모두)을 뽑을 때, 뽑힌 학생들의 <code>english</code> 평균은? (소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['students.csv'],
          parts: [{ q: 'english 평균', kind: 'num', ans: ['64.5'], tol: 0.01 }],
          model: R`top = df.groupby('class')['math'].transform('max')
print(round(df.loc[df['math'] == top, 'english'].mean(), 2))`,
          e: 'transform(\'max\')는 원래 행 수를 그대로 두고 자기 반의 최댓값을 붙여 주어, 동점인 학생도 모두 뽑을 수 있습니다. idxmax()는 반마다 한 명만 돌려줍니다.' },
        { type: 'task', q: '<code>math</code>가 상위 25%(0.75 분위수 이상)인 학생과 하위 25%(0.25 분위수 이하)인 학생의 <code>study_hours</code> 평균 차이(상위 − 하위)는? (소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['students.csv'],
          parts: [{ q: '평균 차이', kind: 'num', ans: ['2.01'], tol: 0.01 }],
          model: R`hi, lo = df['math'].quantile(0.75), df['math'].quantile(0.25)
a = df.loc[df['math'] >= hi, 'study_hours'].mean()
b = df.loc[df['math'] <= lo, 'study_hours'].mean()
print(round(a - b, 2))`,
          e: '문제에 적힌 이상·이하를 그대로 옮기는 것이 중요합니다. 분위수와 점수가 같은 학생이 있으면 등호를 빠뜨렸을 때 답이 달라집니다.' },
        { type: 'task', q: '<code>sleep_hours</code>를 6시간 이하, 6시간 초과 7시간 이하, 7시간 초과 8시간 이하, 8시간 초과의 네 구간으로 나누시오. 구간별 <code>english</code> 평균 중 가장 높은 값은? (소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['students.csv'],
          parts: [{ q: '가장 높은 english 평균', kind: 'num', ans: ['63.48'], tol: 0.01 }],
          model: R`g = pd.cut(df['sleep_hours'], bins=[0, 6, 7, 8, 24])
print(round(df.groupby(g, observed=True)['english'].mean().max(), 2))`,
          e: 'pd.cut은 기본으로 구간의 오른쪽 끝을 포함합니다(6 초과 7 이하). 왼쪽 끝을 포함하는 이상·미만 구간이라면 right=False를 줍니다.' },
        { type: 'task', q: '같은 날짜의 두 측정소(<code>station</code>) <code>pm10</code> 차이의 절댓값을 구할 때, 가장 큰 차이는? (한쪽이라도 결측인 날은 빼고, 소수 첫째 자리까지)', files: ['air.csv'],
          parts: [{ q: '가장 큰 차이', kind: 'num', ans: ['43.5'], tol: 0.01 }],
          model: R`w = df.pivot(index='date', columns='station', values='pm10')
print(round((w['North'] - w['South']).abs().max(), 1))`,
          e: 'pivot으로 측정소를 열로 펼치면 같은 날짜의 값을 바로 뺄 수 있습니다. 한쪽이 결측이면 뺄셈 결과도 결측이 되어 max()에서 빠집니다.' },
        { type: 'task', q: 'South 측정소에서 <code>pm10</code>이 결측인 날을 빼고 구한 <code>pm10</code>과 <code>temp</code>의 피어슨 상관계수는? (소수 넷째 자리에서 반올림해 셋째 자리까지)', files: ['air.csv'],
          parts: [{ q: '상관계수', kind: 'num', ans: ['-0.645'], tol: 0.001 }],
          model: R`s = df[df['station'] == 'South'].dropna(subset=['pm10'])
print(round(s['pm10'].corr(s['temp']), 3))`,
          e: 'Series의 corr()은 기본이 피어슨 상관계수입니다. 음수이므로 기온이 높은 날일수록 미세먼지가 적은 경향이 있습니다. 스피어만은 method="spearman"을 줍니다.' },
        { type: 'task', q: 'North 측정소를 날짜 순으로 놓았을 때 <code>pm25</code>가 전날보다 10 이상 오른 날의 수는? (그날이나 전날의 값이 결측이면 세지 않는다)', files: ['air.csv'],
          parts: [{ q: '날의 수', kind: 'num', ans: ['32'] }],
          model: R`n = df[df['station'] == 'North'].sort_values('date')
print((n['pm25'].diff() >= 10).sum())`,
          e: 'diff()는 바로 앞 행과의 차이입니다. 측정소를 먼저 고르고 날짜로 정렬하지 않으면 다른 측정소의 값과 빼게 됩니다. 결측과의 차이는 결측이라 조건이 거짓이 됩니다.' },
        { type: 'task', q: '도서관 대출 자료다. 반납하지 않아 <code>return_date</code>가 비어 있는 대출을 빼고, 대여 기간(<code>return_date</code> − <code>loan_date</code>, 일)의 평균을 구하시오. (소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['library.csv'],
          parts: [{ q: '평균 대여 기간(일)', kind: 'num', ans: ['12.53'], tol: 0.01 }],
          model: R`d = df.dropna(subset=['return_date']).copy()
d['days'] = (pd.to_datetime(d['return_date']) - pd.to_datetime(d['loan_date'])).dt.days
print(round(d['days'].mean(), 2))`,
          e: '날짜 글자를 pd.to_datetime으로 바꾼 뒤 빼면 Timedelta가 되고, .dt.days로 일 수를 꺼냅니다. 반납일이 결측인 행은 빼도 되고, 그대로 빼면 결과가 NaT라 mean()에서 저절로 빠집니다.' },
        { type: 'task', q: '도서관 대출 자료에서 대여 기간(<code>return_date</code> − <code>loan_date</code>, 일)이 14일을 넘으면 연체다. 반납한 대출만 볼 때 연체 비율이 가장 높은 장르(<code>genre</code>)는?', files: ['library.csv'],
          parts: [{ q: '장르 이름', kind: 'text', ans: ['history'] }],
          model: R`d = df.dropna(subset=['return_date']).copy()
d['days'] = (pd.to_datetime(d['return_date']) - pd.to_datetime(d['loan_date'])).dt.days
d['late'] = d['days'] > 14
print(d.groupby('genre')['late'].mean().idxmax())`,
          e: '참·거짓 열의 평균은 참의 비율입니다. 그래서 연체 여부를 만들어 장르별 mean()을 구하면 연체 비율이 되고, idxmax()가 가장 큰 장르 이름을 돌려줍니다. "넘으면"이므로 14일은 연체가 아닙니다.' },
        { type: 'task', q: '도서관 대출 자료에서 대출 건수가 가장 많은 회원(<code>member_id</code>)의 대출 건수는?', files: ['library.csv'],
          parts: [{ q: '대출 건수', kind: 'num', ans: ['34'] }],
          model: R`print(df['member_id'].value_counts().iloc[0])`,
          e: 'value_counts()는 값마다 개수를 큰 순서로 세어 주므로 첫 번째 값이 답입니다. 회원 이름이 궁금하면 .index[0], 같은 계산은 groupby(\'member_id\').size().max()로도 됩니다.' },
        { type: 'task', q: '도서관 대출 자료에서 대출한 날(<code>loan_date</code>)의 요일 가운데 대출이 가장 많은 요일은? (영어 요일 이름, 예: Monday)', files: ['library.csv'],
          parts: [{ q: '요일', kind: 'text', ans: ['Sunday', '일요일', '일'] }],
          model: R`print(pd.to_datetime(df['loan_date']).dt.day_name().value_counts().idxmax())`,
          e: 'dt.day_name()은 요일 이름을, dt.day_of_week는 숫자(월요일 0 ~ 일요일 6)를 줍니다. 숫자로 구했다면 6이 일요일입니다. 날짜 글자 그대로는 .dt를 쓸 수 없으니 먼저 pd.to_datetime으로 바꿉니다.' },
        { type: 'task', q: '도서관 대출 자료에서 책 제목(<code>title</code>)에 Data라는 말이 들어간 대출은 몇 건인가? (대소문자는 가리지 않는다)', files: ['library.csv'],
          parts: [{ q: '대출 건수', kind: 'num', ans: ['68'] }],
          model: R`print(df['title'].str.contains('data', case=False).sum())`,
          e: 'str.contains는 글자가 들어 있으면 참을 돌려주고, case=False를 주면 대소문자를 가리지 않습니다. 참의 개수는 sum()으로 셉니다. 정규식 기호(. 이나 + 등)를 글자 그대로 찾을 때는 regex=False를 줍니다.' },
        { type: 'task', q: '도서관 대출 자료에서 대출이 10건 이상인 회원만 고르시오. 이 회원들의 대출 가운데 반납한 대출의 평균 대여 기간(<code>return_date</code> − <code>loan_date</code>, 일)은? (소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['library.csv'],
          parts: [{ q: '평균 대여 기간(일)', kind: 'num', ans: ['12.33'], tol: 0.01 }],
          model: R`vc = df['member_id'].value_counts()
heavy = vc[vc >= 10].index
d = df[df['member_id'].isin(heavy)].dropna(subset=['return_date']).copy()
d['days'] = (pd.to_datetime(d['return_date']) - pd.to_datetime(d['loan_date'])).dt.days
print(round(d['days'].mean(), 2))`,
          e: '회원별 건수를 세어 조건에 맞는 회원 목록을 만들고, isin으로 그 회원의 행만 고릅니다. 회원을 먼저 고르고 반납하지 않은 대출을 빼야 합니다. 순서를 바꾸면 반납한 대출만으로 10건을 세게 되어 고르는 회원이 달라질 수 있습니다.' },
        { type: 'task', q: '쇼핑몰 주문 자료를 <code>order_date</code> 순서로 놓고 매출액(<code>price</code> × <code>qty</code>)을 차례로 더해 갈 때, 누적 매출액이 처음으로 1억(100,000,000) 이상이 되는 주문은 몇 월에 있는가? (1~12의 숫자)', files: ['shop.csv'],
          parts: [{ q: '월', kind: 'num', ans: ['11'] }],
          model: R`df = df.sort_values('order_date')
df['sales'] = df['price'] * df['qty']
cum = df['sales'].cumsum()
first = df.loc[cum >= 100000000, 'order_date'].iloc[0]
print(pd.to_datetime(first).month)`,
          e: 'cumsum()은 위에서부터 차례로 더한 누적합입니다. 누적합이 기준 이상인 행 가운데 첫 번째(.iloc[0])가 처음으로 넘은 주문입니다. 날짜 순서로 먼저 정렬해야 누적합이 시간 순서를 따릅니다.' },
        { type: 'task', q: '쇼핑몰 주문 자료에서 지역(<code>region</code>)마다 주문한 사람 가운데 여성(<code>gender</code>가 F)의 비율을 구할 때, 비율이 가장 높은 지역은?', files: ['shop.csv'],
          parts: [{ q: '지역 이름', kind: 'text', ans: ['Daejeon'] }],
          model: R`r = pd.crosstab(df['region'], df['gender'], normalize='index')
print(r['F'].idxmax())`,
          e: 'crosstab에 normalize=\'index\'를 주면 행(지역)마다 합이 1이 되는 비율표가 됩니다. 지역마다 F 열의 값이 그 지역 여성의 비율입니다. (df[\'gender\'] == \'F\')를 지역별로 mean()해도 같습니다.' },
        { type: 'task', q: '학생 자료에서 학생마다 자기 <code>math</code> 점수에서 그 반(<code>class</code>)의 math 평균을 뺀 값을 구하시오. 이 값이 10 이상인 학생은 몇 명인가?', files: ['students.csv'],
          parts: [{ q: '학생 수', kind: 'num', ans: ['96'] }],
          model: R`df['gap'] = df['math'] - df.groupby('class')['math'].transform('mean')
print((df['gap'] >= 10).sum())`,
          e: 'groupby 뒤의 transform(\'mean\')은 그룹 평균을 원래 행 수만큼 펼쳐 돌려줍니다. 그래서 행마다 자기 반의 평균과 바로 뺄 수 있습니다. 반마다 한 줄씩 나오는 agg나 mean을 쓰면 행 수가 달라 뺄 수 없습니다.' },
        { type: 'task', q: 'North 측정소에서 <code>pm10</code>이 결측인 날을 빼고, 월마다 pm10이 가장 높은 날을 하나씩 고르시오. 고른 12일의 <code>temp</code> 평균은? (소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['air.csv'],
          parts: [{ q: 'temp 평균', kind: 'num', ans: ['13.74'], tol: 0.01 }],
          model: R`n = df[df['station'] == 'North'].dropna(subset=['pm10']).copy()
n['month'] = pd.to_datetime(n['date']).dt.month
top = n.loc[n.groupby('month')['pm10'].idxmax()]
print(round(top['temp'].mean(), 2))`,
          e: 'groupby(...)[\'pm10\'].idxmax()는 그룹마다 가장 큰 값이 있는 행의 인덱스를 돌려줍니다. 그 인덱스로 loc을 쓰면 그 행의 다른 열(temp)까지 함께 가져올 수 있습니다. 최댓값만 구하는 max()로는 그날의 temp를 알 수 없습니다.' },
        { type: 'task', q: "<code>rating</code>의 결측값을 rating의 최빈값으로 채우시오. 채운 뒤 rating이 5인 주문의 비율은? (소수 셋째 자리에서 반올림해 둘째 자리까지)", files: ['shop.csv'],
          parts: [{ q: "rating이 5인 비율", kind: 'num', ans: ["0.28"], tol: 0.01 }],
          model: R`m = df['rating'].mode()[0]
r = df['rating'].fillna(m)
print(round((r == 5).mean(), 2))`,
          e: "mode()는 최빈값이 여럿일 수 있어 Series를 돌려주므로 [0]으로 첫 값을 꺼내 fillna에 넣습니다. 최빈값 4로 119건을 채우면 전체가 1,000건이 되어, 5점의 비율이 결측을 뺀 0.32에서 0.28로 내려갑니다. 비율은 (조건).mean()으로 바로 구할 수 있습니다." },
        { type: 'task', q: "<code>price</code>는 오른쪽으로 꼬리가 긴 분포다. <code>np.log1p</code>로 로그 변환하기 전 왜도에서 변환한 뒤 왜도를 뺀 값은? (소수 넷째 자리에서 반올림해 셋째 자리까지)", files: ['shop.csv'],
          parts: [{ q: "왜도의 차이(변환 전 − 변환 뒤)", kind: 'num', ans: ["1.82"], tol: 0.001 }],
          model: R`import numpy as np
print(round(df['price'].skew() - np.log1p(df['price']).skew(), 3))`,
          e: "왜도(skew)가 0보다 크면 오른쪽 꼬리가 긴 분포입니다. 로그를 씌우면 큰 값이 크게 줄어 원래 2.287이던 왜도가 0.468로 0에 가까워집니다. log1p(x)는 log(1 + x)라 0이 있어도 쓸 수 있습니다. 첨도는 kurt()로 구합니다." },
        { type: 'task', q: "도서관 대출 자료에서 같은 회원(<code>member_id</code>)이 같은 책(<code>title</code>)을 여러 번 빌린 경우 한 번만 남기고 지우시오. 남은 대출은 몇 건인가?", files: ['library.csv'],
          parts: [{ q: "남은 대출 건수", kind: 'num', ans: ["1156"] }],
          model: R`print(len(df.drop_duplicates(subset=['member_id', 'title'])))`,
          e: "drop_duplicates(subset=[...])는 지정한 열의 값이 모두 같은 행 가운데 처음 것만 남깁니다(keep='first'). subset 없이 쓰면 모든 열이 같아야 중복이라, 날짜가 다른 대출은 지워지지 않습니다. 지워질 행 수는 df.duplicated(subset=[...]).sum()으로 셀 수 있습니다(44건)." },
        { type: 'task', q: "도서관 대출 자료에서 책 제목(<code>title</code>)을 공백으로 나눴을 때 단어가 4개인 대출은 몇 건인가?", files: ['library.csv'],
          parts: [{ q: "대출 건수", kind: 'num', ans: ["40"] }],
          model: R`n = df['title'].str.split().str.len()
print((n == 4).sum())`,
          e: "str.split()은 공백으로 나눈 단어 목록을 만들고, 이어서 str.len()을 쓰면 목록의 길이(단어 수)가 나옵니다. 그냥 str.len()은 글자 수를 셉니다. 대부분 \"The Cat Story\"처럼 3단어이고 4단어인 제목은 40건입니다." },
        { type: 'task', q: "쇼핑몰 주문 자료에서 매출액(<code>price</code> × <code>qty</code>)을 분기(1~4분기)별로 합할 때, 가장 큰 분기의 매출액 합계는? (정수)", files: ['shop.csv'],
          parts: [{ q: "매출액 합계", kind: 'num', ans: ["31511300"] }],
          model: R`df['sales'] = df['price'] * df['qty']
q = pd.to_datetime(df['order_date']).dt.quarter
print(df.groupby(q)['sales'].sum().max())`,
          e: "날짜를 to_datetime으로 바꾸면 dt.quarter로 분기(1~4), dt.month로 월, dt.dayofweek로 요일 번호(월요일 0)를 바로 뽑을 수 있습니다. 3분기가 31,511,300원으로 가장 큽니다." },
        { type: 'task', q: "쇼핑몰 주문 자료로 행은 지역(<code>region</code>), 열은 카테고리(<code>category</code>), 값은 <code>price</code> 평균인 피벗 테이블을 만드시오. 표에서 가장 큰 값은? (소수 둘째 자리에서 반올림해 첫째 자리까지)", files: ['shop.csv'],
          parts: [{ q: "가장 큰 평균 가격", kind: 'num', ans: ["220300.0"], tol: 0.05 }],
          model: R`pt = df.pivot_table(index='region', columns='category', values='price', aggfunc='mean')
print(round(pt.max().max(), 1))`,
          e: "pivot_table은 groupby(['region', 'category'])['price'].mean()을 표 모양으로 펼친 것과 같습니다. 표의 최댓값은 열마다 max()를 구한 뒤 다시 max()를 하거나, pt.stack().max()로 구합니다. 가장 큰 칸은 Daejeon의 Electronics입니다." },
        { type: 'task', q: "<code>math</code>를 <code>pd.qcut</code>으로 개수가 거의 같은 4개 구간으로 나누시오. 가장 높은 구간과 가장 낮은 구간의 <code>study_hours</code> 평균 차이(높은 구간 − 낮은 구간)는? (소수 셋째 자리에서 반올림해 둘째 자리까지)", files: ['students.csv'],
          parts: [{ q: "평균 차이", kind: 'num', ans: ["1.99"], tol: 0.01 }],
          model: R`g = pd.qcut(df['math'], 4, labels=False)
m = df.groupby(g)['study_hours'].mean()
print(round(m[3] - m[0], 2))`,
          e: "pd.cut은 구간의 경계를 정해 나누고, pd.qcut은 분위수로 나눠 구간마다 개수가 비슷해집니다. labels=False면 구간 번호 0~3이 붙습니다. 같은 점수가 경계에 몰리면 구간 크기가 조금씩 달라질 수 있습니다(여기서는 100·105·96·99명)." },
        { type: 'task', q: "반(<code>class</code>)마다 <code>math</code>가 높은 순서로 순위를 매기시오(동점은 같은 순위 중 가장 작은 값, <code>rank(method='min', ascending=False)</code>). 반에서 3위 이내인 학생들의 <code>english</code> 평균은? (소수 셋째 자리에서 반올림해 둘째 자리까지)", files: ['students.csv'],
          parts: [{ q: "english 평균", kind: 'num', ans: ["71.92"], tol: 0.01 }],
          model: R`r = df.groupby('class')['math'].rank(method='min', ascending=False)
print(round(df.loc[r <= 3, 'english'].mean(), 2))`,
          e: "groupby 뒤의 rank는 그룹 안에서 순위를 매깁니다. ascending=False여야 높은 점수가 1위이고, method='min'은 동점자에게 같은 순위(가장 작은 값)를 주고 다음 순위를 건너뜁니다(1, 2, 2, 4). 기본값 method='average'면 동점이 2.5위처럼 나와 3위 이내에 드는 학생이 달라질 수 있습니다." },
        { type: 'task', q: "도서관 대출 자료(<code>library</code>)와 회원 자료(<code>members</code>)를 <code>member_id</code>로 합치시오(inner 조인, <code>library.merge(members, on='member_id')</code>).", files: ["library.csv", "members.csv"],
          parts: [
            { q: "합친 표의 행 수", kind: "num", ans: ["1143"] },
            { q: "합친 표에서 등급(grade)이 gold인 회원의 대출 건수", kind: "num", ans: ["68"] }
          ],
          model: R`m = library.merge(members, on='member_id')
print(len(m))
print((m['grade'] == 'gold').sum())`,
          e: "파일이 두 개면 Colab용 코드가 파일 이름으로 변수(library, members)를 만듭니다. merge의 기본은 inner 조인이라 두 표에 모두 있는 member_id만 남습니다. 대출 1,200건 가운데 탈퇴해 회원 자료에 없는 회원의 대출 57건이 빠져 1,143행입니다. 합친 뒤에는 한 표처럼 조건을 걸어 셉니다." },
        { type: 'task', q: "도서관 대출 자료(<code>library</code>)와 회원 자료(<code>members</code>)를 <code>member_id</code>로 비교하시오.", files: ["library.csv", "members.csv"],
          parts: [
            { q: "회원 자료에 없는 회원(탈퇴 회원)의 대출 건수 (<code>how='left'</code>로 합친 뒤 grade가 비어 있는 행 수)", kind: "num", ans: ["57"] },
            { q: "회원 자료에는 있지만 대출 기록이 한 번도 없는 회원 수", kind: "num", ans: ["61"] }
          ],
          model: R`l = library.merge(members, on='member_id', how='left')
print(l['grade'].isna().sum())
print((~members['member_id'].isin(library['member_id'])).sum())`,
          e: "how='left'는 왼쪽 표(library)의 행을 모두 남기고, 오른쪽에 짝이 없으면 오른쪽 열을 결측으로 채웁니다. 그래서 grade가 빈 행이 회원 자료에 없는 대출입니다(13명, 57건). 반대로 대출이 없는 회원은 members 쪽에서 isin으로 찾고 ~로 뒤집거나, members.merge(library, how='left')로 합친 뒤 loan_id가 빈 행을 셉니다. 한쪽에만 있는 행을 보려면 merge(..., how='outer', indicator=True)의 _merge 열(left_only·right_only·both)을 써도 됩니다." },
        { type: 'task', q: "도서관 대출 자료와 회원 자료를 <code>member_id</code>로 합치고(inner 조인), 대출일(<code>loan_date</code>) − 가입일(<code>join_date</code>)이 365일 미만인 대출의 비율을 구하시오. (소수 넷째 자리에서 반올림해 셋째 자리까지)", files: ["library.csv", "members.csv"],
          parts: [
            { q: "가입한 지 365일이 안 되어 빌린 대출의 비율", kind: "num", ans: ["0.087"], tol: 0.001 }
          ],
          model: R`m = library.merge(members, on='member_id')
d = (pd.to_datetime(m['loan_date']) - pd.to_datetime(m['join_date'])).dt.days
print(round((d < 365).mean(), 3))`,
          e: "날짜 두 열은 to_datetime으로 바꾼 뒤 빼야 Timedelta가 되고, .dt.days로 일수를 꺼냅니다. 1,143건 가운데 99건이라 0.087입니다. 참·거짓 Series의 mean()은 참의 비율입니다. 글자 그대로 빼면 오류가 납니다." },
        { type: 'task', q: "회원 자료(<code>members</code>)의 회원마다 대출 건수를 세시오. 대출 기록이 없는 회원은 0건으로 본다. 등급(<code>grade</code>)별 회원 1인당 평균 대출 건수를 구하시오.", files: ["library.csv", "members.csv"],
          parts: [
            { q: "1인당 평균 대출 건수가 가장 많은 등급 (basic / silver / gold)", kind: "text", ans: ["silver"] },
            { q: "그 등급의 1인당 평균 대출 건수 (소수 셋째 자리에서 반올림해 둘째 자리까지)", kind: "num", ans: ["4.71"], tol: 0.01 }
          ],
          model: R`cnt = library.groupby('member_id').size().rename('n')
mm = members.merge(cnt, left_on='member_id', right_index=True, how='left')
mm['n'] = mm['n'].fillna(0)
g = mm.groupby('grade')['n'].mean()
print(g.idxmax())
print(round(g.max(), 2))`,
          e: "회원 기준 평균이므로 members를 왼쪽에 두고 left 조인해야 대출이 없는 회원(61명)이 0건으로 들어갑니다. library 쪽에서 합치거나 inner 조인하면 대출이 없는 회원이 빠져 평균이 커집니다. 등급별 평균은 basic 3.83, silver 4.71, gold 2.83입니다. groupby(...).size()는 그룹마다 행 수이고 Series의 인덱스가 member_id라 right_index=True로 붙였습니다." },
        { type: 'task', q: "회원 자료의 주소(<code>address</code>)는 \"Seoul-Mapo\"처럼 시·도와 구·시·군이 하이픈(-)으로 이어져 있다. 시·도만 뽑아 회원 수를 세시오.", files: ["members.csv"],
          parts: [
            { q: "회원이 가장 많은 시·도 (영어 그대로)", kind: "text", ans: ["Seoul", "서울"] },
            { q: "회원이 두 번째로 많은 시·도의 회원 수", kind: "num", ans: ["88"] }
          ],
          model: R`city = df['address'].str.split('-').str[0]
vc = city.value_counts()
print(vc.index[0])
print(vc.iloc[1])`,
          e: "str.split('-')은 행마다 목록(['Seoul', 'Mapo'])을 만들고, .str[0]으로 첫 조각을 꺼냅니다. 같은 일을 str.split('-', expand=True)[0]이나 str.extract(r'^(\\w+)-')로도 합니다. 회원 수는 Seoul 107, Gyeonggi 88, Incheon 52, Busan 38입니다. value_counts()는 많은 순으로 정렬되므로 iloc[1]이 두 번째입니다." },
        { type: 'task', q: "회원 자료의 포인트(<code>points</code>)는 \"1,250P\"처럼 글자로 적혀 있고 일부가 비어 있다. 쉼표와 P를 지워 숫자로 바꾸시오.", files: ["members.csv"],
          parts: [
            { q: "결측을 뺀 포인트 전체 평균 (소수 셋째 자리에서 반올림해 둘째 자리까지)", kind: "num", ans: ["1178.88"], tol: 0.01 },
            { q: "결측을 0으로 채운 뒤 등급(grade)이 gold인 회원의 포인트 평균 (소수 셋째 자리에서 반올림해 둘째 자리까지)", kind: "num", ans: ["2215.00"], tol: 0.01 }
          ],
          model: R`p = df['points'].str.replace(',', '').str.replace('P', '').astype(float)
print(round(p.mean(), 2))
print(round(p.fillna(0)[df['grade'] == 'gold'].mean(), 2))`,
          e: "글자 열은 그대로 평균을 낼 수 없으므로 str.replace로 쉼표와 단위를 지우고 astype(float)로 바꿉니다. 결측이 있으면 int로는 바꿀 수 없어 float를 씁니다. 한 번에 str.replace(r'[^0-9]', '', regex=True)로 숫자 아닌 글자를 모두 지워도 됩니다. mean()은 결측(18명)을 빼고 계산하고, 0으로 채우면 그만큼 평균이 낮아집니다." },
        { type: 'task', q: "쇼핑몰 주문 자료에서 price의 0.05 분위수보다 작은 값은 0.05 분위수로, 0.95 분위수보다 큰 값은 0.95 분위수로 바꾸시오(<code>clip</code>).", files: ["shop.csv"],
          parts: [
            { q: "바꾼 뒤 price의 평균 (소수 셋째 자리에서 반올림해 둘째 자리까지)", kind: "num", ans: ["54292.80"], tol: 0.01 },
            { q: "값이 바뀐 주문 수", kind: "num", ans: ["98"] }
          ],
          model: R`lo, hi = df['price'].quantile([0.05, 0.95])
c = df['price'].clip(lo, hi)
print(round(c.mean(), 2))
print((c != df['price']).sum())`,
          e: "이상값을 지우지 않고 경계값으로 바꾸는 방법(윈저화)입니다. clip(lower, upper)는 범위를 벗어난 값을 경계로 맞춥니다. 0.05 분위수 10,800보다 작은 48건, 0.95 분위수 203,250보다 큰 50건이 바뀌어 모두 98건이고, 큰 쪽 꼬리가 길어 평균이 56,856.4에서 54,292.8로 내려갑니다." },
        { type: 'task', q: "쇼핑몰 주문 자료에서 열마다 결측값의 비율을 구하시오.", files: ["shop.csv"],
          parts: [
            { q: "결측 비율이 가장 높은 열의 이름", kind: "text", ans: ["rating"] },
            { q: "결측값이 하나라도 있는 행을 모두 지운 뒤 남은 행 수", kind: "num", ans: ["755"] }
          ],
          model: R`r = df.isna().mean()
print(r.idxmax())
print(len(df.dropna()))`,
          e: "isna()는 칸마다 결측이면 참이고, mean()을 하면 열마다 결측 비율이 됩니다(rating 0.119, discount 0.094, age 0.047). dropna()는 결측이 하나라도 있는 행을 지우므로 여러 열의 결측이 겹치지 않는 만큼 행이 많이 줄어 1,000행이 755행이 됩니다. 특정 열만 보려면 dropna(subset=['age']), 결측 비율이 큰 열을 지우려면 df.loc[:, r < 0.1]처럼 고릅니다." },
        { type: 'task', q: '쇼핑몰 주문 자료에서 <code>price</code>가 큰 순서로 10번째인 값을 찾아, 상위 10개 주문의 price를 모두 그 값으로 바꾸시오. 바꾼 뒤 <code>region</code>이 Seoul인 주문의 price 평균은? (소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['shop.csv'],
          parts: [
            { q: 'Seoul 주문의 price 평균 (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['54916.94'], tol: 0.01 }
          ],
          model: R`d = df.sort_values('price', ascending=False).reset_index(drop=True)
d.loc[:9, 'price'] = d.loc[9, 'price']
print(round(d.loc[d['region'] == 'Seoul', 'price'].mean(), 2))`,
          e: "큰 순서로 정렬하고 번호를 새로 매기면 10번째 값은 9번 행(286,000)입니다. loc은 끝 번호를 포함하므로 .loc[:9]가 상위 10개 행입니다. iloc[:9]로 쓰면 9개만 잡힙니다. reset_index를 빠뜨리면 정렬 전 번호가 남아 loc[9]가 엉뚱한 주문을 가리킵니다." },
        { type: 'task', q: '쇼핑몰 주문 자료에서 행 순서대로 앞 70%의 주문만 고르시오. 그 안에서 <code>rating</code>의 결측값을 (앞 70%의) 중앙값으로 채울 때, 채우기 전 표본표준편차 − 채운 뒤 표본표준편차는? (소수 넷째 자리에서 반올림해 셋째 자리까지)', files: ['shop.csv'],
          parts: [
            { q: '표본표준편차의 차이 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.052'], tol: 0.001 }
          ],
          model: R`d = df.iloc[:int(len(df) * 0.7)]
r = d['rating']
print(round(r.std() - r.fillna(r.median()).std(), 3))`,
          e: "1,000행의 70%는 앞 700행이고 그 안의 rating 결측은 80개, 중앙값은 4입니다. 가운데 값으로 채우면 흩어진 정도가 줄어 0.880 − 0.828 = 0.052입니다. 중앙값도 전체가 아니라 고른 700행에서 구해야 하고, pandas의 std()는 표본표준편차(ddof=1)입니다." },
        { type: 'task', q: '대기 자료에서 North 측정소만 골라 날짜 순으로 놓고 <code>pm25</code>의 결측값을 선형 보간(interpolate)으로 채우시오. 채운 뒤 pm25의 평균은? (소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['air.csv'],
          parts: [
            { q: '보간한 뒤 pm25 평균 (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['27.92'], tol: 0.01 }
          ],
          model: R`d = df[df['station'] == 'North'].sort_values('date')
print(round(d['pm25'].interpolate().mean(), 2))`,
          e: "선형 보간은 결측값을 앞뒤 값을 잇는 직선 위의 값으로 채웁니다. 앞이 20, 뒤가 30이고 하나가 비었으면 25입니다. 앞 날짜의 값을 그대로 쓰는 ffill과 다릅니다. 측정소를 먼저 고르지 않으면 같은 날짜의 South 값과 섞여 보간됩니다." },
        { type: 'task', q: '도서관 대출 자료에서 회원(<code>member_id</code>)마다 대출일(<code>loan_date</code>) 순으로 놓고, 바로 앞 대출과의 간격(일)을 구하시오. 이 간격의 전체 평균은? (회원의 첫 대출은 간격이 없으므로 빼고, 소수 셋째 자리에서 반올림해 둘째 자리까지)', files: ['library.csv'],
          parts: [
            { q: '대출 간격의 평균(일) (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['43.81'], tol: 0.01 }
          ],
          model: R`df['loan_date'] = pd.to_datetime(df['loan_date'])
d = df.sort_values(['member_id', 'loan_date'])
gap = d.groupby('member_id')['loan_date'].diff().dt.days
print(round(gap.mean(), 2))`,
          e: "groupby 뒤의 diff()는 묶음 안에서 바로 앞 행과의 차이를 구하고, 묶음의 첫 행은 비워 둡니다. mean()은 빈 값을 빼고 계산하므로 간격 963개의 평균인 43.81일이 나옵니다. groupby 없이 diff()를 쓰면 서로 다른 회원의 대출일끼리 빼게 됩니다." },
        { type: 'task', q: '학생 자료의 <code>math</code>·<code>english</code>·<code>science</code> 세 열을 과목 이름과 점수의 두 열로 내려, 학생마다 세 행이 되는 긴 형식으로 바꾸시오(melt).', files: ['students.csv'],
          parts: [
            { q: '점수가 결측이 아닌 행의 수', kind: 'num', ans: ['1175'] },
            { q: '반(class)과 과목의 조합별 점수 평균 가운데 가장 큰 값 (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['69.96'], tol: 0.01 }
          ],
          model: R`d = df.melt(id_vars=['student_id', 'class'], value_vars=['math', 'english', 'science'],
            var_name='subject', value_name='score')
print(d['score'].notna().sum())
print(round(d.groupby(['class', 'subject'])['score'].mean().max(), 2))`,
          e: "melt는 옆으로 펼친 열을 아래로 내립니다(pivot_table의 반대). 400명 × 3과목 = 1,200행에서 결측 25개를 빼면 1,175행입니다. 조합별 평균은 A반 math가 69.96으로 가장 큽니다. id_vars는 그대로 둘 열, value_vars는 내릴 열입니다." },
        { type: 'task', q: '도서관 대출 자료에서 책 제목(<code>title</code>)을 공백으로 나눴을 때 마지막 단어를 뽑아 대출 건수를 세시오.', files: ['library.csv'],
          parts: [
            { q: '대출이 가장 많은 마지막 단어 (영어 그대로)', kind: 'text', ans: ['Notes'] },
            { q: '그 단어로 끝나는 책의 대출 건수', kind: 'num', ans: ['260'] }
          ],
          model: R`w = df['title'].str.split().str[-1]
c = w.value_counts()
print(c.index[0])
print(c.iloc[0])`,
          e: "str.split()은 제목마다 단어 리스트를 만들고, 이어 쓴 .str[-1]은 각 리스트의 마지막 단어를 꺼냅니다(첫 단어는 .str[0]). value_counts()는 많은 순서로 정렬하므로 첫 항목이 답입니다. Notes 260건 다음은 World 255건입니다." }
      ] }
  ]},
  // ============================================================ 3. 제2유형
  { no: 3, title: '제2유형', subs: [
    { no: 1, title: '모형 만들기', topics: ['분석 절차', '전처리', '모형과 검증', '평가지표', '제출 파일'],
      lead: '학습 데이터로 모형을 만들어 평가 데이터의 값을 예측하고 파일로 내는 유형입니다. 점수보다 먼저 "형식에 맞는 파일"을 만드는 것이 중요합니다.',
      html: R`
<h2>분석 절차</h2>
<ol>
<li><b>읽고 살피기</b> — 목표 변수(y), id 열, 범주형 열, 결측값을 확인합니다.</li>
<li><b>나누기</b> — 학습 데이터를 X(특성)와 y로 나누고 id는 특성에서 뺍니다.</li>
<li><b>전처리</b> — 결측값 채우기, 범주형 인코딩. 학습·평가 데이터에 <b>같은 방식</b>을 적용합니다.</li>
<li><b>검증</b> — 학습 데이터의 일부를 떼어(검증 데이터) 평가지표를 계산해 봅니다.</li>
<li><b>예측·저장</b> — 평가 데이터를 예측해 문제가 정한 이름·열로 저장합니다.</li>
</ol>

<h2>전처리</h2>
[[code]]
y = train['churn']
X = train.drop(columns=['cust_id', 'churn'])
X_test = test.drop(columns=['cust_id'])
# 결측값: 학습 데이터의 값으로 두 데이터를 함께 채운다
med = X['data_gb'].median()
X['data_gb'] = X['data_gb'].fillna(med)
X_test['data_gb'] = X_test['data_gb'].fillna(med)
# 원-핫 인코딩: 합친 뒤 나눠야 열이 같다
allx = pd.get_dummies(pd.concat([X, X_test]), columns=['contract', 'payment'])
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]
[[/code]]
<p>트리 모형(랜덤 포레스트 등)은 크기 조정(스케일링)이 필요 없습니다. 로지스틱 회귀·KNN·SVM은 <code>StandardScaler</code>로 크기를 맞추면 좋아집니다. 이때 <code>fit</code>은 학습 데이터에만 하고 평가 데이터는 <code>transform</code>만 합니다.</p>
<p>모형을 만들기 전에 데이터에서 먼저 볼 것입니다. 연습 문제마다 이 가운데 하나 이상이 들어 있습니다.</p>
<table>
<tr><th>볼 것</th><th>찾는 방법</th><th>처리</th></tr>
<tr><td>두 데이터의 열이 다름</td><td><code>set(train.columns) - set(test.columns)</code></td><td>평가 데이터에 없는 열은 목표 변수가 아니면 특성에서 뺀다</td></tr>
<tr><td>쓸모없는 열</td><td><code>nunique()</code></td><td>값이 하나뿐인 열, 행마다 다른 일련번호는 뺀다</td></tr>
<tr><td>숫자여야 할 글자</td><td><code>dtypes</code>, <code>head()</code></td><td>'1,250'·'45,000원'은 쉼표와 단위를 지우고, '3/15'는 <code>str.split('/', expand=True)</code>로 나눈다</td></tr>
<tr><td>'?'·'-'로 적힌 빈칸</td><td><code>dtypes</code>, <code>value_counts()</code></td><td><code>isna()</code>로는 안 보인다. <code>pd.to_numeric(열, errors='coerce')</code>로 숫자로 바꾸면 결측이 되므로 그 뒤에 채운다</td></tr>
<tr><td>단위가 섞인 숫자</td><td><code>str[-1].value_counts()</code></td><td>'84㎡'와 '25평'처럼 섞이면 <code>str.extract(r'(\d+)')</code>로 숫자만 뽑고 한 단위로 바꾼다</td></tr>
<tr><td>id 안에 든 정보</td><td><code>head()</code></td><td>'JJ-00207'의 앞 두 글자(지점)처럼 의미가 있으면 <code>str[:2]</code>로 열을 만든 뒤 id는 뺀다</td></tr>
<tr><td>글(문장) 열</td><td><code>str.split().explode().value_counts()</code></td><td>단어마다 들어 있는지(0·1)를 열로 만든다</td></tr>
<tr><td>순서가 있는 범주</td><td><code>unique()</code></td><td>low &lt; medium &lt; high처럼 순서가 있으면 <code>map</code>으로 0, 1, 2</td></tr>
<tr><td>표기가 섞인 범주</td><td><code>value_counts()</code></td><td><code>str.strip().str.lower()</code>, <code>replace({'yes': 'y'})</code></td></tr>
<tr><td>드문 범주·처음 보는 범주</td><td><code>value_counts()</code></td><td>적은 값은 etc로 묶고, 두 데이터를 합쳐서 인코딩한다</td></tr>
<tr><td>종류가 아주 많은 범주</td><td><code>nunique()</code></td><td>수백 가지면 원-핫 대신 범주마다 학습 데이터의 목표 평균으로 바꾼다(타깃 인코딩). 검증할 때는 학습용으로 나눈 부분에서만 평균을 구한다</td></tr>
<tr><td>같은 사람·기계가 여러 행</td><td><code>nunique()</code>, 두 데이터에 겹치는지</td><td>그 대상의 평균과의 차이를 열로 만든다. 평가 데이터가 처음 보는 대상이면 검증도 대상 단위로 나눈다(<code>GroupShuffleSplit</code>)</td></tr>
<tr><td>결측이 많은 열</td><td><code>isna().mean()</code></td><td>빼거나, 결측 여부 열(<code>notna()</code>)을 만든 뒤 채운다</td></tr>
<tr><td>있을 수 없는 값</td><td><code>describe()</code></td><td>bmi 0 같은 입력 오류는 결측으로 보고 채운다</td></tr>
<tr><td>날짜·시각</td><td><code>head()</code></td><td>요일·월·시를 뽑는다. 1435 같은 숫자 시각은 <code>// 100</code>이 시, <code>% 100</code>이 분. 날짜가 둘이면 빼서 <code>.dt.days</code>로 일수를 만든다</td></tr>
<tr><td>평가 기간이 학습 기간 뒤</td><td>두 데이터의 날짜 <code>min()</code>·<code>max()</code></td><td>검증도 마지막 기간으로 떼고, 학습에 없는 값(예: 처음 나오는 달)이 생기는 열은 쓰지 않는다</td></tr>
<tr><td>목표 변수의 문제</td><td><code>describe()</code>, <code>isna().sum()</code>, <code>skew()</code></td><td>있을 수 없이 큰 값·빈 값이 있는 행은 학습에서 뺀다. 오른쪽으로 길게 치우치면 <code>np.log1p</code>로 학습하고 <code>np.expm1</code>로 되돌린다</td></tr>
<tr><td>중복 행</td><td><code>duplicated().sum()</code></td><td><code>drop_duplicates()</code>. 남겨 두면 검증 점수가 실제보다 좋게 나온다</td></tr>
<tr><td>제출 값의 형식</td><td>문제 글, <code>value_counts()</code></td><td>목표가 Yes·No여도 1·0으로 내라고 하면 바꿔서 낸다. 확률을 내라고 하면 <code>predict_proba(X)[:, 1]</code></td></tr>
<tr><td>양성이 적은데 F1로 채점</td><td><code>y.mean()</code></td><td>검증 데이터에서 F1이 가장 높은 임계값을 찾아 <code>(확률 &gt;= 임계값).astype(int)</code>로 내거나 <code>class_weight='balanced'</code>를 쓴다</td></tr>
</table>

<h2>모형과 검증</h2>
<table>
<tr><th>문제</th><th>먼저 써 볼 모형</th></tr>
<tr><td>분류(이탈 여부, 등급)</td><td><code>RandomForestClassifier</code>, 시간이 있으면 <code>GradientBoostingClassifier</code>·<code>LogisticRegression</code></td></tr>
<tr><td>회귀(가격, 수요)</td><td><code>RandomForestRegressor</code>, <code>GradientBoostingRegressor</code>, <code>LinearRegression</code></td></tr>
</table>
[[code]]
from sklearn.model_selection import train_test_split
X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
model = RandomForestClassifier(n_estimators=300, random_state=42)
model.fit(X_tr, y_tr)
# 검증 점수를 본 뒤, 전체 학습 데이터로 다시 학습해 예측한다
model.fit(X, y)
[[/code]]
<p>분류에서 <code>stratify=y</code>를 주면 검증 데이터에도 클래스 비율이 같게 나뉩니다. 회귀에서는 넣지 않습니다.</p>

<h2>평가지표</h2>
<table>
<tr><th>지표</th><th>함수</th><th>넣는 예측값</th></tr>
<tr><td>ROC-AUC (이진 분류)</td><td><code>roc_auc_score(y, p)</code></td><td><b>양성일 확률</b> <code>predict_proba(X)[:, 1]</code></td></tr>
<tr><td>F1 (이진)</td><td><code>f1_score(y, pred)</code></td><td>클래스 <code>predict(X)</code></td></tr>
<tr><td>macro F1 (다중 분류)</td><td><code>f1_score(y, pred, average='macro')</code></td><td>클래스</td></tr>
<tr><td>정확도</td><td><code>accuracy_score(y, pred)</code></td><td>클래스</td></tr>
<tr><td>RMSE</td><td><code>mean_squared_error(y, pred) ** 0.5</code></td><td>값</td></tr>
<tr><td>MAE · 결정계수</td><td><code>mean_absolute_error</code>, <code>r2_score</code></td><td>값</td></tr>
</table>
<div class="trap"><strong>확률이냐 클래스냐</strong>ROC-AUC로 채점하는데 0·1 클래스를 내면 점수가 크게 떨어집니다. 문제가 "확률"을 내라고 하는지 "클래스"를 내라고 하는지 확인합니다.</div>

<div class="memo"><strong>외우기</strong>순서는 <b>id 빼기 → 결측 채우기 → 인코딩 → 나누기 → 학습 → 검증 → 예측 → 저장</b>. ROC-AUC면 <code>predict_proba(X)[:, 1]</code>, 나머지 분류 지표와 회귀는 <code>predict(X)</code>.</div>

<h2>제출 파일</h2>
[[code]]
pred = model.predict_proba(X_test)[:, 1]
pd.DataFrame({'pred': pred}).to_csv('result.csv', index=False)
# 확인: 열 이름, 행 수(평가 데이터와 같은지), 앞부분
r = pd.read_csv('result.csv')
print(r.columns.tolist(), len(r), len(X_test))
print(r.head())
[[/code]]
<p>파일 이름과 열 이름은 문제가 정한 대로 씁니다(이 사이트의 연습 문제는 <code>result.csv</code>, 열 <code>pred</code>). 평가 데이터의 행을 지우거나 순서를 바꾸면 안 됩니다. 연습에서는 내려받은 <b>정답 파일</b>과 비교해 점수를 직접 계산해 보세요.</p>
[[code]]
ans = pd.read_csv('https://gisa-note.web.app/bigdata/files/churn_answer.csv')
print(roc_auc_score(ans['churn'], r['pred']))
[[/code]]
`,
      quiz: [
        { type: 'project', q: '통신사 고객 자료다. <code>churn_train.csv</code>(2,000명)로 이탈 여부(<code>churn</code>, 1이 이탈)를 예측하는 모형을 만들고, <code>churn_test.csv</code>(800명)의 이탈 <b>확률</b>을 예측해 <code>result.csv</code>(열 이름 <code>pred</code>, 800행)로 저장하시오. 평가지표는 ROC-AUC다.',
          files: ['churn_train.csv', 'churn_test.csv'], answer: 'churn_answer.csv', goal: { metric: 'roc_auc', min: 0.75 },
          checks: [
            { t: 'id 열(cust_id)을 특성에서 빼고 X와 y(churn)를 나눴다', pts: 5 },
            { t: '결측값(data_gb)을 학습 데이터로 구한 값으로 채웠다(평가 데이터도 같은 값)', pts: 5 },
            { t: '범주형 열(contract, payment)을 인코딩했고 학습·평가 데이터의 열이 같다', pts: 5 },
            { t: '검증 데이터를 떼어 ROC-AUC를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 800행, 0~1의 이탈 확률, 인덱스 없이 저장', pts: 10 },
            { t: '정답 파일과 비교한 ROC-AUC가 0.75 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score

y = churn_train['churn']
X = churn_train.drop(columns=['cust_id', 'churn'])
X_test = churn_test.drop(columns=['cust_id'])

# 결측값: 학습 데이터의 중앙값으로 두 데이터를 함께 채운다
med = X['data_gb'].median()
X['data_gb'] = X['data_gb'].fillna(med)
X_test['data_gb'] = X_test['data_gb'].fillna(med)

# 범주형: 합쳐서 원-핫 인코딩한 뒤 다시 나눈다(열을 같게)
allx = pd.get_dummies(pd.concat([X, X_test]), columns=['contract', 'payment'])
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
model = RandomForestClassifier(n_estimators=300, min_samples_leaf=5, random_state=42)
model.fit(X_tr, y_tr)
print('검증 ROC-AUC:', round(roc_auc_score(y_val, model.predict_proba(X_val)[:, 1]), 4))

model.fit(X, y)   # 전체 학습 데이터로 다시 학습
pred = model.predict_proba(X_test)[:, 1]   # 1(이탈)일 확률
pd.DataFrame({'pred': pred}).to_csv('result.csv', index=False)`,
          e: 'ROC-AUC는 확률의 순서로 채점하므로 predict가 아니라 predict_proba의 두 번째 열(1일 확률)을 냅니다. 계약 기간(contract)과 가입 기간(tenure)이 이탈을 가장 잘 가릅니다.' },
        { type: 'project', q: '대출 자료다. <code>loan_train.csv</code>(2,000건)로 연체 여부(<code>default</code>, 1이 연체)를 예측하는 모형을 만들고, <code>loan_test.csv</code>(800건)의 연체 여부(0 또는 1)를 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 F1(양성 1 기준)이다.',
          files: ['loan_train.csv', 'loan_test.csv'], answer: 'loan_answer.csv', goal: { metric: 'f1', min: 0.6 },
          checks: [
            { t: 'id 열(loan_id)을 특성에서 빼고 X와 y(default)를 나눴다', pts: 5 },
            { t: '결측값(emp_years)을 학습 데이터로 구한 값으로 채웠다', pts: 5 },
            { t: '범주형 열(grade, purpose)을 인코딩했고 학습·평가 데이터의 열이 같다', pts: 5 },
            { t: '연체가 적은 불균형을 고려했다(class_weight, 임계값 조정 등) 또는 소득 대비 대출 비율 같은 파생 변수를 만들었다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 800행, 0·1 클래스, 인덱스 없이 저장', pts: 10 },
            { t: '정답 파일과 비교한 F1이 0.6 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import f1_score

y = loan_train['default']
X = loan_train.drop(columns=['loan_id', 'default'])
X_test = loan_test.drop(columns=['loan_id'])

med = X['emp_years'].median()
X['emp_years'] = X['emp_years'].fillna(med)
X_test['emp_years'] = X_test['emp_years'].fillna(med)
# 파생 변수: 소득 대비 대출 비율
X['ratio'] = X['loan_amount'] / X['income']
X_test['ratio'] = X_test['loan_amount'] / X_test['income']

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['grade', 'purpose'])
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
# class_weight='balanced': 적은 클래스(연체)를 더 무겁게 본다
model = RandomForestClassifier(n_estimators=300, min_samples_leaf=5, class_weight='balanced', random_state=42)
model.fit(X_tr, y_tr)
print('검증 F1:', round(f1_score(y_val, model.predict(X_val)), 4))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: 'F1은 정밀도와 재현율의 조화평균이라, 양성(연체)을 거의 예측하지 않는 모형은 정확도가 높아도 F1이 낮습니다. class_weight나 확률의 임계값을 0.5보다 낮추는 방법으로 재현율을 올립니다.' },
        { type: 'project', q: '멤버십 자료다. <code>tier_train.csv</code>(1,800명)로 등급(<code>tier</code>: Bronze·Silver·Gold)을 예측하는 모형을 만들고, <code>tier_test.csv</code>(600명)의 등급을 예측해 <code>result.csv</code>(열 이름 <code>pred</code>, 값은 등급 이름)로 저장하시오. 평가지표는 macro F1이다.',
          files: ['tier_train.csv', 'tier_test.csv'], answer: 'tier_answer.csv', goal: { metric: 'f1_macro', min: 0.65 },
          checks: [
            { t: 'id 열(member_id)을 특성에서 빼고 X와 y(tier)를 나눴다', pts: 5 },
            { t: '결측값(coupon_rate)을 학습 데이터로 구한 값으로 채웠다', pts: 5 },
            { t: '범주형 열(app_user, region)을 인코딩했고 학습·평가 데이터의 열이 같다', pts: 5 },
            { t: '검증 데이터를 떼어 macro F1을 계산해 봤다(f1_score의 average=\'macro\')', pts: 5 },
            { t: 'result.csv: pred 열 하나, 600행, Bronze·Silver·Gold 중 하나, 인덱스 없이 저장', pts: 10 },
            { t: '정답 파일과 비교한 macro F1이 0.65 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import f1_score

y = tier_train['tier']
X = tier_train.drop(columns=['member_id', 'tier'])
X_test = tier_test.drop(columns=['member_id'])

med = X['coupon_rate'].median()
X['coupon_rate'] = X['coupon_rate'].fillna(med)
X_test['coupon_rate'] = X_test['coupon_rate'].fillna(med)

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['app_user', 'region'])
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
model = RandomForestClassifier(n_estimators=300, min_samples_leaf=3, random_state=42)
model.fit(X_tr, y_tr)
print('검증 macro F1:', round(f1_score(y_val, model.predict(X_val), average='macro'), 4))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: 'macro F1은 클래스마다 F1을 구해 단순 평균하므로, 수가 적은 등급(Gold)을 잘 맞히는 것도 중요합니다. 다중 분류도 사이킷런 분류 모형은 글자 클래스를 그대로 받습니다.' },
        { type: 'project', q: '중고차 자료다. <code>usedcar_train.csv</code>(1,600대)로 가격(<code>price</code>, 만 원)을 예측하는 모형을 만들고, <code>usedcar_test.csv</code>(600대)의 가격을 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 RMSE다.',
          files: ['usedcar_train.csv', 'usedcar_test.csv'], answer: 'usedcar_answer.csv', goal: { metric: 'rmse', max: 200 },
          checks: [
            { t: 'id 열(car_id)을 특성에서 빼고 X와 y(price)를 나눴다', pts: 5 },
            { t: 'engine_l의 결측이 전기차(엔진 없음)라는 뜻임을 보고 알맞게 채웠다', pts: 5 },
            { t: '범주형 열(brand, fuel, transmission)을 인코딩했고 학습·평가 데이터의 열이 같다', pts: 5 },
            { t: '검증 데이터를 떼어 RMSE를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 600행, 가격 값, 인덱스 없이 저장', pts: 10 },
            { t: '정답 파일과 비교한 RMSE가 200 이하', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error

y = usedcar_train['price']
X = usedcar_train.drop(columns=['car_id', 'price'])
X_test = usedcar_test.drop(columns=['car_id'])

# 엔진 배기량의 결측은 전기차다(엔진이 없음). 평균이 아니라 0으로 채운다
X['engine_l'] = X['engine_l'].fillna(0)
X_test['engine_l'] = X_test['engine_l'].fillna(0)

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['brand', 'fuel', 'transmission'])
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42)
model = RandomForestRegressor(n_estimators=300, random_state=42)
model.fit(X_tr, y_tr)
print('검증 RMSE:', round(mean_squared_error(y_val, model.predict(X_val)) ** 0.5, 2))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: '결측값은 "왜 비었는지"를 먼저 봅니다. 연료가 electric인 차만 engine_l이 비어 있으므로 0(엔진 없음)이 뜻에 맞습니다. 회귀에서는 stratify를 쓰지 않습니다.' },
        { type: 'project', q: '공공자전거 자료다. <code>bike_train.csv</code>(2,400건)로 시간대별 대여 수(<code>count</code>)를 예측하는 모형을 만들고, <code>bike_test.csv</code>(800건)의 대여 수를 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 MAE다.',
          files: ['bike_train.csv', 'bike_test.csv'], answer: 'bike_answer.csv', goal: { metric: 'mae', max: 25 },
          checks: [
            { t: 'id 열(rent_id)을 특성에서 빼고 X와 y(count)를 나눴다', pts: 5 },
            { t: 'datetime에서 시간·요일(또는 주말 여부)·월 같은 파생 변수를 만들고 원래 글자 열은 뺐다', pts: 10 },
            { t: '결측값(wind)을 학습 데이터로 구한 값으로 채웠다', pts: 5 },
            { t: '검증 데이터를 떼어 MAE를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 800행, 대여 수, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 MAE가 25 이하', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error

y = bike_train['count']
X = bike_train.drop(columns=['rent_id', 'count'])
X_test = bike_test.drop(columns=['rent_id'])

def prep(d):
    d = d.copy()
    t = pd.to_datetime(d['datetime'])
    d['hour'] = t.dt.hour
    d['weekday'] = t.dt.day_of_week   # 월 0 ~ 일 6
    d['month'] = t.dt.month
    return d.drop(columns=['datetime'])

X, X_test = prep(X), prep(X_test)
med = X['wind'].median()
X['wind'] = X['wind'].fillna(med)
X_test['wind'] = X_test['wind'].fillna(med)

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42)
model = RandomForestRegressor(n_estimators=300, random_state=42)
model.fit(X_tr, y_tr)
print('검증 MAE:', round(mean_absolute_error(y_val, model.predict(X_val)), 2))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: '대여 수는 출퇴근 시간(평일 8시·18시)과 주말 오후에 몰립니다. datetime 글자를 그대로 두면 모형이 쓸 수 없으므로 시간·요일을 뽑는 것이 점수를 가장 크게 올립니다.' },
        { type: 'project', q: '병원 예약 자료다. <code>noshow_train.csv</code>(2,000건)로 예약 부도 여부(<code>noshow</code>, 1이 오지 않음)를 예측하는 모형을 만들고, <code>noshow_test.csv</code>(800건)의 부도 <b>확률</b>을 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. <code>booked_date</code>는 예약한 날, <code>visit_date</code>는 진료일이다. 평가지표는 ROC-AUC다.',
          files: ['noshow_train.csv', 'noshow_test.csv'], answer: 'noshow_answer.csv', goal: { metric: 'roc_auc', min: 0.72 },
          checks: [
            { t: 'id 열(appt_id)을 특성에서 빼고 X와 y(noshow)를 나눴다', pts: 5 },
            { t: '예약한 날과 진료일의 간격(일)을 파생 변수로 만들고 원래 날짜 글자 열은 뺐다', pts: 10 },
            { t: '결측값(distance_km)을 채우고 범주형 열(dept, sms)을 인코딩했으며 학습·평가 데이터의 열이 같다', pts: 5 },
            { t: '검증 데이터를 떼어 ROC-AUC를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 800행, 0~1의 부도 확률, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 ROC-AUC가 0.72 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score

y = noshow_train['noshow']
X = noshow_train.drop(columns=['appt_id', 'noshow'])
X_test = noshow_test.drop(columns=['appt_id'])

def prep(d):
    d = d.copy()
    booked, visit = pd.to_datetime(d['booked_date']), pd.to_datetime(d['visit_date'])
    d['gap'] = (visit - booked).dt.days   # 예약하고 며칠 뒤에 진료인지
    d['weekday'] = visit.dt.day_of_week
    return d.drop(columns=['booked_date', 'visit_date'])

X, X_test = prep(X), prep(X_test)
med = X['distance_km'].median()
X['distance_km'] = X['distance_km'].fillna(med)
X_test['distance_km'] = X_test['distance_km'].fillna(med)

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['dept', 'sms'])
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
model = RandomForestClassifier(n_estimators=300, min_samples_leaf=10, random_state=42)
model.fit(X_tr, y_tr)
print('검증 ROC-AUC:', round(roc_auc_score(y_val, model.predict_proba(X_val)[:, 1]), 4))

model.fit(X, y)
pred = model.predict_proba(X_test)[:, 1]
pd.DataFrame({'pred': pred}).to_csv('result.csv', index=False)`,
          e: '날짜가 두 개면 각각의 월·요일보다 둘의 간격이 중요할 때가 많습니다. 날짜끼리 빼면 기간(timedelta)이 되고 .dt.days로 일수만 꺼냅니다. 오래전에 잡은 예약일수록 오지 않을 확률이 높습니다.' },
        { type: 'project', q: '건물 전력 자료다. <code>energy_train.csv</code>(1,400건)로 월 전력 사용량(<code>kwh</code>)을 예측하는 모형을 만들고, <code>energy_test.csv</code>(600건)의 사용량을 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 결정계수(R²)다.',
          files: ['energy_train.csv', 'energy_test.csv'], answer: 'energy_answer.csv', goal: { metric: 'r2', min: 0.8 },
          checks: [
            { t: 'id 열(bldg_id)을 특성에서 빼고 X와 y(kwh)를 나눴다', pts: 5 },
            { t: '쉼표가 든 글자인 area를 숫자로 바꿨다(학습·평가 데이터 모두)', pts: 10 },
            { t: '결측값(occupancy)을 채우고 범주형 열(type, insulation)을 인코딩했으며 학습·평가 데이터의 열이 같다', pts: 5 },
            { t: '검증 데이터를 떼어 R²를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 600행, 사용량 값, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 R²가 0.8 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import r2_score

y = energy_train['kwh']
X = energy_train.drop(columns=['bldg_id', 'kwh'])
X_test = energy_test.drop(columns=['bldg_id'])

# '1,250' 같은 글자 → 1250 (info()로 자료형을 보면 area가 object로 나온다)
X['area'] = X['area'].str.replace(',', '').astype(int)
X_test['area'] = X_test['area'].str.replace(',', '').astype(int)

med = X['occupancy'].median()
X['occupancy'] = X['occupancy'].fillna(med)
X_test['occupancy'] = X_test['occupancy'].fillna(med)

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['type', 'insulation'])
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42)
model = RandomForestRegressor(n_estimators=300, random_state=42)
model.fit(X_tr, y_tr)
print('검증 R2:', round(r2_score(y_val, model.predict(X_val)), 4))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: '숫자여야 할 열이 글자(object)로 읽히면 쉼표나 단위가 섞였는지 봅니다. 이런 열을 그대로 원-핫 인코딩하면 값마다 열이 생겨 넓이의 크고 작음을 배우지 못합니다. 읽을 때 pd.read_csv(..., thousands=\',\')를 써도 됩니다. R²는 1에 가까울수록 좋습니다.' },
        { type: 'project', q: '택배 자료다. <code>parcel_train.csv</code>(2,000건)로 지연 여부(<code>late</code>, 1이 지연)를 예측하는 모형을 만들고, <code>parcel_test.csv</code>(700건)의 지연 여부(0 또는 1)를 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 정확도(accuracy)다.',
          files: ['parcel_train.csv', 'parcel_test.csv'], answer: 'parcel_answer.csv', goal: { metric: 'accuracy', min: 0.8 },
          checks: [
            { t: 'id 열(parcel_id)을 특성에서 빼고 X와 y(late)를 나눴다', pts: 5 },
            { t: '범주형 열(weather)의 결측값을 최빈값이나 별도의 값(unknown 등)으로 채웠다', pts: 5 },
            { t: '평가 데이터에만 있는 물류센터(H6)가 있어도 오류 없이 인코딩했고 학습·평가 데이터의 열이 같다', pts: 10 },
            { t: '검증 데이터를 떼어 정확도를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 700행, 0·1 클래스, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 정확도가 0.8 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

y = parcel_train['late']
X = parcel_train.drop(columns=['parcel_id', 'late'])
X_test = parcel_test.drop(columns=['parcel_id'])
print('평가 데이터에만 있는 물류센터:', set(X_test['hub']) - set(X['hub']))

# 범주형의 결측값은 '모름'이라는 값으로 둔다
X['weather'] = X['weather'].fillna('unknown')
X_test['weather'] = X_test['weather'].fillna('unknown')

# 합쳐서 인코딩하면 H6 열이 양쪽에 모두 생긴다(학습 데이터에서는 전부 0)
allx = pd.get_dummies(pd.concat([X, X_test]), columns=['hub', 'weather'])
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
model = RandomForestClassifier(n_estimators=300, min_samples_leaf=5, random_state=42)
model.fit(X_tr, y_tr)
print('검증 정확도:', round(accuracy_score(y_val, model.predict(X_val)), 4))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: '학습 데이터로만 LabelEncoder를 맞추면 처음 보는 H6에서 오류가 납니다. 두 데이터를 합쳐서 get_dummies를 쓰거나, OneHotEncoder(handle_unknown=\'ignore\')를 쓰면 됩니다. 정확도로 채점하므로 확률이 아니라 predict의 0·1 값을 냅니다.' },
        { type: 'project', q: '건강 설문 자료다. <code>sleep_train.csv</code>(1,900명)로 수면 상태(<code>sleep_state</code>: Good·Fair·Poor)를 예측하는 모형을 만들고, <code>sleep_test.csv</code>(700명)의 수면 상태를 예측해 <code>result.csv</code>(열 이름 <code>pred</code>, 값은 상태 이름)로 저장하시오. 평가지표는 macro F1이다.',
          files: ['sleep_train.csv', 'sleep_test.csv'], answer: 'sleep_answer.csv', goal: { metric: 'f1_macro', min: 0.7 },
          checks: [
            { t: 'id 열(person_id)을 특성에서 빼고 X와 y(sleep_state)를 나눴다', pts: 5 },
            { t: 'value_counts로 클래스 비율을 확인하고 적은 클래스(Poor)를 고려했다(class_weight, stratify 등)', pts: 5 },
            { t: '결측값(steps)을 학습 데이터로 구한 값으로 채우고 범주형 열(gender, job)을 인코딩했다', pts: 5 },
            { t: '검증 데이터를 떼어 macro F1을 계산해 봤다(f1_score의 average=\'macro\')', pts: 5 },
            { t: 'result.csv: pred 열 하나, 700행, Good·Fair·Poor 중 하나, 인덱스 없이 저장', pts: 10 },
            { t: '정답 파일과 비교한 macro F1이 0.7 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import f1_score

y = sleep_train['sleep_state']
print(y.value_counts(normalize=True))   # Poor가 가장 적다
X = sleep_train.drop(columns=['person_id', 'sleep_state'])
X_test = sleep_test.drop(columns=['person_id'])

med = X['steps'].median()
X['steps'] = X['steps'].fillna(med)
X_test['steps'] = X_test['steps'].fillna(med)

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['gender', 'job'])
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
model = RandomForestClassifier(n_estimators=300, min_samples_leaf=3, class_weight='balanced', random_state=42)
model.fit(X_tr, y_tr)
print('검증 macro F1:', round(f1_score(y_val, model.predict(X_val), average='macro'), 4))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: 'macro F1은 클래스마다 F1을 구해 똑같은 비중으로 평균하므로, 적은 클래스를 버리면 점수가 크게 떨어집니다. class_weight=\'balanced\'는 적은 클래스를 틀렸을 때 더 큰 벌점을 주어 이를 막습니다.' },
        { type: 'project', q: '보험 자료다. <code>insure_train.csv</code>(1,600건)로 청구액(<code>claim</code>, 만 원)을 예측하는 모형을 만들고, <code>insure_test.csv</code>(600건)의 청구액을 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 RMSE다.',
          files: ['insure_train.csv', 'insure_test.csv'], answer: 'insure_answer.csv', goal: { metric: 'rmse', max: 70 },
          checks: [
            { t: 'id 열(policy_id)을 특성에서 빼고 X와 y(claim)를 나눴다', pts: 5 },
            { t: 'describe로 살펴 bmi의 입력 오류(0)를 찾고, 0을 뺀 중앙값 등으로 바꿨다(학습·평가 데이터 모두)', pts: 10 },
            { t: '범주형 열(gender, smoker, plan, region)을 인코딩했고 학습·평가 데이터의 열이 같다', pts: 5 },
            { t: '검증 데이터를 떼어 RMSE를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 600행, 청구액 값, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 RMSE가 70 이하', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error

print(insure_train.describe())   # bmi의 최솟값이 0이다

y = insure_train['claim']
X = insure_train.drop(columns=['policy_id', 'claim'])
X_test = insure_test.drop(columns=['policy_id'])

# bmi 0은 있을 수 없는 값이라 결측으로 보고, 0을 뺀 중앙값으로 바꾼다
med = X.loc[X['bmi'] > 0, 'bmi'].median()
X['bmi'] = X['bmi'].replace(0, med)
X_test['bmi'] = X_test['bmi'].replace(0, med)

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['gender', 'smoker', 'plan', 'region'])
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42)
model = RandomForestRegressor(n_estimators=300, min_samples_leaf=3, random_state=42)
model.fit(X_tr, y_tr)
print('검증 RMSE:', round(mean_squared_error(y_val, model.predict(X_val)) ** 0.5, 2))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: 'isna()로는 0처럼 숫자로 적힌 입력 오류가 보이지 않으므로 describe()로 최솟값과 최댓값을 꼭 봅니다. 흡연자는 bmi가 높을수록 청구액이 훨씬 빨리 커지는데, 이런 상호작용은 단순한 선형회귀보다 나무를 쓰는 모형이 잘 잡습니다.' },
        { type: 'project', q: '원룸 월세 자료다. <code>rent_train.csv</code>(1,600건)로 월세(<code>rent</code>, 만 원)를 예측하는 모형을 만들고, <code>rent_test.csv</code>(600건)의 월세를 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. <code>floor</code>는 \'층/전체 층\'이고 반지하는 B1이다. 평가지표는 MAE다.',
          files: ['rent_train.csv', 'rent_test.csv'], answer: 'rent_answer.csv', goal: { metric: 'mae', max: 5 },
          checks: [
            { t: 'id 열(room_id)을 특성에서 빼고 X와 y(rent)를 나눴다', pts: 5 },
            { t: 'floor(\'3/15\', \'B1/5\')를 층과 전체 층 두 숫자 열로 나눴다(B1은 -1 등 숫자로)', pts: 10 },
            { t: '결측값(walk_min)을 학습 데이터로 구한 값으로 채우고 범주형 열(district)을 인코딩했다', pts: 5 },
            { t: '검증 데이터를 떼어 MAE를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 600행, 월세 값, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 MAE가 5 이하', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error

y = rent_train['rent']
X = rent_train.drop(columns=['room_id', 'rent'])
X_test = rent_test.drop(columns=['room_id'])

# floor '3/15' → 층 3, 전체 층 15. 반지하 'B1'은 -1층으로 본다
def split_floor(d):
    f = d['floor'].str.split('/', expand=True)
    d['floor_no'] = f[0].replace('B1', '-1').astype(int)
    d['floor_total'] = f[1].astype(int)
    return d.drop(columns=['floor'])
X, X_test = split_floor(X), split_floor(X_test)

med = X['walk_min'].median()
X['walk_min'] = X['walk_min'].fillna(med)
X_test['walk_min'] = X_test['walk_min'].fillna(med)

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['district'])
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42)
model = RandomForestRegressor(n_estimators=300, min_samples_leaf=3, random_state=42)
model.fit(X_tr, y_tr)
print('검증 MAE:', round(mean_absolute_error(y_val, model.predict(X_val)), 2))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: 'floor를 글자 그대로 원-핫 인코딩하면 \'3/15\'와 \'4/15\'가 서로 상관없는 값이 되어 층이 높을수록 비싸다는 관계를 배우지 못합니다. str.split(\'/\', expand=True)로 나누고 astype(int)로 숫자로 바꿉니다. 나누지 않고 풀면 MAE가 약 6으로 기준을 넘지 못합니다.' },
        { type: 'project', q: '카드 거래 자료다. <code>fraud_train.csv</code>(2,200건)로 이상거래 여부(<code>fraud</code>, 1이 이상거래)를 예측하는 모형을 만들고, <code>fraud_test.csv</code>(800건)의 이상거래 <b>확률</b>을 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 ROC-AUC다.',
          files: ['fraud_train.csv', 'fraud_test.csv'], answer: 'fraud_answer.csv', goal: { metric: 'roc_auc', min: 0.75 },
          checks: [
            { t: 'id 열(txn_id)을 특성에서 빼고 X와 y(fraud)를 나눴다', pts: 5 },
            { t: 'value_counts로 이상거래가 약 4%뿐인 것을 확인하고 stratify=y로 검증 데이터를 나눴다', pts: 10 },
            { t: '결측값(gap_min)을 채우고 범주형 열(merchant, foreign)을 인코딩했다', pts: 5 },
            { t: '검증 데이터로 ROC-AUC를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 800행, 0~1의 이상거래 확률, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 ROC-AUC가 0.75 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score

y = fraud_train['fraud']
print(y.value_counts())   # 1(이상거래)이 아주 적다
X = fraud_train.drop(columns=['txn_id', 'fraud'])
X_test = fraud_test.drop(columns=['txn_id'])

med = X['gap_min'].median()
X['gap_min'] = X['gap_min'].fillna(med)
X_test['gap_min'] = X_test['gap_min'].fillna(med)

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['merchant', 'foreign'])
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

# 양성이 적으므로 stratify로 검증 데이터에도 같은 비율이 들어가게 나눈다
X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
model = RandomForestClassifier(n_estimators=500, min_samples_leaf=10, class_weight='balanced', random_state=42)
model.fit(X_tr, y_tr)
print('검증 ROC-AUC:', round(roc_auc_score(y_val, model.predict_proba(X_val)[:, 1]), 4))

model.fit(X, y)
pred = model.predict_proba(X_test)[:, 1]   # 1(이상거래)일 확률
pd.DataFrame({'pred': pred}).to_csv('result.csv', index=False)`,
          e: '양성이 4%뿐이면 모든 거래를 0으로 예측해도 정확도가 96%라 정확도는 쓸모가 없습니다. 그래서 확률의 순서를 보는 ROC-AUC로 채점하며, predict가 아니라 predict_proba(X)[:, 1]을 냅니다. stratify=y가 없으면 검증 데이터에 이상거래가 거의 없어 검증 점수가 크게 흔들립니다.' },
        { type: 'project', q: '공정 자료다. <code>defect_train.csv</code>(1,900개)로 불량 여부(<code>defect</code>, 1이 불량)를 예측하는 모형을 만들고, <code>defect_test.csv</code>(700개)의 불량 여부(0 또는 1)를 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 F1(양성 1 기준)이다.',
          files: ['defect_train.csv', 'defect_test.csv'], answer: 'defect_answer.csv', goal: { metric: 'f1', min: 0.6 },
          checks: [
            { t: 'id 열(item_id)을 특성에서 빼고 X와 y(defect)를 나눴다', pts: 5 },
            { t: 'nunique()로 살펴 값이 하나뿐인 열(line)과 모든 행이 다른 열(serial)을 특성에서 뺐다', pts: 10 },
            { t: '결측값(pressure_bar)을 채우고 범주형 열(shift, material)을 인코딩했다', pts: 5 },
            { t: '검증 데이터를 떼어 F1을 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 700행, 0·1 클래스, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 F1이 0.6 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import f1_score

print(defect_train.nunique())   # line은 1가지, serial은 행 수만큼
y = defect_train['defect']
X = defect_train.drop(columns=['item_id', 'serial', 'line', 'defect'])
X_test = defect_test.drop(columns=['item_id', 'serial', 'line'])

med = X['pressure_bar'].median()
X['pressure_bar'] = X['pressure_bar'].fillna(med)
X_test['pressure_bar'] = X_test['pressure_bar'].fillna(med)

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['shift', 'material'])
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
model = RandomForestClassifier(n_estimators=300, min_samples_leaf=3, class_weight='balanced', random_state=42)
model.fit(X_tr, y_tr)
print('검증 F1:', round(f1_score(y_val, model.predict(X_val)), 4))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: 'serial처럼 행마다 값이 다른 글자 열을 원-핫 인코딩하면 열이 수천 개 생기고, 모형은 일련번호를 외우기만 해서 처음 보는 평가 데이터를 맞히지 못합니다. 이 데이터에서 열을 모두 인코딩하면 열이 2,600개를 넘고, 모범 코드와 같은 랜덤 포레스트로도 F1이 0.57에 그쳐 기준에 못 미칩니다(설정에 따라서는 0까지 떨어짐). 값이 하나뿐인 line도 아무 정보가 없습니다.' },
        { type: 'project', q: '온라인 강의 자료다. <code>course_train.csv</code>(1,800명)로 수료 여부(<code>complete</code>, 1이 수료)를 예측하는 모형을 만들고, <code>course_test.csv</code>(800명)의 수료 여부(0 또는 1)를 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 정확도(accuracy)다.',
          files: ['course_train.csv', 'course_test.csv'], answer: 'course_answer.csv', goal: { metric: 'accuracy', min: 0.8 },
          checks: [
            { t: 'id 열(learner_id)을 특성에서 빼고 X와 y(complete)를 나눴다', pts: 5 },
            { t: 'value_counts로 device·paid의 표기가 섞인 것(\'Mobile\', \' mobile\', \'yes\', \'Y\' 등)을 찾았다', pts: 5 },
            { t: 'str.strip()·str.lower() 등으로 표기를 하나로 맞춘 뒤 인코딩했다(학습·평가 데이터 모두)', pts: 10 },
            { t: '검증 데이터를 떼어 정확도를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 800행, 0·1 클래스, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 정확도가 0.8 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

print(course_train['device'].value_counts())   # 'Mobile', 'mobile ', 'MOBILE' ...

y = course_train['complete']
X = course_train.drop(columns=['learner_id', 'complete'])
X_test = course_test.drop(columns=['learner_id'])

# 앞뒤 공백을 지우고 소문자로 맞춘 뒤, yes/no는 y/n으로 바꾼다
for d in (X, X_test):
    d['device'] = d['device'].str.strip().str.lower()
    d['paid'] = d['paid'].str.strip().str.lower().replace({'yes': 'y', 'no': 'n'})
print(X['device'].unique(), X['paid'].unique())

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['device', 'paid'])
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
model = RandomForestClassifier(n_estimators=300, min_samples_leaf=5, random_state=42)
model.fit(X_tr, y_tr)
print('검증 정확도:', round(accuracy_score(y_val, model.predict(X_val)), 4))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: '\'Mobile\'과 \'mobile \'은 사람에게는 같지만 컴퓨터에는 다른 값이라, 그대로 인코딩하면 같은 기기가 여러 열로 흩어집니다. str.strip()으로 앞뒤 공백을 지우고 str.lower()로 소문자로 맞춘 뒤, yes·no처럼 뜻이 같은 말은 replace로 바꿉니다.' },
        { type: 'project', q: '항공편 자료다. <code>flight_train.csv</code>(1,800편)로 출발 지연 시간(<code>delay_min</code>, 분)을 예측하는 모형을 만들고, <code>flight_test.csv</code>(800편)의 지연 시간을 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. <code>dep_time</code>은 1435(14시 35분)처럼 시와 분을 붙인 숫자다. 평가지표는 RMSE다.',
          files: ['flight_train.csv', 'flight_test.csv'], answer: 'flight_answer.csv', goal: { metric: 'rmse', max: 9 },
          checks: [
            { t: 'id 열(flight_id)을 특성에서 빼고 X와 y(delay_min)를 나눴다', pts: 5 },
            { t: 'dep_time에서 시(// 100)와 분(% 100)을 나눠 새 열을 만들었다', pts: 10 },
            { t: '결측값(load_factor)을 채우고 범주형 열(airline)을 인코딩했다', pts: 5 },
            { t: '검증 데이터를 떼어 RMSE를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 800행, 지연 시간 값, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 RMSE가 9 이하', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error

y = flight_train['delay_min']
X = flight_train.drop(columns=['flight_id', 'delay_min'])
X_test = flight_test.drop(columns=['flight_id'])

# 1435 → 14시 35분. 시는 // 100, 분은 % 100
for d in (X, X_test):
    d['dep_hour'] = d['dep_time'] // 100
    d['dep_minute'] = d['dep_time'] % 100

med = X['load_factor'].median()
X['load_factor'] = X['load_factor'].fillna(med)
X_test['load_factor'] = X_test['load_factor'].fillna(med)

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['airline'])
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42)
model = RandomForestRegressor(n_estimators=300, min_samples_leaf=5, random_state=42)
model.fit(X_tr, y_tr)
print('검증 RMSE:', round(mean_squared_error(y_val, model.predict(X_val)) ** 0.5, 2))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: '1435와 1500은 25분 차이지만 숫자로는 65나 차이 나므로, 시각을 숫자 하나로 두면 간격이 고르지 않습니다. 몫(// 100)이 시, 나머지(% 100)가 분입니다. 나무 모형은 dep_time을 그대로 써도 어느 정도 맞히지만, 선형회귀처럼 간격을 그대로 믿는 모형에서는 차이가 큽니다.' },
        { type: 'project', q: '작물 자료다. <code>plant_train.csv</code>(1,900개)로 병해(<code>disease</code>: healthy·rust·blight·mildew)를 예측하는 모형을 만들고, <code>plant_test.csv</code>(700개)의 병해를 예측해 <code>result.csv</code>(열 이름 <code>pred</code>, 값은 병해 이름)로 저장하시오. 평가지표는 macro F1이다.',
          files: ['plant_train.csv', 'plant_test.csv'], answer: 'plant_answer.csv', goal: { metric: 'f1_macro', min: 0.65 },
          checks: [
            { t: 'id 열(sample_id)을 특성에서 빼고 X와 y(disease)를 나눴다', pts: 5 },
            { t: 'isna().mean()으로 결측 비율을 보고, 약 70%가 결측인 lab_ppm을 빼거나 결측 여부 열을 만든 뒤 채웠다', pts: 10 },
            { t: '범주형 열(region)을 인코딩하고, 적은 클래스를 고려했다(class_weight, stratify 등)', pts: 5 },
            { t: '검증 데이터를 떼어 macro F1을 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 700행, 병해 이름 중 하나, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 macro F1이 0.65 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import f1_score

print(plant_train.isna().mean().round(2))   # lab_ppm이 약 70% 결측
y = plant_train['disease']
X = plant_train.drop(columns=['sample_id', 'disease'])
X_test = plant_test.drop(columns=['sample_id'])

# 결측이 많은 열: 검사를 했는지(결측 여부)를 새 열로 남기고, 값은 학습 데이터의 중앙값으로 채운다
med = X['lab_ppm'].median()
for d in (X, X_test):
    d['lab_done'] = d['lab_ppm'].notna().astype(int)
    d['lab_ppm'] = d['lab_ppm'].fillna(med)

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['region'])
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
model = RandomForestClassifier(n_estimators=300, min_samples_leaf=3, class_weight='balanced', random_state=42)
model.fit(X_tr, y_tr)
print('검증 macro F1:', round(f1_score(y_val, model.predict(X_val), average='macro'), 4))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: '결측이 대부분인 열은 평균이나 중앙값으로 채우면 같은 값이 너무 많아져 정보가 흐려집니다. 열을 빼거나, 이 데이터처럼 증상이 있을 때 검사를 더 자주 했다면 "검사를 했는가"(notna)를 새 열로 남기는 것이 좋습니다. 값이 있는 행의 lab_ppm은 blight를 가르는 데 쓸모가 있습니다.' },
        { type: 'project', q: '호텔 예약 자료다. <code>hotel_train.csv</code>(2,000건)로 예약 취소 여부(<code>canceled</code>, 1이 취소)를 예측하는 모형을 만들고, <code>hotel_test.csv</code>(800건)의 취소 <b>확률</b>을 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 ROC-AUC다.',
          files: ['hotel_train.csv', 'hotel_test.csv'], answer: 'hotel_answer.csv', goal: { metric: 'roc_auc', min: 0.72 },
          checks: [
            { t: 'id 열(booking_id)을 특성에서 빼고 X와 y(canceled)를 나눴다', pts: 5 },
            { t: 'country의 value_counts를 보고, 건수가 적은 나라와 학습 데이터에 없는 나라(K41)를 etc 같은 하나의 값으로 묶었다', pts: 10 },
            { t: '결측값(children)을 채우고 범주형 열(country, deposit, channel)을 인코딩했다', pts: 5 },
            { t: '검증 데이터로 ROC-AUC를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 800행, 0~1의 취소 확률, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 ROC-AUC가 0.72 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score

y = hotel_train['canceled']
X = hotel_train.drop(columns=['booking_id', 'canceled'])
X_test = hotel_test.drop(columns=['booking_id'])

# 학습 데이터에서 30건 미만인 나라와 처음 보는 나라는 'etc'로 묶는다
cnt = X['country'].value_counts()
keep = cnt[cnt >= 30].index
for d in (X, X_test):
    d['country'] = d['country'].where(d['country'].isin(keep), 'etc')
print(X['country'].value_counts())

X['children'] = X['children'].fillna(0)
X_test['children'] = X_test['children'].fillna(0)

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['country', 'deposit', 'channel'])
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
model = RandomForestClassifier(n_estimators=300, min_samples_leaf=5, random_state=42)
model.fit(X_tr, y_tr)
print('검증 ROC-AUC:', round(roc_auc_score(y_val, model.predict_proba(X_val)[:, 1]), 4))

model.fit(X, y)
pd.DataFrame({'pred': model.predict_proba(X_test)[:, 1]}).to_csv('result.csv', index=False)`,
          e: '몇 건뿐인 범주는 모형이 배울 거리가 없고 열만 늘립니다. 학습 데이터에서 건수를 세어 기준보다 적은 값은 where로 etc로 바꾸고, 평가 데이터에도 같은 목록(keep)을 적용하면 처음 보는 나라도 etc가 됩니다. 취소에는 보증금 종류(deposit)와 예약을 미리 한 날 수(lead_days)가 크게 작용합니다.' },
        { type: 'project', q: '택시 운행 자료다. <code>taxi_train.csv</code>(1,800건)로 요금(<code>fare</code>, 원)을 예측하는 모형을 만들고, <code>taxi_test.csv</code>(800건)의 요금을 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 RMSE다.',
          files: ['taxi_train.csv', 'taxi_test.csv'], answer: 'taxi_answer.csv', goal: { metric: 'rmse', max: 1000 },
          checks: [
            { t: 'id 열(trip_id)을 특성에서 빼고 X와 y(fare)를 나눴다', pts: 5 },
            { t: '승차·하차 좌표의 차이로 이동 거리 열을 만들었다(위도 1도 ≈ 111km, 경도 1도 ≈ 88km 또는 하버사인 공식)', pts: 15 },
            { t: 'hour로 심야 여부 등 시간 특성을 썼다', pts: 5 },
            { t: '검증 데이터를 떼어 RMSE를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 800행, 요금 값, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 RMSE가 1000 이하', pts: 5 }
          ],
          model: R`import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error

y = taxi_train['fare']
X = taxi_train.drop(columns=['trip_id', 'fare'])
X_test = taxi_test.drop(columns=['trip_id'])

# 좌표 차이로 거리(km)를 만든다. 위도 1도 ≈ 111km, 서울에서 경도 1도 ≈ 88km
for d in (X, X_test):
    d['dist_km'] = np.sqrt(((d['dropoff_lat'] - d['pickup_lat']) * 111) ** 2 + ((d['dropoff_lon'] - d['pickup_lon']) * 88) ** 2)
    d['night'] = ((d['hour'] >= 22) | (d['hour'] < 4)).astype(int)

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42)
model = RandomForestRegressor(n_estimators=300, min_samples_leaf=3, random_state=42)
model.fit(X_tr, y_tr)
print('검증 RMSE:', round(mean_squared_error(y_val, model.predict(X_val)) ** 0.5, 1))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: '요금은 거리로 거의 정해지지만, 좌표 네 개를 따로 주면 모형이 "두 점 사이의 거리"를 스스로 만들지 못합니다. 좌표만으로 풀면 RMSE가 약 3,100원이고, 거리 열을 만들면 약 700원으로 줄어듭니다. 이처럼 문제의 뜻을 생각해 만든 파생 변수가 모형을 바꾸는 것보다 효과가 큰 경우가 많습니다.' },
        { type: 'project', q: '설비 자료다. <code>machine_train.csv</code>(1,900대)로 고장 여부(<code>failure</code>, 1이 고장)를 예측하는 모형을 <b>로지스틱 회귀</b>로 만들고, <code>machine_test.csv</code>(700대)의 고장 여부(0 또는 1)를 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 F1(양성 1 기준)이다.',
          files: ['machine_train.csv', 'machine_test.csv'], answer: 'machine_answer.csv', goal: { metric: 'f1', min: 0.6 },
          checks: [
            { t: 'id 열(unit_id)을 특성에서 빼고 X와 y(failure)를 나눴다', pts: 5 },
            { t: '결측값(tool_wear_min)을 채우고 범주형 열(type)을 인코딩했다', pts: 5 },
            { t: 'StandardScaler로 크기를 맞췄고, fit은 학습 데이터에만 하고 검증·평가 데이터는 transform만 했다', pts: 10 },
            { t: '고장이 적은 것을 고려했다(class_weight=\'balanced\', stratify 등)', pts: 5 },
            { t: 'result.csv: pred 열 하나, 700행, 0·1 클래스, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 F1이 0.6 이상', pts: 10 }
          ],
          model: R`from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import f1_score

print(machine_train.describe())   # rpm은 1,000대, vibration은 0.0x로 크기가 크게 다르다
y = machine_train['failure']
X = machine_train.drop(columns=['unit_id', 'failure'])
X_test = machine_test.drop(columns=['unit_id'])

med = X['tool_wear_min'].median()
X['tool_wear_min'] = X['tool_wear_min'].fillna(med)
X_test['tool_wear_min'] = X_test['tool_wear_min'].fillna(med)

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['type'], dtype=int)
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
sc = StandardScaler().fit(X_tr)   # fit은 학습 데이터에만
model = LogisticRegression(max_iter=1000, class_weight='balanced')
model.fit(sc.transform(X_tr), y_tr)
print('검증 F1:', round(f1_score(y_val, model.predict(sc.transform(X_val))), 4))

sc = StandardScaler().fit(X)      # 전체 학습 데이터로 다시
model.fit(sc.transform(X), y)
pd.DataFrame({'pred': model.predict(sc.transform(X_test))}).to_csv('result.csv', index=False)`,
          e: '로지스틱 회귀는 계수의 크기로 영향을 나타내므로, rpm(1,000대)과 vibration(0.0x)처럼 크기가 크게 다른 열은 표준화해야 학습이 잘 됩니다. 평가 데이터로 fit하면 평가 데이터의 정보가 학습에 새어 들어가므로, 학습 데이터로 구한 평균·표준편차를 그대로 씁니다. 고장이 17%뿐이라 class_weight=\'balanced\'를 주면 F1이 오릅니다.' },
        { type: 'project', q: '매장 매출 자료다. <code>store_train.csv</code>(2,000일)로 일 매출(<code>sales</code>, 천 원)을 예측하는 모형을 만들고, <code>store_test.csv</code>(600일)의 매출을 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 결정계수(R²)다.',
          files: ['store_train.csv', 'store_test.csv'], answer: 'store_answer.csv', goal: { metric: 'r2', min: 0.9 },
          checks: [
            { t: '두 데이터의 열을 비교해 평가 데이터에 없는 customers를 특성에서 뺐다', pts: 10 },
            { t: 'id 열(day_id)을 빼고 date에서 요일·월 등을 만들어 썼다', pts: 10 },
            { t: '범주형 열(store, size)을 인코딩했고 학습·평가 데이터의 열이 같다', pts: 5 },
            { t: '검증 데이터를 떼어 R²를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 600행, 매출 값, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 R²가 0.9 이상', pts: 5 }
          ],
          model: R`from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import r2_score

print(set(store_train.columns) - set(store_test.columns))   # {'sales', 'customers'}
y = store_train['sales']
# customers는 평가 데이터에 없으므로 특성에서 뺀다(그날이 끝나야 아는 값)
X = store_train.drop(columns=['day_id', 'sales', 'customers'])
X_test = store_test.drop(columns=['day_id'])

for d in (X, X_test):
    dt = pd.to_datetime(d['date'])
    d['weekday'] = dt.dt.day_of_week
    d['month'] = dt.dt.month
X, X_test = X.drop(columns=['date']), X_test.drop(columns=['date'])

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['store', 'size'])
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42)
model = RandomForestRegressor(n_estimators=300, min_samples_leaf=3, random_state=42)
model.fit(X_tr, y_tr)
print('검증 R2:', round(r2_score(y_val, model.predict(X_val)), 4))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: 'customers(그날의 손님 수)는 매출과 거의 같은 정보지만 그날이 끝나야 알 수 있고 평가 데이터에도 없습니다. 이 열로 학습하면 예측할 때 넣을 값이 없어 오류가 나므로, 처음에 set(train.columns) - set(test.columns)로 두 데이터의 열을 비교합니다. 매출은 주말과 매장 크기에 따라 크게 달라 요일 열이 중요합니다.' },
        { type: 'project', q: '헬스장 회원 자료다. <code>gym_train.csv</code>(1,800명)로 재등록 여부(<code>renew</code>, 1이 재등록)를 예측하는 모형을 만들고, <code>gym_test.csv</code>(800명)의 재등록 <b>확률</b>을 예측해 <code>result.csv</code>(열 이름 <code>pred</code>, 800행)로 저장하시오. 평가지표는 ROC-AUC다.',
          files: ['gym_train.csv', 'gym_test.csv'], answer: 'gym_answer.csv', goal: { metric: 'roc_auc', min: 0.86 },
          checks: [
            { t: 'dtypes로 monthly_fee가 글자(\'45,000원\')인 것을 찾아 쉼표와 \'원\'을 지우고 숫자로 바꿨다', pts: 10 },
            { t: 'id 열(member_id)을 빼고, 결측값(visits_last_month)을 학습 데이터로 구한 값으로 채웠다', pts: 5 },
            { t: '범주형 열(gender, plan, locker)을 인코딩했고 학습·평가 데이터의 열이 같다', pts: 5 },
            { t: '검증 데이터를 떼어 ROC-AUC를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 800행, 0~1의 재등록 확률, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 ROC-AUC가 0.86 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score

print(gym_train.dtypes)   # monthly_fee가 object(글자)다: '45,000원'
y = gym_train['renew']
X = gym_train.drop(columns=['member_id', 'renew'])
X_test = gym_test.drop(columns=['member_id'])

for d in (X, X_test):
    d['monthly_fee'] = d['monthly_fee'].str.replace(',', '').str.replace('원', '').astype(int)
med = X['visits_last_month'].median()
X['visits_last_month'] = X['visits_last_month'].fillna(med)
X_test['visits_last_month'] = X_test['visits_last_month'].fillna(med)

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['gender', 'plan', 'locker'], dtype=int)
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
model = RandomForestClassifier(n_estimators=300, min_samples_leaf=5, random_state=42)
model.fit(X_tr, y_tr)
print('검증 AUC:', round(roc_auc_score(y_val, model.predict_proba(X_val)[:, 1]), 4))

model.fit(X, y)
pd.DataFrame({'pred': model.predict_proba(X_test)[:, 1]}).to_csv('result.csv', index=False)`,
          e: '회비가 \'45,000원\'처럼 쉼표와 단위가 붙은 글자라 그대로는 크기를 비교할 수 없습니다. 숫자로 바꾸면 정답 파일과 비교한 ROC-AUC가 0.881인데, 글자 그대로 원-핫 인코딩하면 0.846, 열을 빼 버리면 0.812로 떨어집니다. 재등록 확률을 내야 하므로 predict가 아니라 predict_proba의 [:, 1]을 저장합니다.' },
        { type: 'project', q: '아파트 관리비 자료다. <code>apart_train.csv</code>(1,600건)로 월 관리비(<code>fee</code>, 천 원)를 예측하는 모형을 만들고, <code>apart_test.csv</code>(600건)의 관리비를 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 MAE다. 1평은 3.3058㎡다.',
          files: ['apart_train.csv', 'apart_test.csv'], answer: 'apart_answer.csv', goal: { metric: 'mae', max: 13 },
          checks: [
            { t: 'area에 \'84㎡\'와 \'25평\'이 섞인 것을 찾아, 숫자만 뽑고 평은 3.3058을 곱해 ㎡로 맞췄다', pts: 10 },
            { t: 'id 열(bill_id)을 빼고, 결측값(floor)을 학습 데이터로 구한 값으로 채웠다', pts: 5 },
            { t: '범주형 열(heating)을 인코딩했고 학습·평가 데이터의 열이 같다', pts: 5 },
            { t: '검증 데이터를 떼어 MAE를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 600행, 관리비 값, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 MAE가 13 이하', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error

print(apart_train['area'].str[-1].value_counts())   # 마지막 글자가 ㎡ 또는 평
y = apart_train['fee']
X = apart_train.drop(columns=['bill_id', 'fee'])
X_test = apart_test.drop(columns=['bill_id'])

def to_m2(s):
    v = s.str.extract(r'(\d+)')[0].astype(float)
    return v.where(~s.str.endswith('평'), v * 3.3058)   # 평이면 ㎡로 바꾼다

med = X['floor'].median()
for d in (X, X_test):
    d['area'] = to_m2(d['area'])
    d['floor'] = d['floor'].fillna(med)

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['heating'], dtype=int)
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42)
model = RandomForestRegressor(n_estimators=300, random_state=42)
model.fit(X_tr, y_tr)
print('검증 MAE:', round(mean_absolute_error(y_val, model.predict(X_val)), 2))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: '\'30평\'은 약 99㎡인데 숫자만 뽑으면 30㎡짜리 집과 같은 값이 되어 버립니다. 단위를 ㎡로 맞추면 MAE가 10.46이고, 숫자만 뽑고 단위를 무시하면 24.35로 두 배 넘게 나빠집니다. 값 뒤의 글자는 str[-1].value_counts()나 str.endswith로 먼저 확인합니다.' },
        { type: 'project', q: '태양광 발전 자료다. <code>solar_train.csv</code>(1,900건)로 시간당 발전량(<code>kwh</code>)을 예측하는 모형을 만들고, <code>solar_test.csv</code>(700건)의 발전량을 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 RMSE다. 발전소 용량은 S1 50kW, S2 100kW, S3 200kW다.',
          files: ['solar_train.csv', 'solar_test.csv'], answer: 'solar_answer.csv', goal: { metric: 'rmse', max: 5 },
          checks: [
            { t: 'describe()로 kwh의 최댓값이 용량보다 훨씬 큰 것(Wh로 적은 기록)을 찾아 그 행을 학습에서 뺐다', pts: 10 },
            { t: 'id 열(record_id)을 빼고, date에서 월을 만들고, 결측값(irradiance)을 채웠다', pts: 5 },
            { t: '범주형 열(site)을 인코딩했고 학습·평가 데이터의 열이 같다', pts: 5 },
            { t: '검증 데이터를 떼어 RMSE를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 700행, 발전량 값, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 RMSE가 5 이하', pts: 10 }
          ],
          model: R`import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error

print(solar_train['kwh'].describe())   # 최댓값이 10만이 넘는다
# 가장 큰 S3도 200kW라 한 시간에 200kWh를 넘을 수 없다 → Wh로 잘못 적은 행을 뺀다
train = solar_train[solar_train['kwh'] <= 200]
y = train['kwh']
X = train.drop(columns=['record_id', 'kwh'])
X_test = solar_test.drop(columns=['record_id'])

med = X['irradiance'].median()
for d in (X, X_test):
    d['month'] = pd.to_datetime(d['date']).dt.month
    d['irradiance'] = d['irradiance'].fillna(med)
X, X_test = X.drop(columns=['date']), X_test.drop(columns=['date'])

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['site'], dtype=int)
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42)
model = RandomForestRegressor(n_estimators=300, min_samples_leaf=2, random_state=42)
model.fit(X_tr, y_tr)
print('검증 RMSE:', round(np.sqrt(mean_squared_error(y_val, model.predict(X_val))), 2))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: '학습 데이터의 약 2%는 kWh 대신 Wh로 적혀 값이 1000배 큽니다. 평가 데이터의 정답은 모두 제대로 적혀 있으므로, 이 행을 빼면 RMSE가 4.52이고 그대로 학습하면 큰 값이 예측에 섞여 1,354가 됩니다. 이상값은 describe()의 최댓값과 문제에 주어진 조건(용량)을 비교해 찾습니다.' },
        { type: 'project', q: 'OTT 구독 자료다(기준일 2026-06-30). <code>subscribe_train.csv</code>(1,800명)로 해지 여부(<code>churn</code>, 1이 해지)를 예측하는 모형을 만들고, <code>subscribe_test.csv</code>(800명)의 해지 여부(0 또는 1)를 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 F1(양성 1 기준)이다.',
          files: ['subscribe_train.csv', 'subscribe_test.csv'], answer: 'subscribe_answer.csv', goal: { metric: 'f1', min: 0.6 },
          checks: [
            { t: 'join_date·last_login을 to_datetime으로 바꿔 기준일까지의 일수, 두 날짜 사이의 일수를 만들었다', pts: 10 },
            { t: 'id 열(user_id)과 날짜 글자 열을 빼고, 결측값(watch_hours)을 채우고 plan을 인코딩했다', pts: 5 },
            { t: '해지가 적은 것을 고려했다(class_weight=\'balanced\', stratify 등)', pts: 5 },
            { t: '검증 데이터를 떼어 F1을 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 800행, 0·1 클래스, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 F1이 0.6 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import f1_score

y = subscribe_train['churn']
X = subscribe_train.drop(columns=['user_id', 'churn'])
X_test = subscribe_test.drop(columns=['user_id'])

ref = pd.Timestamp('2026-06-30')   # 자료 기준일
med = X['watch_hours'].median()
for d in (X, X_test):
    join, last = pd.to_datetime(d['join_date']), pd.to_datetime(d['last_login'])
    d['idle_days'] = (ref - last).dt.days      # 마지막 접속 뒤 지난 날
    d['tenure_days'] = (last - join).dt.days   # 가입부터 마지막 접속까지
    d['watch_hours'] = d['watch_hours'].fillna(med)
X, X_test = X.drop(columns=['join_date', 'last_login']), X_test.drop(columns=['join_date', 'last_login'])

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['plan'], dtype=int)
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
model = RandomForestClassifier(n_estimators=300, min_samples_leaf=5, class_weight='balanced', random_state=42)
model.fit(X_tr, y_tr)
print('검증 F1:', round(f1_score(y_val, model.predict(X_val)), 4))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: '날짜 글자 자체보다 "마지막 접속 뒤 며칠이 지났나"가 해지를 가장 잘 알려 줍니다. 두 날짜로 일수를 만들면 F1이 0.649이고, 날짜 열을 빼고 학습하면 0.316입니다. 날짜 글자를 그대로 원-핫 인코딩하면 평가 데이터에만 있는 날짜가 많아 쓸모가 없습니다. 날짜끼리 빼면 Timedelta가 되고 .dt.days로 일수를 얻습니다.' },
        { type: 'project', q: '인사 자료다. <code>employee_train.csv</code>(1,800명)로 이직 여부(<code>leave</code>: Yes·No)를 예측하는 모형을 만들고, <code>employee_test.csv</code>(800명)의 이직 여부를 <b>1(이직)·0</b>으로 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 F1(양성 1 기준)이다.',
          files: ['employee_train.csv', 'employee_test.csv'], answer: 'employee_answer.csv', goal: { metric: 'f1', min: 0.62 },
          checks: [
            { t: '목표 변수 Yes·No를 1·0으로 바꿔 학습했고, 제출 값도 1·0이다', pts: 10 },
            { t: '순서가 있는 범주(education, satisfaction)를 순서대로 숫자로 바꾸고, dept·overtime을 인코딩했다', pts: 5 },
            { t: 'id 열(emp_id)을 빼고, 결측값(distance_km)을 채우고, 이직이 적은 것을 고려했다(class_weight 등)', pts: 5 },
            { t: '검증 데이터를 떼어 F1을 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 800행, 0·1 클래스, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 F1이 0.62 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import f1_score

print(employee_train['leave'].value_counts())   # Yes·No 글자. 제출은 1·0
y = employee_train['leave'].map({'Yes': 1, 'No': 0})
X = employee_train.drop(columns=['emp_id', 'leave'])
X_test = employee_test.drop(columns=['emp_id'])

edu = {'high_school': 0, 'college': 1, 'bachelor': 2, 'master': 3}
sat = {'low': 0, 'medium': 1, 'high': 2, 'very_high': 3}
med = X['distance_km'].median()
for d in (X, X_test):
    d['education'] = d['education'].map(edu)       # 순서가 있는 범주는 순서대로 숫자로
    d['satisfaction'] = d['satisfaction'].map(sat)
    d['distance_km'] = d['distance_km'].fillna(med)

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['dept', 'overtime'], dtype=int)
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
model = RandomForestClassifier(n_estimators=300, min_samples_leaf=5, class_weight='balanced', random_state=42)
model.fit(X_tr, y_tr)
print('검증 F1:', round(f1_score(y_val, model.predict(X_val)), 4))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: '학습 데이터의 목표는 Yes·No 글자지만 문제는 1·0으로 내라고 합니다. Yes·No를 그대로 제출하면 정답 파일의 1·0과 하나도 맞지 않아 F1이 0이 됩니다. education·satisfaction은 순서가 있어 순서대로 0, 1, 2, 3으로 바꾸면 열 하나로 순서를 담습니다(이 데이터에서는 원-핫 인코딩과 F1이 0.665·0.668로 비슷합니다).' },
        { type: 'project', q: '상품 리뷰 자료다. <code>review_train.csv</code>(1,900건)로 리뷰 감성(<code>sentiment</code>: neg·neu·pos)을 예측하는 모형을 만들고, <code>review_test.csv</code>(700건)의 감성을 예측해 <code>result.csv</code>(열 이름 <code>pred</code>, 값은 neg·neu·pos)로 저장하시오. 평가지표는 macro F1이다.',
          files: ['review_train.csv', 'review_test.csv'], answer: 'review_answer.csv', goal: { metric: 'f1_macro', min: 0.88 },
          checks: [
            { t: 'review 글을 단어로 나눠 보고, 단어마다 들어 있는지(0·1)를 열로 만들었다', pts: 10 },
            { t: 'id 열(review_id)과 원래 글 열(review)을 특성에서 뺐다', pts: 5 },
            { t: '범주형 열(category)을 인코딩했고 학습·평가 데이터의 열이 같다', pts: 5 },
            { t: '검증 데이터를 떼어 macro F1을 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 700행, neg·neu·pos 중 하나, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 macro F1이 0.88 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import f1_score

words = review_train['review'].str.split().explode().value_counts()
print(words)   # 별로·실망·좋아요·추천처럼 감성을 알려 주는 단어가 보인다
y = review_train['sentiment']
X = review_train.drop(columns=['review_id', 'sentiment'])
X_test = review_test.drop(columns=['review_id'])

for d in (X, X_test):
    for w in words.index:
        d['w_' + w] = d['review'].str.split().apply(lambda ws: int(w in ws))
X, X_test = X.drop(columns=['review']), X_test.drop(columns=['review'])

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['category'], dtype=int)
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
model = RandomForestClassifier(n_estimators=300, random_state=42)
model.fit(X_tr, y_tr)
print('검증 macro F1:', round(f1_score(y_val, model.predict(X_val), average='macro'), 4))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: '감성은 거의 리뷰 글의 단어로 정해집니다. 단어마다 들어 있는지를 0·1 열로 만들면 macro F1이 0.928이고, 글 열을 빼고 배송일·사진 여부 등만 쓰면 0.386입니다. 글을 단어로 나누는 방법은 str.split()이고, explode().value_counts()로 어떤 단어가 몇 번 나오는지 먼저 봅니다.' },
        { type: 'project', q: '카페 판매 자료다. <code>cafe_train.csv</code>(2025년 1~10월, 1,824건)로 하루 판매 잔 수(<code>cups</code>)를 예측하는 모형을 만들고, <code>cafe_test.csv</code>(2025년 11~12월, 366건)의 판매 잔 수를 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 결정계수(R²)다.',
          files: ['cafe_train.csv', 'cafe_test.csv'], answer: 'cafe_answer.csv', goal: { metric: 'r2', min: 0.93 },
          checks: [
            { t: '평가 기간이 학습 기간 뒤라는 것을 보고, 검증 데이터도 마지막 기간(예: 9~10월)으로 떼었다', pts: 10 },
            { t: 'date에서 요일을 만들었고, 학습에 없는 달(11·12월)이 나오는 월 열은 쓰지 않았다', pts: 5 },
            { t: 'id 열(row_id)을 빼고, 범주형 열(shop, location)을 인코딩했다', pts: 5 },
            { t: '검증 데이터의 R²를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 366행, 판매 잔 수, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 R²가 0.93 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import r2_score

print(cafe_train['date'].max(), cafe_test['date'].min())   # 2025-10-31, 2025-11-01: 평가는 그 뒤 기간
y = cafe_train['cups']
X = cafe_train.drop(columns=['row_id', 'cups'])
X_test = cafe_test.drop(columns=['row_id'])

for d in (X, X_test):
    d['weekday'] = pd.to_datetime(d['date']).dt.day_of_week
# 11·12월은 학습에 없는 달이라 월 열은 만들지 않는다(기온 temp_c가 계절을 대신한다)
X, X_test = X.drop(columns=['date']), X_test.drop(columns=['date'])

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['shop', 'location'], dtype=int)
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

# 검증도 시간 순서대로: 1~8월로 학습하고 9~10월로 확인한다
late = cafe_train['date'] >= '2025-09-01'
model = RandomForestRegressor(n_estimators=300, min_samples_leaf=3, random_state=42)
model.fit(X[~late], y[~late])
print('검증 R2(9~10월):', round(r2_score(y[late], model.predict(X[late])), 4))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: '평가 데이터가 학습 데이터보다 뒤의 기간이면, 무작위로 뗀 검증 데이터는 앞뒤 날짜의 정보를 함께 보아 점수가 실제보다 높게 나옵니다(무작위 검증 R² 0.971, 9~10월 검증 0.960, 실제 평가 0.961). 또 월 열을 넣으면 학습에 없는 11·12월을 10월처럼 다뤄 실제 평가 R²가 0.956으로 조금 내려갑니다.' },
        { type: 'project', q: '렌터카 자료다. <code>rentcar_train.csv</code>(1,800건)로 반납 지연 여부(<code>late</code>, 1이 지연)를 예측하는 모형을 만들고, <code>rentcar_test.csv</code>(800건)의 지연 여부(0 또는 1)를 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 정확도다. 예약 번호(<code>booking_id</code>)의 앞 두 글자는 지점(JJ 제주, GP 김포, BS 부산, IC 인천)이다.',
          files: ['rentcar_train.csv', 'rentcar_test.csv'], answer: 'rentcar_answer.csv', goal: { metric: 'accuracy', min: 0.76 },
          checks: [
            { t: 'booking_id에서 앞 두 글자(str[:2])로 지점 열을 만든 뒤 booking_id는 뺐다', pts: 10 },
            { t: '범주형 열(car_type, insurance, 지점)을 인코딩했고 학습·평가 데이터의 열이 같다', pts: 5 },
            { t: '지연 비율(약 47%)을 보고 정확도로 평가해도 되는지 확인했다', pts: 5 },
            { t: '검증 데이터를 떼어 정확도를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 800행, 0·1 클래스, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 정확도가 0.76 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

print(rentcar_train['late'].mean())   # 약 0.47: 두 클래스가 비슷해 정확도로 평가해도 된다
y = rentcar_train['late']
X = rentcar_train.drop(columns=['late'])
X_test = rentcar_test.copy()

for d in (X, X_test):
    d['branch'] = d['booking_id'].str[:2]   # 앞 두 글자 = 지점
X, X_test = X.drop(columns=['booking_id']), X_test.drop(columns=['booking_id'])
print(pd.crosstab(X['branch'], y, normalize='index'))   # 지점마다 지연 비율이 크게 다르다

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['car_type', 'insurance', 'branch'], dtype=int)
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
model = RandomForestClassifier(n_estimators=300, min_samples_leaf=5, random_state=42)
model.fit(X_tr, y_tr)
print('검증 정확도:', round(accuracy_score(y_val, model.predict(X_val)), 4))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: 'id 열은 보통 빼지만, 이 예약 번호는 앞 두 글자에 지점이라는 정보가 들어 있습니다. 제주(JJ)는 지연이 많고 인천(IC)은 적습니다. 지점 열을 만들면 정확도가 0.799이고, booking_id를 통째로 빼면 0.585로 거의 찍는 수준이 됩니다.' },
        { type: 'project', q: '의료비 자료다. <code>medcost_train.csv</code>(1,600명)로 연간 의료비(<code>cost</code>, 만 원)를 예측하는 모형을 <b>선형 회귀</b>로 만들고, <code>medcost_test.csv</code>(600명)의 의료비를 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 MAE다.',
          files: ['medcost_train.csv', 'medcost_test.csv'], answer: 'medcost_answer.csv', goal: { metric: 'mae', max: 100 },
          checks: [
            { t: 'skew()나 히스토그램으로 cost가 오른쪽으로 길게 치우친 것을 보고, np.log1p로 바꿔 학습했다', pts: 10 },
            { t: '예측값을 np.expm1로 원래 단위(만 원)로 되돌려 저장했다', pts: 5 },
            { t: 'id 열(person_id)을 빼고, 결측값(exercise_days)을 채우고, smoker·region을 인코딩했다', pts: 5 },
            { t: '검증 데이터를 떼어 원래 단위의 MAE를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 600행, 의료비 값, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 MAE가 100 이하', pts: 10 }
          ],
          model: R`import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error

print(medcost_train['cost'].skew())   # 약 2.7: 오른쪽으로 길게 치우쳤다
y = np.log1p(medcost_train['cost'])   # 로그로 바꾸면 치우침이 거의 사라진다
X = medcost_train.drop(columns=['person_id', 'cost'])
X_test = medcost_test.drop(columns=['person_id'])

med = X['exercise_days'].median()
X['exercise_days'] = X['exercise_days'].fillna(med)
X_test['exercise_days'] = X_test['exercise_days'].fillna(med)

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['smoker', 'region'], dtype=int)
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42)
model = LinearRegression().fit(X_tr, y_tr)
print('검증 MAE(만 원):', round(mean_absolute_error(np.expm1(y_val), np.expm1(model.predict(X_val))), 1))

model.fit(X, y)
pd.DataFrame({'pred': np.expm1(model.predict(X_test))}).to_csv('result.csv', index=False)`,
          e: '의료비는 흡연·만성질환이 있으면 몇 배로 늘어나는 곱셈 관계라 원래 값에 선형 회귀를 맞추면 큰 값에 끌려갑니다. log1p로 바꿔 학습하고 expm1로 되돌리면 MAE가 91.6이고, 원래 값 그대로 선형 회귀를 하면 113.1입니다. 로그로 학습한 모형의 예측값은 로그 단위이므로 되돌리지 않고 내면 전혀 맞지 않습니다.' },
        { type: 'project', q: '목장 자료다. <code>milk_train.csv</code>(1,780행)로 젖소의 하루 우유 생산량(<code>milk_l</code>, L)을 예측하는 모형을 만들고, <code>milk_test.csv</code>(700마리)의 생산량을 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 RMSE다.',
          files: ['milk_train.csv', 'milk_test.csv'], answer: 'milk_answer.csv', goal: { metric: 'rmse', max: 2.4 },
          checks: [
            { t: 'isna()로 목표 변수(milk_l)가 빈 행을 찾아 학습에서 뺐다', pts: 10 },
            { t: 'duplicated()로 똑같은 행을 찾아 drop_duplicates()로 지웠다', pts: 5 },
            { t: 'id 열(cow_id)을 빼고, 범주형 열(breed)을 인코딩했다', pts: 5 },
            { t: '검증 데이터를 떼어 RMSE를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 700행, 생산량 값, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 RMSE가 2.4 이하', pts: 10 }
          ],
          model: R`import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error

print(milk_train['milk_l'].isna().sum(), milk_train.duplicated().sum())   # 목표 결측 52행, 중복 80행
train = milk_train.drop_duplicates().dropna(subset=['milk_l'])
y = train['milk_l']
X = train.drop(columns=['cow_id', 'milk_l'])
X_test = milk_test.drop(columns=['cow_id'])

allx = pd.get_dummies(pd.concat([X, X_test]), columns=['breed'], dtype=int)
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42)
model = RandomForestRegressor(n_estimators=300, min_samples_leaf=3, random_state=42)
model.fit(X_tr, y_tr)
print('검증 RMSE:', round(np.sqrt(mean_squared_error(y_val, model.predict(X_val))), 3))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: '목표 변수가 빈 행이 있으면 fit에서 "Input y contains NaN" 오류가 납니다. 목표 값은 채워 넣을 수 없으므로 그 행을 뺍니다. 똑같은 행이 중복되면 검증할 때 학습에 쓴 행이 검증 데이터에도 들어가 점수가 실제보다 좋게 나오므로 먼저 지웁니다. 두 가지를 정리하면 RMSE가 2.17입니다.' },
        { type: 'project', q: '은행의 정기예금 전화 권유 자료다. <code>campaign_train.csv</code>(2,000명)로 가입 여부(<code>signup</code>, 1이 가입)를 예측하는 모형을 만들고, <code>campaign_test.csv</code>(1,000명)의 가입 여부(0 또는 1)를 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 F1(양성 1)이다. 가입한 사람은 10명 가운데 1명꼴이다.',
          files: ['campaign_train.csv', 'campaign_test.csv'], answer: 'campaign_answer.csv', goal: { metric: 'f1', min: 0.45 },
          checks: [
            { t: '검증(또는 교차검증)으로 구한 확률에 임계값을 바꿔 가며 F1을 비교해, 0.5가 아닌 알맞은 임계값을 정했다', pts: 10 },
            { t: 'id 열(client_id)을 빼고, 결측값(days_since)을 학습 데이터로 구한 값으로 채웠다', pts: 5 },
            { t: '범주형 열(job, prev_result, loan)을 인코딩했고 학습·평가 데이터의 열이 같다', pts: 5 },
            { t: '임계값을 평가 데이터의 정답이 아니라 학습 데이터만으로 정했다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 1,000행, 값은 0 또는 1(확률이 아님), 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 F1이 0.45 이상', pts: 10 }
          ],
          model: R`import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_predict
from sklearn.metrics import f1_score

print(campaign_train['signup'].mean())   # 약 0.10: 가입이 적다
y = campaign_train['signup']
X = campaign_train.drop(columns=['client_id', 'signup'])
X_test = campaign_test.drop(columns=['client_id'])
med = X['days_since'].median()
X['days_since'] = X['days_since'].fillna(med)
X_test['days_since'] = X_test['days_since'].fillna(med)
allx = pd.get_dummies(pd.concat([X, X_test]), columns=['job', 'prev_result', 'loan'], dtype=int)
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

model = RandomForestClassifier(n_estimators=300, min_samples_leaf=5, random_state=42)
# 5겹 교차검증: 행마다 그 행을 빼고 학습한 모형의 확률을 얻는다
p = cross_val_predict(model, X, y, cv=5, method='predict_proba')[:, 1]
cuts = np.arange(0.05, 0.6, 0.01)
scores = [f1_score(y, (p >= c).astype(int)) for c in cuts]
best = cuts[int(np.argmax(scores))]
print('임계값:', round(best, 2), '교차검증 F1:', round(max(scores), 4))

model.fit(X, y)
pred = (model.predict_proba(X_test)[:, 1] >= best).astype(int)
pd.DataFrame({'pred': pred}).to_csv('result.csv', index=False)`,
          e: "predict()는 확률이 0.5 이상일 때만 1로 봅니다. 가입이 10%뿐이면 확률이 0.5를 넘는 사람이 드물어 가입자를 대부분 놓치고 F1이 0.296에 그칩니다. 교차검증으로 F1이 가장 높은 임계값(0.25)을 찾아 적용하면 0.494로 오릅니다. class_weight='balanced'로 학습하는 방법도 있습니다(0.483). 임계값을 바꾸는 것은 0·1을 내는 지표에서만 뜻이 있고, 확률의 순서를 보는 ROC-AUC에는 영향이 없습니다." },
        { type: 'project', q: '우물물 수질 자료다. <code>water_train.csv</code>(1,800개)로 마실 수 있는지(<code>safe</code>, 1이 마실 수 있음)를 예측하는 모형을 만들고, <code>water_test.csv</code>(800개)의 마실 수 있을 확률을 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 ROC-AUC다.',
          files: ['water_train.csv', 'water_test.csv'], answer: 'water_answer.csv', goal: { metric: 'roc_auc', min: 0.8 },
          checks: [
            { t: 'dtypes로 ph·nitrate·turbidity가 글자로 읽힌 것을 보고 \'?\'와 \'-\'를 찾아, 결측으로 바꾸고 숫자 열로 만들었다', pts: 10 },
            { t: '그렇게 생긴 결측값을 학습 데이터로 구한 값으로 채웠다(평가 데이터도 같은 값)', pts: 5 },
            { t: 'id 열(sample_id)을 빼고 범주형 열(land_use)을 인코딩했다', pts: 5 },
            { t: '검증 데이터를 떼어 ROC-AUC를 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 800행, 0~1의 확률, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 ROC-AUC가 0.8 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score

print(water_train.dtypes)   # ph, nitrate, turbidity가 숫자가 아니다
print(water_train['ph'].value_counts().head(3))
y = water_train['safe']
X = water_train.drop(columns=['sample_id', 'safe'])
X_test = water_test.drop(columns=['sample_id'])

for c in ['ph', 'nitrate', 'turbidity']:
    X[c] = pd.to_numeric(X[c], errors='coerce')   # 숫자로 바꿀 수 없는 '?', '-'는 결측이 된다
    X_test[c] = pd.to_numeric(X_test[c], errors='coerce')
    med = X[c].median()
    X[c] = X[c].fillna(med)
    X_test[c] = X_test[c].fillna(med)
allx = pd.get_dummies(pd.concat([X, X_test]), columns=['land_use'], dtype=int)
X, X_test = allx.iloc[:len(X)], allx.iloc[len(X):]

X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
model = RandomForestClassifier(n_estimators=300, random_state=42)
model.fit(X_tr, y_tr)
print('검증 ROC-AUC:', round(roc_auc_score(y_val, model.predict_proba(X_val)[:, 1]), 4))

model.fit(X, y)
pd.DataFrame({'pred': model.predict_proba(X_test)[:, 1]}).to_csv('result.csv', index=False)`,
          e: "빈칸 대신 '?'나 '-'가 적혀 있으면 isna()로는 결측이 0개로 나오고, 열 전체가 글자로 읽힙니다. to_numeric(errors='coerce')는 숫자로 바꿀 수 없는 값을 결측으로 만들어 줍니다. 읽을 때 pd.read_csv(..., na_values=['?', '-'])로 해도 됩니다. 숫자로 고치면 ROC-AUC가 0.826이고, 글자 그대로 원-핫 인코딩하면 열이 1,891개로 늘고 0.555, 세 열을 빼 버리면 0.537입니다." },
        { type: 'project', q: '중고 휴대전화 자료다. <code>phone_train.csv</code>(1,800대)로 거래 가격(<code>price</code>, 만 원)을 예측하는 모형을 만들고, <code>phone_test.csv</code>(800대)의 가격을 예측해 <code>result.csv</code>(열 이름 <code>pred</code>)로 저장하시오. 평가지표는 MAE다. 모델 코드(<code>model_code</code>)는 200가지가 넘는다.',
          files: ['phone_train.csv', 'phone_test.csv'], answer: 'phone_answer.csv', goal: { metric: 'mae', max: 5 },
          checks: [
            { t: 'nunique()로 model_code의 종류가 많은 것을 보고, 모델마다 학습 데이터의 평균 가격을 구해 숫자 열로 바꿨다(타깃 인코딩)', pts: 10 },
            { t: '학습 데이터에 없는 모델 코드는 전체 평균 가격으로 채웠다', pts: 5 },
            { t: 'id 열(item_id)을 빼고, 결측값(box)을 채우고, grade·color를 인코딩했다', pts: 5 },
            { t: '검증할 때 모델별 평균을 학습용으로 나눈 부분에서만 구했다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 800행, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 MAE가 5 이하', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error

print(phone_train['model_code'].nunique())   # 200가지가 넘는다


def prepare(train, other):
    # 모델별 평균 가격은 train에서만 구해 두 표에 붙인다
    mean = train.groupby('model_code')['price'].mean()
    out = []
    for d in (train, other):
        x = d.drop(columns=['item_id', 'price'], errors='ignore').copy()
        x['model_mean'] = x['model_code'].map(mean).fillna(train['price'].mean())
        x['box'] = x['box'].fillna(train['box'].mode()[0])
        x['grade'] = x['grade'].map({'C': 0, 'B': 1, 'A': 2})
        out.append(x.drop(columns=['model_code']))
    both = pd.get_dummies(pd.concat(out), columns=['color'], dtype=int)
    return both.iloc[:len(train)], both.iloc[len(train):]


tr, val = train_test_split(phone_train, test_size=0.2, random_state=42)
X_tr, X_val = prepare(tr, val)
model = RandomForestRegressor(n_estimators=300, random_state=42)
model.fit(X_tr, tr['price'])
print('검증 MAE:', round(mean_absolute_error(val['price'], model.predict(X_val)), 4))

X, X_test = prepare(phone_train, phone_test)
model.fit(X, phone_train['price'])
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: "종류가 수백 가지인 범주를 원-핫 인코딩하면 열이 그만큼 늘고 열마다 1이 몇 개뿐이라 배우기 어렵습니다(MAE 14.2). 모델 코드를 빼 버리면 20.3으로 더 나빠집니다. 모델마다 평균 가격 하나로 바꾸면 3.9로 줄어듭니다. 다만 정답(가격)을 써서 만든 열이므로, 검증할 때 검증 데이터의 가격까지 넣어 평균을 구하면 점수가 실제보다 좋게 나옵니다. 처음 보는 모델은 평균이 없으므로 전체 평균으로 채웁니다." },
        { type: 'project', q: '손목 센서 자료다. 한 사람(<code>person</code>)이 여러 행에 나온다. <code>motion_train.csv</code>(56명, 1,792행)로 동작(<code>action</code>: sit·walk·run)을 예측하는 모형을 만들고, 학습 데이터에 없는 사람들의 자료인 <code>motion_test.csv</code>(24명, 768행)의 동작을 예측해 <code>result.csv</code>(열 이름 <code>pred</code>, 값은 동작 이름)로 저장하시오. 평가지표는 macro F1이다.',
          files: ['motion_train.csv', 'motion_test.csv'], answer: 'motion_answer.csv', goal: { metric: 'f1_macro', min: 0.7 },
          checks: [
            { t: '사람마다 센서의 기준값이 다른 것을 보고, 각 값에서 그 사람의 평균을 뺀 열을 만들었다(학습·평가 데이터 모두)', pts: 10 },
            { t: '검증 데이터를 행이 아니라 사람 단위로 나눴다(GroupShuffleSplit, GroupKFold 등)', pts: 5 },
            { t: 'row_id와 person을 특성에서 빼고, hand를 인코딩했다', pts: 5 },
            { t: '검증 데이터로 macro F1을 계산해 봤다', pts: 5 },
            { t: 'result.csv: pred 열 하나, 768행, sit·walk·run 중 하나, 인덱스 없이 저장', pts: 5 },
            { t: '정답 파일과 비교한 macro F1이 0.7 이상', pts: 10 }
          ],
          model: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import GroupShuffleSplit
from sklearn.metrics import f1_score

print(set(motion_train['person']) & set(motion_test['person']))   # 겹치는 사람이 없다
sensors = ['heart_rate', 'accel', 'skin_temp']


def prepare(d):
    x = d[sensors].copy()
    for c in sensors:
        x[c + '_diff'] = d[c] - d.groupby('person')[c].transform('mean')   # 그 사람의 평균과의 차이
    x['left'] = (d['hand'] == 'left').astype(int)
    return x


X, y, X_test = prepare(motion_train), motion_train['action'], prepare(motion_test)

# 같은 사람이 학습과 검증에 함께 들어가지 않게 사람 단위로 나눈다
split = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=42)
i, j = next(split.split(X, y, groups=motion_train['person']))
model = RandomForestClassifier(n_estimators=300, random_state=42)
model.fit(X.iloc[i], y.iloc[i])
print('검증 macro F1:', round(f1_score(y.iloc[j], model.predict(X.iloc[j]), average='macro'), 4))

model.fit(X, y)
pd.DataFrame({'pred': model.predict(X_test)}).to_csv('result.csv', index=False)`,
          e: "평소 심박수가 높은 사람은 앉아 있어도 다른 사람이 걸을 때만큼 높을 수 있습니다. 그래서 값 자체보다 그 사람의 평균과의 차이가 동작을 잘 알려 줍니다. 차이 열을 만들면 macro F1이 0.747이고, 센서 값만 쓰면 0.533입니다. 또 행을 무작위로 나누면 같은 사람이 학습과 검증에 함께 들어가 점수가 부풀려집니다(센서 값만 썼을 때 무작위 검증 0.635, 사람 단위 검증 0.537). 평균은 목표 변수가 아닌 센서 값으로 구하므로 평가 데이터에서도 계산할 수 있습니다." }
      ]
    }
  ]},
  // ============================================================ 4. 제3유형
  { no: 4, title: '제3유형', subs: [
    { no: 1, title: '통계 검정', topics: ['검정의 순서', 't검정', '카이제곱 검정', '분산분석', '상관과 회귀', '로지스틱 회귀'],
      lead: '가설을 세우고 검정 통계량과 p-value를 구해 결론을 내는 유형입니다. 함수 이름과 결과를 꺼내는 방법을 정리했습니다.',
      html: R`
<h2>검정의 순서</h2>
<ol>
<li>귀무가설(H0, 차이·관계가 없다)과 대립가설(H1)을 세웁니다. 양측인지 단측인지 확인합니다.</li>
<li>알맞은 검정을 고르고 통계량과 p-value를 구합니다.</li>
<li>p-value &lt; 유의수준(보통 0.05)이면 H0를 <b>기각</b>, 아니면 <b>채택</b>합니다.</li>
</ol>
<table>
<tr><th>상황</th><th>검정</th><th>scipy.stats</th></tr>
<tr><td>평균 하나를 기준값과 비교</td><td>단일표본 t</td><td><code>ttest_1samp(x, 기준값)</code></td></tr>
<tr><td>같은 대상의 전후</td><td>대응표본 t</td><td><code>ttest_rel(after, before)</code></td></tr>
<tr><td>서로 다른 두 집단</td><td>독립표본 t</td><td><code>ttest_ind(a, b, equal_var=True)</code></td></tr>
<tr><td>세 집단 이상 평균</td><td>일원분산분석</td><td><code>f_oneway(a, b, c)</code></td></tr>
<tr><td>범주 두 개의 관계</td><td>카이제곱 독립성</td><td><code>chi2_contingency(교차표)</code></td></tr>
<tr><td>범주 비율이 기대와 같은지</td><td>카이제곱 적합도</td><td><code>chisquare(관측, 기대)</code></td></tr>
<tr><td>정규분포인지</td><td>샤피로-윌크</td><td><code>shapiro(x)</code></td></tr>
<tr><td>분산이 같은지</td><td>레빈</td><td><code>levene(a, b)</code></td></tr>
<tr><td>정규성이 없을 때 두 집단</td><td>윌콕슨 순위합(만-위트니 U)</td><td><code>mannwhitneyu(a, b)</code></td></tr>
<tr><td>정규성이 없을 때 같은 대상의 전후</td><td>윌콕슨 부호순위</td><td><code>wilcoxon(before, after)</code></td></tr>
<tr><td>두 집단인데 분산이 다를 때</td><td>웰치 t</td><td><code>ttest_ind(a, b, equal_var=False)</code></td></tr>
<tr><td>정규분포를 가정한 등분산</td><td>바틀렛</td><td><code>bartlett(a, b, c)</code></td></tr>
<tr><td>성공 비율 하나를 기준값과 비교</td><td>이항검정</td><td><code>binomtest(성공 수, 전체 수, 기준 비율)</code></td></tr>
<tr><td>2×2 표의 기대빈도가 작을 때</td><td>피셔 정확 검정</td><td><code>fisher_exact(교차표)</code></td></tr>
<tr><td>순위 상관</td><td>스피어만 / 켄달</td><td><code>spearmanr(x, y)</code> / <code>kendalltau(x, y)</code></td></tr>
<tr><td>두 집단의 성공 비율 비교</td><td>두 비율 z검정</td><td>statsmodels <code>proportions_ztest([성공1, 성공2], [전체1, 전체2])</code></td></tr>
<tr><td>같은 대상의 전후가 범주 두 개(예·아니오)</td><td>맥니마</td><td>statsmodels <code>mcnemar(2×2 교차표, exact=False)</code></td></tr>
<tr><td>정규분포인지(표본이 클 때)</td><td>콜모고로프-스미르노프</td><td><code>kstest(x, 'norm', args=(평균, 표준편차))</code></td></tr>
</table>
<p>회귀에서 설명변수끼리 너무 닮았는지는 분산팽창요인(VIF, statsmodels <code>variance_inflation_factor</code>, 10 이상이면 다중공선성 의심)으로, 모형 두 개 중 어느 쪽이 나은지는 AIC(<code>model.aic</code>, 작을수록 좋음)나 수정된 R²로 봅니다.</p>

<div class="memo"><strong>함수 짝짓기</strong>기준값 하나 <code>ttest_1samp</code> · 전후 <code>ttest_rel</code> · 두 집단 <code>ttest_ind</code> · 세 집단 이상 <code>f_oneway</code> · 범주 둘 <code>chi2_contingency</code> · 비율이 기대와 같은지 <code>chisquare</code> · 정규성 <code>shapiro</code> · 등분산 <code>levene</code></div>

<h2>t검정</h2>
[[code]]
from scipy import stats
r = stats.ttest_rel(df['after'], df['before'])   # 차이 = after − before
print(r.statistic, r.pvalue)
stats.ttest_ind(a, b, equal_var=True)            # 등분산 가정(아니면 False: 웰치 t검정)
stats.ttest_1samp(x, 150, alternative='two-sided')   # 'less', 'greater'는 단측
[[/code]]
<p>대응표본 t검정은 차이(after − before)에 대한 단일표본 t검정과 같습니다. 인자 순서를 바꾸면 통계량의 부호가 바뀝니다.</p>
[[code]]
# 평균의 95% 신뢰구간: 표본평균 ± t값 × 표준오차
stats.t.interval(0.95, len(x) - 1, loc=x.mean(), scale=stats.sem(x))
# 두 집단 평균 차이(a − b)의 95% 신뢰구간
stats.ttest_ind(a, b).confidence_interval(0.95)
# 합동분산: 두 표본분산을 자유도로 가중평균
n, m = len(a), len(b)
sp2 = ((n - 1) * a.var() + (m - 1) * b.var()) / (n + m - 2)
# 두 분산의 F검정(양측): 큰 분산이 분자. a의 분산이 더 클 때
f = a.var() / b.var()
p = 2 * stats.f.sf(f, n - 1, m - 1)
[[/code]]
<p>평균 차이의 95% 신뢰구간에 0이 들어 있지 않으면 유의수준 0.05의 양측 검정에서 기각하는 것과 같습니다. 합동분산은 등분산을 가정한 독립표본 t검정이 쓰는 분산입니다.</p>

<h2>카이제곱 검정</h2>
[[code]]
ct = pd.crosstab(df['channel'], df['satisfied'])   # 교차표(관측 도수)
chi2, p, dof, expected = stats.chi2_contingency(ct)
obs = df['age_group'].value_counts().sort_index()
stats.chisquare(obs, f_exp=[len(df) * 0.25] * 4)   # 기대 도수는 합이 관측과 같게
[[/code]]
<p>2×2 교차표에서는 <code>chi2_contingency</code>가 연속성 수정(Yates)을 기본으로 합니다. 수정하지 않으려면 <code>correction=False</code>를 줍니다. 자유도는 (행 수 − 1) × (열 수 − 1)입니다.</p>

<h2>분산분석</h2>
[[code]]
from statsmodels.formula.api import ols
from statsmodels.stats.anova import anova_lm
stats.f_oneway(*[g['harvest'] for _, g in df.groupby('fertilizer')])   # 일원
model = ols('harvest ~ C(fertilizer) * C(soil)', data=df).fit()          # 이원(상호작용 포함)
print(anova_lm(model, typ=2))    # 행: 요인, 열: sum_sq, df, F, PR(>F)
[[/code]]
<p><code>C()</code>는 범주형으로 다루라는 뜻이고, <code>*</code>는 두 요인과 상호작용(<code>:</code>)을 모두 넣습니다. 결과 표에서 값은 <code>anova_lm(...).loc['C(soil)', 'F']</code>처럼 꺼냅니다.</p>
<p><code>sum_sq</code>는 제곱합이고, 이를 자유도로 나눈 것이 평균제곱(<code>mean_sq</code>, 기본인 <code>typ=1</code> 표에 나옴)입니다. F는 요인의 평균제곱 ÷ 잔차(<code>Residual</code>)의 평균제곱이고, 기각값은 <code>stats.f.ppf(0.95, 요인 자유도, 잔차 자유도)</code>입니다. F가 기각값보다 크면 기각합니다.</p>

<h2>상관과 회귀</h2>
[[code]]
stats.pearsonr(df['area'], df['price'])     # (상관계수, p-value)
stats.spearmanr(df['dist_station'], df['price'])
model = ols('price ~ area + rooms + age + dist_station', data=df).fit()
model.params        # 회귀계수
model.pvalues       # 계수마다 p-value
model.rsquared      # 결정계수
model.conf_int(0.05)                     # 95% 신뢰구간
model.predict(pd.DataFrame({'area': [84.5], 'rooms': [3], 'age': [12], 'dist_station': [0.6]}))
[[/code]]
<p>설명변수끼리 상관이 크면(다중공선성) 하나의 계수가 유의하지 않게 나올 수 있습니다. <code>model.summary()</code>로 표 전체를 볼 수 있습니다.</p>
[[code]]
s = model.get_prediction(new).summary_frame(alpha=0.05)   # new: 위 predict에 넣은 것과 같은 표
s[['mean_ci_lower', 'mean_ci_upper']]    # 평균에 대한 신뢰구간
s[['obs_ci_lower', 'obs_ci_upper']]      # 새 관측값 하나에 대한 예측구간(언제나 더 넓음)
model.get_influence().resid_studentized_internal   # 표준화 잔차: 절댓값이 2~3을 넘으면 이상값 의심
model.mse_resid ** 0.5                   # 잔차의 표준오차
# 앞 150행으로 학습하고 나머지로 평가
train, test = df.iloc[:150], df.iloc[150:]
m = ols('price ~ area + age', data=train).fit()
((test['price'] - m.predict(test)) ** 2).mean() ** 0.5     # 평가용 RMSE
[[/code]]
[[code]]
from statsmodels.stats.stattools import durbin_watson
durbin_watson(model.resid)     # 잔차의 자기상관: 2 근처면 없음, 0 쪽은 양, 4 쪽은 음의 자기상관
stats.shapiro(model.resid)     # 잔차의 정규성
[[/code]]
<p>회귀의 가정은 잔차가 서로 독립(더빈-왓슨), 정규분포(샤피로-윌크), 분산이 일정한 것입니다. <code>summary()</code> 표 아래에도 Durbin-Watson 값이 나옵니다.</p>

<div class="trap"><strong>헷갈리는 점</strong>p-value가 0.05보다 <b>작으면 기각</b>입니다. 그런데 정규성(<code>shapiro</code>)과 등분산(<code>levene</code>) 검정의 귀무가설은 "정규분포이다", "분산이 같다"이므로, 기각되면 가정이 <b>깨진</b> 것입니다. 대응표본 t검정은 인자 순서에 따라 부호가 바뀌고, 단측 검정은 <code>alternative</code>를 넣어야 합니다.</div>

<h2>로지스틱 회귀</h2>
[[code]]
import numpy as np
from statsmodels.formula.api import logit
model = logit('admit ~ gre + gpa + rank', data=df).fit()
model.params             # 로그 오즈의 변화량
np.exp(model.params)     # 오즈비: 1 늘 때 오즈가 몇 배가 되는지
-2 * model.llf           # 잔차 이탈도(deviance)
import statsmodels.api as sm
import statsmodels.formula.api as smf
g = smf.glm(
'admit ~ gre + gpa + rank', data=df, family=sm.families.Binomial()).fit()
g.deviance, g.null_deviance    # 잔차 이탈도, 영(절편만) 이탈도
[[/code]]
<p>영 이탈도 − 잔차 이탈도는 설명변수를 넣어 줄어든 이탈도로, 자유도가 설명변수 개수인 카이제곱 분포를 따릅니다(<code>stats.chi2.sf(차이, 자유도)</code>). p-value가 작으면 모형이 절편만 있는 모형보다 낫다고 봅니다. <code>glm</code>에 이항 분포(<code>Binomial</code>)를 주면 <code>logit</code>과 계수가 같습니다.</p>
<p>등급처럼 숫자로 적힌 범주는 <code>C(rank)</code>로 넣습니다. 첫 등급을 기준으로 등급마다 계수(<code>C(rank)[T.4]</code>)가 생기고, <code>np.exp</code>를 씌우면 기준 등급에 대한 오즈비입니다. 숫자 그대로 넣으면 한 등급마다 오즈가 같은 비율로 변한다고 가정합니다.</p>
<p>scikit-learn의 <code>LogisticRegression</code>은 기본으로 규제(penalty)가 들어가 계수가 statsmodels와 다르게 나옵니다. 계수·p-value를 묻는 제3유형은 statsmodels를 씁니다.</p>
`,
      quiz: [
        { type: 'task', q: '혈압약 임상 자료다. <code>group</code>이 drug인 환자의 복용 전(<code>before</code>)·후(<code>after</code>) 수축기 혈압이 달라졌는지 대응표본 t검정(양측)으로 확인하시오.', files: ['bp.csv'],
          parts: [
            { q: '복용 후 − 복용 전 차이의 평균 (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['-7.27'], tol: 0.01 },
            { q: '검정 통계량 t (after − before 기준, 소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['-7.448'], tol: 0.001 },
            { q: '유의수준 0.05에서 귀무가설을 기각하는가, 채택하는가? (기각 / 채택)', kind: 'text', ans: ['기각', '귀무가설 기각', 'reject'] }
          ],
          model: R`from scipy import stats
d = df[df['group'] == 'drug']
print(round((d['after'] - d['before']).mean(), 2))
r = stats.ttest_rel(d['after'], d['before'])
print(round(r.statistic, 3))
print('기각' if r.pvalue < 0.05 else '채택')`,
          e: '대응표본 t검정은 같은 환자의 전후 차이를 봅니다. ttest_rel(after, before)의 통계량은 차이(after − before)의 평균을 표준오차로 나눈 값이라, 혈압이 내려갔으면 음수입니다. 혈압이 평균 7.27 내려갔고 p-value가 0.05보다 작으므로, 전후 차이가 없다는 귀무가설을 기각합니다.' },
        { type: 'task', q: '혈압 변화량(<code>after</code> − <code>before</code>)이 drug 그룹과 placebo 그룹에서 다른지 등분산을 가정한 독립표본 t검정(양측)으로 확인하시오. 통계량은 drug − placebo 순서로 구한다.', files: ['bp.csv'],
          parts: [
            { q: '검정 통계량 t (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['-5.14'], tol: 0.001 },
            { q: 'p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.000'], tol: 0.001 },
            { q: '유의수준 0.05에서 귀무가설을 기각하는가, 채택하는가? (기각 / 채택)', kind: 'text', ans: ['기각', '귀무가설 기각', 'reject'] }
          ],
          model: R`from scipy import stats
df['diff'] = df['after'] - df['before']
a = df[df['group'] == 'drug']['diff']
b = df[df['group'] == 'placebo']['diff']
r = stats.ttest_ind(a, b, equal_var=True)
print(round(r.statistic, 3))
print(round(r.pvalue, 3))
print('기각' if r.pvalue < 0.05 else '채택')`,
          e: '서로 다른 환자 집단을 비교하므로 독립표본 t검정입니다. 등분산이 아니면 equal_var=False(웰치 t검정)를 씁니다. 평균 변화량은 drug가 −7.27, placebo가 −0.95이고 p-value가 0.05보다 작아 두 그룹의 변화량이 다르다고 봅니다.' },
        { type: 'task', q: 'placebo 그룹의 복용 전 혈압(<code>before</code>) 평균이 150과 다른지 단일표본 t검정(양측)으로 확인하시오.', files: ['bp.csv'],
          parts: [
            { q: '표본 평균 (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['149.7'], tol: 0.01 },
            { q: '검정 통계량 t (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['-0.18'], tol: 0.001 },
            { q: 'p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.858'], tol: 0.001 }
          ],
          model: R`from scipy import stats
x = df[df['group'] == 'placebo']['before']
print(round(x.mean(), 2))
r = stats.ttest_1samp(x, 150)
print(round(r.statistic, 3))
print(round(r.pvalue, 3))`,
          e: 'ttest_1samp는 t = (표본평균 − 150) / (표본표준편차 / √n)을 계산합니다. 표본 평균 149.7이 150과 거의 같아 t가 0에 가깝고, p-value 0.858이 0.05보다 커서 평균이 150과 다르다고 할 수 없습니다.' },
        { type: 'task', q: '학생 자료에서 <code>math</code> 점수의 정규성과, 성별(<code>gender</code>)에 따른 math 분산이 같은지 확인하시오.', files: ['students.csv'],
          parts: [
            { q: '샤피로-윌크 검정 통계량 W (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.996'], tol: 0.001 },
            { q: '샤피로-윌크 검정의 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.349'], tol: 0.001 },
            { q: '레빈 검정(성별 두 집단)의 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.658'], tol: 0.001 }
          ],
          model: R`from scipy import stats
r = stats.shapiro(df['math'])
print(round(r.statistic, 3))
print(round(r.pvalue, 3))
m = df[df['gender'] == 'M']['math']
f = df[df['gender'] == 'F']['math']
print(round(stats.levene(m, f).pvalue, 3))`,
          e: '두 검정 모두 귀무가설이 "정규분포를 따른다", "분산이 같다"입니다. p-value가 크면 가정을 받아들이고 t검정·분산분석을 씁니다. 여기서는 p-value가 0.349와 0.658로 모두 0.05보다 커서 정규성과 등분산을 가정할 수 있습니다.' },
        { type: 'task', q: '설문 자료에서 이용 경로(<code>channel</code>)와 만족 여부(<code>satisfied</code>)가 서로 관련이 있는지 카이제곱 독립성 검정으로 확인하시오.', files: ['survey.csv'],
          parts: [
            { q: '카이제곱 통계량 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['8.085'], tol: 0.001 },
            { q: '자유도', kind: 'num', ans: ['2'] },
            { q: 'p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.018'], tol: 0.001 }
          ],
          model: R`from scipy import stats
ct = pd.crosstab(df['channel'], df['satisfied'])
chi2, p, dof, expected = stats.chi2_contingency(ct)
print(round(chi2, 3))
print(dof)
print(round(p, 3))`,
          e: '교차표가 3×2이므로 자유도는 (3 − 1) × (2 − 1) = 2입니다. 2×2가 아니므로 연속성 수정은 적용되지 않습니다. p-value 0.018이 0.05보다 작아 이용 경로와 만족 여부는 관련이 있다고 봅니다. 만족한 비율은 app 66.4%, web 57.4%, store 45.3%입니다.' },
        { type: 'task', q: '설문 응답자의 연령대(<code>age_group</code>: 20s·30s·40s·50s) 비율이 모두 25%라고 할 수 있는지 카이제곱 적합도 검정으로 확인하시오.', files: ['survey.csv'],
          parts: [
            { q: '카이제곱 통계량 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['3.44'], tol: 0.001 },
            { q: 'p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.329'], tol: 0.001 },
            { q: '유의수준 0.05에서 귀무가설을 기각하는가, 채택하는가? (기각 / 채택)', kind: 'text', ans: ['채택', '귀무가설 채택', '기각하지 않음', '기각하지 못함', '기각 못함', 'accept'] }
          ],
          model: R`from scipy import stats
obs = df['age_group'].value_counts().sort_index()
exp = [len(df) * 0.25] * 4
r = stats.chisquare(obs, f_exp=exp)
print(round(r.statistic, 3))
print(round(r.pvalue, 3))
print('기각' if r.pvalue < 0.05 else '채택')`,
          e: '기대 도수는 전체 수 × 기대 비율입니다. 관측 도수와 기대 도수의 합이 같아야 chisquare가 오류 없이 계산합니다. 여기서는 300명이라 75명씩이고, p-value 0.329가 0.05보다 커서 비율이 모두 25%라는 귀무가설을 기각하지 못합니다.' },
        { type: 'task', q: '비료(<code>fertilizer</code>: A·B·C)에 따라 수확량(<code>harvest</code>) 평균이 다른지 일원분산분석으로 확인하시오.', files: ['crop.csv'],
          parts: [
            { q: 'F 통계량 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['11.326'], tol: 0.001 },
            { q: 'p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.000'], tol: 0.001 },
            { q: '유의수준 0.05에서 귀무가설을 기각하는가, 채택하는가? (기각 / 채택)', kind: 'text', ans: ['기각', '귀무가설 기각', 'reject'] }
          ],
          model: R`from scipy import stats
groups = [g['harvest'] for _, g in df.groupby('fertilizer')]
r = stats.f_oneway(*groups)
print(round(r.statistic, 3))
print(round(r.pvalue, 3))
print('기각' if r.pvalue < 0.05 else '채택')`,
          e: '귀무가설은 "세 비료의 평균 수확량이 모두 같다"입니다. 기각하면 적어도 한 쌍이 다르다는 뜻이고, 어느 쌍인지는 사후검정(투키 HSD 등)으로 봅니다. 여기서는 p-value가 0.05보다 작아 기각합니다.' },
        { type: 'task', q: '비료(<code>fertilizer</code>)와 토양(<code>soil</code>)의 상호작용을 포함한 이원분산분석으로 수확량(<code>harvest</code>)을 분석하시오. (statsmodels의 <code>ols</code>와 <code>anova_lm(typ=2)</code>)', files: ['crop.csv'],
          parts: [
            { q: '토양 요인 C(soil)의 F 통계량 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['17.183'], tol: 0.001 },
            { q: '상호작용 C(fertilizer):C(soil)의 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.944'], tol: 0.001 },
            { q: '상호작용 효과에 대한 귀무가설을 유의수준 0.05에서 기각하는가, 채택하는가? (기각 / 채택)', kind: 'text', ans: ['채택', '귀무가설 채택', '기각하지 않음', '기각하지 못함', '기각 못함', 'accept'] }
          ],
          model: R`from statsmodels.formula.api import ols
from statsmodels.stats.anova import anova_lm
model = ols('harvest ~ C(fertilizer) * C(soil)', data=df).fit()
t = anova_lm(model, typ=2)
print(round(t.loc['C(soil)', 'F'], 3))
p = t.loc['C(fertilizer):C(soil)', 'PR(>F)']
print(round(p, 3))
print('기각' if p < 0.05 else '채택')`,
          e: '상호작용이 유의하지 않으면 "비료의 효과가 토양에 따라 달라지지 않는다"고 봅니다. 결과 표의 행 이름은 식에 쓴 그대로(C(soil), C(fertilizer):C(soil))입니다. 여기서는 상호작용의 p-value가 0.944로 0.05보다 커서 귀무가설을 채택합니다.' },
        { type: 'task', q: '아파트 자료에서 변수 사이의 상관을 확인하시오.', files: ['house.csv'],
          parts: [
            { q: 'area와 price의 피어슨 상관계수 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.928'], tol: 0.001 },
            { q: 'dist_station과 price의 스피어만 순위상관계수 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['-0.239'], tol: 0.001 },
            { q: 'age와 price의 피어슨 상관이 0이라는 귀무가설을 유의수준 0.05에서 기각하는가, 채택하는가? (기각 / 채택)', kind: 'text', ans: ['기각', '귀무가설 기각', 'reject'] }
          ],
          model: R`from scipy import stats
print(round(stats.pearsonr(df['area'], df['price'])[0], 3))
print(round(stats.spearmanr(df['dist_station'], df['price'])[0], 3))
p = stats.pearsonr(df['age'], df['price'])[1]
print('기각' if p < 0.05 else '채택')`,
          e: '피어슨은 직선 관계, 스피어만은 순위(단조) 관계를 봅니다. 두 함수 모두 (계수, p-value)를 돌려줍니다. 면적과 가격은 강한 양의 상관이고, 역까지의 거리와 가격은 약한 음의 상관입니다. 나이와 가격의 피어슨 상관계수는 −0.179이고 p-value 0.011이 0.05보다 작아 기각합니다.' },
        { type: 'task', q: '아파트 가격(<code>price</code>)을 <code>area</code>, <code>rooms</code>, <code>age</code>, <code>dist_station</code>으로 설명하는 다중선형회귀(statsmodels <code>ols</code>)를 적합하시오.', files: ['house.csv'],
          parts: [
            { q: 'area의 회귀계수 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['4.512'], tol: 0.001 },
            { q: '결정계수 R² (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.945'], tol: 0.001 },
            { q: '유의수준 0.05에서 유의하지 않은 설명변수의 이름', kind: 'text', ans: ['rooms'] }
          ],
          model: R`from statsmodels.formula.api import ols
model = ols('price ~ area + rooms + age + dist_station', data=df).fit()
print(round(model.params['area'], 3))
print(round(model.rsquared, 3))
pv = model.pvalues.drop('Intercept')
print(', '.join(pv[pv >= 0.05].index))`,
          e: 'rooms는 area와 상관이 커서(넓은 집일수록 방이 많음) area가 이미 설명한 몫을 빼면 따로 설명하는 것이 거의 없습니다. 두 변수의 상관계수는 0.644이고 rooms의 p-value는 0.916입니다. 설명변수끼리 상관이 크면 다중공선성을 의심하지만, 여기서는 VIF가 1.7 정도라 심하지는 않습니다.' },
        { type: 'task', q: '아파트 가격을 설명하는 다중선형회귀 모형(statsmodels <code>ols</code>, <code>price ~ area + rooms + age + dist_station</code>)을 적합해 예측값과 신뢰구간을 구하시오.', files: ['house.csv'],
          parts: [
            { q: 'area 84.5, rooms 3, age 12, dist_station 0.6인 아파트의 예측 가격 (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['436.18'], tol: 0.01 },
            { q: 'age 회귀계수의 95% 신뢰구간 하한 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['-2.151'], tol: 0.001 },
            { q: '수정된 결정계수 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.944'], tol: 0.001 }
          ],
          model: R`from statsmodels.formula.api import ols
model = ols('price ~ area + rooms + age + dist_station', data=df).fit()
new = pd.DataFrame({'area': [84.5], 'rooms': [3], 'age': [12], 'dist_station': [0.6]})
print(round(model.predict(new).iloc[0], 2))
print(round(model.conf_int(alpha=0.05).loc['age', 0], 3))
print(round(model.rsquared_adj, 3))`,
          e: 'predict에는 학습 때와 같은 열 이름의 DataFrame을 넣습니다. conf_int()는 열 0이 하한, 열 1이 상한입니다. 수정된 결정계수(rsquared_adj)는 설명변수의 수를 감안해 결정계수보다 조금 작습니다.' },
        { type: 'task', q: '대학원 지원 자료에서 합격 여부(<code>admit</code>)를 <code>gre</code>, <code>gpa</code>, <code>rank</code>(숫자 그대로)로 설명하는 로지스틱 회귀(statsmodels <code>logit</code>)를 적합하시오.', files: ['admit.csv'],
          parts: [
            { q: 'gpa의 회귀계수 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.91'], tol: 0.001 },
            { q: 'gpa의 오즈비 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['2.483'], tol: 0.001 },
            { q: '잔차 이탈도(−2 × 로그우도) (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['298.09'], tol: 0.01 }
          ],
          model: R`import numpy as np
from statsmodels.formula.api import logit
model = logit('admit ~ gre + gpa + rank', data=df).fit(disp=0)
print(round(model.params['gpa'], 3))
print(round(np.exp(model.params['gpa']), 3))
print(round(-2 * model.llf, 2))`,
          e: '오즈비 = e<sup>계수</sup>입니다. gpa가 1 오르면 합격 오즈가 오즈비만큼 곱해집니다. fit(disp=0)은 반복 계산 메시지를 숨깁니다. 여기서는 gpa가 1 오르면 오즈가 약 2.48배가 됩니다.' },
        { type: 'task', q: '대학원 지원 자료 300명으로 합격 여부(<code>admit</code>)를 <code>gre</code>, <code>gpa</code>, <code>rank</code>(숫자 그대로)로 설명하는 로지스틱 회귀(statsmodels <code>logit</code>)를 적합하고 결과를 해석하시오.', files: ['admit.csv'],
          parts: [
            { q: 'gre 회귀계수의 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.003'], tol: 0.001 },
            { q: '다른 변수가 같고 gre가 100점 오를 때의 오즈비 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['1.546'], tol: 0.001 },
            { q: 'gre 600, gpa 3.5, rank 2인 지원자의 예측 합격 확률 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.309'], tol: 0.001 }
          ],
          model: R`import numpy as np
from statsmodels.formula.api import logit
model = logit('admit ~ gre + gpa + rank', data=df).fit(disp=0)
print(round(model.pvalues['gre'], 3))
print(round(np.exp(100 * model.params['gre']), 3))
new = pd.DataFrame({'gre': [600], 'gpa': [3.5], 'rank': [2]})
print(round(model.predict(new).iloc[0], 3))`,
          e: 'x가 k만큼 오르면 오즈는 e<sup>k × 계수</sup>배가 됩니다. 1점 오를 때의 오즈비에 100을 곱하면 안 되고, 계수에 100을 곱한 뒤 지수를 취합니다. logit의 predict는 확률을 돌려줍니다.' },
        { type: 'task', q: '대학원 지원 자료를 행 순서대로 앞 200명은 학습용, 뒤 100명은 평가용으로 나누시오. 학습용으로 <code>admit ~ gre + gpa + rank</code> 로지스틱 회귀(statsmodels <code>logit</code>)를 적합하시오.', files: ['admit.csv'],
          parts: [
            { q: '유의수준 0.05에서 유의하지 않은 설명변수의 이름', kind: 'text', ans: ['gpa'] },
            { q: '학습용 모형의 잔차 이탈도(−2 × 로그우도) (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['187.61'], tol: 0.01 },
            { q: '예측 확률 0.5 이상을 합격(1)으로 볼 때 평가용의 정확도 (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['0.73'], tol: 0.01 }
          ],
          model: R`from statsmodels.formula.api import logit
train, test = df.iloc[:200], df.iloc[200:]
model = logit('admit ~ gre + gpa + rank', data=train).fit(disp=0)
pv = model.pvalues.drop('Intercept')
print(', '.join(pv[pv >= 0.05].index))
print(round(-2 * model.llf, 2))
pred = (model.predict(test) >= 0.5).astype(int)
print(round((pred == test['admit']).mean(), 2))`,
          e: '나누는 방법이 문제에 적혀 있으면 무작위로 섞지 말고 그대로 자릅니다. 정확도는 예측과 실제가 같은 비율이라 == 비교의 평균으로 구할 수 있고, 오분류율은 1 − 정확도입니다. gpa는 p-value가 0.374로 0.05보다 커서 유의하지 않습니다.' },
        { type: 'task', q: '통신사 고객 자료에서 이탈 여부(<code>churn</code>)를 가입 개월 수(<code>tenure</code>), 월 요금(<code>monthly_fee</code>), 상담 횟수(<code>support_calls</code>)로 설명하는 로지스틱 회귀(statsmodels <code>logit</code>)를 적합하시오.', files: ['churn_train.csv'],
          parts: [
            { q: 'support_calls의 오즈비 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['1.417'], tol: 0.001 },
            { q: 'tenure의 회귀계수 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['-0.039'], tol: 0.001 },
            { q: 'tenure 12, monthly_fee 70, support_calls 2인 고객의 예측 이탈 확률 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.543'], tol: 0.001 }
          ],
          model: R`import numpy as np
from statsmodels.formula.api import logit
model = logit('churn ~ tenure + monthly_fee + support_calls', data=df).fit(disp=0)
print(round(np.exp(model.params['support_calls']), 3))
print(round(model.params['tenure'], 3))
new = pd.DataFrame({'tenure': [12], 'monthly_fee': [70], 'support_calls': [2]})
print(round(model.predict(new).iloc[0], 3))`,
          e: '상담을 한 번 더 할 때마다 이탈 오즈가 약 1.4배가 됩니다. tenure의 계수는 음수이므로 오래 가입한 고객일수록 이탈할 오즈가 작습니다. 오즈비가 1보다 작은 것과 같은 뜻입니다.' },
        { type: 'task', q: '학생 자료에서 <code>math</code>를 <code>study_hours</code>, <code>sleep_hours</code>, <code>absences</code>로 설명하는 다중선형회귀(statsmodels <code>ols</code>)를 적합하시오.', files: ['students.csv'],
          parts: [
            { q: '결정계수(R²) (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.472'], tol: 0.001 },
            { q: 'study_hours의 회귀계수 (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['7.53'], tol: 0.01 },
            { q: '유의수준 0.05에서 유의한 설명변수의 이름', kind: 'text', ans: ['study_hours'] }
          ],
          model: R`from statsmodels.formula.api import ols
model = ols('math ~ study_hours + sleep_hours + absences', data=df).fit()
print(round(model.rsquared, 3))
print(round(model.params['study_hours'], 2))
pv = model.pvalues.drop('Intercept')
print(', '.join(pv[pv < 0.05].index))`,
          e: '다른 변수가 같을 때 공부 시간이 1시간 늘면 수학 점수가 평균 7.53점 높습니다. 절편의 p-value는 설명변수가 아니므로 빼고 봅니다.' },
        { type: 'task', q: '학생 자료에서 <code>english</code>를 <code>study_hours</code>와 범주형 변수 <code>club</code>(N·Y), <code>gender</code>(F·M)로 설명하는 선형회귀(statsmodels <code>ols(\'english ~ study_hours + C(club) + C(gender)\')</code>)를 적합하시오.', files: ['students.csv'],
          parts: [
            { q: '다른 변수가 같을 때 남학생(M)과 여학생(F)의 english 차이를 나타내는 회귀계수 (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['-3.22'], tol: 0.01 },
            { q: '그 회귀계수의 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.014'], tol: 0.001 },
            { q: 'study_hours 5, club Y, gender F인 학생의 예측 english (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['73.03'], tol: 0.01 }
          ],
          model: R`from statsmodels.formula.api import ols
model = ols('english ~ study_hours + C(club) + C(gender)', data=df).fit()
print(round(model.params['C(gender)[T.M]'], 2))
print(round(model.pvalues['C(gender)[T.M]'], 3))
new = pd.DataFrame({'study_hours': [5], 'club': ['Y'], 'gender': ['F']})
print(round(model.predict(new).iloc[0], 2))`,
          e: 'C()로 감싸면 범주형 변수가 더미변수로 바뀌고, 알파벳 순서로 첫 범주(F)가 기준이 됩니다. C(gender)[T.M]은 기준인 F보다 M이 평균 몇 점 높은지를 뜻하므로 음수면 남학생이 낮습니다.' },
        { type: 'task', q: '출신 대학 등급(<code>rank</code>: 1~4)과 합격 여부(<code>admit</code>)가 서로 관련이 있는지 카이제곱 독립성 검정으로 확인하시오.', files: ['admit.csv'],
          parts: [
            { q: '카이제곱 통계량 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['30.784'], tol: 0.001 },
            { q: '자유도', kind: 'num', ans: ['3'] },
            { q: '유의수준 0.05에서 귀무가설을 기각하는가, 채택하는가? (기각 / 채택)', kind: 'text', ans: ['기각', '귀무가설 기각', 'reject'] }
          ],
          model: R`from scipy import stats
ct = pd.crosstab(df['rank'], df['admit'])
chi2, p, dof, expected = stats.chi2_contingency(ct)
print(round(chi2, 3))
print(dof)
print('기각' if p < 0.05 else '채택')`,
          e: '숫자로 적힌 등급도 범주로 보고 교차표를 만듭니다. 교차표가 4×2이므로 자유도는 (4 − 1) × (2 − 1) = 3입니다. 귀무가설(서로 독립)을 기각하므로 등급과 합격은 관련이 있습니다.' },
        { type: 'task', q: '쇼핑몰은 주문의 카테고리(<code>category</code>) 비율을 Food 30%, Fashion 25%, Beauty 15%, Electronics 15%, Sports 15%로 예상했다. 실제 주문이 예상과 맞는지 카이제곱 적합도 검정으로 확인하시오.', files: ['shop.csv'],
          parts: [
            { q: '카이제곱 통계량 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['2.109'], tol: 0.001 },
            { q: 'p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.716'], tol: 0.001 },
            { q: '유의수준 0.05에서 귀무가설을 기각하는가, 채택하는가? (기각 / 채택)', kind: 'text', ans: ['채택', '귀무가설 채택', '기각하지 않음', '기각하지 못함', '기각 못함', 'accept'] }
          ],
          model: R`from scipy import stats
ratio = pd.Series({'Food': 0.30, 'Fashion': 0.25, 'Beauty': 0.15, 'Electronics': 0.15, 'Sports': 0.15})
obs = df['category'].value_counts().reindex(ratio.index)
r = stats.chisquare(obs, f_exp=ratio * len(df))
print(round(r.statistic, 3))
print(round(r.pvalue, 3))
print('기각' if r.pvalue < 0.05 else '채택')`,
          e: 'value_counts()는 많은 순서로 정렬하므로 reindex로 예상 비율과 순서를 맞춰야 합니다. f_exp에는 비율이 아니라 기대빈도(비율 × 전체 건수)를 넣습니다. 채택이면 예상 비율과 다르다고 볼 근거가 없습니다.' },
        { type: 'task', q: '반(<code>class</code>: A·B·C·D)에 따라 <code>math</code> 평균이 다른지 일원분산분석으로 확인하시오.', files: ['students.csv'],
          parts: [
            { q: '검정 통계량 F (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['5.173'], tol: 0.001 },
            { q: 'p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.002'], tol: 0.001 },
            { q: '유의수준 0.05에서 귀무가설을 기각하는가, 채택하는가? (기각 / 채택)', kind: 'text', ans: ['기각', '귀무가설 기각', 'reject'] }
          ],
          model: R`from scipy import stats
groups = [g['math'] for _, g in df.groupby('class')]
r = stats.f_oneway(*groups)
print(round(r.statistic, 3))
print(round(r.pvalue, 3))
print('기각' if r.pvalue < 0.05 else '채택')`,
          e: '귀무가설은 네 반의 평균이 모두 같다는 것입니다. 기각하면 적어도 한 반의 평균이 다르다는 뜻일 뿐, 어느 반이 다른지는 투키 같은 사후검정으로 확인합니다. 여기서는 p-value 0.002가 0.05보다 작아 기각합니다.' },
        { type: 'task', q: '비료(<code>fertilizer</code>: A·B·C)에 따른 수확량(<code>harvest</code>) 차이를 투키(Tukey) 사후검정(statsmodels <code>pairwise_tukeyhsd</code>, 유의수준 0.05)으로 확인하시오.', files: ['crop.csv'],
          parts: [
            { q: '평균 차이가 유의한 비료 쌍의 수', kind: 'num', ans: ['2'] },
            { q: 'A와 C의 평균 차이(C − A) (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['5.323'], tol: 0.001 },
            { q: 'A와 B를 비교한 보정된 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.441'], tol: 0.001 }
          ],
          model: R`from statsmodels.stats.multicomp import pairwise_tukeyhsd
r = pairwise_tukeyhsd(df['harvest'], df['fertilizer'], alpha=0.05)   # 쌍의 순서: A-B, A-C, B-C
print(int(r.reject.sum()))
print(round(r.meandiffs[1], 3))
print(round(r.pvalues[0], 3))`,
          e: '사후검정은 분산분석에서 차이가 있다고 나온 뒤 어느 쌍이 다른지 봅니다. t검정을 여러 번 하면 제1종 오류가 커지므로 보정한 p-value를 씁니다. print(r)로 표를 보면 쌍의 순서를 확인할 수 있습니다.' },
        { type: 'task', q: '혈압 변화량(<code>after</code> − <code>before</code>)을 그룹(<code>group</code>)과 성별(<code>sex</code>)의 상호작용을 포함한 이원분산분석(statsmodels <code>ols</code>, <code>anova_lm(typ=2)</code>)으로 분석하시오.', files: ['bp.csv'],
          parts: [
            { q: 'group의 검정 통계량 F (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['22.458'], tol: 0.001 },
            { q: '상호작용(group:sex)의 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.6'], tol: 0.001 },
            { q: '유의수준 0.05에서 주효과가 유의한 요인의 이름', kind: 'text', ans: ['group', 'C(group)'] }
          ],
          model: R`from statsmodels.formula.api import ols
from statsmodels.stats.anova import anova_lm
df['change'] = df['after'] - df['before']
table = anova_lm(ols('change ~ C(group) * C(sex)', data=df).fit(), typ=2)
print(round(table.loc['C(group)', 'F'], 3))
print(round(table.loc['C(group):C(sex)', 'PR(>F)'], 3))
main = table.loc[['C(group)', 'C(sex)'], 'PR(>F)']
print(', '.join(main[main < 0.05].index))`,
          e: '상호작용이 유의하지 않으므로 약의 효과가 성별에 따라 다르다고 볼 근거가 없습니다. 이럴 때는 주효과를 그대로 해석할 수 있고, 그룹(약·위약)에 따라 혈압 변화량이 다릅니다.' },
        { type: 'task', q: '설문 자료에서 이용 경로(<code>channel</code>: app·store·web)에 따라 만족도 점수(<code>score</code>)가 다른지, 정규분포를 가정하지 않는 크루스칼-월리스 검정으로 확인하시오.', files: ['survey.csv'],
          parts: [
            { q: '검정 통계량 H (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['9.495'], tol: 0.001 },
            { q: 'p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.009'], tol: 0.001 },
            { q: '유의수준 0.05에서 귀무가설을 기각하는가, 채택하는가? (기각 / 채택)', kind: 'text', ans: ['기각', '귀무가설 기각', 'reject'] }
          ],
          model: R`from scipy import stats
groups = [g['score'] for _, g in df.groupby('channel')]
r = stats.kruskal(*groups)
print(round(r.statistic, 3))
print(round(r.pvalue, 3))
print('기각' if r.pvalue < 0.05 else '채택')`,
          e: '크루스칼-월리스 검정은 일원분산분석의 비모수 방법으로 값 대신 순위를 씁니다. 두 집단이면 mannwhitneyu, 같은 대상의 전후 비교면 wilcoxon을 씁니다.' },
        { type: 'task', q: '동아리에 든 학생(<code>club</code> Y)과 들지 않은 학생(N)의 <code>math</code> 평균이 다른지 확인하시오. 먼저 레빈(Levene) 검정으로 등분산을 확인하고, 등분산이면 등분산을 가정한 독립표본 t검정(양측)을 하시오.', files: ['students.csv'],
          parts: [
            { q: '레빈 검정의 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.92'], tol: 0.001 },
            { q: 't 통계량 (Y − N 기준) (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['-0.059'], tol: 0.001 },
            { q: 't검정의 결론: 유의수준 0.05에서 귀무가설을 기각하는가, 채택하는가? (기각 / 채택)', kind: 'text', ans: ['채택', '귀무가설 채택', '기각하지 않음', '기각하지 못함', '기각 못함', 'accept'] }
          ],
          model: R`from scipy import stats
y = df.loc[df['club'] == 'Y', 'math']
n = df.loc[df['club'] == 'N', 'math']
lev = stats.levene(y, n)
print(round(lev.pvalue, 3))
r = stats.ttest_ind(y, n, equal_var=lev.pvalue >= 0.05)
print(round(r.statistic, 3))
print('기각' if r.pvalue < 0.05 else '채택')`,
          e: '레빈 검정의 귀무가설은 두 집단의 분산이 같다는 것이므로 p-value가 0.05보다 크면 등분산으로 봅니다. 등분산이 아니면 equal_var=False로 웰치(Welch) t검정을 합니다.' },
        { type: 'task', q: "정규분포를 가정하지 않고, 여학생(<code>gender</code> F)과 남학생(M)의 <code>english</code> 점수 분포가 다른지 만-위트니 U 검정(양측)으로 확인하시오. 인자는 여학생, 남학생 순서로 넣으시오.", files: ["students.csv"],
          parts: [
            { q: "U 통계량 (소수 첫째 자리까지)", kind: "num", ans: ["22612.5"], tol: 0.05 },
            { q: "p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.023"], tol: 0.001 },
            { q: "유의수준 0.05에서 귀무가설을 기각하는가, 채택하는가? (기각 / 채택)", kind: "text", ans: ["기각", "귀무가설 기각", "reject"] }
          ],
          model: R`from scipy import stats
f = df.loc[df['gender'] == 'F', 'english']
m = df.loc[df['gender'] == 'M', 'english']
r = stats.mannwhitneyu(f, m, alternative='two-sided')
print(r.statistic)
print(round(r.pvalue, 3))
print('기각' if r.pvalue < 0.05 else '채택')`,
          e: "만-위트니 U 검정은 값 대신 순위로 두 집단을 비교하는 비모수 검정입니다. U는 인자 순서에 따라 달라져 남학생을 먼저 넣으면 195 × 205 − 22612.5 = 17362.5가 나오지만, p-value는 같습니다." },
        { type: 'task', q: "학생들의 <code>math</code> 평균이 70점보다 낮다고 할 수 있는지 단일표본 t검정으로 확인하시오.", files: ["students.csv"],
          parts: [
            { q: "t 통계량 (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["-5.231"], tol: 0.001 },
            { q: "대립가설을 \"평균 < 70\"으로 둔 단측 검정(alternative='less')의 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.000"], tol: 0.001 },
            { q: "대립가설의 방향을 거꾸로 \"평균 > 70\"(alternative='greater')으로 넣었을 때의 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["1.000"], tol: 0.001 }
          ],
          model: R`from scipy import stats
r = stats.ttest_1samp(df['math'], 70, alternative='less')
print(round(r.statistic, 3))
print(round(r.pvalue, 3))
print(round(stats.ttest_1samp(df['math'], 70, alternative='greater').pvalue, 3))`,
          e: "표본 평균이 66.52점이라 t가 음수이고, \"70보다 낮다\"를 확인하려면 alternative='less'를 씁니다. 방향을 거꾸로 'greater'로 넣으면 p-value가 1에 가까워 기각하지 못하므로, 단측 검정은 대립가설의 방향을 꼭 확인합니다." },
        { type: 'task', q: "성별(<code>gender</code>)과 동아리 가입(<code>club</code>)이 서로 관련이 있는지 카이제곱 독립성 검정으로 확인하시오.", files: ["students.csv"],
          parts: [
            { q: "chi2_contingency 기본 설정의 카이제곱 통계량 (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["3.63"], tol: 0.001 },
            { q: "기본 설정의 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.057"], tol: 0.001 },
            { q: "연속성 수정을 하지 않을 때(correction=False)의 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.045"], tol: 0.001 }
          ],
          model: R`from scipy import stats
ct = pd.crosstab(df['gender'], df['club'])
chi2, p, dof, expected = stats.chi2_contingency(ct)
print(round(chi2, 3))
print(round(p, 3))
print(round(stats.chi2_contingency(ct, correction=False)[1], 3))`,
          e: "2×2 교차표라 chi2_contingency는 기본으로 예이츠 연속성 수정을 해서 p-value가 0.057(채택)이지만, correction=False면 카이제곱 통계량 4.026, p-value 0.045로 기각이 됩니다. 수정 여부는 문제가 정한 대로 따릅니다." },
        { type: 'task', q: "아파트 가격(<code>price</code>)을 면적(<code>area</code>) 하나로 설명하는 단순선형회귀 모형(statsmodels <code>ols</code>, <code>price ~ area</code>)을 만드시오.", files: ["house.csv"],
          parts: [
            { q: "area의 회귀계수 (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["4.517"], tol: 0.001 },
            { q: "결정계수 R² (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.862"], tol: 0.001 },
            { q: "area가 100일 때 예측 가격 (소수 셋째 자리에서 반올림해 둘째 자리까지)", kind: "num", ans: ["485.48"], tol: 0.01 }
          ],
          model: R`from statsmodels.formula.api import ols
model = ols('price ~ area', data=df).fit()
print(round(model.params['area'], 3))
print(round(model.rsquared, 3))
print(round(model.predict(pd.DataFrame({'area': [100]})).iloc[0], 2))`,
          e: "기울기 4.517은 면적이 1 늘 때 가격이 평균 4.517 오른다는 뜻이고, 예측값은 절편 33.815 + 4.517 × 100으로 구합니다. rooms·age 같은 변수를 함께 넣은 다중회귀에서는 area의 계수가 달라집니다." },
        { type: 'task', q: "혈압약 그룹(<code>group</code> drug)의 혈압 변화량(<code>after</code> − <code>before</code>)이 정규분포를 따르는지 샤피로-윌크 검정으로 확인하시오.", files: ["bp.csv"],
          parts: [
            { q: "검정 통계량 W (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.974"], tol: 0.001 },
            { q: "p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.23"], tol: 0.001 },
            { q: "유의수준 0.05에서 \"정규분포를 따른다\"는 귀무가설을 기각하는가, 채택하는가? (기각 / 채택)", kind: "text", ans: ["채택", "귀무가설 채택", "기각하지 않음", "기각하지 못함", "기각 못함", "accept"] }
          ],
          model: R`from scipy import stats
d = df[df['group'] == 'drug']
r = stats.shapiro(d['after'] - d['before'])
print(round(r.statistic, 3))
print(round(r.pvalue, 3))
print('기각' if r.pvalue < 0.05 else '채택')`,
          e: "샤피로-윌크 검정의 귀무가설은 \"정규분포이다\"라서, p-value 0.23이 0.05보다 크면 정규성을 가정해도 됩니다. 이때는 대응표본 t검정을 그대로 쓰고, 기각되면 윌콕슨 같은 비모수 검정을 생각합니다." },
        { type: 'task', q: "비료(<code>fertilizer</code>)와 토양(<code>soil</code>)을 요인으로 상호작용 없이 이원분산분석을 하시오(<code>ols('harvest ~ C(fertilizer) + C(soil)')</code>, <code>anova_lm(..., typ=2)</code>).", files: ["crop.csv"],
          parts: [
            { q: "비료 요인 C(fertilizer)의 F 통계량 (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["13.483"], tol: 0.001 },
            { q: "토양 요인 C(soil)의 F 통계량 (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["17.568"], tol: 0.001 },
            { q: "잔차(Residual)의 자유도", kind: "num", ans: ["86"] }
          ],
          model: R`from statsmodels.formula.api import ols
from statsmodels.stats.anova import anova_lm
a = anova_lm(ols('harvest ~ C(fertilizer) + C(soil)', data=df).fit(), typ=2)
print(round(a.loc['C(fertilizer)', 'F'], 3))
print(round(a.loc['C(soil)', 'F'], 3))
print(int(a.loc['Residual', 'df']))`,
          e: "+로 넣으면 주효과만, *로 넣으면 상호작용(:)까지 들어갑니다. 잔차 자유도는 90 − 1 − (3 − 1) − (2 − 1) = 86이고, 상호작용을 넣으면 (3 − 1) × (2 − 1) = 2가 더 빠져 84가 됩니다." },
        { type: 'task', q: "학생 자료에서 공부 시간(<code>study_hours</code>)·수면 시간(<code>sleep_hours</code>)과 <code>math</code>의 상관을 확인하시오.", files: ["students.csv"],
          parts: [
            { q: "study_hours와 math의 스피어만 상관계수 (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.691"], tol: 0.001 },
            { q: "sleep_hours와 math의 피어슨 상관계수 (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.057"], tol: 0.001 },
            { q: "sleep_hours와 math의 상관이 0이라는 귀무가설을 유의수준 0.05에서 기각하는가, 채택하는가? (기각 / 채택)", kind: "text", ans: ["채택", "귀무가설 채택", "기각하지 않음", "기각하지 못함", "기각 못함", "accept"] }
          ],
          model: R`from scipy import stats
print(round(stats.spearmanr(df['study_hours'], df['math']).statistic, 3))
r = stats.pearsonr(df['sleep_hours'], df['math'])
print(round(r.statistic, 3))
print('기각' if r.pvalue < 0.05 else '채택')`,
          e: "pearsonr은 직선 관계를, spearmanr은 순위의 관계를 봅니다. 수면 시간과 수학 점수의 피어슨 p-value는 0.255로 0.05보다 커서, 상관이 0이라는 귀무가설을 기각하지 못합니다." },
        { type: 'task', q: "혈압약 그룹(<code>group</code> drug)의 복용 전(<code>before</code>)·후(<code>after</code>) 혈압이 달라졌는지, 정규분포를 가정하지 않는 윌콕슨 부호순위 검정(양측)으로 확인하시오. 인자는 before, after 순서로 넣으시오.", files: ["bp.csv"],
          parts: [
            { q: "drug 그룹의 윌콕슨 통계량 (소수 첫째 자리까지)", kind: "num", ans: ["147.5"], tol: 0.05 },
            { q: "drug 그룹의 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.000"], tol: 0.001 },
            { q: "placebo 그룹에 같은 검정을 했을 때의 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.213"], tol: 0.001 }
          ],
          model: R`from scipy import stats
d = df[df['group'] == 'drug']
p = df[df['group'] == 'placebo']
r = stats.wilcoxon(d['before'], d['after'])
print(r.statistic)
print(round(r.pvalue, 3))
print(round(stats.wilcoxon(p['before'], p['after']).pvalue, 3))`,
          e: "윌콕슨 부호순위 검정은 대응표본 t검정의 비모수 방법으로, 전후 차이의 크기에 순위를 매기고 부호를 붙여 비교합니다. 양측 검정의 통계량은 양(+)의 순위합과 음(−)의 순위합 가운데 작은 쪽이라 인자 순서를 바꿔도 같습니다. 차이가 0인 환자 1명은 기본 설정(zero_method='wilcox')에서 빠집니다. 같은 사람의 전후가 아니라 서로 다른 두 집단이면 mannwhitneyu를 씁니다." },
        { type: 'task', q: "쇼핑몰 주문 자료에서 카테고리(<code>category</code>)가 Fashion인 주문과 Beauty인 주문의 <code>price</code> 평균이 다른지 확인하시오. 먼저 레빈(Levene) 검정으로 등분산을 확인하고, 등분산이 아니면 웰치 t검정(<code>equal_var=False</code>, 양측)을 하시오. 인자는 Fashion, Beauty 순서로 넣으시오.", files: ["shop.csv"],
          parts: [
            { q: "레빈 검정의 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.000"], tol: 0.001 },
            { q: "웰치 t검정의 t 통계량 (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["10.082"], tol: 0.001 },
            { q: "웰치 t검정의 자유도 (소수 셋째 자리에서 반올림해 둘째 자리까지)", kind: "num", ans: ["394.99"], tol: 0.01 }
          ],
          model: R`from scipy import stats
f = df.loc[df['category'] == 'Fashion', 'price']
b = df.loc[df['category'] == 'Beauty', 'price']
print(round(stats.levene(f, b).pvalue, 3))
r = stats.ttest_ind(f, b, equal_var=False)
print(round(r.statistic, 3))
print(round(r.df, 2))`,
          e: "레빈 검정의 p-value가 0.05보다 작아 두 집단의 분산이 같다고 볼 수 없으므로 웰치 t검정을 씁니다. 웰치 t검정은 두 집단의 분산과 크기로 자유도를 다시 계산해(웰치-새터스웨이트 식) 정수가 아닌 394.99가 나옵니다. 등분산을 가정하면 t = 9.163, 자유도는 243 + 154 − 2 = 395입니다." },
        { type: 'task', q: "비료(<code>fertilizer</code>: A·B·C)에 따라 수확량(<code>harvest</code>)의 분산이 같은지 바틀렛(Bartlett) 검정으로 확인하시오.", files: ["crop.csv"],
          parts: [
            { q: "바틀렛 검정 통계량 (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["3.243"], tol: 0.001 },
            { q: "바틀렛 검정의 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.198"], tol: 0.001 },
            { q: "바틀렛 검정으로 유의수준 0.05에서 \"모든 집단의 분산이 같다\"는 귀무가설을 기각하는가, 채택하는가? (기각 / 채택)", kind: "text", ans: ["채택", "귀무가설 채택", "기각하지 않음", "기각하지 못함", "기각 못함", "accept"] }
          ],
          model: R`from scipy import stats
g = [x['harvest'] for _, x in df.groupby('fertilizer')]
r = stats.bartlett(*g)
print(round(r.statistic, 3))
print(round(r.pvalue, 3))
print('기각' if r.pvalue < 0.05 else '채택')`,
          e: "바틀렛 검정은 정규분포를 가정한 등분산 검정이고, 레빈 검정은 정규성이 깨져도 덜 흔들립니다. 두 검정 모두 귀무가설은 \"모든 집단의 분산이 같다\"이며 p-value가 0.05보다 커서(바틀렛 0.198, 레빈 0.469) 등분산으로 보고 일원분산분석을 그대로 할 수 있습니다. 집단이 셋 이상이어도 groupby로 나눈 목록을 *g로 한 번에 넣습니다." },
        { type: 'task', q: "설문 자료에서 만족(<code>satisfied</code>가 Y)한 응답자의 비율이 50%와 다른지 이항검정(<code>scipy.stats.binomtest</code>, 양측)으로 확인하시오.", files: ["survey.csv"],
          parts: [
            { q: "만족한 응답자 수", kind: "num", ans: ["173"] },
            { q: "기준 비율 0.5의 양측 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.009"], tol: 0.001 },
            { q: "기준 비율을 0.6으로 바꿨을 때의 양측 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.410"], tol: 0.001 }
          ],
          model: R`from scipy import stats
k = int((df['satisfied'] == 'Y').sum())
n = len(df)
print(k)
print(round(stats.binomtest(k, n, 0.5).pvalue, 3))
print(round(stats.binomtest(k, n, 0.6).pvalue, 3))`,
          e: "이항검정은 성공·실패 두 가지 결과에서 성공 비율이 기준값과 같은지 봅니다. 표본 비율은 173 / 300 ≈ 0.577이고, binomtest(성공 수, 전체 수, 기준 비율)에 173, 300, 0.5를 넣으면 p-value 0.009로 기각하고, 기준을 0.6으로 바꾸면 0.410으로 채택합니다. 표본이 크면 정규근사를 쓰는 비율 z검정(statsmodels proportions_ztest)도 비슷한 결론을 냅니다." },
        { type: 'task', q: "성별(<code>gender</code>)과 동아리 가입(<code>club</code>)으로 2×2 교차표(<code>pd.crosstab(df['gender'], df['club'])</code>)를 만들고 피셔의 정확 검정(<code>fisher_exact</code>, 양측)을 하시오.", files: ["students.csv"],
          parts: [
            { q: "fisher_exact가 돌려주는 오즈비 (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["1.505"], tol: 0.001 },
            { q: "p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.054"], tol: 0.001 },
            { q: "유의수준 0.05에서 \"성별과 동아리 가입은 관련이 없다\"는 귀무가설을 기각하는가, 채택하는가? (기각 / 채택)", kind: "text", ans: ["채택", "귀무가설 채택", "기각하지 않음", "기각하지 못함", "기각 못함", "accept"] }
          ],
          model: R`from scipy import stats
ct = pd.crosstab(df['gender'], df['club'])
r = stats.fisher_exact(ct)
print(round(r.statistic, 3))
print(round(r.pvalue, 3))
print('기각' if r.pvalue < 0.05 else '채택')`,
          e: "fisher_exact의 통계량은 교차표 [[a, b], [c, d]]의 오즈비 ad / bc입니다. crosstab은 행(F, M)과 열(N, Y)을 알파벳 순으로 놓으므로 (123 × 96) / (72 × 109) ≈ 1.505입니다. 피셔 검정은 기대빈도가 5보다 작은 칸이 있어 카이제곱 근사가 부정확할 때 씁니다. 같은 표의 카이제곱 검정(연속성 수정) p-value 0.057과 결론이 같습니다." },
        { type: 'task', q: "아파트 자료에서 설명변수 <code>area</code>, <code>rooms</code>, <code>age</code>, <code>dist_station</code>의 다중공선성을 분산팽창요인(VIF)으로 확인하시오. 상수항을 넣은 설명변수 행렬(<code>sm.add_constant</code>)에 statsmodels의 <code>variance_inflation_factor</code>를 쓰시오.", files: ["house.csv"],
          parts: [
            { q: "area의 VIF (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["1.716"], tol: 0.001 },
            { q: "age의 VIF (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["1.005"], tol: 0.001 },
            { q: "VIF가 10 이상인 설명변수의 개수", kind: "num", ans: ["0"] }
          ],
          model: R`import statsmodels.api as sm
from statsmodels.stats.outliers_influence import variance_inflation_factor
X = sm.add_constant(df[['area', 'rooms', 'age', 'dist_station']])
vif = {c: variance_inflation_factor(X.values, i) for i, c in enumerate(X.columns) if c != 'const'}
print(round(vif['area'], 3))
print(round(vif['age'], 3))
print(sum(v >= 10 for v in vif.values()))`,
          e: "VIF는 한 설명변수를 나머지 설명변수로 회귀했을 때의 결정계수 R²로 1 / (1 − R²)를 계산합니다. 보통 10 이상(엄격하게는 5 이상)이면 다중공선성이 크다고 봅니다. 면적과 방 수는 서로 관련이 있어 1.7 정도이고 나이·역 거리는 1에 가깝지만, 모두 기준보다 훨씬 작습니다. 상수항(const) 열의 VIF는 해석하지 않으므로 뺍니다." },
        { type: 'task', q: "공부 시간(<code>study_hours</code>)과 <code>math</code>의 순위 상관을 켄달의 타우(<code>kendalltau</code>)로 확인하시오.", files: ["students.csv"],
          parts: [
            { q: "켄달의 타우 (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.509"], tol: 0.001 },
            { q: "p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.000"], tol: 0.001 },
            { q: "유의수준 0.05에서 \"순위 상관이 0이다\"는 귀무가설을 기각하는가, 채택하는가? (기각 / 채택)", kind: "text", ans: ["기각", "귀무가설 기각", "reject"] }
          ],
          model: R`from scipy import stats
r = stats.kendalltau(df['study_hours'], df['math'])
print(round(r.statistic, 3))
print(round(r.pvalue, 3))
print('기각' if r.pvalue < 0.05 else '채택')`,
          e: "켄달의 타우는 두 관측값 짝마다 순서가 같은 방향(일치)인지 반대(불일치)인지를 세어 만든 순위 상관입니다. 같은 자료의 스피어만 상관계수 0.691보다 보통 작게 나오지만(0.509), 둘 다 순위만 쓰므로 이상값과 직선이 아닌 단조 관계에 강합니다. 직선 관계를 보려면 pearsonr을 씁니다." },
        { type: 'task', q: "아파트 가격 모형 두 개를 statsmodels <code>ols</code>로 적합해 비교하시오. 모형 1은 <code>price ~ area + rooms + age + dist_station</code>, 모형 2는 rooms를 뺀 <code>price ~ area + age + dist_station</code>이다.", files: ["house.csv"],
          parts: [
            { q: "모형 1의 AIC (소수 셋째 자리에서 반올림해 둘째 자리까지)", kind: "num", ans: ["1824.36"], tol: 0.01 },
            { q: "모형 2의 AIC (소수 셋째 자리에서 반올림해 둘째 자리까지)", kind: "num", ans: ["1822.38"], tol: 0.01 },
            { q: "AIC로 볼 때 더 좋은 모형은? (모형 1 / 모형 2)", kind: "text", ans: ["모형 2", "모형2", "2", "두 번째 모형", "model 2", "모델 2", "2번", "모형 2번"] }
          ],
          model: R`import statsmodels.formula.api as smf
m1 = smf.ols('price ~ area + rooms + age + dist_station', data=df).fit()
m2 = smf.ols('price ~ area + age + dist_station', data=df).fit()
print(round(m1.aic, 2))
print(round(m2.aic, 2))
print('모형 2' if m2.aic < m1.aic else '모형 1')`,
          e: "AIC = −2 × 로그우도 + 2 × (추정한 모수 개수)이고 작을수록 좋은 모형입니다. 모형 1에서 rooms는 p-value 0.916으로 유의하지 않아 빼도 설명력은 거의 그대로이고, 모수가 하나 줄어 AIC가 약 2 작아집니다. 수정된 R²도 0.9437에서 0.9440으로 오히려 높아집니다. R²는 변수를 더하면 항상 커지므로 모형 비교에는 AIC·BIC나 수정된 R²를 씁니다." },
        { type: 'task', q: "설문 자료에서 이용 경로(<code>channel</code>)가 app인 응답자와 store인 응답자의 만족(<code>satisfied</code>가 Y) 비율이 다른지 두 비율 z검정(statsmodels <code>proportions_ztest</code>, 양측)으로 확인하시오. 인자는 app, store 순서로 넣으시오.", files: ["survey.csv"],
          parts: [
            { q: "검정 통계량 z (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["2.844"], tol: 0.001 },
            { q: "p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.004"], tol: 0.001 },
            { q: "유의수준 0.05에서 \"두 경로의 만족 비율이 같다\"는 귀무가설을 기각하는가, 채택하는가? (기각 / 채택)", kind: "text", ans: ["기각", "귀무가설 기각", "reject"] }
          ],
          model: R`from statsmodels.stats.proportion import proportions_ztest
k = [int(((df['channel'] == c) & (df['satisfied'] == 'Y')).sum()) for c in ['app', 'store']]
n = [int((df['channel'] == c).sum()) for c in ['app', 'store']]
z, p = proportions_ztest(k, n)
print(round(z, 3))
print(round(p, 3))
print('기각' if p < 0.05 else '채택')`,
          e: "app은 110명 중 73명(0.664), store는 75명 중 34명(0.453)이 만족했습니다. proportions_ztest(성공 수 목록, 전체 수 목록)는 두 집단을 합친 비율 107 / 185로 표준오차를 구해 z = 2.844, p-value 0.004를 내므로 기각합니다. 인자 순서를 store, app으로 바꾸면 z의 부호만 바뀝니다. 같은 비교를 2×2 교차표의 카이제곱 독립성 검정(correction=False)으로 하면 카이제곱 통계량이 z²과 같습니다." },
        { type: 'task', q: "혈압약 그룹(<code>group</code> drug) 환자를 복용 전(<code>before</code>)과 복용 후(<code>after</code>)에 각각 140 이상이면 고혈압으로 분류했다. 교차표 <code>pd.crosstab(d['before'] &gt;= 140, d['after'] &gt;= 140)</code>를 만들고 고혈압 비율이 달라졌는지 맥니마 검정(statsmodels <code>mcnemar</code>, <code>exact=False</code>)으로 확인하시오.", files: ["bp.csv"],
          parts: [
            { q: "복용 전에는 고혈압이었는데 복용 후에는 고혈압이 아닌 환자 수", kind: "num", ans: ["10"] },
            { q: "검정 통계량 (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["5.818"], tol: 0.001 },
            { q: "p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.016"], tol: 0.001 }
          ],
          model: R`from statsmodels.stats.contingency_tables import mcnemar
d = df[df['group'] == 'drug']
ct = pd.crosstab(d['before'] >= 140, d['after'] >= 140)
r = mcnemar(ct, exact=False)
print(ct.loc[True, False])
print(round(r.statistic, 3))
print(round(r.pvalue, 3))`,
          e: "맥니마 검정은 같은 대상을 두 번 분류한 2×2 표에서 결과가 바뀐 칸만 봅니다. 교차표는 [[12, 1], [10, 37]]로, 전 140 미만·후 140 이상이 1명, 전 140 이상·후 140 미만이 10명입니다. exact=False는 연속성 수정을 넣어 (|1 − 10| − 1)² / (1 + 10) = 64 / 11 ≈ 5.818이고 p-value 0.016으로 기각합니다. 같은 사람의 전후라 서로 독립인 두 집단을 가정하는 카이제곱 독립성 검정을 쓰면 안 됩니다. exact=True(이항분포)면 p-value는 0.012입니다." },
        { type: 'task', q: "학생 자료에서 <code>math</code>와 <code>absences</code>가 정규분포를 따르는지 콜모고로프-스미르노프 검정(<code>stats.kstest(x, 'norm', args=(x.mean(), x.std()))</code>)으로 확인하시오.", files: ["students.csv"],
          parts: [
            { q: "math의 검정 통계량 D (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.043"], tol: 0.001 },
            { q: "math의 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.435"], tol: 0.001 },
            { q: "유의수준 0.05에서 \"absences는 정규분포를 따른다\"는 귀무가설을 기각하는가, 채택하는가? (기각 / 채택)", kind: "text", ans: ["기각", "귀무가설 기각", "reject"] }
          ],
          model: R`from scipy import stats
x = df['math']
r = stats.kstest(x, 'norm', args=(x.mean(), x.std()))
print(round(r.statistic, 3))
print(round(r.pvalue, 3))
a = df['absences']
r2 = stats.kstest(a, 'norm', args=(a.mean(), a.std()))
print('기각' if r2.pvalue < 0.05 else '채택')`,
          e: "kstest는 자료의 누적분포와 비교할 분포의 누적분포가 가장 크게 벌어진 거리 D로 검정합니다. 'norm'만 주면 평균 0·표준편차 1인 표준정규분포와 비교하므로 args로 자료의 평균과 표준편차를 넣어야 합니다. math는 D 0.043, p-value 0.435로 정규성을 채택하고, absences는 0~6에 몰려 있고 15 이상인 학생이 몇 명 있는 오른쪽으로 치우친 분포라 p-value 0.000으로 기각합니다. 표본이 작으면 보통 shapiro를 씁니다." },
        { type: 'task', q: "아파트 가격 다중선형회귀(statsmodels <code>ols</code>, <code>price ~ area + rooms + age + dist_station</code>)의 잔차를 진단하시오.", files: ["house.csv"],
          parts: [
            { q: "잔차의 더빈-왓슨 통계량 (statsmodels <code>durbin_watson</code>, 소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["2.000"], tol: 0.001 },
            { q: "잔차의 샤피로-윌크 검정 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.611"], tol: 0.001 },
            { q: "유의수준 0.05에서 \"잔차가 정규분포를 따른다\"는 귀무가설을 기각하는가, 채택하는가? (기각 / 채택)", kind: "text", ans: ["채택", "귀무가설 채택", "기각하지 않음", "기각하지 못함", "기각 못함", "accept"] }
          ],
          model: R`import statsmodels.formula.api as smf
from statsmodels.stats.stattools import durbin_watson
from scipy import stats
m = smf.ols('price ~ area + rooms + age + dist_station', data=df).fit()
print(round(durbin_watson(m.resid), 3))
p = stats.shapiro(m.resid).pvalue
print(round(p, 3))
print('기각' if p < 0.05 else '채택')`,
          e: "더빈-왓슨 통계량은 0~4 사이 값이고 2 근처면 이웃한 잔차끼리 자기상관이 없다고 봅니다(0 쪽은 양, 4 쪽은 음의 자기상관). 이 모형은 2.000이라 독립성 가정이 맞고, 잔차의 샤피로-윌크 p-value도 0.611로 정규성을 채택합니다. 잔차는 model.resid로 꺼내며, 종속변수(price) 자체가 아니라 잔차로 정규성을 봐야 합니다." },
        { type: 'task', q: "대학원 지원 자료로 합격 여부(<code>admit</code>)를 gre, gpa, rank(숫자 그대로)로 설명하는 로지스틱 회귀를 statsmodels <code>glm</code>(<code>family=sm.families.Binomial()</code>)으로 적합하시오.", files: ["admit.csv"],
          parts: [
            { q: "잔차 이탈도 deviance (소수 셋째 자리에서 반올림해 둘째 자리까지)", kind: "num", ans: ["298.09"], tol: 0.01 },
            { q: "영 이탈도 null_deviance (소수 셋째 자리에서 반올림해 둘째 자리까지)", kind: "num", ans: ["337.40"], tol: 0.01 },
            { q: "두 이탈도의 차이를 자유도 3인 카이제곱 분포로 검정한 p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)", kind: "num", ans: ["0.000"], tol: 0.001 }
          ],
          model: R`import statsmodels.api as sm
import statsmodels.formula.api as smf
from scipy import stats
g = smf.glm('admit ~ gre + gpa + rank', data=df, family=sm.families.Binomial()).fit()
print(round(g.deviance, 2))
print(round(g.null_deviance, 2))
p = stats.chi2.sf(g.null_deviance - g.deviance, 3)
print(round(p, 3))`,
          e: "영 이탈도는 절편만 있는 모형, 잔차 이탈도는 설명변수를 넣은 모형의 이탈도(−2 × 로그우도)입니다. 차이 337.40 − 298.09 = 39.31은 넣은 설명변수 수(3)를 자유도로 하는 카이제곱 분포를 따르고 p-value가 0.000이라 \"세 설명변수의 계수가 모두 0이다\"를 기각하고 모형이 유의하다고 봅니다(우도비 검정). logit으로 적합해도 −2 × model.llf가 같은 298.09이고, model.llr과 model.llr_pvalue가 이 차이와 p-value입니다. AIC = 잔차 이탈도 + 2 × 4(절편 포함) = 306.09입니다." },
        { type: 'task', q: '아파트 가격 다중선형회귀(statsmodels <code>ols</code>, price ~ area + rooms + age + dist_station)를 적합하고, area 84.5, rooms 3, age 12, dist_station 0.6인 아파트의 95% 구간을 <code>get_prediction</code>으로 구하시오.', files: ['house.csv'],
          parts: [
            { q: '평균 가격에 대한 신뢰구간의 하한 (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['432.13'], tol: 0.01 },
            { q: '새 아파트 한 채의 가격에 대한 예측구간의 상한 (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['481.46'], tol: 0.01 },
            { q: '두 구간 가운데 더 넓은 구간의 이름 (신뢰구간 / 예측구간)', kind: 'text', ans: ['예측구간', '예측 구간'] }
          ],
          model: R`import statsmodels.formula.api as smf
model = smf.ols('price ~ area + rooms + age + dist_station', data=df).fit()
new = pd.DataFrame({'area': [84.5], 'rooms': [3], 'age': [12], 'dist_station': [0.6]})
s = model.get_prediction(new).summary_frame(alpha=0.05)
print(round(s['mean_ci_lower'].iloc[0], 2))
print(round(s['obs_ci_upper'].iloc[0], 2))
ci = (s['mean_ci_upper'] - s['mean_ci_lower']).iloc[0]
pi = (s['obs_ci_upper'] - s['obs_ci_lower']).iloc[0]
print('예측구간' if pi > ci else '신뢰구간')`,
          e: "summary_frame의 mean_ci는 같은 조건인 아파트들의 평균 가격에 대한 신뢰구간(432.13~440.24), obs_ci는 새로 볼 한 채의 가격에 대한 예측구간(390.91~481.46)입니다. 예측구간에는 회귀선의 불확실성에 관측값 하나의 오차까지 들어가므로 언제나 더 넓습니다." },
        { type: 'task', q: '복용 전 혈압(<code>before</code>)의 분산이 남성(sex M)과 여성(F)에서 같은지 F검정(양측)으로 확인하시오. F 통계량은 큰 표본분산을 작은 표본분산으로 나누어 구한다.', files: ['bp.csv'],
          parts: [
            { q: 'F 통계량 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['1.052'], tol: 0.001 },
            { q: 'p-value(양측) (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.854'], tol: 0.001 },
            { q: '유의수준 0.05에서 귀무가설을 기각하는가, 채택하는가? (기각 / 채택)', kind: 'text', ans: ['채택', '귀무가설 채택', '기각하지 않는다', '기각하지 못한다'] }
          ],
          model: R`from scipy import stats
a = df.loc[df['sex'] == 'M', 'before']
b = df.loc[df['sex'] == 'F', 'before']
if a.var() < b.var():
    a, b = b, a
f = a.var() / b.var()
p = 2 * stats.f.sf(f, len(a) - 1, len(b) - 1)
print(round(f, 3))
print(round(p, 3))
print('기각' if p < 0.05 else '채택')`,
          e: "표본분산은 남성 158.77, 여성 150.91이라 F = 1.052입니다. scipy에는 두 분산을 바로 비교하는 F검정 함수가 없어 F분포의 오른쪽 넓이(stats.f.sf)를 구해 2배 합니다. 자유도는 분자와 분모의 표본 수에서 각각 1을 뺀 65와 53입니다. p-value가 0.05보다 커서 분산이 같다는 귀무가설을 기각하지 못합니다." },
        { type: 'task', q: '복용 전 혈압(<code>before</code>)의 평균이 drug 그룹과 placebo 그룹에서 다른지, 등분산을 가정한 독립표본 t검정(양측)의 계산 과정을 따라 확인하시오. 통계량은 drug − placebo 순서로 구한다.', files: ['bp.csv'],
          parts: [
            { q: '두 그룹의 합동분산(pooled variance) (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['155.57'], tol: 0.01 },
            { q: '합동분산으로 구한 검정 통계량 t (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['-0.615'], tol: 0.001 },
            { q: 'p-value (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.540'], tol: 0.001 }
          ],
          model: R`from scipy import stats
a = df.loc[df['group'] == 'drug', 'before']
b = df.loc[df['group'] == 'placebo', 'before']
n, m = len(a), len(b)
sp2 = ((n - 1) * a.var() + (m - 1) * b.var()) / (n + m - 2)
t = (a.mean() - b.mean()) / (sp2 * (1 / n + 1 / m)) ** 0.5
print(round(sp2, 2))
print(round(t, 3))
print(round(2 * stats.t.sf(abs(t), n + m - 2), 3))`,
          e: "합동분산은 두 표본분산을 자유도(n − 1)로 가중평균한 값입니다. 두 그룹이 60명씩으로 같아 143.87과 167.26의 평균인 155.57이 됩니다. 이 값으로 구한 t와 p-value는 ttest_ind(a, b)의 결과와 같습니다. p-value가 0.05보다 커서 복용 전 혈압에 차이가 있다고 볼 수 없습니다." },
        { type: 'task', q: '학생 자료에서 <code>math</code>의 모평균에 대한 95% 신뢰구간을 t분포로 구하시오.', files: ['students.csv'],
          parts: [
            { q: '표본평균의 표준오차 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.665'], tol: 0.001 },
            { q: '신뢰구간의 하한 (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['65.22'], tol: 0.01 },
            { q: '신뢰구간의 상한 (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['67.83'], tol: 0.01 }
          ],
          model: R`from scipy import stats
x = df['math']
se = stats.sem(x)
lo, hi = stats.t.interval(0.95, len(x) - 1, loc=x.mean(), scale=se)
print(round(se, 3))
print(round(lo, 2))
print(round(hi, 2))`,
          e: "표준오차는 표본표준편차 ÷ √n이고 stats.sem이 구해 줍니다. 신뢰구간은 표본평균 66.52 ± t값 × 표준오차이고, 자유도는 400 − 1 = 399입니다. scale에 표준편차를 그대로 넣으면 구간이 √400 = 20배 넓어집니다." },
        { type: 'task', q: '아파트 자료를 행 순서대로 앞 150채는 학습용, 나머지는 평가용으로 나누시오. 학습용으로 다중선형회귀(statsmodels <code>ols</code>, price ~ area + age + dist_station)를 적합하시오.', files: ['house.csv'],
          parts: [
            { q: '학습용 모형의 결정계수 R² (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.947'], tol: 0.001 },
            { q: '평가용의 RMSE (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['25.01'], tol: 0.01 },
            { q: '평가용의 실제 가격과 예측 가격의 피어슨 상관계수 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.970'], tol: 0.001 }
          ],
          model: R`import statsmodels.formula.api as smf
train, test = df.iloc[:150], df.iloc[150:]
model = smf.ols('price ~ area + age + dist_station', data=train).fit()
pred = model.predict(test)
print(round(model.rsquared, 3))
print(round(((test['price'] - pred) ** 2).mean() ** 0.5, 2))
print(round(test['price'].corr(pred), 3))`,
          e: "적합은 학습용으로만 하고, 평가용은 predict에 넣어 예측만 합니다. RMSE는 오차 제곱의 평균에 제곱근을 씌운 값이라 가격과 단위가 같습니다. iloc[:150]은 0~149번, iloc[150:]은 150번부터 끝까지라 겹치지 않습니다. RMSE를 묻는데 MSE를 적지 않도록 주의합니다." },
        { type: 'task', q: '아파트 가격 다중선형회귀(statsmodels <code>ols</code>, price ~ area + rooms + age + dist_station)를 적합하고, 내적 표준화 잔차(<code>get_influence().resid_studentized_internal</code>)로 이상값을 찾으시오.', files: ['house.csv'],
          parts: [
            { q: '표준화 잔차의 절댓값이 2보다 큰 아파트 수', kind: 'num', ans: ['7'] },
            { q: '표준화 잔차의 절댓값이 가장 큰 아파트의 house_id', kind: 'num', ans: ['92'] },
            { q: '잔차의 표준오차(√MSE) (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['22.87'], tol: 0.01 }
          ],
          model: R`import numpy as np
import statsmodels.formula.api as smf
model = smf.ols('price ~ area + rooms + age + dist_station', data=df).fit()
r = np.abs(model.get_influence().resid_studentized_internal)
print((r > 2).sum())
print(df['house_id'].iloc[r.argmax()])
print(round(model.mse_resid ** 0.5, 2))`,
          e: "표준화 잔차는 잔차를 그 표준오차로 나눈 값으로, 절댓값이 2나 3을 넘으면 모형에서 벗어난 관측값으로 의심합니다. 200채 가운데 7채가 2를 넘고 92번이 약 3.30으로 가장 큽니다. 잔차의 표준오차는 잔차제곱합을 자유도(200 − 5 = 195)로 나눈 mse_resid의 제곱근입니다." },
        { type: 'task', q: '혈압 변화량(after − before)의 평균이 drug 그룹과 placebo 그룹에서 얼마나 다른지, 등분산을 가정하고 평균 차이(drug − placebo)의 95% 신뢰구간을 구하시오.', files: ['bp.csv'],
          parts: [
            { q: '두 그룹 평균의 차이 (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['-6.32'], tol: 0.01 },
            { q: '신뢰구간의 하한 (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['-8.75'], tol: 0.01 },
            { q: '신뢰구간의 상한 (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['-3.88'], tol: 0.01 }
          ],
          model: R`from scipy import stats
c = df['after'] - df['before']
a, b = c[df['group'] == 'drug'], c[df['group'] == 'placebo']
ci = stats.ttest_ind(a, b).confidence_interval(0.95)
print(round(a.mean() - b.mean(), 2))
print(round(ci.low, 2))
print(round(ci.high, 2))`,
          e: "ttest_ind의 결과에 confidence_interval()을 붙이면 평균 차이의 신뢰구간이 나옵니다. 구간 −8.75~−3.88에 0이 들어 있지 않으므로 유의수준 0.05의 양측 검정에서도 귀무가설을 기각합니다. drug 그룹의 혈압이 placebo 그룹보다 평균 6.32 더 내려갔다는 뜻입니다." },
        { type: 'task', q: '대학원 지원 자료에서 출신 대학 등급(<code>rank</code>: 1~4)을 범주형으로 다루어 로지스틱 회귀(statsmodels <code>logit</code>, <code>admit ~ gre + gpa + C(rank)</code>)를 적합하시오. 기준 범주는 1등급이다.', files: ['admit.csv'],
          parts: [
            { q: '1등급에 대한 4등급의 오즈비 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['0.140'], tol: 0.001 },
            { q: 'gpa의 오즈비 (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['2.759'], tol: 0.001 },
            { q: '모형의 AIC (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['301.95'], tol: 0.01 }
          ],
          model: R`import numpy as np
import statsmodels.formula.api as smf
model = smf.logit('admit ~ gre + gpa + C(rank)', data=df).fit(disp=0)
odds = np.exp(model.params)
print(round(odds['C(rank)[T.4]'], 3))
print(round(odds['gpa'], 3))
print(round(model.aic, 2))`,
          e: "C(rank)는 숫자를 범주로 보아 1등급을 기준으로 2·3·4등급의 더미변수를 만듭니다. 4등급의 합격 오즈는 gre와 gpa가 같은 1등급의 0.140배입니다. rank를 숫자 그대로 넣으면 등급이 하나 바뀔 때마다 오즈가 같은 비율로 변한다고 가정하게 됩니다." },
        { type: 'task', q: '비료(<code>fertilizer</code>: A·B·C)에 따른 수확량(<code>harvest</code>)의 일원분산분석표를 만드시오(<code>ols(\'harvest ~ C(fertilizer)\')</code>, <code>anova_lm</code>).', files: ['crop.csv'],
          parts: [
            { q: '집단 간 제곱합(SSB) (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['455.90'], tol: 0.01 },
            { q: '집단 내 평균제곱(MSW) (소수 셋째 자리에서 반올림해 둘째 자리까지)', kind: 'num', ans: ['20.13'], tol: 0.01 },
            { q: '유의수준 0.05에서 F분포의 기각값(임계값) (소수 넷째 자리에서 반올림해 셋째 자리까지)', kind: 'num', ans: ['3.101'], tol: 0.001 }
          ],
          model: R`from scipy import stats
import statsmodels.api as sm
import statsmodels.formula.api as smf
table = sm.stats.anova_lm(smf.ols('harvest ~ C(fertilizer)', data=df).fit())
print(round(table.loc['C(fertilizer)', 'sum_sq'], 2))
print(round(table.loc['Residual', 'mean_sq'], 2))
print(round(stats.f.ppf(0.95, 2, 87), 3))`,
          e: "집단 간 자유도는 3 − 1 = 2, 집단 내 자유도는 90 − 3 = 87입니다. F = (455.90 ÷ 2) ÷ 20.13 = 11.326이고 기각값 3.101보다 커서 귀무가설을 기각합니다. 기각값은 오른쪽 넓이가 0.05인 자리이므로 ppf에 0.95를 넣습니다. p-value로 판단해도 결론은 같습니다." }
      ]

    }
  ]}
  ]
});
