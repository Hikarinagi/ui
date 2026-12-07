<script setup lang="ts">
  import { ref } from 'vue'
  import { Button, Drawer, Inline, Stack, Text } from '@hina-ui/vue'

  const tracks = [
    { title: '晨光', length: '3:42' },
    { title: '纸飞机', length: '4:05' },
    { title: '末班车', length: '2:58' },
  ]

  const open = ref(false)
  const current = ref(tracks[0]!)

  function inspect(track: (typeof tracks)[number]) {
    current.value = track
    open.value = true
  }
</script>

<template>
  <Inline wrap>
    <Button
      v-for="track in tracks"
      :key="track.title"
      variant="outline"
      tone="neutral"
      :aria-pressed="open && current.title === track.title"
      @click="inspect(track)"
    >
      {{ track.title }}
    </Button>
    <Drawer v-model:open="open" :title="current.title" :modal="false" size="sm">
      <template #content>
        <Stack gap="xs">
          <Text>时长 {{ current.length }}</Text>
          <Text tone="muted" size="sm">在页面上点另一首，抽屉保持打开并显示它。</Text>
        </Stack>
      </template>
    </Drawer>
  </Inline>
</template>
