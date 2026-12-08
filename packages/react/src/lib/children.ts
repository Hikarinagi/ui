'use client'

import { use, type ReactNode } from 'react'

const LAZY = Symbol.for('react.lazy')

function lazyPayload(node: unknown): PromiseLike<ReactNode> | undefined {
  if (typeof node !== 'object' || node === null) return undefined
  const lazy = node as { $$typeof?: symbol; _payload?: unknown }
  if (lazy.$$typeof !== LAZY) return undefined
  const payload = lazy._payload as { then?: unknown } | null | undefined
  return typeof payload === 'object' && payload !== null && typeof payload.then === 'function'
    ? (payload as PromiseLike<ReactNode>)
    : undefined
}

export function resolveChild<T extends ReactNode>(node: T): T {
  let resolved: unknown = node
  for (let payload = lazyPayload(resolved); payload; payload = lazyPayload(resolved))
    resolved = use(payload)
  return resolved as T
}
