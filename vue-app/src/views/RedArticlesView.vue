<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useNews } from '../composables/useNews'

const router = useRouter()
const route = useRoute()
const { loadNews, getByCategory, buildCardData } = useNews()

const gejuArticles = ref([])
const xuanjiangArticles = ref([])
const meitiArticles = ref([])

onMounted(async () => {
  await loadNews()
  gejuArticles.value = getByCategory('geju-zhanyan', 999).map(a => buildCardData(a))
  xuanjiangArticles.value = getByCategory('xuanjiang-huodong', 999).map(a => buildCardData(a))
  meitiArticles.value = getByCategory('meiti-baodao', 999).map(a => buildCardData(a))
  // 接收首页"查看全部媒体报道"按钮的 tab 参数
  if (route.query.tab === 'meiti') {
    activeTab.value = 'meiti'
  }
})

const activeTab = ref('geju') // 'geju' | 'xuanjiang' | 'meiti'

function goToArticle(id) {
  router.push({ name: 'article', params: { id } })
}

function formatViews(v) {
  if (v >= 10000) return (v / 10000).toFixed(1) + 'w'
  return v.toLocaleString()
}

const currentArticles = computed(() => {
  if (activeTab.value === 'geju') return gejuArticles.value
  if (activeTab.value === 'xuanjiang') return xuanjiangArticles.value
  return meitiArticles.value
})
</script>

<template>
  <section class="placeholder-hero">
    <div class="container">
      <div class="hero-badge"><span class="hero-badge-dot"></span><span>RED ARTICLES</span></div>
      <h1 style="color:#fff;font-size:48px;margin:20px 0;">红 色 文 艺</h1>
      <p style="color:var(--gold-light);font-size:16px;letter-spacing:4px;">歌剧展演 · 宣讲活动 · 媒体报道</p>
    </div>
  </section>

  <section class="placeholder-body">
    <div class="container">
      <!-- ── Tab 切换 ───────────────────────────────────── -->
      <div style="display:flex;gap:12px;justify-content:center;margin-bottom:40px;margin-top:40px;flex-wrap:wrap;">
        <button
          @click="activeTab = 'geju'"
          :class="['btn', activeTab === 'geju' ? 'btn-primary' : 'btn-outline']"
          style="padding:8px 24px;font-size:14px;"
        >🎭 歌剧展演</button>
        <button
          @click="activeTab = 'xuanjiang'"
          :class="['btn', activeTab === 'xuanjiang' ? 'btn-primary' : 'btn-outline']"
          style="padding:8px 24px;font-size:14px;"
        >🎤 宣讲活动</button>
        <button
          @click="activeTab = 'meiti'"
          :class="['btn', activeTab === 'meiti' ? 'btn-primary' : 'btn-outline']"
          style="padding:8px 24px;font-size:14px;"
        >📰 媒体报道</button>
      </div>

      <!-- ── 文章网格 ───────────────────────────────────── -->
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-bottom:60px;">
        <div
          v-for="article in currentArticles"
          :key="article.id"
          style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:var(--shadow-sm);cursor:pointer;transition:all 0.3s;border:1px solid var(--gray-100);"
          @mouseover="(e) => { e.currentTarget.style.transform='translateY(-6px)'; e.currentTarget.style.boxShadow='var(--shadow-md)' }"
          @mouseleave="(e) => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='var(--shadow-sm)' }"
          @click="goToArticle(article.id)"
        >
          <div :style="{height:'180px', background: article.color, position:'relative', display:'flex', alignItems:'center', justifyContent:'center'}">
            <div style="font-size:72px;opacity:0.4;color:#fff;">{{ article.icon }}</div>
            <div :style="{position:'absolute',top:'12px',left:'12px',padding:'4px 12px',background:'rgba(0,0,0,0.5)',color:'#fff',borderRadius:'4px',fontSize:'11px',fontWeight:600}">
              {{ article.tag }}
            </div>
            <div style="position:absolute;bottom:12px;left:12px;right:12px;background:rgba(0,0,0,0.4);border-radius:4px;padding:6px 10px;font-size:12px;color:rgba(255,255,255,0.9);text-align:center;">
              📍 {{ article.location }}
            </div>
          </div>
          <div style="padding:20px;">
            <h3 style="font-size:18px;color:var(--ink-black);font-family:var(--font-serif);margin-bottom:10px;line-height:1.4;">{{ article.title }}</h3>
            <p style="font-size:13px;color:var(--gray-700);line-height:1.7;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;margin-bottom:14px;">{{ article.excerpt }}</p>
            <div style="font-size:12px;color:var(--gray-500);display:flex;justify-content:space-between;align-items:center;">
              <span style="color:var(--red-primary);font-weight:600;">查看全文 →</span>
              <span>{{ article.date }}</span>
              <span>👁 {{ formatViews(article.views) }}</span>
            </div>
          </div>
        </div>

        <!-- 空数据占位 -->
        <template v-if="currentArticles.length === 0">
          <div v-for="i in 3" :key="'empty-' + i"
            style="background:var(--gray-100);border-radius:12px;padding:48px 24px;text-align:center;color:var(--gray-400);font-size:14px;grid-column:span 1;">
            📭 暂无{{ activeTab === 'geju' ? '歌剧展演' : activeTab === 'xuanjiang' ? '宣讲活动' : '媒体报道' }}文章<br/>
            <span style="font-size:12px;">后台发送后自动显示</span>
          </div>
        </template>
      </div>
    </div>
  </section>
</template>
