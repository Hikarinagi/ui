import {
  EXCEEDED_HORIZONTAL_MAX,
  EXCEEDED_HORIZONTAL_MIN,
  EXCEEDED_VERTICAL_MAX,
  EXCEEDED_VERTICAL_MIN,
} from './flags'
import type { DragState, PanelData, SizeUnit } from './types'

type CursorState = 'horizontal' | 'intersection' | 'vertical'

let currentCursorStyle: string | null = null
let styleElement: HTMLStyleElement | null = null

export function getCursorStyle(state: CursorState, constraintFlags: number): string {
  if (constraintFlags) {
    const horizontalMin = (constraintFlags & EXCEEDED_HORIZONTAL_MIN) !== 0
    const horizontalMax = (constraintFlags & EXCEEDED_HORIZONTAL_MAX) !== 0
    const verticalMin = (constraintFlags & EXCEEDED_VERTICAL_MIN) !== 0
    const verticalMax = (constraintFlags & EXCEEDED_VERTICAL_MAX) !== 0
    if (horizontalMin) {
      if (verticalMin) return 'se-resize'
      else if (verticalMax) return 'ne-resize'
      else return 'e-resize'
    } else if (horizontalMax) {
      if (verticalMin) return 'sw-resize'
      else if (verticalMax) return 'nw-resize'
      else return 'w-resize'
    } else if (verticalMin) {
      return 's-resize'
    } else if (verticalMax) {
      return 'n-resize'
    }
  }
  switch (state) {
    case 'horizontal':
      return 'ew-resize'
    case 'intersection':
      return 'move'
    case 'vertical':
      return 'ns-resize'
  }
}

export function resetGlobalCursorStyle() {
  if (styleElement !== null) {
    document.head.removeChild(styleElement)
    currentCursorStyle = null
    styleElement = null
  }
}

export function setGlobalCursorStyle(
  state: CursorState,
  constraintFlags: number,
  nonce: string | undefined,
) {
  const style = getCursorStyle(state, constraintFlags)
  if (currentCursorStyle === style) return
  currentCursorStyle = style
  if (styleElement === null) {
    styleElement = document.createElement('style')
    if (nonce) styleElement.nonce = nonce
    document.head.appendChild(styleElement)
  }
  styleElement.textContent = `*{cursor: ${style}!important;}`
}

export function computePanelFlexBoxStyle({
  defaultSize,
  dragState,
  layout,
  panelData,
  panelIndex,
  precision = 3,
  sizeUnit = '%',
}: {
  defaultSize: number | undefined
  dragState: DragState | null
  layout: number[]
  panelData: PanelData[]
  panelIndex: number
  precision?: number
  sizeUnit?: SizeUnit
}) {
  const size = layout[panelIndex]
  if (size == null && sizeUnit === 'px' && defaultSize !== undefined)
    return {
      flexBasis: `${defaultSize}px`,
      flexGrow: '0',
      flexShrink: 0,
      overflow: 'hidden',
      pointerEvents: dragState !== null ? 'none' : undefined,
    } as const
  let flexGrow: string
  if (size == null) flexGrow = defaultSize !== undefined ? defaultSize.toPrecision(precision) : '1'
  else if (panelData.length === 1) flexGrow = '1'
  else flexGrow = size.toPrecision(precision)
  return {
    flexBasis: 0,
    flexGrow,
    flexShrink: 1,
    overflow: 'hidden',
    pointerEvents: dragState !== null ? 'none' : undefined,
  } as const
}
