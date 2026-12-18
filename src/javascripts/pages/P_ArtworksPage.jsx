import React, { useCallback, useState, useSyncExternalStore } from 'react'
import { useSearchParams } from 'react-router'
import T_ExhibitionLayout, { Intro } from '../templates/T_ExhibitionLayout.jsx'
import A_FilterResetButton from '../atoms/A_FilterResetButton.jsx'
import M_EditorialArt from '../molecules/M_EditorialArt.jsx'
import O_PurchaseDialog from '../organisms/O_PurchaseDialog.jsx'
import O_MobileCatalogFilters from '../organisms/O_MobileCatalogFilters.jsx'
import O_CatalogInk, { findCatalogInkColumns } from '../organisms/O_CatalogInk.jsx'
import { ARTWORKS } from '../data/artworks.js'
import { filterCatalogArtworks, getCatalogFilterOptions, getDesktopCatalogKindOptions, getArtworkKind } from '../data/catalogFilters.js'

const fields = ['author', 'kind', 'year']
const options = getCatalogFilterOptions(ARTWORKS)
const desktopKinds = getDesktopCatalogKindOptions(ARTWORKS)
const primaryKinds = ['Живопись', 'Коллаж', 'Металл']
const desktopKindOptions = [
  ...primaryKinds.filter(kind => desktopKinds.includes(kind)),
  ...desktopKinds.filter(kind => !primaryKinds.includes(kind))
]
const mobileKindOptions = [...new Set([...desktopKindOptions, ...options.kind])]

function includeActiveOption(key, choices, value) {
  // Resizing and old deep links must not silently clear an existing filter.
  return value && !choices.includes(value) && filterCatalogArtworks(ARTWORKS, { [key]: value }).length
    ? [value, ...choices]
    : choices
}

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

function CatalogChipGroup({ label, allLabel, items, value, onChange, format = item => item }) {
  return <div className="catalog-chip-group" role="group" aria-label={label}>
    <CatalogChip pressed={!value} onClick={() => onChange('')}>{allLabel}</CatalogChip>
    {items.map(item => <CatalogChip key={item} pressed={value === item}
      onClick={() => onChange(item)}>{format(item)}</CatalogChip>)}
  </div>
}
const mobileQuery = '(max-width: 700px)'
function listenForMobile(callback) {
  const query = window.matchMedia(mobileQuery)
  query.addEventListener('change', callback)
  return () => query.removeEventListener('change', callback)
}
const isMobileCatalog = () => window.matchMedia(mobileQuery).matches

// Assign size by the selected photographs, not by the work’s position after filtering.
const landscapeWorks = new Set(['light', 'the-room', 'movement', 'perspective', 'distance', 'ilya-portfolio',
  'gorbunov-fabrika-road', 'gorbunov-fabrika-winter', 'anima'])
// Collapse only the empty track within each authored pair. The two sides
// follow opposing diagonals; filtering never pairs unrelated neighbors.
const diptychs = new Map([
  ['vase-left', { next: 'the-room', left: [2, 3, 'start'], right: [3, 3, 'end'] }],
  ['distance', { next: 'vase', left: [3, 3, 'end'], right: [2, 3, 'start'] }]
])
// One continuous grid: [first row, row span, alignment]. The first row is the
// filter strip; the default is a whole empty track between works or pairs.
const cadence = [
  [2, 3, 'start'], [3, 3, 'end'], [2, 3, 'start'], [3, 3, 'end'],
  [2, 4, 'center'], [2, 3, 'start'], [3, 3, 'center'], [2, 4, 'end']
]
function buildCatalogTrack(works) {
  let column = 1
  const mobileNotes = []
  const footprints = []
  const placements = works.map((work, index) => {
    const candidate = diptychs.get(work.id)
    const startsPair = !!candidate && candidate.next === works[index + 1]?.id
    const previous = diptychs.get(works[index - 1]?.id)
    const pairPlacement = startsPair ? candidate.left : previous?.next === work.id ? previous.right : null
    const [row, rows, align] = pairPlacement || cadence[index % cadence.length]
    const span = landscapeWorks.has(work.id) ? 2 : 1
    const style = {
      '--catalog-placement-x': `${column} / span ${span}`,
      '--catalog-placement-y': `${row} / span ${rows}`,
      '--catalog-art-rows': rows,
      '--catalog-art-align': align,
      '--catalog-image-align': startsPair ? 'flex-end' : undefined
    }
    footprints.push({ id: work.id, column, span, row, rows })
    mobileNotes.push(index % 2 === 0 ? { ordinal: index / 2 } : null)
    column += span + (startsPair ? 0 : 1)
    return style
  })
  const trackCount = Math.max(4, column - 2)
  return { placements, mobileNotes, trackCount, inkColumns: findCatalogInkColumns(footprints, trackCount) }
}

export default function P_ArtworksPage() {
  const [params, setParams] = useSearchParams()
  const mobile = useSyncExternalStore(listenForMobile, isMobileCatalog)
  const [selected, setSelected] = useState(null)
  const close = useCallback(() => setSelected(null), [])
  const results = filterCatalogArtworks(ARTWORKS, params)
  const { placements, mobileNotes, trackCount, inkColumns } = buildCatalogTrack(results)
  const hasFilters = fields.some(key => params.get(key))
  const set = (key, value) => {
    if ((params.get(key) || '') === value) return
    const p = new URLSearchParams(params)
    if (value) p.set(key, value)
    else p.delete(key)
    setParams(p, { replace: true })
  }
  const reset = () => {
    const p = new URLSearchParams(params)
    fields.forEach(key => p.delete(key))
    setParams(p, { replace: true })
  }
  const kind = params.get('kind') || ''
  const author = params.get('author') || ''
  const revealChip = ({ currentTarget, target }) => {
    if (!target.matches('.catalog-chip') || currentTarget.scrollWidth <= currentTarget.clientWidth) return
    const chip = target.getBoundingClientRect()
    const rail = currentTarget.getBoundingClientRect()
    const edge = 5 // Room for the button's keyboard focus ring.
    const delta = Math.min(0, chip.left - rail.left - edge) || Math.max(0, chip.right - rail.right + edge)
    if (delta) currentTarget.scrollLeft += delta
  }
  const mobileKind = kind ? (kind.toLocaleLowerCase('ru').trim() === 'металл' ? 'Металл' : getArtworkKind({ category: kind })) : ''
  const year = params.get('year') || ''
  const toolbar = mobile ? <O_MobileCatalogFilters
    kind={mobileKind} author={author} year={year}
    kinds={includeActiveOption('kind', mobileKindOptions, mobileKind)}
    authors={includeActiveOption('author', options.author, author)}
    years={includeActiveOption('year', options.year, year)}
    hasFilters={hasFilters} onChange={set} onReset={reset} />
    : <div className="catalog-toolbar" onFocus={revealChip}>
    <div className="catalog-filters-desktop">
      <CatalogChipGroup label="Вид работы" allLabel="Все"
        items={includeActiveOption('kind', desktopKindOptions, kind)} value={kind}
        onChange={value => set('kind', value)}
        format={value => value === 'Живопись' ? 'Картины' : value} />
      <CatalogChipGroup label="Художник" allLabel="Все художники"
        items={includeActiveOption('author', options.author, author)} value={author}
        onChange={value => set('author', value)} />
      {hasFilters && <A_FilterResetButton className="catalog-chip catalog-chip--reset" onClick={reset} />}
    </div>
  </div>
  return <>
    <T_ExhibitionLayout horizontal wheelAcrossLayout catalogHandwriting title="Работы" className="folio--catalog" resetKey={params.toString()}
      style={{ '--catalog-track-count': trackCount }} toolbar={toolbar}>
      <Intro kicker="Каталог произведений" title="работы" lead="Живопись, графика и объекты художников «Поляны». Выберите, с чего начать.">
        <div className="folio-count"><span role="status">Работ: {results.length} из {ARTWORKS.length}</span></div>
      </Intro>
      {results.map((w, index) => <M_EditorialArt key={w.slug} artwork={w} index={index} total={results.length}
        onPurchase={setSelected} style={placements[index]} catalogNote={mobileNotes[index]}
        captionFollowsImage={!mobile && Boolean(placements[index]['--catalog-image-align'])} />)}
      <O_CatalogInk columns={inkColumns} />
      {!results.length && <section className="folio-leaf folio-empty"><h2>Работ не найдено</h2>
        <p><span className="catalog-empty__mobile">Попробуйте другой год, вид работы или художника.</span>
          <span className="catalog-empty__desktop">Попробуйте выбрать другой вид работы или художника.</span></p>
        <button className="folio-link" onClick={reset}>Показать все работы ↗</button></section>}
    </T_ExhibitionLayout>
    <O_PurchaseDialog artwork={selected} isOpen={Boolean(selected)} onClose={close} />
  </>
}
