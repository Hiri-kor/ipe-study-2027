"""빅분기 실기 작업형 검증.  사용: python tests/bigdata/verify.py [-v]   (패키지는 tests/bigdata/requirements.txt)

1. bigdata/files의 CSV가 make_data.py로 다시 만든 것과 같다(고정 시드). 파일마다 300KB 이하, 쓰지 않는 파일이 없다.
2. 제1·3유형(task): 모범 코드를 실행해 출력 줄(소문항마다 한 줄)을 정답과 비교한다. 채점은 assets/grade.js와 같은 규칙.
3. 제2유형(project): 모범 코드가 만든 result.csv(pred 열)를 정답 파일과 비교해 goal의 성능을 넘는지 본다.
4. 일부러 정답 하나와 기준 하나를 틀리게 바꿨을 때 실패로 잡는지 확인한다(검사 자체의 확인).
모범 코드 앞에는 화면의 "Colab용 코드 복사"와 같은 읽기 코드를 붙이되, 주소 대신 이 폴더의 파일을 읽는다.
"""
import json
import math
import os
import re
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

import pandas as pd
from sklearn import metrics

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
FILES = os.path.join(ROOT, 'bigdata', 'files')
MAX_KB = 300
VERBOSE = '-v' in sys.argv
sys.path.insert(0, HERE)
import make_data  # noqa: E402

errors = []


def err(*a):
    errors.append(' '.join(str(x) for x in a))
    print('ERR', *a)


# ---------- assets/grade.js와 같은 채점
NUM = re.compile(r'^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$', re.I)
NORM = re.compile(r"[\s.,·()\[\]{}'\"`\-_/;:→]")


def num(s):
    t = re.sub(r'[\s,]', '', '' if s is None else str(s))
    return float(t) if NUM.match(t) else math.nan


def norm(s):
    return NORM.sub('', ('' if s is None else str(s)).lower())


def part_ok(p, x):
    if p['kind'] == 'num':
        v, tol = num(x), abs(p.get('tol') or 0)
        return not math.isnan(v) and any(not math.isnan(num(a)) and abs(v - num(a)) <= tol + 1e-9 for a in p['ans'])
    m = norm(x)
    return bool(m) and any(norm(a) == m for a in p['ans'])


# ---------- app.js의 colabCode와 같은 변수 이름(파일 하나면 df)
def load_code(files, folder):
    lines = ['import pandas as pd']
    for f in files:
        v = 'df' if len(files) == 1 else re.sub(r'\W+', '_', re.sub(r'\.[^.]+$', '', f), flags=re.ASCII)
        if re.match(r'^\d', v):
            v = 'df_' + v
        lines.append('%s = pd.read_csv(%r)' % (v, os.path.join(folder, f)))
    return '\n'.join(lines) + '\n'


def run(item, cwd):
    code = load_code(item['files'], FILES) + item['model']
    r = subprocess.run([sys.executable, '-c', code], cwd=cwd, capture_output=True, text=True, encoding='utf-8', timeout=300,
                       env=dict(os.environ, PYTHONIOENCODING='utf-8', PYTHONWARNINGS='ignore'))
    if r.returncode != 0:
        err(item['qid'], '모범 코드 실행 실패', r.stderr.strip().splitlines()[-1:] if r.stderr else '')
        return None
    return r.stdout


def score(metric, y, p):
    if metric == 'roc_auc':
        return metrics.roc_auc_score(y, p)
    if metric == 'f1':
        return metrics.f1_score(y, p)
    if metric == 'f1_macro':
        return metrics.f1_score(y, p, average='macro')
    if metric == 'accuracy':
        return metrics.accuracy_score(y, p)
    if metric == 'rmse':
        return math.sqrt(metrics.mean_squared_error(y, p))
    if metric == 'mae':
        return metrics.mean_absolute_error(y, p)
    if metric == 'r2':
        return metrics.r2_score(y, p)
    raise ValueError(metric)


def meets(goal, s):
    return (goal.get('min') is None or s >= goal['min']) and (goal.get('max') is None or s <= goal['max'])


def check_task(item, out):
    lines = [x for x in out.strip().splitlines() if x.strip()]
    if len(lines) != len(item['parts']):
        err(item['qid'], '출력 줄 수 %d ≠ 소문항 수 %d' % (len(lines), len(item['parts'])), lines)
        return None
    for j, (p, x) in enumerate(zip(item['parts'], lines)):
        if not part_ok(p, x):
            err(item['qid'], '(%d) 모범 코드 출력 %r ≠ 정답 %r' % (j + 1, x, p['ans']))
    if VERBOSE:
        print(item['qid'], lines)
    return lines


def check_project(item, cwd):
    path = os.path.join(cwd, 'result.csv')
    if not os.path.exists(path):
        err(item['qid'], 'result.csv를 만들지 않음')
        return None
    res, ans = pd.read_csv(path), pd.read_csv(os.path.join(FILES, item['answer']))
    test = pd.read_csv(os.path.join(FILES, [f for f in item['files'] if f.endswith('_test.csv')][0]))
    if list(res.columns) != ['pred'] or len(res) != len(test) or len(ans) != len(test):
        err(item['qid'], 'result.csv 형식(pred 열 하나, 평가 데이터 행 수)', list(res.columns), len(res), len(test))
        return None
    if list(ans.iloc[:, 0]) != list(test.iloc[:, 0]):
        err(item['qid'], '정답 파일과 평가 데이터의 id 순서가 다름')
    s = score(item['goal']['metric'], ans.iloc[:, 1], res['pred'])
    if not meets(item['goal'], s):
        err(item['qid'], '모범 코드 성능 %s=%.4f가 기준 %s에 못 미침' % (item['goal']['metric'], s, item['goal']))
    shown = [c['t'] for c in item['checks']]
    lim = item['goal'].get('min', item['goal'].get('max'))
    if not any(re.search(r'(?<![\d.])%s(?![\d])' % re.escape(js_num(lim)), t) for t in shown):
        err(item['qid'], '체크리스트 글에 기준값 %s가 없음' % js_num(lim))
    print('  %s %s = %.4f (기준 %s)' % (item['qid'], item['goal']['metric'], s, item['goal']))
    return s


def js_num(x):
    """자바스크립트 String(x)와 같은 숫자 표기(0.8, 120)."""
    return ('%d' % x) if float(x).is_integer() else repr(float(x))


def main():
    # 1) 데이터
    with tempfile.TemporaryDirectory() as tmp:
        make_data.write(tmp)
        want = sorted(os.listdir(tmp))
        have = sorted(f for f in os.listdir(FILES) if f.endswith('.csv')) if os.path.isdir(FILES) else []
        if want != have:
            err('bigdata/files 목록이 make_data.py와 다름', set(want) ^ set(have))
        for f in want:
            p = os.path.join(FILES, f)
            if os.path.exists(p) and open(p, 'rb').read() != open(os.path.join(tmp, f), 'rb').read():
                err(f, 'make_data.py로 다시 만든 것과 다름(시드·코드·패키지 버전 확인)')
            if os.path.exists(p) and os.path.getsize(p) > MAX_KB * 1024:
                err(f, '%dKB 넘음' % MAX_KB)
    dump = json.loads(subprocess.run(['node', os.path.join(HERE, 'dump-practical.js')], capture_output=True, text=True,
                                     encoding='utf-8', check=True).stdout)
    items = dump['items']
    used = set()
    for it in items:
        used.update(it['files'])
        if it.get('answer'):
            used.add(it['answer'])
    for f in sorted(set(have) - used):
        err(f, '어느 문제도 쓰지 않는 파일')

    # 2)·3) 모범 코드 실행
    # 문제마다 별도 프로세스라 서로 영향이 없으므로 몇 개씩 동시에 실행한다(시간 줄이기)
    outs, scores = {}, {}
    with tempfile.TemporaryDirectory() as tmp, ThreadPoolExecutor(min(4, os.cpu_count() or 1)) as pool:
        dirs = [os.path.join(tmp, str(i)) for i in range(len(items))]
        for d in dirs:
            os.mkdir(d)
        for it, cwd, out in zip(items, dirs, pool.map(run, items, dirs)):
            if out is None:
                continue
            if it['type'] == 'task':
                outs[it['qid']] = check_task(it, out)
            else:
                scores[it['qid']] = check_project(it, cwd)
    n_task = sum(1 for it in items if it['type'] == 'task')
    print('task %d문제(소문항 %d개), project %d문제' % (n_task, sum(len(it['parts']) for it in items if it['type'] == 'task'),
                                                  len(items) - n_task))

    # 4) 검사 자체의 확인: 정답 하나를 틀리게, 기준 하나를 못 넘게 바꾸면 잡아야 한다
    t = next((it for it in items if it['type'] == 'task' and outs.get(it['qid'])), None)
    if t:
        p = dict(t['parts'][0])
        p['ans'] = [str(num(p['ans'][0]) + 1)] if p['kind'] == 'num' else [p['ans'][0] + '틀림']
        if part_ok(p, outs[t['qid']][0]):
            err('검사 확인: 틀린 정답을 통과시킴', t['qid'])
    pj = next((it for it in items if it['type'] == 'project' and scores.get(it['qid']) is not None), None)
    if pj:
        s, g = scores[pj['qid']], pj['goal']
        bad = {'metric': g['metric'], 'min': s + 0.01} if 'min' in g else {'metric': g['metric'], 'max': s - 0.01}
        if meets(bad, s):
            err('검사 확인: 못 넘는 기준을 통과시킴', pj['qid'])

    print('[verify] %s' % ('%d개 오류' % len(errors) if errors else '통과'))
    return 1 if errors else 0


if __name__ == '__main__':
    sys.exit(main())
