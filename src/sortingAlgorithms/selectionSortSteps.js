const LINES = {
    start: [2],
    pick: [3, 4],
    compare: [6],
    newMin: [7],
    swap: [10, 11, 12, 13],
    keep: [10],
    complete: [16],
};

// 정렬되지 않은 구간에서 가장 작은 값을 찾아 구간의 맨 앞과 바꾼다.
export function createSelectionSortSteps(inputArray) {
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
            pass: 0,
            comparisonNumber: 0,
            fixedIndices: array.length <= 1 ? array.map((_, i) => i) : [],
            isComplete: array.length <= 1,
            lines: LINES.start,
            message:
                array.length <= 1
                    ? "정렬 완료!"
                    : "Selection Sort: 남은 구간에서 가장 작은 값을 찾아 맨 앞으로 보내기!",
        },
    ];
    if (array.length <= 1) return steps;

    let comparisonNumber = 0;
    const fixed = (count) => {
        const result = [];
        for (let k = 0; k < count; k++) result.push(k);
        return result;
    };

    for (let i = 0; i < array.length - 1; i++) {
        let minIdx = i;

        for (let j = i + 1; j < array.length; j++) {
            const value = array[j];
            const minValue = array[minIdx];
            const isNewMin = value < minValue;
            comparisonNumber++;

            steps.push({
                type: "comparison",
                pass: i + 1,
                comparisonNumber,
                indices: [minIdx, j],
                currentIndices: [minIdx],
                comparisonIndices: [j],
                currentValue: minValue,
                comparisonValue: value,
                values: [minValue, value],
                didSwap: false,
                arrayBefore: [...array],
                arrayAfter: [...array],
                array: [...array],
                fixedIndices: fixed(i),
                isComplete: false,
                lines: [
                    ...(j === i + 1 ? LINES.pick : []),
                    ...LINES.compare,
                    ...(isNewMin ? LINES.newMin : []),
                ],
                message: isNewMin
                    ? `${value} < ${minValue}, 새 최솟값 ${value}!`
                    : `${value} ≥ ${minValue}, 최솟값 ${minValue} 유지!`,
            });

            if (isNewMin) minIdx = j;
        }

        const arrayBefore = [...array];
        const didSwap = minIdx !== i;
        if (didSwap) {
            [array[i], array[minIdx]] = [array[minIdx], array[i]];
        }

        steps.push({
            type: didSwap ? "swap" : "keep",
            pass: i + 1,
            comparisonNumber,
            indices: didSwap ? [i, minIdx] : [i],
            currentIndices: [i],
            comparisonIndices: didSwap ? [minIdx] : [],
            currentValue: array[i],
            values: didSwap ? [arrayBefore[i], arrayBefore[minIdx]] : [array[i]],
            didSwap,
            arrayBefore,
            arrayAfter: [...array],
            array: [...array],
            fixedIndices: fixed(i + 1),
            isComplete: false,
            lines: didSwap ? LINES.swap : LINES.keep,
            message: didSwap
                ? `최솟값 ${array[i]} ↔ ${arrayBefore[i]} 교환, ${i + 1}번째 칸 확정!`
                : `이미 최솟값 ${array[i]}, ${i + 1}번째 칸 확정!`,
        });
    }

    steps.push({
        type: "complete",
        pass: array.length - 1,
        comparisonNumber,
        indices: [],
        values: [],
        didSwap: false,
        arrayBefore: [...array],
        arrayAfter: [...array],
        array: [...array],
        fixedIndices: array.map((_, index) => index),
        isComplete: true,
        lines: LINES.complete,
        message: "정렬 완료!",
    });

    return steps;
}
