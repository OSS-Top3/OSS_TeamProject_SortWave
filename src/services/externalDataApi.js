import axios from "axios";

// 가격 정보 API를 브라우저에서 호출
// 브라우저는 data.go.kr을 직접 부르지 않고, 인증키를 가진 우리 서버 함수(/api/)를 부름

const apiClient = axios.create({
  baseURL: "/api",
  timeout: 20000,
});

function toFriendlyError(error) {
  if (axios.isCancel(error)) return error;
  if (error.response) {
    return new Error(error.response.data?.error || `데이터 요청이 실패했습니다. (HTTP ${error.response.status})`);
  }
  if (error.code === "ECONNABORTED") {
    return new Error("응답 시간이 초과되었습니다. 잠시 뒤 다시 시도해 주세요.");
  }
  return new Error("네트워크 오류로 데이터를 불러오지 못했습니다.");
}

export async function fetchPriceItemList(signal) {
  try {
    const response = await apiClient.get("/items", { signal });
    return response.data.items;
  } catch (error) {
    throw toFriendlyError(error);
  }
}

export async function fetchLatestPrices(itemCode, signal) {
  try {
    const response = await apiClient.get("/prices", { params: { itemCode }, signal });
    return response.data;
  } catch (error) {
    throw toFriendlyError(error);
  }
}

export const isRequestCanceled = (error) => axios.isCancel(error);
