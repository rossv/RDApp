import { useId, useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  Copy,
  RotateCcw,
  ArrowLeftRight,
  Info,
  LockKeyhole,
} from 'lucide-react'
import { conversions, convert, formatResult, parseMeasurement } from '../lib/conversions'
import type { Category } from '../lib/conversions'

export function Converter({ category, decimals }: { category: Category; decimals: number }) {
  const config = conversions[category]
  const [input, setInput] = useState('')
  const [from, setFrom] = useState<string>(config.defaults[0])
  const [to, setTo] = useState<string>(config.defaults[1])
  const [message, setMessage] = useState('')
  const [copied, setCopied] = useState(false)
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const parsed = parseMeasurement(input)
  const result = parsed === null ? null : convert(parsed, category, from, to)
  const source = config.units.find((unit) => unit.id === from)!
  const target = config.units.find((unit) => unit.id === to)!
  const hasInput = input.trim().length > 0
  const error =
    hasInput && parsed === null
      ? 'Enter a number greater than 0, using a decimal point if needed.'
      : hasInput && result === null
        ? 'This value is outside the supported numeric range.'
        : ''
  const formatted = result === null ? null : formatResult(result, decimals)

  function clear() {
    setInput('')
    setMessage('')
    setCopied(false)
    inputRef.current?.focus()
  }

  async function copy() {
    if (result === null || formatted === null) return
    try {
      await navigator.clipboard.writeText(
        `${input.trim()} ${source.symbol} = ${formatted} ${target.symbol}`,
      )
      setCopied(true)
      setMessage('Result copied to clipboard.')
    } catch {
      setCopied(false)
      setMessage('Clipboard unavailable. You can select and copy the result below.')
    }
  }

  function swap() {
    setFrom(to)
    setTo(from)
    // Keep the original measurement; swapping changes only its interpretation.
    setCopied(false)
    setMessage('Units swapped. The entered value is unchanged.')
  }

  return (
    <section className="converter panel" aria-labelledby={`${id}-title`}>
      <div className="panel-heading">
        <div className="heading-with-icon">
          <span className={`small-icon ${category}`}>
            <ArrowLeftRight size={19} />
          </span>
          <h2 id={`${id}-title`}>{config.title} converter</h2>
        </div>
        <button className="text-button muted" type="button" onClick={clear}>
          <RotateCcw size={14} /> Reset
        </button>
      </div>
      <div className="converter-body">
        <div className="conversion-fields">
          <div className="input-group">
            <label htmlFor={`${id}-value`}>Your measurement</label>
            <div className={`measurement-input ${error ? 'invalid' : ''}`}>
              <input
                ref={inputRef}
                id={`${id}-value`}
                inputMode="decimal"
                type="text"
                value={input}
                placeholder="0.00"
                autoComplete="off"
                spellCheck={false}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : `${id}-hint`}
                onChange={(event) => {
                  setInput(event.target.value)
                  setCopied(false)
                  setMessage('')
                }}
              />
              <span aria-hidden="true">{source.symbol}</span>
            </div>
            <span className="select-wrap">
              <select
                aria-label="Convert from"
                value={from}
                onChange={(event) => {
                  setFrom(event.target.value)
                  setCopied(false)
                  setMessage('')
                }}
              >
                {config.units.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.label} ({unit.symbol})
                  </option>
                ))}
              </select>
              <ChevronDown size={15} aria-hidden="true" />
            </span>
          </div>
          <button
            className="swap-button"
            type="button"
            onClick={swap}
            aria-label="Swap conversion units"
          >
            <ArrowLeftRight size={18} />
          </button>
          <div className="input-group result-group">
            <label htmlFor={`${id}-result`}>Converted to</label>
            <div className="measurement-result">
              <output id={`${id}-result`} htmlFor={`${id}-value`} aria-live="polite">
                {formatted ?? '—'}
              </output>
              <span>{target.symbol}</span>
            </div>
            <span className="select-wrap">
              <select
                aria-label="Convert to"
                value={to}
                onChange={(event) => {
                  setTo(event.target.value)
                  setCopied(false)
                  setMessage('')
                }}
              >
                {config.units.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.label} ({unit.symbol})
                  </option>
                ))}
              </select>
              <ChevronDown size={15} aria-hidden="true" />
            </span>
          </div>
        </div>
        {error ? (
          <p className="field-error" id={`${id}-error`} role="alert">
            {error}
          </p>
        ) : (
          <p className="input-hint" id={`${id}-hint`}>
            {category === 'height' && from === 'ft'
              ? 'Use decimal feet: 5 ft 6 in is 5.5 ft.'
              : category === 'volume'
                ? 'Fluid ounces use the US definition.'
                : 'Results update as you type.'}
          </p>
        )}
        <div className="result-note">
          <Info size={15} />
          <span>{config.reference}</span>
          <span className="precision-label">{decimals} decimal places</span>
        </div>
        <div className="converter-actions">
          <span className="private-note">
            <LockKeyhole size={14} /> Inputs stay in this session
          </span>
          <button
            className="primary-button"
            type="button"
            disabled={result === null}
            onClick={() => void copy()}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'Copied' : 'Copy result'}
          </button>
        </div>
        <p className="sr-only" role="status">
          {message}
        </p>
        {message.startsWith('Clipboard') && <p className="field-error">{message}</p>}
      </div>
    </section>
  )
}
