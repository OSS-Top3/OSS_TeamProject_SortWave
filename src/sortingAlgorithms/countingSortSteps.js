// countingSort.code를 줄 단위로 나눴을 때의 줄 번호(0번은 빈 줄).
const LINES = {
    start: [2, 3, 4],
    count: [7, 8],
    write: [14, 15, 16, 17, 18],
    complete: [22],
};

// 1) 값마다 몇 번 나왔는지 세고(count 단계) 2) 작은 값부터 앞자리에 다시 써 넣는다(write 단계).
// 계수 정렬은 비교도 교환도 하지 않으므로, 한 단계는 "값 하나를 센 순간" 또는 "칸 하나를 쓴 순간"이다.
// n개 입력이면 시작 1 + 세기 n + 쓰기 n + 완료 1 = 2n + 2 단계가 된다.
export function createCountingSortSteps(inputArray) {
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
            fixedIndices: array.length <= 1 ? array.map((_, i) => i) : [],
            isComplete: array.length <= 1,
            lines: LINES.start,
            message:
                array.length <= 1
                    ? "정렬 완료!"
                    : "Counting Sort: 값마다 몇 번 나왔는지 센 뒤, 작은 값부터 차례로 다시 채우기!",
        },
    ];
    if (array.length <= 1) return steps;

    // 값의 범위가 클 수 있어(가격 등) 배열 대신 Map으로 센다. 작은 값부터 꺼내려고 키를 정렬한다.
    const count = new Map();
    array.forEach((value, i) => {
        count.set(value, (count.get(value) ?? 0) + 1);
        steps.push({
            type: "count",
            pass: 1,
            indices: [i],
            currentIndices: [i],
            comparisonIndices: [],
            currentValue: value,
            values: [value],
            didSwap: false,
            arrayBefore: [...array],
            arrayAfter: [...array],
            array: [...array],
            fixedIndices: [],
            isComplete: false,
            lines: LINES.count,
            message: `${value} 세기, 지금까지 ${count.get(value)}번!`,
        });
    });

    let index = 0;
    for (const value of [...count.keys()].sort((a, b) => a - b)) {
        for (let left = count.get(value); left > 0; left--) {
            const arrayBefore = [...array];
            array[index] = value;
            steps.push({
                type: "write",
                pass: 2,
                indices: [index],
                currentIndices: [index],
                comparisonIndices: [],
                currentValue: value,
                values: [value],
                didSwap: arrayBefore[index] !== value,
                arrayBefore,
                arrayAfter: [...array],
                array: [...array],
                // 앞에서부터 채운 칸은 더 바뀌지 않으므로 바로 완료로 표시한다.
                fixedIndices: Array.from({ length: index + 1 }, (_, i) => i),
                isComplete: false,
                lines: LINES.write,
                message: `${index + 1}번째 칸에 ${value} 쓰기 (${value} 남은 개수 ${left - 1})`,
            });
            index++;
        }
    }

    steps.push({
        type: "complete",
        pass: 2,
        indices: [],
        values: [],
        didSwap: false,
        arrayBefore: [...array],
        arrayAfter: [...array],
        array: [...array],
        fixedIndices: array.map((_, i) => i),
        isComplete: true,
        lines: LINES.complete,
        message: "정렬 완료!",
    });

    return steps;
}
