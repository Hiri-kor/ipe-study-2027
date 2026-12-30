"""빅분기 실기 연습 데이터 만들기. 모두 고정된 시드로 만든 가상 데이터다(실제 기관·개인 자료 아님).

사용: python tests/bigdata/make_data.py [출력 폴더]   (기본: bigdata/files)
- 파일마다 300KB 이하. 결측값·이상값·범주형·날짜를 일부러 넣는다.
- 같은 버전의 numpy·pandas(tests/bigdata/requirements.txt)면 몇 번을 돌려도 같은 파일이 나온다(verify.py가 확인).
- 제2유형은 학습(_train)·평가(_test)·정답(_answer) 세 파일. 정답 파일은 연습용으로 공개한다.
"""
import os
import sys

import numpy as np
import pandas as pd

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'bigdata', 'files')


def na(rng, s, frac):
    """frac 비율만큼 무작위로 결측값을 넣는다(정수는 결측이 있어도 정수로 쓰이게 Int64)."""
    s = pd.Series(s)
    if s.dtype.kind in 'iu':
        s = s.astype('Int64')
    s = s.copy()
    s[rng.random(len(s)) < frac] = pd.NA if str(s.dtype) == 'Int64' else np.nan
    return s


def sigmoid(x):
    return 1 / (1 + np.exp(-x))


# ---------------------------------------------------------------- 제1유형
def shop(rng):
    """쇼핑몰 주문 1,000건(2025년)."""
    n = 1000
    date = pd.Timestamp('2025-01-01') + pd.to_timedelta(np.sort(rng.integers(0, 365, n)), unit='D')
    region = rng.choice(['Seoul', 'Busan', 'Daegu', 'Incheon', 'Gwangju', 'Daejeon'], n, p=[.3, .2, .15, .15, .1, .1])
    cat = rng.choice(['Food', 'Fashion', 'Beauty', 'Electronics', 'Sports'], n, p=[.3, .25, .15, .15, .15])
    base = {'Food': 15000, 'Fashion': 45000, 'Beauty': 30000, 'Electronics': 180000, 'Sports': 60000}
    price = (np.round(np.array([base[c] for c in cat]) * rng.lognormal(0, 0.35, n), -2)).astype(int)
    qty = np.clip(rng.poisson(1.0, n) + 1, 1, 6)
    discount = rng.choice([0, 5, 10, 20], n, p=[.4, .25, .2, .15])
    age = np.clip(np.round(rng.normal(38, 11, n)), 18, 75).astype(int)
    delivery = np.clip(rng.poisson(2.2, n) + 1, 1, 9)
    rating = np.clip(np.round(5.2 - 0.35 * delivery + rng.normal(0, 0.8, n)), 1, 5).astype(int)
    df = pd.DataFrame({
        'order_id': np.arange(10001, 10001 + n),
        'order_date': date.strftime('%Y-%m-%d'),
        'region': region, 'category': cat, 'price': price, 'qty': qty,
        'discount': na(rng, discount, .08),
        'age': na(rng, age, .05),
        'gender': rng.choice(['M', 'F'], n),
        'member': rng.choice(['Y', 'N'], n, p=[.45, .55]),
        'delivery_days': delivery,
        'rating': na(rng, rating, .1),
    })
    bad = rng.choice(df.index[df['age'].notna()], 4, replace=False)   # 입력 오류
    df.loc[bad, 'age'] = 999
    return df


def students(rng):
    """학생 400명의 공부 시간과 성적."""
    n = 400
    cls = rng.choice(list('ABCD'), n)
    gender = rng.choice(['M', 'F'], n)
    study = np.round(np.clip(rng.normal(3.0, 1.2, n), 0.2, 8), 1)
    sleep = np.round(np.clip(rng.normal(7, 0.9, n), 4, 10), 1)
    eff = pd.Series(cls).map({'A': 3, 'B': 0, 'C': -3, 'D': 1}).to_numpy()
    math = np.clip(np.round(45 + 7 * study + eff + rng.normal(0, 9, n)), 0, 100).astype(int)
    eng = np.clip(np.round(50 + 4 * study + (gender == 'F') * 3 + rng.normal(0, 12, n)), 0, 100).astype(int)
    sci = np.clip(np.round(0.5 * math + 25 + rng.normal(0, 8, n)), 0, 100).astype(int)
    absn = rng.poisson(2, n)
    out = rng.choice(n, 8, replace=False)
    absn[out] = rng.integers(15, 31, 8)
    return pd.DataFrame({
        'student_id': ['S%03d' % (i + 1) for i in range(n)],
        'class': cls, 'gender': gender, 'study_hours': study, 'sleep_hours': sleep,
        'math': math, 'english': eng, 'science': na(rng, sci, .06),
        'absences': absn, 'club': rng.choice(['Y', 'N'], n, p=[.4, .6]),
    })


def air(rng):
    """두 측정소의 2025년 일별 대기 자료(730행)."""
    days = pd.date_range('2025-01-01', '2025-12-31', freq='D')
    rows = []
    for st, off in [('North', 6), ('South', 0)]:
        doy = days.day_of_year.to_numpy()
        pm10 = np.clip(45 + 25 * np.cos(2 * np.pi * (doy - 60) / 365) + off + rng.gamma(2, 6, len(days)) - 12, 5, None)
        pm25 = np.clip(pm10 * 0.55 + rng.normal(0, 4, len(days)), 2, None)
        temp = 13 - 13 * np.cos(2 * np.pi * (doy - 15) / 365) + rng.normal(0, 3, len(days))
        rows.append(pd.DataFrame({
            'date': days.strftime('%Y-%m-%d'), 'station': st,
            'pm10': na(rng, np.round(pm10, 1), .04), 'pm25': na(rng, np.round(pm25, 1), .03),
            'temp': np.round(temp, 1),
            'humidity': np.clip(np.round(rng.normal(60, 15, len(days))), 15, 100).astype(int),
            'wind': np.round(np.clip(rng.gamma(2, 1.2, len(days)), 0, 15), 1),
        }))
    return pd.concat(rows).sort_values(['date', 'station'], kind='stable').reset_index(drop=True)


# ---------------------------------------------------------------- 제3유형
def bp(rng):
    """혈압약 임상 120명: 복용 전후 수축기 혈압."""
    n = 120
    group = np.repeat(['drug', 'placebo'], n // 2)
    before = np.round(rng.normal(148, 12, n)).astype(int)
    drop = np.where(group == 'drug', rng.normal(7, 7, n), rng.normal(1, 6, n))
    return pd.DataFrame({
        'patient_id': np.arange(1, n + 1), 'group': group,
        'sex': rng.choice(['M', 'F'], n), 'age': rng.integers(40, 76, n),
        'before': before, 'after': np.round(before - drop).astype(int),
    })


def survey(rng):
    """서비스 만족도 설문 300명."""
    n = 300
    channel = rng.choice(['app', 'web', 'store'], n, p=[.4, .35, .25])
    p = pd.Series(channel).map({'app': .72, 'web': .6, 'store': .5}).to_numpy()
    sat = np.where(rng.random(n) < p, 'Y', 'N')
    score = np.clip(np.round(np.where(sat == 'Y', 7.5, 4.5) + rng.normal(0, 1.5, n)), 1, 10).astype(int)
    return pd.DataFrame({
        'resp_id': np.arange(1, n + 1),
        'age_group': rng.choice(['20s', '30s', '40s', '50s'], n, p=[.3, .28, .24, .18]),
        'channel': channel, 'satisfied': sat, 'score': score,
    })


def crop(rng):
    """비료(A·B·C)와 토양(sand·clay)에 따른 수확량, 구획 90개."""
    fert = np.repeat(['A', 'B', 'C'], 30)
    soil = np.tile(np.repeat(['sand', 'clay'], 15), 3)
    y = 50 + pd.Series(fert).map({'A': 0, 'B': 2.5, 'C': 5}).to_numpy() + (soil == 'clay') * 3 + rng.normal(0, 4, 90)
    return pd.DataFrame({'plot': np.arange(1, 91), 'fertilizer': fert, 'soil': soil, 'harvest': np.round(y, 1)})


def house(rng):
    """아파트 200채의 거래 가격(백만 원)."""
    n = 200
    area = np.round(np.clip(rng.normal(85, 20, n), 30, 200), 1)
    rooms = np.clip(np.round(area / 30 + rng.normal(0, 0.6, n)), 1, 6).astype(int)
    age = rng.integers(0, 41, n)
    dist = np.round(np.clip(rng.gamma(2, 0.4, n), 0.05, None), 2)
    price = 100 + 4.5 * area - 2.0 * age - 30 * dist + rng.normal(0, 25, n)
    return pd.DataFrame({'house_id': np.arange(1, n + 1), 'area': area, 'rooms': rooms, 'age': age,
                         'dist_station': dist, 'price': np.round(price, 1)})


def admit(rng):
    """대학원 지원자 300명의 합격 여부."""
    n = 300
    gre = (np.round(np.clip(rng.normal(580, 100, n), 300, 800) / 10) * 10).astype(int)
    gpa = np.round(np.clip(rng.normal(3.4, 0.35, n), 2.0, 4.5), 2)
    rank = rng.integers(1, 5, n)
    p = sigmoid(-9 + 0.004 * gre + 1.8 * gpa - 0.5 * (rank - 1))
    return pd.DataFrame({'applicant': np.arange(1, n + 1), 'gre': gre, 'gpa': gpa, 'rank': rank,
                         'admit': (rng.random(n) < p).astype(int)})


# ---------------------------------------------------------------- 제2유형(학습·평가·정답)
def split(df, target, n_test, rng, key):
    idx = rng.permutation(len(df))
    test, train = df.iloc[idx[:n_test]], df.iloc[idx[n_test:]]
    train = train.sort_values(key).reset_index(drop=True)
    test = test.sort_values(key).reset_index(drop=True)
    return train, test.drop(columns=[target]), test[[key, target]]


def churn(rng):
    """통신사 고객 이탈(이진 분류)."""
    n = 2800
    contract = rng.choice(['month', 'one_year', 'two_year'], n, p=[.5, .3, .2])
    payment = rng.choice(['card', 'bank', 'cash'], n, p=[.45, .35, .2])
    tenure = rng.integers(1, 73, n)
    fee = np.round(np.clip(rng.normal(65, 20, n), 20, 130), 1)
    calls = rng.poisson(1.5, n)
    z = (-0.7 - 0.04 * tenure + 0.025 * (fee - 65) + 0.4 * calls
         + pd.Series(contract).map({'month': 1.2, 'one_year': -0.3, 'two_year': -1.4}).to_numpy()
         + (payment == 'cash') * 0.5)
    df = pd.DataFrame({
        'cust_id': ['C%04d' % (i + 1) for i in range(n)],
        'age': rng.integers(19, 76, n), 'tenure': tenure, 'contract': contract, 'payment': payment,
        'monthly_fee': fee, 'support_calls': calls,
        'data_gb': na(rng, np.round(np.clip(rng.gamma(2, 6, n), 0.1, None), 1), .08),
        'churn': (rng.random(n) < sigmoid(z)).astype(int),
    })
    return split(df, 'churn', 800, rng, 'cust_id')


def loan(rng):
    """대출 연체(이진 분류, 평가는 F1)."""
    n = 2800
    grade = rng.choice(list('ABCDE'), n, p=[.2, .3, .25, .15, .1])
    income = np.round(np.clip(rng.lognormal(8.2, 0.45, n), 1200, 20000), -1).astype(int)   # 연 소득(만 원)
    amount = np.round(np.clip(income * rng.uniform(0.1, 0.9, n), 300, None), -1).astype(int)
    term = rng.choice([36, 60], n, p=[.7, .3])
    emp = rng.integers(0, 21, n)
    z = (-0.5 + pd.Series(grade).map({'A': -1.2, 'B': -0.5, 'C': 0.2, 'D': 0.9, 'E': 1.6}).to_numpy()
         + 2.5 * (amount / income - 0.5) + (term == 60) * 0.6 - 0.04 * emp)
    df = pd.DataFrame({
        'loan_id': ['L%04d' % (i + 1) for i in range(n)],
        'income': income, 'loan_amount': amount, 'term': term, 'grade': grade,
        'emp_years': na(rng, emp, .07),
        'purpose': rng.choice(['car', 'home', 'debt', 'business', 'etc'], n),
        'default': (rng.random(n) < sigmoid(z * 1.6)).astype(int),
    })
    return split(df, 'default', 800, rng, 'loan_id')


def tier(rng):
    """멤버십 등급(다중 분류: Bronze·Silver·Gold, 평가는 macro F1)."""
    n = 2400
    visits = rng.poisson(4, n)
    spend = np.round(np.clip(rng.lognormal(10.5, 0.5, n), 5000, None), -2).astype(int)
    months = rng.integers(1, 61, n)
    app = rng.choice(['Y', 'N'], n, p=[.55, .45])
    s = 0.35 * visits + 1.1 * np.log(spend / 36000) + 0.03 * months + (app == 'Y') * 0.6 + rng.normal(0, 0.55, n)
    t = np.where(s > 3.6, 'Gold', np.where(s > 2.5, 'Silver', 'Bronze'))
    df = pd.DataFrame({
        'member_id': ['M%04d' % (i + 1) for i in range(n)],
        'visits_month': visits, 'avg_spend': spend, 'months_member': months, 'app_user': app,
        'coupon_rate': na(rng, np.round(rng.uniform(0, 0.6, n), 2), .06),
        'region': rng.choice(['capital', 'non_capital'], n, p=[.55, .45]),
        'tier': t,
    })
    return split(df, 'tier', 600, rng, 'member_id')


def usedcar(rng):
    """중고차 가격(회귀, 평가는 RMSE)."""
    n = 2200
    brand = rng.choice(['Hanil', 'Daon', 'Kumo', 'Rivo', 'Selta'], n, p=[.3, .25, .2, .15, .1])
    year = rng.integers(2010, 2025, n)
    fuel = rng.choice(['gasoline', 'diesel', 'hybrid', 'electric'], n, p=[.45, .3, .15, .1])
    km = np.round(np.clip((2025 - year) * rng.normal(14000, 4000, n), 500, None), -2).astype(int)
    engine = np.where(fuel == 'electric', np.nan, np.round(rng.choice([1.0, 1.6, 2.0, 2.5, 3.3], n, p=[.15, .35, .3, .15, .05]), 1))
    acc = rng.poisson(0.4, n)
    bmul = pd.Series(brand).map({'Hanil': 1.0, 'Daon': 1.1, 'Kumo': 0.9, 'Rivo': 1.35, 'Selta': 1.6}).to_numpy()
    fadd = pd.Series(fuel).map({'gasoline': 0, 'diesel': 150, 'hybrid': 400, 'electric': 900}).to_numpy()
    eng = np.nan_to_num(engine, nan=2.0)
    price = bmul * (1700 + 700 * (eng - 1.0) + fadd) * 0.93 ** (2025 - year) - 0.0015 * km - 60 * acc + rng.normal(0, 90, n)
    df = pd.DataFrame({
        'car_id': ['V%04d' % (i + 1) for i in range(n)],
        'brand': brand, 'year': year, 'km': km, 'fuel': fuel,
        'transmission': rng.choice(['auto', 'manual'], n, p=[.85, .15]),
        'engine_l': engine, 'accidents': acc,
        'price': np.round(np.clip(price, 100, None)).astype(int),   # 만 원
    })
    return split(df, 'price', 600, rng, 'car_id')


def bike(rng):
    """공공자전거 시간대별 대여 수(회귀, 평가는 MAE). datetime에서 시간·요일을 뽑아 써야 잘 맞는다."""
    hours = pd.date_range('2025-03-01 00:00', '2025-10-31 23:00', freq='h')
    pick = np.sort(rng.choice(len(hours), 3200, replace=False))
    dt = hours[pick]
    h = dt.hour.to_numpy()
    wd = dt.day_of_week.to_numpy()
    work = wd < 5
    temp = np.round(16 + 9 * np.sin(2 * np.pi * (dt.day_of_year.to_numpy() - 105) / 365) + 4 * np.sin(2 * np.pi * (h - 9) / 24) + rng.normal(0, 2, len(dt)), 1)
    rain = (rng.random(len(dt)) < 0.12).astype(int)
    hum = np.clip(np.round(rng.normal(60, 15, len(dt)) + rain * 20), 15, 100).astype(int)
    peak = np.where(work, 260 * np.exp(-((h - 8) ** 2) / 2) + 300 * np.exp(-((h - 18) ** 2) / 3),
                    200 * np.exp(-((h - 14) ** 2) / 12))
    base = 20 + 120 * np.clip((h - 6) / 10, 0, 1) * np.clip((23 - h) / 6, 0, 1)
    cnt = (base + peak) * np.clip(1 + 0.03 * (temp - 18), 0.3, None) * np.where(rain == 1, 0.35, 1) + rng.normal(0, 18, len(dt))
    df = pd.DataFrame({
        'rent_id': ['R%04d' % (i + 1) for i in range(len(dt))],
        'datetime': dt.strftime('%Y-%m-%d %H:00'),
        'temp': temp, 'humidity': hum,
        'wind': na(rng, np.round(np.clip(rng.gamma(2, 1.1, len(dt)), 0, 12), 1), .05),
        'rain': rain, 'count': np.clip(np.round(cnt), 0, None).astype(int),
    })
    return split(df, 'count', 800, rng, 'rent_id')


def noshow(rng):
    """병원 예약 부도(이진 분류, 평가는 ROC-AUC). 예약한 날과 진료일의 간격을 뽑아 써야 잘 맞는다."""
    n = 2800
    visit = pd.Timestamp('2025-01-02') + pd.to_timedelta(rng.integers(0, 360, n), unit='D')
    gap = np.clip(np.round(rng.gamma(1.6, 11, n)), 0, 90).astype(int)
    booked = visit - pd.to_timedelta(gap, unit='D')
    age = rng.integers(5, 86, n)
    past = rng.poisson(0.5, n)
    sms = rng.choice(['Y', 'N'], n, p=[.6, .4])
    z = -2.0 + 0.06 * gap + 0.8 * past - 0.9 * (sms == 'Y') - 0.012 * (age - 45)
    df = pd.DataFrame({
        'appt_id': ['A%04d' % (i + 1) for i in range(n)],
        'booked_date': booked.strftime('%Y-%m-%d'), 'visit_date': visit.strftime('%Y-%m-%d'),
        'age': age, 'dept': rng.choice(['internal', 'ortho', 'derma', 'eye'], n, p=[.4, .25, .2, .15]),
        'sms': sms, 'past_noshow': past,
        'distance_km': na(rng, np.round(np.clip(rng.gamma(2, 3, n), 0.2, None), 1), .06),
        'noshow': (rng.random(n) < sigmoid(z)).astype(int),
    })
    return split(df, 'noshow', 800, rng, 'appt_id')


def energy(rng):
    """건물 월 전력 사용량(회귀, 평가는 R2). area가 '1,250'처럼 쉼표가 든 글자라 숫자로 바꿔야 한다."""
    n = 2000
    kind = rng.choice(['office', 'shop', 'school', 'hospital'], n, p=[.4, .3, .2, .1])
    area = np.round(np.clip(rng.lognormal(7.3, 0.6, n), 200, 12000), -1).astype(int)
    built = rng.integers(1980, 2025, n)
    insul = rng.choice(['high', 'mid', 'low'], n, p=[.3, .45, .25])
    month = rng.integers(1, 13, n)
    use = pd.Series(kind).map({'office': 11, 'shop': 14, 'school': 8, 'hospital': 21}).to_numpy()
    season = 1 + 0.25 * np.cos(2 * np.pi * (month - 1) / 6)   # 1월·7월에 많다
    ins = pd.Series(insul).map({'high': 0.85, 'mid': 1.0, 'low': 1.2}).to_numpy()
    kwh = area * use * season * ins * (1 + 0.006 * (2025 - built)) * rng.lognormal(0, 0.12, n)
    df = pd.DataFrame({
        'bldg_id': ['E%04d' % (i + 1) for i in range(n)],
        'type': kind, 'area': ['{:,}'.format(a) for a in area], 'built_year': built, 'month': month,
        'insulation': insul, 'occupancy': na(rng, np.round(rng.uniform(0.5, 1, n), 2), .07),
        'kwh': np.round(kwh).astype(int),
    })
    return split(df, 'kwh', 600, rng, 'bldg_id')


def parcel(rng):
    """택배 지연(이진 분류, 평가는 정확도). 평가 데이터에만 있는 물류센터(H6)와 범주형 결측값(weather)이 있다."""
    n = 2700
    hub = rng.choice(['H1', 'H2', 'H3', 'H4', 'H5'], n, p=[.3, .25, .2, .15, .1])
    weather = rng.choice(['clear', 'rain', 'snow'], n, p=[.65, .25, .1])
    dist = np.round(np.clip(rng.gamma(2.2, 70, n), 3, 500)).astype(int)
    hour = rng.integers(8, 23, n)
    weight = np.round(np.clip(rng.gamma(2, 2.5, n), 0.1, 30), 1)
    z = (-3.4 + 0.016 * dist + (hour >= 17) * 2.2
         + pd.Series(weather).map({'clear': 0, 'rain': 1.2, 'snow': 2.8}).to_numpy()
         + pd.Series(hub).map({'H1': -0.6, 'H2': 0, 'H3': 0.3, 'H4': 0.8, 'H5': 1.4}).to_numpy())
    df = pd.DataFrame({
        'parcel_id': ['P%04d' % (i + 1) for i in range(n)],
        'hub': hub, 'distance_km': dist, 'pickup_hour': hour, 'weight_kg': weight,
        'weather': na(rng, weather, .06), 'late': (rng.random(n) < sigmoid(z * 1.3)).astype(int),
    })
    train, test, ans = split(df, 'late', 700, rng, 'parcel_id')
    test.loc[rng.choice(len(test), 35, replace=False), 'hub'] = 'H6'   # 새로 생긴 물류센터
    return train, test, ans


def sleep(rng):
    """수면 상태(다중 분류: Good·Fair·Poor, 평가는 macro F1). Poor가 적어 다수 클래스만 맞히면 점수가 낮다."""
    n = 2600
    age = rng.integers(20, 70, n)
    job = rng.choice(['office', 'shift', 'student', 'home'], n, p=[.45, .2, .2, .15])
    steps = np.round(np.clip(rng.normal(7000, 2600, n), 300, 18000), -2).astype(int)
    screen = np.round(np.clip(rng.gamma(4, 18, n), 0, 240)).astype(int)
    caffeine = rng.poisson(1.6, n)
    stress = rng.integers(1, 11, n)
    s = (0.32 * stress + 0.011 * screen + 0.38 * caffeine - 0.00013 * steps + (job == 'shift') * 1.3
         + 0.008 * (age - 45) + rng.normal(0, 0.5, n))
    q = np.where(s > 3.75, 'Poor', np.where(s > 2.2, 'Fair', 'Good'))
    df = pd.DataFrame({
        'person_id': ['S%04d' % (i + 1) for i in range(n)],
        'age': age, 'gender': rng.choice(['M', 'F'], n), 'job': job, 'steps': na(rng, steps, .06),
        'screen_min': screen, 'caffeine_cups': caffeine, 'stress': stress, 'sleep_state': q,
    })
    return split(df, 'sleep_state', 700, rng, 'person_id')


def insure(rng):
    """보험 청구액(회귀, 평가는 RMSE). bmi에 입력 오류(0)가 섞여 있고, 흡연과 bmi를 함께 봐야 잘 맞는다."""
    n = 2200
    age = rng.integers(19, 66, n)
    bmi = np.round(np.clip(rng.normal(25, 4, n), 16, 42), 1)
    smoker = rng.choice(['yes', 'no'], n, p=[.22, .78])
    children = np.clip(rng.poisson(0.9, n), 0, 5)
    plan = rng.choice(['basic', 'standard', 'premium'], n, p=[.45, .35, .2])
    smk = smoker == 'yes'
    claim = (60 + 5.2 * (age - 19) + 18 * children + 6 * np.clip(bmi - 23, 0, None) + smk * (420 + 45 * np.clip(bmi - 25, 0, None))
             + pd.Series(plan).map({'basic': 0, 'standard': 40, 'premium': 110}).to_numpy())
    claim = np.round(np.clip(claim + rng.normal(0, 55, n), 10, None)).astype(int)
    bmi[rng.choice(n, 60, replace=False)] = 0   # 입력 오류
    df = pd.DataFrame({
        'policy_id': ['I%04d' % (i + 1) for i in range(n)],
        'age': age, 'gender': rng.choice(['M', 'F'], n), 'bmi': bmi, 'children': children, 'smoker': smoker,
        'plan': plan, 'region': rng.choice(['east', 'west', 'south', 'north'], n), 'claim': claim,
    })
    return split(df, 'claim', 600, rng, 'policy_id')


def library(rng):
    """도서관 대출 1,200건(2025년). 반납하지 않은 책은 return_date가 비어 있다."""
    n = 1200
    genre = rng.choice(['novel', 'science', 'history', 'comics', 'self_help'], n, p=[.32, .18, .15, .2, .15])
    words = {'novel': ['Moon', 'River', 'Night', 'Summer', 'Letter'], 'science': ['Data', 'Space', 'Cell', 'Energy', 'Code'],
             'history': ['Empire', 'War', 'Silk Road', 'Joseon', 'Revolution'], 'comics': ['Hero', 'Cat', 'School', 'Robot', 'Ghost'],
             'self_help': ['Habit', 'Focus', 'Money', 'Data', 'Time']}
    tail = ['Story', 'Guide', 'Notes', 'World', 'Days']
    title = ['The %s %s' % (rng.choice(words[g]), rng.choice(tail)) for g in genre]
    loan = pd.Timestamp('2025-01-01') + pd.to_timedelta(np.sort(rng.integers(0, 365, n)), unit='D')
    keep = np.clip(np.round(rng.gamma(np.where(genre == 'comics', 3, 6), 2.3)), 1, 60).astype(int)
    ret = loan + pd.to_timedelta(keep, unit='D')
    ret_s = pd.Series(ret.strftime('%Y-%m-%d'))
    ret_s[(rng.random(n) < 0.05) | (ret > pd.Timestamp('2025-12-31'))] = np.nan   # 아직 반납하지 않음
    member = rng.choice(['M%03d' % (i + 1) for i in range(300)], n, p=rng.dirichlet(np.ones(300) * 0.8))
    return pd.DataFrame({
        'loan_id': np.arange(1, n + 1), 'member_id': member,
        'age_group': rng.choice(['10s', '20s', '30s', '40s', '50s', '60s'], n, p=[.15, .22, .2, .18, .15, .1]),
        'branch': rng.choice(['Central', 'East', 'West'], n, p=[.5, .3, .2]),
        'genre': genre, 'title': title,
        'loan_date': loan.strftime('%Y-%m-%d'), 'return_date': ret_s,
    })


def members(rng):
    """도서관 회원 285명(library.csv와 member_id로 이어짐). M001~M300 가운데 탈퇴한 15명은 없고, 대출 기록이 없는 회원도 있다.
    address는 '시도-구시군', points는 '1,250P'처럼 글자로 적혀 있고 일부가 비어 있다."""
    ids = ['M%03d' % (i + 1) for i in range(300)]
    gone = set(rng.choice(300, 15, replace=False).tolist())
    ids = [m for i, m in enumerate(ids) if i not in gone]
    n = len(ids)
    join = pd.Timestamp('2018-01-01') + pd.to_timedelta(rng.integers(0, 2557, n), unit='D')   # 2024-12-31까지
    grade = rng.choice(['basic', 'silver', 'gold'], n, p=[.6, .3, .1])
    towns = {'Seoul': ['Mapo', 'Jongno', 'Gangnam', 'Nowon'], 'Gyeonggi': ['Suwon', 'Goyang', 'Seongnam'],
             'Incheon': ['Namdong', 'Bupyeong'], 'Busan': ['Haeundae', 'Suyeong']}
    city = rng.choice(list(towns), n, p=[.4, .32, .16, .12])
    address = [c + '-' + rng.choice(towns[c]) for c in city]
    mult = pd.Series(grade).map({'basic': 1.0, 'silver': 1.8, 'gold': 3.0}).to_numpy()
    pts = (np.round(rng.gamma(2, 400, n) * mult, -1)).astype(int)
    pts_s = pd.Series(['{:,}P'.format(v) for v in pts], dtype=object)
    pts_s[rng.random(n) < 0.06] = np.nan
    return pd.DataFrame({'member_id': ids, 'join_date': join.strftime('%Y-%m-%d'), 'grade': grade,
                         'address': address, 'points': pts_s})


def rent(rng):
    """원룸·투룸 월세(회귀, 평가는 MAE). floor가 '3/15'(층/전체 층), 반지하는 'B1/5' 같은 글자라 나눠서 숫자로 써야 잘 맞는다."""
    n = 2200
    district = rng.choice(['Mapo', 'Gwanak', 'Songpa', 'Nowon', 'Jung'], n, p=[.25, .25, .2, .2, .1])
    area = np.round(np.clip(rng.normal(30, 9, n), 12, 70), 1)
    total = rng.choice([4, 5, 7, 10, 15, 20, 25], n, p=[.15, .2, .15, .15, .15, .1, .1])
    fl = np.minimum(rng.integers(1, 26, n), total)
    base = rng.random(n) < 0.08
    floor = ['B1/%d' % t if b else '%d/%d' % (f, t) for f, t, b in zip(fl, total, base)]
    deposit = rng.choice([300, 500, 1000, 2000, 3000, 5000], n, p=[.15, .3, .25, .15, .1, .05])
    walk = np.clip(np.round(rng.gamma(2, 4, n)), 1, 40).astype(int)
    built = rng.integers(1990, 2025, n)
    dmul = pd.Series(district).map({'Mapo': 1.15, 'Gwanak': 0.9, 'Songpa': 1.2, 'Nowon': 0.8, 'Jung': 1.3}).to_numpy()
    price = (dmul * (12 + 1.5 * area) + np.where(base, -14, 0.9 * np.minimum(fl, 12)) + (total >= 7) * 4
             - 0.004 * deposit - 0.35 * walk + 0.25 * (built - 1990) + rng.normal(0, 3, n))
    df = pd.DataFrame({
        'room_id': ['H%04d' % (i + 1) for i in range(n)],
        'district': district, 'area_m2': area, 'floor': floor, 'deposit': deposit,
        'walk_min': na(rng, walk, .05), 'built_year': built,
        'rent': np.round(np.clip(price, 15, None)).astype(int),   # 만 원
    })
    return split(df, 'rent', 600, rng, 'room_id')


def fraud(rng):
    """카드 이상거래(이진 분류, 평가는 ROC-AUC). 이상거래가 약 4%뿐이다."""
    n = 3000
    hour = rng.integers(0, 24, n)
    amount = np.round(np.clip(rng.lognormal(10.2, 1.0, n), 1000, 5000000), -2).astype(int)
    merchant = rng.choice(['grocery', 'online', 'travel', 'electronics', 'restaurant'], n, p=[.3, .25, .1, .1, .25])
    foreign = rng.choice(['Y', 'N'], n, p=[.08, .92])
    card_age = rng.integers(1, 121, n)
    gap = np.round(np.clip(rng.exponential(600, n), 1, 10000)).astype(int)
    z = (-4.0 + 0.9 * np.log(amount / 27000) + (hour < 6) * 1.8 + (foreign == 'Y') * 1.6
         + pd.Series(merchant).map({'grocery': -0.6, 'online': 0.6, 'travel': 0.5, 'electronics': 0.9, 'restaurant': -0.4}).to_numpy()
         - 0.012 * card_age + (gap < 10) * 1.5)
    df = pd.DataFrame({
        'txn_id': ['T%04d' % (i + 1) for i in range(n)],
        'hour': hour, 'amount': amount, 'merchant': merchant, 'foreign': foreign,
        'card_age_month': card_age, 'gap_min': na(rng, gap, .05),
        'fraud': (rng.random(n) < sigmoid(z)).astype(int),
    })
    return split(df, 'fraud', 800, rng, 'txn_id')


def defect(rng):
    """공정 불량(이진 분류, 평가는 F1). line은 값이 하나뿐이고 serial은 모두 달라 특성으로 쓸모가 없다."""
    n = 2600
    temp = np.round(rng.normal(210, 8, n), 1)
    pressure = np.round(rng.normal(5.0, 0.6, n), 2)
    speed = rng.integers(80, 141, n)
    hum = np.clip(np.round(rng.normal(45, 10, n)), 15, 85).astype(int)
    shift = rng.choice(['day', 'night'], n, p=[.6, .4])
    material = rng.choice(['A', 'B', 'C'], n, p=[.5, .3, .2])
    z = (-2.8 + 0.12 * np.abs(temp - 210) + 1.6 * np.abs(pressure - 5.0) + 0.03 * (speed - 110)
         + (shift == 'night') * 0.5 + pd.Series(material).map({'A': 0, 'B': 0.4, 'C': 1.0}).to_numpy() + 0.02 * (hum - 45))
    df = pd.DataFrame({
        'item_id': ['Q%04d' % (i + 1) for i in range(n)],
        'serial': ['SN-%06d' % v for v in rng.choice(1000000, n, replace=False)],
        'line': 'L1', 'temp_c': temp, 'pressure_bar': na(rng, pressure, .05), 'speed': speed, 'humidity': hum,
        'shift': shift, 'material': material,
        'defect': (rng.random(n) < sigmoid(z * 2.2)).astype(int),
    })
    return split(df, 'defect', 700, rng, 'item_id')


def course(rng):
    """온라인 강의 수료(이진 분류, 평가는 정확도). device·paid의 표기가 'Mobile'·' mobile'·'MOBILE'처럼 섞여 있다."""
    n = 2600
    device = rng.choice(['pc', 'mobile', 'tablet'], n, p=[.45, .4, .15])
    paid = rng.choice(['y', 'n'], n, p=[.35, .65])
    hours = np.round(np.clip(rng.gamma(2, 1.6, n), 0, 20), 1)
    quiz = rng.integers(0, 13, n)
    posts = rng.poisson(1.2, n)
    age = rng.integers(16, 66, n)
    z = (-2.6 + 0.45 * hours + 0.22 * quiz + 0.3 * posts + (paid == 'y') * 1.3
         + pd.Series(device).map({'pc': 0.4, 'mobile': -0.5, 'tablet': 0}).to_numpy() - 0.01 * (age - 35))
    look = {'pc': ['PC', 'pc', 'Pc', ' PC'], 'mobile': ['Mobile', 'mobile', 'MOBILE', 'mobile '], 'tablet': ['Tablet', 'tablet', 'TABLET']}
    yes = {'y': ['Y', 'y', 'yes', 'Yes'], 'n': ['N', 'n', 'no', 'No']}
    mess = rng.random(n) < 0.35
    dev_s = [rng.choice(look[d]) if m else look[d][0] for d, m in zip(device, mess)]
    paid_s = [rng.choice(yes[p]) if m else yes[p][0] for p, m in zip(paid, rng.random(n) < 0.35)]
    df = pd.DataFrame({
        'learner_id': ['C%04d' % (i + 1) for i in range(n)],
        'age': age, 'device': dev_s, 'paid': paid_s, 'weekly_hours': hours, 'quizzes_done': quiz,
        'forum_posts': posts, 'complete': (rng.random(n) < sigmoid(z * 1.5)).astype(int),
    })
    return split(df, 'complete', 800, rng, 'learner_id')


def flight(rng):
    """항공편 출발 지연(회귀, 평가는 RMSE). dep_time이 1435(14시 35분)처럼 시·분을 붙인 숫자다."""
    n = 2600
    hh = rng.choice(np.arange(6, 23), n)
    mm = rng.choice([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], n)
    month = rng.integers(1, 13, n)
    airline = rng.choice(['KA', 'JB', 'TW', 'AS'], n, p=[.35, .25, .2, .2])
    dist = np.round(np.clip(rng.gamma(3, 300, n), 200, 3500)).astype(int)
    load = np.round(np.clip(rng.normal(0.8, 0.1, n), 0.4, 1.0), 2)
    delay = (3 + 2.2 * np.clip(hh - 9, 0, None) + np.isin(month, [7, 8, 12]) * 12
             + pd.Series(airline).map({'KA': 0, 'JB': 6, 'TW': 9, 'AS': 3}).to_numpy() + 25 * (load - 0.8)
             + rng.gamma(1.5, 6, n) - 9)
    df = pd.DataFrame({
        'flight_id': ['F%04d' % (i + 1) for i in range(n)],
        'month': month, 'dep_time': hh * 100 + mm, 'airline': airline, 'distance_km': dist,
        'load_factor': na(rng, load, .05), 'delay_min': np.round(delay).astype(int),
    })
    return split(df, 'delay_min', 800, rng, 'flight_id')


def plant(rng):
    """작물 병해(다중 분류: healthy·rust·blight·mildew, 평가는 macro F1). lab_ppm은 약 70%가 결측이다."""
    n = 2600
    hum = np.clip(np.round(rng.normal(65, 15, n)), 20, 100).astype(int)
    temp = np.round(rng.normal(22, 5, n), 1)
    spots = rng.poisson(3, n)
    color = np.round(np.clip(rng.normal(0.65, 0.12, n), 0.1, 1), 2)
    ph = np.round(np.clip(rng.normal(6.3, 0.6, n), 4.5, 8.5), 1)
    s_rust = 0.08 * (temp - 22) + 0.25 * (spots - 3) + rng.normal(0, 0.4, n)
    s_blight = 0.05 * (hum - 65) - 4 * (color - 0.65) + rng.normal(0, 0.4, n)
    s_mildew = 0.06 * (hum - 65) - 0.1 * (temp - 22) + 0.6 * (ph - 6.3) + rng.normal(0, 0.4, n)
    score = np.stack([np.full(n, 0.9), s_rust, s_blight, s_mildew], 1)
    label = np.array(['healthy', 'rust', 'blight', 'mildew'])[score.argmax(1)]
    lab = np.where(label == 'blight', rng.normal(48, 8, n), rng.normal(30, 8, n))
    measured = rng.random(n) < np.where(label == 'healthy', 0.15, 0.4)   # 증상이 있으면 검사를 더 자주 한다
    df = pd.DataFrame({
        'sample_id': ['G%04d' % (i + 1) for i in range(n)],
        'region': rng.choice(['north', 'south', 'west'], n), 'humidity': hum, 'temp_c': temp,
        'leaf_spots': spots, 'leaf_color': color, 'soil_ph': ph,
        'lab_ppm': np.where(measured, np.round(lab, 1), np.nan), 'disease': label,
    })
    return split(df, 'disease', 700, rng, 'sample_id')


def hotel(rng):
    """호텔 예약 취소(이진 분류, 평가는 ROC-AUC). country가 40가지인데 대부분 몇 건뿐이고, 평가 데이터에만 있는 나라도 있다."""
    n = 2800
    codes = ['K%02d' % (i + 1) for i in range(40)]
    w = 1 / np.arange(1, 41) ** 1.6
    country = rng.choice(codes, n, p=w / w.sum())
    lead = np.clip(np.round(rng.gamma(1.4, 45, n)), 0, 400).astype(int)
    deposit = rng.choice(['none', 'refundable', 'non_refund'], n, p=[.7, .1, .2])
    channel = rng.choice(['online', 'agent', 'direct'], n, p=[.5, .3, .2])
    req = rng.poisson(0.8, n)
    price = np.round(np.clip(rng.normal(120, 35, n), 40, 400)).astype(int)
    z = (-1.3 + 0.008 * lead + pd.Series(deposit).map({'none': 0, 'refundable': -0.3, 'non_refund': 1.8}).to_numpy()
         + pd.Series(channel).map({'online': 0.5, 'agent': 0.1, 'direct': -0.6}).to_numpy() - 0.45 * req
         + 0.004 * (price - 120) + (country == 'K01') * 0.6 - (country == 'K02') * 0.5)
    df = pd.DataFrame({
        'booking_id': ['B%04d' % (i + 1) for i in range(n)],
        'country': country, 'lead_days': lead, 'adults': rng.choice([1, 2, 3, 4], n, p=[.2, .6, .12, .08]),
        'children': na(rng, rng.choice([0, 1, 2], n, p=[.8, .14, .06]), .04), 'deposit': deposit, 'channel': channel,
        'special_requests': req, 'price': price, 'canceled': (rng.random(n) < sigmoid(z)).astype(int),
    })
    train, test, ans = split(df, 'canceled', 800, rng, 'booking_id')
    test.loc[rng.choice(len(test), 6, replace=False), 'country'] = 'K41'   # 학습 데이터에 없는 나라
    return train, test, ans


def taxi(rng):
    """택시 요금(회귀, 평가는 RMSE). 승차·하차 좌표만 있어 거리를 직접 만들어야 잘 맞는다."""
    n = 2600
    lat1, lon1 = rng.uniform(37.45, 37.65, n), rng.uniform(126.85, 127.15, n)
    lat2 = np.clip(lat1 + rng.normal(0, 0.04, n), 37.40, 37.70)
    lon2 = np.clip(lon1 + rng.normal(0, 0.05, n), 126.80, 127.20)
    km = np.sqrt(((lat2 - lat1) * 111) ** 2 + ((lon2 - lon1) * 88) ** 2) * 1.3   # 도로는 직선보다 길다
    hour = rng.integers(0, 24, n)
    night = (hour >= 22) | (hour < 4)
    fare = (4800 + 1150 * np.clip(km - 1.6, 0, None)) * np.where(night, 1.2, 1) + rng.normal(0, 600, n)
    df = pd.DataFrame({
        'trip_id': ['X%04d' % (i + 1) for i in range(n)],
        'pickup_lat': np.round(lat1, 5), 'pickup_lon': np.round(lon1, 5),
        'dropoff_lat': np.round(lat2, 5), 'dropoff_lon': np.round(lon2, 5),
        'hour': hour, 'passengers': rng.choice([1, 2, 3, 4], n, p=[.6, .25, .1, .05]),
        'fare': (np.round(np.clip(fare, 4800, None), -2)).astype(int),
    })
    return split(df, 'fare', 800, rng, 'trip_id')


def machine(rng):
    """설비 고장(이진 분류, 평가는 F1). 열마다 크기가 크게 달라(rpm 1,000대, vibration 0.0x) 로지스틱 회귀는 크기를 맞춰야 한다."""
    n = 2600
    rpm = np.round(rng.normal(1800, 300, n)).astype(int)
    torque = np.round(rng.normal(40, 8, n), 1)
    temp = np.round(rng.normal(65, 6, n), 1)
    vib = np.round(np.clip(rng.gamma(3, 0.03, n), 0.005, 0.6), 3)
    wear = rng.integers(0, 251, n)
    kind = rng.choice(['L', 'M', 'H'], n, p=[.5, .3, .2])
    z = (-2.3 + 0.004 * (rpm - 1800) + 0.09 * (torque - 40) + 0.08 * (temp - 65) + 18 * (vib - 0.09)
         + 0.012 * (wear - 125) + pd.Series(kind).map({'L': 0.3, 'M': 0, 'H': -0.4}).to_numpy())
    df = pd.DataFrame({
        'unit_id': ['U%04d' % (i + 1) for i in range(n)],
        'type': kind, 'rpm': rpm, 'torque_nm': torque, 'temp_c': temp, 'vibration': vib,
        'tool_wear_min': na(rng, wear, .04), 'failure': (rng.random(n) < sigmoid(z * 1.6)).astype(int),
    })
    return split(df, 'failure', 700, rng, 'unit_id')


def store(rng):
    """매장 일 매출(회귀, 평가는 R2). 학습 데이터에만 있는 customers(그날 손님 수)는 평가 데이터에 없어 쓸 수 없다."""
    days = pd.date_range('2025-01-01', '2025-12-31', freq='D')
    stores = ['S%02d' % (i + 1) for i in range(12)]
    pick = rng.choice(len(days) * len(stores), 2600, replace=False)
    day, st = days[pick % len(days)], np.array(stores)[pick // len(days)]
    n = len(pick)
    size = pd.Series(st).map(dict(zip(stores, rng.choice(['small', 'medium', 'large'], len(stores), p=[.4, .4, .2])))).to_numpy()
    wd = day.day_of_week.to_numpy()
    promo = (rng.random(n) < 0.3).astype(int)
    temp = np.round(13 - 13 * np.cos(2 * np.pi * (day.day_of_year.to_numpy() - 15) / 365) + rng.normal(0, 3, n), 1)
    smul = pd.Series(size).map({'small': 0.6, 'medium': 1.0, 'large': 1.7}).to_numpy()
    cust = np.round(smul * 300 * np.where(wd >= 5, 1.35, 1) * (1 + 0.25 * promo) * (1 - 0.006 * np.abs(temp - 18))
                    * rng.lognormal(0, 0.08, n)).astype(int)
    sales = np.round(cust * rng.normal(14.5, 1.0, n), -1).astype(int)   # 천 원
    df = pd.DataFrame({
        'day_id': ['D%04d' % (i + 1) for i in range(n)],
        'store': st, 'size': size, 'date': day.strftime('%Y-%m-%d'), 'promo': promo, 'temp': temp,
        'customers': cust, 'sales': sales,
    }).sort_values('day_id').reset_index(drop=True)
    train, test, ans = split(df, 'sales', 600, rng, 'day_id')
    return train, test.drop(columns=['customers']), ans


def gym(rng):
    """헬스장 회원 재등록(이진 분류, 평가는 ROC-AUC). monthly_fee가 '52,000원'처럼 쉼표와 단위가 붙은 글자다."""
    n = 2600
    plan = rng.choice(['basic', 'pt', 'premium'], n, p=[.6, .25, .15])
    fee = (pd.Series(plan).map({'basic': 50000, 'pt': 120000, 'premium': 90000}).to_numpy()
           + rng.integers(-25, 26, n) * 1000)
    age = rng.integers(18, 70, n)
    months = rng.integers(1, 25, n)
    visits = np.clip(np.round(rng.gamma(2.2, 4, n)), 0, 30).astype(int)   # 지난달 방문 횟수
    locker = rng.choice(['Y', 'N'], n, p=[.35, .65])
    z = (-0.2 + 0.2 * visits - 0.00006 * (fee - 75000) + 0.06 * months + (plan == 'pt') * 1.6
         - 0.015 * (age - 40) + (locker == 'Y') * 0.5)
    df = pd.DataFrame({
        'member_id': ['M%04d' % (i + 1) for i in range(n)],
        'age': age, 'gender': rng.choice(['F', 'M'], n), 'plan': plan,
        'monthly_fee': ['{:,}원'.format(v) for v in fee], 'months': months,
        'visits_last_month': na(rng, visits, .05), 'locker': locker,
        'renew': (rng.random(n) < sigmoid(z - 1.2)).astype(int),
    })
    return split(df, 'renew', 800, rng, 'member_id')


def apart(rng):
    """아파트 월 관리비(회귀, 평가는 MAE). area가 '84㎡'와 '25평' 두 단위로 섞여 있어 하나로 맞춰야 한다."""
    n = 2200
    m2 = rng.choice([24, 33, 46, 59, 74, 84, 102, 114, 135], n, p=[.1, .1, .1, .17, .12, .2, .09, .07, .05]) + rng.integers(-2, 3, n)
    py = rng.random(n) < 0.45
    area = ['%d평' % round(m / 3.3058) if p else '%d㎡' % m for m, p in zip(m2, py)]
    age = rng.integers(1, 36, n)
    heating = rng.choice(['individual', 'district', 'central'], n, p=[.5, .35, .15])
    month = rng.integers(1, 13, n)
    house = rng.choice([150, 300, 600, 1000, 2000], n, p=[.15, .25, .25, .2, .15])
    winter = np.isin(month, [12, 1, 2]).astype(int)
    fee = (2.0 * m2 + 0.9 * age + pd.Series(heating).map({'individual': 0, 'district': 18, 'central': 30}).to_numpy()
           + winter * 0.6 * m2 + np.isin(month, [7, 8]) * 15 - 6 * np.log10(house) + rng.normal(0, 10, n))
    df = pd.DataFrame({
        'bill_id': ['A%04d' % (i + 1) for i in range(n)],
        'area': area, 'building_age': age, 'heating': heating, 'households': house, 'month': month,
        'floor': na(rng, rng.integers(1, 26, n), .05),
        'fee': np.round(fee).astype(int),   # 천 원
    })
    return split(df, 'fee', 600, rng, 'bill_id')


def solar(rng):
    """태양광 시간당 발전량(회귀, 평가는 RMSE). 학습 데이터의 kwh 일부가 Wh로 잘못 적혀 1000배 큰 이상값이다."""
    n = 2600
    site = rng.choice(['S1', 'S2', 'S3'], n, p=[.4, .35, .25])
    cap = pd.Series(site).map({'S1': 50, 'S2': 100, 'S3': 200}).to_numpy()
    doy = rng.integers(1, 366, n)
    hour = rng.integers(6, 20, n)
    day_len = 12 + 2.5 * np.sin(2 * np.pi * (doy - 80) / 365)
    sun = np.clip(np.sin(np.pi * (hour + 0.5 - (12.5 - day_len / 2)) / day_len), 0, None)
    cloud = rng.integers(0, 11, n)
    irr = np.round(950 * sun * (1 - 0.07 * cloud) * rng.uniform(0.9, 1.05, n))
    temp = np.round(12 - 11 * np.cos(2 * np.pi * (doy - 15) / 365) + 6 * sun + rng.normal(0, 2, n), 1)
    kwh = cap * irr / 1000 * (1 - 0.004 * np.clip(temp - 25, 0, None)) * 0.85 + rng.normal(0, 1.5, n)
    df = pd.DataFrame({
        'record_id': ['P%04d' % (i + 1) for i in range(n)],
        'site': site, 'date': pd.to_datetime('2025-01-01') + pd.to_timedelta(doy - 1, unit='D'),
        'hour': hour, 'temp_c': temp, 'cloud': cloud,
        'irradiance': na(rng, irr.astype(int), .04),
        'kwh': np.round(np.clip(kwh, 0, None), 1),
    })
    df['date'] = df['date'].dt.strftime('%Y-%m-%d')
    train, test, ans = split(df, 'kwh', 700, rng, 'record_id')
    wrong = (rng.random(len(train)) < 0.02) & (train['kwh'] > 5)   # Wh로 적은 기록
    train.loc[wrong, 'kwh'] = np.round(train.loc[wrong, 'kwh'] * 1000)
    return train, test, ans


def subscribe(rng):
    """OTT 구독 해지(이진 분류, 평가는 F1). join_date·last_login 두 날짜의 차이(일수)를 만들어야 잘 맞는다. 기준일 2026-06-30."""
    n = 2600
    ref = pd.Timestamp('2026-06-30')
    tenure = rng.integers(30, 900, n)
    idle = np.minimum(np.round(rng.gamma(1.4, 14, n)).astype(int), tenure - 1)
    join = ref - pd.to_timedelta(tenure, unit='D')
    last = ref - pd.to_timedelta(idle, unit='D')
    plan = rng.choice(['basic', 'standard', 'premium'], n, p=[.45, .35, .2])
    hours = np.round(np.clip(rng.gamma(2, 9, n), 0, 120), 1)
    z = (-1.3 + 0.075 * (idle - 15) - 0.0018 * (tenure - 300) - 0.03 * (hours - 18)
         + pd.Series(plan).map({'basic': 0.4, 'standard': 0, 'premium': -0.4}).to_numpy())
    df = pd.DataFrame({
        'user_id': ['U%04d' % (i + 1) for i in range(n)],
        'age': rng.integers(15, 70, n), 'plan': plan, 'devices': rng.integers(1, 5, n),
        'join_date': join.strftime('%Y-%m-%d'), 'last_login': last.strftime('%Y-%m-%d'),
        'watch_hours': na(rng, hours, .05),
        'churn': (rng.random(n) < sigmoid(z * 1.5)).astype(int),
    })
    return split(df, 'churn', 800, rng, 'user_id')


def employee(rng):
    """직원 이직(이진 분류, 평가는 F1). education·satisfaction은 순서가 있는 범주라 순서대로 숫자로 바꾼다."""
    n = 2600
    edu = rng.choice(['high_school', 'college', 'bachelor', 'master'], n, p=[.2, .25, .4, .15])
    sat = rng.choice(['low', 'medium', 'high', 'very_high'], n, p=[.2, .35, .3, .15])
    years = rng.integers(0, 31, n)
    overtime = rng.choice(['Y', 'N'], n, p=[.3, .7])
    e_num = pd.Series(edu).map({'high_school': 0, 'college': 1, 'bachelor': 2, 'master': 3}).to_numpy()
    s_num = pd.Series(sat).map({'low': 0, 'medium': 1, 'high': 2, 'very_high': 3}).to_numpy()
    salary = np.round(2600 + 120 * years + 400 * e_num + rng.normal(0, 400, n), -1).astype(int)   # 연봉(만 원)
    z = (-0.6 - 0.75 * (s_num - 1.5) + (overtime == 'Y') * 1.1 - 0.07 * (years - 8)
         - 0.0006 * (salary - 4200) + 0.25 * (e_num - 1.5))
    df = pd.DataFrame({
        'emp_id': ['E%04d' % (i + 1) for i in range(n)],
        'dept': rng.choice(['sales', 'rnd', 'hr', 'it'], n, p=[.35, .3, .1, .25]),
        'education': edu, 'satisfaction': sat, 'years': years, 'salary': salary,
        'overtime': overtime, 'distance_km': na(rng, np.round(rng.gamma(2, 6, n), 1), .05),
        'leave': (rng.random(n) < sigmoid(z * 1.4)).astype(int),
    })
    train, test, ans = split(df, 'leave', 800, rng, 'emp_id')
    train['leave'] = train['leave'].map({1: 'Yes', 0: 'No'})   # 학습 데이터만 글자. 제출은 1·0
    return train, test, ans


def review(rng):
    """상품 리뷰 감성(다중 분류: neg·neu·pos, 평가는 macro F1). review 글에 든 단어로 특성을 만들어야 한다."""
    n = 2600
    label = rng.choice(['neg', 'neu', 'pos'], n, p=[.25, .3, .45])
    words = {'neg': ['별로', '실망', '불량', '환불', '최악'], 'neu': ['보통', '무난', '그냥'],
             'pos': ['좋아요', '만족', '추천', '최고', '튼튼']}
    other = ['배송', '포장', '색상', '사이즈', '가격', '디자인']
    allw = sum(words.values(), [])
    text = []
    for lab in label:
        k = rng.integers(1, 3)
        own = list(rng.choice(words[lab], k))
        if rng.random() < 0.3:
            own.append(rng.choice(allw))
        own += list(rng.choice(other, rng.integers(1, 3)))
        rng.shuffle(own)
        text.append(' '.join(own))
    delay = np.clip(np.round(rng.gamma(2, 1.2, n) + (label == 'neg') * 1.5), 0, 14).astype(int)
    df = pd.DataFrame({
        'review_id': ['R%04d' % (i + 1) for i in range(n)],
        'category': rng.choice(['food', 'fashion', 'home', 'digital'], n), 'price': np.round(rng.lognormal(10, 0.8, n), -2).astype(int),
        'delivery_days': delay, 'photo': (rng.random(n) < np.where(label == 'neu', 0.2, 0.4)).astype(int),
        'review': text, 'sentiment': label,
    })
    return split(df, 'sentiment', 700, rng, 'review_id')


def cafe(rng):
    """카페 일 판매 잔 수(회귀, 평가는 R2). 학습은 2025년 1~10월, 평가는 11~12월이라 검증도 마지막 기간으로 한다."""
    days = pd.date_range('2025-01-01', '2025-12-31', freq='D')
    shops = ['C%d' % (i + 1) for i in range(6)]
    day = np.tile(days, len(shops))
    shop = np.repeat(shops, len(days))
    n = len(day)
    dt = pd.DatetimeIndex(day)
    base = pd.Series(shop).map(dict(zip(shops, [180, 260, 320, 150, 400, 220]))).to_numpy()
    location = pd.Series(shop).map(dict(zip(shops, ['office', 'office', 'station', 'campus', 'station', 'campus']))).to_numpy()
    wd = dt.day_of_week.to_numpy()
    temp = np.round(13 - 13 * np.cos(2 * np.pi * (dt.day_of_year.to_numpy() - 15) / 365) + rng.normal(0, 3, n), 1)
    rain = (rng.random(n) < 0.25).astype(int)
    wk = np.where(location == 'office', np.where(wd >= 5, 0.45, 1.1), np.where(wd >= 5, 1.25, 0.95))
    cups = base * wk * (1 + 0.006 * (temp - 13)) * (1 - 0.15 * rain) * rng.lognormal(0, 0.07, n)
    df = pd.DataFrame({
        'date': dt.strftime('%Y-%m-%d'), 'shop': shop, 'location': location,
        'temp_c': temp, 'rain': rain, 'cups': np.round(cups).astype(int),
    }).sort_values(['date', 'shop']).reset_index(drop=True)
    df.insert(0, 'row_id', ['D%04d' % (i + 1) for i in range(n)])
    is_test = pd.to_datetime(df['date']).dt.month >= 11
    train, test = df[~is_test].reset_index(drop=True), df[is_test].reset_index(drop=True)
    return train, test.drop(columns=['cups']), test[['row_id', 'cups']]


def rentcar(rng):
    """렌터카 반납 지연(이진 분류, 평가는 정확도). booking_id 앞 두 글자가 지점(JJ 제주, GP 김포, BS 부산, IC 인천)이다."""
    n = 2600
    branch = rng.choice(['JJ', 'GP', 'BS', 'IC'], n, p=[.4, .2, .2, .2])
    car = rng.choice(['compact', 'sedan', 'suv', 'van'], n, p=[.35, .3, .25, .1])
    days = rng.integers(1, 15, n)
    age = rng.integers(21, 71, n)
    hour = rng.integers(7, 22, n)
    z = (-0.8 + pd.Series(branch).map({'JJ': 1.7, 'GP': -0.6, 'BS': 0.2, 'IC': -1.0}).to_numpy()
         + 0.08 * (days - 5) - 0.03 * (age - 40) + (hour >= 18) * 0.6 + (car == 'van') * 0.5)
    df = pd.DataFrame({
        'booking_id': ['%s-%05d' % (b, v) for b, v in zip(branch, rng.choice(100000, n, replace=False))],
        'car_type': car, 'rental_days': days, 'driver_age': age, 'pickup_hour': hour,
        'insurance': rng.choice(['basic', 'full'], n, p=[.55, .45]),
        'late': (rng.random(n) < sigmoid(z * 1.5)).astype(int),
    })
    return split(df, 'late', 800, rng, 'booking_id')


def medcost(rng):
    """연간 의료비(회귀, 평가는 MAE, 선형 회귀). cost가 오른쪽으로 길게 치우쳐 로그로 바꿔 학습해야 잘 맞는다."""
    n = 2200
    age = rng.integers(20, 80, n)
    bmi = np.round(np.clip(rng.normal(24, 3.5, n), 16, 40), 1)
    smoker = rng.choice(['yes', 'no'], n, p=[.2, .8])
    chronic = rng.poisson(0.6, n)
    region = rng.choice(['capital', 'metro', 'rural'], n, p=[.45, .3, .25])
    logc = (4.0 + 0.03 * (age - 20) + 0.05 * (bmi - 24) + (smoker == 'yes') * 0.7 + 0.45 * chronic
            + pd.Series(region).map({'capital': 0.1, 'metro': 0, 'rural': -0.1}).to_numpy() + rng.normal(0, 0.35, n))
    df = pd.DataFrame({
        'person_id': ['H%04d' % (i + 1) for i in range(n)],
        'age': age, 'bmi': bmi, 'smoker': smoker, 'chronic': chronic, 'region': region,
        'exercise_days': na(rng, rng.integers(0, 8, n), .05),
        'cost': np.round(np.exp(logc)).astype(int),   # 만 원
    })
    return split(df, 'cost', 600, rng, 'person_id')


def milk(rng):
    """젖소 하루 우유 생산량(회귀, 평가는 RMSE). 학습 데이터에 목표 변수가 빈 행과 똑같은 행(중복)이 섞여 있다."""
    n = 2400
    breed = rng.choice(['holstein', 'jersey', 'brown'], n, p=[.6, .25, .15])
    age = rng.integers(2, 11, n)
    parity = np.clip(age - 2 + rng.integers(-1, 1, n), 1, None)
    dim = rng.integers(5, 330, n)   # 분만 후 일수
    feed = np.round(rng.normal(22, 3, n), 1)
    temp = np.round(rng.normal(18, 8, n), 1)
    peak = pd.Series(breed).map({'holstein': 36, 'jersey': 25, 'brown': 30}).to_numpy()
    curve = np.exp(-((dim - 60) / 170) ** 2)
    milk_l = (peak * (0.55 + 0.45 * curve) + 0.6 * (feed - 22) + 1.2 * np.minimum(parity, 4)
              - 0.25 * np.clip(temp - 22, 0, None) + rng.normal(0, 2, n))
    df = pd.DataFrame({
        'cow_id': ['W%04d' % (i + 1) for i in range(n)],
        'breed': breed, 'age': age, 'parity': parity, 'days_in_milk': dim, 'feed_kg': feed, 'temp_c': temp,
        'milk_l': np.round(milk_l, 1),
    })
    train, test, ans = split(df, 'milk_l', 700, rng, 'cow_id')
    train['milk_l'] = train['milk_l'].where(rng.random(len(train)) >= 0.03)   # 목표 변수 결측 약 3%
    dup = train.iloc[rng.choice(len(train), 80, replace=False)]
    train = pd.concat([train, dup]).sort_values('cow_id', kind='stable').reset_index(drop=True)
    return train, test, ans


def campaign(rng):
    """정기예금 전화 권유(이진 분류, 평가는 F1). 가입이 10% 남짓이라 0.5로 자르면 거의 0으로만 예측한다. 임계값을 검증으로 정해야 한다."""
    n = 3000
    age = rng.integers(20, 76, n)
    job = rng.choice(['office', 'service', 'student', 'retired', 'self'], n, p=[.4, .25, .08, .12, .15])
    balance = np.round(rng.lognormal(6.2, 0.9, n)).astype(int)
    calls = 1 + rng.poisson(1.6, n)
    prev = rng.choice(['none', 'fail', 'success'], n, p=[.72, .18, .10])
    z = (-3.9 + pd.Series(prev).map({'none': 0, 'fail': 0.3, 'success': 3.4}).to_numpy()
         + pd.Series(job).map({'office': 0, 'service': -0.6, 'student': 1.4, 'retired': 1.5, 'self': 0}).to_numpy()
         + 1.3 * (np.log(balance) - 6.2) - 0.4 * (calls - 2.6))
    df = pd.DataFrame({
        'client_id': ['B%04d' % (i + 1) for i in range(n)],
        'age': age, 'job': job, 'balance': balance, 'calls': calls, 'prev_result': prev,
        'loan': rng.choice(['yes', 'no'], n, p=[.3, .7]),
        'days_since': na(rng, rng.integers(1, 365, n), .05),
        'signup': (rng.random(n) < sigmoid(z)).astype(int),
    })
    return split(df, 'signup', 1000, rng, 'client_id')


def water(rng):
    """우물물 수질(이진 분류, 평가는 ROC-AUC). 숫자 열 셋에 빈칸 대신 '?'와 '-'가 적혀 있어 글자로 읽힌다."""
    n = 2600
    ph = np.round(rng.normal(7.1, 0.8, n), 2)
    nitrate = np.round(rng.gamma(2.2, 3.2, n), 2)
    turbidity = np.round(rng.gamma(2, 0.45, n), 2)
    depth = rng.integers(8, 160, n)
    z = 2.6 - 1.7 * np.abs(ph - 7.1) - 0.32 * (nitrate - 5) - 1.6 * (turbidity - 0.6) + 0.006 * (depth - 80)

    def mark(x, frac):
        s = pd.Series(x).map(lambda v: '%.2f' % v)
        r = rng.random(n)
        return s.mask(r < frac, '?').mask(r < frac / 2, '-')
    df = pd.DataFrame({
        'sample_id': ['Q%04d' % (i + 1) for i in range(n)],
        'ph': mark(ph, .05), 'nitrate': mark(nitrate, .07), 'turbidity': mark(turbidity, .04),
        'depth_m': depth, 'temp_c': np.round(rng.normal(14, 2.5, n), 1),
        'land_use': rng.choice(['farm', 'forest', 'town'], n, p=[.45, .3, .25]),
        'safe': (rng.random(n) < sigmoid(z)).astype(int),
    })
    return split(df, 'safe', 800, rng, 'sample_id')


def phone(rng):
    """중고 휴대전화 가격(회귀, 평가는 MAE). 모델 코드가 240가지라 원-핫보다 모델별 평균 가격(타깃 인코딩)이 낫다."""
    n, k = 2600, 240
    codes = np.array(['P%03d' % v for v in rng.choice(1000, k, replace=False)])
    base = rng.uniform(12, 110, k)
    m = rng.integers(0, k, n)
    battery = rng.integers(70, 101, n)
    months = rng.integers(1, 49, n)
    grade = rng.choice(['A', 'B', 'C'], n, p=[.35, .45, .2])
    price = (base[m] * (1 - 0.009 * months) * (1 + 0.006 * (battery - 85))
             * pd.Series(grade).map({'A': 1.08, 'B': 1.0, 'C': 0.82}).to_numpy() * rng.lognormal(0, 0.05, n))
    df = pd.DataFrame({
        'item_id': ['N%04d' % (i + 1) for i in range(n)],
        'model_code': codes[m], 'months_used': months, 'battery_pct': battery, 'grade': grade,
        'color': rng.choice(['black', 'white', 'blue'], n, p=[.5, .3, .2]),
        'box': na(rng, rng.integers(0, 2, n), .04),
        'price': np.round(price, 1),   # 만 원
    })
    return split(df, 'price', 800, rng, 'item_id')


def motion(rng):
    """손목 센서로 동작 맞히기(다중 분류, 평가는 macro F1). 사람마다 여러 행이 있고 평가 데이터는 처음 보는 사람들이다.
    사람마다 기준값이 달라, 그 사람의 평균을 뺀 열이 필요하고 검증도 사람 단위로 나눠야 한다."""
    p, per = 80, 32
    who = np.repeat(np.arange(p), per)
    n = p * per
    act = rng.choice(['sit', 'walk', 'run'], n, p=[.4, .35, .25])
    lv = pd.Series(act).map({'sit': 0, 'walk': 1, 'run': 2}).to_numpy()
    off = rng.normal(0, 1, (p, 3))
    codes = np.array(['U%03d' % v for v in rng.choice(np.arange(100, 1000), p, replace=False)])
    df = pd.DataFrame({
        'person': codes[who],
        'heart_rate': np.round(92 + 14 * off[who, 0] + 9 * lv + rng.normal(0, 7, n)).astype(int),
        'accel': np.round(5 + 1.6 * off[who, 1] + 0.95 * lv + rng.normal(0, 0.7, n), 2),
        'skin_temp': np.round(33 + 0.8 * off[who, 2] - 0.25 * lv + rng.normal(0, 0.4, n), 1),
        'hand': np.where(off[who, 0] > 0.8, 'left', 'right'),
        'action': act,
    })
    df = df.iloc[rng.permutation(n)].reset_index(drop=True)
    df.insert(0, 'row_id', ['G%04d' % (i + 1) for i in range(n)])
    is_test = df['person'].isin(rng.choice(codes, 24, replace=False))
    train, test = df[~is_test].reset_index(drop=True), df[is_test].reset_index(drop=True)
    return train, test.drop(columns=['action']), test[['row_id', 'action']]


SINGLE = [('shop', shop), ('students', students), ('air', air), ('bp', bp), ('survey', survey),
          ('crop', crop), ('house', house), ('admit', admit), ('library', library), ('members', members)]

TRIPLE = [('churn', churn), ('loan', loan), ('tier', tier), ('usedcar', usedcar), ('bike', bike),
          ('noshow', noshow), ('energy', energy), ('parcel', parcel),
          ('sleep', sleep), ('insure', insure),
          ('rent', rent), ('fraud', fraud), ('defect', defect), ('course', course), ('flight', flight),
          ('plant', plant), ('hotel', hotel), ('taxi', taxi), ('machine', machine), ('store', store),
          ('gym', gym), ('apart', apart), ('solar', solar), ('subscribe', subscribe), ('employee', employee),
          ('review', review), ('cafe', cafe), ('rentcar', rentcar), ('medcost', medcost), ('milk', milk),
          ('campaign', campaign), ('water', water), ('phone', phone), ('motion', motion)]


def build():
    """{파일 이름: DataFrame}. 데이터마다 시드를 따로 두어, 하나를 고쳐도 다른 파일은 바뀌지 않는다."""
    out = {}
    for i, (name, fn) in enumerate(SINGLE):
        out[name + '.csv'] = fn(np.random.default_rng(2027_0 + i))
    for i, (name, fn) in enumerate(TRIPLE):
        tr, te, ans = fn(np.random.default_rng(2027_100 + i))
        out[name + '_train.csv'], out[name + '_test.csv'], out[name + '_answer.csv'] = tr, te, ans
    return out


def write(out_dir):
    os.makedirs(out_dir, exist_ok=True)
    for name, df in build().items():
        df.to_csv(os.path.join(out_dir, name), index=False, lineterminator='\n')
    return out_dir


if __name__ == '__main__':
    d = write(sys.argv[1] if len(sys.argv) > 1 else OUT)
    for f in sorted(os.listdir(d)):
        print('%-22s %6.1f KB' % (f, os.path.getsize(os.path.join(d, f)) / 1024))
