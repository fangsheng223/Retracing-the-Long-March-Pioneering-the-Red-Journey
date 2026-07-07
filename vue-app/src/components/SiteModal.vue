<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUiStore } from '../stores/ui'
import { useNews } from '../composables/useNews'
import { TYPE_CONFIG } from '../data/sites'

const router = useRouter()
const ui = useUiStore()
const { getByCategory } = useNews()

const site = computed(() => ui.currentSite)
const cfg = computed(() => site.value ? TYPE_CONFIG[site.value.type] : null)

const close = () => ui.closeSite()

// 点击"查看新闻"按钮：根据遗址 ID 找对应的实践纪实文章
function goToSiteNews() {
  if (!site.value) return
  const articles = getByCategory('shijian-jishi', 999)
  const linked = articles.find(a => a.linkedSiteId === site.value.id)
  if (linked) {
    close()
    router.push({ name: 'article', params: { id: linked.id } })
  }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="ui.siteModalVisible" class="modal-overlay" @click.self="close">
      <div class="modal-box" v-if="site">
        <div class="modal-header" :style="{background: `linear-gradient(135deg, ${cfg.color}, #1a1a1a)`}">
          <button class="modal-close" @click="close">×</button>
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <div style="flex:1;">
              <div style="font-size:12px;letter-spacing:3px;opacity:0.8;">{{ cfg.name }} · {{ site.level === 'national' ? '国家级' : '省级' }}</div>
              <div style="font-size:26px;font-weight:900;font-family:var(--font-serif);letter-spacing:3px;margin-top:4px;">★ {{ site.name }}</div>
              <div style="font-size:13px;opacity:0.85;margin-top:2px;">📍 {{ site.city }}</div>
            </div>
            <div :style="{
              padding:'6px 14px',
              borderRadius:'999px',
              fontSize:'13px',
              fontWeight:'700',
              background: site.visited ? 'rgba(34,197,94,0.25)' : 'rgba(255,193,7,0.25)',
              color: site.visited ? '#4ade80' : '#fbbf24',
              border: `1px solid ${site.visited ? 'rgba(34,197,94,0.4)' : 'rgba(255,193,7,0.4)'}`,
              flexShrink:'0'
            }">
              {{ site.visited ? '✓ 已走访' : '○ 未走访' }}
            </div>
          </div>
        </div>
        <div class="modal-body">
          <p style="font-size:15px;line-height:1.8;color:var(--gray-700);margin-bottom:20px;">{{ site.detail }}</p>
          <div style="padding:14px;background:var(--red-wash);border-radius:8px;border-left:3px solid var(--red-primary);">
            <div style="font-size:12px;color:var(--gray-500);letter-spacing:2px;margin-bottom:4px;">SITE SUMMARY</div>
            <div style="font-size:14px;color:var(--ink-black);">{{ site.summary }}</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:16px;">
            <span v-for="t in site.tags" :key="t" style="padding:4px 12px;background:var(--gold-light);color:var(--gold-deep);border-radius:4px;font-size:12px;">{{ t }}</span>
          </div>
          <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--gray-100);display:flex;justify-content:flex-end;">
            <button class="btn btn-primary" style="padding:8px 20px;font-size:13px;" @click="goToSiteNews">查看新闻 →</button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-body {
  max-height: 420px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--gray-300) transparent;
}
.modal-body::-webkit-scrollbar { width: 4px; }
.modal-body::-webkit-scrollbar-track { background: transparent; }
.modal-body::-webkit-scrollbar-thumb { background: var(--gray-300); border-radius: 2px; }
</style>
