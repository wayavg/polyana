import React from 'react'

function CatalogChip({ children, pressed, onClick }) {
  return <button type="button" className="catalog-chip" aria-pressed={pressed} onClick={onClick}>
    <span>{children}</span>
    <span className="catalog-chip__hanger" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" focusable="false">
        <path d="M8.9 6.1a3.1 3.1 0 1 1 5 2.45C13 9.2 12 9.6 12 11v.7m0 0 9 5.18c1.15.67.68 2.4-.65 2.4H3.65c-1.33 0-1.8-1.73-.65-2.4l9-5.18Z"
          stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  </button>
}

export function CatalogChipGroup({ label, allLabel, items, value, onChange, format = item => item }) {
  return <div className="catalog-chip-group" role="group" aria-label={label}>
    <CatalogChip pressed={!value} onClick={() => onChange('')}>{allLabel}</CatalogChip>
    {items.map(item => <CatalogChip key={item} pressed={value === item}
      onClick={() => onChange(item)}>{format(item)}</CatalogChip>)}
  </div>
}
