<script setup>
const stats = [
  { num: '20', suffix: '+', label: '红色遗址走访', icon: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z M12 10 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0' },
  { num: '12', suffix: '', label: '党史宣讲场次', icon: 'M3 11l18-5v12L3 14v-3z M11.6 16.8a3 3 0 1 1-5.8-1.6' },
  { num: '8', suffix: '', label: '调研点位', icon: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2 L14 8 L20 8' },
  { num: '35', suffix: '', label: '媒体报道', icon: 'M19 20H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10l6 6v8a2 2 0 0 1-2 2z' }
]
</script>

<template>
  <section class="stats-panel">
    <div class="container">
      <div class="stats-grid">
        <div v-for="(s, i) in stats" :key="i" class="stat-card">
          <div class="stat-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path :d="s.icon"/>
            </svg>
          </div>
          <div class="stat-num" :data-suffix="s.suffix">{{ s.num }}</div>
          <div class="stat-label">{{ s.label }}</div>
        </div>
      </div>
    </div>
  </section>
</template>
