export type Category = 'weight' | 'height' | 'volume'
export type Unit = { id: string; label: string; symbol: string; factor: number }

// Factors use grams, centimetres, and millilitres as their base units.
// US customary definitions: 1 lb = 453.59237 g; 1 in = 2.54 cm;
// 1 US fl oz = 29.5735295625 mL. These are exact, not clinical estimates.
export const conversions: Record<
  Category,
  {
    title: string
    description: string
    units: readonly Unit[]
    defaults: readonly [string, string]
    reference: string
  }
> = {
  weight: {
    title: 'Weight',
    description: 'kg, lb, g, oz',
    units: [
      { id: 'kg', label: 'Kilograms', symbol: 'kg', factor: 1000 },
      { id: 'lb', label: 'Pounds', symbol: 'lb', factor: 453.59237 },
      { id: 'g', label: 'Grams', symbol: 'g', factor: 1 },
      { id: 'oz', label: 'Ounces', symbol: 'oz', factor: 28.349523125 },
    ],
    defaults: ['lb', 'kg'],
    reference: '1 lb = 0.45359237 kg',
  },
  height: {
    title: 'Height',
    description: 'cm, in, ft, m',
    units: [
      { id: 'cm', label: 'Centimeters', symbol: 'cm', factor: 1 },
      { id: 'in', label: 'Inches', symbol: 'in', factor: 2.54 },
      { id: 'ft', label: 'Feet (decimal)', symbol: 'ft', factor: 30.48 },
      { id: 'm', label: 'Meters', symbol: 'm', factor: 100 },
    ],
    defaults: ['in', 'cm'],
    reference: '1 in = 2.54 cm',
  },
  volume: {
    title: 'Volume',
    description: 'mL, L, US fl oz',
    units: [
      { id: 'mL', label: 'Milliliters', symbol: 'mL', factor: 1 },
      { id: 'L', label: 'Liters', symbol: 'L', factor: 1000 },
      { id: 'floz', label: 'US fluid ounces', symbol: 'US fl oz', factor: 29.5735295625 },
    ],
    defaults: ['floz', 'mL'],
    reference: '1 US fl oz = 29.5735295625 mL',
  },
}

export function parseMeasurement(input: string): number | null {
  const value = input.trim()
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(value)) return null
  const number = Number(value)
  return Number.isFinite(number) && number > 0 ? number : null
}

export function convert(
  value: number,
  category: Category,
  from: string,
  to: string,
): number | null {
  if (!Number.isFinite(value) || value <= 0) return null
  const units = conversions[category].units
  const source = units.find((unit) => unit.id === from)
  const target = units.find((unit) => unit.id === to)
  if (!source || !target) return null
  const result = value * (source.factor / target.factor)
  return Number.isFinite(result) && result > 0 ? result : null
}

export function formatResult(value: number, decimals: number): string {
  // Never round a tiny non-zero result to a misleading zero.
  if (value < 10 ** -decimals || value >= 1e10) return value.toExponential(decimals)
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}
