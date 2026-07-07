<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useGallery } from '../composables/useGallery'
import GalleryModal from '../components/GalleryModal.vue'

const { loadGallery, locations, dates, stats, filterItems } = useGallery()

onMounted(async () => {
  await loadGallery()
  document.addEventListener('click', onDocClick)
  window.addEventListener('scroll', onScrollClose, { passive: true })
  window.addEventListener('mousemove', onMouseMove, { passive: true })
})

onUnmounted(() => {
  document.removeEventListener('click', onDocClick)
  window.removeEventListener('scroll', onScrollClose)
  window.removeEventListener('mousemove', onMouseMove)
})

// 追踪鼠标坐标，用于判断滚动时鼠标是否在下拉内
function onMouseMove(e) {
  window.mouseX = e.clientX
  window.mouseY = e.clientY
}

// 点击页面空白处（非下拉面板内部）时关闭下拉
function onDocClick(e) {
  const inDropdown = e.target.closest('.dropdown-panel')
  if (!inDropdown) {
    showLocationDropdown.value = false
    showDateDropdown.value = false
  }
}

// 页面滚动时：若鼠标不在弹窗内则关闭；在弹窗内则保持（可正常滚动弹窗内容）
function onScrollClose() {
  const panel = document.querySelector('.dropdown-panel')
  if (!panel) { showLocationDropdown.value = false; showDateDropdown.value = false; return }
  const rect = panel.getBoundingClientRect()
  const mx = window.mouseX ?? window.innerWidth / 2
  const my = window.mouseY ?? 0
  const inPanel = mx >= rect.left && mx <= rect.right && my >= rect.top && my <= rect.bottom
  if (!inPanel) {
    showLocationDropdown.value = false
    showDateDropdown.value = false
  }
}

// ── 分页配置 ──
const PAGE_SIZE = 8   // 每页固定 8 张
const currentPage = ref(1)

// ── 筛选状态 ──
const typeFilter = ref('all')
const locationFilter = ref('all')
const dateFilter = ref('all')

// 全部筛选结果（排序后）
const allFiltered = computed(() =>
  filterItems({
    type: typeFilter.value,
    locationKey: locationFilter.value === 'all' ? null : locationFilter.value,
    dateKey: dateFilter.value === 'all' ? null : dateFilter.value
  })
)

// 总页数
const totalPages = computed(() =>
  Math.max(1, Math.ceil(allFiltered.value.length / PAGE_SIZE))
)

// 确保当前页不超出范围
function clampPage() {
  if (currentPage.value > totalPages.value) currentPage.value = totalPages.value
  if (currentPage.value < 1) currentPage.value = 1
}

// 当前页数据
const pagedItems = computed(() => {
  clampPage()
  const start = (currentPage.value - 1) * PAGE_SIZE
  return allFiltered.value.slice(start, start + PAGE_SIZE)
})

// 筛选变化时重置到第1页
function applyFilters() {
  currentPage.value = 1
  clampPage()
}

function setType(t) {
  typeFilter.value = t
  applyFilters()
}
function setLocation(lk) {
  locationFilter.value = lk
  applyFilters()
}
function setDate(dk) {
  dateFilter.value = dk
  applyFilters()
}
function clearFilters() {
  typeFilter.value = 'all'
  locationFilter.value = 'all'
  dateFilter.value = 'all'
  applyFilters()
}

// 分页导航
function goPage(p) {
  currentPage.value = Math.min(Math.max(1, p), totalPages.value)
}
function prevPage() { goPage(currentPage.value - 1) }
function nextPage() { goPage(currentPage.value + 1) }
function firstPage() { goPage(1) }
function lastPage() { goPage(totalPages.value) }

const hasActiveFilter = computed(() =>
  typeFilter.value !== 'all' || locationFilter.value !== 'all' || dateFilter.value !== 'all'
)

// ── 下拉菜单状态 ──
const showLocationDropdown = ref(false)
const showDateDropdown = ref(false)
// 每次打开时递增，强制 Vue 重新渲染下层面板并重新读取按钮坐标
const locUpdateKey = ref(0)
const dateUpdateKey = ref(0)

function toggleLocation() {
  if (showLocationDropdown.value) {
    showLocationDropdown.value = false
  } else {
    locUpdateKey.value++       // 递增触发 computed 重新读取按钮位置
    showLocationDropdown.value = true
  }
  showDateDropdown.value = false
}
function toggleDate() {
  if (showDateDropdown.value) {
    showDateDropdown.value = false
  } else {
    dateUpdateKey.value++      // 同上
    showDateDropdown.value = true
  }
  showLocationDropdown.value = false
}
function selectLocation(key) {
  locationFilter.value = key
  showLocationDropdown.value = false
  applyFilters()
}
function selectDate(key) {
  dateFilter.value = key
  showDateDropdown.value = false
  applyFilters()
}
function clearDate() {
  dateFilter.value = 'all'
  showDateDropdown.value = false
  applyFilters()
}

// 下拉定位（position:fixed，浮在页面最上层）
// calendar 为日历（280px宽），location 为地点列表（200px宽）
// 若按钮靠近右边缘（left + width > vw - panelWidth - 16），改为右对齐
function getDropdownStyle(selector, panelWidth) {
  const el = document.querySelector(selector)
  if (!el) return {}
  const rect = el.getBoundingClientRect()
  const vw = window.innerWidth
  const left = Math.round(rect.left)
  const fitsRight = left + panelWidth + 16 < vw
  const fitsLeft = rect.right - panelWidth - 16 > 0
  if (fitsRight || !fitsLeft) {
    return { position: 'fixed', left: `${left}px`, top: `${Math.round(rect.bottom + 6)}px`, zIndex: 9999 }
  } else {
    return { position: 'fixed', right: `${vw - Math.round(rect.right)}px`, top: `${Math.round(rect.bottom + 6)}px`, zIndex: 9999 }
  }
}
const locationDropdownStyle = computed(() => {
  void locUpdateKey.value  // 依赖 key，key 变化时重新读取按钮位置
  return getDropdownStyle('.location-dropdown-wrap .filter-chip', 200)
})
const dateDropdownStyle = computed(() => {
  void dateUpdateKey.value
  return getDropdownStyle('.date-dropdown-wrap .filter-chip', 296)
})

// 点击外部关闭下拉（已改为 document 级别监听，保留函数签名供后续扩展）

// ── 日历 ──
// 用一个基准月（当前选中月或默认当月）
const today = new Date()
const calendarYear = ref(today.getFullYear())
const calendarMonth = ref(today.getMonth()) // 0-indexed

// 当前月日历格子
const calendarDays = computed(() => {
  const year = calendarYear.value
  const month = calendarMonth.value
  const firstDay = new Date(year, month, 1).getDay() // 0=周日
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = []
  // 空白格子
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)
  return cells
})

// 当前日历月有没有数据（用于高亮）
function hasData(day) {
  if (!day) return false
  const key = `${calendarYear.value}-${String(calendarMonth.value + 1).padStart(2, '0')}`
  return allFiltered.value.some(item => item.date?.startsWith(`${key}-${String(day).padStart(2, '0')}`))
}

function selectCalendarDay(day) {
  if (!day) return
  const key = `${calendarYear.value}-${String(calendarMonth.value + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  // 精确到天
  dateFilter.value = key
  showDateDropdown.value = false
  applyFilters()
}

function prevMonth() {
  if (calendarMonth.value === 0) { calendarMonth.value = 11; calendarYear.value-- }
  else calendarMonth.value--
}
function nextMonth() {
  if (calendarMonth.value === 11) { calendarMonth.value = 0; calendarYear.value++ }
  else calendarMonth.value++
}

const calendarMonthLabel = computed(() =>
  `${calendarYear.value}年${calendarMonth.value + 1}月`
)

// 所有有数据的月份（用于日历导航提示）
const dataMonths = computed(() => {
  const m = new Set()
  for (const item of allFiltered.value) {
    if (item.date) m.add(item.date.slice(0, 7))
  }
  return m
})

// 地点"更多"显示全部（隐藏前2个）
const VISIBLE_LOCATIONS = 2
const visibleLocs = computed(() => locations.value.slice(0, VISIBLE_LOCATIONS))
const hiddenLocs = computed(() => locations.value.slice(VISIBLE_LOCATIONS))

// ── 灯箱 ──
const modalItem = ref(null)
function openModal(item) { modalItem.value = item }
function closeModal() { modalItem.value = null }
function navigateModal(item) { modalItem.value = item }

// 瀑布流高度种子
const heights = [220, 260, 200, 240, 280, 210, 250, 230]
function getHeight(index) { return heights[index % heights.length] }

const gradients = [
  'linear-gradient(135deg, #C8102E, #8B0000)',
  'linear-gradient(135deg, #8B0000, #D4A24C)',
  'linear-gradient(135deg, #D4A24C, #8B0000)',
  'linear-gradient(135deg, #1F4068, #C8102E)',
  'linear-gradient(135deg, #C8102E, #1F4068)',
  'linear-gradient(135deg, #6B4423, #C8102E)',
  'linear-gradient(135deg, #A87C2A, #8B0000)',
  'linear-gradient(135deg, #2d1b4e, #C8102E)',
]
function getGradient(index) { return gradients[index % gradients.length] }

const weekDays = ['日', '一', '二', '三', '四', '五', '六']
</script>

<template>
  <!-- Hero 区（与其他页面统一风格） -->
  <section class="placeholder-hero">
    <div class="container">
      <div class="hero-badge">
        <span class="hero-badge-dot"></span>
        <span>PHOTO GALLERY</span>
      </div>
      <h1 style="color:#fff;font-size:48px;margin:20px 0;letter-spacing:6px;font-family:var(--font-serif);font-weight:900;">
        图  库
      </h1>
      <p style="color:var(--gold-light);font-size:15px;letter-spacing:4px;">
        光影记录 · 红色瞬间
      </p>
      <!-- 统计 -->
      <div style="display:flex;gap:24px;margin-top:24px;justify-content:center;flex-wrap:wrap;">
        <div class="gallery-stat">
          <div class="gallery-stat-num">{{ stats.photo }}</div>
          <div class="gallery-stat-label">照片</div>
        </div>
        <div class="gallery-stat-div"></div>
        <div class="gallery-stat">
          <div class="gallery-stat-num">{{ stats.video }}</div>
          <div class="gallery-stat-label">视频</div>
        </div>
        <div class="gallery-stat-div"></div>
        <div class="gallery-stat">
          <div class="gallery-stat-num">{{ stats.total }}</div>
          <div class="gallery-stat-label">全部</div>
        </div>
      </div>
    </div>
  </section>

  <!-- 筛选栏 -->
  <section class="gallery-filter-bar">
    <div class="container">
      <div class="filter-inner">

        <!-- 左侧：类型 -->
        <div class="filter-group filter-group-left">
          <span class="filter-group-label">📷 类型</span>
          <button
            v-for="t in [{key:'all',label:'全部'},{key:'photo',label:'照片'},{key:'video',label:'视频'}]"
            :key="t.key"
            @click="setType(t.key)"
            :class="['filter-chip', typeFilter === t.key ? 'filter-chip-active' : '']"
          >{{ t.label }}</button>
        </div>

        <!-- 中间：地点 -->
        <div class="filter-group filter-group-center">
          <span class="filter-group-label">📍 地点</span>
          <!-- 全部 -->
          <button
            :class="['filter-chip', locationFilter === 'all' ? 'filter-chip-active' : '']"
            @click="setLocation('all')"
          >全部</button>
          <!-- 前2个固定 -->
          <button
            v-for="loc in visibleLocs"
            :key="loc.key"
            :class="['filter-chip', locationFilter === loc.key ? 'filter-chip-active' : '']"
            @click="setLocation(loc.key)"
          >{{ loc.label }}</button>
          <!-- 更多下拉 -->
          <div class="location-dropdown-wrap" @click.stop>
            <button
              :class="['filter-chip', locationFilter !== 'all' && !visibleLocs.find(l=>l.key===locationFilter) ? 'filter-chip-active' : '']"
              @click="toggleLocation"
            >
              更多 ▾
            </button>
            <Teleport to="body">
              <Transition name="drop">
                <div v-if="showLocationDropdown" class="dropdown-panel location-dropdown" :style="locationDropdownStyle" @click.stop :key="locUpdateKey">
                  <div class="dropdown-title">选择地点</div>
                  <button
                    v-for="loc in hiddenLocs"
                    :key="loc.key"
                    :class="['dropdown-item', locationFilter === loc.key ? 'dropdown-item-active' : '']"
                    @click.stop="selectLocation(loc.key)"
                  >
                    <span>{{ loc.label }}</span>
                    <span v-if="locationFilter === loc.key" style="color:var(--red-primary);font-size:12px;">✓</span>
                  </button>
                  <div v-if="hiddenLocs.length === 0" class="dropdown-empty">无更多地点</div>
                </div>
              </Transition>
            </Teleport>
          </div>
        </div>

        <!-- 右侧：时间 -->
        <div class="filter-group filter-group-right">
          <span class="filter-group-label">📅 时间</span>
          <button
            :class="['filter-chip', dateFilter === 'all' ? 'filter-chip-active' : '']"
            @click="setDate('all')"
          >全部</button>
          <!-- 更多（带日历） -->
          <div class="date-dropdown-wrap" @click.stop>
            <button
              :class="['filter-chip', dateFilter !== 'all' ? 'filter-chip-active' : '']"
              @click="toggleDate"
            >
              {{ dateFilter === 'all' ? '更多 ▾' : (dateFilter.length === 7 ? `${dateFilter.slice(5)}月` : dateFilter.slice(5,7) + '月' + dateFilter.slice(8,10) + '日') }}
            </button>
            <!-- 日历下拉 -->
            <Teleport to="body">
              <Transition name="drop">
                <div v-if="showDateDropdown" class="dropdown-panel date-dropdown" :style="dateDropdownStyle" @click.stop :key="dateUpdateKey">
                  <div class="dropdown-title">
                    <button class="cal-nav-btn" @click="prevMonth">‹</button>
                    <span style="font-size:14px;font-weight:600;">{{ calendarMonthLabel }}</span>
                    <button class="cal-nav-btn" @click="nextMonth">›</button>
                  </div>
                  <!-- 星期头 -->
                  <div class="cal-weekdays">
                    <span v-for="d in weekDays" :key="d" class="cal-weekday">{{ d }}</span>
                  </div>
                  <!-- 日期格子 -->
                  <div class="cal-grid">
                    <span
                      v-for="(day, idx) in calendarDays"
                      :key="idx"
                      :class="[
                        'cal-day',
                        day ? 'cal-day-active' : 'cal-day-empty',
                        day && hasData(day) ? 'cal-day-has-data' : '',
                        day && dateFilter === `${calendarYear}-${String(calendarMonth+1).padStart(2,'0')}-${String(day).padStart(2,'0')}` ? 'cal-day-selected' : ''
                      ]"
                      @click="selectCalendarDay(day)"
                    >{{ day }}</span>
                  </div>
                  <div class="cal-hint">
                    <span class="cal-dot cal-dot-active"></span> 有内容的日期
                    <button @click="clearDate" style="margin-left:auto;font-size:12px;color:var(--gray-400);cursor:pointer;background:none;border:none;text-decoration:underline;">清除</button>
                  </div>
                </div>
              </Transition>
            </Teleport>
          </div>

          <!-- 清除筛选 -->
          <button v-if="hasActiveFilter" @click="clearFilters" class="filter-chip filter-chip-clear">
            ✕ 清除
          </button>
        </div>

      </div>
    </div>
  </section>

  <!-- 图库主体 -->
  <section class="gallery-body">
    <div class="container">
      <!-- 结果计数 -->
      <div class="gallery-result-count">
        <span>共找到 <strong>{{ allFiltered.length }}</strong> 项</span>
        <span v-if="hasActiveFilter" style="font-size:12px;color:var(--gray-400);margin-left:8px;">
          （第 {{ currentPage }} / {{ totalPages }} 页）
        </span>
      </div>

      <!-- 空状态 -->
      <div v-if="allFiltered.length === 0" class="gallery-empty">
        <div style="font-size:56px;opacity:0.3;margin-bottom:16px;">🔍</div>
        <div style="font-size:20px;color:var(--gray-600);margin-bottom:8px;">未找到符合条件的图片</div>
        <div style="font-size:14px;color:var(--gray-400);">尝试调整筛选条件</div>
        <button @click="clearFilters" class="btn btn-primary" style="margin-top:20px;">清除筛选</button>
      </div>

      <!-- 瀑布流（每页固定 PAGE_SIZE 张） -->
      <div v-if="allFiltered.length > 0" class="gallery-masonry">
        <div
          v-for="(item, index) in pagedItems"
          :key="item.id"
          class="gallery-card"
          :style="{ height: getHeight(index) + 'px' }"
          @click="openModal(item)"
        >
          <div
            class="gallery-card-bg"
            :style="{ background: item.thumbnail || getGradient(index) }"
          ></div>
          <div class="gallery-card-type">
            <span v-if="item.type === 'video'" class="gallery-card-video-badge">▶ 视频</span>
            <span v-else class="gallery-card-photo-badge">📷 照片</span>
          </div>
          <div class="gallery-card-overlay">
            <div class="gallery-card-title">{{ item.title }}</div>
            <div class="gallery-card-meta">
              <span>📍 {{ item.location }}</span>
              <span>📅 {{ item.date?.slice(5).replace('-', '/') }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 分页条 -->
      <div v-if="totalPages > 1" class="gallery-pagination">
        <button class="page-btn" @click="firstPage" :disabled="currentPage === 1">
          ⏮ 首页
        </button>
        <button class="page-btn" @click="prevPage" :disabled="currentPage === 1">
          ‹ 上一页
        </button>
        <!-- 页码 -->
        <div class="page-numbers">
          <button
            v-for="p in totalPages"
            :key="p"
            :class="['page-num', p === currentPage ? 'page-num-active' : '']"
            @click="goPage(p)"
          >{{ p }}</button>
        </div>
        <button class="page-btn" @click="nextPage" :disabled="currentPage === totalPages">
          下一页 ›
        </button>
        <button class="page-btn" @click="lastPage" :disabled="currentPage === totalPages">
          尾页 ⏭
        </button>
      </div>
    </div>
  </section>

  <!-- 灯箱 -->
  <GalleryModal
    :item="modalItem"
    :items="allFiltered"
    @close="closeModal"
    @navigate="navigateModal"
  />
</template>

<style scoped>
/* 统计样式 */
.gallery-stat { text-align: center; }
.gallery-stat-num { font-size: 32px; font-weight: 900; color: var(--gold-light); font-family: var(--font-serif); }
.gallery-stat-label { font-size: 12px; color: rgba(255,255,255,0.6); letter-spacing: 2px; margin-top: 4px; }
.gallery-stat-div { width: 1px; height: 40px; background: rgba(255,255,255,0.15); align-self: center; }

/* 筛选栏 */
.gallery-filter-bar {
  background: #fff;
  border-bottom: 1px solid var(--gray-200);
  padding: 14px 0;
  position: sticky;
  top: var(--header-height);
  z-index: 50;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
}
.filter-inner {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: nowrap;
  overflow-x: auto;
  scrollbar-width: none;
}
.filter-inner::-webkit-scrollbar { display: none; }

/* 三个分组 */
.filter-group {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
.filter-group-left { display: flex; gap: 6px; flex-shrink: 0; }
.filter-group-center { display: flex; gap: 6px; flex-shrink: 0; }
.filter-group-right { display: flex; gap: 6px; flex-shrink: 0; margin-left: auto; }
.filter-group-label {
  font-size: 12px;
  color: var(--gray-400);
  letter-spacing: 1px;
  white-space: nowrap;
  flex-shrink: 0;
  min-width: 42px;
}

/* 胶囊按钮 */
.filter-chip {
  padding: 5px 14px;
  border: 1.5px solid var(--gray-300);
  background: #fff;
  border-radius: 999px;
  font-size: 13px;
  color: var(--gray-600);
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}
.filter-chip:hover { border-color: var(--red-primary); color: var(--red-primary); }
.filter-chip-active {
  background: var(--red-primary);
  border-color: var(--red-primary);
  color: #fff;
}
.filter-chip-active:hover { background: var(--red-deep); border-color: var(--red-deep); color: #fff; }
.filter-chip-clear { color: var(--gray-400); border-color: var(--gray-300); }
.filter-chip-clear:hover { color: var(--red-primary); border-color: var(--red-primary); }

/* 下拉面板 */
.dropdown-panel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background: #fff;
  border: 1px solid var(--gray-200);
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.14);
  z-index: 100;
  min-width: 200px;
  overflow: hidden;
}
.dropdown-title {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 4px 8px;
  font-size: 11px;
  letter-spacing: 2px;
  color: var(--gray-500);
  border-bottom: 1px solid var(--gray-100);
}
.dropdown-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 9px 16px;
  border: none;
  background: none;
  font-size: 13px;
  color: var(--gray-700);
  cursor: pointer;
  text-align: left;
  transition: background 0.15s;
}
.dropdown-item:hover { background: var(--gray-50); }
.dropdown-item-active { color: var(--red-primary); background: var(--red-warm); font-weight: 600; }
.dropdown-empty { padding: 12px 16px; font-size: 13px; color: var(--gray-400); }

/* 日历 */
.date-dropdown {
  min-width: 280px;
  padding: 12px;
}
.cal-nav-btn {
  width: 28px; height: 28px;
  border: 1.5px solid var(--gray-200);
  border-radius: 6px;
  background: #fff;
  font-size: 16px;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: all 0.15s;
  color: var(--gray-700);
  padding: 0;
}
.cal-nav-btn:hover { border-color: var(--red-primary); color: var(--red-primary); }
.cal-weekdays {
  display: grid; grid-template-columns: repeat(7, 1fr);
  margin: 8px 0 4px;
}
.cal-weekday {
  text-align: center;
  font-size: 11px;
  color: var(--gray-400);
  padding: 2px 0;
}
.cal-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
}
.cal-day {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
  color: var(--gray-600);
  position: relative;
}
.cal-day-empty { cursor: default; }
.cal-day-active:hover { background: var(--gray-100); }
.cal-day-has-data::after {
  content: '';
  position: absolute;
  bottom: 3px;
  left: 50%;
  transform: translateX(-50%);
  width: 4px; height: 4px;
  border-radius: 50%;
  background: var(--red-primary);
}
.cal-day-selected {
  background: var(--red-primary) !important;
  color: #fff !important;
  font-weight: 600;
}
.cal-day-selected::after { background: #fff !important; }
.cal-hint {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--gray-100);
  font-size: 11px;
  color: var(--gray-400);
}
.cal-dot {
  width: 6px; height: 6px;
  border-radius: 50%;
  display: inline-block;
}
.cal-dot-active { background: var(--red-primary); }

/* 图库主体 */
.gallery-body { padding: 32px 0 80px; background: var(--gray-50); }
.gallery-result-count {
  font-size: 13px; color: var(--gray-500);
  margin-bottom: 20px; letter-spacing: 1px;
  display: flex; align-items: center;
}
.gallery-result-count strong { color: var(--red-primary); font-size: 15px; }
.gallery-empty { text-align: center; padding: 80px 0; }

/* 瀑布流 */
.gallery-masonry { columns: 4; column-gap: 16px; }
.gallery-card {
  break-inside: avoid;
  margin-bottom: 16px;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  position: relative;
  transition: transform 0.25s cubic-bezier(0.4,0,0.2,1), box-shadow 0.25s;
}
.gallery-card:hover { transform: translateY(-4px) scale(1.01); box-shadow: 0 12px 32px rgba(0,0,0,0.18); }
.gallery-card-bg { position: absolute; inset: 0; transition: transform 0.35s; }
.gallery-card:hover .gallery-card-bg { transform: scale(1.05); }
.gallery-card-type { position: absolute; top: 10px; right: 10px; z-index: 1; }
.gallery-card-video-badge {
  padding: 3px 10px; background: rgba(0,0,0,0.6);
  color: #FFD700; border-radius: 999px;
  font-size: 11px; font-weight: 600; backdrop-filter: blur(4px);
}
.gallery-card-photo-badge {
  padding: 3px 10px; background: rgba(0,0,0,0.5);
  color: rgba(255,255,255,0.9); border-radius: 999px;
  font-size: 11px; backdrop-filter: blur(4px);
}
.gallery-card-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(transparent 40%, rgba(0,0,0,0.85) 100%);
  display: flex; flex-direction: column; justify-content: flex-end;
  padding: 14px; opacity: 0; transition: opacity 0.25s;
}
.gallery-card:hover .gallery-card-overlay { opacity: 1; }
.gallery-card-title {
  font-size: 13px; font-weight: 600; color: #fff;
  line-height: 1.4; display: -webkit-box;
  -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.gallery-card-meta { display: flex; gap: 10px; font-size: 11px; color: rgba(255,255,255,0.75); margin-top: 5px; flex-wrap: wrap; }

/* 分页 */
.gallery-pagination {
  display: flex; align-items: center; justify-content: center;
  gap: 8px; margin-top: 40px; flex-wrap: wrap;
}
.page-btn {
  padding: 7px 16px;
  border: 1.5px solid var(--gray-300);
  background: #fff; border-radius: 8px;
  font-size: 13px; color: var(--gray-600);
  cursor: pointer; transition: all 0.2s;
}
.page-btn:hover:not(:disabled) { border-color: var(--red-primary); color: var(--red-primary); }
.page-btn:disabled { opacity: 0.4; cursor: default; }
.page-numbers { display: flex; gap: 4px; }
.page-num {
  width: 36px; height: 36px;
  border: 1.5px solid var(--gray-300);
  background: #fff; border-radius: 8px;
  font-size: 13px; color: var(--gray-600);
  cursor: pointer; transition: all 0.2s;
  display: flex; align-items: center; justify-content: center;
}
.page-num:hover { border-color: var(--red-primary); color: var(--red-primary); }
.page-num-active {
  background: var(--red-primary);
  border-color: var(--red-primary);
  color: #fff; font-weight: 600;
}

/* 下拉动画 */
.drop-enter-active, .drop-leave-active { transition: opacity 0.18s, transform 0.18s; }
.drop-enter-from, .drop-leave-to { opacity: 0; transform: translateY(-6px); }

/* 响应式 */
@media (max-width: 1100px) { .gallery-masonry { columns: 3; } }
@media (max-width: 768px) {
  .gallery-masonry { columns: 2; }
  .filter-inner { gap: 10px; }
  .filter-group-right { margin-left: 0; }
}
@media (max-width: 480px) { .gallery-masonry { columns: 1; } }
</style>
