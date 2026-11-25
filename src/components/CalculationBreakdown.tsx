import { ChevronDown } from 'lucide-react'
import type { Formula } from '../data/formulary'
import { buildFeedingMath } from '../lib/feeding-math'

export function CalculationBreakdown({
  formula,
  rate,
  hours,
  packets,
}: {
  formula: Formula
  rate: number
  hours: number
  packets: number
}) {
  const rows = buildFeedingMath(formula, rate, hours, packets)
  if (!rows.length) return null

  return (
    <details className="live-math panel" open>
      <summary>
        <span>Live math</span>
        <ChevronDown size={17} />
      </summary>
      <div className="live-math-body">
        <p className="math-basis">
          {formula.name} · daily totals. Divide mL by 1,000 to convert to liters.
        </p>
        <dl className="math-rows">
          {rows.map((row) => (
            <div className="math-row" key={row.id}>
              <dt>{row.label}</dt>
              <dd>
                <span className="math-rule">{row.rule}</span>
                <div className="math-equation">
                  <span>{row.expression}</span>
                  <span className="math-answer">
                    <span aria-label={row.approximate ? 'approximately equals' : 'equals'}>
                      {row.approximate ? '≈' : '='}
                    </span>{' '}
                    <strong>{row.result}</strong>
                  </span>
                </div>
              </dd>
            </div>
          ))}
        </dl>
        <p className="math-footnote">
          Prosource is included in calories and protein. Water is formula-only. Values show up to 12
          significant digits; ≈ indicates display rounding.
        </p>
      </div>
    </details>
  )
}
