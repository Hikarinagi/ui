import { computed } from 'vue'
import type { MotionProps } from 'motion-v'
import { TRANSITION, prefersReducedMotion } from '../../../motion'
import { constrainTransform } from '../../../../../shared/src/lib/axis-transform'

export function useHighlightMotion(axis: () => 'x' | 'y' | 'both') {
  const transition = computed(() => (prefersReducedMotion() ? { duration: 0 } : TRANSITION.layout))
  const transformTemplate = computed<MotionProps['transformTemplate']>(() => {
    const direction = axis()
    if (direction === 'both') return undefined

    return (_, generated) => constrainTransform(generated, direction)
  })

  return { transition, transformTemplate }
}
