import type { ImageVariants } from '../../variants/image'
import type { LightboxSource } from './types'
import type { Rect } from './pose'

type Fit = NonNullable<ImageVariants['fit']>

const FITS: readonly string[] = ['cover', 'contain', 'fill', 'none', 'scale-down'] satisfies Fit[]

export function sourceRect(source: LightboxSource | null | undefined): Rect | null {
  if (!source) return null
  const isElement = 'getBoundingClientRect' in source
  if (isElement && !source.isConnected) return null
  const rect = isElement ? source.getBoundingClientRect() : source
  if (
    ![rect.x, rect.y, rect.width, rect.height].every(Number.isFinite) ||
    rect.width <= 0 ||
    rect.height <= 0
  ) {
    return null
  }
  return { x: rect.x, y: rect.y, width: rect.width, height: rect.height }
}

function pixels(value: string) {
  return Number.parseFloat(value) || 0
}

export interface SourceImage {
  box: Rect
  fit?: ImageVariants['fit']
  position?: string
}

export function sourceImage(
  el: HTMLImageElement | undefined,
  box: Rect,
  fit?: ImageVariants['fit'],
): SourceImage {
  if (!el) return { box, fit }
  const style = getComputedStyle(el)
  const sx = el.offsetWidth ? box.width / el.offsetWidth : 1
  const sy = el.offsetHeight ? box.height / el.offsetHeight : 1
  const left = pixels(style.borderLeftWidth) + pixels(style.paddingLeft)
  const right = pixels(style.borderRightWidth) + pixels(style.paddingRight)
  const top = pixels(style.borderTopWidth) + pixels(style.paddingTop)
  const bottom = pixels(style.borderBottomWidth) + pixels(style.paddingBottom)
  return {
    box: {
      x: box.x + left * sx,
      y: box.y + top * sy,
      width: Math.max(0, box.width - (left + right) * sx),
      height: Math.max(0, box.height - (top + bottom) * sy),
    },
    fit: FITS.includes(style.objectFit) ? (style.objectFit as Fit) : fit,
    position: style.objectPosition || undefined,
  }
}
