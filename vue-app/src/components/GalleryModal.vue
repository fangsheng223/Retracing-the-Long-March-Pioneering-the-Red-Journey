<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  item: { type: Object, default: null },
  items: { type: Array, default: () => [] }
})

const emit = defineEmits(['close'])

const videoRef = ref(null)
const currentIndex = computed(() =>
  props.items.findIndex(i => i.id === props.item?.id)
)
const prevItem = computed(() =>
  currentIndex.value > 0 ? props.items[currentIndex.value - 1] : null
)
const nextItem = computed(() =>
  currentIndex.value < props.items.length - 1 ? props.items[currentIndex.value + 1] : null
)

const showVideo = computed(() => props.item?.type === 'video')

const formattedDate = computed(() => {
  if (!props.item?.date) return ''
  const d = props.item.date
  return `${d.slice(0, 4)}年${d.slice(5, 7)}月${d.slice(8, 10)}日`
})

function close() {
  if (videoRef.value) {
    videoRef.value.pause()
  }
  emit('close')
}

function prev() {
  if (prevItem.value) emit('navigate', prevItem.value)
}

function next() {
  if (nextItem.value) emit('navigate', nextItem.value)
}

// 键盘快捷键
function handleKey(e) {
  if (!props.item) return
  if (e.key === 'Escape') close()
  if (e.key === 'ArrowLeft') prev()
  if (e.key === 'ArrowRight') next()
}

onMounted(() => {
  document.addEventListener('keydown', handleKey)
  document.body.style.overflow = 'hidden'
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKey)
  document.body.style.overflow = ''
})

// 切换 item 时重置视频
watch(() => props.item, (newItem, oldItem) => {
  if (newItem?.type === 'video' && oldItem?.type !== 'video') {
    // wait for DOM
    setTimeout(() => videoRef.value?.pause(), 50)
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="gm">
      <div v-if="item" class="gm-overlay" @click.self="close">
        <!-- 顶部操作栏 -->
        <div class="gm-topbar">
          <div class="gm-counter">
            {{ currentIndex + 1 }} / {{ items.length }}
          </div>
          <div class="gm-actions">
            <button class="gm-action-btn" @click="prev" :disabled="!prevItem" title="上一张 ←">
              ‹
            </button>
            <button class="gm-action-btn" @click="next" :disabled="!nextItem" title="下一张 →">
              ›
            </button>
            <button class="gm-action-btn gm-close" @click="close" title="关闭 Esc">×</button>
          </div>
        </div>

        <!-- 中间主体：照片 / 视频 -->
        <div class="gm-body">
          <!-- 照片 -->
          <div v-if="!showVideo" class="gm-photo-wrap">
            <img
              v-if="item.url"
              :src="item.url"
              :alt="item.title"
              class="gm-photo"
              @error="(e) => e.target.style.display='none'"
            />
            <!-- 没有图片时用渐变占位 -->
            <div
              v-else
              class="gm-photo-placeholder"
              :style="{
                background: item.thumbnail || 'linear-gradient(135deg, #C8102E, #8B0000, #D4A24C)'
              }"
            >
              <div class="gm-placeholder-icon">📷</div>
              <div class="gm-placeholder-text">暂无图片</div>
              <div class="gm-placeholder-hint">后台发送图片后自动显示</div>
            </div>
          </div>

          <!-- 视频 -->
          <div v-else class="gm-video-wrap">
            <video
              v-if="item.url"
              ref="videoRef"
              :src="item.url"
              controls
              autoplay
              class="gm-video"
            ></video>
            <!-- 无视频时用占位图 -->
            <div
              v-else
              class="gm-photo-placeholder"
              :style="{ background: 'linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)' }"
            >
              <div class="gm-placeholder-icon">🎬</div>
              <div class="gm-placeholder-text">暂无视频</div>
              <div class="gm-placeholder-hint">后台发送视频后自动显示</div>
            </div>
          </div>

          <!-- 左侧导航 -->
          <button
            v-if="prevItem"
            class="gm-nav gm-nav-prev"
            @click="prev"
            title="上一张"
          >‹</button>

          <!-- 右侧导航 -->
          <button
            v-if="nextItem"
            class="gm-nav gm-nav-next"
            @click="next"
            title="下一张"
          >›</button>
        </div>

        <!-- 底部信息栏 -->
        <div class="gm-info-bar">
          <div class="gm-info-left">
            <div class="gm-info-type">
              <span v-if="item.type === 'video'" class="gm-badge gm-badge-video">🎬 视频</span>
              <span v-else class="gm-badge gm-badge-photo">📷 照片</span>
            </div>
            <h3 class="gm-info-title">{{ item.title }}</h3>
            <div class="gm-info-meta">
              <span>📍 {{ item.location }}</span>
              <span>📅 {{ formattedDate }}</span>
            </div>
            <p v-if="item.description" class="gm-info-desc">{{ item.description }}</p>
          </div>
          <div class="gm-info-tags" v-if="item.tags?.length">
            <span v-for="t in item.tags" :key="t" class="gm-tag"># {{ t }}</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* 遮罩 */
.gm-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.93);
  z-index: 200;
  display: flex;
  flex-direction: column;
  user-select: none;
}

/* 顶部栏 */
.gm-topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  flex-shrink: 0;
}
.gm-counter {
  font-size: 14px;
  color: rgba(255,255,255,0.6);
  letter-spacing: 2px;
}
.gm-actions {
  display: flex;
  gap: 8px;
}
.gm-action-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1.5px solid rgba(255,255,255,0.25);
  background: rgba(255,255,255,0.08);
  color: #fff;
  font-size: 18px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}
.gm-action-btn:hover { background: rgba(255,255,255,0.18); }
.gm-action-btn:disabled { opacity: 0.3; cursor: default; }
.gm-close { font-size: 20px; }

/* 主体 */
.gm-body {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  min-height: 0;
  padding: 0 72px;
}

/* 照片 */
.gm-photo-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}
.gm-photo {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 4px;
  box-shadow: 0 8px 40px rgba(0,0,0,0.5);
}
.gm-photo-placeholder {
  width: 100%;
  max-width: 800px;
  height: 420px;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
}
.gm-placeholder-icon { font-size: 64px; opacity: 0.5; }
.gm-placeholder-text { font-size: 20px; color: rgba(255,255,255,0.7); font-weight: 600; }
.gm-placeholder-hint { font-size: 13px; color: rgba(255,255,255,0.4); }

/* 视频 */
.gm-video-wrap {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.gm-video {
  max-width: 900px;
  width: 100%;
  border-radius: 8px;
  box-shadow: 0 8px 40px rgba(0,0,0,0.6);
}

/* 导航按钮 */
.gm-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 52px;
  height: 52px;
  border-radius: 50%;
  border: 1.5px solid rgba(255,255,255,0.2);
  background: rgba(0,0,0,0.4);
  color: #fff;
  font-size: 28px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
}
.gm-nav:hover { background: rgba(200,16,46,0.6); border-color: var(--red-primary); }
.gm-nav-prev { left: 16px; }
.gm-nav-next { right: 16px; }

/* 底部信息栏 */
.gm-info-bar {
  padding: 16px 24px 20px;
  flex-shrink: 0;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  border-top: 1px solid rgba(255,255,255,0.08);
  flex-wrap: wrap;
}
.gm-info-left { flex: 1; min-width: 0; }
.gm-badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 1px;
  margin-bottom: 6px;
}
.gm-badge-photo { background: rgba(200,16,46,0.3); color: #ff8a9a; }
.gm-badge-video { background: rgba(255,193,7,0.25); color: #FFD700; }
.gm-info-title {
  font-size: 17px;
  color: #fff;
  font-family: var(--font-serif);
  font-weight: 700;
  margin-bottom: 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.gm-info-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: rgba(255,255,255,0.55);
  margin-bottom: 8px;
}
.gm-info-desc {
  font-size: 13px;
  color: rgba(255,255,255,0.65);
  line-height: 1.6;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.gm-info-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: flex-end;
  flex-shrink: 0;
}
.gm-tag {
  padding: 3px 10px;
  background: rgba(255,255,255,0.1);
  color: rgba(255,255,255,0.6);
  border-radius: 999px;
  font-size: 12px;
}

/* 动画 */
.gm-enter-active, .gm-leave-active { transition: opacity 0.25s ease; }
.gm-enter-from, .gm-leave-to { opacity: 0; }
</style>
