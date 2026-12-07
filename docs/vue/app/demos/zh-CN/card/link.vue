<script setup lang="ts">
  import { ref } from 'vue'
  import { Button, Card, CardLink, Heading, Inline, Stack, Text } from '@hina-ui/vue'

  const downloads = ref(0)
</script>

<template>
  <Card class="w-full max-w-sm">
    <Stack gap="sm">
      <Heading :level="3" size="base">
        <CardLink href="#quarterly-report">季度报告</CardLink>
      </Heading>
      <Text tone="muted" size="sm">七月至九月的营收、流失率与工单量。</Text>
      <Inline justify="between" align="center">
        <Text size="sm" tone="faint">已下载 {{ downloads }} 次</Text>
        <Button size="sm" variant="outline" tone="neutral" @click="downloads++">下载</Button>
      </Inline>
    </Stack>
  </Card>
</template>
