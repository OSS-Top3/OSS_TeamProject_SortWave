// GET /api/prices?itemCode=A01110 → { itemCode, itemName, date, totalCount, rows: [{ productId, name, price, discountPrice, date }] }
// 데이터가 있는 가장 최근 날짜의 가격 목록을 돌려준다. (getPriceInfo)
import { handlePricesRequest, sendJson } from "./_lib/bpp.js";

export default async function handler(req, res) {
  const { searchParams } = new URL(req.url, "http://localhost");
  sendJson(res, await handlePricesRequest(searchParams));
}
