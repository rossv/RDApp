export function parseRangeEntry(text: string): { min: string; max: string } | null {
  const number = String.raw`(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?`
  const match = text
    .trim()
    .match(
      new RegExp(
        `^(${number})\\s*(?:[-–—]|to)\\s*(${number})\\s*(?:kcal(?:/day)?|g(?:/day)?(?:\\s*protein)?)?$`,
        'i',
      ),
    )
  if (!match) return null
  const min = match[1].replaceAll(',', '')
  const max = match[2].replaceAll(',', '')
  if (
    !Number.isFinite(Number(min)) ||
    !Number.isFinite(Number(max)) ||
    Number(min) <= 0 ||
    Number(min) > Number(max)
  )
    return null
  return { min, max }
}
