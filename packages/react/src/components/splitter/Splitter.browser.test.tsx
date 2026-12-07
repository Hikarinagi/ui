import { beforeEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { act, createRef } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { Splitter } from './Splitter'
import { SplitterPanel, type SplitterPanelExpose } from './SplitterPanel'
import { SplitterHandle } from './SplitterHandle'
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
    const host = attach()
    await render(
      <Splitter className="h-32 w-[400px]">
        <SplitterPanel defaultSize={50} minSize={20}>
          <p>左栏</p>
        </SplitterPanel>
        <SplitterHandle />
        <SplitterPanel defaultSize={50}>
          <p>右栏</p>
        </SplitterPanel>
      </Splitter>,
      { container: host },
    )
    const element = host.firstElementChild as HTMLElement
    await vi.waitFor(() => expect(element.querySelectorAll('[data-panel]').length).toBe(2))

    const handle = element.querySelector('[role="separator"]') as HTMLElement
    expect(handle.getAttribute('aria-label')).toBe('调整面板大小')

    expect(handle.getBoundingClientRect().width).toBe(8)
    const line = handle.firstElementChild as HTMLElement
    expect(getComputedStyle(line).borderInlineStartWidth).toBe('1px')
    expect(line.getBoundingClientRect().height).toBeGreaterThan(100)

    const first = element.querySelector('[data-panel]') as HTMLElement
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
    const panel = createRef<SplitterPanelExpose>()
    await render(
      <Splitter className="h-32 w-full">
        <SplitterPanel
          ref={panel}
          sizeUnit="px"
          defaultSize={200}
          minSize={120}
          maxSize={360}
          collapsible
          onCollapse={() => events.push('collapse')}
          onExpand={() => events.push('expand')}
          onResize={size => events.push(`resize:${Math.round(size)}`)}
        >
          <p>侧栏</p>
        </SplitterPanel>
        <SplitterHandle />
        <SplitterPanel>
          <p>主区</p>
        </SplitterPanel>
      </Splitter>,
      { container: host },
    )
    const width = () => host.querySelector('[data-panel]')!.getBoundingClientRect().width
    await vi.waitFor(() => expect(width()).toBeCloseTo(200, 0))
    return { host, panel, events, width }
  }

  it('服务端首帧就按像素宽度绘制,水合前后宽度不变', async () => {
    const app = (
      <div style={{ width: '600px' }}>
        <Splitter className="h-32 w-full">
          <SplitterPanel sizeUnit="px" defaultSize={200} minSize={120}>
            <p>侧栏</p>
          </SplitterPanel>
          <SplitterHandle />
          <SplitterPanel>
            <p>主区</p>
          </SplitterPanel>
        </Splitter>
      </div>
    )
    const host = attach()
    host.innerHTML = renderToString(app)
    const width = () => host.querySelector('[data-panel]')!.getBoundingClientRect().width
    await new Promise(resolve => requestAnimationFrame(resolve))
    expect(width()).toBeCloseTo(200, 0)
    let root!: ReturnType<typeof hydrateRoot>
    await act(async () => {
      root = hydrateRoot(host, app)
    })
    await vi.waitFor(() =>
      expect((host.querySelector('[data-panel]') as HTMLElement).style.flexBasis).toBe('0px'),
    )
    expect(width()).toBeCloseTo(200, 0)
    act(() => root.unmount())
  })

  it('sizeUnit="px" 按像素定宽,容器变宽后像素宽度不变', async () => {
    const { host, width, panel } = await mountSidebar()
    expect(panel.current!.getSize()).toBeCloseTo(200, 0)
    host.style.width = '900px'
    await vi.waitFor(() => expect(host.querySelector('[data-panel-group]')!.clientWidth).toBe(900))
    await new Promise(resolve => setTimeout(resolve, 100))
    await vi.waitFor(() => expect(width()).toBeCloseTo(200, 0))
    expect(panel.current!.getSize()).toBeCloseTo(200, 0)
  })

  it('resize/getSize 用面板自身的单位,collapse/expand 折叠并恢复,事件都能收到', async () => {
    const { panel, width, events } = await mountSidebar()
    act(() => panel.current!.resize(260))
    await vi.waitFor(() => expect(width()).toBeCloseTo(260, 0))
    expect(panel.current!.getSize()).toBeCloseTo(260, 0)
    expect(events).toContain('resize:260')

    act(() => panel.current!.collapse())
    await vi.waitFor(() => expect(width()).toBeCloseTo(0, 0))
    expect(panel.current!.isCollapsed()).toBe(true)
    expect(panel.current!.element?.getAttribute('data-state')).toBe('collapsed')
    expect(events).toContain('collapse')

    act(() => panel.current!.expand())
    await vi.waitFor(() => expect(width()).toBeCloseTo(260, 0))
    expect(panel.current!.isCollapsed()).toBe(false)
    expect(events).toContain('expand')

    act(() => panel.current!.resize(1000))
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
    expect(panel.current!.getSize()).toBeCloseTo(260, 0)

    marker.style.left = `${handle.getBoundingClientRect().left + 400}px`
    await userEvent.dragAndDrop(handle, marker)
    await vi.waitFor(() => expect(width()).toBeCloseTo(360, 0))

    handle.focus()
    await userEvent.keyboard('{Home}')
    await vi.waitFor(() => expect(width()).toBeCloseTo(0, 0))
    expect(panel.current!.isCollapsed()).toBe(true)
    await userEvent.keyboard('{Enter}')
    await vi.waitFor(() => expect(width()).toBeCloseTo(120, 0))

    act(() => panel.current!.resize(300))
    await vi.waitFor(() => expect(width()).toBeCloseTo(300, 0))
    events.length = 0
    await userEvent.keyboard('{Enter}')
    await vi.waitFor(() => expect(width()).toBeCloseTo(0, 0))
    expect(panel.current!.isCollapsed()).toBe(true)
    expect(panel.current!.element?.getAttribute('data-state')).toBe('collapsed')
    expect(events).toContain('collapse')
    await userEvent.keyboard('{Enter}')
    await vi.waitFor(() => expect(width()).toBeCloseTo(300, 0))
    expect(panel.current!.element?.getAttribute('data-state')).toBe('expanded')
    expect(events).toContain('expand')
  })
})
