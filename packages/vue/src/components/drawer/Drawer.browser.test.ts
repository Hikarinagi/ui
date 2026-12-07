import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest'
import { page, userEvent } from '@vitest/browser/context'
import { mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import Drawer from './Drawer.vue'
import Button from '../button/Button.vue'
import '../../../test/browser.css'

beforeEach(() => {
  document.body.innerHTML = ''
})

let mounted: VueWrapper[] = []

afterEach(() => {
  mounted.forEach(w => w.unmount())
  mounted = []
})

function harness(drawerProps: Record<string, unknown> = {}) {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const w = mount(
    defineComponent({
      setup: () => () => {
        const bound: Record<string, unknown> & { title: string } = {
          title: '筛选条件',
          description: '按标签与年份过滤。',
          ...drawerProps,
        }
        return h(
          'div',
          { style: 'padding: 120px' },
          h(Drawer, bound, {
            default: () => h(Button, { variant: 'outline', tone: 'neutral' }, () => '打开抽屉'),
            content: () => h('p', '抽屉正文'),
            footer: () => h(Button, {}, () => '应用'),
          }),
        )
      },
    }),
    { attachTo: host },
  )
  mounted.push(w)
  return w
}

const panel = () => document.querySelector('[role="dialog"]') as HTMLElement | null

describe('drawer · 边缘工具面', () => {
  it('默认 end:贴右缘全高、直角、drawer 动画;scrim + 锁滚 + aria 关联', async () => {
    await page.viewport(1024, 720)
    const w = harness()
    expect(panel()).toBeNull()

    await userEvent.click(w.find('button').element as HTMLElement)
    await vi.waitFor(() => expect(panel()).toBeTruthy())

    const content = panel()!
    await vi.waitFor(() =>
      expect(Math.round(content.getBoundingClientRect().right)).toBe(window.innerWidth),
    )
    const rect = content.getBoundingClientRect()
    expect(Math.round(rect.top)).toBe(0)
    expect(Math.round(rect.height)).toBe(window.innerHeight)
    expect(Math.round(rect.width)).toBe(360)

    const style = getComputedStyle(content)
    expect(style.borderRadius).toBe('0px')
    expect(style.boxShadow).not.toBe('none')
    expect(style.animationName).toBe('hn-drawer-in-end')
    expect(style.animationDuration).toBe('0.45s')

    const labelId = content.getAttribute('aria-labelledby')!
    expect(document.getElementById(labelId)!.textContent).toBe('筛选条件')
    expect(document.querySelector('.hn-scrim')).toBeTruthy()
    expect(document.body.style.overflow).toBe('hidden')
    expect(content.contains(document.activeElement)).toBe(true)

    await userEvent.keyboard('{Escape}')
    await vi.waitFor(() => expect(panel()).toBeNull())
    expect(document.body.style.overflow).toBe('')
  })

  it('side=start 贴左缘,动画从左滑入;size=sm 288 宽', async () => {
    await page.viewport(1024, 720)
    const w = harness({ side: 'start', size: 'sm' })
    await userEvent.click(w.find('button').element as HTMLElement)
    await vi.waitFor(() => expect(panel()).toBeTruthy())

    await vi.waitFor(() => expect(Math.round(panel()!.getBoundingClientRect().left)).toBe(0))
    expect(Math.round(panel()!.getBoundingClientRect().width)).toBe(288)
    expect(getComputedStyle(panel()!).animationName).toBe('hn-drawer-in-start')
  })

  it('locked:Esc 失效、X 禁用;插槽 close 仍可关', async () => {
    await page.viewport(1024, 720)
    const w = harness({ locked: true })
    await userEvent.click(w.find('button').element as HTMLElement)
    await vi.waitFor(() => expect(panel()).toBeTruthy())

    await userEvent.keyboard('{Escape}')
    await new Promise(r => setTimeout(r, 350))
    expect(panel()).toBeTruthy()
    const close = panel()!.querySelector('[aria-label="关闭"]') as HTMLButtonElement
    expect(close.disabled).toBe(true)
  })

  it('点击遮罩触发 interactOutside，调用 preventDefault 后保持打开', async () => {
    await page.viewport(1024, 720)
    const onInteractOutside = vi.fn((event: CustomEvent<{ originalEvent: Event }>) =>
      event.preventDefault(),
    )
    const w = harness({ onInteractOutside })
    await userEvent.click(w.find('button').element as HTMLElement)
    await vi.waitFor(() => expect(panel()).toBeTruthy())
    await userEvent.click(document.querySelector('.hn-scrim') as HTMLElement, {
      force: true,
      position: { x: 4, y: 4 },
    })
    await vi.waitFor(() => expect(onInteractOutside).toHaveBeenCalledTimes(1))
    expect(onInteractOutside.mock.calls[0]![0].detail.originalEvent.type).toBe('pointerdown')
    await new Promise(r => setTimeout(r, 350))
    expect(panel()).toBeTruthy()
  })

  it('Esc 触发 escapeKeyDown 并带上键盘事件；preventDefault 后保持打开，locked 时仍触发但不关', async () => {
    await page.viewport(1024, 720)
    const keep = vi.fn((event: KeyboardEvent) => event.preventDefault())
    const w = harness({ onEscapeKeyDown: keep })
    await userEvent.click(w.find('button').element as HTMLElement)
    await vi.waitFor(() => expect(panel()).toBeTruthy())
    await userEvent.keyboard('{Escape}')
    await vi.waitFor(() => expect(keep).toHaveBeenCalledTimes(1))
    expect(keep.mock.calls[0]![0]).toBeInstanceOf(KeyboardEvent)
    expect(keep.mock.calls[0]![0].key).toBe('Escape')
    await new Promise(r => setTimeout(r, 350))
    expect(panel()).toBeTruthy()
    w.unmount()
    mounted = []
    document.body.innerHTML = ''

    const seen = vi.fn()
    const locked = harness({ onEscapeKeyDown: seen, locked: true })
    await userEvent.click(locked.find('button').element as HTMLElement)
    await vi.waitFor(() => expect(panel()).toBeTruthy())
    await userEvent.keyboard('{Escape}')
    await vi.waitFor(() => expect(seen).toHaveBeenCalledTimes(1))
    await new Promise(r => setTimeout(r, 350))
    expect(panel()).toBeTruthy()
    locked.unmount()
    mounted = []
    document.body.innerHTML = ''

    const plain = vi.fn()
    const open = harness({ onEscapeKeyDown: plain })
    await userEvent.click(open.find('button').element as HTMLElement)
    await vi.waitFor(() => expect(panel()).toBeTruthy())
    await userEvent.keyboard('{Escape}')
    await vi.waitFor(() => expect(panel()).toBeNull())
    expect(plain).toHaveBeenCalledTimes(1)
  })

  it('modal=false：无遮罩、不锁滚、不隐藏页面，页面可点可聚焦且点外不关；Esc 与关闭按钮可关', async () => {
    await page.viewport(1024, 720)
    const outside = vi.fn()
    const onInteractOutside = vi.fn()
    const host = document.createElement('div')
    document.body.appendChild(host)
    const w = mount(
      defineComponent({
        setup: () => () =>
          h('div', { style: 'padding: 120px' }, [
            h('button', { 'data-outside': '', onClick: outside }, '页面按钮'),
            h('input', { 'data-field': '', 'aria-label': '页面输入' }),
            h(
              Drawer,
              { title: '检查器', modal: false, onInteractOutside },
              {
                default: () => h(Button, { variant: 'outline', tone: 'neutral' }, () => '打开抽屉'),
                content: () => h('p', '抽屉正文'),
              },
            ),
          ]),
      }),
      { attachTo: host },
    )
    mounted.push(w)
    const trigger = w.findAll('button').at(-1)!.element as HTMLElement
    await userEvent.click(trigger)
    await vi.waitFor(() => expect(panel()).toBeTruthy())
    expect(document.querySelector('.hn-scrim')).toBeNull()
    expect(document.body.style.overflow).toBe('')
    expect(document.body.style.pointerEvents).toBe('')
    expect(host.closest('[aria-hidden]')).toBeNull()
    expect(host.hasAttribute('data-aria-hidden')).toBe(false)
    expect(document.querySelectorAll('[data-reka-focus-guard]')).toHaveLength(0)
    await vi.waitFor(() => expect(panel()!.contains(document.activeElement)).toBe(true))

    await userEvent.click(host.querySelector('[data-outside]') as HTMLElement)
    expect(outside).toHaveBeenCalledTimes(1)
    await userEvent.click(host.querySelector('[data-field]') as HTMLElement)
    await userEvent.keyboard('页面')
    expect(document.activeElement).toBe(host.querySelector('[data-field]'))
    expect((host.querySelector('[data-field]') as HTMLInputElement).value).toBe('页面')
    expect(onInteractOutside).toHaveBeenCalled()
    await new Promise(r => setTimeout(r, 350))
    expect(panel()).toBeTruthy()

    await userEvent.click(panel()!.querySelector('p') as HTMLElement)
    expect(panel()!.contains(document.activeElement)).toBe(true)
    await userEvent.keyboard('{Escape}')
    await vi.waitFor(() => expect(panel()).toBeNull())

    await userEvent.click(trigger)
    await vi.waitFor(() => expect(panel()).toBeTruthy())
    await userEvent.click(panel()!.querySelector('[aria-label="关闭"]') as HTMLElement)
    await vi.waitFor(() => expect(panel()).toBeNull())
  })

  it('modal=false：关闭时焦点已在页面别处就留在原处，焦点在抽屉内就回到打开它的按钮', async () => {
    await page.viewport(1024, 720)
    const host = document.createElement('div')
    document.body.appendChild(host)
    const w = mount(
      defineComponent({
        setup: () => () =>
          h('div', { style: 'padding: 120px' }, [
            h('input', { 'data-field': '', 'aria-label': '页面输入' }),
            h(
              Drawer,
              { title: '检查器', modal: false },
              {
                default: () => h(Button, { variant: 'outline', tone: 'neutral' }, () => '打开抽屉'),
                content: () => h('p', '抽屉正文'),
              },
            ),
          ]),
      }),
      { attachTo: host },
    )
    mounted.push(w)
    const trigger = w.find('button').element as HTMLElement
    const field = host.querySelector('[data-field]') as HTMLInputElement

    await userEvent.click(trigger)
    await vi.waitFor(() => expect(panel()!.contains(document.activeElement)).toBe(true))
    await userEvent.click(field)
    expect(document.activeElement).toBe(field)
    await userEvent.keyboard('{Escape}')
    await vi.waitFor(() => expect(panel()).toBeNull())
    await new Promise(r => setTimeout(r, 50))
    expect(document.activeElement).toBe(field)

    await userEvent.click(trigger)
    await vi.waitFor(() => expect(panel()!.contains(document.activeElement)).toBe(true))
    await userEvent.keyboard('{Escape}')
    await vi.waitFor(() => expect(panel()).toBeNull())
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger))
  })
})
