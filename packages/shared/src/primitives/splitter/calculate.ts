import { assert } from './assert'
import { getPanelGroupElement, getPanelSpaceInPixels, getResizeHandleElement } from './dom'
import { getResizeEventCursorPosition, isKeyDown } from './events'
import type { Direction, DragState, PanelData, ResizeEvent } from './types'

function calculateDragOffsetPercentage(
  event: ResizeEvent,
  dragHandleId: string,
  direction: Direction,
  initialDragState: DragState,
  panelGroupElement: ParentNode,
): number {
  const isHorizontal = direction === 'horizontal'
  const handleElement = getResizeHandleElement(dragHandleId, panelGroupElement)
  assert(handleElement)
  const groupId = handleElement.getAttribute('data-panel-group-id')
  assert(groupId)
  const { initialCursorPosition } = initialDragState
  const cursorPosition = getResizeEventCursorPosition(direction, event)
  const groupElement = getPanelGroupElement(groupId, panelGroupElement)
  assert(groupElement)
  const groupRect = groupElement.getBoundingClientRect()
  const scale =
    (isHorizontal
      ? groupRect.width / groupElement.offsetWidth
      : groupRect.height / groupElement.offsetHeight) || 1
  const panelSpace = getPanelSpaceInPixels(groupElement, direction) * scale
  const offsetPixels = cursorPosition - initialCursorPosition
  const offsetPercentage = panelSpace > 0 ? (offsetPixels / panelSpace) * 100 : 0
  return offsetPercentage
}

export function calculateDeltaPercentage(
  event: ResizeEvent,
  dragHandleId: string,
  direction: Direction,
  initialDragState: DragState | null,
  keyboardResizeBy: number | null,
  panelGroupElement: ParentNode,
): number {
  if (isKeyDown(event)) {
    const isHorizontal = direction === 'horizontal'
    let delta = 0
    if (event.shiftKey) delta = 100
    else delta = keyboardResizeBy ?? 10
    let movement = 0
    switch (event.key) {
      case 'ArrowDown':
        movement = isHorizontal ? 0 : delta
        break
      case 'ArrowLeft':
        movement = isHorizontal ? -delta : 0
        break
      case 'ArrowRight':
        movement = isHorizontal ? delta : 0
        break
      case 'ArrowUp':
        movement = isHorizontal ? 0 : -delta
        break
      case 'End':
        movement = 100
        break
      case 'Home':
        movement = -100
        break
    }
    return movement
  } else {
    if (initialDragState == null) return 0
    return calculateDragOffsetPercentage(
      event,
      dragHandleId,
      direction,
      initialDragState,
      panelGroupElement,
    )
  }
}

export function calculateAriaValues({
  layout,
  panelsArray,
  pivotIndices,
}: {
  layout: number[]
  panelsArray: PanelData[]
  pivotIndices: number[]
}) {
  let currentMinSize = 0
  let currentMaxSize = 100
  let totalMinSize = 0
  let totalMaxSize = 0
  const firstIndex = pivotIndices[0]
  assert(firstIndex != null)
  panelsArray.forEach((panelData, index) => {
    const { constraints } = panelData
    const { maxSize = 100, minSize = 0 } = constraints
    if (index === firstIndex) {
      currentMinSize = minSize
      currentMaxSize = maxSize
    } else {
      totalMinSize += minSize
      totalMaxSize += maxSize
    }
  })
  const valueMax = Math.min(currentMaxSize, 100 - totalMinSize)
  const valueMin = Math.max(currentMinSize, 100 - totalMaxSize)
  const valueNow = layout[firstIndex]
  return { valueMax, valueMin, valueNow }
}

export function calculateUnsafeDefaultLayout({
  panelDataArray,
}: {
  panelDataArray: PanelData[]
}): number[] {
  const layout = Array.from<number>({ length: panelDataArray.length })
  const panelConstraintsArray = panelDataArray.map(panelData => panelData.constraints)
  let numPanelsWithSizes = 0
  let remainingSize = 100
  for (let index = 0; index < panelDataArray.length; index++) {
    const panelConstraints = panelConstraintsArray[index]
    assert(panelConstraints)
    const { defaultSize } = panelConstraints
    if (defaultSize != null) {
      numPanelsWithSizes++
      layout[index] = defaultSize
      remainingSize -= defaultSize
    }
  }
  for (let index = 0; index < panelDataArray.length; index++) {
    const panelConstraints = panelConstraintsArray[index]
    assert(panelConstraints)
    const { defaultSize } = panelConstraints
    if (defaultSize != null) continue
    const numRemainingPanels = panelDataArray.length - numPanelsWithSizes
    const size = remainingSize / numRemainingPanels
    numPanelsWithSizes++
    layout[index] = size
    remainingSize -= size
  }
  return layout
}
