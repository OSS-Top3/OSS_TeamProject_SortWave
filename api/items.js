// GET /api/items → { items: [{ code, name }] }  (getPriceItemList)
import { handleItemsRequest, sendJson } from "./_lib/bpp.js";

export default async function handler(req, res) {
  sendJson(res, await handleItemsRequest());
}
