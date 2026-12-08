# F3-1 구현 보고서: 단계별 정렬 진행

## 1. 기능 목적

기존 SortWave는 정렬 알고리즘 버튼을 누르면 정렬이 자동으로 끝까지 실행되는 구조였습니다. F3-1에서는 학습자가 정렬 과정을 직접 따라갈 수 있도록 단계 데이터를 만들고, 이전 단계·다음 단계 이동과 재생·일시정지를 제공합니다. 현재 구현은 Bubble Sort에 단계별 실행을 연결한 1차 버전입니다.

## 2. 구현 범위

현재 구현된 내용은 다음과 같습니다.

- Bubble Sort 실행 과정을 `start`, `compare`, `swap`, `complete` 단계로 생성합니다.
- 이전, 다음, 재생, 일시정지 버튼을 제공합니다.
- 현재 단계 번호와 전체 단계 수, 진행률을 표시합니다.
- 현재 Step의 배열을 막대로 시각화하고 비교/교환 인덱스를 강조합니다.
- 재생이 마지막 단계에 도달하면 자동으로 멈춥니다.
- 새 배열로 단계 목록이 바뀌는 동안 현재 단계 인덱스가 유효하지 않아 생기는 런타임 오류를 방지합니다.

## 3. 전체 구성 및 데이터 흐름

```text
ArrayVisualiser
  ├─ 현재 배열과 선택 알고리즘 관리
  ├─ createBubbleSortSteps(array)로 Step[] 생성
  ├─ useStepPlayback(Step[], speed)로 재생 상태 관리
  ├─ ArrayBars: 현재 Step의 배열과 강조 인덱스 표시
  └─ StepControls: 이전/다음/재생/일시정지와 진행률 표시
```

데이터 흐름은 다음과 같습니다.

1. 사용자가 Bubble Sort를 선택합니다.
2. `ArrayVisualiser`가 현재 배열을 `createBubbleSortSteps`에 전달합니다.
3. 생성기는 각 정렬 동작을 담은 `Step[]`을 반환합니다.
4. `useStepPlayback`이 현재 Step 인덱스와 재생 상태를 관리합니다.
5. `ArrayBars`와 `StepControls`가 현재 Step과 이동 함수를 받아 화면을 갱신합니다.

## 4. Step 데이터 형식

각 Step은 단계 종류, 화면에 표시할 배열 상태, 강조할 인덱스, 동작 당시의 값을 포함합니다.

```js
{
  type: "compare",       // start, compare, swap, complete
  array: [45, 34, 12],    // 이 Step에 표시할 배열 스냅샷
  indices: [0, 1],        // 강조할 배열 위치
  values: [45, 34],       // 비교/교환 시점의 값
}
```

`array`는 각 Step 생성 시 복사하여 저장합니다. 이후 정렬 과정에서 원본 배열이 변경되어도 이전 단계의 화면 데이터가 바뀌지 않게 하기 위해서입니다. 이 구조는 추후 F3-2 로그 기능에서 `type`, `indices`, `values`를 읽어 설명 문장을 만들 수 있도록 설계했습니다. 현재 로그 패널과 자연어 로그 생성은 아직 연결되어 있지 않습니다.

## 5. 알고리즘 단계 생성

파일: `src/sortingAlgorithms/bubbleSortSteps.js`

`createBubbleSortSteps(inputArray)`는 입력 배열의 복사본을 사용하며 React 상태 setter나 타이머를 호출하지 않는 순수 함수입니다. 비교가 일어날 때 `compare` Step을 만들고, 왼쪽 값이 더 크면 실제 교환 후 `swap` Step을 추가합니다.

핵심 로직은 다음과 같습니다.

```js
const values = [array[j], array[j + 1]];

steps.push({
  type: "compare",
  array: [...array],
  indices: [j, j + 1],
  values,
});

if (array[j] > array[j + 1]) {
  [array[j], array[j + 1]] = [array[j + 1], array[j]];

  steps.push({
    type: "swap",
    array: [...array],
    indices: [j, j + 1],
    values,
  });
}
```

단계 목록은 입력 상태를 나타내는 `start`로 시작하고, 정렬된 최종 상태를 나타내는 `complete`로 끝납니다.

## 6. 재생 상태 관리

파일: `src/hooks/useStepPlayback.js`

`useStepPlayback(steps, speed)`은 React Hook으로, 아래 상태와 동작을 제공합니다.

- `currentStepIndex`: 현재 표시할 Step의 인덱스
- `isPlaying`: 자동 재생 여부
- `currentStep`: 현재 Step 객체
- `canGoPrevious`, `canGoNext`: 이동 가능 여부
- `previous`, `next`, `play`, `pause`, `reset`: 재생 제어 함수

재생은 `setTimeout`으로 한 단계씩 진행합니다. 현재 인덱스가 바뀔 때마다 이전 타이머를 정리하고 새 타이머를 설정해 타이머가 중복 실행되지 않게 합니다.

```js
useEffect(() => {
  if (!isPlaying || currentStepIndex >= lastIndex) return undefined;

  const timer = setTimeout(() => {
    const nextIndex = currentStepIndex + 1;
    setCurrentStepIndex(nextIndex);
    if (nextIndex >= lastIndex) setIsPlaying(false);
  }, Math.max(speed, 0));

  return () => clearTimeout(timer);
}, [isPlaying, currentStepIndex, lastIndex, speed]);
```

`previous`와 `next`는 인덱스가 0과 마지막 인덱스를 벗어나지 않도록 제한합니다. 수동으로 이전/다음 단계로 이동하면 재생을 멈춥니다. 속도는 기존 `SortSpeed`의 `speed` 상태를 공유하며, 값이 낮을수록 재생 간격이 짧습니다.

## 7. 화면 컴포넌트

### `ArrayVisualiser`

파일: `src/components/ArrayVisualizer.jsx`

`ArrayVisualiser`는 알고리즘 선택과 기존 배열 상태를 관리합니다. `useMemo`로 알고리즘 또는 입력 배열이 바뀔 때 Step 목록을 다시 생성하고, 그 목록과 속도를 `useStepPlayback`에 전달합니다.

```js
const steps = useMemo(() => {
  const generator = step_algorithm ? stepGenerators[step_algorithm] : null;
  return generator ? generator(array) : EMPTY_STEPS;
}, [step_algorithm, array]);
```

단계 생성기가 등록된 알고리즘은 단계형 화면을 사용합니다. 현재는 Bubble Sort만 등록되어 있습니다. 다른 알고리즘은 아직 기존 자동 정렬 함수를 사용합니다.

### `StepControls`

파일: `src/components/StepControls.jsx`

이 컴포넌트는 자체 재생 상태를 보유하지 않습니다. 부모에서 전달받은 Props를 이용해 이전/다음/재생/일시정지 버튼, 단계 번호, 진행 상태와 진행 막대를 표시합니다. 첫 단계와 마지막 단계에서는 이동할 수 없는 버튼을 비활성화합니다.

### `ArrayBars`

파일: `src/components/ArrayBars.jsx`

현재 Step의 `array`, `indices`, `type`을 Props로 받아 막대를 렌더링합니다. 배열의 최댓값을 기준으로 높이를 비율 계산하므로 입력 숫자 크기가 달라도 막대 영역에 맞춰 표시됩니다. `compare` 단계와 `swap` 단계는 서로 다른 색으로 강조하고, `complete` 단계는 정렬 완료 상태로 표시합니다.

## 8. 새 배열 생성 시 오류 방지

재생이 끝난 뒤 새 랜덤 배열을 만들면 새 Step 목록의 길이가 이전 목록과 달라질 수 있습니다. 이때 이전 `currentStepIndex`가 새 목록 범위 밖이면 `steps[currentStepIndex]`가 `undefined`가 되고, 화면에서 `currentStep.array`를 읽을 때 오류가 발생할 수 있습니다.

이를 방지하기 위해 `useStepPlayback`에서 유효한 Step이 없으면 `currentStep`을 `null`로 반환합니다.

```js
currentStep: steps?.[currentStepIndex] ?? null
```

새 Step 목록이 감지되면 재생 상태와 현재 인덱스도 초기화합니다.

## 9. React 기능 활용

| React 기능 | 사용 위치 | 역할 |
|---|---|---|
| `useState` | `useStepPlayback`, `ArrayVisualiser` | 현재 단계, 재생 여부, 배열, 선택 알고리즘, 재생 속도 관리 |
| `useEffect` | `useStepPlayback` | 타이머를 설정하고 다음 단계로 이동하며 cleanup에서 타이머 정리 |
| `useCallback` | `useStepPlayback` | 이전/다음/재생/일시정지/초기화 동작을 함수로 제공 |
| `useMemo` | `ArrayVisualiser` | 배열 또는 알고리즘이 바뀔 때에만 Step 목록을 다시 생성 |
| 이벤트 핸들러 | `StepControls`, `SortButton`, `ArrayLength` | 사용자의 버튼 조작을 재생 상태와 연결 |

## 10. 현재 제한사항 및 후속 개선

- 단계형 실행은 현재 Bubble Sort만 지원합니다. 나머지 5개 알고리즘은 기존 자동 실행 방식입니다.
- 비교와 교환을 별도 Step으로 기록합니다. 따라서 정렬 배열에 따라 단계 수가 많아질 수 있습니다. 사용자가 비교와 교환을 한 단계로 보고 싶다면 `compare` 이벤트에 교환 여부(`didSwap`)를 포함하는 형식으로 팀 합의 후 변경할 수 있습니다.
- 현재 Bubble Sort 생성기의 내부 반복문은 매 pass마다 비교 범위를 줄이지 않습니다. 일반적인 Bubble Sort처럼 `j < array.length - i - 1`을 사용하면 이미 정렬된 끝부분의 불필요한 비교 단계를 줄일 수 있습니다.
- 모든 Step에 배열 전체 스냅샷을 저장하므로 배열 크기와 단계 수가 커지면 메모리 사용량이 늘어납니다. 현재 배열 길이 상한은 100입니다.
- F3-2 로그 패널과 자연어 로그 생성은 별도 기능으로 아직 구현되지 않았습니다.

## 11. 수동 확인 시나리오

보고서 제출 전에 개발 서버에서 다음 흐름을 확인합니다.

1. Bubble Sort를 선택하면 시작 배열과 단계 버튼이 표시됩니다.
2. Next/Previous를 눌러 배열과 강조 막대가 단계에 맞게 바뀌는지 확인합니다.
3. Play를 눌러 마지막 단계에서 자동으로 멈추는지 확인합니다.
4. 재생 완료 후 Generate Random Array를 눌러 배열이 새로 생성되고 런타임 오류가 발생하지 않는지 확인합니다.
5. 다른 정렬 알고리즘은 현재 단계형이 아닌 기존 자동 실행 방식임을 확인합니다.

이 문서는 현재 코드 구조 기준으로 작성했습니다. 수동 확인 결과와 후속 알고리즘 지원 범위는 실제 제출 시점에 맞춰 업데이트합니다.
