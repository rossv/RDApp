import assert from 'node:assert/strict'
import test from 'node:test'
import { formulas } from '../data/formulary.ts'
import {
  calculateTotals,
  matchingIsSupported,
  rangeStatus,
  regimenText,
  suggestRate,
  suggestRegimen,
  validSchedule,
  validTargets,
} from './feeding.ts'

const vital = formulas.find((item) => item.id === 'vital-1.5')!
const example = { kcalMin: 2000, kcalMax: 2200, proteinMin: 80, proteinMax: 120 }

test('matches the Vital 1.5 and Prosource regimen example', () => {
  const suggested = suggestRate(vital, example, 24, 1)
  assert.deepEqual(suggested, { rate: 55, meetsBoth: true })
  const result = calculateTotals(vital, 55, 24, 1)!
  assert.equal(result.volume, 1320)
  assert.equal(result.kcal, 2040)
  assert.ok(Math.abs(result.protein - 104.1) < 1e-10)
  assert.ok(Math.abs(result.carbohydrate - 246.84) < 1e-10)
  assert.ok(Math.abs(result.water - 1008.48) < 1e-10)
  assert.equal(
    regimenText(vital, 55, 24, 1, result),
    'Vital 1.5 Cal @ 55 mL/hr over 24 hours + 1 packet Prosource NoCarb daily to provide 1320 mL formula, 2040 kcal, 104 g protein, 247 g carbohydrate, 1008 mL formula free water.',
  )
})

test('uses the actual rounded rate and counts supplement calories and protein exactly once', () => {
  const base = calculateTotals(vital, 55, 18, 0)!
  const supplemented = calculateTotals(vital, 55, 18, 2)!
  assert.equal(base.volume, 990)
  assert.equal(supplemented.kcal - base.kcal, 120)
  assert.equal(supplemented.protein - base.protein, 30)
  assert.equal(supplemented.carbohydrate, base.carbohydrate)
  assert.equal(supplemented.water, base.water)
  assert.equal(supplemented.volume, base.volume)
})

test('never claims an impossible calorie/protein combination is within range', () => {
  const suggestion = suggestRate(vital, { ...example, proteinMin: 200, proteinMax: 250 }, 24, 0)!
  assert.equal(suggestion.meetsBoth, false)
  const result = calculateTotals(vital, suggestion.rate, 24, 0)!
  assert.equal(rangeStatus(result.protein, 200, 250), 'below')
  // Rounding to whole grams must not hide an out-of-range unrounded value.
  assert.equal(rangeStatus(79.9, 80, 120), 'below')
})

test('rates stay in five-unit steps and feasible suggestions satisfy both ranges across the formulary', () => {
  for (const formula of formulas) {
    for (const hours of [12, 18, 20, 24]) {
      for (const packets of [0, 1, 2]) {
        const suggestion = suggestRate(formula, example, hours, packets)!
        assert.equal(suggestion.rate % 5, 0)
        const result = calculateTotals(formula, suggestion.rate, hours, packets)!
        if (suggestion.meetsBoth) {
          assert.equal(rangeStatus(result.kcal, example.kcalMin, example.kcalMax), 'within')
          assert.equal(
            rangeStatus(result.protein, example.proteinMin, example.proteinMax),
            'within',
          )
        }
      }
    }
  }
})

test('validates ranges, schedules, packet counts, and manual rates', () => {
  assert.equal(validTargets({ ...example, kcalMin: 2300 }), false)
  assert.equal(validTargets({ ...example, proteinMax: NaN }), false)
  assert.equal(validSchedule(25, 0), false)
  assert.equal(validSchedule(0, 0), false)
  assert.equal(validSchedule(24, 1.5), false)
  assert.equal(validSchedule(24, -1), false)
  assert.equal(validSchedule(20.5, 2), true)
  assert.equal(calculateTotals(vital, 57, 24, 0), null)
  assert.equal(calculateTotals(vital, 0, 24, 0), null)
  assert.equal(suggestRate(vital, { ...example, kcalMax: 0 }, 24, 0), null)
})

test('does not silently include excluded products or undocumented supplement water', () => {
  assert.equal(formulas.length, 11)
  assert.ok(formulas.every((item) => !/promote|pediasure/i.test(item.name)))
  const result = calculateTotals(vital, 55, 24, 1)!
  assert.ok(regimenText(vital, 55, 24, 1, result).includes('formula free water'))
})

test('automatically selects the fewest packets that meet both target ranges', () => {
  assert.deepEqual(suggestRegimen(vital, example, 24), { rate: 60, packets: 0 })
  const highProtein = { ...example, proteinMin: 120, proteinMax: 140 }
  const regimen = suggestRegimen(vital, highProtein, 24)!
  assert.deepEqual(regimen, { rate: 55, packets: 3 })
  const totals = calculateTotals(vital, regimen.rate, 24, regimen.packets)!
  assert.equal(rangeStatus(totals.kcal, 2000, 2200), 'within')
  assert.equal(rangeStatus(totals.protein, 120, 140), 'within')
  for (let packets = 0; packets < regimen.packets; packets++) {
    assert.equal(suggestRate(vital, highProtein, 24, packets)?.meetsBoth, false)
  }
})

test('reports no automatic match instead of presenting an out-of-range plan', () => {
  assert.equal(
    suggestRegimen(vital, { kcalMin: 100, kcalMax: 110, proteinMin: 500, proteinMax: 510 }, 24),
    null,
  )
  assert.equal(suggestRegimen(vital, example, 25), null)
  assert.equal(
    matchingIsSupported({ kcalMin: 1e12, kcalMax: 2e12, proteinMin: 1e12, proteinMax: 2e12 }),
    false,
  )
})

test('automatic matching agrees with exhaustive enumeration of feasible packet and rate pairs', () => {
  for (const formula of formulas) {
    for (const hours of [16, 24]) {
      for (const targets of [
        example,
        { kcalMin: 1900, kcalMax: 2100, proteinMin: 120, proteinMax: 135 },
        { kcalMin: 1500, kcalMax: 1500, proteinMin: 65, proteinMax: 100 },
      ]) {
        let expectedPackets: number | null = null
        const maxPackets = Math.floor(Math.min(targets.kcalMax / 60, targets.proteinMax / 15))
        for (let packets = 0; packets <= maxPackets && expectedPackets === null; packets++) {
          const maxRate = Math.floor(targets.kcalMax / (formula.kcalPerMl * hours) / 5) * 5
          for (let rate = 5; rate <= maxRate; rate += 5) {
            const totals = calculateTotals(formula, rate, hours, packets)!
            if (
              rangeStatus(totals.kcal, targets.kcalMin, targets.kcalMax) === 'within' &&
              rangeStatus(totals.protein, targets.proteinMin, targets.proteinMax) === 'within'
            ) {
              expectedPackets = packets
              break
            }
          }
        }
        const actual = suggestRegimen(formula, targets, hours)
        assert.equal(actual?.packets ?? null, expectedPackets, `${formula.name}, ${hours} hours`)
      }
    }
  }
})
