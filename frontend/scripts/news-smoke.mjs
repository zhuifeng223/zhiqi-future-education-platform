// 只使用模拟接口，独立验证资讯导航和移动端排版。
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const news = Array.from({ length: 33 }, (_, i) => ({
  id: String(i + 1),
  title: '校园快讯 ' + (i + 1),
  category: ['赛事', '公告', '政策', '行业动态'][i % 4],
  date: '2026-12-18',
  excerpt: '校园科技周',
  body: i === 5 ? '机器人比赛 <b>文字</b>' : '学生作品展',
}))
const server = await createServer({
  root: fileURLToPath(new URL('../', import.meta.url)),
  server: { host: '127.0.0.1', port: 0 },
})
await server.listen()
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE })
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/api/**', (route) => {
    const url = new URL(route.request().url())
    if (url.pathname === '/api/auth/me')
      return route.fulfill({ status: 401, json: { message: '请先登录' } })
    if (url.pathname === '/api/public/works')
      return route.fulfill({ json: { items: [], total: 0 } })
    const isNews = url.pathname === '/api/public/content' && url.searchParams.get('kind') === 'news'
    return route.fulfill({ json: isNews ? news : [] })
  })
  const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/#/news'
  await page.goto(url)
  const stories = page.locator('.story')
  await stories.first().waitFor()
  assert.equal(await stories.count(), 4)
  const title = await page.title()
  await page.getByRole('button', { name: '下一张图片' }).click()
  await page.locator('.is-active .slide-news-link').click()
  await page.waitForURL(url + '/1')
  await page.locator('.reading nav a').last().click()
  await page.waitForURL(url + '/2')
  assert.equal(await page.title(), news[1].title + ' · ' + title)
  const back = page.getByRole('link', { name: '返回资讯列表' })
  await back.click()
  await page.getByRole('link', { name: '第 3 页', exact: true }).click()
  await page.waitForURL(url + '?page=3')
  assert.deepEqual(await page.locator('.news-pages a[aria-current]').allTextContents(), ['3'])
  await page.setViewportSize({ width: 320, height: 720 })
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
  assert.ok(await fits())
  await stories.first().click()
  await page.locator('.reading h1').waitFor()
  assert.ok(await fits())
  await page.goBack()
  await stories.first().waitFor()
  assert.equal(await stories.first().getAttribute('aria-label'), news[8].title)
  await page.locator('#news-feed nav').getByText('通知公告').click()
  await page.waitForURL(url + '?section=announcements')
  assert.equal(await stories.first().getAttribute('aria-label'), news[1].title)
  const search = page.getByRole('searchbox', { name: '搜索新闻' })
  await search.fill('机器人')
  await page.waitForFunction(() => document.querySelectorAll('.story').length === 1)
  await stories.first().click()
  await page.locator('.copy').waitFor()
  assert.equal(await page.locator('.copy').textContent(), news[5].body)
  await back.click()
  await search.waitFor()
  assert.equal(await search.inputValue(), '机器人')
  await search.fill('不存在的关键词')
  await page.getByText('没有找到匹配的新闻').waitFor()
  await page.goto(url + '?article=1&section=events')
  await page.waitForURL(url + '/1?section=events')
  await back.click()
  await stories.first().waitFor()
  assert.equal(await stories.count(), 4)
  await page.goto(url + '/missing')
  await page.getByText('这篇资讯暂时无法查看').waitFor()
  assert.deepEqual(errors, [])
  console.log('新闻轮播、分类、搜索、分页、详情、移动端及旧链接验证通过')
} finally {
  await browser?.close()
  await server.close()
}
