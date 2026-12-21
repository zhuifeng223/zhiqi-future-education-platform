<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ArrowRight } from 'lucide-vue-next'
import { homeSections } from '../data/homeSections'
import { topicContent } from '../data/topicContent'
import { featuredCourses } from '../data'
import { useCourses } from '../composables/useCourses'
import { platform } from '../stores/platform'
import {
  courseArtwork,
  competitionArtwork,
  productResources,
  teacherArtwork,
  studyArtwork,
  banner,
  courseCenterBanner,
} from '../data/homeAssets'
const { openCourse } = useCourses()
const topicArtwork = {
  ...competitionArtwork,
  ...teacherArtwork,
  ...studyArtwork,
  '/course-services/online': courseArtwork[0],
  '/course-services/open-classes': courseArtwork[4],
  '/products/tools': productResources[2].image,
  '/products/resources': productResources[0].image,
}
const topicBanner = computed(() =>
  section.value?.id === 'courses' || section.value?.id === 'competitions'
    ? courseCenterBanner
    : banner,
)
const sectionItems = computed(() => {
  if (section.value?.id !== 'competitions')
    return section.value.items.map((item) => ({ ...item, artwork: topicArtwork[item.path] }))
  const order = ['services', 'talents', 'planning', 'exams']
  return [
    {
      key: 'competitions-overview',
      path: '/competitions/services',
      title: '赛事与成长支持',
      description: '按需查找赛事服务、成长规划、科技特长及考试信息。',
      artwork: competitionArtwork['/competitions'],
    },
    ...[...section.value.items]
      .sort(
        (a, b) => order.indexOf(a.path.split('/').at(-1)) - order.indexOf(b.path.split('/').at(-1)),
      )
      .map((item) => ({ ...item, artwork: topicArtwork[item.path] })),
  ]
})
const route = useRoute()
const section = computed(() =>
  homeSections.find(
    (section) =>
      section.path === route.path || section.items.some((item) => item.path === route.path),
  ),
)
const topic = computed(() => section.value.items.find((item) => item.path === route.path))
const pageContent = computed(() => platform.pages.find((item) => item.path === route.path))
const sectionTitle = computed(() =>
  section.value.id === 'teachers'
    ? section.value.title
    : pageContent.value?.title || section.value.title,
)
const topicTitle = computed(() => {
  const title = pageContent.value?.title
  // 兼容已发布的旧版默认标题，保留运营人员自定义的标题。
  if (section.value.id === 'teachers' && !topic.value && title === '教室成长中心')
    return section.value.title
  return title || topic.value?.title || sectionTitle.value
})
const topicDescription = computed(
  () => pageContent.value?.summary || topic.value?.description || section.value.description,
)
const topicCover = computed(() => pageContent.value?.cover || topicArtwork[route.path])
const bodyCopy = computed(() => {
  const body = pageContent.value?.body?.trim()
  return body && body !== pageContent.value?.summary?.trim() ? body : ''
})
const content = computed(() => topicContent[route.path])
</script>

<template>
  <div class="container topic-page">
    <div
      v-if="['courses', 'teachers', 'competitions', 'study-tours'].includes(section.id) && !topic"
      class="topic-hero"
    >
      <img :src="topicBanner" alt="慧创教育课程与科技学习场景" />
    </div>
    <header class="topic-heading">
      <h1>{{ topicTitle }}</h1>
      <p>{{ topicDescription }}</p>
      <p v-if="bodyCopy" class="topic-published-copy">{{ bodyCopy }}</p>
    </header>
    <section v-if="topic" class="topic-detail">
      <img v-if="topicCover" class="topic-cover" :src="topicCover" :alt="topicTitle" />
      <component v-else :is="topic.icon" :size="48" :stroke-width="1.25" />
      <h2>栏目介绍</h2>
      <p>{{ bodyCopy || content.overview }}</p>
      <div class="topic-guides">
        <section v-for="block in content.blocks" :key="block.title">
          <h3>{{ block.title }}</h3>
          <ul>
            <li v-for="item in block.items" :key="item">{{ item }}</li>
          </ul>
        </section>
      </div>
      <p v-if="content.notice" class="topic-notice">{{ content.notice }}</p>
      <div class="topic-actions">
        <template v-for="link in content.links" :key="link.label">
          <RouterLink v-if="link.to" class="topic-action" :to="link.to"
            >{{ link.label }}<ArrowRight :size="16"
          /></RouterLink>
          <a
            v-else
            class="topic-action topic-action-external"
            :href="link.href"
            target="_blank"
            rel="noopener noreferrer"
            >{{ link.label }}（外部网站）<ArrowRight :size="16"
          /></a>
        </template>
      </div>
      <section
        v-if="content.courses"
        class="topic-resources"
        aria-labelledby="topic-resource-title"
      >
        <h2 id="topic-resource-title">课程目录</h2>
        <p>以下为当前展示的课程资料，实际开放安排以正式发布的信息为准。</p>
        <div class="topic-course-grid">
          <button
            v-for="course in featuredCourses"
            :key="course.id"
            class="topic-course"
            @click="openCourse(course.id)"
          >
            <small>{{ course.type }} · {{ course.level }} · {{ course.lessons }} 课时</small>
            <h3>{{ course.title }}</h3>
            <p>{{ course.summary }}</p>
            <span>查看课程介绍 <ArrowRight :size="15" /></span>
          </button>
        </div>
      </section>
    </section>
    <section
      v-else
      :class="['topic-list', `topic-list-${section.id}`]"
      :aria-label="sectionTitle + '栏目'"
    >
      <RouterLink
        v-for="item in sectionItems"
        :key="item.key || item.path"
        :to="item.path"
        class="topic-list-item"
      >
        <img v-if="item.artwork" :src="item.artwork" :alt="item.title" loading="lazy" />
        <component v-else :is="item.icon" :size="32" :stroke-width="1.5" />
        <div>
          <h2>{{ item.title }}</h2>
          <p>{{ item.description }}</p>
        </div>
        <ArrowRight :size="20" />
      </RouterLink>
    </section>
    <RouterLink v-if="topic" class="topic-back" :to="section.path"
      >查看{{ sectionTitle }}全部栏目 <ArrowRight :size="15"
    /></RouterLink>
  </div>
</template>

<style scoped>
.topic-page {
  padding-top: 24px;
  padding-bottom: 80px;
}
.topic-breadcrumb {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 13px;
  color: #8190a3;
}
.topic-breadcrumb a:hover,
.topic-back:hover {
  color: #2875bd;
}
.topic-heading {
  padding: 36px 0 28px;
  border-bottom: 1px solid #e5eaf1;
}
.topic-heading h1 {
  margin-bottom: 14px;
  font-size: 32px;
  color: #293b51;
}
.topic-heading p,
.topic-detail p {
  color: #7a899b;
  line-height: 1.9;
  font-size: 14px;
}
.topic-guides {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 28px;
  margin-top: 28px;
  padding-top: 24px;
  border-top: 1px solid #e5eaf1;
}
.topic-guides h3 {
  margin: 0 0 12px;
  font-size: 17px;
  color: #293b51;
}
.topic-guides ul {
  margin: 0;
  padding-left: 20px;
  color: #64778d;
  font-size: 14px;
  line-height: 1.9;
}
.topic-guides li + li {
  margin-top: 10px;
}
.topic-detail .topic-notice {
  max-width: none;
  padding: 16px 20px;
  margin: 28px 0 8px;
  border-left: 3px solid #809db8;
  background: #f0f4f8;
  color: #52677d;
  font-size: 13px;
}
.topic-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.topic-action-external {
  color: #28567f;
  background: #edf3f8;
}
.topic-action-external:hover {
  color: #fff;
}
.topic-resources {
  margin-top: 36px;
  padding-top: 28px;
  border-top: 1px solid #e5eaf1;
}
.topic-course-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}
.topic-course {
  text-align: left;
  padding: 22px;
  border: 1px solid #e0e7ef;
  background: #fff;
  color: #293b51;
}
.topic-course:hover {
  border-color: #8baaca;
}
.topic-course h3 {
  font-size: 16px;
  line-height: 1.7;
  margin: 12px 0;
}
.topic-course small {
  font-size: 12px;
  color: #687d96;
}
.topic-course span {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  color: #2875bd;
}
.topic-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin-top: 30px;
}
.topic-list-item {
  display: flex;
  align-items: center;
  gap: 20px;
  background: #fff;
  border: 1px solid #e5eaf1;
  border-radius: 0;
  padding: 28px;
  color: #2875bd;
}
.topic-list-item > img {
  display: block;
  flex: none;
  width: 112px;
  height: 82px;
  object-fit: cover;
  border-radius: 7px;
}
.topic-hero {
  width: 100%;
  aspect-ratio: 2.92;
  overflow: hidden;
  border-radius: 8px;
  background: #e8f4ff;
}
.topic-hero img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.topic-list-competitions {
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
}
.topic-list-competitions .topic-list-item {
  display: grid;
  grid-template-columns: 1fr auto;
  align-content: start;
  gap: 12px;
  min-height: 300px;
  padding: 18px;
  background: #f0f4ff;
}
.topic-list-competitions .topic-list-item:nth-child(5n + 2) {
  background: #e8f7fc;
}
.topic-list-competitions .topic-list-item:nth-child(5n + 3) {
  background: #f0edff;
}
.topic-list-competitions .topic-list-item:nth-child(5n + 4) {
  background: #fff2cc;
}
.topic-list-competitions .topic-list-item:nth-child(5n + 5) {
  background: #e8f6ff;
}
.topic-list-competitions .topic-list-item > img {
  grid-column: 1 / -1;
  width: 100%;
  height: 148px;
  object-fit: contain;
}
.topic-list-competitions .topic-list-item > svg:last-child {
  align-self: center;
}
.topic-list-item h2 {
  font-size: 18px;
  font-weight: 600;
  color: #293b51;
  margin-bottom: 8px;
}
.topic-list-item p {
  color: #8190a3;
  font-size: 13px;
  line-height: 1.8;
  margin: 0;
}
.topic-list-item > svg {
  flex: none;
}
.topic-list-item > svg:last-child {
  margin-left: auto;
}
.topic-list-item:hover {
  border-color: #a7c9e9;
}
.topic-detail {
  margin-top: 30px;
  padding: 38px;
  background: #fff;
  border: 1px solid #e5eaf1;
  border-radius: 0;
}
.topic-detail > svg {
  color: #2875bd;
  margin-bottom: 20px;
}
.topic-detail h2 {
  font-size: 22px;
}
.topic-detail p {
  max-width: 660px;
}
.topic-action,
.topic-back {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}
.topic-action {
  margin-top: 15px;
  padding: 12px 20px;
  border-radius: 2px;
  color: #fff;
  background: #2875bd;
  font-size: 14px;
}
.topic-action:hover {
  background: #1e629f;
}
.topic-back {
  margin-top: 26px;
  color: #687d96;
  font-size: 13px;
}
@media (max-width: 1100px) {
  .topic-list-competitions {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 700px) {
  .topic-guides,
  .topic-course-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .topic-list {
    grid-template-columns: minmax(0, 1fr);
  }
  .topic-detail,
  .topic-list-item {
    padding: 18px;
  }
  .topic-list-item > img {
    width: 84px;
    height: 72px;
  }
  .topic-hero {
    aspect-ratio: 1.7;
  }
  .topic-heading h1 {
    font-size: 26px;
  }
}
</style>
