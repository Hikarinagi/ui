'use client'

import { useState } from 'react'
import { Button, Drawer, Inline, Stack, Text } from '@hina-ui/react'

const tracks = [
  { title: 'Morning Glow', length: '3:42' },
  { title: 'Paper Planes', length: '4:05' },
  { title: 'Late Train', length: '2:58' },
]

export default function Demo() {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState(tracks[0]!)

  function inspect(track: (typeof tracks)[number]) {
    setCurrent(track)
    setOpen(true)
  }

  return (
    <Inline wrap>
      {tracks.map(track => (
        <Button
          key={track.title}
          variant="outline"
          tone="neutral"
          aria-pressed={open && current.title === track.title}
          onClick={() => inspect(track)}
        >
          {track.title}
        </Button>
      ))}
      <Drawer
        open={open}
        onOpenChange={setOpen}
        title={current.title}
        modal={false}
        size="sm"
        renderContent={() => (
          <Stack gap="xs">
            <Text>Length {current.length}</Text>
            <Text tone="muted" size="sm">
              Pick another track on the page. The drawer stays open and shows it.
            </Text>
          </Stack>
        )}
      />
    </Inline>
  )
}
