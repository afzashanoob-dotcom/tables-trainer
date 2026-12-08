import { TABLES } from '../lib/facts'
import { DEFAULT_TABLES } from '../lib/storage'

interface TablePickerProps {
  selected: number[]
  onChange: (tables: number[]) => void
}

export default function TablePicker({ selected, onChange }: TablePickerProps) {
  function toggle(table: number) {
    if (selected.includes(table)) {
      if (selected.length === 1) return
      onChange(selected.filter((value) => value !== table))
      return
    }
    onChange([...selected, table].sort((a, b) => a - b))
  }

  const allSelected = selected.length === TABLES.length

  return (
    <section className="card picker-card" aria-labelledby="picker-title">
      <div className="section-head">
        <div>
          <h2 id="picker-title">Choose your tables</h2>
          <p className="muted">Pick one or more. You can change this any time.</p>
        </div>
        <span className="count-pill">
          {selected.length} of {TABLES.length}
        </span>
      </div>

      <div className="table-grid" role="group" aria-label="Times tables">
        {TABLES.map((table) => {
          const active = selected.includes(table)
          return (
            <button
              key={table}
              type="button"
              className={`table-chip${active ? ' is-active' : ''}`}
              aria-pressed={active}
              onClick={() => toggle(table)}
            >
              {table}
              <span aria-hidden="true">×</span>
            </button>
          )
        })}
      </div>

      <div className="picker-actions">
        <button
          type="button"
          className="btn btn-quiet btn-sm"
          onClick={() => onChange([...TABLES])}
          disabled={allSelected}
        >
          Select all 1–12
        </button>
        <button
          type="button"
          className="btn btn-quiet btn-sm"
          onClick={() => onChange([...DEFAULT_TABLES])}
          disabled={
            selected.length === DEFAULT_TABLES.length &&
            DEFAULT_TABLES.every((table) => selected.includes(table))
          }
        >
          Starter set 2, 5, 10
        </button>
        <span className="picker-hint">
          {selected.length === 1
            ? 'One table selected'
            : `${selected.length} tables selected`}
        </span>
      </div>
    </section>
  )
}
