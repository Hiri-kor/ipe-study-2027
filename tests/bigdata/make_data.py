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


SINGLE = [('shop', shop), ('students', students), ('air', air), ('bp', bp), ('survey', survey),
          ('crop', crop), ('house', house), ('admit', admit)]
TRIPLE = [('churn', churn), ('loan', loan), ('tier', tier), ('usedcar', usedcar), ('bike', bike),
          ('noshow', noshow), ('energy', energy), ('parcel', parcel),
          ('sleep', sleep), ('insure', insure)]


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
