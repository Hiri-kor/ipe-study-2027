#!/bin/bash
# 모든 테스트를 동시에(최대 6개, JOBS=10처럼 바꿀 수 있음) 실행하고 요약한다. npm test와 확인하는 것은 같고 1분쯤 걸린다.
# 사용(Git Bash): bash tests/run-par.sh [테스트 이름...]   예: bash tests/run-par.sh check criteria bigdata-e2e
cd "$(dirname "$0")/.." || exit 1
export LOGS=$(mktemp -d)
T=${@:-e2e:3 e2e:2 e2e:4 e2e:1 code:1 code:2 code:3 code:4 sync-e2e fonts mine-e2e bigdata-e2e bigdata-pmock-e2e study-e2e keep-e2e flow-e2e move-e2e pwa check criteria sql bigdata/calc grade sync import live-check rules}
run() {
  t0=$SECONDS; n=${1%:*}; case $1 in *:*) export E2E_PART=${1#*:} ;; esac
  L="$LOGS/${n//\//-}$E2E_PART.log"; node --no-warnings "tests/$n.js" > "$L" 2>&1; r=$?
  echo "$([ $r = 0 ] && echo 통과 || echo 실패) $n$E2E_PART $((SECONDS-t0))초 | $(grep -v '^$' "$L" | tail -1 | cut -c1-160)"
  [ $r = 0 ] || grep "FAIL\|ERR\|DIFF\|Error" "$L" | head -20
  return $r
}
export -f run
printf '%s\n' $T | xargs -P ${JOBS:-6} -I{} bash -c 'run {}'; r=$?
echo "종합 $([ $r = 0 ] && echo '모두 통과' || echo '실패 있음') (${SECONDS}초, 로그 $LOGS)"
exit $r
