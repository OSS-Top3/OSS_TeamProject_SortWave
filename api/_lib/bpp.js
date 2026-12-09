// 통계청 온라인 수집 가격 정보(data.go.kr, bpp_openapi) 서버 측 클라이언트
// Axios로 데이터 호출 + XML을 JSON으로 변환
import axios from "axios";

const BASE_URL = "https://apis.data.go.kr/1240000/bpp_openapi";
const REQUEST_TIMEOUT_MS = 8000;

// 최근 날짜부터 가격 데이터 조회
const SEARCH_START_OFFSET_DAYS = 2;
const SEARCH_MAX_DAYS = 21;
const SEARCH_BATCH_SIZE = 7;

const PRICE_ROWS_PER_REQUEST = 1000;

const RESULT_CODE_MESSAGES = {
  10: "가격 정보 API에서 오류가 발생했습니다. 잠시 뒤 다시 시도해 주세요.",
  20: "가격 정보 API 서비스 장애가 발생했습니다. 잠시 뒤 다시 시도해 주세요.",
  22: "가격 정보 API 요청 값이 잘못되었습니다.",
  99: "가격 정보 API 인증키가 유효하지 않습니다.",
};
const NO_DATA_CODE = "21";

export class BppError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

const XML_ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decodeXml(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (match, entity) => {
    if (entity[0] !== "#") return XML_ENTITIES[entity.toLowerCase()] ?? match;
    const code = entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
    return Number.isFinite(code) ? String.fromCodePoint(code) : match;
  });
}

function readTag(xml, tag) {
  const match = xml.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`));
  return match ? decodeXml(match[1].trim()) : null;
}

function readItems(xml) {
  const blocks = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
  return blocks.map((block) => {
    const item = {};
    for (const [, tag, value] of block.matchAll(/<(\w+)>([^<]*)<\/\1>/g)) {
      item[tag] = decodeXml(value.trim());
    }
    return item;
  });
}

export function parseBppXml(xml) {
  return {
    resultCode: readTag(xml, "resultCode"),
    resultMsg: readTag(xml, "resultMsg"),
    totalCount: Number(readTag(xml, "totalCount") ?? 0),
    itemName: readTag(xml, "in"),
    items: readItems(xml),
  };
}

async function callBpp(operation, params) {
  const key = process.env.DATA_GO_KR_KEY;
  if (!key) {
    throw new BppError("서버에 DATA_GO_KR_KEY 환경 변수가 설정되지 않았습니다.", 500);
  }

  let response;
  try {
    response = await axios.get(`${BASE_URL}/${operation}`, {
      params: { serviceKey: key, ...params },
      timeout: REQUEST_TIMEOUT_MS,
      responseType: "text", // 응답이 XML이므로 문자열로 받아 직접 변환
      validateStatus: () => true,
    });
  } catch {
    throw new BppError("가격 정보 API에 연결하지 못했습니다.", 504);
  }

  const xml = String(response.data ?? "");
  if (response.status === 401 || response.status === 403) {
    throw new BppError("가격 정보 API 인증키가 없거나 등록되지 않았습니다.", 502);
  }
  if (response.status < 200 || response.status >= 300) {
    throw new BppError(`가격 정보 API 요청이 실패했습니다. (HTTP ${response.status})`, 502);
  }

  const parsed = parseBppXml(xml);
  if (parsed.resultCode === NO_DATA_CODE) {
    return { ...parsed, items: [] };
  }
  if (parsed.resultCode && parsed.resultCode !== "00") {
    throw new BppError(RESULT_CODE_MESSAGES[parsed.resultCode] || `가격 정보 API 오류 (${parsed.resultCode})`, 502);
  }
  return parsed;
}

export async function getPriceItemList() {
  const { items } = await callBpp("getPriceItemList", { pageNo: 1, numOfRows: 1000 });
  return items
    .filter((item) => item.ic && item.in)
    .map((item) => ({ code: item.ic, name: item.in }));
}

// 오늘 시간 - offset
function formatKstDate(offsetDays) {
  const date = new Date(Date.now() + 9 * 60 * 60 * 1000 - offsetDays * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10).replaceAll("-", "");
}

async function findLatestDate(itemCode) {
  for (let start = SEARCH_START_OFFSET_DAYS; start < SEARCH_START_OFFSET_DAYS + SEARCH_MAX_DAYS; start += SEARCH_BATCH_SIZE) {
    const dates = Array.from({ length: SEARCH_BATCH_SIZE }, (_, i) => formatKstDate(start + i));
    const results = await Promise.all(
      dates.map((date) => callBpp("getPriceInfo", { itemCode, startDate: date, endDate: date, pageNo: 1, numOfRows: 1 })),
    );
    const index = results.findIndex((result) => result.items.length > 0);
    if (index !== -1) return dates[index];
  }
  return null;
}

export async function getLatestPrices(itemCode) {
  if (!/^[A-Za-z0-9]{1,10}$/.test(itemCode || "")) {
    throw new BppError("itemCode 값이 올바르지 않습니다.", 400);
  }

  const date = await findLatestDate(itemCode);
  if (!date) {
    return { itemCode, itemName: null, date: null, totalCount: 0, rows: [] };
  }

  const result = await callBpp("getPriceInfo", {
    itemCode,
    startDate: date,
    endDate: date,
    pageNo: 1,
    numOfRows: PRICE_ROWS_PER_REQUEST,
  });

  return {
    itemCode,
    itemName: result.itemName,
    date: `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6)}`,
    totalCount: result.totalCount,
    rows: result.items.map((item) => ({
      productId: item.pi,
      name: item.pn,
      price: Number(item.sp),
      discountPrice: Number(item.dp),
      date: item.sd,
    })),
  };
}

async function toResponse(work) {
  try {
    return { status: 200, body: await work() };
  } catch (error) {
    if (error instanceof BppError) {
      return { status: error.status, body: { error: error.message } };
    }
    console.error(error);
    return { status: 500, body: { error: "서버에서 가격 정보를 처리하지 못했습니다." } };
  }
}

export const handleItemsRequest = () => toResponse(async () => ({ items: await getPriceItemList() }));

export const handlePricesRequest = (searchParams) => toResponse(() => getLatestPrices(searchParams.get("itemCode")));

export function sendJson(res, { status, body }) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", status === 200 ? "public, s-maxage=3600, stale-while-revalidate=86400" : "no-store");
  res.end(JSON.stringify(body));
}