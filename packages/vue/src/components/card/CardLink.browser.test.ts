import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from '@vitest/browser/context'
import { mount, type VueWrapper } from '@vue/test-utils'
import { h } from 'vue'
import Card from './Card.vue'
import CardLink from './CardLink.vue'
import Button from '../button/Button.vue'
import Heading from '../heading/Heading.vue'
import Text from '../text/Text.vue'
import '../../../test/browser.css'

let wrapper: VueWrapper | undefined

afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
})

function setup(padded = true) {
  const onLink = vi.fn((event: MouseEvent) => event.preventDefault())
  const onButton = vi.fn()
  const host = document.createElement('div')
  host.style.cssText = 'width: 360px; padding: 24px'
  document.body.appendChild(host)
  wrapper = mount(
    () =>
      h(Card, { padded, 'data-card': '' }, () => [
        h(Heading, { level: 3 }, () =>
          h(CardLink, { href: '#report', onClick: onLink }, () => '季度报告'),
        ),
        h(Text, { 'data-copy': '' }, () => '七月至九月的营收、流失率与工单量。'),
        h(Button, { size: 'sm', onClick: onButton }, () => '下载'),
      ]),
    { attachTo: host },
  )
  const card = document.querySelector<HTMLElement>('[data-card]')!
  return {
    card,
    link: card.querySelector<HTMLElement>('a')!,
    button: card.querySelector<HTMLElement>('button')!,
    copy: card.querySelector<HTMLElement>('[data-copy]')!,
    onLink,
    onButton,
  }
}

describe('CardLink · 整卡点击层', () => {
  it.each([true, false])(
    'padded=%s:点击卡片空白与正文触发链接,点击内部按钮只触发按钮',
    async padded => {
      const s = setup(padded)
      expect(getComputedStyle(s.card).position).toBe('relative')
      const box = s.card.getBoundingClientRect()

      await userEvent.click(s.card, { position: { x: box.width - 12, y: 12 }, force: true })
      expect(s.onLink).toHaveBeenCalledTimes(1)

      await userEvent.click(s.copy, { force: true })
      expect(s.onLink).toHaveBeenCalledTimes(2)

      await userEvent.click(s.button)
      expect(s.onButton).toHaveBeenCalledTimes(1)
      expect(s.onLink).toHaveBeenCalledTimes(2)
    },
  )

  it('悬停卡片时浮现状态层,悬停内部按钮时状态层收起', async () => {
    const s = setup()
    const layer = () => Number(getComputedStyle(s.link, '::before').opacity)
    expect(layer()).toBe(0)
    await userEvent.hover(s.copy, { force: true })
    await vi.waitFor(() => expect(layer()).toBeGreaterThan(0))
    await userEvent.hover(s.button)
    await vi.waitFor(() => expect(layer()).toBe(0))
  })

  it('Tab 依次聚焦链接与按钮;链接聚焦时焦点环画在整张卡片上,Enter 触发链接', async () => {
    const s = setup()
    await userEvent.tab()
    expect(document.activeElement).toBe(s.link)
    const ring = getComputedStyle(s.card)
    expect(ring.outlineStyle).toBe('solid')
    expect(ring.outlineColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(s.link).outlineStyle).toBe('none')

    await userEvent.keyboard('{Enter}')
    expect(s.onLink).toHaveBeenCalledTimes(1)

    await userEvent.tab()
    expect(document.activeElement).toBe(s.button)
    expect(getComputedStyle(s.card).outlineStyle).toBe('none')
    await userEvent.keyboard('{Enter}')
    expect(s.onButton).toHaveBeenCalledTimes(1)
    expect(s.onLink).toHaveBeenCalledTimes(1)
  })

  it('as="button" 渲染为按钮并覆盖整张卡片', async () => {
    const onClick = vi.fn()
    wrapper = mount(
      () =>
        h(Card, { 'data-card': '' }, () => [
          h(CardLink, { as: 'button', type: 'button', onClick }, () => '打开详情'),
          h(Text, () => '说明'),
        ]),
      { attachTo: document.body },
    )
    const card = document.querySelector<HTMLElement>('[data-card]')!
    expect(card.querySelector('button')!.hasAttribute('data-hn-card-link')).toBe(true)
    const box = card.getBoundingClientRect()
    await userEvent.click(card, { position: { x: box.width - 8, y: box.height - 8 }, force: true })
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('不含 CardLink 的卡片保持静态定位', () => {
    wrapper = mount(Card, { slots: { default: () => '内容' }, attachTo: document.body })
    expect(getComputedStyle(wrapper.element as HTMLElement).position).toBe('static')
  })

  it('嵌套在另一张卡片里时,只有最近的卡片画焦点环并承接点击层', async () => {
    const onLink = vi.fn((event: MouseEvent) => event.preventDefault())
    wrapper = mount(
      () =>
        h(Card, { 'data-outer': '', class: 'p-10' }, () =>
          h(Card, { 'data-inner': '' }, () =>
            h(CardLink, { href: '#inner', onClick: onLink }, () => '内层'),
          ),
        ),
      { attachTo: document.body },
    )
    const outer = document.querySelector<HTMLElement>('[data-outer]')!
    const inner = document.querySelector<HTMLElement>('[data-inner]')!
    await userEvent.tab()
    expect(document.activeElement?.textContent).toBe('内层')
    expect(getComputedStyle(inner).outlineStyle).toBe('solid')
    expect(getComputedStyle(outer).outlineStyle).toBe('none')

    const box = outer.getBoundingClientRect()
    await userEvent.click(outer, { position: { x: 8, y: box.height - 8 }, force: true })
    expect(onLink).not.toHaveBeenCalled()
    const innerBox = inner.getBoundingClientRect()
    await userEvent.click(inner, { position: { x: innerBox.width - 6, y: 6 }, force: true })
    expect(onLink).toHaveBeenCalledOnce()
  })
})
