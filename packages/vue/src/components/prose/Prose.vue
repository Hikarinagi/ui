<script setup lang="ts">
  import { computed } from 'vue'
  import { cn } from '../../lib/cn'
  import type { PrimitiveProps } from '../../primitives/primitive'
  import { Primitive } from '../../primitives/primitive'

  defineOptions({ name: 'HnProse' })

  const props = withDefaults(defineProps<PrimitiveProps & { html?: string; class?: string }>(), {
    as: 'div',
  })

  const classes = computed(() => cn('hn-prose', props.class))
</script>

<template>
  <Primitive
    v-if="props.html != null"
    :as="props.as"
    :as-child="props.asChild"
    :class="classes"
    :innerHTML="props.html"
  />
  <Primitive v-else :as="props.as" :as-child="props.asChild" :class="classes">
    <slot />
  </Primitive>
</template>
