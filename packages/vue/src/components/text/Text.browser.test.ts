import { afterEach, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { h } from 'vue'
import Text from './Text.vue'
import '../../../test/browser.css'

let wrapper: VueWrapper | undefined

afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
})

it('嵌套 Text 设为 inherit 时沿用父级颜色与字重,默认值仍会重置', () => {
  wrapper = mount(
    () =>
      h(Text, { tone: 'danger', weight: 'semibold' }, () => [
        h(Text, { as: 'span', size: 'inherit', tone: 'inherit', weight: 'inherit' }, () => 'a'),
        h(Text, { as: 'span', size: 'inherit' }, () => 'b'),
      ]),
    { attachTo: document.body },
  )
  const parent = wrapper.element as HTMLElement
  const [inherited, reset] = Array.from(parent.children) as HTMLElement[]
  const parentStyle = getComputedStyle(parent)
  expect(parentStyle.fontWeight).toBe('600')
  expect(getComputedStyle(inherited!).color).toBe(parentStyle.color)
  expect(getComputedStyle(inherited!).fontWeight).toBe('600')
  expect(getComputedStyle(reset!).color).not.toBe(parentStyle.color)
  expect(getComputedStyle(reset!).fontWeight).toBe('400')
})

it('bold 字重为 700', () => {
  wrapper = mount(Text, { props: { weight: 'bold' }, attachTo: document.body })
  expect(getComputedStyle(wrapper.element).fontWeight).toBe('700')
})
