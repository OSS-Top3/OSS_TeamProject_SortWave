// API 원본 가격 구조 정렬

// 앞에 붙은 판매자/브랜드 태그 처리
const LEADING_TAGS = /^(?:\s*(?:\[[^\]]*\]|【[^】]*】))+\s*/;
// 끝에 붙은 쇼핑몰 상품번호 괄호 삭제
// 영문 0~3자 + 숫자 6자리 이상 지우기
const TRAILING_PRODUCT_CODE = /\s*\([A-Za-z]{0,3}\d{6,}\)\s*$/;

export function cleanProductName(name) {
  const cleaned = name.replace(LEADING_TAGS, "").replace(TRAILING_PRODUCT_CODE, "").trim();
  return cleaned || name.trim();
}

export function toSortItems(rows) {
  const seen_prices = new Set();
  const items = [];

  for (const row of rows) {
    const value = row.price;
    if (!Number.isInteger(value) || value <= 0 || !row.name || seen_prices.has(value)) continue;
    seen_prices.add(value);
    items.push({
      id: `price-${row.productId}`,
      label: cleanProductName(row.name),
      value,
      metadata: {
        fullName: row.name,
        productId: row.productId,
        discountPrice: row.discountPrice,
        date: row.date,
      },
    });
  }
  return items;
}

// 무작위 셔플링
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
