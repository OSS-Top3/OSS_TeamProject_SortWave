# SortWave

SortWave is a simple and interactive sorting visualizer built with React and daisyUI. It allows users to visualize various sorting algorithms, including Bubble Sort, Selection Sort, Insertion Sort, Quick Sort, Merge Sort, and Counting Sort.

## Features

- Visualize multiple sorting algorithms.
- Adjustable array size and sorting speed.
- Interactive and user-friendly interface.
- Real-time display of the array being sorted.

## Algorithms Visualized

- Bubble Sort
- Selection Sort
- Insertion Sort
- Quick Sort
- Merge Sort
- Counting Sort

## Algo to be added

- Radix Sort

## Technologies Used

- React: A JavaScript library for building user interfaces.
- daisyUI: A Tailwind CSS component library for designing the UI.
- Tailwind CSS: A utility-first CSS framework for rapid UI development.

## Live Demo

Check out the live demo of the project at [SortWave](https://sortwave.rishabhpanesar.com/).

## Getting Started

Follow these instructions to set up and run the project locally.

### Prerequisites

- Node.js and npm installed on your machine.

### Installation

1. Clone the repository:

   ```sh
   git clone https://github.com/shabh2412/sorting-visualizer.git
   ```

2. Navigate to the project directory:

   ```sh
   cd sorting-visualizer
   ```

3. Install the dependencies:
   ```sh
   npm install
   ```

### Running the Project

1. Start the development server:

   ```sh
   npm run dev
   ```

2. Open your browser and navigate to `http://localhost:5173` to see the application in action.

## 실제 상품 가격 데이터 (F2)

랜덤 숫자 대신 [통계청 온라인 수집 가격 정보 Open API](https://www.data.go.kr/data/15080757/openapi.do)의 실제 상품 가격으로 정렬 배열을 만듭니다. 화면의 그래프와 데이터 목록에는 상품명과 가격이 함께 표시됩니다.

- 사용 기능: `getPriceItemList`(품목 목록), `getPriceInfo`(품목별 가격)
- 정렬 기준: 판매가 `sp` → 항목 `value`, 상품명 `pn` → 항목 `label`
- API 응답은 XML이므로 서버 함수에서 JSON으로 변환합니다. 인증키는 브라우저에 노출되지 않습니다.
- HTTP 요청은 Axios로 보냅니다(브라우저 → `/api/*`, 서버 함수 → data.go.kr).

| 경로 | 설명 |
|---|---|
| `GET /api/items` | 품목 코드/이름 목록 |
| `GET /api/prices?itemCode=A01110` | 데이터가 있는 가장 최근 날짜의 가격 목록 (D-2일부터 최대 21일 전까지 탐색) |

### 환경 변수

| 이름 | 설명 |
|---|---|
| `DATA_GO_KR_KEY` | data.go.kr에서 발급받은 일반 인증키(Decoding) |

- **로컬:** `.env.example`을 `.env.local`로 복사하고 키를 넣은 뒤 `npm run dev`를 실행합니다. Vite 개발 서버가 `/api/*` 요청을 처리합니다.
- **Vercel:** Project Settings → Environment Variables에 `DATA_GO_KR_KEY`를 Production과 Preview 모두 추가합니다. `api/` 폴더의 함수가 배포 환경에서 같은 역할을 합니다.
- 키는 코드, README, 보고서, 스크린샷에 넣지 않습니다.

API를 불러오지 못하면 오류 안내와 "다시 시도" 버튼이 표시되고, 기존 배열(처음에는 랜덤 숫자)은 그대로 사용할 수 있습니다.

## Usage

1. Adjust the array size using the slider.
2. Set the sorting speed using the speed control.
3. Select a sorting algorithm by clicking the corresponding button.
4. Watch the array being sorted in real-time!

## Project Structure

```
sorting-visualizer/
├── public/
├── src/
│   ├── components/
│   │   ├── ArrayLength.jsx
│   │   ├── ArrayVisualizer.jsx
│   │   ├── HeroSection.jsx
│   │   └── Navbar.jsx
│   │   ├── SortButton.jsx
│   │   ├── SortSpeed.jsx
│   │   ├── ThemeController.jsx
│   ├── context/
│   │   └── ThemeContext.js
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   ├── main.jsx
├── .eslintrc.cjs
├── .gitignore
├── LICENSE
├── package-lock.json
├── package.json
└── postcss.config.js
├── README.md
└── tailwind.config.js
└── vite.config.js
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request or open an issue for any bugs or feature requests.

### Steps to Contribute

1. Fork the repository.
2. Create a new branch (`git checkout -b feature/your-feature-name`).
3. Commit your changes (`git commit -m 'Add some feature'`).
4. Push to the branch (`git push origin feature/your-feature-name`).
5. Open a Pull Request.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Acknowledgements

- [React](https://react.dev/)
- [daisyUI](https://daisyui.com/)
- [Tailwind CSS](https://tailwindcss.com/)

---
