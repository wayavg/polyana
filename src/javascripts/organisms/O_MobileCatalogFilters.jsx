import React, { useLayoutEffect, useRef } from 'react'
import { SwipeChips } from '../molecules/M_FilterChipGroups.jsx'
import A_FilterResetButton from '../atoms/A_FilterResetButton.jsx'
import '../../stylesheets/mobile-catalog-filters.css'

const formatKind = kind => kind === 'Живопись' ? 'Картины' : kind
const firstResult = toolbar => toolbar?.closest('.folio--catalog')?.querySelector('.folio-art, .empty-state')

export default function O_MobileCatalogFilters({ kind, author, year, kinds, authors, years, hasFilters, onChange, onReset }) {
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
  const reset = () => {
    if (!hasFilters) return
    rememberScroll()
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
  }, [kind, author, year])

  return <div ref={toolbarRef} className="mobile-catalog-filters" role="group" aria-label="Фильтры каталога">
    <SwipeChips label="Вид работы и материал" allLabel="Все виды" items={kinds} value={kind}
      onChange={value => change('kind', kind, value)} format={formatKind} />
    <SwipeChips label="Художник" allLabel="Все художники" items={authors} value={author}
      onChange={value => change('author', author, value)} />
    <div className="mobile-catalog-filters__meta">
      <label className="mobile-catalog-filters__year">Год
        <select aria-label="Год" value={year} onChange={event => change('year', year, event.target.value)}>
          <option value="">Все</option>
          {years.map(value => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      {hasFilters && <A_FilterResetButton className="mobile-catalog-filters__reset" onClick={reset} />}
    </div>
  </div>
}
