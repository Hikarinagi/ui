import { readFileSync, readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { describe, expect, it } from 'vitest'
import { topLevelBrowserAccess } from '../src/ssr-access'

const root = join(process.cwd(), '..')
const vueDir = join(root, 'vue/src')
const reactDir = join(root, 'react/src')
const sharedDir = join(root, 'shared/src')
const stylesDir = join(sharedDir, 'styles')
const tokens = readdirSync(stylesDir)
  .filter(f => f.endsWith('.css'))
  .sort()
  .map(f => readFileSync(join(stylesDir, f), 'utf8'))
  .join('\n')

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const full = join(dir, e.name)
    if (e.isDirectory()) return walk(full)
    return /\.(vue|tsx?)$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) ? [full] : []
  })
}

const vueFiles = walk(vueDir)
const reactFiles = walk(reactDir)
const componentFiles = [...vueFiles, ...reactFiles, ...walk(sharedDir)]

function findAll(pattern: RegExp, files = componentFiles) {
  const hits: string[] = []
  for (const file of files) {
    const text = readFileSync(file, 'utf8')
    for (const line of text.split('\n')) {
      const m = line.match(pattern)
      if (m) hits.push(`${relative(root, file)}: ${m[0].trim()}`)
    }
  }
  return hits
}

describe('动效必须取自 token', () => {
  it('组件源码中无字面量时长,零时长表示不播放动画,不属于动效取值', () => {
    expect(findAll(/\b(?!0+m?s\b)\d+m?s\b(?!-)/)).toEqual([])
  })

  it('组件源码中无字面量缓动曲线,cssEase 转换只许存在于 motion.ts', () => {
    const files = componentFiles.filter(f => !f.endsWith(join('src', 'motion.ts')))
    expect(findAll(/cubic-bezier\(|\bspring\(/, files)).toEqual([])
  })

  it('全库禁止 transition-all', () => {
    expect(findAll(/transition-all/)).toEqual([])
  })

  it('组件源码不手写尺寸类 transition 任意值类,收合只能来自成对 utility', () => {
    expect(
      findAll(/\[transition:[^\]]*(grid-template|height|width|margin|padding|inset|gap|flex)/),
    ).toEqual([])
  })
})

describe('样式必须取自 token', () => {
  it('组件源码中无硬编码颜色,spoiler 的 fork 粒子渲染器豁免', () => {
    const files = componentFiles.filter(f => !f.endsWith(join('spoiler', 'worklet.ts')))
    expect(findAll(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/, files)).toEqual([])
  })

  it('组件源码中无字面量圆角', () => {
    expect(findAll(/rounded-\[/)).toEqual([])
  })

  it('组件源码零 dark: 变体 —— 出现即说明语义层缺角色(冒号后紧跟工具类;带空格的对象键如 shiki 主题配置不在此列)', () => {
    expect(findAll(/\bdark:\S/)).toEqual([])
  })

  it('组件自身字重只用 400 / 500 / 600;700 只作为 Text 的 bold 档对外提供', () => {
    expect(findAll(/font-(bold|extrabold|black)\b|font-weight:\s*[789]00/)).toEqual([
      'shared/src/variants/text.ts: font-bold',
    ])
  })

  it('模态遮罩只有 hn-scrim 一个词,组件不许手拼 bg-scrim', () => {
    expect(findAll(/bg-scrim/)).toEqual([])
  })

  it('blur 目前只有 scrim 一个岗位,组件源码不许自带 backdrop 滤镜', () => {
    expect(findAll(/backdrop-blur|backdrop-filter/)).toEqual([])
  })
})

describe('hover / press 只许走三条轴(README「hover 与 press」)', () => {
  it('hover/active 不许改填充(交互反馈只有薄墨一种介质),hover:border 只许 -strong 结尾', () => {
    const bad: string[] = []
    for (const file of componentFiles) {
      const text = readFileSync(file, 'utf8')
      for (const m of text.matchAll(/(?<![\w-])(?:hover|active):[^\s'"`]+/g)) {
        const cls = m[0]
        if (!/^hover:border-[\w-]+-strong$/.test(cls)) bad.push(`${relative(root, file)}: ${cls}`)
      }
    }
    expect(bad).toEqual([])
  })

  it('组件不得自写 after: 状态层,叠加轴只能来自 utility', () => {
    expect(findAll(/(?<![\w-])after:[^\s'"`]+/)).toEqual([])
  })

  it('禁止 brightness / saturate 滤镜 hack', () => {
    expect(findAll(/\b(brightness|saturate)-\d|filter:\s*(brightness|saturate)/)).toEqual([])
  })
})

describe('L0 约定', () => {
  it('Reka CSS 变量只允许出现在 Vue 适配层与移植的 primitive', () => {
    const files = componentFiles.filter(
      f =>
        !f.startsWith(join(vueDir, 'lib', 'reka') + sep) &&
        !f.startsWith(join(vueDir, 'primitives') + sep),
    )
    expect(findAll(/--reka-[\w-]+/, files)).toEqual([])
    expect(tokens.match(/--reka-[\w-]+/g) ?? []).toEqual([])
  })

  it('Radix CSS 变量只允许出现在 React 适配层与移植的 primitive', () => {
    const files = componentFiles.filter(
      f =>
        !f.startsWith(join(reactDir, 'lib', 'radix') + sep) &&
        !f.startsWith(join(reactDir, 'primitives') + sep),
    )
    expect(findAll(/--radix-[\w-]+/, files)).toEqual([])
    expect(tokens.match(/--radix-[\w-]+/g) ?? []).toEqual([])
  })

  it('组件不得使用裸 Teleport,浮层一律经 Reka 的 Portal 部件', () => {
    expect(findAll(/<Teleport\b/, vueFiles)).toEqual([])
  })

  it('组件不得直接 createPortal,浮层一律经 primitives/portal', () => {
    expect(
      findAll(
        /\bcreatePortal\b/,
        reactFiles.filter(file => !file.endsWith('/primitives/portal/index.tsx')),
      ),
    ).toEqual([])
  })
})

describe('国际化与 SSR', () => {
  it('无方向性物理属性,一律逻辑属性', () => {
    expect(findAll(/\b(m|p)[lr]-|\bborder-[lr]-|\b(left|right)-\d|\btext-(left|right)\b/)).toEqual(
      [],
    )
  })

  it('模块顶层不访问 window / document', { timeout: 60_000 }, () => {
    const hits: string[] = []
    for (const file of componentFiles) {
      const text = readFileSync(file, 'utf8')
      for (const access of topLevelBrowserAccess(text, file)) {
        hits.push(`${relative(root, file)}: ${access}`)
      }
    }
    expect(hits).toEqual([])
  })
})

function varMap(selector: string) {
  const blocks = tokens.match(new RegExp(`${selector}\\s*\\{([\\s\\S]*?)\\n\\}`, 'g')) ?? []
  const map = new Map<string, string>()
  for (const b of blocks) {
    for (const [, name, value] of b.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
      if (!map.has(name)) map.set(name, value.trim())
    }
  }
  return map
}

const themeVars = tokens.matchAll(/(--[\w-]+):\s*([^;]+);/g)
const allEdges = new Map<string, string[]>()
for (const [, name, value] of themeVars) {
  const refs = [...value.matchAll(/var\((--[\w-]+)/g)].map(m => m[1]!)
  allEdges.set(name, [...(allEdges.get(name) ?? []), ...refs])
}

describe('token 层自身约束', () => {
  it('CSS 变量引用无环', () => {
    const cycles: string[] = []
    const state = new Map<string, number>()
    const visit = (node: string, path: string[]) => {
      if (state.get(node) === 1) {
        cycles.push([...path.slice(path.indexOf(node)), node].join(' -> '))
        return
      }
      if (state.get(node) === 2) return
      state.set(node, 1)
      for (const next of allEdges.get(node) ?? []) visit(next, [...path, node])
      state.set(node, 2)
    }
    for (const node of allEdges.keys()) visit(node, [])
    expect(cycles).toEqual([])
  })

  it('引用了 .dark 改写过的令牌的 :root 令牌必须在 .dark 中重新声明,否则局部 .dark 容器继承到的是浅色值', () => {
    const light = varMap(':root')
    const changed = new Set(varMap('\\.dark').keys())
    const missing: string[] = []
    for (let grew = true; grew;) {
      grew = false
      for (const [name, value] of light) {
        if (changed.has(name)) continue
        const refs = [...value.matchAll(/var\((--[\w-]+)/g)].map(m => m[1]!)
        if (!refs.some(ref => changed.has(ref))) continue
        changed.add(name)
        missing.push(name)
        grew = true
      }
    }
    expect(missing).toEqual([])
  })

  it('中性色阶三通道严格相等', () => {
    const bad: string[] = []
    for (const [, name, hex] of tokens.matchAll(/(--color-neutral-\d+):\s*#([0-9a-f]{6});/g)) {
      const [r, g, b] = hex!.match(/../g)!.map(x => parseInt(x, 16))
      if (r !== g || g !== b) bad.push(`${name} = #${hex}`)
    }
    expect(bad).toEqual([])
  })

  it('surface 纯白 / 纯黑 —— 纯度守在内容坐的地方,bg 让开一档', () => {
    expect(varMap(':root').get('--hn-surface')).toBe('var(--color-neutral-0)')
    expect(varMap('\\.dark').get('--hn-surface')).toBe('var(--color-neutral-1000)')
    expect(varMap(':root').get('--hn-bg-canvas')).not.toBe('var(--color-neutral-0)')
    expect(varMap('\\.dark').get('--hn-bg-canvas')).not.toBe('var(--color-neutral-1000)')
    expect(tokens).toContain('--color-neutral-0: #ffffff')
    expect(tokens).toContain('--color-neutral-1000: #000000')
  })

  it('bg 与 surface 必须两色:两套主题下 surface ≠ canvas', () => {
    const palette = varMap('@theme static')
    const light = varMap(':root')
    const dark = varMap('\\.dark')
    for (const chain of [
      [light, palette],
      [dark, light, palette],
    ] as const) {
      const canvas = resolve('--hn-bg-canvas', chain)
      const surface = resolve('--hn-surface', chain)
      expect(canvas).toMatch(/^#/)
      expect(surface).toMatch(/^#/)
      expect(surface).not.toBe(canvas)
    }
  })
})

function lookup(name: string, chain: readonly Map<string, string>[]) {
  for (const map of chain) {
    const hit = map.get(name)
    if (hit !== undefined) return hit
  }
  return ''
}

function resolve(name: string, chain: readonly Map<string, string>[]): string {
  let value = lookup(name, chain)
  for (let i = 0; i < 10 && value.startsWith('var('); i++) {
    const ref = value.match(/var\((--[\w-]+)/)?.[1]
    if (!ref) break
    value = lookup(ref, chain)
  }
  return value
}

function luminance(hex: string) {
  const ch = hex
    .replace('#', '')
    .match(/../g)!
    .map(x => parseInt(x, 16) / 255)
  const [r, g, b] = ch.map(v => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)))
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi! + 0.05) / (lo! + 0.05)
}

function wash(bg: string, ink: string, opacity: number) {
  const ch = (hex: string) =>
    hex
      .replace('#', '')
      .match(/../g)!
      .map(x => parseInt(x, 16))
  const [br, bg_, bb] = ch(bg)
  const [ir, ig, ib] = ch(ink)
  const mix = (b: number, i: number) => Math.round(b + (i - b) * opacity)
  return `#${[mix(br!, ir!), mix(bg_!, ig!), mix(bb!, ib!)]
    .map(v => v.toString(16).padStart(2, '0'))
    .join('')}`
}

describe('实心 surface 的文字对比度', () => {
  const palette = varMap('@theme static')
  const light = varMap(':root')
  const dark = varMap('\\.dark')
  const pairs = ['accent', 'danger', 'success', 'warning', 'info', 'neutral-solid']

  for (const [themeName, chain] of [
    ['浅色', [light, palette]],
    ['深色', [dark, light, palette]],
  ] as const) {
    for (const role of pairs) {
      it(`${themeName} ${role} 达到 AA 4.5:1`, () => {
        const bg = resolve(`--hn-${role}`, chain)
        const fg = resolve(`--hn-${role}-on`, chain)
        expect(bg, `--hn-${role} 未解析出色值`).toMatch(/^#[0-9a-f]{6}$/i)
        expect(fg, `--hn-${role}-on 未解析出色值`).toMatch(/^#[0-9a-f]{6}$/i)
        expect(contrast(bg, fg)).toBeGreaterThanOrEqual(4.5)
      })

      it(`${themeName} ${role} 叠上 hover 薄墨后仍不跌破 AA`, () => {
        const bg = resolve(`--hn-${role}`, chain)
        const fg = resolve(`--hn-${role}-on`, chain)
        const opacity = Number(resolve('--hn-state-hover-opacity', chain))
        expect(opacity).toBeGreaterThan(0)
        expect(contrast(wash(bg, fg, opacity), fg)).toBeGreaterThanOrEqual(4.5)
      })
    }
  }
})
