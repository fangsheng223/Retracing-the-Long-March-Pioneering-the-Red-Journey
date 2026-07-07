<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useSearch } from '../composables/useSearch'
import { toggleLocale } from '../i18n'

const route = useRoute()
const { t, locale } = useI18n()
const { searchTerm, setQuery } = useSearch()

const searchOpen = ref(false)
const inputRef = ref(null)

const navItems = computed(() => [
  { to: '/',           label: t('nav.home'),        key: 'home' },
  { to: '/map',        label: t('nav.map'),         key: 'map' },
  { to: '/stories',    label: t('nav.stories'),      key: 'stories' },
  { to: '/research',    label: t('nav.research'),     key: 'research' },
  { to: '/red-articles',label: t('nav.redArticles'), key: 'red-articles' },
  { to: '/gallery',    label: t('nav.gallery'),      key: 'gallery' },
  { to: '/team',        label: t('nav.about'),       key: 'about' },
  { to: '/join',        label: t('nav.join'),        key: 'join' }
])

function toggleSearch() {
  searchOpen.value = !searchOpen.value
  if (searchOpen.value) {
    setTimeout(() => inputRef.value && inputRef.value.focus(), 50)
  } else {
    setQuery('')
  }
}

function onSearchInput(e) {
  setQuery(e.target.value)
}

function clearSearch() {
  setQuery('')
  if (inputRef.value) inputRef.value.value = ''
}

const isEn = computed(() => locale.value === 'en-US')

onMounted(() => {
  const onScroll = () => {
    const header = document.getElementById('siteHeader')
    if (!header) return
    if (window.scrollY > 50) header.classList.add('scrolled')
    else header.classList.remove('scrolled')
  }
  window.addEventListener('scroll', onScroll, { passive: true })
})
</script>

<template>
  <header class="site-header" id="siteHeader">
    <div class="container">
      <nav class="nav">
        <RouterLink to="/" class="nav-logo">
          <span class="nav-logo-mark" aria-hidden="true">
            <img src="/logo.png" alt="重走长征路·先锋踏红途" />
          </span>
          <span class="nav-logo-text-wrap">
            <span class="nav-logo-text">{{ t('brand.logoText') }}</span>
            <span class="nav-logo-sub">{{ t('brand.logoSub') }}</span>
          </span>
        </RouterLink>

        <ul class="nav-menu">
          <li v-for="item in navItems" :key="item.key">
            <RouterLink :to="item.to" :class="{ active: route.path === item.to }">{{ item.label }}</RouterLink>
          </li>
        </ul>

        <div class="nav-tools">
          <div class="nav-search-wrap" :class="{ open: searchOpen }">
            <button class="nav-search" :title="t('nav.search')" :aria-label="t('nav.search')" @click="toggleSearch">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
              </svg>
            </button>
            <input
              ref="inputRef"
              class="nav-search-input"
              type="search"
              :value="searchTerm"
              @input="onSearchInput"
              :placeholder="t('search.placeholder')"
            />
            <button v-if="searchOpen && searchTerm" class="nav-search-clear" :title="t('search.close')" @click="clearSearch">×</button>
          </div>
          <button class="nav-lang" :class="{ active: isEn }" :title="t('nav.lang')" @click="toggleLocale">{{ t('nav.lang') }}</button>
        </div>
      </nav>
    </div>
  </header>
</template>