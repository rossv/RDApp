import { useEffect, useState } from 'react'
import type { ClipboardEvent, KeyboardEvent } from 'react'
import { AlertCircle, Check, ChevronDown, Copy, Droplets, Info, RotateCcw } from 'lucide-react'
import { formulas, prosource } from '../data/formulary'
import { useFieldNavigation } from '../hooks/useFieldNavigation'
import { CalculationBreakdown } from './CalculationBreakdown'
import { parseRangeEntry } from '../lib/range-entry'
import {
  calculateTotals,
  matchingIsSupported,
  rangeStatus,
  regimenText,
  suggestRegimen,
  validSchedule,
  validTargets,
} from '../lib/feeding'
import type { Targets } from '../lib/feeding'

type TargetFields = Record<keyof Targets, string>
type Field = keyof Targets | 'formula' | 'hours' | 'rate' | 'packets' | 'copy'
const emptyTargets: TargetFields = { kcalMin: '', kcalMax: '', proteinMin: '', proteinMax: '' }
const automaticOrder: readonly Field[] = [
  'kcalMin',
  'kcalMax',
  'proteinMin',
  'proteinMax',
  'formula',
  'hours',
  'copy',
]
const customOrder: readonly Field[] = [
  'kcalMin',
  'kcalMax',
  'proteinMin',
  'proteinMax',
  'formula',
  'hours',
  'rate',
  'packets',
  'copy',
]
const targetRows = [
  {
    label: 'Calories',
    unit: 'kcal/day',
    min: 'kcalMin',
    max: 'kcalMax',
    minLabel: 'Minimum calories',
    maxLabel: 'Maximum calories',
  },
  {
    label: 'Protein',
    unit: 'g/day',
    min: 'proteinMin',
    max: 'proteinMax',
    minLabel: 'Minimum protein',
    maxLabel: 'Maximum protein',
  },
] as const

function readNumber(value: string): number {
  return /^(?:\d+\.?\d*|\.\d+)$/.test(value.trim()) ? Number(value) : NaN
}

export function FeedingPlanner({
  active,
  formulaId,
  onFormulaChange,
  autoAdvance,
  onAutoAdvanceChange,
}: {
  active: boolean
  formulaId: string
  onFormulaChange: (id: string) => void
  autoAdvance: boolean
  onAutoAdvanceChange: (value: boolean) => void
}) {
  const [fields, setFields] = useState<TargetFields>(emptyTargets)
  const [hours, setHours] = useState('24')
  const [mode, setMode] = useState<'auto' | 'custom'>('auto')
  const [customRate, setCustomRate] = useState('')
  const [customPackets, setCustomPackets] = useState('0')
  const [clipboardMessage, setClipboardMessage] = useState('')
  const [copiedText, setCopiedText] = useState('')
  const entry = useFieldNavigation(mode === 'auto' ? automaticOrder : customOrder, autoAdvance)
  const formula = formulas.find((item) => item.id === formulaId)
  const targets: Targets = {
    kcalMin: readNumber(fields.kcalMin),
    kcalMax: readNumber(fields.kcalMax),
    proteinMin: readNumber(fields.proteinMin),
    proteinMax: readNumber(fields.proteinMax),
  }
  const duration = readNumber(hours)
  const targetsValid = validTargets(targets)
  const auto = formula && targetsValid ? suggestRegimen(formula, targets, duration) : null
  const rate = mode === 'auto' ? (auto?.rate ?? NaN) : readNumber(customRate)
  const packets = mode === 'auto' ? (auto?.packets ?? NaN) : readNumber(customPackets)
  const ready = Boolean(
    formula && targetsValid && validSchedule(duration, mode === 'auto' ? 0 : packets),
  )
  const totals = formula && ready ? calculateTotals(formula, rate, duration, packets) : null
  const summary = formula && totals ? regimenText(formula, rate, duration, packets, totals) : ''
  const kcalStatus = totals ? rangeStatus(totals.kcal, targets.kcalMin, targets.kcalMax) : null
  const proteinStatus = totals
    ? rangeStatus(totals.protein, targets.proteinMin, targets.proteinMax)
    : null
  const withinBoth = kcalStatus === 'within' && proteinStatus === 'within'
  const unsupported = ready && mode === 'auto' && !matchingIsSupported(targets)
  const noMatch = ready && mode === 'auto' && !auto
  const numericFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })

  useEffect(() => {
    // Do not open a phone's software keyboard automatically on page load.
    if (
      active &&
      window.matchMedia('(pointer: fine)').matches &&
      Object.values(fields).every((value) => !value)
    ) {
      const frame = requestAnimationFrame(() => entry.focus('kcalMin'))
      return () => cancelAnimationFrame(frame)
    }
  }, [active])

  function targetValid(key: keyof Targets, value: string) {
    const parsed = readNumber(value)
    if (!Number.isFinite(parsed) || parsed <= 0 || value.endsWith('.')) return false
    if (key === 'kcalMax') return Number.isFinite(targets.kcalMin) && parsed >= targets.kcalMin
    if (key === 'proteinMax')
      return Number.isFinite(targets.proteinMin) && parsed >= targets.proteinMin
    return true
  }
  function setTarget(key: keyof Targets, value: string) {
    setFields((previous) => ({ ...previous, [key]: value }))
    setClipboardMessage('')
    entry.queue(key, targetValid(key, value))
  }
  function pasteRange(
    event: ClipboardEvent<HTMLInputElement>,
    min: keyof Targets,
    max: keyof Targets,
  ) {
    const range = parseRangeEntry(event.clipboardData.getData('text'))
    if (!range) return
    event.preventDefault()
    entry.cancel()
    setFields((previous) => ({ ...previous, [min]: range.min, [max]: range.max }))
    setClipboardMessage('')
    entry.next(max)
  }
  function reset() {
    entry.cancel()
    setFields(emptyTargets)
    setHours('24')
    setMode('auto')
    setCustomRate('')
    setCustomPackets('0')
    onFormulaChange('')
    setClipboardMessage('')
    setCopiedText('')
    requestAnimationFrame(() => entry.focus('kcalMin'))
  }
  function example() {
    entry.cancel()
    setFields({ kcalMin: '2000', kcalMax: '2200', proteinMin: '80', proteinMax: '120' })
    setHours('24')
    onFormulaChange('vital-1.5')
    setMode('custom')
    setCustomRate('55')
    setCustomPackets('1')
    setClipboardMessage('')
  }
  function changeMode(next: 'auto' | 'custom') {
    entry.cancel()
    if (next === 'custom' && auto) {
      setCustomRate(String(auto.rate))
      setCustomPackets(String(auto.packets))
    }
    setMode(next)
    setClipboardMessage('')
    if (next === 'custom') requestAnimationFrame(() => entry.focus('rate'))
  }
  async function copy() {
    entry.cancel()
    if (!summary) return
    try {
      await navigator.clipboard.writeText(summary)
      setCopiedText(summary)
      setClipboardMessage('Copied.')
    } catch {
      setClipboardMessage('Clipboard unavailable. Select and copy the summary text.')
    }
  }
  function shortcut(event: KeyboardEvent<HTMLDivElement>) {
    if (
      event.key === 'Enter' &&
      (event.ctrlKey || event.metaKey) &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault()
      void copy()
    }
  }

  return (
    <div className="planner" onKeyDown={shortcut}>
      <div className="page-intro">
        <h1>Enteral feeding</h1>
        <button type="button" className="secondary-button" onClick={reset}>
          <RotateCcw size={15} />
          New calculation
        </button>
      </div>
      <div className="planner-grid">
        <section className="plan-inputs panel" aria-labelledby="plan-inputs-title">
          <div className="panel-heading">
            <h2 id="plan-inputs-title">Targets & delivery</h2>
            <label
              className="checkbox-control auto-advance-toggle"
              title="Move to the next field after a valid value and a one-second pause. Enter advances immediately."
            >
              <input
                type="checkbox"
                checked={autoAdvance}
                onChange={(event) => {
                  entry.cancel()
                  onAutoAdvanceChange(event.target.checked)
                }}
              />
              Auto-advance
            </label>
          </div>
          <div className="plan-form">
            <fieldset className="plan-fieldset">
              <legend>Daily targets</legend>
              <div className="target-column-labels" aria-hidden="true">
                <span />
                <span>Minimum</span>
                <span>Maximum</span>
              </div>
              {targetRows.map((row) => (
                <div className="target-row" key={row.min}>
                  <div className="target-label">
                    <strong>{row.label}</strong>
                    <span>{row.unit}</span>
                  </div>
                  {([row.min, row.max] as const).map((key, index) => (
                    <input
                      key={key}
                      ref={entry.register(key)}
                      id={key}
                      aria-label={index === 0 ? row.minLabel : row.maxLabel}
                      type="text"
                      inputMode="decimal"
                      enterKeyHint="next"
                      autoComplete="off"
                      placeholder={index === 0 ? 'Min' : 'Max'}
                      value={fields[key]}
                      onChange={(event) => setTarget(key, event.target.value)}
                      onKeyDown={(event) =>
                        entry.onKeyDown(event, key, targetValid(key, fields[key]))
                      }
                      onBlur={entry.cancel}
                      onFocus={(event) => event.currentTarget.select()}
                      onPaste={
                        index === 0 ? (event) => pasteRange(event, row.min, row.max) : undefined
                      }
                      aria-invalid={Boolean(fields[key]) && !targetValid(key, fields[key])}
                      aria-describedby="targets-help"
                    />
                  ))}
                </div>
              ))}
              <p
                id="targets-help"
                className={
                  Object.values(fields).every(Boolean) && !targetsValid
                    ? 'field-error'
                    : 'field-hint'
                }
              >
                {Object.values(fields).every(Boolean) && !targetsValid
                  ? 'Enter positive values with minimum ≤ maximum.'
                  : 'Enter to advance. Paste a range into either minimum field.'}
              </p>
            </fieldset>

            <fieldset className="plan-fieldset">
              <legend>Formula & schedule</legend>
              <div className="formula-schedule-row">
                <div>
                  <label className="field-label" htmlFor="formula-select">
                    Formula
                  </label>
                  <span className="select-wrap">
                    <select
                      ref={entry.register('formula')}
                      id="formula-select"
                      value={formulaId}
                      onChange={(event) => {
                        onFormulaChange(event.target.value)
                        setClipboardMessage('')
                        entry.queue('formula', Boolean(event.target.value))
                      }}
                      onKeyDown={(event) => entry.onKeyDown(event, 'formula', Boolean(formula))}
                      onBlur={entry.cancel}
                    >
                      <option value="">Choose formula</option>
                      {formulas.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={15} aria-hidden="true" />
                  </span>
                </div>
                <div>
                  <label className="field-label" htmlFor="feeding-hours">
                    Hours/day
                  </label>
                  <input
                    ref={entry.register('hours')}
                    id="feeding-hours"
                    aria-label="Feeding duration"
                    type="text"
                    inputMode="decimal"
                    enterKeyHint="next"
                    autoComplete="off"
                    value={hours}
                    onChange={(event) => {
                      setHours(event.target.value)
                      setClipboardMessage('')
                      entry.queue(
                        'hours',
                        !event.target.value.endsWith('.') &&
                          validSchedule(readNumber(event.target.value), 0),
                      )
                    }}
                    onKeyDown={(event) =>
                      entry.onKeyDown(event, 'hours', validSchedule(duration, 0))
                    }
                    onBlur={entry.cancel}
                    onFocus={(event) => event.currentTarget.select()}
                    aria-invalid={!validSchedule(duration, 0)}
                    aria-describedby="hours-help"
                  />
                </div>
              </div>
              {!validSchedule(duration, 0) && (
                <p className="field-error" id="hours-help">
                  Enter more than 0 and no more than 24 hours.
                </p>
              )}
              {formula && (
                <div className="formula-preview">
                  <span>{formula.kcalPerMl} kcal/mL</span>
                  <span>{formula.proteinPerLiter} g protein/L</span>
                  <span>{formula.waterPerLiter} mL water/L</span>
                </div>
              )}
            </fieldset>

            <fieldset className="plan-fieldset">
              <legend>Rate & Prosource</legend>
              <div className="segmented-control">
                <button
                  type="button"
                  aria-pressed={mode === 'auto'}
                  className={mode === 'auto' ? 'active' : ''}
                  onClick={() => changeMode('auto')}
                >
                  Automatic
                </button>
                <button
                  type="button"
                  aria-pressed={mode === 'custom'}
                  className={mode === 'custom' ? 'active' : ''}
                  onClick={() => changeMode('custom')}
                >
                  Custom
                </button>
              </div>
              {mode === 'auto' ? (
                <p className="field-hint">5 mL/hr steps. Fewest packets that meet both ranges.</p>
              ) : (
                <div className="custom-plan-inputs">
                  <div>
                    <label className="field-label" htmlFor="custom-rate">
                      Rate
                    </label>
                    <div className="unit-input">
                      <input
                        ref={entry.register('rate')}
                        id="custom-rate"
                        aria-label="Feeding rate"
                        type="text"
                        inputMode="numeric"
                        enterKeyHint="next"
                        autoComplete="off"
                        value={customRate}
                        placeholder="55"
                        onChange={(event) => {
                          setCustomRate(event.target.value)
                          setClipboardMessage('')
                          const value = readNumber(event.target.value)
                          entry.queue('rate', value > 0 && Number.isInteger(value / 5))
                        }}
                        onKeyDown={(event) =>
                          entry.onKeyDown(event, 'rate', rate > 0 && Number.isInteger(rate / 5))
                        }
                        onBlur={entry.cancel}
                        onFocus={(event) => event.currentTarget.select()}
                        aria-describedby="custom-help"
                      />
                      <span>mL/hr</span>
                    </div>
                  </div>
                  <div>
                    <label className="field-label" htmlFor="custom-packets">
                      Prosource
                    </label>
                    <div className="unit-input">
                      <input
                        ref={entry.register('packets')}
                        id="custom-packets"
                        aria-label="Prosource packets"
                        type="text"
                        inputMode="numeric"
                        enterKeyHint="done"
                        autoComplete="off"
                        value={customPackets}
                        onChange={(event) => {
                          setCustomPackets(event.target.value)
                          setClipboardMessage('')
                          const value = readNumber(event.target.value)
                          entry.queue('packets', Number.isSafeInteger(value) && value >= 0)
                        }}
                        onKeyDown={(event) =>
                          entry.onKeyDown(
                            event,
                            'packets',
                            Number.isSafeInteger(packets) && packets >= 0,
                          )
                        }
                        onBlur={entry.cancel}
                        onFocus={(event) => event.currentTarget.select()}
                        aria-describedby="custom-help"
                      />
                      <span>pkt/day</span>
                    </div>
                  </div>
                  <p
                    id="custom-help"
                    className={
                      customRate &&
                      (!Number.isInteger(rate / 5) ||
                        rate <= 0 ||
                        !validSchedule(duration, packets))
                        ? 'field-error'
                        : 'field-hint'
                    }
                  >
                    {customRate &&
                    (!Number.isInteger(rate / 5) || rate <= 0 || !validSchedule(duration, packets))
                      ? 'Rate must end in 0 or 5. Packets must be a whole number ≥ 0.'
                      : 'Rates use 5 mL/hr steps. Packets use whole numbers.'}
                  </p>
                </div>
              )}
              <p className="supplement-note">
                Prosource NoCarb: {prosource.kcalPerPacket} kcal + {prosource.proteinPerPacket} g
                protein/packet
              </p>
            </fieldset>
          </div>
        </section>

        <div className="plan-results-column">
          <section className="regimen-result panel" aria-labelledby="result-title">
            <div className="panel-heading">
              <h2 id="result-title">Daily regimen</h2>
              <button
                ref={entry.register('copy')}
                className="primary-button"
                type="button"
                disabled={!summary}
                onClick={() => void copy()}
                title="Ctrl+Enter or Cmd+Enter to copy"
              >
                {summary && copiedText === summary ? <Check size={16} /> : <Copy size={16} />}
                {summary && copiedText === summary ? 'Copied' : 'Copy regimen'}
              </button>
            </div>
            {totals && formula ? (
              <div className="result-body">
                <div className="regimen-headline">
                  <div>
                    <span className="formula-name">{formula.name}</span>
                    <div className="rate-number">
                      {rate}
                      <span>mL/hr</span>
                    </div>
                  </div>
                  <div className="schedule-summary">
                    <strong>{duration} hr/day</strong>
                    <span>
                      {packets > 0
                        ? `${packets} Prosource ${packets === 1 ? 'packet' : 'packets'}/day`
                        : 'Formula only'}
                    </span>
                  </div>
                </div>
                <div className={`plan-status ${withinBoth ? 'within' : 'outside'}`} role="status">
                  {withinBoth ? <Check size={16} /> : <AlertCircle size={16} />}
                  <span>
                    {withinBoth ? 'Both target ranges met' : 'Custom plan outside target range'}
                  </span>
                </div>
                <div className="nutrient-grid">
                  <div className="nutrient-stat primary-stat">
                    <span>Calories</span>
                    <strong>
                      {numericFormat.format(totals.kcal)}
                      <small>kcal</small>
                    </strong>
                    <span className={`range-status ${kcalStatus}`}>
                      {kcalStatus === 'within'
                        ? 'Within'
                        : kcalStatus === 'below'
                          ? 'Below'
                          : 'Above'}{' '}
                      {targets.kcalMin}–{targets.kcalMax}
                    </span>
                  </div>
                  <div className="nutrient-stat primary-stat">
                    <span>Protein</span>
                    <strong>
                      {numericFormat.format(totals.protein)}
                      <small>g</small>
                    </strong>
                    <span className={`range-status ${proteinStatus}`}>
                      {proteinStatus === 'within'
                        ? 'Within'
                        : proteinStatus === 'below'
                          ? 'Below'
                          : 'Above'}{' '}
                      {targets.proteinMin}–{targets.proteinMax}
                    </span>
                  </div>
                  <div className="nutrient-stat">
                    <span>Formula volume</span>
                    <strong>
                      {numericFormat.format(totals.volume)}
                      <small>mL</small>
                    </strong>
                  </div>
                  <div className="nutrient-stat">
                    <span>Carbohydrate</span>
                    <strong>
                      {numericFormat.format(totals.carbohydrate)}
                      <small>g</small>
                    </strong>
                  </div>
                  <div className="nutrient-stat water-stat">
                    <span>
                      <Droplets size={15} />
                      Formula free water
                    </span>
                    <strong>
                      {numericFormat.format(totals.water)}
                      <small>mL/day</small>
                    </strong>
                  </div>
                </div>
                <div className="documentation-summary">
                  <h3>Documentation</h3>
                  <p className="summary-text">{summary}</p>
                  <p className="rounding-note">
                    Summary rounds to whole numbers; range checks use full precision.
                  </p>
                </div>
              </div>
            ) : (
              <div className={`result-empty ${noMatch ? 'no-match' : ''}`}>
                <h3>
                  {unsupported
                    ? 'Targets exceed the supported range'
                    : noMatch
                      ? 'No matching regimen'
                      : 'Enter targets and select a formula'}
                </h3>
                <p>
                  {unsupported
                    ? 'Check the units and target values.'
                    : noMatch
                      ? 'No 5 mL/hr rate with whole Prosource packets meets both ranges. Change the formula, hours, or targets, or compare a custom plan.'
                      : 'The rate, Prosource count, and daily totals appear here.'}
                </p>
                {!noMatch && (
                  <button type="button" className="text-button" onClick={example}>
                    Load Vital 1.5 example
                  </button>
                )}
              </div>
            )}
            <div className="result-water-note">
              <Info size={14} />
              <span>Formula free water excludes supplements and flushes.</span>
            </div>
            <p role="status" className="clipboard-message">
              {clipboardMessage}
            </p>
          </section>
          {totals && formula && (
            <CalculationBreakdown
              formula={formula}
              rate={rate}
              hours={duration}
              packets={packets}
            />
          )}
          <details className="calculation-details">
            <summary>
              Calculation details
              <ChevronDown size={16} />
            </summary>
            <div>
              <p>
                Volume = rate × hours. Formula nutrients scale from their 1,000 mL values. Each
                Prosource NoCarb packet adds 60 kcal and 15 g protein.
              </p>
              <p>
                Automatic matching uses the fewest packets that meet both ranges, then the 5 mL/hr
                rate nearest the calorie midpoint.
              </p>
              <p>
                Review formula suitability, tolerance, and current product labels before clinical
                use.
              </p>
            </div>
          </details>
        </div>
      </div>
    </div>
  )
}
