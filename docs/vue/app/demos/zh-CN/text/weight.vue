<script setup lang="ts">
  import { Stack, Text } from '@hina-ui/vue'
</script>

<template>
  <Stack class="max-w-lg" gap="xs">
    <Text weight="normal">常规字重，正文默认</Text>
    <Text weight="medium">中等字重，表头与标签</Text>
    <Text weight="semibold">半粗字重，需要强调时</Text>
    <Text weight="bold">粗体字重，强烈强调时</Text>
  </Stack>
</template>
