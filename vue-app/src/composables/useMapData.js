/**
 * useMapData — 从 /data/ 目录加载遗址和行军路线数据
 * 部署后将数据文件放在 vue-app/public/data/ 目录即可，无需修改源码
 * 如请求失败则回退到内嵌数据（sites.js / marchRoute.js）
 */
import { ref } from 'vue'
import { SITES, TYPE_CONFIG } from '../data/sites'
import { MARCH_ROUTE, PHASES, HENAN_PREFECTURES, HENAN_CENTER } from '../data/marchRoute'

const sites = ref([...SITES])
const marchRoute = ref([...MARCH_ROUTE])

const loaded = ref(false)
const error = ref(null)

async function loadMapData() {
  if (loaded.value) return
  try {
    const [sitesRes, routeRes] = await Promise.all([
      fetch('/data/sites.json'),
      fetch('/data/march-route.json')
    ])
    if (sitesRes.ok) {
      const s = await sitesRes.json()
      if (Array.isArray(s) && s.length > 0) sites.value = s
    }
    if (routeRes.ok) {
      const r = await routeRes.json()
      if (Array.isArray(r) && r.length > 0) marchRoute.value = r
    }
    loaded.value = true
  } catch (e) {
    error.value = e
    // 回退到内嵌数据
    sites.value = [...SITES]
    marchRoute.value = [...MARCH_ROUTE]
    loaded.value = true
  }
}

export function useMapData() {
  return {
    sites,
    marchRoute,
    TYPE_CONFIG,
    PHASES,
    HENAN_PREFECTURES,
    HENAN_CENTER,
    loadMapData,
    error
  }
}
