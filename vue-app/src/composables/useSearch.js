/**
 * 全局搜索 composable
 * 提供 searchTerm 状态，各 view 通过 useSearch() 拿到 query/setQuery
 * 在 SiteHeader 输入框统一控制
 */
import { ref } from 'vue'

const searchTerm = ref('')

export function useSearch() {
  function setQuery(v) {
    searchTerm.value = v
  }
  function clear() {
    searchTerm.value = ''
  }
  return { searchTerm, setQuery, clear }
}