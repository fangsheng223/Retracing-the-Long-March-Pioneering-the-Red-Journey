import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUiStore = defineStore('ui', () => {
  const siteModalVisible = ref(false)
  const currentSite = ref(null)

  // 红25军行军路线沿途点弹窗
  const routeModalVisible = ref(false)
  const currentRoute = ref(null)

  function showSite(site) {
    currentSite.value = site
    siteModalVisible.value = true
  }

  function closeSite() {
    siteModalVisible.value = false
  }

  function showRoute(routePoint) {
    currentRoute.value = routePoint
    routeModalVisible.value = true
  }

  function closeRoute() {
    routeModalVisible.value = false
  }

  return {
    siteModalVisible, currentSite, showSite, closeSite,
    routeModalVisible, currentRoute, showRoute, closeRoute
  }
})