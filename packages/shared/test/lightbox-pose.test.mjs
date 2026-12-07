import assert from 'node:assert/strict'
import { test } from 'node:test'
import { objectPositionAxes } from '../src/lib/image-placeholder.ts'
import { fitRect, openPose, renderedRect } from '../src/lib/lightbox/pose.ts'

const natural = { width: 4000, height: 2000 }
const box = { x: 100, y: 100, width: 200, height: 200 }

test('parses computed object-position values into ratio and offset per axis', () => {
  assert.deepEqual(objectPositionAxes('50% 50%'), [
    { ratio: 0.5, offset: 0 },
    { ratio: 0.5, offset: 0 },
  ])
  assert.deepEqual(objectPositionAxes('20% 100%'), [
    { ratio: 0.2, offset: 0 },
    { ratio: 1, offset: 0 },
  ])
  assert.deepEqual(objectPositionAxes('calc(100% - 10px) 4px'), [
    { ratio: 1, offset: -10 },
    { ratio: 0, offset: 4 },
  ])
  assert.equal(objectPositionAxes('left'), null)
  assert.equal(objectPositionAxes(''), null)
})

test('renderedRect places the fitted image by object-position', () => {
  assert.deepEqual(renderedRect(box, natural, 'cover', '50% 0%'), {
    x: 0,
    y: 100,
    width: 400,
    height: 200,
  })
  assert.deepEqual(renderedRect(box, natural, 'cover', '0% 0%'), {
    x: 100,
    y: 100,
    width: 400,
    height: 200,
  })
  assert.deepEqual(renderedRect(box, natural, 'contain', '50% 100%'), {
    x: 100,
    y: 200,
    width: 200,
    height: 100,
  })
  assert.deepEqual(
    renderedRect(box, natural, 'cover'),
    renderedRect(box, natural, 'cover', '50% 50%'),
  )
})

test('openPose clips the side that object-position pushes out of the box', () => {
  const frame = fitRect(natural, { width: 1000, height: 800 })
  const pose = openPose(frame, box, natural, 'cover', 0, box, '0% 50%')
  assert.equal(pose.clipPath, 'inset(0px 500px 0px 0px round 0px 0px 0px 0px / 0px 0px 0px 0px)')
  const visibleLeft = frame.x + frame.width / 2 + pose.x - (frame.width / 2) * pose.scale
  assert.ok(Math.abs(visibleLeft - box.x) < 1e-6)
})
