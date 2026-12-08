<script setup lang="ts">
  import { Button, IconButton, Inline, Panel, Stack, Text } from '@hina-ui/vue'
  import { Ellipsis } from '@lucide/vue'

  const files = ['brand-guide.pdf', 'q3-report.xlsx']
</script>

<template>
  <Panel title="Shared files" class="w-96">
    <template #actions>
      <Button size="sm" variant="ghost" edge="end">View all</Button>
    </template>
    <Stack gap="sm" align="stretch">
      <Inline v-for="file in files" :key="file" justify="between" align="center">
        <Text size="sm">{{ file }}</Text>
        <IconButton label="More actions" size="sm" edge="end"><Ellipsis /></IconButton>
      </Inline>
    </Stack>
  </Panel>
</template>
