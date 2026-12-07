'use client'

import { useImperativeHandle, useRef, type Ref } from 'react'
import { cn } from '../../lib/cn'
import {
  SplitterPanel as PrimitiveSplitterPanel,
  type SplitterPanelApi,
  type SplitterPanelProps as PrimitiveSplitterPanelProps,
} from '../../primitives/splitter'

export interface SplitterPanelExpose extends SplitterPanelApi {
  element: HTMLElement | undefined
}

export interface SplitterPanelProps extends Omit<
  PrimitiveSplitterPanelProps,
  'ref' | 'api' | 'sizeUnit'
> {
  defaultSize?: number
  minSize?: number
  maxSize?: number
  collapsible?: boolean
  collapsedSize?: number
  sizeUnit?: '%' | 'px'
  ref?: Ref<SplitterPanelExpose>
}

export function SplitterPanel({
  defaultSize,
  minSize,
  maxSize,
  collapsible = false,
  collapsedSize,
  sizeUnit,
  className,
  ref,
  ...attrs
}: SplitterPanelProps) {
  const element = useRef<HTMLElement>(null)
  const api = useRef<SplitterPanelApi>(null)

  useImperativeHandle(
    ref,
    () => ({
      get element() {
        return element.current ?? undefined
      },
      collapse: () => api.current?.collapse(),
      expand: () => api.current?.expand(),
      resize: (size: number) => api.current?.resize(size),
      getSize: () => api.current?.getSize() ?? Number.NaN,
      isCollapsed: () => api.current?.isCollapsed() ?? false,
    }),
    [],
  )

  return (
    <PrimitiveSplitterPanel
      {...attrs}
      ref={element}
      api={api}
      defaultSize={defaultSize}
      minSize={minSize}
      maxSize={maxSize}
      collapsible={collapsible}
      collapsedSize={collapsedSize}
      sizeUnit={sizeUnit}
      className={cn('min-h-0 min-w-0', className)}
    />
  )
}
