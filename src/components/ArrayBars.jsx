import PropTypes from "prop-types";

const ROLE_COLORS = {
  current: "#ff6347",
  comparison: "#ffb020",
  fixed: "#32cd32",
};

// 현재 오른쪽으로 이어지는 값, 비교대상, 정렬 완료 위치를 구분해 그린다.
const ArrayBars = ({
  array,
  currentIndices = [],
  comparisonIndices = [],
  fixedIndices = [],
  type = "",
}) => {
  // bars are scaled by the biggest value, so any range of numbers fits the box
  const max = Math.max(...array, 1);

  return (
    <div
      className="array-bars w-full mt-6 flex items-end h-[30dvh]"
      role="img"
      aria-label={`Array: ${array.join(", ")}`}
    >
      {array.map((value, index) => {
        const is_current = currentIndices.includes(index);
        const is_comparison = comparisonIndices.includes(index);
        const is_fixed = fixedIndices.includes(index);
        const background_color = is_fixed
          ? ROLE_COLORS.fixed
          : is_current
            ? ROLE_COLORS.current
            : is_comparison
              ? ROLE_COLORS.comparison
              : "";
        return (
          <div
            key={index}
            className={`array-bars-element bg-primary rounded m-0.5 ${is_current || is_comparison ? "outline outline-2 outline-base-content" : ""}`}
            title={`${value}`}
            style={{
              height: `${Math.max((value / max) * 100, 1)}%`,
              width: `${100 / array.length}%`,
              backgroundColor: background_color || (type === "complete" ? ROLE_COLORS.fixed : ""),
            }}
          ></div>
        );
      })}
    </div>
  );
};

ArrayBars.propTypes = {
  array: PropTypes.arrayOf(PropTypes.number).isRequired,
  currentIndices: PropTypes.arrayOf(PropTypes.number),
  comparisonIndices: PropTypes.arrayOf(PropTypes.number),
  fixedIndices: PropTypes.arrayOf(PropTypes.number),
  type: PropTypes.string,
};

export default ArrayBars;
