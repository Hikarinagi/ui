import { afterEach, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { Text } from './Text'
import '../../../test/browser.css'

afterEach(() => {
  document.body.innerHTML = ''
})

it('嵌套 Text 设为 inherit 时沿用父级颜色与字重,默认值仍会重置', async () => {
  const screen = await render(
    <Text tone="danger" weight="semibold">
      <Text as="span" size="inherit" tone="inherit" weight="inherit">
        a
      </Text>
      <Text as="span" size="inherit">
        b
      </Text>
    </Text>,
  )
  const parent = screen.container.firstElementChild as HTMLElement
  const [inherited, reset] = Array.from(parent.children) as HTMLElement[]
  const parentStyle = getComputedStyle(parent)
  expect(parentStyle.fontWeight).toBe('600')
  expect(getComputedStyle(inherited!).color).toBe(parentStyle.color)
  expect(getComputedStyle(inherited!).fontWeight).toBe('600')
  expect(getComputedStyle(reset!).color).not.toBe(parentStyle.color)
  expect(getComputedStyle(reset!).fontWeight).toBe('400')
})

it('bold 字重为 700', async () => {
  const screen = await render(<Text weight="bold">粗</Text>)
  expect(getComputedStyle(screen.container.firstElementChild as HTMLElement).fontWeight).toBe('700')
})
