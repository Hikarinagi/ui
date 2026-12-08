export interface SplitterPanelExpose {
  element: HTMLElement | undefined
  collapse: () => void
  expand: () => void
  resize: (size: number) => void
  getSize: () => number
  isCollapsed: () => boolean
}
