<script setup>
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import SiteModal from './components/SiteModal.vue'
import RouteModal from './components/RouteModal.vue'
import QuizFloat from './components/QuizFloat.vue'
</script>

<template>
  <div>
  <SiteHeader />
  <main>
    <RouterView v-slot="{ Component }">
      <component :is="Component" />
    </RouterView>
  </main>
  <SiteFooter />
  <SiteModal />
  <RouteModal />
  <QuizFloat />
  </div>
</template>