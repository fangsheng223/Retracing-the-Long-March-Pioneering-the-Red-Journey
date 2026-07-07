<script setup>
const roles = [
  { name: '总指挥', count: 1, desc: '统筹整体行程、安全、对外联络' },
  { name: '网页组', count: 3, desc: '负责本站开发与维护' },
  { name: '新媒体组', count: 3, desc: '推文、短视频、摄影' },
  { name: '调研组', count: 3, desc: '问卷、访谈、报告撰写' },
  { name: '歌剧组', count: 2, desc: '原创歌剧创作与演出' },
  { name: '宣讲组', count: 3, desc: '党史宣讲、红色故事讲述' }
]
</script>

<template>
  <section class="placeholder-hero">
    <div class="container">
      <div class="hero-badge"><span class="hero-badge-dot"></span><span>OUR TEAM</span></div>
      <h1 style="color:#fff;font-size:48px;margin:20px 0;">我 们 是 谁</h1>
      <p style="color:var(--gold-light);font-size:16px;letter-spacing:4px;">洛阳师范学院鸿都书院二号学生社区<br>长征实践团</p>
    </div>
  </section>

  <section class="placeholder-body">
    <div class="container">
      <div class="sec-header">
        <div class="sec-tag">DIVISION OF LABOR</div>
        <h2 class="sec-title"><span class="sec-title-deco">岗 位 分 工</span></h2>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-bottom:60px;">
        <div v-for="r in roles" :key="r.name" style="background:#fff;padding:32px;border-radius:12px;text-align:center;box-shadow:var(--shadow-sm);border:1px solid var(--gray-100);transition:all 0.3s;" @mouseover="(e) => e.currentTarget.style.transform='translateY(-4px)'" @mouseleave="(e) => e.currentTarget.style.transform=''">
          <div style="width:64px;height:64px;margin:0 auto 16px;background:linear-gradient(135deg,var(--red-primary),var(--red-deep));border-radius:50%;display:flex;align-items:center;justify-content:center;color:#FFD700;font-size:24px;font-family:var(--font-mono);font-weight:700;">{{ r.count }}</div>
          <h3 style="font-size:20px;color:var(--ink-black);font-family:var(--font-serif);margin-bottom:8px;">{{ r.name }}</h3>
          <p style="font-size:13px;color:var(--gray-700);line-height:1.6;">{{ r.desc }}</p>
        </div>
      </div>

    </div>
  </section>
</template>
