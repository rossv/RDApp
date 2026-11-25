import assert from 'node:assert/strict'
import test from 'node:test'
import { conversions, convert, formatResult, parseMeasurement } from './conversions.ts'

test('converts exact customary definitions and metric scales', () => {
  assert.equal(convert(1, 'weight', 'lb', 'g'), 453.59237)
  assert.equal(convert(1, 'height', 'in', 'cm'), 2.54)
  assert.equal(convert(1, 'height', 'ft', 'in'), 12)
  assert.equal(convert(1, 'volume', 'floz', 'mL'), 29.5735295625)
  assert.equal(convert(1, 'volume', 'L', 'mL'), 1000)
})

test('every unit pair round-trips without premature rounding', () => {
  for (const category of ['weight', 'height', 'volume'] as const) {
    for (const from of conversions[category].units) {
      for (const to of conversions[category].units) {
        const forward = convert(73.123456, category, from.id, to.id)!
        const back = convert(forward, category, to.id, from.id)!
        assert.ok(Math.abs(back - 73.123456) < 1e-10)
      }
    }
  }
})

test('rejects invalid, negative, ambiguous, and non-finite input', () => {
  for (const value of [
    '',
    ' ',
    '-4',
    '0',
    'NaN',
    'Infinity',
    '1,000',
    '1,5',
    '1e3',
    '12kg',
    '1.2.3',
  ]) {
    assert.equal(parseMeasurement(value), null, value)
  }
  assert.equal(parseMeasurement(' 72.5 '), 72.5)
  assert.equal(parseMeasurement('.5'), 0.5)
  assert.equal(convert(Infinity, 'weight', 'lb', 'kg'), null)
  assert.equal(convert(-1, 'weight', 'lb', 'kg'), null)
  assert.equal(convert(1, 'weight', 'in', 'kg'), null)
  assert.equal(convert(Number.MAX_VALUE, 'weight', 'kg', 'g'), null)
})

test('formats precision without displaying small positive results as zero', () => {
  assert.equal(formatResult(72.5747792, 2), '72.57')
  assert.equal(formatResult(72.5747792, 4), '72.5748')
  assert.equal(formatResult(0.00001, 2), '1.00e-5')
  assert.equal(formatResult(1e12, 2), '1.00e+12')
})
