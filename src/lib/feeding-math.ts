import type { Formula } from '../data/formulary.ts'
import { prosource } from '../data/formulary.ts'
import { calculateTotals } from './feeding.ts'
import type { FeedingTotals } from './feeding.ts'

export type MathValue = { text: string; rounded: boolean }

export function formatMathValue(value: number): MathValue {
  const scientific = value !== 0 && (Math.abs(value) < 0.000001 || Math.abs(value) >= 1e12)
  const text = new Intl.NumberFormat('en-US', {
    maximumSignificantDigits: 12,
    notation: scientific ? 'scientific' : 'standard',
  }).format(value)
  const displayed = Number(text.replaceAll(',', ''))
  const tolerance = Number.EPSILON * Math.max(Math.abs(value), Math.abs(displayed)) * 8
  return { text, rounded: Math.abs(value - displayed) > tolerance }
}

export type FeedingMathRow = {
  id: keyof FeedingTotals
  label: string
  rule: string
  expression: string
  result: string
  approximate: boolean
}

export function buildFeedingMath(
  formula: Formula,
  rate: number,
  hours: number,
  packets: number,
): FeedingMathRow[] {
  const totals = calculateTotals(formula, rate, hours, packets)
  if (!totals) return []
  const specs: {
    id: keyof FeedingTotals
    label: string
    rule: string
    unit: string
    factors: number[]
    expression: (values: string[]) => string
  }[] = [
    {
      id: 'volume',
      label: 'Formula volume',
      rule: 'Rate × feeding hours',
      unit: 'mL',
      factors: [rate, hours],
      expression: ([r, h]) => `${r} mL/hr × ${h} hr`,
    },
    {
      id: 'kcal',
      label: 'Calories',
      rule: 'Volume × kcal/mL + packets × kcal/packet',
      unit: 'kcal',
      factors: [totals.volume, formula.kcalPerMl, packets, prosource.kcalPerPacket],
      expression: ([v, density, p, supplement]) => `(${v} × ${density}) + (${p} × ${supplement})`,
    },
    {
      id: 'protein',
      label: 'Protein',
      rule: 'Formula liters × g/L + packets × g/packet',
      unit: 'g',
      factors: [totals.volume, formula.proteinPerLiter, packets, prosource.proteinPerPacket],
      expression: ([v, protein, p, supplement]) =>
        `(${v} ÷ 1,000 × ${protein}) + (${p} × ${supplement})`,
    },
    {
      id: 'carbohydrate',
      label: 'Carbohydrate',
      rule: 'Formula liters × carbohydrate g/L',
      unit: 'g',
      factors: [totals.volume, formula.carbohydratePerLiter],
      expression: ([v, carbohydrate]) => `${v} ÷ 1,000 × ${carbohydrate}`,
    },
    {
      id: 'water',
      label: 'Formula free water',
      rule: 'Formula liters × water mL/L',
      unit: 'mL',
      factors: [totals.volume, formula.waterPerLiter],
      expression: ([v, water]) => `${v} ÷ 1,000 × ${water}`,
    },
  ]
  return specs.map((spec) => {
    const factors = spec.factors.map(formatMathValue)
    const result = formatMathValue(totals[spec.id])
    return {
      id: spec.id,
      label: spec.label,
      rule: spec.rule,
      expression: spec.expression(factors.map((value) => value.text)),
      result: `${result.text} ${spec.unit}`,
      approximate: result.rounded || factors.some((value) => value.rounded),
    }
  })
}
