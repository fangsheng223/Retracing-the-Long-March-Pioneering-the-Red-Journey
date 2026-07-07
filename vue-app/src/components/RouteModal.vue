<script setup>
import { computed } from 'vue'
import { useUiStore } from '../stores/ui'
import { useI18n } from 'vue-i18n'

const ui = useUiStore()
const { t, locale } = useI18n()
const route = computed(() => ui.currentRoute)
const close = () => ui.closeRoute()

const phaseBadge = computed(() => {
  if (!route.value) return null
  const colors = {
    'phase-1': '#FFD700',
    'phase-2': '#FF6B6B',
    'phase-3': '#FFA500'
  }
  return {
    name: route.value.phaseName,
    color: colors[route.value.phase] || '#FFD700'
  }
})
</script>

<template>
  <Teleport to="body">
    <div v-if="ui.routeModalVisible" class="modal-overlay" @click.self="close">
      <div class="modal-box route-modal" v-if="route">
        <div class="modal-header route-modal-header" :style="{background: `linear-gradient(135deg, #8B0000, #2a0a0a 60%, #1a0505)`}">
          <button class="modal-close" @click="close">×</button>

          <div class="route-modal-seq">第 {{ route.seq }} 站 · STOP {{ route.seq }}</div>
          <div class="route-modal-title">📍 {{ route.name }}</div>
          <div class="route-modal-city" v-if="route.city">
            <span class="route-pin">📍</span>
            <span>{{ route.city }} · {{ route.prefecture }}</span>
          </div>

          <div v-if="phaseBadge" class="route-phase-badge" :style="{borderColor: phaseBadge.color, color: phaseBadge.color, background: 'rgba(0,0,0,0.35)'}">
            <span class="dot" :style="{background: phaseBadge.color}"></span>
            {{ phaseBadge.name }}
          </div>

          <div class="route-badges">
            <span v-if="route.department || route.departure" class="route-badge departure">
              🚩 {{ t('map.flagDeparture') || '出发地' }}
            </span>
            <span v-if="route.keyBattle" class="route-badge battle">
              ⚔ {{ t('map.flagBattle') || '关键战役' }}
            </span>
            <span v-if="route.exitPoint" class="route-badge exit">
              🏁 {{ t('map.flagExit') || '出陕关口' }}
            </span>
          </div>
        </div>

        <div class="modal-body">
          <div class="route-section-title">行军档案 · MARCHING DOSSIER</div>
          <p class="route-note">{{ route.note }}</p>

          <div v-if="route.lng && route.lat" class="route-coords">
            <div class="route-coords-title">📌 地理坐标 · GEO COORDS</div>
            <div class="route-coords-value">
              <span>经度 {{ route.lng.toFixed(4) }}°E</span>
              <span>纬度 {{ route.lat.toFixed(4) }}°N</span>
            </div>
          </div>

          <div class="route-tips">
            <div class="route-tips-title">💡 提示</div>
            <ul>
              <li>{{ locale === 'en-US' ? 'Click this dot on the map to see its dossier at any time.' : '在地图上可直接点击此站点查看档案。' }}</li>
              <li>{{ locale === 'en-US' ? 'Coordinates are approximated for the city/administrative center.' : '坐标采用行政区中心近似值；如需精确点位可后续补列。' }}</li>
            </ul>
          </div>

          <div class="route-modal-foot">
            <button class="btn btn-outline" @click="close">{{ t('common.close') || '关闭' }}</button>
            <button class="btn btn-primary" @click="ui.showSite(route); ui.closeRoute();">
              {{ t('map.viewDetail') || '查看详情' }} →
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
/* RouteModal 弹窗内容滚动 */
.modal-body {
  max-height: 420px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--gray-300) transparent;
}
.modal-body::-webkit-scrollbar { width: 4px; }
.modal-body::-webkit-scrollbar-track { background: transparent; }
.modal-body::-webkit-scrollbar-thumb { background: var(--gray-300); border-radius: 2px; }

/* RouteModal 弹窗头部紧凑布局（为更多内容留空间） */
.route-modal-header {
  padding: var(--sp-4) var(--sp-5) var(--sp-3);
  position: relative;
}
.route-modal-seq {
  font-size: 11px;
  letter-spacing: 4px;
  color: rgba(255,255,255,0.5);
  margin-bottom: 4px;
  text-transform: uppercase;
}
.route-modal-title {
  font-size: 22px;
  font-weight: 900;
  font-family: var(--font-serif);
  letter-spacing: 1px;
  color: #FFD700;
  margin-bottom: 8px;
  text-shadow: 0 2px 6px rgba(0,0,0,0.5);
}
.route-modal-city {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: rgba(255,255,255,0.85);
  margin-bottom: 10px;
}
.route-pin { font-size: 14px; }
.route-phase-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border: 1px solid;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 2px;
  margin-bottom: 8px;
}
.route-phase-badge .dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  display: inline-block;
  box-shadow: 0 0 6px currentColor;
}
.route-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 6px;
}
.route-badge {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
}
.route-badge.departure { background: rgba(255,215,0,0.2); color: #FFD700; }
.route-badge.battle    { background: rgba(220,20,60,0.25); color: #ff8a95; }
.route-badge.exit      { background: rgba(255,165,0,0.2); color: #FFA500; }

.route-section-title {
  font-size: 11px;
  letter-spacing: 3px;
  color: var(--gray-500);
  margin-bottom: 10px;
}
.route-note {
  font-size: 15px;
  line-height: 1.85;
  color: var(--gray-900);
  background: linear-gradient(135deg, #FFF5F5 0%, #fff 100%);
  padding: 14px;
  border-left: 4px solid var(--red-primary);
  border-radius: 6px;
  margin-bottom: 16px;
}
.route-coords {
  background: var(--gray-100);
  padding: 10px 12px;
  border-radius: 6px;
  margin-bottom: 16px;
}
.route-coords-title {
  font-size: 11px;
  color: var(--gray-500);
  letter-spacing: 2px;
  margin-bottom: 5px;
}
.route-coords-value {
  display: flex;
  gap: var(--sp-4);
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--ink-black);
}
.route-tips {
  background: #FFF9EF;
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 12px;
  color: var(--gray-700);
  margin-bottom: 18px;
}
.route-tips-title { font-weight: 700; color: var(--gold-deep); margin-bottom: 5px; }
.route-tips ul { list-style: disc inside; padding: 0; margin: 0; }
.route-tips li { line-height: 1.7; }
.route-modal-foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--gray-100);
}
</style>