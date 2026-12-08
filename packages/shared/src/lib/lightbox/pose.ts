import type { ImageVariants } from '../../variants/image'
import type { Corners } from './clip'
import { objectPositionAxes } from '../image-placeholder'
import { fitSize, rotatedSize, type Size } from './zoom'

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface Pose {
  x: number
  y: number
  scale: number
  rotate: number
  clipPath: string
}

export const REST_POSE: Pose = {
  x: 0,
  y: 0,
  scale: 1,
  rotate: 0,
  clipPath: 'inset(0px 0px 0px 0px round 0px 0px 0px 0px / 0px 0px 0px 0px)',
}
export const TRAVEL_SPRING = { type: 'spring', visualDuration: 0.3, bounce: 0 } as const
export const RETURN_SPRING = { ...TRAVEL_SPRING, visualDuration: 0.22 } as const
export const DISMISS_SCALE = 0.7
export const DISMISS_TRAVEL = 0.3
export const DISMISS_COMMIT = 0.5
export const DISMISS_VELOCITY = 600

function px(value: number): string {
  return `${Math.round(value * 100) / 100}px`
}

export function fitRect(
  natural: Size,
  stage: Size & Partial<Pick<Rect, 'x' | 'y'>>,
  rotation = 0,
): Rect {
  const size = fitSize(natural, stage, rotation)
  return {
    x: (stage.x ?? 0) + (stage.width - size.width) / 2,
    y: (stage.y ?? 0) + (stage.height - size.height) / 2,
    width: size.width,
    height: size.height,
  }
}

export function renderedRect(
  box: Rect,
  natural: Size,
  fit: ImageVariants['fit'] = 'cover',
  position = '50% 50%',
): Rect {
  if (fit === 'fill' || natural.width <= 0 || natural.height <= 0) return { ...box }
  const contain = Math.min(box.width / natural.width, box.height / natural.height)
  const cover = Math.max(box.width / natural.width, box.height / natural.height)
  const scale =
    fit === 'cover'
      ? cover
      : fit === 'contain'
        ? contain
        : fit === 'none'
          ? 1
          : Math.min(contain, 1)
  const width = natural.width * scale
  const height = natural.height * scale
  const [x, y] = objectPositionAxes(position) ?? [
    { ratio: 0.5, offset: 0 },
    { ratio: 0.5, offset: 0 },
  ]
  return {
    x: box.x + x.ratio * (box.width - width) + x.offset,
    y: box.y + y.ratio * (box.height - height) + y.offset,
    width,
    height,
  }
}

function intersect(a: Rect, b: Rect): Rect {
  const x = Math.max(a.x, b.x)
  const y = Math.max(a.y, b.y)
  const right = Math.min(a.x + a.width, b.x + b.width)
  const bottom = Math.min(a.y + a.height, b.y + b.height)
  return { x, y, width: Math.max(0, right - x), height: Math.max(0, bottom - y) }
}

export function openPose(
  frame: Rect,
  box: Rect,
  natural: Size,
  fit?: ImageVariants['fit'],
  radius: number | Corners = 0,
  clipBox = box,
  position?: string,
): Pose {
  const rendered = renderedRect(box, natural, fit, position)
  if (frame.width <= 0 || frame.height <= 0 || rendered.width <= 0) return REST_POSE
  const scale = rendered.width / frame.width
  const visible = intersect(intersect(box, clipBox), rendered)
  const top = (visible.y - rendered.y) / scale
  const left = (visible.x - rendered.x) / scale
  const right = (rendered.x + rendered.width - visible.x - visible.width) / scale
  const bottom = (rendered.y + rendered.height - visible.y - visible.height) / scale
  const corners =
    typeof radius === 'number'
      ? Array.from({ length: 4 }, () => ({ x: radius, y: radius }))
      : radius
  const leftEdge = Math.abs(visible.x - clipBox.x) <= 0.5
  const topEdge = Math.abs(visible.y - clipBox.y) <= 0.5
  const rightEdge = Math.abs(visible.x + visible.width - clipBox.x - clipBox.width) <= 0.5
  const bottomEdge = Math.abs(visible.y + visible.height - clipBox.y - clipBox.height) <= 0.5
  const touches = [
    leftEdge && topEdge,
    rightEdge && topEdge,
    rightEdge && bottomEdge,
    leftEdge && bottomEdge,
  ]
  const clipped = corners.map((corner, index) => (touches[index] ? corner : { x: 0, y: 0 }))
  const horizontal = clipped.map(corner => px(Math.max(0, corner.x) / scale)).join(' ')
  const vertical = clipped.map(corner => px(Math.max(0, corner.y) / scale)).join(' ')
  return {
    x: rendered.x + rendered.width / 2 - (frame.x + frame.width / 2),
    y: rendered.y + rendered.height / 2 - (frame.y + frame.height / 2),
    scale,
    rotate: 0,
    clipPath: `inset(${px(top)} ${px(right)} ${px(bottom)} ${px(left)} round ${horizontal} / ${vertical})`,
  }
}

export function baseScale(frame: Size, stage: Size, rotation: number, natural: Size): number {
  const visual = rotatedSize(frame, rotation)
  if (visual.width <= 0 || visual.height <= 0) return 1
  return Math.min(
    stage.width / visual.width,
    stage.height / visual.height,
    natural.width / frame.width,
  )
}

export function dismissProgress(offsetY: number, stageHeight: number): number {
  if (stageHeight <= 0) return 0
  return Math.min(1, Math.max(0, offsetY) / (stageHeight * DISMISS_TRAVEL))
}

export function shouldDismiss(offsetY: number, velocityY: number, stageHeight: number): boolean {
  if (offsetY <= 0) return false
  return dismissProgress(offsetY, stageHeight) >= DISMISS_COMMIT || velocityY >= DISMISS_VELOCITY
}
