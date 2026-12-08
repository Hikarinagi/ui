<script setup lang="ts">
  import { ref } from 'vue'
  import { Button, Drawer, Inline, Stack, Text } from '@hina-ui/vue'

  const tracks = [
    { title: 'Morning Glow', length: '3:42' },
    { title: 'Paper Planes', length: '4:05' },
    { title: 'Late Train', length: '2:58' },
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
          <Text>Length {{ current.length }}</Text>
          <Text tone="muted" size="sm">
            Pick another track on the page. The drawer stays open and shows it.
          </Text>
        </Stack>
      </template>
    </Drawer>
  </Inline>
</template>
