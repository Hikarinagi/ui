import { Stack, Text } from '@hina-ui/react'

export default function Demo() {
  return (
    <Stack className="max-w-lg">
      <Text tone="danger" weight="semibold">
        上传失败：
        <Text as="span" size="inherit" tone="inherit" weight="inherit">
          report.pdf
        </Text>
        超过 20 MB。
      </Text>
      <Text tone="danger" weight="semibold">
        上传失败：
        <Text as="span" size="inherit">
          report.pdf
        </Text>
        超过 20 MB。
      </Text>
    </Stack>
  )
}
