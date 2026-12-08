// lines: 이 Step을 만든 코드 줄. bubbleSort.code를 줄 단위로 나눴을 때의 0부터 시작하는 번호다.
// 코드 패널이 이 줄을 강조한다. bubbleSort.code를 고치면 여기 번호도 같이 맞춘다.
const LINES = {
    start: [2],          // function bubbleSort(arr) {
    compare: [5],        // if (arr[j] > arr[j + 1]) {
    swap: [5, 6, 7, 8],  // if 가 참이라 temp 로 교환
    complete: [12],      // return arr;
};

export function createBubbleSortSteps(inputArray) {
    const array = [...inputArray];

    const steps = [{
        type: "start",
        array: [...array],
        indices: [],
        values: [],
        lines: LINES.start,
    }];

    for (let i = 0; i < array.length - 1; i++) {
        for (let j = 0; j < array.length - 1; j++) {
            const values = [array[j], array[j + 1]];

            steps.push({
                type: "compare",
                array: [...array],
                indices: [j, j + 1],
                values,
                lines: LINES.compare,
            });

            if (array[j] > array[j + 1]) {
                [array[j], array[j + 1]] = [array[j + 1], array[j]];

                steps.push({
                    type: "swap",
                    array: [...array],
                    indices: [j, j + 1],
                    values,
                    lines: LINES.swap,
                });
            }
        }
    }

    steps.push({
        type: "complete",
        array: [...array],
        indices: [],
        values: [],
        lines: LINES.complete,
    });

    return steps;
}
