'use client'

import { useMemo } from 'react'
import type { MotionProps } from 'motion/react'
import { TRANSITION, prefersReducedMotion } from '../../../motion'
import { constrainTransform } from '../../../../../shared/src/lib/axis-transform'

export function useHighlightMotion(axis: 'x' | 'y' | 'both') {
  const transition = useMemo(
    () => (prefersReducedMotion() ? { duration: 0 } : TRANSITION.layout),
    [],
  )
  const transformTemplate = useMemo<MotionProps['transformTemplate']>(() => {
    if (axis === 'both') return undefined

    return (_, generated) => constrainTransform(generated, axis)
  }, [axis])

  return { transition, transformTemplate }
}
