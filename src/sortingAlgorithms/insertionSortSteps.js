// insertionSort.code를 줄 단위로 나눴을 때의 줄 번호(0번은 빈 줄).
const LINES = {
    start: [2],
    pick: [4, 5],
    compare: [6],
    shift: [7, 8],
    insert: [10],
    complete: [12],
};

// 앞에서부터 정렬된 구간에 다음 값을 끼워 넣는다.
// 화면에서는 "한 칸씩 밀기"를 이웃한 두 값의 교환으로 보여 줘서,
// 매 단계의 배열이 원래 값들의 순서만 바뀐 상태로 유지된다(막대와 상품명이 함께 움직인다).
export function createInsertionSortSteps(inputArray) {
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
                    : "Insertion Sort: 앞쪽 정렬된 구간에 다음 값을 알맞은 자리에 끼워 넣기!",
        },
    ];

    let comparisonNumber = 0;

    for (let i = 1; i < array.length; i++) {
        const current = array[i];
        let j = i; // current가 지금 놓인 위치

        while (j > 0) {
            const arrayBefore = [...array];
            const left = array[j - 1];
            const didSwap = left > current;
            const isFirstCompare = j === i;
            comparisonNumber++;

            steps.push({
                type: "comparison",
                pass: i,
                comparisonNumber,
                indices: [j - 1, j],
                currentIndices: [j],
                comparisonIndices: [j - 1],
                currentValue: current,
                comparisonValue: left,
                values: [current, left],
                didSwap,
                arrayBefore,
                arrayAfter: [...arrayBefore],
                array: [...arrayBefore],
                fixedIndices: [],
                isComplete: false,
                lines: [
                    ...(isFirstCompare ? LINES.pick : []),
                    ...LINES.compare,
                    ...(didSwap ? [] : LINES.insert),
                ],
                message: didSwap
                    ? `${left} > ${current}, 앞으로 한 칸 이동!`
                    : `${left} ≤ ${current}, 이 자리에 삽입!`,
            });

            if (!didSwap) break;

            [array[j - 1], array[j]] = [array[j], array[j - 1]];
            j--;

            steps.push({
                type: "swap",
                pass: i,
                comparisonNumber,
                indices: [j, j + 1],
                currentIndices: [j],
                comparisonIndices: [j + 1],
                currentValue: current,
                comparisonValue: left,
                values: [current, left],
                didSwap: true,
                arrayBefore,
                arrayAfter: [...array],
                array: [...array],
                fixedIndices: [],
                isComplete: false,
                lines: j === 0 ? [...LINES.shift, ...LINES.insert] : LINES.shift,
                message:
                    j === 0
                        ? `${left} 뒤로 한 칸, ${current} 맨 앞에 삽입!`
                        : `${left} 뒤로 한 칸, ${current} 앞으로 한 칸!`,
            });
        }
    }

    if (array.length > 1) {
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
    }

    return steps;
}
