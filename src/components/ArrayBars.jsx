import PropTypes from "prop-types";

const ROLE_COLORS = {
  current: "#ff6347",
  comparison: "#ffb020",
  fixed: "#32cd32",
};

// 막대가 이 개수 이하일 때만 가격·상품명 글자를 막대 위아래에 표시한다(많으면 글자가 겹친다).
const MAX_BARS_WITH_TEXT = 20;

// 현재 오른쪽으로 이어지는 값, 비교대상, 정렬 완료 위치를 구분해 그린다.
// labels[i]가 있으면 i번째 막대에 상품명과 가격을 함께 보여 준다(F2 가격 데이터).
// getBarColor(index)가 색을 돌려주면 그 색을 사용한다(기존 자동 정렬 경로의 강조색).
const ArrayBars = ({
  array,
  currentIndices = [],
  comparisonIndices = [],
  fixedIndices = [],
  type = "",
  labels = [],
  getBarColor,
}) => {
  // bars are scaled by the biggest value, so any range of numbers fits the box
  const max = Math.max(...array, 1);
  const show_text = array.length <= MAX_BARS_WITH_TEXT;
  const has_labels = labels.some(Boolean);
  const width = `${100 / Math.max(array.length, 1)}%`;

  const describe = (value, index) => (labels[index] ? `${labels[index]}: ${value.toLocaleString("ko-KR")}원` : `${value}`);

  return (
    <div className="w-full mt-6">
      <div
        className="array-bars flex items-end h-[30dvh]"
        role="img"
        aria-label={`Array: ${array.map(describe).join(", ")}`}
      >
        {array.map((value, index) => {
          const is_current = currentIndices.includes(index);
          const is_comparison = comparisonIndices.includes(index);
          const is_fixed = fixedIndices.includes(index);
          const role_color = is_fixed
            ? ROLE_COLORS.fixed
            : is_current
              ? ROLE_COLORS.current
              : is_comparison
                ? ROLE_COLORS.comparison
                : "";
          const background_color = (getBarColor && getBarColor(index)) || role_color || (type === "complete" ? ROLE_COLORS.fixed : "");
          return (
            <div key={index} className="h-full flex flex-col justify-end items-center px-0.5" style={{ width }}>
              {show_text && (
                <span className="text-[10px] sm:text-xs leading-tight text-base-content whitespace-nowrap">
                  {value.toLocaleString("ko-KR")}
                </span>
              )}
              <div
                className={`array-bars-element bg-primary rounded w-full ${is_current || is_comparison ? "outline outline-2 outline-base-content" : ""}`}
                title={describe(value, index)}
                style={{
                  // 글자가 위에 붙는 경우 막대가 영역을 넘지 않도록 최대 높이를 조금 줄인다.
                  height: `${Math.max((value / max) * (show_text ? 88 : 100), 1)}%`,
                  backgroundColor: background_color,
                }}
              ></div>
            </div>
          );
        })}
      </div>

      {/* 상품명 줄: 막대와 같은 폭으로 나란히 놓는다. 긴 이름은 줄이고, 전체 이름은 마우스를 올리면 보인다. */}
      {has_labels && show_text && (
        <div className="flex mt-1" aria-hidden="true">
          {array.map((value, index) => (
            <span
              key={index}
              className="px-0.5 text-[10px] sm:text-xs leading-tight text-center break-all line-clamp-3"
              style={{ width }}
              title={describe(value, index)}
            >
              {labels[index] || ""}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

ArrayBars.propTypes = {
  array: PropTypes.arrayOf(PropTypes.number).isRequired,
  currentIndices: PropTypes.arrayOf(PropTypes.number),
  comparisonIndices: PropTypes.arrayOf(PropTypes.number),
  fixedIndices: PropTypes.arrayOf(PropTypes.number),
  type: PropTypes.string,
  labels: PropTypes.arrayOf(PropTypes.string),
  getBarColor: PropTypes.func,
};

export default ArrayBars;
