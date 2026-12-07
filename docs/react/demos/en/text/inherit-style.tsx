import { Stack, Text } from '@hina-ui/react'

export default function Demo() {
  return (
    <Stack className="max-w-lg">
      <Text tone="danger" weight="semibold">
        Upload failed:{' '}
        <Text as="span" size="inherit" tone="inherit" weight="inherit">
          report.pdf
        </Text>{' '}
        exceeds 20 MB.
      </Text>
      <Text tone="danger" weight="semibold">
        Upload failed:{' '}
        <Text as="span" size="inherit">
          report.pdf
        </Text>{' '}
        exceeds 20 MB.
      </Text>
    </Stack>
  )
}
