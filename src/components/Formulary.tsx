import { useState } from 'react'
import { BookOpen, Search } from 'lucide-react'
import { formulas, manufacturerReferences, prosource } from '../data/formulary'

export function Formulary({ onSelect }: { onSelect: (id: string) => void }) {
  const [query, setQuery] = useState('')
  const filtered = formulas.filter((formula) =>
    formula.name.toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <section className="formulary-view" aria-labelledby="formulary-title">
      <div className="page-intro">
        <h1 id="formulary-title">Formulary</h1>
      </div>
      <div className="panel formulary-panel">
        <div className="panel-heading">
          <div className="heading-with-icon">
            <BookOpen size={19} />
            <h2>
              Adult enteral formulas <span className="count-pill">11</span>
            </h2>
          </div>
          <label className="search-field">
            <Search size={16} />
            <span className="sr-only">Search formulas</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a formula…"
            />
          </label>
        </div>
        <div
          className="table-scroll"
          role="region"
          aria-label="Formulary nutrition table"
          tabIndex={0}
        >
          <table>
            <caption>Nutrient values per 1,000 mL of formula, except energy density.</caption>
            <thead>
              <tr>
                <th scope="col">Formula</th>
                <th scope="col">kcal/mL</th>
                <th scope="col">
                  Protein <span>g/L</span>
                </th>
                <th scope="col">
                  Carbohydrate <span>g/L</span>
                </th>
                <th scope="col">
                  Free water <span>mL/L</span>
                </th>
                <th scope="col">
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((formula) => (
                <tr key={formula.id}>
                  <th scope="row">{formula.name}</th>
                  <td>{formula.kcalPerMl.toFixed(1)}</td>
                  <td>{formula.proteinPerLiter}</td>
                  <td>{formula.carbohydratePerLiter}</td>
                  <td>{formula.waterPerLiter}</td>
                  <td>
                    <button
                      className="text-button"
                      type="button"
                      onClick={() => onSelect(formula.id)}
                      aria-label={`Use ${formula.name} in feeding planner`}
                    >
                      Use formula
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && <p className="table-empty">No formulas match “{query}”.</p>}
        </div>
        <div className="formulary-source">
          <span>Manufacturer references</span>
          {manufacturerReferences.map((reference) => (
            <a key={reference.url} href={reference.url} target="_blank" rel="noreferrer">
              {reference.label}
            </a>
          ))}
        </div>
      </div>
      <div className="supplement-reference panel">
        <span className="small-icon weight">
          <BookOpen size={20} />
        </span>
        <div>
          <h2>{prosource.name}</h2>
          <p>
            Per packet: <strong>60 kcal</strong> · <strong>15 g protein</strong> ·{' '}
            <strong>0 g carbohydrate</strong>
          </p>
          <p className="field-hint">
            Nutrition values per 30 mL serving. Formula totals exclude supplement water and dilution
            volumes.
          </p>
        </div>
      </div>
    </section>
  )
}
