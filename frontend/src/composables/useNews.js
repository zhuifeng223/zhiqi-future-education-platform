import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { matchesNewsCategory, newsSections, newsTabs } from '../config/portal'
import { platform } from '../stores/platform'

const pageSize = 4
export function useNews() {
  const route = useRoute()
  const router = useRouter()
  const section = computed(() => {
    const key = route.query.section
    return typeof key === 'string' && Object.hasOwn(newsSections, key) ? key : ''
  })
  // 旧版专题仍可链接到赛事、活动等子分类。
  const tabs = computed(() =>
    !section.value || newsTabs.some((tab) => tab.key === section.value)
      ? newsTabs
      : [...newsTabs, { key: section.value, label: newsSections[section.value] }],
  )
  const keyword = computed({
    get: () => (typeof route.query.q === 'string' ? route.query.q : ''),
    set(q) {
      router.replace({
        path: '/news',
        query: { section: section.value || undefined, q: q || undefined },
      })
    },
  })
  const matches = computed(() => {
    const term = keyword.value.trim().toLowerCase()
    const category = newsSections[section.value] || '全部'
    return platform.news.filter(
      (item) =>
        matchesNewsCategory(item, category) &&
        (!term ||
          [item.title, item.excerpt, item.body].some((value) =>
            value?.toLowerCase().includes(term),
          )),
    )
  })
  const total = computed(() => Math.max(1, Math.ceil(matches.value.length / pageSize)))
  const page = computed(() => {
    const n = Number(route.query.page)
    return Number.isSafeInteger(n) && n > 0 ? Math.min(n, total.value) : 1
  })
  const items = computed(() =>
    matches.value.slice((page.value - 1) * pageSize, page.value * pageSize),
  )
  const pages = computed(() => {
    const last = total.value
    const numbers = []
    for (let n = 1; n <= last; n++) {
      if (
        last <= 5 ||
        n === 1 ||
        n === last ||
        Math.abs(n - page.value) <= 1 ||
        (page.value <= 2 && n === 3) ||
        (page.value >= last - 1 && n === last - 2)
      )
        numbers.push(n)
      else if (numbers.at(-1) !== null) numbers.push(null)
    }
    return numbers
  })
  function listLink(n = page.value, key = section.value) {
    return {
      path: '/news',
      query: {
        section: key || undefined,
        q: keyword.value || undefined,
        page: n > 1 ? n : undefined,
      },
    }
  }
  function articleLink(item) {
    const n = Math.floor(matches.value.indexOf(item) / pageSize) + 1
    return { name: '资讯详情', params: { id: item.id }, query: listLink(n).query }
  }
  return { section, tabs, keyword, matches, items, total, page, pages, listLink, articleLink }
}
