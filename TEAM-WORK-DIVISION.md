# SortWave 남은 기능 개발 — 3인 업무 분담 및 협업 가이드

## 1. 목표와 작업 범위

남은 작업을 다음 세 도메인으로 나눕니다.

1. Bubble Sort의 사용자 단계 수를 학습에 알맞게 줄입니다.
2. 전체 UI를 새로 정리하고, 비교·교환·pass 완료 애니메이션을 추가합니다.
3. 외부 API의 실제 데이터를 불러와 정렬 화면에 연결합니다.

입력 배열이 10개일 때 사용자가 직접 넘기는 정렬 단계는 **10~20단계 안**에 들어오도록 합니다. 비교와 교환을 내부 이벤트로 보존해 애니메이션과 로그에 활용하되, 사용자가 넘기는 단계로 각각 노출하지 않는 것이 기준입니다.

## 2. 팀원별 업무 분담

| 팀원 | 도메인 | 주 책임 | PR 브랜치 |
|---|---|---|---|
| A | Bubble Sort 단계 재설계 | pass 단위 Step 생성, 내부 비교·교환 이벤트 기록, 정렬 결과 보장 | `feature/f3-1-pass-steps` |
| B | UI/UX 및 시각화 애니메이션 | 레이아웃 재구성, 단계 제어 UI, 비교·교환 및 pass 완료 애니메이션 | `feature/f1-ui-animation` |
| C | 외부 API 데이터 | API 선택·호출, 응답 변환, 로딩/오류 처리, 데이터를 시각화에 전달 | `feature/f2-external-data` |

**파일 소유권 원칙:** `ArrayVisualizer.jsx`는 B가 통합 담당으로 수정합니다. A는 알고리즘 단계 생성 파일을, C는 API 서비스와 데이터 선택 컴포넌트를 맡습니다. B와 C가 같은 부모 파일을 동시에 수정하지 않도록 C는 callback Props로 데이터를 전달하고, B가 이를 부모에 연결합니다.

## 3. 먼저 합의할 공통 데이터 계약

세 담당자는 구현 전에 아래 구조를 확정합니다. 이 계약은 A의 단계 생성, B의 애니메이션, C의 API 데이터 연결을 이어주는 기준입니다.

### 3.1 정렬 항목

랜덤 숫자와 외부 API 데이터를 같은 시각화에서 표현하기 위해 항목을 객체로 정규화하는 방식을 권장합니다.

```js
{
  id: "item-1",        // 항목을 구분하는 고유값. 애니메이션 key로 사용
  label: "Korea",      // 화면에 표시할 이름
  value: 51780000,      // 정렬 기준 숫자
  metadata: {           // 원본 API 응답 중 필요 정보만 보관
    area: 100210
  }
}
```

랜덤 배열도 동일 형식으로 만들 수 있습니다. 값만 사용하는 현재 컴포넌트/알고리즘과의 호환 범위는 첫 통합 회의에서 정합니다. 우선 API 데이터는 `value` 기준 정렬로 연결하고, 여러 알고리즘에서 공통 사용하려면 각 알고리즘이 같은 `value` 비교 규칙을 사용하도록 A와 B가 범위를 합의합니다.

### 3.2 사용자 단계와 내부 애니메이션 이벤트

사용자에게 보여주는 Step은 pass 단위로 묶고, 세부 동작은 해당 Step의 `events`에 저장합니다.

```js
{
  type: "pass",
  pass: 1,
  array: [/* pass가 끝난 뒤의 항목 목록 */],
  fixedIndices: [9],
  events: [
    {
      type: "compare",
      indices: [0, 1],
      values: [45, 34],
      didSwap: true,
      array: [/* 이벤트 직후 항목 순서 */]
    }
  ],
  summary: "1회차가 끝났습니다. 가장 큰 값이 마지막 위치에 확정되었습니다."
}
```

- `array`: 해당 pass가 끝난 시점의 화면 상태입니다.
- `fixedIndices`: 정렬이 확정된 위치입니다. Bubble Sort는 pass를 마칠 때마다 정렬된 끝부분이 늘어납니다.
- `events`: 애니메이션에 필요한 비교·교환 정보를 순서대로 보존합니다.
- `summary`: 단계 요약입니다. 필요하면 F3-2 로그에 활용할 수 있습니다.

초기 상태와 정렬 완료를 별도 Step으로 표시할지는 사용자 단계 수 계산에 포함해 합의합니다. 권장 기준은 n=10에서 초기 상태 + 최대 9개 pass + 완료 상태로 11단계입니다. 이미 정렬된 입력은 조기 종료할 수 있습니다.

## 4. 팀원 A — Bubble Sort 단계 재설계

### 목표

기존처럼 모든 비교와 스왑을 개별 사용자 Step으로 만들지 않습니다. 한 pass 동안 수행되는 내부 이벤트를 한 단계 안에 모아, n=10 입력의 진행 버튼 단계가 10~20개 안에 들어오게 합니다.

### 수행 업무

1. 입력 배열을 복사해 원본이 변경되지 않도록 합니다.
2. 각 외부 반복(pass)에서 비교·스왑 이벤트를 순서대로 생성합니다.
3. 각 pass의 최종 배열 스냅샷과 정렬 확정 위치를 기록합니다.
4. 한 pass에서 swap이 한 번도 일어나지 않으면 이미 정렬된 것으로 판단해 조기 종료합니다.
5. 초기 상태, pass 상태, 완료 상태의 Step 개수와 진행률 계산 기준을 B와 합의합니다.
6. 이벤트와 summary가 F3-2 로그에서 사용할 수 있도록 공통 계약을 지킵니다.
7. n=10의 역순·무작위·이미 정렬된 입력으로 예상 단계 수와 최종 정렬 결과를 확인합니다.

### 수정 대상 파일

| 파일 | 작업 |
|---|---|
| `src/sortingAlgorithms/bubbleSortSteps.js` | 기존 비교/스왑별 Step을 pass별 Step + 내부 `events` 구조로 변경 |
| `src/sortingAlgorithms/stepTypes.js` (신규, 선택) | JSDoc typedef나 이벤트 상수 등 공통 형식을 정의할 때 사용 |

`src/components/ArrayVisualizer.jsx`는 수정하지 않습니다. 알고리즘 선택 등록 변경이 필요하면 B와 합의해 최소한의 변경 지점을 정합니다.

### 구현 완료 조건

- n=10에서 사용자에게 보이는 단계가 10~20개 안입니다.
- 각 pass의 `array`가 내부 이벤트를 모두 재생한 최종 상태와 일치합니다.
- 마지막 위치부터 확정되는 인덱스가 pass 순서에 맞습니다.
- 원본 입력 배열이 변경되지 않습니다.
- 이미 정렬된 배열은 불필요한 pass를 계속 만들지 않습니다.
- 비교/스왑 이벤트의 값과 인덱스가 실제 동작과 맞습니다.

## 5. 팀원 B — UI/UX 전면 개선 및 애니메이션

### 목표

기존 레이아웃을 정리해 배열 입력, 정렬 제어, 현재 단계, 시각화, 알고리즘 정보가 한눈에 보이도록 합니다. 막대가 단순히 높이만 바꾸는 대신 항목의 실제 이동과 pass 완료 상태를 보여줍니다.

### 수행 업무

1. 화면의 정보 우선순위를 설계합니다: 데이터 입력 → 정렬 제어 → 시각화 → 단계 설명/로그 → 알고리즘 정보.
2. F1의 공통 레이아웃과 반응형 스타일을 정리합니다.
3. A의 pass Step은 이전/다음 버튼 한 번으로 이동하게 합니다.
4. 재생 중에는 현재 pass의 `events`를 순서대로 재생한 다음 다음 pass로 이동합니다.
5. swap 이벤트에서 두 항목이 자리를 바꾸는 애니메이션을 구현합니다.
6. pass 종료 시 `fixedIndices`에 해당하는 막대에 짧은 확정 애니메이션을 줍니다.
7. 각 항목에 안정적인 `id`를 React key로 사용해 swap 후에도 같은 항목이 이동하는 것처럼 보이게 합니다.
8. 재생·일시정지·다음·이전, 데이터 변경 시 타이머와 애니메이션 상태를 정리합니다.
9. C의 데이터 선택 컴포넌트를 `onLoadData(items)` 같은 callback Props로 연결합니다.

### 수정 대상 파일

| 파일 | 작업 |
|---|---|
| `src/components/ArrayVisualizer.jsx` | 단계, API 데이터, 컨트롤 및 시각화 연결의 단일 통합 지점 |
| `src/components/ArrayBars.jsx` | 안정적 항목 key, 위치/높이 전환, 비교·교환·확정 스타일 |
| `src/components/StepControls.jsx` | 진행 단위가 pass가 되도록 현재 단계/전체 단계 표시와 버튼 개선 |
| `src/hooks/useStepPlayback.js` | pass와 내부 event 재생, timer 정리, pause/resume/reset 동작 보완 |
| `src/App.css`, `src/index.css` | 전역 색상, 타이포그래피, 레이아웃 토큰 등 필요한 범위에서 개선 |
| `src/components/SortSpeed.jsx`, `ArrayLength.jsx`, `Navbar.jsx` | UI 개편에 필요한 경우에만 수정 |

새 컴포넌트가 필요하면 `src/components/`에 추가합니다. 기존 `ArrayVisualizer.jsx`를 여러 담당자가 동시에 편집하지 않도록, C는 API UI를 독립 컴포넌트로 구현하고 B가 조립합니다.

### 구현 완료 조건

- n=10에서 단계 이동 수가 A의 계약과 일치합니다.
- 재생 시 pass 안의 비교/스왑이 차례대로 애니메이션 된 후 다음 pass로 넘어갑니다.
- swap 후 항목의 ID와 표시 정보가 함께 이동합니다.
- 매 pass 종료 시 확정 위치를 색상·모션으로 알 수 있습니다.
- 일시정지 후 이어 재생할 수 있고, 새 배열/API 데이터를 적용하면 기존 timer가 남지 않습니다.
- 좁은 화면에서도 컨트롤과 시각화를 사용할 수 있습니다.
- 색상만으로 상태를 구분하지 않고 텍스트/상태 정보도 제공합니다.

## 6. 팀원 C — 외부 API 데이터 연동

### 목표

외부 API에서 국가별 지표, 가격 등 실제 데이터를 가져와 배열 대신 정렬 입력으로 사용할 수 있게 합니다. API 선택은 구현 전에 데이터 품질, 호출 제한, 키 필요 여부, 응답의 숫자 정렬 기준을 비교해 팀이 결정합니다.

### 수행 업무

1. 후보 API를 확인하고 사용할 API 하나와 최소 데이터 필드를 확정합니다.
2. 응답을 화면/알고리즘에 바로 전달하지 말고 정규화 함수에서 공통 항목 구조로 변환합니다.
3. `id`, `label`, 숫자 `value`, 필요한 `metadata`를 포함합니다.
4. 데이터 가져오기, 재요청, 로딩, 빈 결과, 네트워크/API 오류 상태를 관리합니다.
5. 사용자가 정렬 기준을 선택할 수 있다면 선택한 지표를 `value`로 매핑합니다.
6. API 데이터 항목 수를 MVP에 적당한 값으로 제한합니다.
7. 키가 필요한 API라면 키를 코드에 직접 넣지 않고 Vercel 환경 변수 사용 방법을 README에 기록합니다.
8. 정규화된 데이터 전달 시 B의 callback 계약을 사용하고 `ArrayVisualizer.jsx`는 직접 수정하지 않습니다.

### 수정 대상 파일

| 파일 | 작업 |
|---|---|
| `src/services/externalDataApi.js` (신규) | fetch, 응답 확인, 오류 처리 |
| `src/services/normalizeExternalData.js` (신규, 선택) | API 원본을 SortItem 형식으로 변환 |
| `src/components/ExternalDataPanel.jsx` (신규) | 데이터 가져오기, 지표/데이터셋 선택, 로딩/오류 표시 |
| `.env.example` (키가 필요한 경우) | 환경 변수 이름만 문서화하고 비밀 키 값은 기록하지 않음 |
| `README.md` | API 출처, 사용 지표, 필요한 환경 변수와 실행 방법 설명 |

`ArrayVisualizer.jsx`에 연결하는 작업은 B가 담당합니다. C는 사용할 함수와 반환 데이터 형태를 문서화해 B가 연결할 수 있게 합니다.

### 구현 완료 조건

- 실제 API 응답을 SortItem 배열로 변환합니다.
- API 호출 중 로딩 표시가 보입니다.
- 빈 응답과 실패 응답에서 오류 안내와 재시도 경로가 있습니다.
- 데이터의 이름과 정렬값 연결이 유지됩니다.
- API 데이터를 적용하면 B의 정렬/재생 흐름이 새 데이터 기준으로 초기화됩니다.
- 배포 환경에서 필요한 키/설정이 로컬과 Vercel에 구분되어 설명되어 있습니다.

## 7. 브랜치와 PR 운영

### 7.1 저장소 원격 이름

이 프로젝트의 협업 방식은 개인 fork를 가지고 있더라도 **작업 브랜치를 공동 Repo에 직접 push한 뒤 공동 Repo 안에서 PR을 만드는 방식**입니다.

| 원격 별칭 | 저장소 | 사용 |
|---|---|---|
| `origin` | 본인 fork | 사용하지 않음. 팀에서 fork 경유를 선택한 경우에만 사용 |
| `team` | 공동 Repo | 통합/작업 브랜치 fetch 및 작업 브랜치 push |

```bash
git remote -v
```

출력에서 `team`이 공동 Repo URL인지 확인합니다. 공동 Repo에 직접 push 권한이 없다면 이 흐름은 사용할 수 없으며, 그때만 본인 fork(`origin`)에 push하고 공동 Repo로 cross-fork PR을 만듭니다.

### 7.2 브랜치 구조

```text
공동 Repo
main
└── feature/f3-1-step-playback            # 공동 통합 브랜치
    ├── feature/f3-1-pass-steps            # A
    ├── feature/f1-ui-animation             # B
    └── feature/f2-external-data             # C
```

통합 브랜치와 각 작업 브랜치는 공동 Repo에 둡니다. 각 담당자는 자기 작업 브랜치에만 push합니다. `main`과 통합 브랜치에 직접 작업 커밋을 push하지 않습니다.

### 7.3 공동 통합 브랜치 준비

이미 공동 Repo에 `feature/f3-1-step-playback` 통합 브랜치가 있으므로 새 브랜치를 중복 생성하지 않고 이 브랜치를 사용합니다. 먼저 최신 정보를 가져옵니다.

```bash
git fetch team
git switch feature/f3-1-step-playback
git pull team feature/f3-1-step-playback
```

로컬에 통합 브랜치가 아직 없으면 원격 브랜치에서 추적 브랜치를 만듭니다.

```bash
git switch -c feature/f3-1-step-playback --track team/feature/f3-1-step-playback
```

### 7.4 담당자별 작업 브랜치 만들기

아래 예시는 A입니다. B와 C는 자기 브랜치 이름을 사용합니다.

```bash
git fetch team
git switch -c feature/f3-1-pass-steps team/feature/f3-1-step-playback
git push -u team feature/f3-1-pass-steps
```

### 7.5 작업 및 커밋

작업 브랜치에서만 수정하고, 관련 파일만 커밋합니다.

```bash
git status
git add src/sortingAlgorithms/bubbleSortSteps.js
git commit -m "feat(sorting): group bubble sort steps by pass"
git push
```

`-u team`으로 처음 push하면 이후 `git push`는 같은 공동 Repo 작업 브랜치에 전송됩니다. 커밋 전에 `git branch --show-current`로 브랜치 이름을 확인합니다.

### 7.6 PR 대상과 순서

모든 작업 PR은 공동 Repo 안에서 작업 브랜치에서 통합 브랜치로 보냅니다.

```text
feature/f3-1-pass-steps  ─┐
feature/f1-ui-animation   ─┼─ PR → feature/f3-1-step-playback
feature/f2-external-data  ─┘

feature/f3-1-step-playback → PR → main
```

권장 통합 순서는 **A의 데이터 계약/단계 구조 → C의 정규화 API 데이터 → B의 최종 화면 연결**입니다. B와 C는 계약이 확정되면 샘플 데이터를 사용해 병렬로 개발할 수 있습니다. 마지막에 통합 브랜치에서 연결한 후 `main`으로 최종 PR을 만듭니다.

PR 설명에는 목적, 변경 내용, 인터페이스 변경, 수동 확인 방법, 화면 캡처, 알려진 제한 사항을 적습니다. 각 PR은 리뷰 후 통합 브랜치에만 병합합니다.

### 7.7 통합 브랜치 변경 가져오기

다른 PR이 통합 브랜치에 반영되면 자기 작업 브랜치에서 최신 내용을 병합합니다.

```bash
git fetch team
git switch feature/f3-1-pass-steps
git merge team/feature/f3-1-step-playback
git push
```

이미 공동 Repo에 push한 브랜치에는 팀 합의 없이 force push나 `reset --hard`를 하지 않습니다. 충돌이 나면 작업 브랜치 담당자가 해결하고 PR을 갱신합니다.

## 8. 공통 통합·수용 기준

- [ ] 입력 10개에서 Bubble Sort의 사용자 진행 단계가 10~20단계 안입니다.
- [ ] 내부 비교·스왑 애니메이션이 pass Step 안에서 차례대로 보입니다.
- [ ] pass를 마칠 때 정렬 완료 위치를 알 수 있습니다.
- [ ] 랜덤 데이터와 API 데이터의 항목 ID/이름/정렬값이 함께 유지됩니다.
- [ ] API 로딩/빈 결과/오류 상태가 화면에 표시됩니다.
- [ ] 이전/다음/재생/일시정지와 배열 재설정이 서로 일관되게 동작합니다.
- [ ] 새 데이터 적용 후 이전 재생 timer나 강조 상태가 남지 않습니다.
- [ ] 모바일 폭에서 핵심 컨트롤과 막대를 사용할 수 있습니다.
- [ ] 통합 PR의 변경 내용이 Preview 배포에서 확인됩니다.

## 9. 담당 간 의존성과 공유 시점

| 공유 시점 | 공유 내용 | 관련 담당 |
|---|---|---|
| 구현 시작 전 | SortItem, Step, 내부 event 형식 확정 | A, B, C |
| A의 첫 PR 전 | n=10 기준 단계 수와 pass 의미, 이벤트 배열 스냅샷 방식 | A → B, C |
| C의 API 연결 전 | API 정규화 함수 반환값과 정렬 기준 필드 | C → A, B |
| 애니메이션 연결 전 | event별 표시 시간, 일시정지 시 처리, pass 종료 모션 | B ↔ A |
| PR 병합 전 | 변경 파일, 인터페이스 변경, 수동 확인 시나리오 | 전체 |

계약 변경이 필요하면 먼저 팀 채팅/회의에서 합의한 뒤 PR에 반영합니다. 통합 과정에서 `ArrayVisualizer.jsx`를 수정할 사람은 B 한 명으로 유지합니다.
