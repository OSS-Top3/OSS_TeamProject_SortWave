import PropTypes from "prop-types";

// colour of the highlighted bars for each step type
const ACTIVE_COLORS = {
  compare: "#ffb020",
  swap: "#ff6347",
  write: "#ff6347",
};

// draws the array of the current step. it only reads props, it keeps no state.
// comparedIndices: this step compared these positions without changing them. drawn in the compare colour.
const ArrayBars = ({ array, activeIndices = [], comparedIndices = [], type = "" }) => {
  // bars are scaled by the biggest value, so any range of numbers fits the box
  const max = Math.max(...array, 1);
  const active_color = ACTIVE_COLORS[type] || ACTIVE_COLORS.compare;

  return (
    <div
      className="array-bars w-full mt-6 flex items-end h-[30dvh]"
      role="img"
      aria-label={`Array: ${array.join(", ")}`}
    >
      {array.map((value, index) => {
        const is_active = activeIndices.includes(index);
        const is_compared = comparedIndices.includes(index);
        return (
          <div
            key={index}
            className={`array-bars-element bg-primary rounded m-0.5 ${is_active ? "outline outline-2 outline-base-content" : ""}`}
            title={`${value}`}
            style={{
              height: `${Math.max((value / max) * 100, 1)}%`,
              width: `${100 / array.length}%`,
              backgroundColor: is_active && type !== "complete" ? active_color : is_compared ? ACTIVE_COLORS.compare : type === "complete" ? "#32cd32" : "",
            }}
          ></div>
        );
      })}
    </div>
  );
};

ArrayBars.propTypes = {
  array: PropTypes.arrayOf(PropTypes.number).isRequired,
  activeIndices: PropTypes.arrayOf(PropTypes.number),
  comparedIndices: PropTypes.arrayOf(PropTypes.number),
  type: PropTypes.string,
};

export default ArrayBars;
