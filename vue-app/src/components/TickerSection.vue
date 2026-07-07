<script setup>
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useNews } from '../composables/useNews'

const { loadNews, latestArticles } = useNews()

onMounted(async () => {
  await loadNews()
})

// 取最近有文章的3天，每取1条，组成头条
const tickerItems = computed(() => {
  const sorted = [...latestArticles.value]
  const seenDates = []
  const result = []
  const catLabels = { 'shijian-jishi': '实践纪实', 'meiti-baodao': '媒体报道', 'geju-zhanyan': '歌剧展演', 'diaoyan-baogao': '调研报告', 'yingxiong-renwu': '英雄人物', 'xuanjiang-huodong': '宣讲活动' }
  for (const a of sorted) {
    const d = a.publishDate?.slice(0, 10)
    if (d && !seenDates.includes(d)) {
      seenDates.push(d)
      result.push({
        id: a.id,
        date: a.publishDate?.slice(5).replace('-', '/') || '',
        tagLabel: catLabels[a.category] || a.category || '',
        text: a.title
      })
      if (result.length >= 3) break
    }
  }
  if (result.length === 0) {
    return [
      { id: null, date: '07/15', tagLabel: '置顶', text: '暂无最新动态，后台发送后自动显示' },
      { id: null, date: '07/14', tagLabel: '推荐', text: '暂无最新动态，后台发送后自动显示' },
      { id: null, date: '07/13', tagLabel: '活动', text: '暂无最新动态，后台发送后自动显示' }
    ]
  }
  return result
})
</script>

<template>
  <section class="ticker">
    <div class="container">
      <div class="ticker-inner">
        <div class="ticker-label">头条</div>
        <div class="ticker-track">
          <div class="ticker-list">
            <RouterLink
              v-for="(t, i) in [...tickerItems, ...tickerItems]"
              :key="i"
              :to="t.id ? `/article/${t.id}` : '#'"
              class="ticker-item"
              :style="{ pointerEvents: t.id ? 'auto' : 'none', opacity: t.id ? 1 : 0.5 }"
            >
              <span class="ticker-item-date">{{ t.date }}</span>
              <span class="ticker-item-tag">{{ t.tagLabel }}</span>
              <span>{{ t.text }}</span>
            </RouterLink>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
