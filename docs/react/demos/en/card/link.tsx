'use client'

import { useState } from 'react'
import { Button, Card, CardLink, Heading, Inline, Stack, Text } from '@hina-ui/react'

export default function Demo() {
  const [downloads, setDownloads] = useState(0)
  return (
    <Card className="w-full max-w-sm">
      <Stack gap="sm">
        <Heading level={3} size="base">
          <CardLink href="#quarterly-report">Quarterly report</CardLink>
        </Heading>
        <Text tone="muted" size="sm">
          Revenue, churn and support volume from July to September.
        </Text>
        <Inline justify="between" align="center">
          <Text size="sm" tone="faint">
            Downloaded {downloads} times
          </Text>
          <Button
            size="sm"
            variant="outline"
            tone="neutral"
            onClick={() => setDownloads(count => count + 1)}
          >
            Download
          </Button>
        </Inline>
      </Stack>
    </Card>
  )
}
