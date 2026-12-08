<script setup lang="ts">
  import { Button, IconButton, Inline, Panel, Stack, Text } from '@hina-ui/vue'
  import { Ellipsis } from '@lucide/vue'

  const files = ['品牌规范.pdf', '第三季度报表.xlsx']
</script>

<template>
  <Panel title="共享文件" class="w-96">
    <template #actions>
      <Button size="sm" variant="ghost" edge="end">查看全部</Button>
    </template>
    <Stack gap="sm" align="stretch">
      <Inline v-for="file in files" :key="file" justify="between" align="center">
        <Text size="sm">{{ file }}</Text>
        <IconButton label="更多操作" size="sm" edge="end"><Ellipsis /></IconButton>
      </Inline>
    </Stack>
  </Panel>
</template>
