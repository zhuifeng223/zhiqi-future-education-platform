<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { ChevronLeft, ChevronRight, Search } from 'lucide-vue-next'
import HomeHero from '../components/home/HomeHero.vue'
import { useNews } from '../composables/useNews'
import { platform } from '../stores/platform'
import hotTopics from '../../img/news/hot-topics.webp'
import classroom from '../../img/photography/classroom.jpg'
import digital from '../../img/photography/digital-learning.jpg'
import engineering from '../../img/photography/engineering.jpg'
import university from '../../img/photography/university.jpg'

const { section, tabs, keyword, items, total, page, pages, listLink, articleLink } = useNews()
const photos = [classroom, engineering, digital, university]
function fallback(item) {
  const id = String(item.id).match(/\d+$/)?.[0] || 0
  return photos[Number(id) % photos.length]
}
const slides = computed(() => [
  { src: hotTopics, alt: '热点资讯 · 共同关注 · 聚焦时事', label: '热点资讯' },
  ...platform.news.slice(0, 3).map((item) => ({
    src: item.cover || fallback(item),
    fallback: fallback(item),
    label: item.title,
    alt: '',
    date: item.date,
    category: item.category,
    to: { name: '资讯详情', params: { id: item.id }, query: listLink().query },
  })),
])
</script>

<template>
  <section class="container bulletin">
    <h1 class="sr-only">新闻资讯</h1>
    <HomeHero class="highlights" variant="news" :slides="slides">
      <template #headline="{ slide }">
        <div class="lead">
          <div>
            {{ slide.category }} <time>{{ slide.date }}</time>
          </div>
          <strong>{{ slide.label }}</strong>
        </div>
      </template>
    </HomeHero>

    <div id="news-feed" class="feed-header">
      <nav aria-label="资讯分类">
        <RouterLink
          v-for="tab in tabs"
          :key="tab.key"
          :to="listLink(1, tab.key)"
          :aria-current="section === tab.key ? 'true' : undefined"
          >{{ tab.label }}</RouterLink
        >
      </nav>
      <label class="news-search">
        <Search :size="18" aria-hidden="true" />
        <input
          v-model="keyword"
          type="search"
          maxlength="100"
          placeholder="搜索新闻"
          aria-label="搜索新闻"
        />
      </label>
    </div>

    <div v-if="items.length" class="stories">
      <article v-for="item in items" :key="item.id">
        <RouterLink :to="articleLink(item)" class="story" :aria-label="item.title">
          <div class="thumb">
            <img
              :src="item.cover || fallback(item)"
              alt=""
              loading="lazy"
              @error.once="$event.target.src = fallback(item)"
            />
          </div>
          <div class="summary">
            <h2>{{ item.title }}</h2>
            <time :datetime="item.date">{{ item.date }}</time>
            <p>{{ item.excerpt || item.body }}</p>
          </div>
        </RouterLink>
      </article>
    </div>
    <div v-else-if="!platform.error" class="no-stories" role="status">
      <template v-if="platform.loading">资讯加载中…</template>
      <template v-else-if="keyword.trim() || section">
        <p>{{ keyword.trim() ? '没有找到匹配的新闻' : '该栏目暂无资讯' }}</p>
        <RouterLink to="/news">查看全部资讯</RouterLink>
      </template>
      <template v-else>暂无已发布的新闻</template>
    </div>
    <nav v-if="total > 1" aria-label="新闻分页" class="news-pages">
      <RouterLink v-if="page > 1" aria-label="上一页" :aria-current="null" :to="listLink(page - 1)"
        ><ChevronLeft :size="17"
      /></RouterLink>
      <template v-for="(n, index) in pages" :key="index">
        <span v-if="!n" aria-hidden="true">…</span>
        <RouterLink
          v-else
          :aria-label="`第 ${n} 页`"
          :to="listLink(n)"
          :aria-current="page === n ? 'page' : undefined"
          >{{ n }}</RouterLink
        >
      </template>
      <RouterLink
        v-if="page < total"
        aria-label="下一页"
        :aria-current="null"
        :to="listLink(page + 1)"
        ><ChevronRight :size="17"
      /></RouterLink>
    </nav>
  </section>
</template>

<style scoped>
.bulletin {
  padding-bottom: clamp(52px, 7vw, 100px);
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.highlights {
  --home-unit: 0.66px;
}
.highlights :deep(.carousel-stage) {
  aspect-ratio: 2.92;
  background: #354ab7;
}
.highlights :deep(.carousel-toolbar) {
  min-height: 56px;
  padding-inline: 1.3%;
}
.highlights :deep(.carousel-caption) {
  color: #4b5563;
  font-size: 14px;
}
.highlights :deep(.carousel-arrow) {
  z-index: 1;
  width: 40px;
  height: 54px;
}
.highlights :deep(.slide-news-link) {
  display: flex;
  text-decoration: none;
  padding: 5% 7%;
  background: linear-gradient(
    0deg,
    rgba(8, 23, 57, 0.92),
    rgba(8, 23, 57, 0.4) 38%,
    transparent 75%
  );
}
.lead {
  min-width: 0;
  color: #fff;
  font-size: clamp(12px, 1.15vw, 16px);
}
.lead time {
  margin-left: 1em;
  font-variant-numeric: tabular-nums;
}
.lead strong,
.summary h2,
.summary p {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  overflow-wrap: anywhere;
}
.lead strong {
  text-wrap: balance;
  font-size: clamp(18px, 2.9vw, 38px);
  line-height: 1.45;
  margin-top: 0.38em;
}
.feed-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin: 0 1.3% 2px;
  flex-wrap: wrap;
}
.feed-header nav {
  display: flex;
  gap: clamp(24px, 3.4vw, 48px);
  flex-wrap: wrap;
}
.feed-header nav a {
  font-size: var(--portal-section-title-size);
  color: #172337;
  text-decoration: none;
  padding-block: 10px 15px;
  border-bottom: 3px solid transparent;
  font-weight: 600;
  line-height: 1.35;
}
.feed-header nav a:hover,
.feed-header nav a[aria-current] {
  color: var(--brand-primary);
}
.feed-header nav a[aria-current] {
  border-color: currentColor;
}
.news-search {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 0 5px;
  color: #748299;
  border-bottom: 1px solid #ced6e3;
  width: min(205px, 21vw);
}
.news-search:focus-within {
  border-color: var(--brand-primary);
}
.news-search input {
  flex: 1;
  min-width: 0;
  outline: 0;
  padding: 9px 0;
  border: none;
  background: none;
  color: var(--ink);
  font-size: 15px;
}
.news-search input::placeholder {
  color: #69778b;
}
.stories {
  margin: 0 1.8%;
}
.story {
  display: grid;
  grid-template-columns: 26.5% minmax(0, 1fr);
  align-items: center;
  gap: 2.8%;
  padding: clamp(22px, 2.2vw, 32px) 0;
  color: #192436;
  text-decoration: none;
  border-bottom: 1px solid #e5e9ef;
}
.thumb {
  aspect-ratio: var(--news-cover-ratio);
  overflow: hidden;
  background: #edf1f7;
}
.thumb img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}
.story:is(:hover, :focus-visible) h2 {
  color: var(--brand-primary);
}
@media (prefers-reduced-motion: no-preference) {
  .thumb img {
    transition: transform 0.35s;
  }
  .story:hover img {
    transform: scale(1.035);
  }
}
.summary h2 {
  margin: 0;
  color: inherit;
  font-size: clamp(18px, 1.5vw, 22px);
  line-height: 1.55;
}
.summary time {
  display: block;
  color: #677387;
  font-size: 15px;
  margin: 0.65em 0;
  font-variant-numeric: tabular-nums;
}
.summary p {
  font-size: clamp(14px, 1.16vw, 17px);
  line-height: 1.85;
  margin: 0;
  color: #586373;
}
.no-stories {
  padding: 60px 0;
  text-align: center;
  color: var(--muted);
}
.no-stories a {
  color: var(--brand-deep);
}
.news-pages {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin-top: 32px;
  font-size: 14px;
}
.news-pages a,
.news-pages span {
  display: grid;
  place-items: center;
  min-width: 38px;
  height: 38px;
  background: #f4f5f7;
  color: #243144;
  text-decoration: none;
  font-weight: 600;
  border-radius: 2px;
}
.news-pages a:hover {
  background: #e6edfc;
  color: var(--brand-deep);
}
.news-pages a[aria-current] {
  background: #bd510d;
  color: #fff;
}
@media (max-width: 920px) {
  .feed-header {
    margin: 0;
    gap: 14px;
  }
  .feed-header nav {
    gap: 22px;
  }
  .feed-header nav a {
    font-size: 18px;
  }
  .stories {
    margin: 0;
  }
  .story {
    grid-template-columns: 31% minmax(0, 1fr);
  }
  .summary time {
    margin: 0.4em 0;
    font-size: 14px;
  }
}
@media (max-width: 760px) {
  .highlights :deep(.carousel-caption) {
    font-size: 12px;
  }
  .highlights :deep(.carousel-arrow) {
    width: 32px;
    height: 38px;
  }
  .highlights :deep(.slide-news-link) {
    padding: 0 52px 4%;
  }
  .highlights :deep(.carousel-toolbar) {
    padding: 0;
  }
  .feed-header nav {
    width: 100%;
    justify-content: space-between;
    gap: 3px 6px;
  }
  .feed-header nav a {
    font-size: clamp(13px, 3.8vw, 18px);
    padding: 10px 0;
    border-width: 2px;
  }
  .news-search {
    width: 100%;
    background: #f4f7fb;
    border-bottom: 1px solid transparent;
    padding: 0 12px;
    border-radius: 4px;
  }
  .news-search input {
    font-size: 16px;
  }
  .news-pages {
    gap: 3px;
  }
  .news-pages a,
  .news-pages span {
    min-width: min(9vw, 36px);
    height: 38px;
    font-size: 13px;
  }
  .news-pages span {
    min-width: 16px;
  }
}
@media (max-width: 600px) {
  .highlights :deep(.carousel-toolbar) {
    min-height: 40px;
  }
  .highlights :deep(.slide-news-link) {
    align-items: center;
    padding: 0 48px;
    background: linear-gradient(0deg, #081739cf, #08173966);
  }
  .lead strong {
    font-size: 16px;
    line-height: 1.35;
  }
}
@media (max-width: 560px) {
  .story {
    grid-template-columns: 33% minmax(0, 1fr);
    padding: 18px 0;
    gap: 14px;
  }
  .summary h2 {
    font-size: 16px;
    line-height: 1.45;
  }
  .summary time {
    font-size: 12px;
  }
  .summary p {
    font-size: 13px;
    line-height: 1.6;
    -webkit-line-clamp: 1;
  }
}
</style>
