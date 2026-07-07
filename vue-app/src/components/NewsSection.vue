<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useNews } from '../composables/useNews'

const router = useRouter()
const { loadNews, getLatest, getByCategory, buildCardData } = useNews()

const latestNews = ref([])
const mediaArticles = ref([])

onMounted(async () => {
  await loadNews()
  // 团队动态：所有分类按时间倒序前6篇
  latestNews.value = getLatest(6).map(a => buildCardData(a))
  // 媒体报道：只显示前3篇（全部放在红色文艺页面）
  mediaArticles.value = getByCategory('meiti-baodao', 3).map(a => buildCardData(a))
})

function goToArticle(id) {
  router.push({ name: 'article', params: { id } })
}

function formatViews(v) {
  if (v >= 10000) return (v / 10000).toFixed(1) + 'w'
  return v.toLocaleString()
}

// 探索更多的静态入口
const cards = [
  { title: '英雄人物 · 经典战役 · 军民鱼水情', desc: '从红25军军长程子华到货郎陈廷贤，讲述长征路上那些感人至深的人物故事。', count: '12 篇文章', tag: 'STORIES', color: '#C8102E', icon: '📖', to: '/stories' },
  { title: '数据可视化 · 调研报告 · 微课课件', desc: '用数据讲述红色故事，可视化呈现调研发现，提供可复用的党史学习资源。', count: '6 份报告', tag: 'RESEARCH', color: '#D4A24C', icon: '📊', to: '/research' },
  { title: '出征日志 · 原创歌剧 · 幕后花絮', desc: '15位队员，6大岗位分组，记录每一份感悟，见证每一刻成长。', count: '15 名队员', tag: 'TEAM', color: '#E63946', icon: '👥', to: '/team', label: '关于我们' }
]

const mediaLogos = ['人民网', '新华网', '光明网', '中国青年报', '学习强国', '河南日报']
</script>

<template>
  <!-- 探索更多（静态入口） -->
  <section class="section" id="explore">
    <div class="container">
      <div class="sec-header">
        <div class="sec-tag">EXPLORE MORE</div>
        <h2 class="sec-title"><span class="sec-title-deco">探 索 更 多</span></h2>
        <p class="sec-sub">深入了解红25军长征的伟大征程</p>
      </div>
      <div class="news-grid">
        <RouterLink v-for="c in cards" :key="c.tag" :to="c.to" class="news-card">
          <div class="news-card-img" :style="{background: `linear-gradient(135deg, ${c.color}, #8B0000)`}">
            <div class="news-card-img-icon" :style="{color: c.color === '#D4A24C' ? '#fff' : '#FFD700', opacity: 0.6}">{{ c.icon }}</div>
            <div class="news-card-tag">{{ c.tag }}</div>
          </div>
          <div class="news-card-body">
            <div class="news-card-meta">
              <span>{{ c.tag === 'STORIES' ? '长征故事' : c.tag === 'RESEARCH' ? '调研成果' : (c.label || '关于我们') }}</span>
              <span>·</span>
              <span>{{ c.count }}</span>
            </div>
            <h3 class="news-card-title">{{ c.title }}</h3>
            <p class="news-card-excerpt">{{ c.desc }}</p>
            <div class="news-card-foot">
              <span style="color:var(--red-primary);font-weight:600;">点击进入 →</span>
            </div>
          </div>
        </RouterLink>
      </div>
    </div>
  </section>

  <!-- 团队动态（动态数据，按时间倒序前6篇） -->
  <section class="section" style="background:var(--red-wash);" id="news">
    <div class="container">
      <div class="sec-header">
        <div class="sec-tag">TEAM NEWS</div>
        <h2 class="sec-title"><span class="sec-title-deco">团 队 动 态</span></h2>
        <p class="sec-sub">最新实践纪实 · 出征日志 · 媒体报道</p>
      </div>
      <div class="news-grid">
        <div
          v-for="n in latestNews"
          :key="n.id"
          class="news-card"
          style="cursor:pointer;"
          @click="goToArticle(n.id)"
        >
          <div class="news-card-img" :style="{background: n.color}">
            <div class="news-card-img-icon" style="color:#fff;opacity:0.5;">{{ n.icon }}</div>
            <div class="news-card-tag" :style="{background: n.tagColor}">{{ n.tag }}</div>
          </div>
          <div class="news-card-body">
            <div class="news-card-meta">
              <span class="news-card-meta-date">{{ n.date }}</span>
              <span>·</span>
              <span>{{ n.location }}</span>
            </div>
            <h3 class="news-card-title">{{ n.title }}</h3>
            <p class="news-card-excerpt">{{ n.excerpt }}</p>
            <div class="news-card-foot">
              <span>{{ n.tag }}</span>
              <span class="news-card-views">👁 {{ formatViews(n.views) }}</span>
            </div>
          </div>
        </div>
        <div v-if="latestNews.length === 0" v-for="i in 6" :key="'empty-' + i"
          style="background:rgba(255,255,255,0.6);border-radius:12px;padding:40px 24px;text-align:center;color:rgba(0,0,0,0.3);font-size:14px;grid-column:span 1;">
          📰 暂无动态文章<br/>
          <span style="font-size:12px;">后台发送后自动显示</span>
        </div>
      </div>
      <div style="text-align:center;margin-top:var(--sp-7);">
        <RouterLink to="/team" class="btn btn-outline">查看全部动态 →</RouterLink>
      </div>
    </div>
  </section>

  <!-- 媒体报道（前3篇 + logo；全部报道在红色文艺页面） -->
  <section class="section-tight" style="background:var(--gray-100);">
    <div class="container">
      <div class="sec-header" style="margin-bottom:var(--sp-5);">
        <div class="sec-tag">MEDIA COVERAGE</div>
        <h2 class="sec-title" style="font-size:28px;"><span class="sec-title-deco">媒 体 报 道</span></h2>
        <p class="sec-sub" style="font-size:13px;">权威媒体聚焦 · 全部报道见"红色文艺"页面</p>
      </div>
      <div class="news-grid" style="margin-bottom:32px;">
        <div
          v-for="article in mediaArticles"
          :key="article.id"
          class="news-card"
          style="cursor:pointer;"
          @click="goToArticle(article.id)"
        >
          <div class="news-card-img" :style="{background: article.color}">
            <div class="news-card-img-icon" style="color:#fff;opacity:0.5;">{{ article.icon }}</div>
            <div class="news-card-tag">{{ article.tag }}</div>
          </div>
          <div class="news-card-body">
            <div class="news-card-meta">
              <span class="news-card-meta-date">{{ article.date }}</span>
              <span>·</span>
              <span>{{ article.location }}</span>
            </div>
            <h3 class="news-card-title">{{ article.title }}</h3>
            <p class="news-card-excerpt">{{ article.excerpt }}</p>
            <div class="news-card-foot">
              <span>{{ article.tag }}</span>
              <span class="news-card-views">👁 {{ formatViews(article.views) }}</span>
            </div>
          </div>
        </div>
        <div v-if="mediaArticles.length === 0" v-for="i in 3" :key="'empty-m-' + i"
          style="background:#fff;border-radius:12px;padding:40px 24px;text-align:center;color:var(--gray-400);font-size:14px;grid-column:span 1;">
          📰 暂无媒体报道<br/>
          <span style="font-size:12px;">后台发送后自动显示</span>
        </div>
      </div>
      <div style="display:flex;justify-content:center;gap:var(--sp-5);flex-wrap:wrap;padding-top:20px;border-top:1px solid var(--gray-200);">
        <RouterLink to="/red-articles?tab=meiti" class="btn btn-outline">查看全部媒体报道 →</RouterLink>
      </div>
      <div style="display:flex;justify-content:center;align-items:center;gap:var(--sp-6);flex-wrap:wrap;opacity:0.7;padding-top:20px;">
        <template v-for="(m, i) in mediaLogos" :key="m">
          <div style="font-family:var(--font-serif);font-weight:700;font-size:20px;color:var(--gray-600);">{{ m }}</div>
          <div v-if="i < mediaLogos.length - 1" style="color:var(--gray-300);">|</div>
        </template>
      </div>
    </div>
  </section>
</template>
