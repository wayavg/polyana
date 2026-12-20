import React, { useLayoutEffect, useRef } from 'react'
import A_FilterResetButton from '../atoms/A_FilterResetButton.jsx'
import '../../stylesheets/mobile-catalog-filters.css'

const formatKind = kind => kind === 'Живопись' ? 'Картины' : kind
const firstResult = toolbar => toolbar?.closest('.folio--catalog')?.querySelector('.folio-art, .empty-state')

function CatalogSelect({ label, allLabel, items, value, onChange, format = item => item }) {
  // A stale deep link still identifies its selection, even if its option
  // is no longer available in the catalogue. It can always be reset.
  const choices = value && !items.includes(value) ? [value, ...items] : items
  return <div className="mobile-catalog-filters__field">
    <select aria-label={label} value={value}
      onChange={event => onChange(event.currentTarget.value)}>
      <option value="">{allLabel}</option>
      {choices.map(item => <option key={item} value={item}>{format(item)}</option>)}
    </select>
    <svg className="mobile-catalog-filters__chevron" aria-hidden="true" focusable="false"
      width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M3 6l5 5 5-5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  </div>
}

export default function O_MobileCatalogFilters({ kind, author, kinds, authors, hasFilters, onChange, onReset }) {
  const toolbarRef = useRef(null)
  const returnToResults = useRef(false)

  const rememberScroll = () => {
    const toolbar = toolbarRef.current
    const leading = firstResult(toolbar)
    returnToResults.current = Boolean(leading &&
      leading.getBoundingClientRect().top < toolbar.getBoundingClientRect().bottom - 12)
  }
  const change = (key, previous, next) => {
    if (previous === next) return
    rememberScroll()
    onChange(key, next)
  }
  const reset = (event) => {
    if (!hasFilters) return
    rememberScroll()
    if (event.detail === 0) toolbarRef.current?.querySelector('select')?.focus({ preventScroll: true })
    onReset()
  }

  useLayoutEffect(() => {
    if (!returnToResults.current) return
    returnToResults.current = false
    const toolbar = toolbarRef.current
    const leading = firstResult(toolbar)
    if (!leading) return
    // Do not move the document for a filter chosen near the top. Deep in
    // the catalogue, bring the new first result below the fixed toolbar.
    const dest = window.scrollY + leading.getBoundingClientRect().top - toolbar.getBoundingClientRect().bottom - 16
    window.scrollTo(0, Math.max(0, dest))
  }, [kind, author])

  return <div ref={toolbarRef} className="mobile-catalog-filters" role="group" aria-label="Фильтры каталога">
    <CatalogSelect label="Вид работы и материал" allLabel="Все виды" items={kinds} value={kind}
      onChange={value => change('kind', kind, value)} format={formatKind} />
    <CatalogSelect label="Художник" allLabel="Все художники" items={authors} value={author}
      onChange={value => change('author', author, value)} />
    {hasFilters && <A_FilterResetButton className="mobile-catalog-filters__reset" onClick={reset} />}
  </div>
}
