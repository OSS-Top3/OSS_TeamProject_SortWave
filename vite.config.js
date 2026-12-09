import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { handleItemsRequest, handlePricesRequest, sendJson } from './api/_lib/bpp.js'

// 로컬 개발(npm run dev)에서도 배포 환경의 /api 함수와 같은 응답을 쓰도록 Vite 서버에 연결한다.
const API_ROUTES = {
  '/api/items': handleItemsRequest,
  '/api/prices': handlePricesRequest,
}

function devApiPlugin() {
  return {
    name: 'sortwave-dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, 'http://localhost')
        const route = API_ROUTES[url.pathname]
        if (!route) return next()
        sendJson(res, await route(url.searchParams))
      })
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // .env.local의 DATA_GO_KR_KEY를 서버(Node) 쪽에서만 읽는다.
  // VITE_ 접두사가 없으므로 브라우저 번들에는 들어가지 않는다.
  const env = loadEnv(mode, process.cwd(), '')
  if (env.DATA_GO_KR_KEY && !process.env.DATA_GO_KR_KEY) {
    process.env.DATA_GO_KR_KEY = env.DATA_GO_KR_KEY
  }

  return {
    plugins: [react(), devApiPlugin()],
  }
})
