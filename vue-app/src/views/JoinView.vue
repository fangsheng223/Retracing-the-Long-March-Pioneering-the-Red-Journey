<script setup>
import { ref } from 'vue'

// 弹幕列表（首屏填充满，再持续追加）
const baseMessages = [
  { user: '红色基因传承者', text: '愿长征精神代代相传！' },
  { user: '何家冲老乡', text: '欢迎大学生们来我们这里！' },
  { user: '校友王同学', text: '学弟学妹们加油！' },
  { user: '中学历史老师', text: '把党史讲活了，讲透了！' },
  { user: '大别山游客', text: '沿着红25军的足迹前行，心潮澎湃。' },
  { user: '学生党员李', text: '先辈洒热血，吾辈当自强！' },
  { user: '河南老乡', text: '为咱河南的英雄红军点赞！' },
  { user: '退休干部', text: '红色江山来之不易，要好好珍惜。' },
  { user: '小学生', text: '我也要做一名小英雄！' },
  { user: '师大张老师', text: '把论文写在祖国大地上，给你们点赞！' },
  { user: '志愿讲解员', text: '每一段历史都不应该被忘记。' },
  { user: '何家冲村民', text: '何家冲的杜鹃花又开了，等你们回来。' },
  { user: '青年团干', text: '新时代长征路，青年要走在前列。' },
  { user: '历史系毕业生', text: '先烈回眸应笑慰，擎旗自有后来人。' },
  { user: '红色研学团', text: '读万卷书，行万里路。' },
  { user: '陕北老乡', text: '欢迎来到陕北，红军的落脚点！' }
]

const newMessage = ref('')
const nickname = ref('')
const submittedCount = ref(0)
const messages = ref([...baseMessages])

const submit = () => {
  const t = (newMessage.value || '').trim()
  if (!t) return
  const nick = (nickname.value || '').trim() || '匿名网友'
  messages.value.push({ user: nick, text: t, isNew: true })
  submittedCount.value++
  newMessage.value = ''
  nickname.value = ''
}

// 视觉参数
const ROWS = 6
const getRow = (i) => i % ROWS
const getDuration = (i) => 18 + (i % 15)            // 18~32s
const getDelay = (i) => -(i * 2.1) % 14
const getSize = (i) => 26 + (i % 5) * 2             // 26~34px
const getColor = (i) => ['#FFD24D', '#FFB347', '#FFFFFF', '#FFE08A', '#FFC75F', '#FFFFFF', '#FFA94D'][i % 7]
const getOpacity = (i) => 0.85 + ((i * 7) % 15) / 100
const isNew = (m) => !!m.isNew
</script>

<template>
  <!-- 顶部 Hero 标题块 -->
  <section class="placeholder-hero">
    <div class="container">
      <div class="hero-badge"><span class="hero-badge-dot"></span><span>RESOURCES & JOIN US</span></div>
      <h1 style="color:#fff;font-size:48px;margin:20px 0;">资 源 共 建</h1>
      <p style="color:var(--gold-light);font-size:16px;letter-spacing:4px;">互动 · 留言 · 共建</p>
    </div>
  </section>

  <!-- 弹幕泳道（占据页面剩余空间，一直到 footer） -->
  <section class="placeholder-body" style="padding:0;position:relative;overflow:hidden;">
    <div ref="containerEl" class="barrage-track"
         style="position:relative;width:100vw;margin-left:calc(-50vw + 50%);min-height:92vh;height:92vh;overflow:hidden;padding:48px 0 72px;">
      <!-- 微弱暗化层（强化弹幕可读性，不影响页面色调） -->
      <div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(0,0,0,0.15), rgba(0,0,0,0.30) 50%, rgba(0,0,0,0.15));pointer-events:none;"></div>

      <!-- 顶部小节说明 -->
      <div style="position:relative;z-index:3;text-align:center;pointer-events:auto;">
        <h2 class="sec-title barrage-title" style="margin:24px 0 10px;">
          <span class="sec-title-deco" style="font-family:var(--font-serif);font-size:32px;color:var(--ink-black);">留 言 寄 语 墙</span>
        </h2>
        <p style="color:var(--gray-700);font-size:14px;letter-spacing:2px;">对党说句话 · 给实践团留言</p>
      </div>

      <!-- 弹幕通道 -->
      <div style="position:absolute;inset:130px 0 100px 0;pointer-events:none;">
        <div
          v-for="(m, i) in messages"
          :key="i"
          class="barrage-item"
          :style="{
            top: (getRow(i) * 70 + 10) + 'px',
            animationDuration: getDuration(i) + 's',
            animationDelay: getDelay(i) + 's',
            fontSize: getSize(i) + 'px',
            color: getColor(i),
            opacity: getOpacity(i)
          }"
        >
          <template v-if="isNew(m)">
            <span style="color:#FFD24D;font-weight:700;text-shadow:0 1px 4px rgba(0,0,0,0.7);">@{{ m.user }}</span>
            <span style="margin:0 10px;opacity:0.75;">:</span>
            <span style="text-shadow:0 2px 6px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.6);">{{ m.text }}</span>
          </template>
          <template v-else>
            <span style="opacity:0.95;color:#FFFFFF;text-shadow:0 2px 6px rgba(0,0,0,0.9), 0 0 2px rgba(0,0,0,0.7);">@{{ m.user }}</span>
            <span style="margin:0 8px;opacity:0.7;">:</span>
            <span style="text-shadow:0 2px 6px rgba(0,0,0,0.9), 0 0 2px rgba(0,0,0,0.7);">{{ m.text }}</span>
          </template>
        </div>
      </div>

      <!-- 底部"已发射"统计 -->
      <div v-if="submittedCount > 0" style="position:absolute;left:24px;bottom:24px;z-index:3;background:rgba(0,0,0,0.65);color:var(--gold-light);padding:8px 16px;border-radius:24px;font-size:13px;pointer-events:auto;letter-spacing:1px;backdrop-filter:blur(4px);">
        今日已发射 {{ submittedCount }} 条弹幕
      </div>

      <!-- 发送条：回到右下角 -->
      <form @submit.prevent="submit"
            style="position:absolute;right:24px;bottom:24px;z-index:5;background:rgba(255,255,255,0.95);backdrop-filter:blur(10px);border-radius:14px;padding:10px 12px;box-shadow:0 12px 40px rgba(0,0,0,0.35), 0 0 0 2px rgba(200,16,46,0.15);pointer-events:auto;display:flex;gap:8px;align-items:center;max-width:560px;width:520px;"
      >
        <input v-model="nickname" placeholder="您的称呼" style="width:120px;flex-shrink:0;padding:10px 12px;border:1px solid var(--gray-300);border-radius:8px;font-size:13px;outline:none;background:#fff;" />
        <input v-model="newMessage" placeholder="说点什么上墙吧..." style="flex:1;min-width:160px;padding:10px 12px;border:1px solid var(--gray-300);border-radius:8px;font-size:13px;outline:none;background:#fff;" />
        <button type="submit" class="btn btn-primary" style="padding:9px 18px;font-size:13px;flex-shrink:0;">发射</button>
      </form>
    </div>
  </section>
</template>

<style scoped>
@keyframes barrageMove {
  from { transform: translate3d(100vw, 0, 0); }
  to   { transform: translate3d(-100%, 0, 0); }
}
.barrage-item {
  position: absolute;
  left: 0;
  white-space: nowrap;
  font-family: var(--font-serif);
  font-weight: 700;
  animation-name: barrageMove;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  animation-play-state: running;
  will-change: transform;
  cursor: default;
  pointer-events: auto;
  letter-spacing: 0.5px;
}
.barrage-item:hover { animation-play-state: paused; }

/* 弹幕区场景下的小节标题装饰线调校：
   - "留言寄语墙" 左侧的金线远离文字避免与上方 MESSAGE WALL 胶囊视觉撞线
   - "MESSAGE WALL" 胶囊与下方标题保持节奏 */
.barrage-track .sec-title-deco { padding-left: 0; }
.barrage-track .sec-title-deco::before { left: -48px; width: 36px; }
.barrage-track .sec-title-deco::after  { right: -48px; width: 36px; }
/* sec-tag 红线在弹幕区里颜色取金，让它与上方暗化背景更协调 */
.barrage-track .sec-tag::before,
.barrage-track .sec-tag::after { background: var(--gold-primary); }
</style>
