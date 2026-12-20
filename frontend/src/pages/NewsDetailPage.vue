<script setup>
import { computed, onBeforeUnmount, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { platform } from '../stores/platform'
import { useNews } from '../composables/useNews'

const route = useRoute()
const { listLink, matches, articleLink } = useNews()
const article = computed(() => platform.news.find((item) => String(item.id) === route.params.id))
const position = computed(() => matches.value.indexOf(article.value))
const previous = computed(() => matches.value[position.value - 1])
const next = computed(() => (position.value < 0 ? null : matches.value[position.value + 1]))
const originalTitle = document.title
watch(
  article,
  (item) => {
    document.title = item ? item.title + ' · ' + originalTitle : originalTitle
  },
  { immediate: true },
)
onBeforeUnmount(() => {
  document.title = originalTitle
})
</script>

<template>
  <div class="container reading">
    <article v-if="article">
      <header>
        <h1>{{ article.title }}</h1>
        <div class="byline">
          <span>{{ article.category }}</span
          ><time :datetime="article.date">{{ article.date }}</time>
        </div>
      </header>
      <p
        v-if="article.excerpt && article.body && article.excerpt.trim() !== article.body.trim()"
        class="intro"
      >
        {{ article.excerpt }}
      </p>
      <img
        v-if="article.cover"
        :key="article.cover"
        :src="article.cover"
        alt=""
        @error="$event.target.hidden = true"
      />
      <div class="copy">{{ article.body || article.excerpt }}</div>
      <nav v-if="previous || next" aria-label="相邻资讯">
        <RouterLink v-if="previous" :to="articleLink(previous)"
          ><ChevronLeft :size="18" />上一篇<span>{{ previous.title }}</span></RouterLink
        >
        <RouterLink v-if="next" :to="articleLink(next)"
          ><ChevronRight :size="18" />下一篇<span>{{ next.title }}</span></RouterLink
        >
      </nav>
    </article>
    <div v-else-if="!platform.error" class="unavailable" role="status">
      <p v-if="platform.loading">正在加载资讯…</p>
      <template v-else>
        <h1>这篇资讯暂时无法查看</h1>
        <p>文章可能已下架，或链接有误。</p>
      </template>
    </div>
    <RouterLink class="back" :to="listLink()"><ArrowLeft :size="17" />返回资讯列表</RouterLink>
  </div>
</template>

<style scoped>
.reading {
  max-width: 900px;
  padding: clamp(18px, 3vw, 42px) 0 80px;
  overflow-wrap: anywhere;
}
header {
  text-align: center;
  border-bottom: 1px solid var(--line);
  padding-bottom: 26px;
  margin-bottom: 34px;
}
h1 {
  margin: 0;
  font-size: clamp(23px, 2.55vw, 36px);
  line-height: 1.5;
  color: #142643;
  text-wrap: balance;
}
.byline {
  display: flex;
  justify-content: center;
  align-items: center;
  color: var(--muted);
  margin-top: 16px;
  font-size: 15px;
}
.byline span {
  color: var(--brand-deep);
  border-right: 1px solid #d5deea;
  padding-right: 16px;
  margin-right: 16px;
}
.intro {
  background: #f4f8ff;
  border-left: 3px solid var(--brand-primary);
  margin: 0 0 28px;
  padding: 16px 22px;
  font-size: 16px;
  line-height: 1.95;
  color: #485e7a;
  white-space: pre-line;
}
img:not([hidden]) {
  display: block;
  margin: 0 auto 30px;
  width: 100%;
  aspect-ratio: var(--news-cover-ratio);
  object-fit: cover;
}
.copy {
  white-space: pre-wrap;
  line-height: 2.1;
  color: #26374c;
  font-size: 18px;
}
nav {
  margin: 52px 0 0;
  padding: 16px 0;
  border-block: 1px solid var(--line);
}
a {
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--brand-deep);
  padding: 10px 0;
  font-size: 15px;
}
nav span {
  flex: 1;
  color: var(--ink);
  margin-left: 10px;
}
nav a:hover span,
a:hover {
  color: var(--brand-primary);
  text-decoration: underline;
}
.back {
  margin: 28px auto 0;
  width: fit-content;
}
.unavailable {
  text-align: center;
  padding-top: 50px;
}
@media (max-width: 600px) {
  .reading {
    padding-bottom: 44px;
  }
  header {
    margin-bottom: 22px;
    padding-bottom: 20px;
  }
  .byline {
    font-size: 14px;
  }
  .intro {
    font-size: 15px;
    padding: 12px 14px;
  }
  .copy {
    font-size: 16px;
    line-height: 2;
  }
  nav {
    margin-top: 32px;
  }
}
</style>
