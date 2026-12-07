import assert from 'node:assert/strict'
import { test } from 'node:test'
import { constrainTransform } from '../src/lib/axis-transform.ts'

test('keeps only the translation along the chosen axis', () => {
  assert.equal(
    constrainTransform('translate3d(12px, 34px, 0px) scale(1.5, 0.5)', 'x'),
    'translate3d(12px, 0px, 0px) scale(1.5, 0.5)',
  )
  assert.equal(
    constrainTransform('translate3d(12px, 34px, 0px) scale(1.5, 0.5)', 'y'),
    'translate3d(0px, 34px, 0px) scale(1.5, 0.5)',
  )
  assert.equal(constrainTransform('translateX(5px) translateY(7px)', 'x'), 'translateX(5px)')
  assert.equal(constrainTransform('translateX(5px) translateY(7px)', 'y'), 'translateY(7px)')
  assert.equal(constrainTransform('translateY(7px)', 'x'), 'none')
  assert.equal(constrainTransform('translate(5px, 7px)', 'x'), 'translate(5px, 0px)')
  assert.equal(constrainTransform('translate(5px)', 'y'), 'translate(0px)')
  assert.equal(constrainTransform('matrix(1, 0, 0, 1, 5, 7)', 'x'), 'matrix(1, 0, 0, 1, 5, 0)')
})

test('replaces non-finite numbers with neutral values instead of throwing', () => {
  assert.equal(
    constrainTransform('translate3d(0px, 4px, 0px) scale(1, Infinity)', 'x'),
    'translate3d(0px, 0px, 0px) scale(1, 1)',
  )
  assert.equal(
    constrainTransform('translate3d(NaNpx, -Infinitypx, 0px) scale(-Infinity, NaN)', 'y'),
    'translate3d(0px, 0px, 0px) scale(1, 1)',
  )
  assert.equal(constrainTransform('scale(1, Infinity)', 'both'), 'scale(1, 1)')
  assert.equal(constrainTransform('rotate(NaNdeg)', 'x'), 'rotate(0deg)')
  for (const axis of ['x', 'y']) {
    assert.doesNotThrow(() => constrainTransform('scale(1, Infinity)', axis))
  }
})

test('passes empty and none through', () => {
  assert.equal(constrainTransform('', 'x'), '')
  assert.equal(constrainTransform('none', 'y'), 'none')
})
