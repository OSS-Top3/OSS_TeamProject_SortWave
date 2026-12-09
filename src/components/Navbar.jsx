import PropTypes from "prop-types";
import { ThemeController } from "./ThemeController";

// top bar: logo on the left, one tab per sorting algorithm in the middle, theme toggle on the right.
export const Navbar = ({ algorithms, selected, onSelect }) => {
  return (
    <div className="navbar bg-base-100 sticky top-0 z-50">
      <div className="flex-none">
        <a className="btn btn-ghost text-xl">SortWave</a>
      </div>
      <div className="flex-1 flex justify-center">
        <div role="tablist" className="tabs tabs-boxed flex-wrap justify-center">
          {algorithms.map((name) => (
            <a
              key={name}
              role="tab"
              className={`tab whitespace-nowrap ${name === selected ? "tab-active" : ""}`}
              onClick={() => onSelect(name)}
            >
              {name}
            </a>
          ))}
        </div>
      </div>
      <div className="flex-none">
        <ThemeController />
      </div>
    </div>
  );
};

Navbar.propTypes = {
  algorithms: PropTypes.arrayOf(PropTypes.string).isRequired,
  selected: PropTypes.string.isRequired,
  onSelect: PropTypes.func.isRequired,
};
