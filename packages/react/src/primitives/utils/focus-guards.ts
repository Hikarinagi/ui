'use client'

import { useEffect } from 'react'
import { installFocusGuards } from '../../../../shared/src/primitives/focus-guards'

export function useFocusGuards(enabled = true) {
  useEffect(() => (enabled ? installFocusGuards() : undefined), [enabled])
}
