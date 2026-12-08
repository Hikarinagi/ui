import { Button, IconButton, Inline, Panel, Stack, Text } from '@hina-ui/react'
import { Ellipsis } from 'lucide-react'

const files = ['brand-guide.pdf', 'q3-report.xlsx']

export default function Demo() {
  return (
    <Panel
      title="Shared files"
      className="w-96"
      actions={
        <Button size="sm" variant="ghost" edge="end">
          View all
        </Button>
      }
    >
      <Stack gap="sm" align="stretch">
        {files.map(file => (
          <Inline key={file} justify="between" align="center">
            <Text size="sm">{file}</Text>
            <IconButton label="More actions" size="sm" edge="end">
              <Ellipsis />
            </IconButton>
          </Inline>
        ))}
      </Stack>
    </Panel>
  )
}
