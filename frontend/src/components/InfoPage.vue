<script setup>
import { ArrowRight, BookOpen, MessagesSquare, UsersRound } from 'lucide-vue-next'
import { RouterLink } from 'vue-router'
import { featuredCourses } from '../data'

import { infoPages } from '../config/portal'
import { useUi } from '../composables/useUi'
import { trainingCenterBanner } from '../data/homeAssets'
const { page, go } = useUi()
const trainingLinks = [
  {
    title: '课程与资源',
    description: '浏览已发布课程与学习资源。',
    to: '/courses',
    icon: BookOpen,
  },
  {
    title: '教师成长',
    description: '查看教师研修与教学支持栏目。',
    to: '/teacher-growth',
    icon: UsersRound,
  },
  {
    title: '机构合作',
    description: '了解学校与机构服务，并联系平台。',
    to: '/organization',
    icon: MessagesSquare,
  },
]
</script>

<template>
  <section class="page-banner container">
    <img
      v-if="page === '/training'"
      class="info-page-art"
      :src="trainingCenterBanner"
      alt="科技赋能教育，培养创新能力"
    />
    <div>
      <span class="kicker">{{ infoPages[page].kicker }}</span>
      <h1>{{ infoPages[page].title }}</h1>
      <p>{{ infoPages[page].description }}</p>
    </div>
    <component :is="infoPages[page].icon" :size="124" :stroke-width="1" />
  </section>
  <section class="container page-body info-page">
    <p>{{ infoPages[page].body }}</p>
    <button class="btn btn-primary" @click="go(infoPages[page].target)">
      {{ infoPages[page].action }}
      <ArrowRight :size="17" />
    </button>
    <div v-if="page === '/training'" class="training-path-grid">
      <RouterLink
        v-for="item in trainingLinks"
        :key="item.to"
        :to="item.to"
        class="training-path-card"
      >
        <component :is="item.icon" :size="30" :stroke-width="1.4" />
        <div>
          <h2>{{ item.title }}</h2>
          <p>{{ item.description }}</p>
        </div>
        <ArrowRight :size="18" />
      </RouterLink>
    </div>
    <div v-if="page === '/course-intro'" class="course-intro-list">
      <article v-for="course in featuredCourses" :key="course.id">
        <span class="tag">{{ course.type }}</span>
        <h3>{{ course.title }}</h3>
        <p>{{ course.summary }}</p>
      </article>
    </div>
  </section>
</template>
<style scoped>
.training-path-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin-top: 34px;
}
.training-path-card {
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 112px;
  padding: 22px;
  border: 1px solid #dfe7f0;
  border-radius: 8px;
  color: #2863e6;
  background: #fff;
}
.training-path-card > div {
  flex: 1;
  min-width: 0;
}
.training-path-card h2 {
  margin: 0 0 8px;
  color: #23364f;
  font-size: 16px;
}
.training-path-card p {
  margin: 0;
  color: #65778e;
  font-size: 13px;
  line-height: 1.7;
}
.training-path-card:hover {
  border-color: #9db9e9;
  background: #f8faff;
}
.info-page-art {
  display: block;
  width: 100%;
  max-width: 560px;
  height: auto;
  margin: 20px auto 0;
}
@media (max-width: 760px) {
  .training-path-grid {
    grid-template-columns: 1fr;
  }
  .training-path-card {
    min-height: 88px;
    padding: 16px;
  }
}
</style>
