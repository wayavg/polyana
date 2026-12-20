import React, { useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import { useSearchParams } from 'react-router'
import T_ExhibitionLayout, { Intro } from '../templates/T_ExhibitionLayout.jsx'
import A_FilterResetButton from '../atoms/A_FilterResetButton.jsx'
import { CatalogChipGroup } from '../molecules/M_FilterChipGroups.jsx'
import M_EmptyState from '../molecules/M_EmptyState.jsx'
import { paths } from '../router/paths.js'
import M_EditorialArt from '../molecules/M_EditorialArt.jsx'
import O_MobileCatalogFilters from '../organisms/O_MobileCatalogFilters.jsx'
import O_HomeFooter from '../organisms/O_HomeFooter.jsx'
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
  const desktopToolbarRef = useRef(null)
  useLayoutEffect(() => {
    const toolbar = desktopToolbarRef.current
    const layout = toolbar?.closest('.folio--catalog')
    if (!toolbar || !layout) return
    const property = '--catalog-toolbar-block-size'
    const reserveToolbar = () => {
      const bottom = toolbar.getBoundingClientRect().bottom
      layout.style.setProperty(property, Math.ceil(bottom) + 'px')
    }
    reserveToolbar()
    const observer = new ResizeObserver(reserveToolbar)
    observer.observe(toolbar)
    window.addEventListener('resize', reserveToolbar)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', reserveToolbar)
      layout.style.removeProperty(property)
    }
  }, [mobile])
  // The public catalogue filters by kind and artist only. Old year links
  // still open, without applying an invisible restriction.
  const activeParams = new URLSearchParams(params)
  activeParams.delete('year')
  const results = filterCatalogArtworks(ARTWORKS, activeParams)
  const { placements, mobileNotes, trackCount, inkColumns } = buildCatalogTrack(results)
  const hasFilters = ['author', 'kind'].some(key => activeParams.get(key))
  const set = (key, value) => {
    if ((params.get(key) || '') === value) return
    const p = new URLSearchParams(activeParams)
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
  const mobileKind = kind ? (kind.toLocaleLowerCase('ru').trim() === 'металл' ? 'Металл' : getArtworkKind({ category: kind })) : ''
  const toolbar = mobile ? <O_MobileCatalogFilters
    kind={mobileKind} author={author}
    kinds={includeActiveOption('kind', mobileKindOptions, mobileKind)}
    authors={includeActiveOption('author', options.author, author)}
    hasFilters={hasFilters} onChange={set} onReset={reset} />
    : <div ref={desktopToolbarRef} className="catalog-toolbar" role="region" aria-label="Фильтры каталога работ">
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
    <T_ExhibitionLayout mobileFooter={mobile} horizontal wheelAcrossLayout catalogHandwriting title="Работы" className={results.length ? 'folio--catalog' : 'folio--catalog folio--catalog-empty'} resetKey={params.toString()}
      style={{ '--catalog-content-tracks': trackCount }} toolbar={toolbar}>
      {results.length > 0 && <Intro kicker="Каталог произведений" title="работы">
        <div className="folio-count"><span role="status">Работ: {results.length} из {ARTWORKS.length}</span></div>
      </Intro>}
      {results.map((w, index) => <M_EditorialArt key={w.slug} artwork={w} index={index} total={results.length}
        showPrice style={placements[index]} catalogNote={mobileNotes[index]}
        captionFollowsImage={!mobile && Boolean(placements[index]['--catalog-image-align'])} />)}
      <O_CatalogInk columns={inkColumns} />
      {!results.length && <M_EmptyState title="Работ не найдено" to={paths.works} action="Показать все работы">
        Попробуйте выбрать другой вид работы или художника.
      </M_EmptyState>}
      {!mobile && <O_HomeFooter />}
    </T_ExhibitionLayout>

  </>
}
