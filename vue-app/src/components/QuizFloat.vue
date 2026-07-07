<script setup>
import { ref, computed, onMounted } from 'vue'

// 响应式状态
const allQuestions = ref([])
const quizPool = ref([]) // 随机抽取的10道题
const open = ref(false)
const cur = ref(0)
const score = ref(0)
const selected = ref(null)
const showResult = ref(false)
const finished = ref(false)
const shake = ref(false)
const loading = ref(true)

// 抽取随机10题
function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function pick10() {
  quizPool.value = shuffle(allQuestions.value).slice(0, 10)
  cur.value = 0
  score.value = 0
  selected.value = null
  showResult.value = false
  finished.value = false
}

onMounted(async () => {
  try {
    const res = await fetch('/data/quiz.json')
    if (res.ok) {
      allQuestions.value = await res.json()
    } else {
      allQuestions.value = []
    }
  } catch {
    allQuestions.value = []
  }
  loading.value = false
})

const total = computed(() => quizPool.value.length)
const progress = computed(() => total.value > 0 ? Math.round((cur.value / total.value) * 100) : 0)

const openQuiz = () => {
  if (quizPool.value.length === 0 && allQuestions.value.length > 0) {
    pick10()
  }
  open.value = true
}

const closeQuiz = () => {
  open.value = false
}

const restart = () => {
  pick10()
}

const pick = (i) => {
  if (showResult.value || !quizPool.value[cur.value]) return
  selected.value = i
  showResult.value = true
  if (i === quizPool.value[cur.value].answer) score.value++
  if (i !== quizPool.value[cur.value].answer) shake.value = true
  setTimeout(() => { shake.value = false }, 400)
}

const nextQ = () => {
  if (cur.value + 1 >= total.value) {
    finished.value = true
    return
  }
  cur.value++
  selected.value = null
  showResult.value = false
}

const medal = computed(() => {
  const s = score.value
  const t = total.value
  if (t === 0) return ''
  if (s >= 9) return '🏆 长征英雄'
  if (s >= 7) return '🥇 红色传人'
  if (s >= 5) return '🥈 红军新兵'
  if (s >= 3) return '🥉 学有所成'
  return '💪 仍需努力'
})

const currentQ = computed(() => quizPool.value[cur.value] || null)
</script>

<template>
  <!-- 悬浮按钮 -->
  <div
    style="
      position: fixed;
      right: 24px;
      bottom: 24px;
      z-index: 90;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
    "
  >
    <button
      @click="openQuiz"
      title="党史答题闯关"
      :style="{
        width: '56px',
        height: '56px',
        borderRadius: '50%',
        border: 'none',
        background: 'linear-gradient(135deg, var(--red-primary), var(--red-deep))',
        color: '#fff',
        cursor: 'pointer',
        boxShadow: '0 8px 24px rgba(200,16,46,0.35)',
        fontSize: '24px',
        transform: shake ? 'translateX(-4px)' : 'translateX(0)',
        transition: 'transform 0.1s, box-shadow 0.3s',
        animation: 'qfPulse 2.2s ease-in-out infinite'
      }"
    >
      <span style="font-weight:700;font-family:var(--font-serif);">答</span>
    </button>
    <div
      style="
        background:rgba(0,0,0,0.7);
        color:#fff;
        font-size:12px;
        padding:4px 10px;
        border-radius:10px;
        pointer-events:none;
        letter-spacing:1px;
      "
    >闯关答题</div>
  </div>

  <!-- 答题弹窗 -->
  <Transition name="qf">
    <div
      v-if="open"
      @click.self="closeQuiz"
      style="
        position:fixed;
        inset:0;
        background:rgba(0,0,0,0.55);
        backdrop-filter:blur(4px);
        z-index:100;
        display:flex;
        align-items:center;
        justify-content:center;
        padding:20px;
      "
    >
      <div
        style="
          background:linear-gradient(160deg, var(--red-deep), var(--ink-black));
          color:#fff;
          border-radius:16px;
          width:100%;
          max-width:560px;
          box-shadow:0 20px 60px rgba(0,0,0,0.5);
          overflow:hidden;
          border:1px solid rgba(255,215,0,0.15);
        "
      >
        <!-- 标题栏 -->
        <div style="
          padding:18px 24px;
          background:linear-gradient(135deg,var(--red-primary),var(--red-deep));
          display:flex;
          justify-content:space-between;
          align-items:center;
        ">
          <div>
            <div style="font-size:12px;letter-spacing:3px;opacity:0.7;">PARTY HISTORY CHALLENGE</div>
            <div style="font-size:20px;font-family:var(--font-serif);font-weight:700;letter-spacing:2px;">党 史 答 题 闯 关</div>
          </div>
          <button
            @click="closeQuiz"
            style="width:32px;height:32px;border-radius:50%;border:none;background:rgba(255,255,255,0.2);color:#fff;font-size:18px;cursor:pointer;"
          >×</button>
        </div>

        <!-- 加载中 -->
        <div v-if="loading" style="padding:60px 32px;text-align:center;">
          <div style="font-size:32px;opacity:0.5;margin-bottom:12px;">📋</div>
          <p style="font-size:15px;opacity:0.7;">题库加载中...</p>
        </div>

        <!-- 无题库 -->
        <div v-else-if="allQuestions.length === 0" style="padding:60px 32px;text-align:center;">
          <div style="font-size:48px;opacity:0.4;margin-bottom:12px;">📭</div>
          <p style="font-size:15px;opacity:0.8;margin-bottom:20px;">题库为空，请联系管理员添加题目</p>
          <button class="btn btn-primary" @click="closeQuiz" style="padding:10px 24px;">关闭</button>
        </div>

        <!-- 已结束 -->
        <div v-else-if="finished" style="padding:40px 32px;text-align:center;">
          <div style="font-size:64px;margin-bottom:12px;">{{ medal[0] }}</div>
          <div style="font-size:24px;font-family:var(--font-serif);font-weight:700;color:var(--gold-light);margin-bottom:8px;">{{ medal }}</div>
          <p style="font-size:16px;line-height:1.8;opacity:0.9;">您答对了 {{ score }} / {{ total }} 题</p>
          <p style="font-size:13px;line-height:1.8;opacity:0.6;margin-top:8px;">
            {{
              score >= 9 ? '真是红色基因的传承者，长征故事了然于胸！' :
              score >= 7 ? '已是一个合格的红军传人！' :
              score >= 5 ? '掌握了不少党史知识，继续加油！' :
              '建议回到《长征故事》页复习一下，再战一次吧。'
            }}
          </p>
          <div style="display:flex;gap:12px;justify-content:center;margin-top:24px;">
            <button class="btn btn-primary" @click="restart" style="padding:10px 24px;">再来一次</button>
            <button class="btn btn-ghost" @click="closeQuiz" style="padding:10px 24px;border-color:rgba(255,255,255,0.3);color:#fff;">关闭</button>
          </div>
        </div>

        <!-- 答题中 -->
        <div v-else style="padding:28px 28px 32px;">
          <!-- 进度 -->
          <div style="display:flex;justify-content:space-between;font-size:12px;opacity:0.7;letter-spacing:2px;margin-bottom:8px;">
            <span>第 {{ cur + 1 }} / {{ total }} 题</span>
            <span>已得 {{ score }} 分</span>
          </div>
          <div style="height:6px;background:rgba(255,255,255,0.1);border-radius:3px;overflow:hidden;margin-bottom:24px;">
            <div :style="{height:'100%',width: progress + '%',background:'linear-gradient(90deg,var(--red-primary),var(--gold-primary))',transition:'width 0.4s'}"></div>
          </div>

          <!-- 题面 -->
          <div style="margin-bottom:8px;">
            <span
              v-if="currentQ.category"
              style="display:inline-block;padding:2px 10px;background:rgba(255,215,0,0.15);color:#FFD700;border-radius:999px;font-size:11px;letter-spacing:1px;margin-bottom:10px;"
            >{{ currentQ.category }}</span>
          </div>
          <h3 style="font-size:20px;font-family:var(--font-serif);line-height:1.6;margin-bottom:14px;">{{ currentQ.q }}</h3>
          <div style="font-size:12px;color:var(--gold-light);opacity:0.7;margin-bottom:18px;letter-spacing:1px;">💡 {{ currentQ.hint }}</div>

          <!-- 选项 -->
          <div style="display:grid;grid-template-columns:1fr;gap:10px;">
            <button
              v-for="(opt, i) in currentQ.options"
              :key="i"
              @click="pick(i)"
              :disabled="showResult"
              :style="{
                padding: '14px 18px',
                textAlign: 'left',
                border: '1.5px solid ' + (
                  !showResult ? 'rgba(255,255,255,0.18)' :
                  i === currentQ.answer ? 'rgba(76,217,100,0.8)' :
                  i === selected ? 'rgba(255,80,80,0.8)' : 'rgba(255,255,255,0.12)'
                ),
                background: (
                  !showResult ? 'rgba(255,255,255,0.04)' :
                  i === currentQ.answer ? 'rgba(76,217,100,0.15)' :
                  i === selected ? 'rgba(255,80,80,0.15)' : 'rgba(255,255,255,0.04)'
                ),
                color: '#fff',
                borderRadius: '10px',
                cursor: showResult ? 'default' : 'pointer',
                fontSize: '15px',
                fontFamily: 'var(--font-sans)',
                transition: 'all 0.2s',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }"
            >
              <span>{{ ['A', 'B', 'C', 'D'][i] }}. {{ opt }}</span>
              <span v-if="showResult" style="font-size:18px;">
                {{
                  i === currentQ.answer ? '✓' :
                  i === selected ? '✗' : ''
                }}
              </span>
            </button>
          </div>

          <!-- 反馈 -->
          <div v-if="showResult" style="margin-top:22px;display:flex;justify-content:space-between;align-items:center;gap:12px;">
            <div :style="{fontSize:'13px', color: selected === currentQ.answer ? '#6dd47e' : '#ff6b6b'}">
              {{
                selected === currentQ.answer
                  ? '✓ 回答正确！'
                  : '✗ 正确答案：' + ['A', 'B', 'C', 'D'][currentQ.answer] + '. ' + currentQ.options[currentQ.answer]
              }}
            </div>
            <button class="btn btn-primary" @click="nextQ" style="padding:8px 20px;">
              {{ cur + 1 >= total ? '查看成绩' : '下一题' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
@keyframes qfPulse {
  0%, 100% { box-shadow: 0 8px 24px rgba(200,16,46,0.35); }
  50%      { box-shadow: 0 8px 32px rgba(200,16,46,0.6); transform: scale(1.05); }
}
.qf-enter-active, .qf-leave-active { transition: opacity 0.25s ease; }
.qf-enter-from, .qf-leave-to { opacity: 0; }
.qf-enter-active > div, .qf-leave-active > div { transition: transform 0.3s cubic-bezier(0.4,0,0.2,1); }
.qf-enter-from > div { transform: translateY(30px) scale(0.95); }
.qf-leave-to   > div { transform: translateY(20px) scale(0.96); }
</style>
