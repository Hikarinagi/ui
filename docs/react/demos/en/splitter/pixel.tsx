'use client'

import { useRef, useState } from 'react'
import {
  Button,
  Center,
  Inline,
  Splitter,
  SplitterHandle,
  SplitterPanel,
  Stack,
  Text,
  type SplitterPanelExpose,
} from '@hina-ui/react'

export default function Demo() {
  const sidebar = useRef<SplitterPanelExpose>(null)
  const [collapsed, setCollapsed] = useState(false)
  const [width, setWidth] = useState(240)

  function toggle() {
    if (collapsed) sidebar.current?.expand()
    else sidebar.current?.collapse()
  }

  return (
    <Stack gap="sm" className="w-full max-w-xl">
      <Inline gap="xs">
        <Button size="sm" variant="soft" tone="neutral" onClick={toggle}>
          {collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        </Button>
        <Button
          size="sm"
          variant="soft"
          tone="neutral"
          onClick={() => sidebar.current?.resize(240)}
        >
          Reset to 240px
        </Button>
      </Inline>
      <Splitter className="border-line h-48 w-full rounded-lg border">
        <SplitterPanel
          ref={sidebar}
          sizeUnit="px"
          collapsible
          defaultSize={240}
          minSize={160}
          maxSize={320}
          onCollapse={() => setCollapsed(true)}
          onExpand={() => setCollapsed(false)}
          onResize={size => setWidth(size)}
        >
          <Center className="h-full px-3">
            <Text size="sm" tone="muted" className="tabular-nums">
              Sidebar · {Math.round(width)}px
            </Text>
          </Center>
        </SplitterPanel>
        <SplitterHandle />
        <SplitterPanel>
          <Center className="h-full">
            <Text size="sm" tone="muted">
              Main area
            </Text>
          </Center>
        </SplitterPanel>
      </Splitter>
    </Stack>
  )
}
