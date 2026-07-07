<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useNews } from '../composables/useNews'

const router = useRouter()
const { loadNews, getByCategory, buildCardData } = useNews()

// ── 硬编码的长征事件（必须在轮播逻辑之前定义，因为轮播依赖 figures.length） ──
const events = [
  { date: '1934.11.16', title: '何家冲出发', desc: '2980余名红军将士在罗山何家冲集结出发，开始长征' },
  { date: '1934.11.20', title: '进抵桐柏山区', desc: '突破敌人在豫南的封锁，进入桐柏山区' },
  { date: '1934.11.26', title: '独树镇战役', desc: '与敌激战于方城独树镇七里岗，血战突围，奠定入陕基础' },
  { date: '1934.12.05', title: '卢氏突围', desc: '在当地货郎陈廷贤带路下，穿越七十二道水峪河，胜利入陕' },
  { date: '1934.12.10', title: '进入陕南', desc: '从兰草直扑铁锁关，胜利进入陕南地区' },
  { date: '1935.08.21', title: '吴焕先牺牲', desc: '政委吴焕先在甘肃泾川四坡村战斗中壮烈牺牲，年仅28岁' },
  { date: '1935.09.15', title: '到达陕北', desc: '与红26军会师，合编为红15军团，后多次受到毛主席表扬' }
]

const figures = [
  { name: '程子华', role: '红25军军长', rank: '全国政协副主席', tag: '领导长征', color: '#C8102E', initial: '程',
    bio: '山西运城人，1905年生，黄埔军校武汉分校毕业。1934年受周恩来委派赴鄂豫皖任红25军军长，11月16日与吴焕先、徐海东率2900余名将士从何家冲出发长征。庾家河战斗中双手中弹负伤，留下了终生残疾。建国后任全国政协副主席。' },
  { name: '徐海东', role: '红25军副军长 → 军长', rank: '开国大将', tag: '虎将传奇', color: '#8B0000', initial: '徐',
    bio: '湖北大悟人，1900年生，窑工出身，因作战勇猛被称为"徐老虎"。1934年11月与程子华、吴焕先率部长征。庾家河战斗中被子弹从左眼底下打入、后颈穿出，昏迷5天，醒后躺在担架上指挥。毛泽东称其"对中国革命有大功的人"。' },
  { name: '吴焕先', role: '红25军政治委员', rank: '1935年8月21日牺牲', tag: '军魂永驻', color: '#A87C2A', initial: '吴',
    bio: '湖北黄安人，1907年生，被誉为"红25军之魂"。独树镇战斗中率部就地反击，击退敌军。1935年8月21日在甘肃泾川四坡村指挥战斗时身先士卒，遭敌偷袭壮烈牺牲，年仅28岁。' },
  { name: '陈廷贤', role: '带路货郎', rank: '军史布衣第一人', tag: '军民情深', color: '#D4A24C', initial: '陈',
    bio: '山西泽州人，1911年生，肩挑货担往返于晋豫陕间。1934年12月主动为红25军指引"油盐小道"，带路四天三夜绕出卢氏险境，使红军跳出国民党40余团的围追堵截。谢绝15块大洋酬金，仅收一张纸条。1984年病逝，1985年被中央军委载入红25军战史。' },
  { name: '戴季英', role: '红25军参谋长', rank: '鄂豫陕省委委员', tag: '军中枢机', color: '#6B4423', initial: '戴',
    bio: '湖北红安人，1906年生，红25军重要创始人之一。担任军参谋长参与指挥长征全过程，与程子华、徐海东、吴焕先共同决策军机大事。鄂豫陕省委成立后任委员。建国后在河南任职。' },
  { name: '郑位三', role: '红25军政治部主任', rank: '中共中央委员', tag: '政治保障', color: '#1F4068', initial: '郑',
    bio: '湖北红安人，1902年生，鄂豫皖根据地重要领导人之一。何家冲出发时任军政治部主任，与程子华、徐海东、吴焕先共同领导红25军长征，是长征途中政治工作的核心组织者。建国后任中共中央委员。' },
  { name: '韩先楚', role: '红25军营长', rank: '开国上将', tag: '旋风司令', color: '#C8102E', initial: '韩',
    bio: '湖北黄安人，1913年生，红25军特务四大队战士出身，与刘震、陈先瑞同班，被称为"将军班"。板桥镇战斗中率1营抢占山头掩护徐海东突围。建国后历任志愿军副司令员、福州军区司令员，被誉为"旋风司令"。' },
  { name: '叶光宏', role: '第224团团长', rank: '1935年牺牲', tag: '烈士永生', color: '#4A4A4A', initial: '叶',
    bio: '红25军第224团团长，庾家河战斗中一条腿被打断，仍坚持指挥作战，最终壮烈牺牲，年仅20岁。该团七连一挺轻机枪，接连牺牲4名射手仍坚持射击。代表了红25军普通指战员不怕牺牲的英雄气概。' }
]

// 轮播逻辑（figures 已定义，现在可以引用）
const N = figures.length
const loopedFigures = [...figures, ...figures]
const trackEl = ref(null)
const containerW = ref(0)
const index = ref(0)
const animating = ref(true)
const paused = ref(false)

const TRANS_MS = 800
const INTERVAL_MS = 3500
const cardW = computed(() => (containerW.value || 0) / 4)
const offset = computed(() => index.value * cardW.value)
const activeIndex = computed(() => index.value % N)

let timer = null

const updateWidth = () => {
  if (trackEl.value) containerW.value = trackEl.value.clientWidth
}
const startAuto = () => { stopAuto(); timer = setInterval(() => { if (!paused.value) next() }, INTERVAL_MS) }
const stopAuto = () => { if (timer) { clearInterval(timer); timer = null } }

const next = () => {
  if (index.value >= N) {
    animating.value = false
    index.value = 0
    requestAnimationFrame(() => requestAnimationFrame(() => { animating.value = true }))
    return
  }
  if (index.value === N - 1) {
    animating.value = true
    index.value = N
    setTimeout(() => {
      animating.value = false
      index.value = 0
      requestAnimationFrame(() => requestAnimationFrame(() => { animating.value = true }))
    }, TRANS_MS)
    return
  }
  animating.value = true
  index.value++
}

const prev = () => {
  if (index.value <= 0) {
    animating.value = false
    index.value = N - 1
    requestAnimationFrame(() => requestAnimationFrame(() => { animating.value = true }))
    return
  }
  animating.value = true
  index.value--
}

const goTo = (i) => {
  if (i === index.value) return
  animating.value = true
  index.value = i
  startAuto()
}

onMounted(async () => {
  await loadNews()
  updateWidth()
  window.addEventListener('resize', updateWidth)
  startAuto()
})
onBeforeUnmount(() => { stopAuto(); window.removeEventListener('resize', updateWidth) })

// ── 新闻 Tab 逻辑 ────────────────────────────────────────
const activeTab = ref('shijian') // 'shijian' | 'yingxiong'

const shijianArticles = computed(() =>
  getByCategory('shijian-jishi', 999).map(a => buildCardData(a))
)

const yingxiongArticles = computed(() =>
  getByCategory('yingxiong-renwu', 999).map(a => buildCardData(a))
)

const currentArticles = computed(() =>
  activeTab.value === 'shijian' ? shijianArticles.value : yingxiongArticles.value
)

function goToArticle(id) {
  router.push({ name: 'article', params: { id } })
}

function formatViews(v) {
  if (v >= 10000) return (v / 10000).toFixed(1) + 'w'
  return v.toLocaleString()
}

// 英雄人物卡片点击：跳转到对应新闻（如果有的话）
function onFigureClick(figure) {
  const linked = yingxiongArticles.value.find(a => a.id.startsWith('art-005') && figure.name.includes('程子华'))
    || yingxiongArticles.value.find(a => a.id.startsWith('art-006') && figure.name.includes('徐海东'))
    || yingxiongArticles.value.find(a => figure.name.includes('吴焕先') && a.tag === '英雄人物')
    || yingxiongArticles.value.find(a => figure.name.includes('陈廷贤') && a.tag === '英雄人物')
    || yingxiongArticles.value.find(a => figure.name.includes('韩先楚') && a.tag === '英雄人物')
  if (linked) {
    router.push({ name: 'article', params: { id: linked.id } })
  }
}

// ── 新闻 Tab 逻辑</script>

<template>
  <section class="placeholder-hero">
    <div class="container">
      <div class="hero-badge"><span class="hero-badge-dot"></span><span>LONG MARCH STORIES</span></div>
      <h1 style="color:#fff;font-size:48px;margin:20px 0;">长征故事</h1>
      <p style="color:var(--gold-light);font-size:16px;letter-spacing:4px;">铭记历史 · 传承精神</p>
    </div>
  </section>

  <section class="placeholder-body">
    <div class="container">
      <!-- ── 红25军长征大事记（保留不变） ─────────────────── -->
      <div class="sec-header">
        <div class="sec-tag">TIMELINE</div>
        <h2 class="sec-title"><span class="sec-title-deco">红25军长征大事记</span></h2>
      </div>
      <div style="position:relative;max-width:800px;margin:0 auto;padding-left:40px;border-left:2px solid var(--red-primary);">
        <div v-for="(e, i) in events" :key="i" style="position:relative;margin-bottom:40px;">
          <div style="position:absolute;left:-49px;top:0;width:16px;height:16px;background:var(--red-primary);border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 2px var(--red-primary);"></div>
          <div style="font-family:var(--font-mono);color:var(--red-primary);font-weight:700;letter-spacing:2px;margin-bottom:6px;">{{ e.date }}</div>
          <h3 style="font-size:22px;color:var(--ink-black);font-family:var(--font-serif);margin-bottom:8px;">{{ e.title }}</h3>
          <p style="color:var(--gray-700);font-size:14px;line-height:1.8;">{{ e.desc }}</p>
        </div>
      </div>

      <!-- ── 红25军长征大事记（保留不变） ─────────────────── -->
      <div class="sec-header">
        <div class="sec-tag">TIMELINE</div>
        <h2 class="sec-title"><span class="sec-title-deco">红25军长征大事记</span></h2>
      </div>

      <div
        style="position:relative;max-width:1200px;margin:0 auto;"
        @mouseenter="paused = true"
        @mouseleave="paused = false"
      >
        <button
          @click="prev" aria-label="上一位"
          style="position:absolute;left:-24px;top:50%;transform:translateY(-50%);width:48px;height:48px;border-radius:50%;background:#fff;border:2px solid var(--red-primary);color:var(--red-primary);font-size:24px;cursor:pointer;box-shadow:var(--shadow-md);z-index:2;display:flex;align-items:center;justify-content:center;transition:all 0.3s;"
          @mouseover="(e) => { e.currentTarget.style.background='var(--red-primary)'; e.currentTarget.style.color='#fff' }"
          @mouseleave="(e) => { e.currentTarget.style.background='#fff'; e.currentTarget.style.color='var(--red-primary)' }"
        >‹</button>
        <button
          @click="next" aria-label="下一位"
          style="position:absolute;right:-24px;top:50%;transform:translateY(-50%);width:48px;height:48px;border-radius:50%;background:#fff;border:2px solid var(--red-primary);color:var(--red-primary);font-size:24px;cursor:pointer;box-shadow:var(--shadow-md);z-index:2;display:flex;align-items:center;justify-content:center;transition:all 0.3s;"
          @mouseover="(e) => { e.currentTarget.style.background='var(--red-primary)'; e.currentTarget.style.color='#fff' }"
          @mouseleave="(e) => { e.currentTarget.style.background='#fff'; e.currentTarget.style.color='var(--red-primary)' }"
        >›</button>

        <div ref="trackEl" style="overflow:hidden;padding:0 4px;">
          <div
            :style="{
              display:'flex',
              transition: animating ? `transform ${TRANS_MS}ms cubic-bezier(0.4, 0, 0.2, 1)` : 'none',
              transform: `translateX(-${offset}px)`,
              willChange: 'transform'
            }"
          >
            <div
              v-for="(f, i) in loopedFigures"
              :key="i"
              style="flex: 0 0 25%; padding: 0 12px; box-sizing: border-box;"
            >
              <div
                style="background:#fff;border-radius:12px;padding:24px;text-align:center;box-shadow:var(--shadow-sm);border-top:3px solid var(--red-primary);position:relative;overflow:hidden;height:100%;transition:all 0.3s;cursor:pointer;"
                @click="onFigureClick(f)"
                @mouseover="(e) => { e.currentTarget.style.transform='translateY(-6px)'; e.currentTarget.style.boxShadow='var(--shadow-md)' }"
                @mouseleave="(e) => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='var(--shadow-sm)' }"
              >
                <div :style="{position:'absolute',top:'12px',right:'-30px',background: f.color, color:'#fff', padding:'2px 36px', fontSize:'11px', transform:'rotate(45deg)', fontWeight:600, letterSpacing:'1px'}">
                  {{ f.tag }}
                </div>
                <div :style="{width:'80px',height:'80px',margin:'0 auto 16px',background:`linear-gradient(135deg, ${f.color}, #1a1a1a)`,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'#FFD700',fontSize:'32px',fontFamily:'var(--font-serif)',boxShadow:'0 4px 16px rgba(0,0,0,0.15)'}">
                  {{ f.initial || f.name[0] }}
                </div>
                <h4 style="font-size:18px;color:var(--ink-black);margin-bottom:4px;font-family:var(--font-serif);">{{ f.name }}</h4>
                <div style="font-size:12px;color:var(--gold-deep);letter-spacing:2px;margin-bottom:6px;font-weight:600;">{{ f.role }}</div>
                <div style="font-size:11px;color:var(--gray-500);margin-bottom:12px;letter-spacing:1px;">{{ f.rank }}</div>
                <p style="font-size:12.5px;color:var(--gray-700);line-height:1.7;text-align:left;">{{ f.bio }}</p>
                <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--gray-100);font-size:12px;color:var(--red-primary);font-weight:600;">点击查看专题 →</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 指示器 -->
        <div style="display:flex;justify-content:center;gap:10px;margin-top:32px;">
          <button
            v-for="(f, i) in figures"
            :key="'dot-' + i"
            @click="goTo(i)"
            :style="{
              width: activeIndex === i ? '32px' : '10px',
              height:'10px',
              borderRadius:'5px',
              border:'none',
              cursor:'pointer',
              transition:'all 0.3s',
              background: activeIndex === i ? 'var(--red-primary)' : 'var(--gray-300)',
              padding: 0
            }"
            :aria-label="'第' + (i+1) + '位：' + f.name"
            :title="f.name"
          ></button>
        </div>
      </div>
    </div>
  </section>
</template>
