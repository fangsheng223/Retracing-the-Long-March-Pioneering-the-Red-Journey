<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'
import { useI18n } from 'vue-i18n'
import { useMapData } from '../composables/useMapData'
import { useSearch } from '../composables/useSearch'
import { useUiStore } from '../stores/ui'

const { t, locale } = useI18n()
const { searchTerm } = useSearch()
const ui = useUiStore()
const chartRef = ref(null)
let mapChart = null
let ro = null

const emit = defineEmits(['selectSite', 'selectWaypoint'])

const activePhase = ref('all')
const activePrefecture = ref(null)
const cityGeoCache = {}

// 从 useMapData 获取（JSON 优先，内嵌兜底）
const { sites, marchRoute, TYPE_CONFIG, PHASES, HENAN_PREFECTURES, HENAN_CENTER, loadMapData } = useMapData()

// 统一所有地图点（SITES + 途经点），用于搜索过滤
const allMapItems = computed(() => {
  const siteItems = sites.value.map(site => ({
    ...site,
    _isWaypoint: false
  }))
  const waypointItems = marchRoute.value.map((m, idx) => ({
    id: `waypoint-${idx}`,
    name: m.name,
    city: m.prefecture,
    cityFull: `${m.prefecture}·${m.city}`,
    type: 'waypoint',
    summary: m.note,
    tags: [m.phaseName],
    visited: false,
    visitDate: null,
    routeData: m,
    _isWaypoint: true
  }))
  return [...siteItems, ...waypointItems]
})

// 搜索过滤后的统一数据
const filteredMapItems = computed(() => {
  const q = searchTerm.value.trim().toLowerCase()
  if (!q) return allMapItems.value
  return allMapItems.value.filter(item =>
    item.name.toLowerCase().includes(q) ||
    item.cityFull?.toLowerCase().includes(q) ||
    item.city?.toLowerCase().includes(q) ||
    item.summary?.toLowerCase().includes(q) ||
    item.tags.some(tag => tag.toLowerCase().includes(q))
  )
})

// 左侧城市列表：按地级市分组（遗址 + 途经点）
const filteredCities = computed(() => {
  const byCity = {}
  filteredMapItems.value.forEach(item => {
    const prefKey = Object.keys(HENAN_PREFECTURES).find(pk =>
      item.city.startsWith(pk) || (item.cityFull && item.cityFull.startsWith(pk))
    )
    const key = prefKey || item.city.replace(/[市县区·]+$/, '')
    if (!byCity[key]) byCity[key] = []
    byCity[key].push(item)
  })
  return byCity
})

// 右侧全部遗址：展示所有过滤后的地图点
const filteredAllItems = computed(() => filteredMapItems.value)

// 河南省视图下显示的全部路线点（受阶段 + 搜索过滤）
const fullRouteWaypoints = computed(() => {
  const q = searchTerm.value.trim().toLowerCase()
  let list = activePhase.value === 'all'
    ? marchRoute.value
    : marchRoute.value.filter(m => m.phase === activePhase.value)
  if (q) {
    list = list.filter(m =>
      m.name.toLowerCase().includes(q) ||
      m.city.toLowerCase().includes(q) ||
      m.note.toLowerCase().includes(q)
    )
  }
  return list
})

// 河南省视图下的路线段数据（按行军顺序连接）
const fullRouteLines = computed(() => {
  const lines = []
  const list = fullRouteWaypoints.value
  for (let i = 0; i < list.length - 1; i++) {
    lines.push({ coords: [[list[i].lng, list[i].lat], [list[i + 1].lng, list[i + 1].lat]] })
  }
  return lines
})

// 河南省视图下的途径点散点数据
const fullRoutePoints = computed(() =>
  fullRouteWaypoints.value.map(m => ({
    name: m.name,
    value: [m.lng, m.lat, m.phase],
    routeData: m
  }))
)

// 河南省视图下的核心遗址散点（仅 SITES，不含途经点）
const fullCoreSites = computed(() =>
  filteredMapItems.value
    .filter(item => !item._isWaypoint)
    .map(item => ({
      name: item.name,
      value: [item.lng, item.lat, item.type],
      siteData: { ...item }
    }))
)

// 当前地级市视图下的路线段
const cityRouteLines = computed(() => {
  if (!activePrefecture.value) return []
  const lines = []
  for (let i = 0; i < marchRoute.value.length - 1; i++) {
    if (marchRoute.value[i].prefecture === activePrefecture.value &&
        marchRoute.value[i + 1].prefecture === activePrefecture.value) {
      lines.push({ coords: [[marchRoute.value[i].lng, marchRoute.value[i].lat],
                             [marchRoute.value[i + 1].lng, marchRoute.value[i + 1].lat]] })
    }
  }
  return lines
})

// 当前地级市视图下的途径点（仅显示属于该市的）
const cityRoutePoints = computed(() => {
  if (!activePrefecture.value) return []
  return marchRoute.value
    .filter(m => m.prefecture === activePrefecture.value)
    .map(m => ({ name: m.name, value: [m.lng, m.lat, m.phase], routeData: m }))
})

// 当前地级市视图下的核心遗址
const cityCoreSites = computed(() => {
  if (!activePrefecture.value) return []
  return filteredMapItems.value
    .filter(item => !item._isWaypoint && item.city.startsWith(activePrefecture.value))
    .map(item => ({ name: item.name, value: [item.lng, item.lat, item.type], siteData: { ...item } }))
})

const buildHenanOption = () => {
  const phaseColors = { 'phase-1': '#FFD700', 'phase-2': '#FF6B6B', 'phase-3': '#FFA500' }
  return {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(26,26,26,0.96)',
      borderColor: '#D4A24C',
      borderWidth: 1,
      textStyle: { color: '#fff', fontSize: 13 },
      confine: true,
      extraCssText: 'max-width:240px;white-space:normal;word-break:break-all;box-shadow:0 4px 16px rgba(0,0,0,0.5);',
      formatter(params) {
        if (params.seriesType === 'lines') {
          return `<div style="padding:6px 8px;font-size:12px;">📍 长征路线段</div>`
        }
        if (params.seriesType === 'effectScatter') {
          const m = params.data.routeData
          return `<div style="padding:8px 10px;min-width:180px;">
            <div style="color:#FFD700;font-weight:700;font-size:13px;margin-bottom:4px;">📍 ${params.name}</div>
            <div style="font-size:11px;opacity:0.7;margin-bottom:4px;">${m.city} · ${m.phaseName}</div>
            <div style="font-size:12px;line-height:1.5;">${m.note}</div>
          </div>`
        }
        if (params.seriesType === 'scatter' && params.data.siteData) {
          const s = params.data.siteData
          const visitedBadge = s.visited
            ? `<div style="display:inline-block;padding:2px 8px;background:rgba(34,197,94,0.2);color:#4ade80;border:1px solid rgba(34,197,94,0.3);border-radius:999px;font-size:11px;font-weight:600;margin-top:4px;">✓ 已走访</div>`
            : `<div style="display:inline-block;padding:2px 8px;background:rgba(255,193,7,0.15);color:#fbbf24;border:1px solid rgba(255,193,7,0.3);border-radius:999px;font-size:11px;font-weight:600;margin-top:4px;">○ 未走访</div>`
          return `<div style="padding:8px 10px;min-width:180px;">
            <div style="color:#D4A24C;font-weight:700;font-size:14px;margin-bottom:4px;">★ ${s.name}</div>
            <div style="font-size:12px;opacity:0.7;margin-bottom:6px;">${s.city}</div>
            <div style="font-size:12px;line-height:1.5;margin-bottom:4px;">${s.summary}</div>
            ${visitedBadge}
          </div>`
        }
        if (params.name && params.seriesId === 'henanGeo') {
          const cnt = MARCH_ROUTE.filter(r => r.prefecture === params.name).length
          return `<div style="padding:6px 8px;">
            <div style="font-weight:700;color:#D4A24C;margin-bottom:4px;">${params.name}</div>
            <div style="font-size:12px;">${cnt > 0 ? cnt + ' 处途径遗址' : '暂无途径遗址'}</div>
            <div style="font-size:11px;opacity:0.7;margin-top:4px;">点击进入</div>
          </div>`
        }
        return ''
      }
    },
    geo: {
      id: 'henanGeo',
      map: 'henan',
      roam: true,
      zoom: 1.05,
      scaleLimit: { min: 0.6, max: 6 },
      layoutCenter: ['50%', '44%'],
      layoutSize: '90%',
      label: {
        show: true,
        color: 'rgba(255,255,255,0.85)',
        fontSize: 11,
        fontWeight: 500,
        textShadowColor: 'rgba(0,0,0,0.8)',
        textShadowBlur: 4
      },
      itemStyle: {
        areaColor: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [{ offset: 0, color: '#3a1a1a' }, { offset: 1, color: '#1a0a0a' }]
        },
        borderColor: 'rgba(212,162,76,0.4)',
        borderWidth: 1,
        shadowColor: 'rgba(200,16,46,0.3)',
        shadowBlur: 10
      },
      emphasis: {
        itemStyle: {
          areaColor: '#C8102E',
          borderColor: '#FFD700',
          borderWidth: 2,
          shadowBlur: 20,
          shadowColor: 'rgba(200,16,46,0.6)'
        },
        label: { show: true, color: '#FFD700', fontSize: 12, fontWeight: 700 }
      }
    },
    series: [
      {
        id: 'routeLines',
        name: '长征路线',
        type: 'lines',
        coordinateSystem: 'geo',
        data: fullRouteLines.value,
        lineStyle: {
          color: '#C8102E',
          width: 3,
          curveness: 0.2,
          opacity: 0.9
        },
        effect: {
          show: true,
          period: 6,
          trailLength: 0.5,
          color: '#FFD700',
          symbolSize: 6
        },
        zlevel: 3
      },
      {
        id: 'routePoints',
        name: '途径点',
        type: 'effectScatter',
        coordinateSystem: 'geo',
        data: fullRoutePoints.value,
        symbolSize: val => val[2] === 'phase-1' ? 14 : 12,
        showEffectOn: 'render',
        rippleEffect: { brushType: 'stroke', scale: 3 },
        itemStyle: {
          color: val => phaseColors[val[2]] || '#FFD700',
          shadowBlur: 8,
          shadowColor: '#FFD700'
        },
        label: {
          show: true,
          position: 'top',
          formatter: '{b}',
          color: '#FFD700',
          fontSize: 10,
          fontWeight: 600,
          textShadowColor: 'rgba(0,0,0,0.9)',
          textShadowBlur: 4,
          overflow: 'break',
          width: 110,
          backgroundColor: 'rgba(26,26,26,0.55)',
          borderColor: 'rgba(212,162,76,0.4)',
          borderWidth: 0,
          borderRadius: 2,
          padding: [2, 4]
        },
        zlevel: 4
      },
      {
        id: 'coreSites',
        name: '遗址',
        type: 'scatter',
        coordinateSystem: 'geo',
        data: fullCoreSites.value,
        symbolSize: 14,
        symbol: 'circle',
        itemStyle: {
          color: '#C8102E',
          borderColor: '#FFD700',
          borderWidth: 2,
          shadowBlur: 6,
          shadowColor: '#FFD700'
        },
        label: {
          show: true,
          position: 'top',
          formatter: '{b}',
          color: '#FFD700',
          fontSize: 10,
          fontWeight: 600,
          textShadowColor: 'rgba(0,0,0,0.9)',
          textShadowBlur: 4,
          overflow: 'truncate',
          width: 100
        },
        emphasis: { scale: 1.4 },
        zlevel: 2
      }
    ]
  }
}

const buildCityOption = (prefName) => {
  const pref = HENAN_PREFECTURES[prefName]
  const phaseColors = { 'phase-1': '#FFD700', 'phase-2': '#FF6B6B', 'phase-3': '#FFA500' }
  return {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(26,26,26,0.96)',
      borderColor: '#D4A24C',
      borderWidth: 1,
      textStyle: { color: '#fff', fontSize: 13 },
      confine: true,
      extraCssText: 'max-width:240px;white-space:normal;word-break:break-all;box-shadow:0 4px 16px rgba(0,0,0,0.5);',
      formatter(params) {
        if (params.seriesType === 'lines') return `<div style="padding:6px 8px;font-size:12px;">📍 长征路线段</div>`
        if (params.seriesType === 'effectScatter') {
          const m = params.data.routeData
          return `<div style="padding:8px 10px;min-width:180px;">
            <div style="color:#FFD700;font-weight:700;font-size:13px;margin-bottom:4px;">${params.name}</div>
            <div style="font-size:11px;opacity:0.7;margin-bottom:4px;">${m.city} · ${m.phaseName}</div>
            <div style="font-size:12px;line-height:1.5;">${m.note}</div>
          </div>`
        }
        if (params.seriesType === 'scatter' && params.data.siteData) {
          const s = params.data.siteData
          return `<div style="padding:8px 10px;min-width:180px;">
            <div style="color:#D4A24C;font-weight:700;font-size:14px;margin-bottom:6px;">${s.name}</div>
            <div style="font-size:12px;opacity:0.7;margin-bottom:6px;">${s.city}</div>
            <div style="font-size:12px;line-height:1.5;">${s.summary}</div>
          </div>`
        }
        return ''
      }
    },
    geo: {
      map: prefName,
      roam: true,
      zoom: 1.2,
      scaleLimit: { min: 0.6, max: 6 },
      layoutCenter: ['50%', '47%'],
      layoutSize: '86%',
      label: {
        show: true,
        color: 'rgba(255,255,255,0.7)',
        fontSize: 11
      },
      itemStyle: {
        areaColor: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [{ offset: 0, color: '#3a1a1a' }, { offset: 1, color: '#1a0a0a' }]
        },
        borderColor: 'rgba(212,162,76,0.4)',
        borderWidth: 1
      },
      emphasis: {
        itemStyle: { areaColor: '#C8102E', borderColor: '#FFD700', borderWidth: 2 },
        label: { color: '#FFD700', fontSize: 13, fontWeight: 700 }
      }
    },
    series: [
      {
        name: '长征路线',
        type: 'lines',
        coordinateSystem: 'geo',
        data: cityRouteLines.value,
        lineStyle: { color: '#C8102E', width: 3, curveness: 0.15, opacity: 0.9 },
        effect: { show: true, period: 6, trailLength: 0.5, color: '#FFD700', symbolSize: 6 },
        zlevel: 3
      },
      {
        name: '途径点',
        type: 'effectScatter',
        coordinateSystem: 'geo',
        data: cityRoutePoints.value,
        symbolSize: 14,
        showEffectOn: 'render',
        rippleEffect: { brushType: 'stroke', scale: 3 },
        itemStyle: {
          color: val => phaseColors[val[2]] || '#FFD700',
          shadowBlur: 8,
          shadowColor: '#FFD700'
        },
        label: {
          show: true,
          position: 'top',
          formatter: '{b}',
          color: '#FFD700',
          fontSize: 10,
          fontWeight: 600,
          textShadowColor: 'rgba(0,0,0,0.9)',
          textShadowBlur: 4,
          overflow: 'break',
          width: 110,
          backgroundColor: 'rgba(26,26,26,0.55)',
          padding: [2, 4]
        },
        zlevel: 4
      },
      {
        name: '遗址',
        type: 'scatter',
        coordinateSystem: 'geo',
        data: cityCoreSites.value,
        symbolSize: 14,
        symbol: 'circle',
        itemStyle: {
          color: '#C8102E',
          borderColor: '#FFD700',
          borderWidth: 2,
          shadowBlur: 6,
          shadowColor: '#FFD700'
        },
        label: {
          show: true,
          position: 'top',
          formatter: '{b}',
          color: '#FFD700',
          fontSize: 10,
          fontWeight: 600,
          textShadowColor: 'rgba(0,0,0,0.9)',
          textShadowBlur: 4,
          overflow: 'truncate',
          width: 100
        },
        zlevel: 2
      }
    ]
  }
}

let mapInited = false
let mapInitPending = false

const showMapMsg = (text, isError = false) => {
  const el = chartRef.value
  if (!el) return
  // 只在还没 init 成功时覆盖
  if (mapInited) return
  el.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;min-height:480px;color:${isError?'#ff8080':'rgba(255,255,255,0.6)'};gap:10px;padding:24px;text-align:center;">
    <div style="font-size:40px;">${isError?'⚠️':'🗺️'}</div>
    <div style="font-size:15px;font-weight:600;">${text}</div>
    <div style="font-size:12px;opacity:0.6;">地图组件将在数据到达后自动渲染</div>
  </div>`
}

const tryInitMap = async () => {
  if (mapInited || mapInitPending) return
  if (!chartRef.value) return
  const el = chartRef.value

  // 主动给容器设定兜底尺寸
  if (el.clientHeight < 200) el.style.height = '720px'
  if (el.clientWidth < 200) el.style.width = '100%'

  // 即使尺寸不够，也用显式 width/height 强制 init，避开 drawImage(0x0) 错误
  const initW = Math.max(el.clientWidth || 720, 720)
  const initH = Math.max(el.clientHeight || 720, 720)

  mapInitPending = true
  try {
    await loadMapData()

    let mapChartInstance = null
    try {
      mapChartInstance = echarts.init(el, null, { width: initW, height: initH })
    } catch (e) {
      console.warn('[RedAtlasMap] ECharts init failed:', e)
      showMapMsg('ECharts 初始化失败：' + (e && e.message ? e.message : e), true)
      return
    }

    // 加载河南省地图数据
    let henanJson = null
    try {
      const res = await fetch('https://geo.datav.aliyun.com/areas_v3/bound/410000_full.json', { cache: 'force-cache' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      henanJson = await res.json()
      echarts.registerMap('henan', henanJson)
    } catch (e) {
      console.warn('[RedAtlasMap] datav.aliyun.com 不可达,尝试备用源', e)
      // 备用：DataV GitHub 镜像
      try {
        const r2 = await fetch('https://geo.datav.aliyun.com/areas_v3/bound/410000_full.json', { mode: 'cors' })
        if (r2.ok) {
          henanJson = await r2.json()
          echarts.registerMap('henan', henanJson)
        } else {
          throw new Error('备用源也失败 HTTP ' + r2.status)
        }
      } catch (e2) {
        showMapMsg('地图数据源不可达（请检查网络/科学上网）', true)
        return
      }
    }

    mapChartInstance.setOption(buildHenanOption())

    mapChartInstance.on('click', params => {
      if (!params || !params.data) return
      if (params.seriesType === 'scatter' && params.data.siteData) {
        emit('selectSite', params.data.siteData)
      } else if (params.seriesType === 'effectScatter' && params.data.routeData) {
        ui.showRoute(params.data.routeData)
      }
    })

    mapChartInstance.on('click', { geoIndex: 0 }, async params => {
      if (!params || !params.name || activePrefecture.value) return
      const prefName = Object.keys(HENAN_PREFECTURES).find(k => params.name.includes(k)) || params.name
      if (HENAN_PREFECTURES[prefName]) await zoomToPrefecture(prefName)
    })

    mapChart = mapChartInstance
    mapInited = true
  } finally {
    mapInitPending = false
  }
}

onMounted(async () => {
  // 等两帧让 Vue 完成首次 paint + 样式计算
  await new Promise(r => requestAnimationFrame(r))
  await new Promise(r => requestAnimationFrame(r))

  // 如果此时容器还没有尺寸，强制兜底
  if (chartRef.value && chartRef.value.clientHeight < 200) {
    chartRef.value.style.height = '720px'
    chartRef.value.style.minHeight = '720px'
  }

  // 1. ResizeObserver：尺寸变化时 init 或 resize
  ro = new ResizeObserver(() => {
    if (mapChart) {
      try { mapChart.resize() } catch (e) { /* swallow */ }
    } else if (chartRef.value) {
      tryInitMap()
    }
  })
  if (chartRef.value) ro.observe(chartRef.value)

  // 2. IntersectionObserver：可见后尝试
  if ('IntersectionObserver' in window && chartRef.value) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting) {
          tryInitMap()
          io.disconnect()
          break
        }
      }
    }, { threshold: 0.02 })
    io.observe(chartRef.value)
  } else {
    // 不支持 IO 直接尝试
    tryInitMap()
  }

  // 3. 兜底定时器
  setTimeout(() => tryInitMap(), 1500)
})

onUnmounted(() => {
  if (ro) ro.disconnect()
  if (mapChart) {
    try { mapChart.dispose() } catch (e) { /* swallow */ }
    mapChart = null
  }
  mapInited = false
})

const zoomToPrefecture = async (prefName) => {
  if (!mapChart) return
  const adcode = HENAN_PREFECTURES[prefName]?.adcode
  if (!adcode) return
  if (!cityGeoCache[adcode]) {
    try {
      cityGeoCache[adcode] = await fetch(`https://geo.datav.aliyun.com/areas_v3/bound/${adcode}_full.json`).then(r => r.json())
    } catch (e) {
      return
    }
  }
  echarts.registerMap(prefName, cityGeoCache[adcode])
  activePrefecture.value = prefName
  mapChart.setOption(buildCityOption(prefName), true)
}

const resetToHenan = () => {
  if (!mapChart) return
  activePrefecture.value = null
  mapChart.setOption(buildHenanOption(), true)
}

const setPhase = (phaseId) => {
  activePhase.value = phaseId
  if (mapChart && !activePrefecture.value) {
    mapChart.setOption(buildHenanOption(), true)
  }
}

watch(searchTerm, () => {
  if (!mapChart) return
  if (!activePrefecture.value) {
    mapChart.setOption(buildHenanOption(), true)
  }
})

watch(activePhase, () => {
  if (!mapChart) return
  if (!activePrefecture.value) {
    mapChart.setOption(buildHenanOption(), true)
  }
})

const handleCityClick = async (cityName) => {
  const prefKey = Object.keys(HENAN_PREFECTURES).find(k => cityName.startsWith(k))
  if (prefKey) {
    await zoomToPrefecture(prefKey)
  }
}

const handleSiteClick = (site) => emit('selectSite', site)

const isActiveCity = (cityName) => {
  if (!activePrefecture.value) return false
  return cityName.startsWith(activePrefecture.value)
}
</script>

<template>
  <section class="map-section" id="map">
    <div class="container">
      <div class="sec-header">
        <div class="sec-tag">{{ t('sections.redAtlasTag') }}</div>
        <h2 class="sec-title"><span class="sec-title-deco">{{ t('sections.redAtlasTitle') }}</span></h2>
        <p class="sec-sub">{{ t('sections.redAtlasSub') }}</p>
      </div>

      <div class="map-phase-chips">
        <button
          v-for="phase in PHASES"
          :key="phase.id"
          :class="['map-phase-chip', { active: activePhase === phase.id }]"
          @click="setPhase(phase.id)"
        >
          {{ locale === 'en-US' ? phase.nameEn : phase.name }}
        </button>
      </div>

      <div class="map-wrap">
        <aside class="map-side">
          <div class="map-side-title">{{ t('map.cityCol') }}</div>
          <div
            v-for="(sites, city) in filteredCities"
            :key="city"
            :class="['map-city', { active: isActiveCity(city) }]"
            @click="handleCityClick(city)"
          >
            <div class="map-city-name">{{ city }}</div>
            <div class="map-city-meta">
              <span>{{ sites.length }}{{ t('map.countSuffix') }}</span>
              <span>{{ sites.filter(s => s.visited).length }}{{ t('map.visitedSuffix') }}</span>
            </div>
          </div>
        </aside>

        <div class="map-main">
          <!-- 顶部右侧：面包屑 + 返回按钮（错开布局，避免重叠） -->
          <div class="map-breadcrumb-bar">
            <div class="map-breadcrumb">
              <span>中国</span>
              <span class="sep">/</span>
              <span class="current">{{ activePrefecture || t('map.breadcrumb') }}</span>
            </div>
            <button v-if="activePrefecture" class="map-back-btn" @click="resetToHenan">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
              {{ t('map.back') }}
            </button>
          </div>

          <div ref="chartRef" class="map-chart"></div>

          <div class="map-legend">
            <div class="map-legend-item" v-for="(cfg, key) in TYPE_CONFIG" :key="key">
              <span class="map-legend-dot" :style="{background: cfg.color}"></span>
              {{ cfg.name }}
            </div>
            <div class="map-legend-item">
              <span class="map-legend-dot legend-dot-route"></span>
              <span class="legend-line">━</span>
              {{ locale === 'en-US' ? 'Long March Route' : '长征路线' }}
            </div>
            <div class="map-legend-item">
              <span class="map-legend-dot" style="background:#FFD700;"></span>
              {{ locale === 'en-US' ? 'Waypoint' : '途经点' }}
            </div>
          </div>
        </div>

        <aside class="map-side">
          <div class="map-side-title">{{ t('map.siteCol') }}（{{ filteredAllItems.length }}）</div>
          <div
            v-for="item in filteredAllItems"
            :key="item.id"
            class="map-city"
            :style="{
              borderLeft: `3px solid ${item._isWaypoint ? '#FFD700' : TYPE_CONFIG[item.type].color}`,
              cursor: 'pointer'
            }"
            @click="item._isWaypoint ? emit('selectWaypoint', item) : handleSiteClick(item)"
          >
            <div class="map-city-name" style="display:flex;align-items:center;gap:6px;">
              <span :style="{color: item._isWaypoint ? '#FFD700' : TYPE_CONFIG[item.type].color}">
                {{ item._isWaypoint ? '📍' : (TYPE_CONFIG[item.type].icon || '🏛') }}
              </span>
              <span>{{ item.name }}</span>
            </div>
            <div class="map-city-meta">
              <span>{{ item._isWaypoint ? (item.tags[0] || '途经点') : (TYPE_CONFIG[item.type].name || '遗址') }}</span>
              <span v-if="!item._isWaypoint">
                {{ item.visited ? '✓ ' + (locale === 'en-US' ? 'visited' : '已访') : '○ ' + (locale === 'en-US' ? 'unvisited' : '未访') }}
              </span>
              <span v-else>📍 {{ locale === 'en-US' ? 'waypoint' : '行军点' }}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </section>
</template>

<style scoped>
.map-main { position: relative; }
</style>