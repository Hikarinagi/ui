import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { createRef, type ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { Slot } from './slot'

afterEach(cleanup)

function lazy(value: ReactNode): ReactNode {
  const payload = Object.assign(Promise.resolve(value), { status: 'fulfilled', value })
  return {
    $$typeof: Symbol.for('react.lazy'),
    _payload: payload,
    _init: (resolved: { value: ReactNode }) => resolved.value,
  } as unknown as ReactNode
}

describe('Slot', () => {
  it.each([
    ['an element', () => <button type="button">Open</button>],
    ['a lazy reference', () => lazy(<button type="button">Open</button>)],
    [
      'a lazy reference that resolves to another one',
      () => lazy(lazy(<button type="button">Open</button>)),
    ],
  ])('slots onto %s on the server and on the client', (_, child) => {
    const html = renderToString(
      <Slot data-slot="" className="outer">
        {child()}
      </Slot>,
    )
    expect(html).toMatch(/^<button type="button" data-slot="" class="outer">Open<\/button>$/)

    const ref = createRef<HTMLElement>()
    const { container } = render(
      <Slot ref={ref} data-slot="" className="outer">
        {child()}
      </Slot>,
    )
    const button = container.querySelector('button')!
    expect(button.dataset.slot).toBe('')
    expect(button.className).toBe('outer')
    expect(ref.current).toBe(button)
  })
})
