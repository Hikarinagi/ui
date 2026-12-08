<script setup lang="ts">
  import { Stack, Text } from '@hina-ui/vue'
</script>

<template>
  <Stack class="max-w-lg" gap="xs">
    <Text weight="normal">Regular weight, the body default</Text>
    <Text weight="medium">Medium weight, for headers and labels</Text>
    <Text weight="semibold">Semibold weight, for emphasis</Text>
    <Text weight="bold">Bold weight, for strong emphasis</Text>
  </Stack>
</template>
