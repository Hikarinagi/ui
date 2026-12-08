import { Button, IconButton, Inline, Panel, Stack, Text } from '@hina-ui/react'
import { Ellipsis } from 'lucide-react'

const files = ['品牌规范.pdf', '第三季度报表.xlsx']

export default function Demo() {
  return (
    <Panel
      title="共享文件"
      className="w-96"
      actions={
        <Button size="sm" variant="ghost" edge="end">
          查看全部
        </Button>
      }
    >
      <Stack gap="sm" align="stretch">
        {files.map(file => (
          <Inline key={file} justify="between" align="center">
            <Text size="sm">{file}</Text>
            <IconButton label="更多操作" size="sm" edge="end">
              <Ellipsis />
            </IconButton>
          </Inline>
        ))}
      </Stack>
    </Panel>
  )
}
