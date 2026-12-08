<script setup lang="ts">
  import { computed, shallowRef } from 'vue'
  import { SplitterPanel as RekaSplitterPanel } from '../../primitives/splitter'
  import { cn } from '../../lib/cn'

  defineOptions({ name: 'HnSplitterPanel' })

  const props = defineProps<{
    defaultSize?: number
    minSize?: number
    maxSize?: number
    collapsible?: boolean
    collapsedSize?: number
    sizeUnit?: '%' | 'px'
    class?: string
  }>()

  const emit = defineEmits<{
    collapse: []
    expand: []
    resize: [size: number, prevSize: number | undefined]
  }>()

  interface PrimitivePanel {
    $el: HTMLElement | undefined
    collapse: () => void
    expand: () => void
    resize: (size: number) => void
    getSize: () => number
    isCollapsed: boolean
  }

  const panel = shallowRef<PrimitivePanel | null>(null)

  defineExpose({
    element: computed(() => panel.value?.$el),
    collapse: () => panel.value?.collapse(),
    expand: () => panel.value?.expand(),
    resize: (size: number) => panel.value?.resize(size),
    getSize: () => panel.value?.getSize() ?? Number.NaN,
    isCollapsed: () => panel.value?.isCollapsed ?? false,
  })
</script>

<template>
  <RekaSplitterPanel
    ref="panel"
    :default-size="props.defaultSize"
    :min-size="props.minSize"
    :max-size="props.maxSize"
    :collapsible="props.collapsible"
    :collapsed-size="props.collapsedSize"
    :size-unit="props.sizeUnit"
    :class="cn('min-h-0 min-w-0', props.class)"
    @collapse="emit('collapse')"
    @expand="emit('expand')"
    @resize="(size: number, prevSize: number | undefined) => emit('resize', size, prevSize)"
  >
    <slot />
  </RekaSplitterPanel>
</template>
