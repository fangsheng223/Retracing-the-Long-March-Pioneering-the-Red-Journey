<script setup>
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
</script>

<template>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
            <span style="width:56px;height:56px;display:block;border-radius:50%;overflow:hidden;background:#fff;padding:2px;box-shadow:0 4px 16px rgba(0,0,0,0.3);">
              <img src="/logo.png" alt="重走长征路·先锋踏红途" style="width:100%;height:100%;object-fit:contain;display:block;" />
            </span>
            <div>
              <div style="font-family:var(--font-serif);font-size:22px;font-weight:900;color:#D4A24C;letter-spacing:4px;">{{ t('brand.logoText') }}</div>
              <div style="font-size:12px;color:rgba(255,255,255,0.4);letter-spacing:2px;">{{ t('brand.logoSub') }}</div>
            </div>
          </div>
          <p>洛阳师范学院「重走长征路·先锋踏红途」三下乡社会实践团队，2026年暑期重走红25军长征河南段（罗山何家冲→卢氏兰草），传承红色基因，助力乡村振兴。</p>
        </div>
        <div class="footer">
          <h4>快速导航</h4>
          <ul style="columns:2;column-gap:24px;padding-left:0;list-style:none;">
            <li><RouterLink to="/">{{ t('nav.home') }}</RouterLink></li>
            <li><RouterLink to="/map">{{ t('nav.map') }}</RouterLink></li>
            <li><RouterLink to="/stories">{{ t('nav.stories') }}</RouterLink></li>
            <li><RouterLink to="/research">{{ t('nav.research') }}</RouterLink></li>
            <li><RouterLink to="/red-articles">{{ t('nav.redArticles') }}</RouterLink></li>
            <li><RouterLink to="/gallery">{{ t('nav.gallery') }}</RouterLink></li>
            <li><RouterLink to="/team">{{ t('nav.about') }}</RouterLink></li>
            <li><RouterLink to="/join">{{ t('nav.join') }}</RouterLink></li>
          </ul>
        </div>
        <div class="footer">
          <h4>合作伙伴</h4>
          <ul>
            <li><a href="https://sites.lynu.edu.cn/" target="_blank" rel="noopener">洛阳师范学院官网</a></li>
            <li><a href="https://sites.lynu.edu.cn/hdsyehsq/index.htm" target="_blank" rel="noopener">洛阳师范学院鸿都书院二号学生社区</a></li>
            <li><a href="http://www.hndagp.cn/" target="_blank" rel="noopener">大别山干部学院</a></li>
            <li><a href="https://www.hnsgdb.cn/" target="_blank" rel="noopener">河南师范大学红色资源中心</a></li>
          </ul>
        </div>
        <div class="footer">
          <h4>联系我们</h4>
          <ul>
            <li><a href="mailto:hongtu2026@lynu.edu.cn">hongtu2026@lynu.edu.cn</a></li>
            <li><a href="https://sites.lynu.edu.cn/hdsyehsq/index.htm" target="_blank" rel="noopener">鸿都书院二号学生社区</a></li>
            <li><a href="https://lyun.edu.cn/" target="_blank" rel="noopener">洛阳市伊滨区吉庆路6号</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <div>© 2026 「重走长征路·先锋踏红途」三下乡实践团 · 洛阳师范学院鸿都书院二号学生社区</div>
        <div style="margin-top:8px;">仅供学习交流使用 · 洛阳市伊滨区吉庆路6号</div>
      </div>
    </div>
  </footer>
</template>