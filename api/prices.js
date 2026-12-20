// getPriceInfo
import { handlePricesRequest, sendJson } from "./_lib/bpp.js";

export default async function handler(req, res) {
  const { searchParams } = new URL(req.url, "http://localhost");
  sendJson(res, await handlePricesRequest(searchParams));
}
