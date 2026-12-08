import { toValue, watchEffect, type MaybeRefOrGetter } from 'vue'
import { isClient } from '@vueuse/core'
import { installFocusGuards } from '../../../../shared/src/primitives/focus-guards'

export function useFocusGuards(enabled: MaybeRefOrGetter<boolean> = true) {
  watchEffect(onCleanup => {
    if (!isClient || !toValue(enabled)) return
    onCleanup(installFocusGuards())
  })
}
