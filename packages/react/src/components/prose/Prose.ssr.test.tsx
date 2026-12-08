import { expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import { Prose } from './Prose'

it('html 属性在服务端渲染结果里输出内容', () => {
  const html = renderToString(<Prose as="article" html="<h3>标题</h3><p>来自接口的 HTML。</p>" />)
  expect(html).toContain('<article class="hn-prose">')
  expect(html).toContain('<h3>标题</h3><p>来自接口的 HTML。</p></article>')
})

it('html 优先于子元素', () => {
  const html = renderToString(
    <Prose html="<p>html</p>">
      <p>children</p>
    </Prose>,
  )
  expect(html).toContain('<p>html</p>')
  expect(html).not.toContain('children')
})

it('未设置 html 时渲染子元素', () => {
  expect(
    renderToString(
      <Prose>
        <p>children</p>
      </Prose>,
    ),
  ).toBe('<div class="hn-prose"><p>children</p></div>')
})
