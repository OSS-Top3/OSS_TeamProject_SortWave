# F3-1 단계별 정렬 기능 협업 가이드

## 1. 목적과 범위

F3-1은 현재 한 번 클릭하면 끝까지 진행되는 정렬을 사용자가 직접 제어할 수 있게 합니다.

- 이전 단계와 다음 단계로 이동합니다.
- 재생과 일시정지를 할 수 있습니다.
- 현재 정렬 단계의 배열과 비교/교환 대상 막대를 확인합니다.
- 알고리즘은 재생에 사용할 단계 데이터를 제공합니다.

**로그 문장 생성과 로그 패널은 F3-2 담당 범위입니다.** 다만 F3-2가 같은 단계 데이터에서 로그를 만들 수 있도록 이벤트 정보를 미리 합의합니다. F3-1에서 자연어 로그 문장을 작성하지 않습니다.

첫 번째 완료 기준은 Bubble Sort의 처음부터 끝까지 단계별 조작이 가능한 수직 기능 흐름입니다. 나머지 기존 알고리즘도 같은 데이터 계약으로 연결한 뒤 F3-1을 완료 처리합니다. 기존 자동 정렬 실행 경로는 새 단계 방식이 연결되기 전까지 제거하지 않습니다.

## 2. 팀 구성과 담당 영역

| 담당 | 도메인 | 주요 책임 |
|---|---|---|
| A — 알고리즘 단계 데이터 | 순수 알고리즘/단계 생성 | 입력 배열을 변경하지 않고 정렬 진행 기록을 생성합니다. Step 계약을 지키며 기존 알고리즘을 단계 방식으로 연결합니다. |
| B — 재생 상태 및 통합 | playback hook/상태 생명주기 | 현재 단계, 재생·일시정지, 이전·다음 이동, 초기화, 종료 처리를 구현하고 기존 `ArrayVisualiser`에 연결합니다. |
| C — 단계 제어와 시각화 UI | 컨트롤 컴포넌트와 막대 표시 | 제어 버튼, 진행 상황 표시, 현재 Step의 배열 및 강조 인덱스를 렌더링합니다. 부모 상태는 직접 관리하지 않고 Props로 받습니다. |

### 파일 소유권

동일 파일을 동시에 수정해 PR 충돌이 나지 않도록 담당자를 정합니다.

| 파일/폴더 | 담당 |
|---|---|
| `src/sortingAlgorithms/`의 신규 Step 생성기/adapter | A |
| `src/hooks/useStepPlayback.js` (신규) | B |
| `src/components/ArrayVisualizer.jsx` 상태 및 하위 컴포넌트 연결 | B |
| `src/components/StepControls.jsx` (신규) | C |
| `src/components/ArrayBars.jsx` (신규, 선택) | C |

C는 `ArrayVisualizer.jsx` 자체를 수정하지 않습니다. C가 만든 컴포넌트를 B가 부모에 연결합니다. 기존 `ArrayVisualizer.jsx` 파일 이름과 `ArrayVisualiser` export 철자는 다르므로 import 시 실제 export를 확인합니다.

## 3. 시작 전 팀 합의

첫 코드를 작성하기 전에 20~30분 동안 아래 결정을 기록합니다.

1. Step 필드와 의미를 아래 계약대로 사용할지 확인합니다.
2. `compare`와 `swap/write`를 각각 한 단계로 보여줄지 확인합니다. 권장: 비교는 `compare`, 배열 변경은 `swap` 또는 `write` 단계로 분리합니다.
3. 재생 간격은 기존 `speed` 값을 사용합니다. 현재 값이 작을수록 빠르므로 재생 타이머도 같은 의미를 가집니다.
4. 마지막 단계에서 자동으로 일시정지합니다. 종료 시 처음으로 자동 순환하지 않습니다.
5. 새 배열 또는 새 알고리즘을 적용하면 단계 인덱스를 초기 상태로 되돌리고 재생을 멈춥니다.
6. 초기 범위는 Bubble Sort로 수직 흐름을 완성하고 나머지 알고리즘은 같은 계약으로 확장합니다.

합의가 바뀌면 관련 PR 설명과 이 문서에 변경 사항을 반영하고, F3-2 로그 담당자에게도 전달합니다.

## 4. 공통 Step 데이터 계약

알고리즘 모듈은 React setter, 타이머, UI 컴포넌트를 호출하지 않습니다. 입력값을 받아 정렬 이벤트 목록을 반환합니다.

```js
{
  type: "compare",       // "start", "compare", "swap", "write", "complete"
  array: [45, 34, 12],    // 이 단계 직후 화면에 표시할 배열 스냅샷
  indices: [0, 1],       // 강조할 인덱스. 해당하지 않으면 []
  values: [45, 34],      // 이벤트 발생 시점에 비교/기록한 값
  metadata: { pass: 0 }  // 선택 정보. 없으면 생략
}
```

### 필드 규칙

- `type`: 시각화 및 F3-2의 로그 생성에 사용할 이벤트 종류입니다.
- `array`: 해당 Step을 선택했을 때 그려야 하는 배열 전체 상태입니다. 배열 참조는 Step끼리 공유하지 않습니다.
- `indices`: `array`에서 강조할 인덱스입니다. 배열 변경 후에도 어떤 위치를 가리키는지 일관되게 정의합니다.
- `values`: 이벤트가 일어난 당시의 값입니다. 교환 단계에서는 교환 전 값을 보존해 F3-2가 정확한 문장을 만들 수 있게 합니다.
- `metadata`: 알고리즘별 추가 설명 정보가 필요한 경우에만 사용합니다. F3-1의 UI가 알고리즘별 메타데이터 구조에 의존하지 않게 합니다.

한 목록은 다음처럼 시작과 완료 이벤트를 포함합니다.

```js
[
  { type: "start", array: [45, 34, 12], indices: [], values: [] },
  { type: "compare", array: [45, 34, 12], indices: [0, 1], values: [45, 34] },
  { type: "swap", array: [34, 45, 12], indices: [0, 1], values: [45, 34] },
  // ...
  { type: "complete", array: [12, 34, 45], indices: [], values: [] }
]
```

`start`는 입력 배열의 초기 표시를 담당합니다. `complete`는 최종 배열을 표시합니다. F3-2는 필요에 따라 이 두 이벤트는 로그에서 숨길 수 있습니다.

## 5. 담당자별 구현 상세

### A — 알고리즘 단계 데이터

#### 구현할 것

1. 기존 알고리즘 실행 함수와 분리된 순수 Step 생성기를 만듭니다.
2. 원본 `array`를 변경하지 않고 내부 복사본으로 계산합니다.
3. 비교 시 `compare` 이벤트를 남깁니다.
4. 값의 위치가 바뀌는 알고리즘은 변경 직후 `swap` 또는 `write` 이벤트를 남깁니다.
5. 각 이벤트의 `array`는 그 이벤트 직후 배열이어야 합니다.
6. 모든 알고리즘에서 같은 필드 계약을 반환합니다.
7. 우선 Bubble Sort로 계약과 화면 흐름을 검증한 다음 Selection, Insertion, Quick, Merge, Counting Sort를 연결합니다.

#### 제안 파일과 함수

```text
src/sortingAlgorithms/steps/
  bubbleSortSteps.js
  selectionSortSteps.js
  insertionSortSteps.js
  quickSortSteps.js
  mergeSortSteps.js
  countingSortSteps.js
  index.js
```

```js
export function createBubbleSortSteps(inputArray) {
  // 반환값: Step[]
}
```

등록 모듈은 정렬 이름과 생성 함수를 연결합니다.

```js
export const stepGenerators = {
  "Bubble Sort": createBubbleSortSteps,
  // 나머지 알고리즘 생성기
};
```

#### A 담당의 구현 주의점

- 매 Step에서 배열 스냅샷을 복사합니다. 이후 계산이 앞서 생성한 Step의 배열을 바꾸면 안 됩니다.
- 비교와 교환이 다른 시점임을 표현합니다. 예를 들어 비교 Step은 기존 배열, 교환 Step은 교환된 배열을 담습니다.
- 배열 길이 0 또는 1, 이미 정렬된 배열, 중복값, 같은 값의 비교를 처리합니다.
- Quick Sort나 Merge Sort의 재귀 구현은 병렬 업데이트/타이머에 의존하지 않고 결정적인 순서의 Step 목록을 만듭니다.
- Counting Sort는 `write` 이벤트로 재구성 과정의 배열 변화를 기록합니다.
- 기존 `bubbleSort`, `quickSort` 등 자동 실행 함수는 B가 단계 흐름을 연결하기 전까지 지우지 않습니다.

#### A의 완료 조건

- 모든 생성기가 같은 Step 계약을 반환합니다.
- 입력 배열을 변경하지 않습니다.
- Step 목록만 따라가도 배열 변화 과정을 차례로 재현할 수 있습니다.
- `complete`의 배열이 정렬 결과이며, 비교/변경 이벤트의 `indices`와 `values`가 그 시점의 동작과 일치합니다.

### B — 재생 상태 및 통합

#### 구현할 것

재생 로직을 `ArrayVisualiser`에 계속 늘어놓지 않도록 별도 hook에서 관리합니다.

```js
const {
  currentStep,
  currentStepIndex,
  totalSteps,
  isPlaying,
  canGoPrevious,
  canGoNext,
  previous,
  next,
  play,
  pause,
  reset,
} = useStepPlayback(steps, speed);
```

1. 현재 인덱스와 재생 여부를 관리합니다.
2. `previous`/`next`가 배열 경계를 넘지 않게 합니다.
3. `play`는 현재 인덱스 다음 Step부터 순서대로 진행합니다. 초기 위치에 있으면 첫 이벤트부터 표시합니다.
4. 마지막 Step에 도달하면 재생을 멈춥니다.
5. 재생 interval/timeout을 `useEffect` cleanup에서 정리합니다.
6. `steps`가 새로 만들어지거나 비워지면 인덱스를 초기화하고 재생을 중단합니다.
7. `ArrayVisualiser`에서 알고리즘 선택, 배열 생성/복원, 단계 생성기 호출, 현재 Step을 화면에 전달합니다.

#### B의 상태 전이 규칙

| 사용자 동작 | 처리 |
|---|---|
| 이전 | `currentStepIndex - 1`, 단 0보다 작아지지 않음. 재생 중이면 먼저 일시정지 |
| 다음 | `currentStepIndex + 1`, 단 마지막 인덱스를 넘지 않음. 재생 중이면 먼저 일시정지 |
| 재생 | 마지막이 아니면 timer 시작. 이미 재생 중이면 버튼이 일시정지 역할 |
| 일시정지 | timer 정리, 현재 단계 유지 |
| 배열 재생성/복원 | 재생 중단, Step 목록 재생성, 현재 인덱스 초기화 |
| 알고리즘 변경 | 재생 중단, 새 알고리즘의 Step 목록 생성, 현재 인덱스 초기화 |

기존 `sorting`, `is_sorted`, stopwatch 상태는 F3-1과 역할이 겹치는지 점검합니다. F3-1 범위에서는 단계 진행과 배열 렌더링에 필요한 상태를 기준으로 삼고, 기존 자동 정렬 경로를 한 번에 제거하기보다 새 흐름과 안전하게 전환합니다.

#### B의 완료 조건

- 한 번에 하나의 재생 timer만 동작합니다.
- 이전/다음/재생/일시정지 후 현재 인덱스와 현재 Step이 일치합니다.
- 배열이나 알고리즘 변경 후 이전 재생의 timer와 Step이 남지 않습니다.
- 현재 Step을 C의 컴포넌트에 Props로 전달합니다.

### C — 단계 제어와 시각화 UI

#### 구현할 것

새 컴포넌트로 만들어 B가 `ArrayVisualiser`에서 연결합니다.

```jsx
<StepControls
  currentStepIndex={currentStepIndex}
  totalSteps={totalSteps}
  isPlaying={isPlaying}
  canGoPrevious={canGoPrevious}
  canGoNext={canGoNext}
  onPrevious={previous}
  onNext={next}
  onPlay={play}
  onPause={pause}
/>
```

1. 이전, 다음, 재생/일시정지 버튼을 표시합니다.
2. 첫/마지막 단계에서는 해당 방향 버튼을 비활성화합니다.
3. `현재 단계 / 전체 단계` 진행 정보를 표시합니다.
4. 현재 Step의 `array`를 막대로 렌더링합니다.
5. 현재 Step의 `indices`에 해당하는 막대를 비교/변경 상태로 강조합니다.
6. 재생 중, 일시정지, 완료 상태를 버튼 텍스트나 아이콘 외에도 접근 가능한 텍스트로 전달합니다.
7. 화면 폭이 좁을 때도 버튼을 사용할 수 있도록 반응형 배치를 적용합니다.

#### C의 Props 원칙

- `StepControls`는 자체적으로 정렬 인덱스나 timer를 보유하지 않습니다.
- 이벤트는 `onPrevious`, `onNext`, `onPlay`, `onPause`만 호출합니다.
- `ArrayBars`는 `array`, `activeIndices`를 받아 그리기만 합니다.
- 로그 문장/로그 내역을 만들지 않습니다. 이는 F3-2 컴포넌트가 같은 `currentStep`을 구독하도록 연결합니다.

#### C의 완료 조건

- Props만으로 UI를 렌더링할 수 있고, 임시 Step 값으로 독립 개발할 수 있습니다.
- 첫/마지막 단계의 버튼 disabled 표시가 정확합니다.
- 현재 Step이 바뀌면 막대 값과 하이라이트가 함께 갱신됩니다.
- 로그 생성 책임을 가져오지 않습니다.

## 6. 브랜치 및 PR 운영

기능 작업을 `main`에 불완전한 상태로 여러 번 반영하지 않도록 통합 브랜치를 둡니다.

```text
main
└── feature/f3-1-step-playback
    ├── feature/f3-1-step-data
    ├── feature/f3-1-playback-hook
    └── feature/f3-1-step-ui
```

### 통합 브랜치 생성

통합 담당자(B 권장)가 생성합니다.

```bash
git switch main
git pull origin main
git switch -c feature/f3-1-step-playback
git push -u origin feature/f3-1-step-playback
```

### 각 담당자 브랜치 생성

```bash
git fetch origin
git switch -c feature/f3-1-step-data --track origin/feature/f3-1-step-playback
```

B와 C도 같은 방식으로 `feature/f3-1-playback-hook`, `feature/f3-1-step-ui` 브랜치를 만듭니다.

### PR 순서

1. **A PR:** Step 계약, Bubble Sort 생성기, 생성기 등록을 통합 브랜치에 반영합니다.
2. **B PR:** hook을 예시 Step과 연결하고, 이후 A의 생성기와 `ArrayVisualiser`를 통합합니다.
3. **C PR:** `StepControls`/`ArrayBars` 컴포넌트를 통합 브랜치에 반영합니다. 부모 연결은 B가 맡습니다.
4. B가 통합 브랜치에서 전체 흐름을 연결하고 남은 알고리즘 생성기를 등록합니다.
5. 통합 담당자가 완료 기준을 확인하고 통합 브랜치에서 `main`으로 최종 PR을 엽니다.

모든 기능 PR의 base는 `feature/f3-1-step-playback`이고, 최종 통합 PR의 base만 `main`입니다. PR 본문에는 변경 목적, 변경 파일/계약, 수동 확인 시나리오, F3-2 영향 여부를 씁니다.

### 최신 변경 반영

통합 브랜치에 먼저 반영된 변경과 충돌하면 본인 브랜치에서 통합 브랜치를 반영하고 충돌을 해결한 뒤 PR을 갱신합니다.

```bash
git fetch origin
git merge origin/feature/f3-1-step-playback
```

팀이 rebase를 합의한 경우에만 rebase를 사용합니다. 같은 브랜치에서 여러 사람이 직접 작업하지 않습니다.

## 7. 일일 협업 약속

- 시작할 때 오늘 수정할 파일과 예상 PR 범위를 공유합니다.
- Step 필드 또는 이벤트 의미를 바꾸기 전에 A/B/C와 F3-2 로그 담당자에게 먼저 알립니다.
- 다른 담당자의 파일을 수정해야 하면 작은 PR로 분리하거나 파일 소유자와 함께 작업합니다.
- PR은 리뷰 가능한 크기로 나누며, 기능과 무관한 포맷 변경을 섞지 않습니다.
- 통합 브랜치에서 연결하는 사람은 B로 고정해 `ArrayVisualiser` 충돌을 줄입니다.

## 8. 통합 수동 확인 시나리오

- [ ] Bubble Sort를 선택하면 입력 배열 상태가 첫 Step으로 표시됩니다.
- [ ] 다음을 눌렀을 때 비교 Step과 비교 대상 강조가 표시됩니다.
- [ ] 교환이 필요한 경우 다음 이벤트에서 교환된 배열이 표시됩니다.
- [ ] 이전을 누르면 바로 앞 Step의 배열과 강조가 복구됩니다.
- [ ] 재생을 누르면 마지막 Step까지 진행하고 자동으로 멈춥니다.
- [ ] 재생 중 일시정지하면 배열/인덱스가 유지되고 재개할 수 있습니다.
- [ ] 첫 Step의 이전, 마지막 Step의 다음이 막혀 있습니다.
- [ ] 랜덤 배열 생성 또는 이전 배열 불러오기는 기존 동작을 유지하고 진행 상태를 초기화합니다.
- [ ] 모든 기존 알고리즘이 동일 Step 계약으로 재생됩니다.
- [ ] F3-2가 `type`, `indices`, `values`, `array`를 사용해 현재 로그를 표시할 수 있습니다.

## 9. F3-2 로그 담당자와 연결

F3-2 담당자에게 아래 정보를 공유합니다.

- Step 계약과 이벤트 종류
- `values`가 비교/교환 전 값이라는 규칙
- `currentStep`과 `currentStepIndex` 접근 방법
- `start`/`complete`를 로그로 표시할지 여부

F3-2는 로그 내역을 현재 Step에서 계산할지, 방문한 Step까지 누적할지 결정해야 합니다. 권장 흐름은 `steps.slice(1, currentStepIndex + 1)`로 지금까지 도달한 이벤트를 표시하고, 이전 이동 시 현재 위치 이후 로그를 숨기는 것입니다. 이를 통해 이전/다음 이동과 로그가 같은 진행 위치를 가리킵니다.

## 10. 완료 정의

F3-1은 다음 조건을 모두 만족할 때 완료로 봅니다.

- 공통 Step 데이터 계약이 확정되어 기존 정렬 알고리즘에 적용됩니다.
- 사용자는 이전/다음/재생/일시정지로 단계 진행을 제어합니다.
- 현재 배열과 강조 인덱스가 현재 단계와 일치합니다.
- 배열/알고리즘을 바꿀 때 진행 상태와 timer가 초기화됩니다.
- 기존 핵심 정렬 기능이 단계형 실행으로 유지됩니다.
- F3-2 로그 기능이 같은 Step 데이터를 소비할 수 있습니다.
