<script setup lang="ts">
  import { ref } from 'vue'
  import { Button, Card, CardLink, Heading, Inline, Stack, Text } from '@hina-ui/vue'

  const downloads = ref(0)
</script>

<template>
  <Card class="w-full max-w-sm">
    <Stack gap="sm">
      <Heading :level="3" size="base">
        <CardLink href="#quarterly-report">Quarterly report</CardLink>
      </Heading>
      <Text tone="muted" size="sm">Revenue, churn and support volume from July to September.</Text>
      <Inline justify="between" align="center">
        <Text size="sm" tone="faint">Downloaded {{ downloads }} times</Text>
        <Button size="sm" variant="outline" tone="neutral" @click="downloads++">Download</Button>
      </Inline>
    </Stack>
  </Card>
</template>
