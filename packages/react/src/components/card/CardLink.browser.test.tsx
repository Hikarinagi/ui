import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import type { MouseEvent } from 'react'
import { Card } from './Card'
import { CardLink } from './CardLink'
import { Button } from '../button/Button'
import { Heading } from '../heading/Heading'
import { Text } from '../text/Text'
import '../../../test/browser.css'

afterEach(() => {
  document.body.innerHTML = ''
})

async function setup(padded = true) {
  const onLink = vi.fn((event: MouseEvent) => event.preventDefault())
  const onButton = vi.fn()
  await render(
    <div style={{ width: 360, padding: 24 }}>
      <Card padded={padded} data-card="">
        <Heading level={3}>
          <CardLink href="#report" onClick={onLink}>
            季度报告
          </CardLink>
        </Heading>
        <Text data-copy="">七月至九月的营收、流失率与工单量。</Text>
        <Button size="sm" onClick={onButton}>
          下载
        </Button>
      </Card>
    </div>,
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
      const s = await setup(padded)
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
    const s = await setup()
    const layer = () => Number(getComputedStyle(s.link, '::before').opacity)
    expect(layer()).toBe(0)
    await userEvent.hover(s.copy, { force: true })
    await vi.waitFor(() => expect(layer()).toBeGreaterThan(0))
    await userEvent.hover(s.button)
    await vi.waitFor(() => expect(layer()).toBe(0))
  })

  it('Tab 依次聚焦链接与按钮;链接聚焦时焦点环画在整张卡片上,Enter 触发链接', async () => {
    const s = await setup()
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
    await render(
      <Card data-card="">
        <CardLink as="button" type="button" onClick={onClick}>
          打开详情
        </CardLink>
        <Text>说明</Text>
      </Card>,
    )
    const card = document.querySelector<HTMLElement>('[data-card]')!
    expect(card.querySelector('button')!.hasAttribute('data-hn-card-link')).toBe(true)
    const box = card.getBoundingClientRect()
    await userEvent.click(card, { position: { x: box.width - 8, y: box.height - 8 }, force: true })
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('不含 CardLink 的卡片保持静态定位', async () => {
    const screen = await render(<Card>内容</Card>)
    expect(getComputedStyle(screen.container.firstElementChild as HTMLElement).position).toBe(
      'static',
    )
  })

  it('嵌套在另一张卡片里时,只有最近的卡片画焦点环并承接点击层', async () => {
    const onLink = vi.fn((event: MouseEvent) => event.preventDefault())
    await render(
      <Card data-outer="" className="p-10">
        <Card data-inner="">
          <CardLink href="#inner" onClick={onLink}>
            内层
          </CardLink>
        </Card>
      </Card>,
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
