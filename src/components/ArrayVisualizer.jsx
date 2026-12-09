import { useEffect, useMemo, useRef, useState } from "react";
import ArrayLength from "./ArrayLength";
import { SortSpeed } from "./SortSpeed";
import SortButton from "./SortButton";
import { sortingAlgorithms } from "../sortingAlgorithms";
import AlgorithmDetails from "./AlgorithmDetails";
import { useStepPlayback } from "../hooks/useStepPlayback";
import { createBubbleSortSteps } from "../sortingAlgorithms/bubbleSortSteps";
import ArrayBars from "./ArrayBars";
import StepControls from "./StepControls";
import ExternalDataPanel from "./ExternalDataPanel";
import { formatPrice, sampleSortItems } from "../services/normalizeExternalData";

// 단계형 재생을 지원하는 알고리즘. 여기에 없는 알고리즘은 기존 자동 정렬 경로로 실행한다.
// TODO(F3-1): A가 나머지 생성기(또는 stepGenerators 등록 객체)를 추가하면 여기에 연결한다.
const stepGenerators = {
  "Bubble Sort": createBubbleSortSteps,
};

// 단계 모드가 아닐 때 매 렌더마다 새 빈 배열이 생겨 hook이 불필요하게 초기화되지 않도록 고정한다.
const EMPTY_STEPS = [];

const generateRandomArrayOfSizeN = (n) => {
  if (n <= 0) return [];

  const array = new Array(n);
  for (let i = 0; i < n; i++) {
    array[i] = Math.floor(Math.random() * 10000);
  }
  return array;
};

export const ArrayVisualiser = () => {

  const [n, set_n] = useState(10);
  const [finalised_n, set_finalised_n] = useState(n);
  const [min] = useState(5);
  const [max] = useState(100);
  const [array, set_array] = useState(generateRandomArrayOfSizeN(n));
  const [prev_array, set_prev_array] = useState(array);

  // F2: API에서 받은 상품 목록(SortItem[]). 비어 있으면 기존처럼 랜덤 숫자를 쓴다.
  // 같은 가격의 상품은 정규화 단계에서 하나만 남기므로 가격으로 상품명을 찾을 수 있다.
  const [price_pool, set_price_pool] = useState([]);
  const label_by_value = useMemo(() => new Map(price_pool.map((item) => [item.value, item.label])), [price_pool]);

  const [selected_item_idx, set_selected_item_idx] = useState(-1);
  const [selection_sort_idx, set_selection_sort_idx] = useState(-1);

  const [sorting, set_sorting] = useState(false);
  const [is_sorted, set_is_sorted] = useState(false);

  const [speed, set_speed] = useState(10);

  const [stopwatch, set_stopwatch] = useState(0);

  const stopwatch_interval = useRef(null);

  const start_stopwatch = () => {
    set_stopwatch(0);
    if (stopwatch_interval.current) {
      clearInterval(stopwatch_interval.current);
    }
    stopwatch_interval.current = setInterval(() => {
      set_stopwatch((prev) => prev + 1);
    }, 10);
    return () => clearInterval(stopwatch_interval.current);
  };

  const stop_stopwatch = () => {
    clearInterval(stopwatch_interval.current);
  };

  // pool을 넘기면(새 API 데이터를 받은 직후) 그 목록에서, 아니면 현재 price_pool에서 n개를 고른다.
  const reset_array = (pool = price_pool) => {
    const new_array = pool.length > 0
      ? sampleSortItems(pool, n).map((item) => item.value)
      : generateRandomArrayOfSizeN(n);
    set_finalised_n(new_array.length);
    set_array(JSON.parse(JSON.stringify(new_array)));
    set_prev_array(JSON.parse(JSON.stringify(new_array)));
    set_is_sorted(false);
    set_sorting(false);
    set_stopwatch(0);
    if (stopwatch_interval.current) {
      clearInterval(stopwatch_interval.current);
    }
  };

  const reload_array = () => {
    const arr = JSON.parse(JSON.stringify(prev_array));
    set_finalised_n(arr.length);
    set_n(arr.length);
    set_array(prev_array);
    set_is_sorted(false);
    set_sorting(false);
    set_stopwatch(0);
    if (stopwatch_interval.current) {
      clearInterval(stopwatch_interval.current);
    }
  };

  const swap = async (a, b, arr) => {
    await new Promise((resolve) => setTimeout(() => {
      console.log("sorting", a, b);
      [arr[a], arr[b]] = [arr[b], arr[a]];
      set_array(JSON.parse(JSON.stringify(arr)));
      resolve();
    }, speed));
  };

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const [selected_algorithm, set_selected_algorithm] = useState(null);

  // F3-1: 단계형 재생 상태
  // step_algorithm이 있으면 단계 모드, null이면 기존 자동 정렬 모드다.
  const [step_algorithm, set_step_algorithm] = useState(null);

  // array 또는 알고리즘이 바뀔 때만 새 Step 목록을 만든다(useStepPlayback이 이를 감지해 초기화).
  const steps = useMemo(() => {
    const generator = step_algorithm ? stepGenerators[step_algorithm] : null;
    return generator ? generator(array) : EMPTY_STEPS;
  }, [step_algorithm, array]);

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
    reset: reset_playback,
  } = useStepPlayback(steps, speed);

  const is_step_mode = currentStep !== null;
  const display_array = is_step_mode ? currentStep.array : array;
  const display_labels = label_by_value.size > 0 ? display_array.map((value) => label_by_value.get(value) ?? "") : [];

  const get_bar_color = (index) => {
    return selected_item_idx === index ? "#ff6347" : selection_sort_idx === index ? "#32cd32" : "";
  };

  const handle_sort_click = (algo) => {
    set_selected_algorithm(sortingAlgorithms[algo]);
    if (stepGenerators[algo]) {
      // 단계 모드: 실행하지 않고 선택만 한다. 같은 알고리즘을 다시 누르면 처음 단계로 돌아간다.
      set_step_algorithm(algo);
      reset_playback();
      return;
    }
    // 기존 자동 정렬 경로(아직 Step 생성기가 없는 알고리즘)
    set_step_algorithm(null);
    sortingAlgorithms[algo].func(({ array, swap, speed, start_stopwatch, stop_stopwatch, set_sorting, set_is_sorted, set_selected_item_idx, set_selection_sort_idx, finalised_n, wait, set_array, }));
  };

  // ExternalDataPanel이 새 가격 데이터를 넘기면 그 상품들로 배열을 다시 만든다(재생 상태는 steps가 바뀌며 초기화됨).
  const handle_load_data = (items) => {
    set_price_pool(items);
    reset_array(items);
  };

  useEffect(() => {
    reset_array();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <>
    <div className="w-full min-h-[90dvh]" id="array-visualiser">
      {/* a slider to change the size of the array - daisyUI */}
      <ArrayLength min={min} max={max} n={n} set_n={set_n} disabled={sorting} reset_array={() => reset_array()} reload_array={reload_array} is_not_same={JSON.stringify(array) !== JSON.stringify(prev_array)} reset_label={price_pool.length > 0 ? "Pick Other Products" : "Generate Random Array"} />

      {/* F2: 실제 상품 가격 데이터 불러오기 */}
      <ExternalDataPanel onLoadData={handle_load_data} disabled={sorting} />

      {/* an array visualiser */}
      {is_step_mode ? (
        <ArrayBars array={currentStep.array} activeIndices={currentStep.indices} type={currentStep.type} labels={display_labels} />
      ) : (
        <ArrayBars array={display_array} labels={display_labels} getBarColor={get_bar_color} />
      )}

      {is_step_mode && (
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
      )}

      {/* terminal-like UI to display the array */}
      <div className="w-[80dvw] mx-auto p-4 mt-4 text-sm bg-black text-green-500 font-mono rounded-lg flex flex-wrap">
        {display_labels.length > 0 ? (
          // 상품 데이터: 한 줄에 "번호. 상품명 — 가격"
          <ol className="w-full space-y-0.5">
            {display_array.map((value, index) => (
              <li key={index} className="break-words">
                <span className="opacity-60">{String(index + 1).padStart(2, "0")}.</span>{" "}
                {display_labels[index] || "(이름 없음)"} — <span className="text-yellow-300">{formatPrice(value)}</span>
              </li>
            ))}
          </ol>
        ) : (
          <>
            [
            {display_array.map((value, index) => (
              <p key={index} className="overflow-x-hidden break-words">{value},</p>
            ))}
            ]
          </>
        )}
      </div>

      {/* setting the sorting speed */}
      <SortSpeed speed={speed} set_speed={set_speed} disabled={sorting} stopwatch={stopwatch} />

      {/* sorting options */}
      <div className="w-[80dvw] mx-auto grid grid-cols-2 md:flex justify-center mt-4 gap-4 flex-wrap">
        {
          Object.keys(sortingAlgorithms)?.map((algo) => <SortButton key={algo} array={array} is_sorted={is_sorted} sorting={sorting} sorting_function={() => handle_sort_click(algo)} title={algo} />)
        }
      </div>

      {/* if any algorithm is selected, then show it's details */}
      <AlgorithmDetails algorithm={selected_algorithm} />
    </div>
  </>;
};