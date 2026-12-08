import { describe, expect, it, beforeEach, vi } from 'vitest'
import { userEvent } from '@vitest/browser/context'
import { mount } from '@vue/test-utils'
import { createSSRApp, defineComponent, h, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import Splitter from './Splitter.vue'
import SplitterPanel from './SplitterPanel.vue'
import SplitterHandle from './SplitterHandle.vue'
import type { SplitterPanelExpose } from './types'
import '../../../test/browser.css'

beforeEach(() => {
  document.body.innerHTML = ''
})

function attach() {
  const host = document.createElement('div')
  document.body.appendChild(host)
  return host
}

describe('splitter · reka 打底的可调分栏', () => {
  it('两栏渲染、键盘可调,手柄有可见焦点环与无障碍名', async () => {
    const w = mount(
      defineComponent({
        render: () =>
          h(Splitter, { class: 'h-32 w-[400px]' }, () => [
            h(SplitterPanel, { defaultSize: 50, minSize: 20 }, () => h('p', '左栏')),
            h(SplitterHandle),
            h(SplitterPanel, { defaultSize: 50 }, () => h('p', '右栏')),
          ]),
      }),
      { attachTo: attach() },
    )
    await vi.waitFor(() => expect(w.element.querySelectorAll('[data-panel]').length).toBe(2))

    const handle = w.element.querySelector('[role="separator"]') as HTMLElement
    expect(handle.getAttribute('aria-label')).toBe('调整面板大小')

    expect(handle.getBoundingClientRect().width).toBe(8)
    const line = handle.firstElementChild as HTMLElement
    expect(getComputedStyle(line).borderInlineStartWidth).toBe('1px')
    expect(line.getBoundingClientRect().height).toBeGreaterThan(100)

    const first = w.element.querySelector('[data-panel]') as HTMLElement
    const before = first.getBoundingClientRect().width

    handle.focus()
    await vi.waitFor(() => {
      const s = getComputedStyle(handle)
      expect(s.outlineStyle).toBe('solid')
      expect(s.outlineColor).not.toBe('rgba(0, 0, 0, 0)')
    })

    await userEvent.keyboard('{ArrowRight}')
    await vi.waitFor(() => expect(first.getBoundingClientRect().width).toBeGreaterThan(before))

    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
    await vi.waitFor(() => expect(first.getBoundingClientRect().width).toBeLessThan(before))
  })
})

describe('splitter · 像素尺寸与命令式接口', () => {
  async function mountSidebar() {
    const events: string[] = []
    const host = attach()
    host.style.width = '600px'
    const panel = ref<SplitterPanelExpose | null>(null)
    const w = mount(
      defineComponent({
        render: () =>
          h(Splitter, { class: 'h-32 w-full' }, () => [
            h(
              SplitterPanel,
              {
                ref: panel,
                sizeUnit: 'px',
                defaultSize: 200,
                minSize: 120,
                maxSize: 360,
                collapsible: true,
                onCollapse: () => events.push('collapse'),
                onExpand: () => events.push('expand'),
                onResize: (size: number) => events.push(`resize:${Math.round(size)}`),
              },
              () => h('p', '侧栏'),
            ),
            h(SplitterHandle),
            h(SplitterPanel, {}, () => h('p', '主区')),
          ]),
      }),
      { attachTo: host },
    )
    const width = () => w.find('[data-panel]').element.getBoundingClientRect().width
    await vi.waitFor(() => expect(width()).toBeCloseTo(200, 0))
    return { w, host, panel, events, width }
  }

  it('服务端首帧就按像素宽度绘制,水合前后宽度不变', async () => {
    const App = defineComponent({
      render: () =>
        h('div', { style: 'width: 600px' }, [
          h(Splitter, { class: 'h-32 w-full' }, () => [
            h(SplitterPanel, { sizeUnit: 'px', defaultSize: 200, minSize: 120 }, () =>
              h('p', '侧栏'),
            ),
            h(SplitterHandle),
            h(SplitterPanel, {}, () => h('p', '主区')),
          ]),
        ]),
    })
    const host = attach()
    host.innerHTML = await renderToString(createSSRApp(App))
    const width = () => host.querySelector('[data-panel]')!.getBoundingClientRect().width
    await new Promise(resolve => requestAnimationFrame(resolve))
    expect(width()).toBeCloseTo(200, 0)
    const app = createSSRApp(App)
    app.mount(host)
    await vi.waitFor(() =>
      expect((host.querySelector('[data-panel]') as HTMLElement).style.flexBasis).toBe('0px'),
    )
    expect(width()).toBeCloseTo(200, 0)
    app.unmount()
  })

  it('sizeUnit="px" 按像素定宽,容器变宽后像素宽度不变', async () => {
    const { host, width, panel } = await mountSidebar()
    expect(panel.value!.getSize()).toBeCloseTo(200, 0)
    host.style.width = '900px'
    await vi.waitFor(() => expect(host.querySelector('[data-panel-group]')!.clientWidth).toBe(900))
    await new Promise(resolve => setTimeout(resolve, 100))
    await vi.waitFor(() => expect(width()).toBeCloseTo(200, 0))
    expect(panel.value!.getSize()).toBeCloseTo(200, 0)
  })

  it('resize/getSize 用面板自身的单位,collapse/expand 折叠并恢复,事件都能收到', async () => {
    const { panel, width, events } = await mountSidebar()
    panel.value!.resize(260)
    await vi.waitFor(() => expect(width()).toBeCloseTo(260, 0))
    expect(panel.value!.getSize()).toBeCloseTo(260, 0)
    expect(events).toContain('resize:260')

    panel.value!.collapse()
    await vi.waitFor(() => expect(width()).toBeCloseTo(0, 0))
    expect(panel.value!.isCollapsed()).toBe(true)
    expect(panel.value!.element?.getAttribute('data-state')).toBe('collapsed')
    expect(events).toContain('collapse')

    panel.value!.expand()
    await vi.waitFor(() => expect(width()).toBeCloseTo(260, 0))
    expect(panel.value!.isCollapsed()).toBe(false)
    expect(events).toContain('expand')

    panel.value!.resize(1000)
    await vi.waitFor(() => expect(width()).toBeCloseTo(360, 0))
  })

  it('拖动与键盘调整同样遵守像素上下限', async () => {
    const { host, width, panel, events } = await mountSidebar()
    const handle = host.querySelector('[role="separator"]') as HTMLElement
    const box = handle.getBoundingClientRect()
    const marker = document.createElement('div')
    marker.style.cssText = `position:fixed;width:2px;height:2px;left:${box.left + box.width / 2 + 59}px;top:${box.top + box.height / 2 - 1}px`
    document.body.appendChild(marker)
    await userEvent.dragAndDrop(handle, marker)
    await vi.waitFor(() => expect(width()).toBeCloseTo(260, 0))
    expect(panel.value!.getSize()).toBeCloseTo(260, 0)

    marker.style.left = `${handle.getBoundingClientRect().left + 400}px`
    await userEvent.dragAndDrop(handle, marker)
    await vi.waitFor(() => expect(width()).toBeCloseTo(360, 0))

    handle.focus()
    await userEvent.keyboard('{Home}')
    await vi.waitFor(() => expect(width()).toBeCloseTo(0, 0))
    expect(panel.value!.isCollapsed()).toBe(true)
    await userEvent.keyboard('{Enter}')
    await vi.waitFor(() => expect(width()).toBeCloseTo(120, 0))

    panel.value!.resize(300)
    await vi.waitFor(() => expect(width()).toBeCloseTo(300, 0))
    events.length = 0
    await userEvent.keyboard('{Enter}')
    await vi.waitFor(() => expect(width()).toBeCloseTo(0, 0))
    expect(panel.value!.isCollapsed()).toBe(true)
    expect(panel.value!.element?.getAttribute('data-state')).toBe('collapsed')
    expect(events).toContain('collapse')
    await userEvent.keyboard('{Enter}')
    await vi.waitFor(() => expect(width()).toBeCloseTo(300, 0))
    expect(panel.value!.element?.getAttribute('data-state')).toBe('expanded')
    expect(events).toContain('expand')
  })
})
