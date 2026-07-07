<script setup>
import { onMounted } from 'vue'
import { useUiStore } from '../stores/ui'
import { useRoute } from 'vue-router'
import HeroSection from '../components/HeroSection.vue'
import TickerSection from '../components/TickerSection.vue'
import StatsPanel from '../components/StatsPanel.vue'
import RedAtlasMap from '../components/RedAtlasMap.vue'
import NewsSection from '../components/NewsSection.vue'

const ui = useUiStore()
const route = useRoute()

const onSelectSite = (site) => ui.showSite(site)

onMounted(() => {
  if (route.path === '/') {
    requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: 'auto' }))
  }
  document.title = '重走长征路 · 先锋踏红途'
})
</script>

<template>
  <HeroSection />
  <TickerSection />
  <StatsPanel />
  <RedAtlasMap @selectSite="onSelectSite" />
  <!-- NewsSection 包含：团队动态（动态）+ 媒体报道（前3篇）+ 探索更多（静态） -->
  <NewsSection />
</template>
