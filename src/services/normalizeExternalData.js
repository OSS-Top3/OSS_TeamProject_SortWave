// API 원본 가격 행을 정렬 화면에서 쓰는 공통 항목(SortItem) 형식으로 바꾼다.
//
// SortItem: { id: string, label: string, value: number, metadata: object }
//
// 정렬 알고리즘은 숫자 배열만 다루므로, 화면은 가격(value)으로 상품명(label)을 다시 찾는다.
// 그래서 같은 가격의 상품은 하나만 남겨 가격이 항목을 하나로 구분하게 한다.

export function toSortItems(rows) {
  const seen_prices = new Set();
  const items = [];

  for (const row of rows) {
    const value = row.price;
    if (!Number.isInteger(value) || value <= 0 || !row.name || seen_prices.has(value)) continue;
    seen_prices.add(value);
    items.push({
      id: `price-${row.productId}`,
      label: row.name,
      value,
      metadata: {
        productId: row.productId,
        discountPrice: row.discountPrice,
        date: row.date,
      },
    });
  }
  return items;
}

/** pool에서 count개를 무작위로 골라 섞인 순서로 돌려준다(원본은 바꾸지 않음). */
export function sampleSortItems(pool, count) {
  const copy = [...pool];
  const size = Math.min(count, copy.length);
  for (let i = 0; i < size; i++) {
    const j = i + Math.floor(Math.random() * (copy.length - i));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, size);
}

export function formatPrice(value) {
  return `${value.toLocaleString("ko-KR")}원`;
}
