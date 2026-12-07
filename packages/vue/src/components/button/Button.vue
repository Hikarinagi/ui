<script setup lang="ts">
  import { computed, useSlots } from 'vue'
  import { cn } from '../../lib/cn'
  import { useAccessibleName } from '../../lib/a11y'
  import { button, buttonEdge, buttonIconBox, type ButtonVariants } from './button.variants'
  import IconSlot from './IconSlot.vue'
  import Ripple from '../ripple/Ripple.vue'
  import Spinner from '../spinner/Spinner.vue'
  import type { PrimitiveProps } from '../../primitives/primitive'
  import { Primitive } from '../../primitives/primitive'

  defineOptions({ name: 'HnButton' })

  const props = withDefaults(
    defineProps<
      PrimitiveProps & {
        variant?: ButtonVariants['variant']
        tone?: ButtonVariants['tone']
        size?: ButtonVariants['size']
        type?: 'button' | 'submit' | 'reset'
        iconOnly?: boolean
        block?: boolean
        pill?: boolean
        edge?: 'start' | 'end'
        loading?: boolean
        disabled?: boolean
        ripple?: boolean
        class?: string
      }
    >(),
    { as: 'button', type: 'button', ripple: true },
  )

  const slots = useSlots()

  useAccessibleName('Button', () => !!props.iconOnly)

  const isDisabled = computed(() => props.disabled || props.loading)
  const isNativeButton = computed(() => props.as === 'button' && !props.asChild)

  const spinnerAt = computed<'icon' | 'trailing' | 'center'>(() =>
    slots.icon ? 'icon' : slots.trailing ? 'trailing' : 'center',
  )

  const withRipple = computed(() => props.ripple && props.variant !== 'link')

  const nativeAttrs = computed(() => {
    const busy = props.loading && !props.disabled
    if (isNativeButton.value) {
      return busy
        ? { type: props.type, 'data-disabled': '', 'aria-disabled': 'true' }
        : { type: props.type, disabled: props.disabled }
    }
    if (props.disabled) return { 'data-disabled': '', 'aria-disabled': 'true', tabindex: -1 }
    return busy ? { 'data-disabled': '', 'aria-disabled': 'true' } : undefined
  })

  const spinnerSize = computed<'sm' | 'md'>(() => (props.size === 'lg' ? 'md' : 'sm'))
  const iconBox = computed(() => buttonIconBox({ size: props.size }))

  function guard(event: MouseEvent) {
    if (!isDisabled.value) return
    event.preventDefault()
    event.stopImmediatePropagation()
  }
</script>

<template>
  <Primitive
    :as="props.as"
    :as-child="props.asChild"
    v-bind="nativeAttrs"
    :aria-busy="props.loading || undefined"
    :data-loading="props.loading ? '' : undefined"
    :class="
      cn(
        button({
          variant: props.variant,
          tone: props.tone,
          size: props.size,
          iconOnly: props.iconOnly,
          block: props.block,
          pill: props.pill,
        }),
        props.edge &&
          props.variant !== 'link' &&
          buttonEdge({ edge: props.edge, size: props.size, iconOnly: !!props.iconOnly }),
        props.class,
      )
    "
    @click.capture="guard"
  >
    <slot v-if="props.asChild" />
    <template v-else>
      <Ripple v-if="withRipple" :disabled="isDisabled" />

      <IconSlot
        v-if="slots.icon"
        :box-class="iconBox"
        :swapped="!!props.loading && spinnerAt === 'icon'"
        :spinner-size="spinnerSize"
      >
        <slot name="icon" />
      </IconSlot>

      <span
        v-if="slots.default"
        class="hn-transition inline-flex min-w-0 items-center gap-[var(--hn-control-gap)]"
        :class="props.loading && spinnerAt === 'center' ? 'opacity-0' : 'opacity-100'"
      >
        <slot />
      </span>

      <IconSlot
        v-if="slots.trailing"
        :box-class="iconBox"
        :swapped="!!props.loading && spinnerAt === 'trailing'"
        :spinner-size="spinnerSize"
      >
        <slot name="trailing" />
      </IconSlot>

      <Transition
        enter-active-class="hn-transition-base"
        enter-from-class="opacity-0"
        leave-active-class="hn-transition"
        leave-to-class="opacity-0"
      >
        <span
          v-if="props.loading && spinnerAt === 'center'"
          aria-hidden="true"
          class="absolute inset-0 flex items-center justify-center"
        >
          <Spinner :size="spinnerSize" />
        </span>
      </Transition>
    </template>
  </Primitive>
</template>
