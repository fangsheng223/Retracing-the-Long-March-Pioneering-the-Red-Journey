<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUiStore } from '../stores/ui'
import { TYPE_CONFIG } from '../data/sites'
import { useMapData } from '../composables/useMapData'

// 途经点 route 类型不在 TYPE_CONFIG 里，单独兜底（避免渲染时 .color undefined）
const ROUTE_TYPE_FALLBACK = {
  waypoint: { name: '途经点', color: '#6B7280', icon: '•' },
  departure: { name: '长征出发', color: '#D4A24C', icon: '★' },
  keyBattle: { name: '关键战役', color: '#C8102E', icon: '⚔' },
  exitPoint: { name: '入陕出口', color: '#1F4068', icon: '⛰' }
}

const ui = useUiStore()
const { sites, marchRoute } = useMapData()
const filter = ref('all')

// 全部数据：遗址卡片 + 长征途经点位（统一为同一种卡片结构）
const allItems = computed(() => {
  const siteCards = sites.value.map(s => ({
    kind: 'site',
    id: s.id,
    name: s.name,
    city: s.city,
    summary: s.summary,
    type: s.type,
    visited: !!s.visited,
    phase: s.phase || '',
    raw: s
  }))
  const routeCards = (marchRoute.value || []).map(r => ({
    kind: 'route',
    id: 'route-' + r.seq,
    name: r.name,
    city: r.city,
    summary: r.note || '',
    type: r.exitPoint ? 'exitPoint' : (r.departure ? 'departure' : (r.keyBattle ? 'keyBattle' : 'waypoint')),
    visited: false,
    phase: r.phase,
    raw: r
  }))
  return [...siteCards, ...routeCards]
})

const filteredItems = computed(() => {
  if (filter.value === 'all') return allItems.value
  return allItems.value.filter(s => s.type === filter.value)
})

const onSelectItem = (item) => {
  if (item.kind === 'site') {
    ui.showSite(item.raw)
  } else {
    ui.showRoute(item.raw)
  }
}

const setFilter = (key) => { filter.value = key }

// 站点类型统计
const stats = computed(() => {
  const total = allItems.value.length
  const cities = new Set(allItems.value.map(i => i.city).filter(Boolean))
  return { total, cities: cities.size }
})
</script>

<template>
  <section class="placeholder-hero">
    <div class="container">
      <div class="hero-badge">
        <span class="hero-badge-dot"></span>
        <span>RED ATLAS · 数字地图</span>
      </div>
      <h1 style="color:#fff;font-size:48px;margin:20px 0;">红色图谱</h1>
      <p style="color:var(--gold-light);font-size:16px;letter-spacing:4px;">河南省 · 红25军长征重要遗址</p>
      <p style="margin-top:14px;color:rgba(255,255,255,0.55);font-size:13px;">{{ stats.total }} 个点位 · 覆盖 {{ stats.cities }} 个地市 · 与地图数据同步</p>
    </div>
  </section>

  <section class="placeholder-body">
    <div class="container">
      <div style="display:flex;gap:12px;justify-content:center;margin-bottom:40px;flex-wrap:wrap;">
        <button @click="setFilter('all')" :class="['btn', filter === 'all' ? 'btn-primary' : 'btn-outline']" style="padding:8px 20px;font-size:13px;">全部 · {{ allItems.length }}</button>
        <button
          v-for="(cfg, key) in TYPE_CONFIG"
          :key="key"
          @click="setFilter(key)"
          :class="['btn', filter === key ? 'btn-primary' : 'btn-outline']"
          style="padding:8px 20px;font-size:13px;"
        >
          <span :style="{color: filter === key ? '#fff' : cfg.color}">{{ cfg.icon }}</span>
          {{ cfg.name }}
        </button>
        <button @click="setFilter('waypoint')" :class="['btn', filter === 'waypoint' ? 'btn-primary' : 'btn-outline']" style="padding:8px 20px;font-size:13px;">沿途点</button>
        <button @click="setFilter('exitPoint')" :class="['btn', filter === 'exitPoint' ? 'btn-primary' : 'btn-outline']" style="padding:8px 20px;font-size:13px;">入陕出口</button>
      </div>

      <div v-if="filteredItems.length === 0" style="text-align:center;padding:60px 0;color:var(--gray-500);">
        <div style="font-size:48px;opacity:0.4;">📭</div>
        <p>暂无该分类下的点位数据</p>
      </div>

      <div v-else style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px;">
        <div
          v-for="item in filteredItems"
          :key="item.id"
          @click="onSelectItem(item)"
          style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:var(--shadow-sm);cursor:pointer;transition:all 0.3s;border:1px solid var(--gray-100);"
          @mouseover="(e) => { e.currentTarget.style.transform='translateY(-6px)'; e.currentTarget.style.boxShadow='var(--shadow-md)' }"
          @mouseleave="(e) => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='var(--shadow-sm)' }"
        >
          <div :style="{height: '160px', background: `linear-gradient(135deg, ${(TYPE_CONFIG[item.type] || ROUTE_TYPE_FALLBACK[item.type] || ROUTE_TYPE_FALLBACK.waypoint).color}, #1a1a1a)`, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center'}">
            <div style="font-size:60px;opacity:0.4;color:#FFD700;">{{ (TYPE_CONFIG[item.type] || ROUTE_TYPE_FALLBACK[item.type] || ROUTE_TYPE_FALLBACK.waypoint).icon }}</div>
            <div :style="{position:'absolute',top:'12px',left:'12px',padding:'4px 12px',background: (TYPE_CONFIG[item.type] || ROUTE_TYPE_FALLBACK[item.type] || ROUTE_TYPE_FALLBACK.waypoint).color, color:'#fff',borderRadius:'4px',fontSize:'11px',fontWeight:600}">
              {{ (TYPE_CONFIG[item.type] || ROUTE_TYPE_FALLBACK[item.type] || ROUTE_TYPE_FALLBACK.waypoint).name }}
            </div>
            <div v-if="item.kind === 'route'" style="position:absolute;top:12px;right:12px;background:rgba(0,0,0,0.6);color:#FFD700;padding:4px 10px;border-radius:4px;font-size:11px;font-weight:600;">途经点</div>
            <div v-else-if="item.visited" style="position:absolute;top:12px;right:12px;background:var(--success);color:#fff;padding:4px 10px;border-radius:4px;font-size:11px;">✓ 已访</div>
          </div>
          <div style="padding:20px;">
            <div style="font-size:12px;color:var(--gray-500);margin-bottom:6px;">📍 {{ item.city }}</div>
            <h3 style="font-size:20px;margin-bottom:10px;color:var(--ink-black);font-family:var(--font-serif);">★ {{ item.name }}</h3>
            <p style="font-size:13px;color:var(--gray-700);line-height:1.6;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;">{{ item.summary || '——' }}</p>
            <div style="margin-top:14px;padding-top:14px;border-top:1px solid var(--gray-100);font-size:12px;color:var(--red-primary);font-weight:600;">
              {{ item.kind === 'route' ? '查看长征路线 →' : '点击查看详情 →' }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
