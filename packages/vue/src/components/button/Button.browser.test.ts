import { describe, expect, it, vi, beforeEach } from 'vitest'
import { userEvent } from '@vitest/browser/context'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import Button from './Button.vue'
import Text from '../text/Text.vue'
import '../../../test/browser.css'

beforeEach(() => {
  document.body.innerHTML = ''
})

function attach() {
  const host = document.createElement('div')
  document.body.appendChild(host)
  return host
}

describe('键盘可达性', () => {
  it('Tab 可聚焦,并得到可见焦点环', async () => {
    const w = mount(Button, { slots: { default: () => '确定' }, attachTo: attach() })
    await userEvent.tab()

    expect(document.activeElement).toBe(w.element)
    const outline = getComputedStyle(w.element as HTMLElement).outlineWidth
    expect(outline).not.toBe('0px')
  })

  it('Enter 与 Space 都能激活', async () => {
    const onClick = vi.fn()
    mount(Button, { props: { onClick }, slots: { default: () => '激活' }, attachTo: attach() })

    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(1)

    await userEvent.keyboard(' ')
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('disabled 的原生按钮不进入 tab 序列', async () => {
    const skipped = mount(Button, {
      props: { disabled: true },
      slots: { default: () => '禁用' },
      attachTo: attach(),
    })
    const reachable = mount(Button, { slots: { default: () => '可用' }, attachTo: attach() })

    await userEvent.tab()
    expect(document.activeElement).not.toBe(skipped.element)
    expect(document.activeElement).toBe(reachable.element)
  })

  it('as="a" 且禁用时同样跳过', async () => {
    const skipped = mount(Button, {
      props: { as: 'a', href: '#', disabled: true },
      slots: { default: () => '禁用链接' },
      attachTo: attach(),
    })
    const reachable = mount(Button, { slots: { default: () => '可用' }, attachTo: attach() })

    await userEvent.tab()
    expect(document.activeElement).not.toBe(skipped.element)
    expect(document.activeElement).toBe(reachable.element)
  })

  it('loading 期间不可激活', async () => {
    const onClick = vi.fn()
    mount(Button, {
      props: { onClick, loading: true },
      slots: { default: () => '保存中' },
      attachTo: attach(),
    })
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    expect(onClick).not.toHaveBeenCalled()
  })

  it('进入 loading 时保留焦点,点击、Enter、Space 与表单提交都被拦下', async () => {
    const onClick = vi.fn()
    const onSubmit = vi.fn((event: Event) => event.preventDefault())
    const form = document.createElement('form')
    form.addEventListener('submit', onSubmit)
    const input = document.createElement('input')
    form.appendChild(input)
    document.body.appendChild(form)
    const w = mount(Button, {
      props: { type: 'submit', onClick },
      slots: { default: () => '保存' },
      attachTo: form,
    })
    const button = w.element as HTMLButtonElement
    button.focus()
    await w.setProps({ loading: true })
    expect(document.activeElement).toBe(button)
    expect(button.disabled).toBe(false)
    expect(button.getAttribute('aria-disabled')).toBe('true')
    await vi.waitFor(() => expect(getComputedStyle(button).opacity).toBe('0.5'))

    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    button.click()
    input.focus()
    await userEvent.keyboard('{Enter}')
    expect(onClick).not.toHaveBeenCalled()
    expect(onSubmit).not.toHaveBeenCalled()

    await userEvent.tab()
    expect(document.activeElement).toBe(button)

    await w.setProps({ loading: false })
    expect(document.activeElement).toBe(button)
    await userEvent.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledOnce()
    expect(onSubmit).toHaveBeenCalledOnce()
  })
})

describe('edge 贴齐内容边缘', () => {
  const sizes = ['xs', 'sm', 'md', 'lg'] as const

  function row(edge: 'start' | 'end', size: (typeof sizes)[number], iconOnly: boolean) {
    const host = attach()
    host.style.cssText = 'display:flex;width:320px;justify-content:space-between'
    host.dataset.edge = edge
    const button = mount(Button, {
      props: {
        variant: 'ghost',
        size,
        edge,
        iconOnly,
        ...(iconOnly ? { 'aria-label': '更多' } : {}),
      },
      slots: {
        default: () => (iconOnly ? h('svg', { viewBox: '0 0 16 16' }) : '查看全部'),
      },
      global: { stubs: { transition: false } },
      attachTo: host,
    })
    if (edge === 'end') host.insertBefore(document.createElement('span'), host.firstChild)
    else host.appendChild(document.createElement('span'))
    return { host, element: button.element as HTMLElement }
  }

  it.each(sizes)('size=%s 的文字按钮,文字与容器边缘对齐', size => {
    for (const edge of ['start', 'end'] as const) {
      const { host, element } = row(edge, size, false)
      const box = element.getBoundingClientRect()
      const bounds = host.getBoundingClientRect()
      const style = getComputedStyle(element)
      const border = Number.parseFloat(style.borderLeftWidth)
      if (edge === 'start')
        expect(box.left + Number.parseFloat(style.paddingLeft) + border).toBeCloseTo(bounds.left, 1)
      else
        expect(box.right - Number.parseFloat(style.paddingRight) - border).toBeCloseTo(
          bounds.right,
          1,
        )
    }
  })

  it.each(sizes)('size=%s 的图标按钮,图标与容器边缘对齐', size => {
    for (const edge of ['start', 'end'] as const) {
      const { host, element } = row(edge, size, true)
      const icon = element.querySelector('svg')!.getBoundingClientRect()
      const bounds = host.getBoundingClientRect()
      if (edge === 'start') expect(icon.left).toBeCloseTo(bounds.left, 1)
      else expect(icon.right).toBeCloseTo(bounds.right, 1)
    }
  })

  it('link 变体没有内边距,edge 不改变外边距', () => {
    const w = mount(Button, {
      props: { variant: 'link', edge: 'end' },
      slots: { default: () => '链接' },
      attachTo: attach(),
    })
    expect(getComputedStyle(w.element as HTMLElement).marginInlineEnd).toBe('0px')
  })
})

describe('尺寸', () => {
  const height = (size: 'xs' | 'sm' | 'md' | 'lg', density?: string) => {
    const host = attach()
    if (density) host.dataset.density = density
    const w = mount(Button, { props: { size }, slots: { default: () => '保存' }, attachTo: host })
    return (w.element as HTMLElement).offsetHeight
  }

  it('四档高度依次为 24、28、36、44', () => {
    expect((['xs', 'sm', 'md', 'lg'] as const).map(size => height(size))).toEqual([24, 28, 36, 44])
  })

  it('紧凑密度下 xs 为 20,仍低于 sm', () => {
    expect(height('xs', 'compact')).toBe(20)
    expect(height('sm', 'compact')).toBe(24)
  })

  it('xs 的图标按钮是 24 见方', () => {
    const w = mount(Button, {
      props: { size: 'xs', iconOnly: true, 'aria-label': '更多' },
      slots: { default: () => '…' },
      attachTo: attach(),
    })
    const box = (w.element as HTMLElement).getBoundingClientRect()
    expect([box.width, box.height]).toEqual([24, 24])
  })

  it('宽度受限时插槽里的 Text truncate 在按钮内截断', () => {
    const w = mount(
      {
        render: () =>
          h('div', { style: 'display: flex; width: 160px' }, [
            h(Button, { variant: 'ghost', class: 'max-w-full' }, () =>
              h(Text, { truncate: true }, () => '很长的标题'.repeat(8)),
            ),
          ]),
      },
      { attachTo: attach() },
    )
    const button = w.element.querySelector('button')!.getBoundingClientRect()
    const text = w.element.querySelector('p')!
    const box = text.getBoundingClientRect()
    expect(button.width).toBe(160)
    expect(text.scrollWidth).toBeGreaterThan(text.clientWidth)
    expect(box.left).toBeGreaterThanOrEqual(button.left)
    expect(box.right).toBeLessThanOrEqual(button.right)
  })
})

describe('真实计算样式', () => {
  it('实心 accent 的前景与背景取自不同 token,不是继承色', async () => {
    const w = mount(Button, {
      props: { variant: 'solid', tone: 'accent' },
      slots: { default: () => '主操作' },
      attachTo: attach(),
    })
    const style = getComputedStyle(w.element as HTMLElement)
    expect(style.backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(style.color).not.toBe(style.backgroundColor)
  })

  it('实心变体 hover 不换填充,只浮现薄墨', async () => {
    const w = mount(Button, {
      props: { variant: 'solid', tone: 'accent' },
      slots: { default: () => '主操作' },
      attachTo: attach(),
    })
    const el = w.element as HTMLElement
    const restBg = getComputedStyle(el).backgroundColor
    expect(getComputedStyle(el, '::after').opacity).toBe('0')

    await userEvent.hover(el)
    await vi.waitFor(() =>
      expect(Number(getComputedStyle(el, '::after').opacity)).toBeGreaterThan(0),
    )
    expect(getComputedStyle(el).backgroundColor).toBe(restBg)
  })

  it('link 变体 hover 时字色向墨极压深,不换色相、无下划线', async () => {
    const w = mount(Button, {
      props: { variant: 'link' },
      slots: { default: () => '链接' },
      attachTo: attach(),
    })
    const el = w.element as HTMLElement
    const rest = getComputedStyle(el).color
    expect(getComputedStyle(el).textDecorationLine).toBe('none')
    expect(getComputedStyle(el).transitionProperty).toContain('color')

    await userEvent.hover(el)
    await vi.waitFor(() => expect(getComputedStyle(el).color).not.toBe(rest))

    const parse = (c: string) => c.match(/[\d.]+/g)!.map(Number)
    const [r1, g1, b1] = parse(rest)
    const [r2, g2, b2] = parse(getComputedStyle(el).color)
    expect(r2! + g2! + b2!).toBeLessThan(r1! + g1! + b1!)
  })

  it('ghost 变体静止时状态层不可见,hover 后浮现', async () => {
    const w = mount(Button, {
      props: { variant: 'ghost', tone: 'neutral' },
      slots: { default: () => '幽灵' },
      attachTo: attach(),
    })
    const el = w.element as HTMLElement
    expect(getComputedStyle(el).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(el, '::after').opacity).toBe('0')

    await userEvent.hover(el)
    await vi.waitFor(() =>
      expect(Number(getComputedStyle(el, '::after').opacity)).toBeGreaterThan(0),
    )
  })

  it('交互墨随表面色相:有色 tone 的 hover 墨与波纹同取 tone 色,neutral 保持灰', () => {
    const mountBtn = (tone: 'accent' | 'neutral' | 'danger') => {
      const w = mount(Button, {
        props: { variant: 'soft', tone },
        slots: { default: () => '钮' },
        attachTo: attach(),
      })
      return w.element as HTMLElement
    }
    const rippleInk = (el: HTMLElement) =>
      getComputedStyle(el.querySelector('.hn-ripple-surface')!, '::after').backgroundImage
    const hoverInk = (el: HTMLElement) => getComputedStyle(el, '::after').backgroundColor

    const accent = mountBtn('accent')
    const neutral = mountBtn('neutral')
    const danger = mountBtn('danger')

    expect(rippleInk(accent)).not.toBe(rippleInk(neutral))
    expect(rippleInk(danger)).not.toBe(rippleInk(neutral))
    expect(rippleInk(accent)).not.toBe(rippleInk(danger))
    expect(hoverInk(accent)).not.toBe(hoverInk(neutral))
    expect(hoverInk(danger)).not.toBe(hoverInk(neutral))
    expect(hoverInk(accent)).not.toBe(hoverInk(danger))
  })

  it('状态层的透明度过渡是真过渡,不是瞬变', async () => {
    const w = mount(Button, {
      props: { variant: 'ghost', tone: 'neutral' },
      slots: { default: () => '过渡' },
      attachTo: attach(),
    })
    const after = getComputedStyle(w.element as HTMLElement, '::after')
    expect(after.transitionProperty).toContain('opacity')
    expect(after.transitionDuration).not.toBe('0s')
  })

  it('will-change 常驻,合成层状态全程不切换', async () => {
    const w = mount(Button, { slots: { default: () => '提升' }, attachTo: attach() })
    const el = w.element as HTMLElement

    expect(getComputedStyle(el).willChange).toBe('transform')

    await userEvent.hover(el)
    expect(getComputedStyle(el).willChange).toBe('transform')

    await userEvent.hover(document.body)
    expect(getComputedStyle(el).willChange).toBe('transform')
  })

  it('颜色过渡不用弹簧曲线,弹簧只给 transform', async () => {
    const w = mount(Button, { slots: { default: () => '曲线' }, attachTo: attach() })
    const style = getComputedStyle(w.element as HTMLElement)
    const props = style.transitionProperty.split(',').map(s => s.trim())
    const timings = style.transitionTimingFunction.split(/,(?![^(]*\))/).map(s => s.trim())
    const bgTiming = timings[props.indexOf('background-color')]
    const transformTiming = timings[props.indexOf('transform')]
    expect(bgTiming).not.toBe(transformTiming)
  })
})
