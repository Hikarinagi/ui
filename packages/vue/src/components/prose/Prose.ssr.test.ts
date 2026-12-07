import { expect, it } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import Prose from './Prose.vue'

it('html 属性在服务端渲染结果里输出内容', async () => {
  const html = await renderToString(
    createSSRApp({
      render: () => h(Prose, { as: 'article', html: '<h3>标题</h3><p>来自接口的 HTML。</p>' }),
    }),
  )
  expect(html).toContain('<article class="hn-prose">')
  expect(html).toContain('<h3>标题</h3><p>来自接口的 HTML。</p></article>')
})

it('html 优先于默认插槽', async () => {
  const html = await renderToString(
    createSSRApp({
      render: () => h(Prose, { html: '<p>html</p>' }, { default: () => h('p', 'slot') }),
    }),
  )
  expect(html).toContain('<p>html</p>')
  expect(html).not.toContain('slot')
})

it('未设置 html 时渲染默认插槽', async () => {
  const html = await renderToString(
    createSSRApp({ render: () => h(Prose, null, { default: () => h('p', 'slot') }) }),
  )
  expect(html).toContain('<div class="hn-prose">')
  expect(html).toContain('<p>slot</p>')
})
