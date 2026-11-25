import assert from 'node:assert/strict'
import test from 'node:test'
import { formulas } from '../data/formulary.ts'
import { buildFeedingMath, formatMathValue } from './feeding-math.ts'

test('shows the complete Vital example without rounding nutrients to documentation totals', () => {
  const vital = formulas.find((item) => item.id === 'vital-1.5')!
  const rows = buildFeedingMath(vital, 55, 24, 1)
  assert.equal(rows.length, 5)
  assert.equal(rows[0].expression, '55 mL/hr × 24 hr')
  assert.equal(rows[0].result, '1,320 mL')
  assert.equal(rows[1].expression, '(1,320 × 1.5) + (1 × 60)')
  assert.equal(rows[1].result, '2,040 kcal')
  assert.equal(rows[2].expression, '(1,320 ÷ 1,000 × 67.5) + (1 × 15)')
  assert.deepEqual(
    rows.map((row) => row.result),
    ['1,320 mL', '2,040 kcal', '104.1 g', '246.84 g', '1,008.48 mL'],
  )
  assert.ok(rows.every((row) => !row.approximate))
})

test('uses the selected formula, duration, and packet count throughout the breakdown', () => {
  const jevity = formulas.find((item) => item.id === 'jevity-1.2')!
  const rows = buildFeedingMath(jevity, 65, 20, 2)
  assert.deepEqual(
    rows.map((row) => row.result),
    ['1,300 mL', '1,680 kcal', '102.15 g', '220.22 g', '1,049.1 mL'],
  )
  assert.equal(rows[2].expression, '(1,300 ÷ 1,000 × 55.5) + (2 × 15)')
  assert.equal(rows[4].expression, '1,300 ÷ 1,000 × 807')
  assert.deepEqual(buildFeedingMath(jevity, 57, 20, 2), [])
  assert.deepEqual(buildFeedingMath(jevity, 65, 0, 2), [])
})

test('distinguishes display rounding from binary floating-point noise', () => {
  assert.deepEqual(formatMathValue(104.10000000000001), { text: '104.1', rounded: false })
  assert.equal(formatMathValue(1 / 3).rounded, true)
  assert.equal(formatMathValue(1e-10).text, '1E-10')
  assert.deepEqual(formatMathValue(0), { text: '0', rounded: false })
})
