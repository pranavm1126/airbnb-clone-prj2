import test from 'node:test'
import assert from 'node:assert/strict'
import { countNights, isValidStay } from '../src/utils/booking.js'

test('stay dates require a future start and a later end', () => {
  const now = new Date('2026-01-01T12:00:00.000Z')
  assert.equal(isValidStay('2026-01-02', '2026-01-05', now), true)
  assert.equal(isValidStay('2026-01-05', '2026-01-05', now), false)
  assert.equal(isValidStay('2025-12-31', '2026-01-02', now), false)
})

test('night count uses checkout-exclusive date spans', () => {
  assert.equal(countNights('2026-06-01', '2026-06-04'), 3)
})
