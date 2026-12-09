import PropTypes from 'prop-types';
export const ArrayLength = ({ min, max, n, set_n, disabled, reset_array, reload_array, is_not_same, reset_label = "Generate Random Array" }) => {
  return (
    // one compact row: label, slider, buttons. the slider range is shown as its end labels.
    <div className='w-full flex flex-wrap items-center gap-3'>
      <span className="label-text whitespace-nowrap">Array length <span className="font-bold text-primary">N = {n}</span></span>
      <label className="label flex-1 min-w-48 gap-2 py-0">
        <span className="label-text-alt">{min}</span>
        <input disabled={disabled} type="range" min={min} max={max} step={1} value={n} onChange={(e) => set_n(+e.target.value)} className={`range range-sm ${disabled ? "[--range-shdw:gray]" : ""}`} />
        <span className="label-text-alt">{max}</span>
      </label>
      <button
        className="btn btn-secondary btn-sm"
        onClick={() => reset_array()}
        disabled={disabled}
      >
        {reset_label}
      </button>
      {
        is_not_same &&
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => reload_array()}
          disabled={disabled}
        >
          Reload Previous Array
        </button>
      }
    </div>
  );
};

ArrayLength.propTypes = {
  min: PropTypes.number.isRequired,
  max: PropTypes.number.isRequired,
  n: PropTypes.number.isRequired,
  set_n: PropTypes.func.isRequired,
  disabled: PropTypes.bool.isRequired,
  reset_array: PropTypes.func.isRequired,
  reload_array: PropTypes.func.isRequired,
  is_not_same: PropTypes.bool.isRequired,
  reset_label: PropTypes.string,
};

export default ArrayLength;