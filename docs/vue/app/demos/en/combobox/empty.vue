<script setup lang="ts">
  import { ref } from 'vue'
  import { Combobox } from '@hina-ui/vue'

  const studios = [
    { value: 'key', label: 'Key' },
    { value: 'type-moon', label: 'TYPE-MOON' },
    { value: 'august', label: 'August' },
    { value: 'saga-planets', label: 'SAGA PLANETS' },
    { value: 'yuzusoft', label: 'ゆずソフト' },
  ]

  const studio = ref<string | number | null>(null)
  const search = ref('')
</script>

<template>
  <Combobox
    v-model="studio"
    v-model:search="search"
    :options="studios"
    placeholder="Search studios"
    aria-label="Studio"
    class="w-64"
  >
    <template #empty>No studio named “{{ search }}”</template>
  </Combobox>
</template>
