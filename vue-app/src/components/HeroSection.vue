<script setup>
import { onMounted, ref, onUnmounted } from 'vue'
import { RouterLink } from 'vue-router'

const stats = [
  { num: '20', suffix: '+', label: '走访遗址' },
  { num: '12', suffix: '', label: '宣讲场次' },
  { num: '8',  suffix: '', label: '调研点位' },
  { num: '35', suffix: '', label: '媒体报道' },
  { num: '15', suffix: '天', label: '实践时长' }
]
const displayNums = ref(stats.map(() => 0))
const animated = ref(false)

// 星空：30 颗随机分布的闪烁点（之前在 LogoPicker 里注入，现迁到 HeroSection）
const stars = Array.from({ length: 30 }, () => ({
  left: Math.random() * 100,
  top: Math.random() * 100,
  delay: Math.random() * 4,
  duration: 3 + Math.random() * 3
}))

const animateNumbers = () => {
  if (animated.value) return
  animated.value = true
  const duration = 1500
  const start = performance.now()
  const step = (now) => {
    const elapsed = now - start
    const progress = Math.min(elapsed / duration, 1)
    const ease = 1 - Math.pow(1 - progress, 3)
    displayNums.value = stats.map(s => Math.floor(parseInt(s.num) * ease))
    if (progress < 1) requestAnimationFrame(step)
    else displayNums.value = stats.map(s => parseInt(s.num))
  }
  requestAnimationFrame(step)
}

onMounted(() => {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateNumbers()
        observer.unobserve(entry.target)
      }
    })
  })
  const el = document.getElementById('heroStats')
  if (el) observer.observe(el)
  onUnmounted(() => observer.disconnect())
})
</script>

<template>
  <section class="hero" id="hero">
    <div class="hero-bg"></div>
    <div class="hero-stars">
      <span
        v-for="(s, i) in stars"
        :key="i"
        class="hero-star"
        :style="{
          left: s.left + '%',
          top: s.top + '%',
          animationDelay: s.delay + 's',
          animationDuration: s.duration + 's'
        }"
      />
    </div>
    <div class="hero-ribbon"></div>

    <div class="hero-content">
      <div class="hero-badge">
        <span class="hero-badge-dot"></span>
        <span>2026 暑期三下乡社会实践</span>
      </div>
      <h1>重走长征路</h1>
      <div class="hero-subtitle">先 锋 踏 红 途</div>
      <div class="hero-tagline">传承红色基因 · 助力乡村振兴 · 赓续红色血脉</div>

      <div class="hero-actions">
        <RouterLink to="/map" class="btn btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
          </svg>
          探索红色图谱
        </RouterLink>
        <a href="#" class="btn btn-ghost">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <polygon points="5 3 19 12 5 21 5 3"/>
          </svg>
          观看出征视频
        </a>
      </div>

      <div class="hero-stats" id="heroStats">
        <div v-for="(s, i) in stats" :key="i" class="hero-stat">
          <div class="hero-stat-num" :data-suffix="s.suffix">{{ displayNums[i] }}</div>
          <div class="hero-stat-label">{{ s.label }}</div>
        </div>
      </div>
    </div>

    <div class="hero-scroll">
      <span>SCROLL</span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 5v14M19 12l-7 7-7-7"/>
      </svg>
    </div>
  </section>
</template>