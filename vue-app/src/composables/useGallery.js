/**
 * useGallery — 图库数据 composable
 *
 * 工作模式（与 useNews 完全一致）：
 *   1. 尝试从 /data/gallery.json 加载
 *   2. 请求失败 → 使用内嵌示例数据（保证页面始终可预览）
 *   3. 无论哪种来源，接口完全一致
 *
 * 后台接入指南（见 /docs/backend-guide.md）：
 *   后台只需按格式写入 public/data/gallery.json
 *   支持的 type：photo（照片）、video（视频）
 *   地点按 locationKey 精确匹配
 */
import { ref, computed } from 'vue'

/* ============================================================
 * 内嵌兜底数据（gallery.json 加载失败时使用）
 * ============================================================ */
const EMBEDDED_ITEMS = [
  { id:'gal-001', type:'photo', title:'何家冲红25军出发地纪念碑', location:'信阳市罗山县', locationKey:'xinyang-luoshan', date:'2026-07-08', tags:['何家冲','纪念碑','出发地'], url:'', thumbnail:'', description:'实践团抵达何家冲红25军出发地纪念碑，队员们在碑前合影留念，重温入党誓词。' },
  { id:'gal-002', type:'photo', title:'何氏祠前集体宣誓', location:'信阳市罗山县', locationKey:'xinyang-luoshan', date:'2026-07-08', tags:['何家冲','何氏祠','宣誓'], url:'', thumbnail:'', description:'在红25军长征出发的历史现场，实践团举行了庄严的出征宣誓仪式。' },
  { id:'gal-003', type:'photo', title:'独树镇七里岗纪念碑敬献花篮', location:'南阳市方城县', locationKey:'nanyang-fangcheng', date:'2026-07-10', tags:['独树镇','七里岗','纪念碑'], url:'', thumbnail:'', description:'队员们向独树镇七里岗革命烈士纪念碑敬献花篮，缅怀革命先烈。' },
  { id:'gal-004', type:'photo', title:'独树镇战役遗址现场教学', location:'南阳市方城县', locationKey:'nanyang-fangcheng', date:'2026-07-10', tags:['独树镇','遗址','现场教学'], url:'', thumbnail:'', description:'指导老师在七里岗战役遗址为队员们进行现场教学，讲述吴焕先的英勇事迹。' },
  { id:'gal-005', type:'video', title:'【纪实视频】独树镇七里岗纪念碑敬献花篮', location:'南阳市方城县', locationKey:'nanyang-fangcheng', date:'2026-07-10', tags:['独树镇','视频','花篮'], url:'', thumbnail:'', description:'视频记录了实践团在独树镇七里岗革命烈士纪念碑前敬献花篮的全过程。' },
  { id:'gal-006', type:'photo', title:'兰草村红25军军部旧址', location:'三门峡市卢氏县', locationKey:'sanmenxia-lushi', date:'2026-07-11', tags:['兰草村','军部旧址','卢氏'], url:'', thumbnail:'', description:'队员们来到卢氏县官坡镇兰草村，实地探访红25军军部旧址。' },
  { id:'gal-007', type:'photo', title:'原创歌剧《红星照我去战斗》首演', location:'三门峡市卢氏县', locationKey:'sanmenxia-lushi', date:'2026-07-13', tags:['歌剧','兰草村','首演'], url:'', thumbnail:'', description:'原创红色歌剧《红星照我去战斗》在兰草村文化广场首演，300余位村民到场观看。' },
  { id:'gal-008', type:'video', title:'【纪实视频】兰草村歌剧首演现场', location:'三门峡市卢氏县', locationKey:'sanmenxia-lushi', date:'2026-07-13', tags:['歌剧','兰草村','首演','视频'], url:'', thumbnail:'', description:'歌剧首演现场录像，队员们的精彩表演赢得了村民们的热烈掌声。' },
  { id:'gal-009', type:'photo', title:'兰草村口述史采集', location:'三门峡市卢氏县', locationKey:'sanmenxia-lushi', date:'2026-07-12', tags:['兰草村','口述史','调研'], url:'', thumbnail:'', description:'调研组队员在兰草村采集口述史，聆听92岁老党员陈大爷讲述红军故事。' },
  { id:'gal-010', type:'photo', title:'金刚台红军洞群实地考察', location:'信阳市商城县', locationKey:'xinyang-shangcheng', date:'2026-07-14', tags:['金刚台','红军洞','考察'], url:'', thumbnail:'', description:'实践团来到商城县金刚台红军洞群，实地感受红军三年游击战争的艰苦环境。' },
  { id:'gal-011', type:'photo', title:'调研组在金刚台合影', location:'信阳市商城县', locationKey:'xinyang-shangcheng', date:'2026-07-14', tags:['金刚台','调研组','合影'], url:'', thumbnail:'', description:'调研组队员在金刚台红军洞群标志性景点前合影留念。' },
  { id:'gal-012', type:'photo', title:'调研报告发布会现场', location:'洛阳市', locationKey:'luoyang', date:'2026-07-16', tags:['调研报告','发布会','洛阳'], url:'', thumbnail:'', description:'调研组在洛阳师范学院举行调研报告发布会，向全校师生汇报调研成果。' },
  { id:'gal-013', type:'photo', title:'罗山一中红色宣讲现场', location:'信阳市罗山县', locationKey:'xinyang-luoshan', date:'2026-07-09', tags:['宣讲','罗山一中','党史课'], url:'', thumbnail:'', description:'宣讲团在罗山一中为200余名师生带来长征故事宣讲，反响热烈。' },
  { id:'gal-014', type:'video', title:'【航拍视频】红25军长征路线航拍记录', location:'河南省', locationKey:'henan', date:'2026-07-14', tags:['航拍','长征路线','视频'], url:'', thumbnail:'', description:'使用无人机航拍了红25军长征河南段的沿途风光，从空中俯瞰这段光辉历程。' },
  { id:'gal-015', type:'photo', title:'庾家河战斗遗址纪念亭', location:'南阳市西峡县', locationKey:'nanyang-xixia', date:'2026-07-11', tags:['庾家河','战斗遗址','纪念亭'], url:'', thumbnail:'', description:'队员们来到西峡县庾家河战斗遗址纪念亭，缅怀程子华、徐海东等在此负伤的红军将领。' },
  { id:'gal-016', type:'photo', title:'队员们在铁锁关前合影', location:'三门峡市卢氏县', locationKey:'sanmenxia-lushi', date:'2026-07-13', tags:['铁锁关','入陕','合影'], url:'', thumbnail:'', description:'红25军从兰草村北上穿越铁锁关进入陕西，队员们在此重走红25军入陕路线。' },
  { id:'gal-017', type:'photo', title:'卢氏县城红色标语墙', location:'三门峡市卢氏县', locationKey:'sanmenxia-lushi', date:'2026-07-12', tags:['卢氏','红色标语','遗迹'], url:'', thumbnail:'', description:'卢氏县城内保留了多处红军长征时期的红色标语墙，是珍贵的历史遗迹。' },
  { id:'gal-018', type:'photo', title:'实践团全体成员出征合影', location:'信阳市罗山县', locationKey:'xinyang-luoshan', date:'2026-07-08', tags:['出征','全体合影','何家冲'], url:'', thumbnail:'', description:'实践团15名成员在红25军长征出发地——何家冲，拍摄出征合影。' },
  { id:'gal-019', type:'photo', title:'歌剧组排练花絮', location:'洛阳市', locationKey:'luoyang', date:'2026-07-05', tags:['歌剧','排练','幕后'], url:'', thumbnail:'', description:'歌剧组在出发前紧锣密鼓地排练原创歌剧《红星照我去战斗》。' },
  { id:'gal-020', type:'photo', title:'调研问卷发放现场', location:'南阳市方城县', locationKey:'nanyang-fangcheng', date:'2026-07-10', tags:['调研','问卷','方城'], url:'', thumbnail:'', description:'调研组在独树镇周边村庄发放红色文化认知度调查问卷，收集一手数据。' }
]

/* ============================================================
 * 响应式状态
 * ============================================================ */
const rawItems = ref([...EMBEDDED_ITEMS])
const loaded = ref(false)
const error = ref(null)

/* ============================================================
 * 异步加载 /data/gallery.json
 * ============================================================ */
async function loadGallery() {
  if (loaded.value) return
  try {
    const res = await fetch('/data/gallery.json')
    if (res.ok) {
      const data = await res.json()
      if (Array.isArray(data) && data.length > 0) {
        rawItems.value = data
      }
    }
    loaded.value = true
  } catch (e) {
    error.value = e
    loaded.value = true
  }
}

/* ============================================================
 * 全部 / 筛选
 * ============================================================ */
const allItems = computed(() => [...rawItems.value])

/** 获取所有去重的地点列表 */
const allLocations = computed(() => {
  const map = new Map()
  for (const item of rawItems.value) {
    if (item.locationKey && item.location) {
      map.set(item.locationKey, item.location)
    }
  }
  return Array.from(map.entries()).map(([key, label]) => ({ key, label }))
})

/** 获取所有去重的时间（月份）列表 */
const allDates = computed(() => {
  const months = new Map()
  for (const item of rawItems.value) {
    const d = item.date?.slice(0, 7) // '2026-07'
    if (d) {
      const [year, month] = d.split('-')
      const label = `${parseInt(year)}年${parseInt(month)}月`
      months.set(d, label)
    }
  }
  return Array.from(months.entries()).map(([key, label]) => ({ key, label }))
})

/** 统计数据 */
const stats = computed(() => ({
  photo: rawItems.value.filter(i => i.type === 'photo').length,
  video: rawItems.value.filter(i => i.type === 'video').length,
  total: rawItems.value.length
}))

/** 按条件筛选
 * @param {object} filters
 * @param {string|null} filters.type  — photo | video | null(全部)
 * @param {string|null} filters.locationKey — null(全部)
 * @param {string|null} filters.dateKey   — null(全部) 格式：YYYY-MM
 */
function filterItems({ type, locationKey, dateKey } = {}) {
  return [...rawItems.value].filter(item => {
    if (type && type !== 'all' && item.type !== type) return false
    if (locationKey && item.locationKey !== locationKey) return false
    if (dateKey && !item.date?.startsWith(dateKey)) return false
    return true
  }).sort((a, b) => new Date(b.date) - new Date(a.date))
}

/** 按 ID 查找 */
function getById(id) {
  return rawItems.value.find(i => i.id === id) || null
}

/* ============================================================
 * 导出
 * ============================================================ */
export function useGallery() {
  return {
    items: allItems,
    locations: allLocations,
    dates: allDates,
    stats,
    loaded,
    error,
    loadGallery,
    filterItems,
    getById,
    EMBEDDED_ITEMS
  }
}
