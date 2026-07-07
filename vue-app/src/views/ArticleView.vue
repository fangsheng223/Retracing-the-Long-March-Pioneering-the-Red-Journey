<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useNews } from '../composables/useNews'
import { ALL_CATEGORIES } from '../data/categories'

const route = useRoute()
const router = useRouter()
const { loadNews, getById, getByCategory, buildCardData } = useNews()

const article = ref(null)
const notFound = ref(false)

// 正文字号状态：'sm' | 'md' | 'lg'
const fontSize = ref('md')

onMounted(async () => {
  await loadNews()
  const id = route.params.id
  const found = getById(id)
  if (found) {
    article.value = found
    document.title = `${found.title} · 重走长征路·先锋踏红途`
  } else {
    notFound.value = true
  }
})

// 分类配置
const category = computed(() => {
  if (!article.value) return null
  return ALL_CATEGORIES.find(c => c.key === article.value.category) || null
})

// 发布日期格式化
const dateFormatted = computed(() => {
  if (!article.value?.publishDate) return ''
  const d = article.value.publishDate
  return `${d.slice(0, 4)}年${d.slice(5, 7)}月${d.slice(8, 10)}日`
})

// 浏览量格式化
function formatViews(v) {
  if (!v && v !== 0) return '0'
  if (v >= 10000) return (v / 10000).toFixed(1) + 'w'
  return v.toLocaleString()
}

// 封面背景样式
const coverStyle = computed(() => {
  if (!article.value) return {}
  if (article.value.cover) {
    return {
      background: `url(${article.value.cover}) center/cover no-repeat`,
      height: '420px'
    }
  }
  const cat = category.value
  const bg = article.value.coverColor || (cat ? `linear-gradient(135deg, ${cat.color}, ${cat.colorEnd || cat.color})` : '#C8102E')
  return { background: bg, height: '360px' }
})

// 相关文章（同分类前3篇，排除自己）
const relatedArticles = computed(() => {
  if (!article.value) return []
  return getByCategory(article.value.category, 4)
    .filter(a => a.id !== article.value.id)
    .slice(0, 3)
    .map(a => buildCardData(a))
})

function goToArticle(id) {
  router.push({ name: 'article', params: { id } })
}

function goBack() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}
</script>

<template>
  <!-- 文章详情页 -->
  <div v-if="article" class="article-page">

    <!-- 顶部红色横幅 -->
    <section class="article-hero" :style="{ background: article.coverColor || (category ? `linear-gradient(135deg, ${category.color}, ${category.colorEnd || category.color})` : '#C8102E') }">
      <div class="container">
        <div class="article-hero-inner">
          <!-- 分类徽章 -->
          <div v-if="category" class="article-cat-badge" :style="{ background: category.color, color: '#fff' }">
            {{ category.label }}
          </div>
          <!-- 标题 -->
          <h1 class="article-title">{{ article.title }}</h1>
          <!-- 元信息行 -->
          <div class="article-meta">
            <span v-if="article.author">✍ {{ article.author }}</span>
            <span>📅 {{ dateFormatted }}</span>
            <span v-if="article.location">📍 {{ article.location }}</span>
            <span>👁 {{ formatViews(article.views) }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 封面图（有的文章有真实图片） -->
    <div v-if="article.cover" class="article-cover-img" :style="{ backgroundImage: `url(${article.cover})` }"></div>

    <!-- 正文主体 -->
    <section class="article-body-section">
      <div class="container">
        <div class="article-layout">

          <!-- 左侧正文 -->
          <div class="article-main">

            <!-- 操作栏：字号 + 返回 -->
            <div class="article-toolbar">
              <div class="font-size-control">
                <span style="font-size:12px;color:var(--gray-500);margin-right:8px;">字号</span>
                <button
                  v-for="size in [{ key:'sm', label:'小' }, { key:'md', label:'中' }, { key:'lg', label:'大' }]"
                  :key="size.key"
                  @click="fontSize = size.key"
                  :class="['font-btn', fontSize === size.key ? 'font-btn-active' : '']"
                >{{ size.label }}</button>
              </div>
              <button @click="goBack" class="btn btn-outline" style="padding:6px 16px;font-size:13px;">
                ← 返回
              </button>
            </div>

            <!-- 正文内容 -->
            <div
              class="article-content"
              :class="`article-content-${fontSize}`"
              v-if="article.content"
              v-html="article.content"
            ></div>

            <!-- 无正文时展示摘要 + 提示 -->
            <div v-else class="article-no-content">
              <p style="font-size:16px;line-height:2;color:var(--gray-700);">{{ article.excerpt }}</p>
              <div class="article-pending-note">
                <span>📝</span>
                <span>正文内容将在后台发送后显示完整版</span>
              </div>
            </div>

            <!-- 标签 -->
            <div v-if="article.tags?.length" class="article-tags">
              <span v-for="tag in article.tags" :key="tag" class="article-tag"># {{ tag }}</span>
            </div>

            <!-- 关联遗址信息 -->
            <div v-if="article.linkedSiteId || article.linkedFigureId" class="article-linked">
              <div class="article-linked-title">📌 关联内容</div>
              <div style="font-size:14px;color:var(--gray-700);line-height:1.8;">
                <span v-if="article.linkedSiteId">→ 关联红色图谱遗址（ID：{{ article.linkedSiteId }}）</span>
                <span v-if="article.linkedFigureId"><span v-if="article.linkedSiteId"> · </span>→ 关联英雄人物（ID：{{ article.linkedFigureId }}）</span>
              </div>
            </div>

            <!-- 底部返回按钮 -->
            <div class="article-back-bar">
              <button @click="goBack" class="btn btn-outline" style="padding:10px 32px;font-size:14px;">
                ← 返回列表
              </button>
            </div>
          </div>

          <!-- 右侧边栏 -->
          <aside class="article-sidebar">

            <!-- 分类信息卡 -->
            <div v-if="category" class="sidebar-card" :style="{ borderTop: `3px solid ${category.color}` }">
              <div class="sidebar-card-title">分类</div>
              <div class="sidebar-cat-name" :style="{ color: category.color }">{{ category.label }}</div>
              <div style="font-size:13px;color:var(--gray-600);margin-top:4px;">{{ category.description }}</div>
            </div>

            <!-- 作者信息卡 -->
            <div v-if="article.author" class="sidebar-card">
              <div class="sidebar-card-title">作者</div>
              <div class="sidebar-author">
                <div class="sidebar-author-avatar" :style="{ background: category?.color || '#C8102E' }">
                  {{ article.author.slice(0, 1) }}
                </div>
                <div>
                  <div style="font-weight:600;font-size:15px;color:var(--ink-black);">{{ article.author }}</div>
                  <div style="font-size:12px;color:var(--gray-500);margin-top:2px;">实践团队成员</div>
                </div>
              </div>
            </div>

            <!--  文章来源卡 -->
            <div v-if="article.source" class="sidebar-card">
              <div class="sidebar-card-title">来源</div>
              <div style="font-size:14px;color:var(--gray-700);">{{ article.source }}</div>
            </div>

            <!-- 相关文章卡 -->
            <div v-if="relatedArticles.length > 0" class="sidebar-card">
              <div class="sidebar-card-title">相关推荐</div>
              <div style="display:flex;flex-direction:column;gap:12px;">
                <div
                  v-for="rel in relatedArticles"
                  :key="rel.id"
                  class="sidebar-related-item"
                  @click="goToArticle(rel.id)"
                >
                  <div class="sidebar-related-img" :style="{ background: rel.color }">
                    <span style="font-size:20px;opacity:0.5;">{{ rel.icon }}</span>
                  </div>
                  <div class="sidebar-related-body">
                    <div style="font-size:13px;color:var(--ink-black);line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">{{ rel.title }}</div>
                    <div style="font-size:12px;color:var(--gray-500);margin-top:4px;">{{ rel.date }} · {{ rel.tag }}</div>
                  </div>
                </div>
              </div>
            </div>
          </aside>

        </div>
      </div>
    </section>

  </div>

  <!-- 404 状态 -->
  <section v-if="notFound" class="placeholder-body">
    <div class="container" style="text-align:center;padding:120px 0;">
      <div style="font-size:80px;opacity:0.3;margin-bottom:24px;">📭</div>
      <h2 style="font-size:24px;color:var(--ink-black);margin-bottom:12px;">文章不存在或已被删除</h2>
      <p style="color:var(--gray-500);margin-bottom:32px;">可能是链接已失效，或文章尚未发布</p>
      <button @click="router.push('/')" class="btn btn-primary" style="padding:10px 32px;">返回首页</button>
    </div>
  </section>
</template>

<style scoped>
/* ── 文章页面容器 ── */
.article-page {
  background: var(--gray-50);
  min-height: 100vh;
}

/* ── 顶部红色横幅 ── */
.article-hero {
  padding: 48px 0 40px;
  position: relative;
}
.article-hero-inner {
  max-width: 860px;
  margin: 0 auto;
}
.article-cat-badge {
  display: inline-block;
  padding: 4px 14px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 1px;
  margin-bottom: 16px;
}
.article-title {
  font-size: 36px;
  line-height: 1.3;
  color: #fff;
  font-family: var(--font-serif);
  font-weight: 900;
  letter-spacing: 1px;
  margin-bottom: 20px;
  text-shadow: 0 2px 8px rgba(0,0,0,0.4);
}
.article-meta {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  color: rgba(255,255,255,0.85);
  font-size: 13px;
}

/* ── 封面图（可选） ── */
.article-cover-img {
  width: 100%;
  max-height: 480px;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

/* ── 正文主体 ── */
.article-body-section {
  padding: 40px 0 80px;
}

/* ── 双栏布局 ── */
.article-layout {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 48px;
  align-items: start;
  max-width: 1160px;
  margin: 0 auto;
}

/* ── 工具栏 ── */
.article-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--gray-200);
}

/* ── 字号控制按钮 ── */
.font-size-control {
  display: flex;
  align-items: center;
  gap: 4px;
}
.font-btn {
  padding: 5px 14px;
  border: 1.5px solid var(--gray-300);
  background: #fff;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  color: var(--gray-600);
  transition: all 0.2s;
}
.font-btn:hover {
  border-color: var(--red-primary);
  color: var(--red-primary);
}
.font-btn-active {
  background: var(--red-primary);
  border-color: var(--red-primary);
  color: #fff;
}

/* ── 正文内容 ── */
.article-content {
  color: var(--ink-black);
  line-height: 1.9;
  font-family: var(--font-sans);
}
.article-content-sm { font-size: 14px; }
.article-content-md { font-size: 16px; }
.article-content-lg { font-size: 18px; }

/* 正文 HTML 内容样式 */
.article-content :deep(h2) {
  font-size: 1.4em;
  font-weight: 700;
  font-family: var(--font-serif);
  color: var(--ink-black);
  margin: 1.5em 0 0.6em;
  padding-bottom: 0.3em;
  border-bottom: 2px solid var(--red-warm);
}
.article-content :deep(h3) {
  font-size: 1.2em;
  font-weight: 700;
  color: var(--ink-black);
  margin: 1.2em 0 0.5em;
}
.article-content :deep(p) {
  margin-bottom: 1.2em;
}
.article-content :deep(img) {
  max-width: 100%;
  border-radius: 8px;
  margin: 1em 0;
}
.article-content :deep(blockquote) {
  border-left: 4px solid var(--red-primary);
  padding: 12px 20px;
  background: var(--red-warm);
  border-radius: 0 8px 8px 0;
  margin: 1.2em 0;
  color: var(--gray-800);
}

/* ── 无正文状态 ── */
.article-no-content {
  padding: 32px 0;
}
.article-pending-note {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 24px;
  padding: 16px 20px;
  background: var(--gray-100);
  border-radius: 8px;
  color: var(--gray-500);
  font-size: 14px;
}

/* ── 标签 ── */
.article-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 40px;
  padding-top: 24px;
  border-top: 1px solid var(--gray-200);
}
.article-tag {
  padding: 5px 14px;
  background: var(--gray-100);
  color: var(--gray-600);
  border-radius: 999px;
  font-size: 13px;
}

/* ── 关联信息 ── */
.article-linked {
  margin-top: 32px;
  padding: 20px;
  background: var(--red-warm);
  border-radius: 10px;
  border-left: 4px solid var(--red-primary);
}
.article-linked-title {
  font-size: 13px;
  color: var(--red-primary);
  font-weight: 600;
  margin-bottom: 8px;
}

/* ── 底部返回 ── */
.article-back-bar {
  margin-top: 48px;
  text-align: center;
}

/* ── 右侧边栏 ── */
.article-sidebar {
  position: sticky;
  top: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.sidebar-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--gray-100);
}
.sidebar-card-title {
  font-size: 11px;
  letter-spacing: 2px;
  color: var(--gray-500);
  text-transform: uppercase;
  margin-bottom: 12px;
}
.sidebar-cat-name {
  font-size: 18px;
  font-weight: 700;
  font-family: var(--font-serif);
}
.sidebar-author {
  display: flex;
  align-items: center;
  gap: 12px;
}
.sidebar-author-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 18px;
  font-weight: 700;
  flex-shrink: 0;
}

/* ── 相关文章条目 ── */
.sidebar-related-item {
  display: flex;
  gap: 10px;
  cursor: pointer;
  transition: opacity 0.2s;
}
.sidebar-related-item:hover { opacity: 0.75; }
.sidebar-related-img {
  width: 56px;
  height: 56px;
  border-radius: 8px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.sidebar-related-body {
  flex: 1;
  min-width: 0;
}

/* ── 响应式 ── */
@media (max-width: 900px) {
  .article-layout {
    grid-template-columns: 1fr;
  }
  .article-sidebar {
    position: static;
    order: -1;
  }
  .article-title {
    font-size: 26px;
  }
}
</style>
