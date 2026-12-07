export type TransformAxis = 'x' | 'y'

const FUNCTION = /([a-zA-Z][a-zA-Z0-9]*)\(([^()]*)\)/g
const NON_FINITE = /^([+-]?Infinity|NaN)(.*)$/i

function finite(value: string, fallback: string) {
  const match = NON_FINITE.exec(value)
  if (!match) return value
  return `${fallback}${match[2] ? match[2] : ''}`
}

function split(args: string) {
  return args.includes(',')
    ? args.split(',').map(value => value.trim())
    : args.trim().split(/\s+/).filter(Boolean)
}

function constrainFunction(name: string, args: string[], axis: TransformAxis | null) {
  const lower = name.toLowerCase()
  const fallback = lower.startsWith('scale') ? '1' : '0'
  const values = args.map((value, index) => {
    if (lower === 'matrix' && (index === 0 || index === 3)) return finite(value, '1')
    if (lower === 'matrix3d' && [0, 5, 10, 15].includes(index)) return finite(value, '1')
    return finite(value, fallback)
  })
  if (!axis) return `${name}(${values.join(', ')})`
  const zero = (index: number) => {
    if (values[index] !== undefined) values[index] = '0px'
  }
  const offAxis = axis === 'x' ? 1 : 0
  switch (lower) {
    case 'translatex':
      return axis === 'x' ? `${name}(${values.join(', ')})` : ''
    case 'translatey':
      return axis === 'y' ? `${name}(${values.join(', ')})` : ''
    case 'translate':
    case 'translate3d':
      if (offAxis === 0) zero(0)
      else if (values.length > 1) zero(1)
      break
    case 'matrix':
      if (values[4 + offAxis] !== undefined) values[4 + offAxis] = '0'
      break
    case 'matrix3d':
      if (values[12 + offAxis] !== undefined) values[12 + offAxis] = '0'
      break
  }
  return `${name}(${values.join(', ')})`
}

export function constrainTransform(transform: string, axis: TransformAxis | 'both'): string {
  if (!transform || transform === 'none') return transform
  const parts: string[] = []
  for (const match of transform.matchAll(FUNCTION)) {
    const part = constrainFunction(match[1]!, split(match[2]!), axis === 'both' ? null : axis)
    if (part) parts.push(part)
  }
  return parts.length ? parts.join(' ') : 'none'
}
