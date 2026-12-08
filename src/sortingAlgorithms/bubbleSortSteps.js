const LINES = {
    start: [2],
    compare: [7],
    swap: [8, 9],
    earlyExit: [13],
    complete: [15],
};

export function createBubbleSortSteps(inputArray) {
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
            passCompleted: false,
            isComplete: array.length <= 1,
            lines: LINES.start,
            message:
                array.length <= 1
                    ? "정렬 완료!"
                    : "Bubble Sort: 배열을 순환하며 가장 큰 숫자를 찾아, 가장 오른쪽으로 보내기!",
        },
    ];

    let comparisonNumber = 0;
    let fixedIndices = [];
    let completedPasses = 0;
    let stoppedEarly = false;

    for (let pass = 0; pass < array.length - 1; pass++) {
        let passSwapped = false;
        const lastIndex = array.length - pass - 1;

        for (let j = 0; j < lastIndex; j++) {
            const arrayBefore = [...array];
            const values = [array[j], array[j + 1]];
            const didSwap = values[0] > values[1];
            const passCompleted = j === lastIndex - 1;
            comparisonNumber++;

            const passWillHaveSwap = passSwapped || didSwap;
            const passFixedIndices =
                passCompleted && passWillHaveSwap
                    ? [...fixedIndices, lastIndex]
                    : [...fixedIndices];

            // 비교 step에서는 교환 전 배열과 두 값의 역할을 보여준다.
            steps.push({
                type: "comparison",
                pass: pass + 1,
                comparisonNumber,
                indices: [j, j + 1],
                currentIndices: [j],
                comparisonIndices: [j + 1],
                currentValue: values[0],
                comparisonValue: values[1],
                values,
                didSwap,
                arrayBefore,
                arrayAfter: [...arrayBefore],
                array: [...arrayBefore],
                fixedIndices: didSwap ? [...fixedIndices] : [...passFixedIndices],
                passCompleted: passCompleted && !didSwap,
                passSwapped:
                    passCompleted && !didSwap ? passSwapped : null,
                isComplete: false,
                lines: LINES.compare,
                message: didSwap
                    ? `${values[0]} > ${values[1]}, 교환 준비!`
                    : `${values[0]} < ${values[1]}, 자리 유지!`,
            });

            if (didSwap) {
                [array[j], array[j + 1]] = [array[j + 1], array[j]];
                passSwapped = true;

                if (passCompleted) {
                    fixedIndices = [...passFixedIndices];
                }

                steps.push({
                    type: "swap",
                    pass: pass + 1,
                    comparisonNumber,
                    indices: [j, j + 1],
                    currentIndices: [j + 1],
                    comparisonIndices: [j],
                    currentValue: array[j + 1],
                    comparisonValue: array[j],
                    values,
                    didSwap: true,
                    arrayBefore,
                    arrayAfter: [...array],
                    array: [...array],
                    fixedIndices: [...fixedIndices],
                    passCompleted,
                    passSwapped: passCompleted ? true : null,
                    isComplete: false,
                    lines: LINES.swap,
                    message: `${values[0]}와 ${values[1]} 위치 교환!`,
                });
            } else if (passCompleted && passSwapped) {
                fixedIndices = [...passFixedIndices];
            }
        }

        completedPasses = pass + 1;
        if (!passSwapped) {
            stoppedEarly = true;
            break;
        }
    }

    if (array.length > 1) {
        steps.push({
            type: "complete",
            pass: completedPasses,
            comparisonNumber,
            indices: [],
            values: [],
            didSwap: false,
            arrayBefore: [...array],
            arrayAfter: [...array],
            array: [...array],
            fixedIndices: array.map((_, index) => index),
            passCompleted: true,
            passSwapped: false,
            isComplete: true,
            reason: stoppedEarly ? "no-swaps" : "all-passes-completed",
            lines: stoppedEarly
                ? [...LINES.earlyExit, ...LINES.complete]
                : LINES.complete,
            message: stoppedEarly
                ? "한 바퀴 동안 교환이 일어나지 않음, 정렬 종료!"
                : "정렬 완료!",
        });
    }

    return steps;
}
