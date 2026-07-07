<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNews } from '../composables/useNews'

const router = useRouter()
const { loadNews, getByCategory, buildCardData } = useNews()

const diaoyanArticles = ref([])
const gejuArticles = ref([])
const xuanjiangArticles = ref([])

onMounted(async () => {
  await loadNews()
  diaoyanArticles.value = getByCategory('diaoyan-baogao', 999).map(a => buildCardData(a))
  gejuArticles.value = getByCategory('geju-zhanyan', 999).map(a => buildCardData(a))
  xuanjiangArticles.value = getByCategory('xuanjiang-huodong', 999).map(a => buildCardData(a))
})

function goToArticle(id) {
  router.push({ name: 'article', params: { id } })
}

function formatViews(v) {
  if (v >= 10000) return (v / 10000).toFixed(1) + 'w'
  return v.toLocaleString()
}

const charts = [
  { title: '红色遗址保护现状', type: 'bar', desc: '已修缮 12 处 / 部分修缮 5 处 / 濒危 3 处' },
  { title: '红色旅游开发潜力', type: 'radar', desc: '从6个维度评估：交通 / 配套 / 知名度 / 资源密度 / 政策 / 客群' },
  { title: '调研高频关键词', type: 'cloud', desc: '"长征精神""军民鱼水""乡村振兴""红色基因""代代相传"等' },
  { title: '受众认知变化', type: 'line', desc: '实践前/实践后对红25军历史认知度变化' }
]
</script>

<template>
  <section class="placeholder-hero">
    <div class="container">
      <div class="hero-badge"><span class="hero-badge-dot"></span><span>RESEARCH RESULTS</span></div>
      <h1 style="color:#fff;font-size:48px;margin:20px 0;">调研成果</h1>
      <p style="color:var(--gold-light);font-size:16px;letter-spacing:4px;">数据说话 · 价值沉淀</p>
    </div>
  </section>

  <section class="placeholder-body">
    <div class="container">
      <!-- ── 调研报告新闻（新增，报告下载上方） ───────────── -->
      <div class="sec-header">
        <div class="sec-tag">RESEARCH NEWS</div>
        <h2 class="sec-title"><span class="sec-title-deco">调 研 报 告</span></h2>
        <p class="sec-sub">田野调查成果 · 数据研究报告</p>
      </div>

      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-bottom:60px;">
        <div
          v-for="article in diaoyanArticles"
          :key="article.id"
          style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:var(--shadow-sm);cursor:pointer;transition:all 0.3s;border:1px solid var(--gray-100);"
          @mouseover="(e) => { e.currentTarget.style.transform='translateY(-6px)'; e.currentTarget.style.boxShadow='var(--shadow-md)' }"
          @mouseleave="(e) => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='var(--shadow-sm)' }"
          @click="goToArticle(article.id)"
        >
          <div :style="{height:'160px', background: article.color, position:'relative', display:'flex', alignItems:'center', justifyContent:'center'}">
            <div style="font-size:56px;opacity:0.4;color:#fff;">{{ article.icon }}</div>
            <div :style="{position:'absolute',top:'12px',left:'12px',padding:'4px 12px',background:'rgba(0,0,0,0.5)',color:'#fff',borderRadius:'4px',fontSize:'11px',fontWeight:600}">
              {{ article.tag }}
            </div>
          </div>
          <div style="padding:20px;">
            <div style="font-size:12px;color:var(--gray-500);margin-bottom:8px;">📍 {{ article.location }}</div>
            <h3 style="font-size:18px;color:var(--ink-black);font-family:var(--font-serif);margin-bottom:10px;line-height:1.4;">{{ article.title }}</h3>
            <p style="font-size:13px;color:var(--gray-700);line-height:1.7;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;margin-bottom:14px;">{{ article.excerpt }}</p>
            <div style="font-size:12px;color:var(--gray-500);display:flex;justify-content:space-between;align-items:center;">
              <span style="color:var(--red-primary);font-weight:600;">查看全文 →</span>
              <span>👁 {{ formatViews(article.views) }}</span>
            </div>
          </div>
        </div>
        <!-- 空数据占位 -->
        <div v-if="diaoyanArticles.length === 0" v-for="i in 3" :key="'empty-' + i"
          style="background:var(--gray-100);border-radius:12px;padding:48px 24px;text-align:center;color:var(--gray-400);font-size:14px;">
          📋 暂无调研报告文章<br/>
          <span style="font-size:12px;">后台发送后自动显示</span>
        </div>
      </div>

      <!-- ── 数据可视化（保留不变） ───────────────────────── -->
      <div class="sec-header">
        <div class="sec-tag">DATA VISUALIZATION</div>
        <h2 class="sec-title"><span class="sec-title-deco">数 据 可 视 化</span></h2>
        <p class="sec-sub">用图表讲述红色故事</p>
      </div>

      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:24px;margin-bottom:60px;">
        <div v-for="c in charts" :key="c.title" style="background:#fff;border-radius:12px;padding:32px;box-shadow:var(--shadow-sm);border:1px solid var(--gray-100);min-height:300px;display:flex;flex-direction:column;">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
            <div style="width:36px;height:36px;background:var(--red-wash);border-radius:8px;display:flex;align-items:center;justify-content:center;color:var(--red-primary);">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18 M7 14l4-4 4 4 6-6"/></svg>
            </div>
            <h3 style="font-size:18px;color:var(--ink-black);font-family:var(--font-serif);">{{ c.title }}</h3>
          </div>
          <div style="flex:1;background:linear-gradient(135deg,var(--red-wash),var(--gold-light));border-radius:8px;display:flex;align-items:center;justify-content:center;color:var(--red-primary);font-family:var(--font-mono);font-size:14px;letter-spacing:2px;margin-bottom:12px;">
            📊 {{ c.type === 'bar' ? '柱状图' : c.type === 'radar' ? '雷达图' : c.type === 'cloud' ? '词云图' : '折线图' }} · 占位
          </div>
          <p style="font-size:13px;color:var(--gray-700);">{{ c.desc }}</p>
        </div>
      </div>

      <!-- ── 报告下载（保留不变） ─────────────────────────── -->
      <div class="sec-header">
        <div class="sec-tag">DOWNLOADS</div>
        <h2 class="sec-title"><span class="sec-title-deco">报 告 下 载</span></h2>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;">
        <div v-for="i in 6" :key="i" style="background:#fff;padding:24px;border-radius:8px;border:1px solid var(--gray-100);display:flex;align-items:center;gap:16px;">
          <div style="width:48px;height:48px;background:var(--red-wash);color:var(--red-primary);border-radius:8px;display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-weight:700;">PDF</div>
          <div style="flex:1;">
            <div style="font-size:14px;color:var(--ink-black);font-weight:600;">红色资源保护现状调研报告 v{{ i }}.0</div>
            <div style="font-size:12px;color:var(--gray-500);">2026-07-{{ 10 + i }} · 2.4MB</div>
          </div>
          <a class="btn btn-outline" style="padding:6px 16px;font-size:12px;">下载</a>
        </div>
      </div>
    </div>
  </section>
</template>
