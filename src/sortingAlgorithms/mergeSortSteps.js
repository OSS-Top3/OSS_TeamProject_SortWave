// mergeSort.code를 줄 단위로 나눴을 때의 줄 번호(0번은 빈 줄).
const LINES = {
    start: [2],
    divide: [9, 10, 11],
    mergeStart: [14, 18, 19, 20],
    compare: [23, 24],
    takeLeft: [25, 26],
    takeRight: [28, 29],
    restLeft: [34, 35, 36],
    restRight: [40, 41, 42],
    merged: [45],
    complete: [14],
};

// from부터 to까지의 인덱스 목록. 예: indexRange(2, 4) → [2, 3, 4]
function indexRange(from, to) {
    const result = [];
    for (let i = from; i <= to; i++) result.push(i);
    return result;
}

// 화면에 보여 줄 구간 이름. 예: 0~2 → "1~3번", 한 칸이면 "1번"
function rangeName(from, to) {
    if (from === to) return `${from + 1}번`;
    return `${from + 1}~${to + 1}번`;
}

// 구간을 반으로 나눠 각각 정렬한 뒤, 두 구간의 앞 값끼리 비교하며 하나로 합친다.
// 코드처럼 결과를 새 배열에 덮어쓰면 화면 중간에 같은 값이 두 번 보이므로,
// 오른쪽 값을 고를 때는 그 값을 결과 자리로 옮기고 그 사이 값들을 한 칸씩 뒤로 민다.
// 그래서 매 단계의 배열은 원래 값들의 순서만 바뀐 상태이고(막대와 상품명이 함께 움직인다),
// 배열의 모습은 코드의 [resultArray, 남은 left, 남은 right]와 같다.
export function createMergeSortSteps(inputArray) {
    const array = [...inputArray];
    const steps = [
        {
            type: "start",
            array: [...array],
            arrayBefore: [...array],
            arrayAfter: [...array],
            indices: [],
            values: [],
            didSwap: false,
            comparisonNumber: 0,
            fixedIndices: array.length <= 1 ? array.map((_, i) => i) : [],
            isComplete: array.length <= 1,
            lines: LINES.start,
            message:
                array.length <= 1
                    ? "정렬 완료!"
                    : "Merge Sort: 반으로 계속 나눈 뒤, 정렬된 두 구간을 앞에서부터 비교하며 합치기!",
        },
    ];
    if (array.length <= 1) return steps;

    const lastIndex = array.length - 1;
    let comparisonNumber = 0;

    // 모든 Step에 공통으로 들어가는 값은 여기서 채운다(Quick Sort의 addStep과 같은 방식).
    const addStep = (step) => steps.push({
        array: [...array],
        arrayBefore: [...array],
        arrayAfter: [...array],
        didSwap: false,
        comparisonNumber,
        fixedIndices: [],
        isComplete: false,
        ...step,
    });

    function merge(low, mid, high) {
        // 전체 배열을 합치는 마지막 병합에서는 앞에서부터 채운 칸이 바로 최종 위치다.
        const isLastMerge = low === 0 && high === lastIndex;
        let left = low; // 왼쪽 구간에서 다음에 볼 값의 위치
        let leftEnd = mid; // 왼쪽 구간의 끝(오른쪽 값이 앞으로 오면 한 칸씩 뒤로 밀린다)
        let right = mid + 1; // 오른쪽 구간에서 다음에 볼 값의 위치

        addStep({
            type: "merge-start",
            indices: indexRange(low, high),
            currentIndices: indexRange(low, mid),
            comparisonIndices: indexRange(mid + 1, high),
            values: [],
            lines: LINES.mergeStart,
            message: `${rangeName(low, mid)}, ${rangeName(mid + 1, high)} 구간 합치기 시작!`,
        });

        while (left <= leftEnd && right <= high) {
            const leftValue = array[left];
            const rightValue = array[right];
            const takeLeft = leftValue < rightValue;
            comparisonNumber++;

            addStep({
                type: "comparison",
                indices: [left, right],
                currentIndices: [left],
                comparisonIndices: [right],
                currentValue: leftValue,
                comparisonValue: rightValue,
                values: [leftValue, rightValue],
                didSwap: !takeLeft,
                comparisonNumber,
                fixedIndices: isLastMerge ? indexRange(0, left - 1) : [],
                lines: takeLeft ? [...LINES.compare, ...LINES.takeLeft] : LINES.compare,
                message: takeLeft
                    ? `${leftValue} < ${rightValue}, 왼쪽 값 ${leftValue} 그대로 결과에!`
                    : `${leftValue} ≥ ${rightValue}, 오른쪽 값 ${rightValue} 앞으로!`,
            });

            if (takeLeft) {
                left++;
                continue;
            }

            // 오른쪽 값을 left 자리로 옮기고, 그 사이 값들은 한 칸씩 뒤로 민다.
            const arrayBefore = [...array];
            for (let k = right; k > left; k--) {
                array[k] = array[k - 1];
            }
            array[left] = rightValue;

            addStep({
                type: "move",
                arrayBefore,
                indices: [left, right],
                currentIndices: [left],
                comparisonIndices: indexRange(left + 1, right),
                currentValue: rightValue,
                values: [rightValue],
                didSwap: true,
                fixedIndices: isLastMerge ? indexRange(0, left) : [],
                lines: LINES.takeRight,
                message: `${rightValue} → ${left + 1}번째 칸, 왼쪽 값들은 한 칸씩 뒤로!`,
            });

            left++;
            leftEnd++;
            right++;
        }

        // 마지막 병합이 끝나면 정렬이 끝난 것이므로 바로 complete Step으로 넘어간다.
        if (isLastMerge) return;

        addStep({
            type: "merged",
            indices: indexRange(low, high),
            currentIndices: [],
            comparisonIndices: [],
            values: [],
            lines: left <= leftEnd
                ? [...LINES.restLeft, ...LINES.merged]
                : [...LINES.restRight, ...LINES.merged],
            message: `남은 값은 이미 정렬된 순서, ${rangeName(low, high)} 구간 합치기 완료!`,
        });
    }

    function sortRange(low, high) {
        if (low >= high) return;

        // 코드의 Math.floor(arr.length / 2)와 같게 왼쪽 구간 길이를 정한다.
        const mid = low + Math.floor((high - low + 1) / 2) - 1;

        addStep({
            type: "divide",
            indices: indexRange(low, high),
            currentIndices: indexRange(low, mid),
            comparisonIndices: indexRange(mid + 1, high),
            values: [],
            lines: LINES.divide,
            message: `${rangeName(low, high)} 구간을 ${rangeName(low, mid)}, ${rangeName(mid + 1, high)}으로 나누기!`,
        });

        sortRange(low, mid);
        sortRange(mid + 1, high);
        merge(low, mid, high);
    }

    sortRange(0, lastIndex);

    addStep({
        type: "complete",
        indices: [],
        values: [],
        fixedIndices: array.map((_, index) => index),
        isComplete: true,
        lines: LINES.complete,
        message: "정렬 완료!",
    });

    return steps;
}
