import assert from 'node:assert/strict'
import test from 'node:test'
import { parseRangeEntry } from './range-entry.ts'

test('accepts complete pasted nutrition ranges with units and thousands separators', () => {
  assert.deepEqual(parseRangeEntry('2,000–2,200 kcal/day'), { min: '2000', max: '2200' })
  assert.deepEqual(parseRangeEntry('80-120 g protein'), { min: '80', max: '120' })
  assert.deepEqual(parseRangeEntry('75.5 to 100.5 g'), { min: '75.5', max: '100.5' })
  assert.deepEqual(parseRangeEntry('2000—2200'), { min: '2000', max: '2200' })
})

test('does not treat incomplete or invalid text as a finished range', () => {
  for (const value of [
    '2000-',
    '2000',
    '2200-2000',
    '-80-120',
    '0-120',
    '80-120-140',
    '1,00-2,00',
    '80-120mg',
    'foo 80-120',
  ]) {
    assert.equal(parseRangeEntry(value), null, value)
  }
})
