# SortWave — 단계별 정렬 시각화 프로젝트

> 오픈소스 스튜디오 팀 프로젝트 · Top 3 (22100070 김경동, 22100310 박진수, 22000640 장현우)

- **배포 URL:** https://oss-team-project-sort-wave-5qzx.vercel.app
- **팀 Repository:** https://github.com/OSS-Top3/OSS_TeamProject_SortWave
- **원본 오픈소스:** [shabh2412/sorting-visualizer](https://github.com/shabh2412/sorting-visualizer) (MIT License)
- 원본 프로젝트의 README는 [README_original.md](README_original.md)에 저장

## 1. 프로젝트 소개

SortWave는 React로 만든 정렬 알고리즘 시각화 오픈소스입니다. 원본은 랜덤 숫자 배열이 끝까지 자동으로 정렬되는 애니메이션만 제공해서, 어떤 값을 왜 비교하고 바꾸는지 따라가기 어려웠습니다.

이 프로젝트는 원본을 바탕으로 두 가지를 개선했습니다.

1. **실제 데이터:** 의미 없는 랜덤 숫자 대신 공공데이터포털의 온라인 쇼핑몰 상품 가격을 불러와 정렬합니다. 정렬 결과가 "가격 순위"로 읽힙니다.
2. **단계별 학습:** 정렬 과정을 한 단계씩 앞뒤로 넘겨 보면서 단계 설명과 실행 중인 코드 줄을 함께 확인할 수 있습니다.

## 2. 주요 기능 및 차별성

| 구분 | 기능 | 설명 |
|---|---|---|
| F1 (기존 유지) | 정렬 알고리즘 시각화 | Bubble, Selection, Insertion, Quick, Merge, Counting Sort 6종 자동 정렬, 배열 길이(5~100)와 속도 조절, 스톱워치, 알고리즘 상세 정보 |
| F2 (신규) | 실제 상품 가격 데이터 | 품목 선택 → 최신 기준일 자동 탐색 → 가격 목록 불러오기, 상품명 정리와 같은 가격 제거, 로딩·오류·다시 시도 처리 |
| F3-1 (신규) | 단계별 재생 | 6종 모두 Previous / Play / Pause / Next, 진행 바와 단계 번호, 마지막 단계에서 자동 정지 |
| F3-2 (신규) | 단계 설명과 코드 강조 | 단계마다 한국어 설명 메시지, 오른쪽 코드 패널에서 실행 중인 코드 줄 강조, 막대 색 구분(현재·비교·확정) |
| UI/UX (개선) | 레이아웃 | 상단 알고리즘 탭바, Desktop 시각화/코드 2열 · Tablet/Mobile 1열 반응형 |

**원본과의 차이**

| 항목 | 원본 | 이 프로젝트 |
|---|---|---|
| 데이터 | 랜덤 숫자 | 실제 상품 가격 + 상품명 (막대와 함께 이동) |
| 진행 방식 | 끝까지 자동 재생 | 한 단계씩 앞뒤 이동, 재생/정지 |
| 원리 설명 | 막대 움직임만 표시 | 단계 설명 메시지 + 코드 줄 강조 + 색 구분 |
| 백엔드 | 없음 | Vercel 서버리스 함수로 Open API 중계 (인증키 숨김) |

## 3. 사용 기술 및 CSS Framework

| 분류 | 기술 |
|---|---|
| Frontend | React 18, Vite 5, React Router 6, prop-types, react-icons |
| CSS Framework | Tailwind CSS 3, daisyUI 4 (tabs, range, modal, alert, loading 등) |
| HTTP | Axios (브라우저 → `/api/*`, 서버 함수 → data.go.kr) |
| Backend | Vercel Serverless Functions (`api/`) |
| Open API | [국가데이터처 온라인 수집 가격 정보](https://www.data.go.kr/data/15080757/openapi.do) (XML 응답) |
| 배포 | Vercel (main 병합 시 자동 배포) |

## 4. 설치 및 실행 방법

### 요구 사항

- Node.js, npm
- 공공데이터포털에서 발급받은 인증키 (F2 가격 데이터 기능에 필요)

### 실행

```sh
git clone https://github.com/OSS-Top3/OSS_TeamProject_SortWave.git
cd OSS_TeamProject_SortWave
npm install
cp .env.example .env.local   # .env.local에 DATA_GO_KR_KEY 값을 입력
npm run dev
```

### API 경로

| 경로 | 설명 |
|---|---|
| `GET /api/items` | 품목 코드/이름 목록 |
| `GET /api/prices?itemCode=A01110` | 데이터가 있는 가장 최근 날짜의 가격 목록 |

## 5. 원본 오픈소스 URL 및 License

- 원본: https://github.com/shabh2412/sorting-visualizer
- License: MIT.
- 원본 README: [README_original.md](README_original.md)

## 6. Vercel 배포 URL

- https://oss-team-project-sort-wave-5qzx.vercel.app

## 7. 팀원별 담당 기능

| 팀원 | 담당 기능 | 주요 PR |
|---|---|---|
| 김경동 ((https://github.com/MossesTree)) | 단계 제어 UI와 막대 색상 시각화, 탭바·코드 패널 반응형 레이아웃과 코드 줄 강조, Open API 신청, Insertion·Counting Sort 단계 재생 | [#6](https://github.com/OSS-Top3/OSS_TeamProject_SortWave/pull/6), [#7](https://github.com/OSS-Top3/OSS_TeamProject_SortWave/pull/7), [#12](https://github.com/OSS-Top3/OSS_TeamProject_SortWave/pull/12) |
| 박진수 ((https://github.com/jisnoopdogg)) | 단계별 재생 훅(`useStepPlayback`), 상품 가격 Open API 연동(서버리스 함수, 상품명 정리), Selection·Merge Sort 단계 재생 | [#4](https://github.com/OSS-Top3/OSS_TeamProject_SortWave/pull/4), [#9](https://github.com/OSS-Top3/OSS_TeamProject_SortWave/pull/9), [#10](https://github.com/OSS-Top3/OSS_TeamProject_SortWave/pull/10), [#13](https://github.com/OSS-Top3/OSS_TeamProject_SortWave/pull/13) |
| 장현우 ((https://github.com/danielchang0918)) | Bubble Sort 단계 데이터 생성, 단계 재구성과 코드 표시 개선, Quick Sort 단계 재생 | [#3](https://github.com/OSS-Top3/OSS_TeamProject_SortWave/pull/3), [#5](https://github.com/OSS-Top3/OSS_TeamProject_SortWave/pull/5), [#8](https://github.com/OSS-Top3/OSS_TeamProject_SortWave/pull/8), [#11](https://github.com/OSS-Top3/OSS_TeamProject_SortWave/pull/11) |
