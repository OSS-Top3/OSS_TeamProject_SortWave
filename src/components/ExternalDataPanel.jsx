import { useCallback, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { fetchLatestPrices, fetchPriceItemList, isRequestCanceled } from "../services/externalDataApi";
import { toSortItems } from "../services/normalizeExternalData";

// 처음 화면에 불러올 품목(라면). 품목 목록을 받지 못하면 라면으로 바로 요청
const DEFAULT_ITEM = { code: "A01110", name: "라면" };

// 외부 가격 데이터를 불러와 SortItem으로 바꾼 뒤 onLoadData로 부모에 넘김
const ExternalDataPanel = ({ onLoadData, disabled = false }) => {
  const [item_list, set_item_list] = useState([DEFAULT_ITEM]);
  const [selected_code, set_selected_code] = useState(DEFAULT_ITEM.code);

  const [loading, set_loading] = useState(false);
  const [error, set_error] = useState(null);
  const [loaded_info, set_loaded_info] = useState(null);

  const price_request_ref = useRef(null);
  const on_load_data_ref = useRef(onLoadData);
  useEffect(() => {
    on_load_data_ref.current = onLoadData;
  });

  const load_prices = useCallback(async (code) => {
    // 이전 요청이 아직 진행 중이면 취소하고 마지막 요청만 반영
    price_request_ref.current?.abort();
    const controller = new AbortController();
    price_request_ref.current = controller;

    set_loading(true);
    set_error(null);
    try {
      const result = await fetchLatestPrices(code, controller.signal);
      const items = toSortItems(result.rows);
      // 빈 결과용
      if (items.length === 0) {
        throw new Error("선택한 품목의 최근 가격 데이터가 없습니다. 다른 품목을 선택해 주세요.");
      }
      const info = { itemCode: result.itemCode, itemName: result.itemName, date: result.date, count: items.length };
      set_loaded_info(info);
      on_load_data_ref.current(items, info);
    } catch (err) {
      if (isRequestCanceled(err)) return;
      set_error(err.message || "가격 데이터를 불러오지 못했습니다.");
    } finally {
      if (price_request_ref.current === controller) {
        set_loading(false);
        price_request_ref.current = null;
      }
    }
  }, []);

  // 마운트 시 품목 목록과 기본 품목 가격을 불러오기
  useEffect(() => {
    const controller = new AbortController();
    fetchPriceItemList(controller.signal)
      .then((items) => {
        if (items.length > 0) set_item_list(items);
      })
      .catch(() => {});
    load_prices(DEFAULT_ITEM.code);

    return () => {
      controller.abort();
      price_request_ref.current?.abort();
    };
  }, [load_prices]);

  const handle_submit = (event) => {
    event.preventDefault();
    if (loading) return;
    load_prices(selected_code);
  };

  const is_busy = loading || disabled;

  return (
    <section className="w-full my-4 p-4 rounded-lg border border-base-300" aria-labelledby="external-data-title">
      <h2 id="external-data-title" className="text-xl font-bold text-center">실제 상품 가격 데이터</h2>
      <p className="text-center text-sm mt-1 opacity-80">통계청 온라인 수집 가격 정보에서 품목을 고르면 상품 가격으로 배열을 만듭니다.</p>

      <form className="flex flex-col sm:flex-row justify-center items-stretch sm:items-center gap-2 mt-4" onSubmit={handle_submit}>
        <label className="sr-only" htmlFor="price-item-select">품목 선택</label>

        <select
          id="price-item-select"
          className="select select-bordered select-sm w-full sm:w-64"
          value={selected_code}
          onChange={(e) => set_selected_code(e.target.value)}
          disabled={is_busy}
        >
          {item_list.map((item) => (
            <option key={item.code} value={item.code}>{item.name}</option>
          ))}
        </select>
        <button type="submit" className="btn btn-primary btn-sm" disabled={is_busy}>
          {loading && <span className="loading loading-spinner loading-xs" aria-hidden="true"></span>}
          {loading ? "불러오는 중..." : "가격 데이터 불러오기"}
        </button>
      </form>

      <div className="mt-3 text-center text-sm" role="status" aria-live="polite">
        {error ? (
          <div className="alert alert-error justify-center text-sm py-2">
            <span>{error}</span>
            <button type="button" className="btn btn-sm" onClick={() => load_prices(selected_code)} disabled={is_busy}>다시 시도</button>
          </div>
        ) : loaded_info ? (
          <span>
            기준일 {loaded_info.date} · {loaded_info.itemName || selected_code} · 서로 다른 가격의 상품 {loaded_info.count}개
          </span>
        ) : loading ? (
          <span>가격 데이터를 불러오는 중입니다...</span>
        ) : null}
      </div>
    </section>
  );
};

ExternalDataPanel.propTypes = {
  onLoadData: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};

export default ExternalDataPanel;
