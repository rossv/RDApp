import type { Formula } from '../data/formulary.ts'
import { prosource } from '../data/formulary.ts'

export type Targets = { kcalMin: number; kcalMax: number; proteinMin: number; proteinMax: number }
export type FeedingTotals = {
  volume: number
  kcal: number
  protein: number
  carbohydrate: number
  water: number
}
export type RangeStatus = 'below' | 'within' | 'above'

export function matchingIsSupported(targets: Targets): boolean {
  return (
    Math.floor(
      Math.min(
        targets.kcalMax / prosource.kcalPerPacket,
        targets.proteinMax / prosource.proteinPerPacket,
      ),
    ) <= 10000
  )
}

export function validTargets(targets: Targets): boolean {
  return (
    Object.values(targets).every((value) => Number.isFinite(value) && value > 0) &&
    targets.kcalMin <= targets.kcalMax &&
    targets.proteinMin <= targets.proteinMax
  )
}

export function validSchedule(hours: number, packets: number): boolean {
  return (
    Number.isFinite(hours) &&
    hours > 0 &&
    hours <= 24 &&
    Number.isSafeInteger(packets) &&
    packets >= 0
  )
}

export function calculateTotals(
  formula: Formula,
  rate: number,
  hours: number,
  packets: number,
): FeedingTotals | null {
  if (
    !validSchedule(hours, packets) ||
    !Number.isFinite(rate) ||
    rate <= 0 ||
    !Number.isInteger(rate / 5)
  )
    return null
  const volume = rate * hours
  const totals = {
    volume,
    kcal: volume * formula.kcalPerMl + packets * prosource.kcalPerPacket,
    protein: (volume / 1000) * formula.proteinPerLiter + packets * prosource.proteinPerPacket,
    carbohydrate: (volume / 1000) * formula.carbohydratePerLiter,
    water: (volume / 1000) * formula.waterPerLiter,
  }
  return Object.values(totals).every((value) => Number.isFinite(value) && value >= 0)
    ? totals
    : null
}

export function rangeStatus(value: number, min: number, max: number): RangeStatus {
  const tolerance = 1e-9
  return value < min - tolerance ? 'below' : value > max + tolerance ? 'above' : 'within'
}

export function suggestRate(
  formula: Formula,
  targets: Targets,
  hours: number,
  packets: number,
): { rate: number; meetsBoth: boolean } | null {
  if (!validTargets(targets) || !validSchedule(hours, packets)) return null
  const kcalPerRate = formula.kcalPerMl * hours
  const proteinPerRate = (formula.proteinPerLiter / 1000) * hours
  const supplementKcal = packets * prosource.kcalPerPacket
  const supplementProtein = packets * prosource.proteinPerPacket
  const lower = Math.max(
    5,
    (targets.kcalMin - supplementKcal) / kcalPerRate,
    (targets.proteinMin - supplementProtein) / proteinPerRate,
  )
  const upper = Math.min(
    (targets.kcalMax - supplementKcal) / kcalPerRate,
    (targets.proteinMax - supplementProtein) / proteinPerRate,
  )
  // Midpoint arithmetic avoids overflow from adding two large targets.
  const midpoint = targets.kcalMin + (targets.kcalMax - targets.kcalMin) / 2
  const ideal = (midpoint - supplementKcal) / kcalPerRate
  const nearest = Math.max(5, Math.round(ideal / 5) * 5)
  const firstFeasible = Math.ceil((lower - 1e-9) / 5) * 5
  const lastFeasible = Math.floor((upper + 1e-9) / 5) * 5
  const meetsBoth = firstFeasible <= lastFeasible
  const rate = meetsBoth ? Math.min(lastFeasible, Math.max(firstFeasible, nearest)) : nearest
  return calculateTotals(formula, rate, hours, packets) ? { rate, meetsBoth } : null
}

export function suggestRegimen(
  formula: Formula,
  targets: Targets,
  hours: number,
): { rate: number; packets: number } | null {
  if (!validTargets(targets) || !validSchedule(hours, 0)) return null
  // A supplement alone must not exceed either upper target. Search packet
  // counts in ascending order, so the first feasible plan uses the fewest.
  const maxPackets = Math.floor(
    Math.min(
      targets.kcalMax / prosource.kcalPerPacket,
      targets.proteinMax / prosource.proteinPerPacket,
    ),
  )
  if (!matchingIsSupported(targets)) return null
  for (let packets = 0; packets <= maxPackets; packets++) {
    const suggestion = suggestRate(formula, targets, hours, packets)
    if (suggestion?.meetsBoth) return { rate: suggestion.rate, packets }
  }
  return null
}

export function regimenText(
  formula: Formula,
  rate: number,
  hours: number,
  packets: number,
  totals: FeedingTotals,
): string {
  const number = (value: number) => Math.round(value).toString()
  const supplement =
    packets > 0
      ? ` + ${packets} ${packets === 1 ? 'packet' : 'packets'} Prosource NoCarb daily`
      : ''
  return `${formula.name} @ ${rate} mL/hr over ${hours} hours${supplement} to provide ${number(totals.volume)} mL formula, ${number(totals.kcal)} kcal, ${number(totals.protein)} g protein, ${number(totals.carbohydrate)} g carbohydrate, ${number(totals.water)} mL formula free water.`
}
