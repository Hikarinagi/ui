<script setup lang="ts">
  import { cn } from '../../lib/cn'
  import type { PrimitiveProps } from '../../primitives/primitive'
  import { Primitive } from '../../primitives/primitive'

  defineOptions({ name: 'HnCardLink' })

  const props = withDefaults(defineProps<PrimitiveProps & { class?: string }>(), { as: 'a' })
</script>

<template>
  <Primitive
    :as="props.as"
    :as-child="props.asChild"
    data-hn-card-link
    :class="cn('hn-card-link', props.class)"
  >
    <slot />
  </Primitive>
</template>
