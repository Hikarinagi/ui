<script setup lang="ts">
  import { ref } from 'vue'
  import {
    Button,
    Center,
    Inline,
    Splitter,
    SplitterHandle,
    SplitterPanel,
    Stack,
    Text,
    type SplitterPanelExpose,
  } from '@hina-ui/vue'

  const sidebar = ref<SplitterPanelExpose>()
  const collapsed = ref(false)
  const width = ref(240)

  function toggle() {
    if (collapsed.value) sidebar.value?.expand()
    else sidebar.value?.collapse()
  }
</script>

<template>
  <Stack gap="sm" class="w-full max-w-xl">
    <Inline gap="xs">
      <Button size="sm" variant="soft" tone="neutral" @click="toggle">
        {{ collapsed ? 'Expand sidebar' : 'Collapse sidebar' }}
      </Button>
      <Button size="sm" variant="soft" tone="neutral" @click="sidebar?.resize(240)">
        Reset to 240px
      </Button>
    </Inline>
    <Splitter class="border-line h-48 w-full rounded-lg border">
      <SplitterPanel
        ref="sidebar"
        size-unit="px"
        collapsible
        :default-size="240"
        :min-size="160"
        :max-size="320"
        @collapse="collapsed = true"
        @expand="collapsed = false"
        @resize="size => (width = size)"
      >
        <Center class="h-full px-3">
          <Text size="sm" tone="muted" class="tabular-nums">
            Sidebar · {{ Math.round(width) }}px
          </Text>
        </Center>
      </SplitterPanel>
      <SplitterHandle />
      <SplitterPanel>
        <Center class="h-full">
          <Text size="sm" tone="muted">Main area</Text>
        </Center>
      </SplitterPanel>
    </Splitter>
  </Stack>
</template>
