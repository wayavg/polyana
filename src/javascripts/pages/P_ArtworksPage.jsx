import React, { useCallback, useState, useSyncExternalStore } from 'react'
import { useSearchParams } from 'react-router'
import T_ExhibitionLayout, { Intro } from '../templates/T_ExhibitionLayout.jsx'
import M_EditorialArt from '../molecules/M_EditorialArt.jsx'
import O_PurchaseDialog from '../organisms/O_PurchaseDialog.jsx'
import { ARTWORKS } from '../data/artworks.js'
import { filterCatalogArtworks, getCatalogFilterOptions, getDesktopCatalogKindOptions } from '../data/catalogFilters.js'

const fields = [
  ['author', 'Художник'],
  ['kind', 'Вид работы'],
  ['year', 'Год']
]
const desktopFields = [fields[1], fields[0]]
const options = getCatalogFilterOptions(ARTWORKS)
const desktopKindOptions = getDesktopCatalogKindOptions(ARTWORKS)
const mobileQuery = '(max-width: 700px)'
function listenForMobile(callback) {
  const query = window.matchMedia(mobileQuery)
  query.addEventListener('change', callback)
  return () => query.removeEventListener('change', callback)
}
const isMobileCatalog = () => window.matchMedia(mobileQuery).matches

// Assign size by the selected photographs, not by the work’s position after filtering.
const landscapeWorks = new Set(['light', 'the-room', 'movement', 'perspective', 'distance', 'ilya-portfolio'])
// One continuous grid: [first row, row span, alignment]. The first row is the
// filter strip; a whole track stays empty between adjacent works.
const cadence = [
  [2, 3, 'start'], [3, 3, 'end'], [2, 3, 'start'], [3, 3, 'end'],
  [2, 4, 'center'], [2, 3, 'start'], [3, 3, 'center'], [2, 4, 'end']
]
function buildCatalogTrack(works) {
  let column = 1
  const placements = works.map((work, index) => {
    const [row, rows, align] = cadence[index % cadence.length]
    const span = landscapeWorks.has(work.id) ? 2 : 1
    const style = {
      '--catalog-placement-x': `${column} / span ${span}`,
      '--catalog-placement-y': `${row} / span ${rows}`,
      '--catalog-art-rows': rows,
      '--catalog-art-align': align
    }
    column += span + 1
    return style
  })
  return { placements, trackCount: Math.max(4, column - 2) }
}

export default function P_ArtworksPage() {
  const [params, setParams] = useSearchParams()
  const mobile = useSyncExternalStore(listenForMobile, isMobileCatalog)
  const activeFields = mobile ? fields : desktopFields
  const [selected, setSelected] = useState(null)
  const close = useCallback(() => setSelected(null), [])
  const results = filterCatalogArtworks(ARTWORKS, params)
  const { placements, trackCount } = buildCatalogTrack(results)
  const hasFilters = fields.some(([key]) => params.get(key))
  const set = (key, value) => { const p = new URLSearchParams(params); if (value) p.set(key, value); else p.delete(key); setParams(p, { replace: true }) }
  const reset = () => {
    const p = new URLSearchParams(params)
    fields.forEach(([key]) => p.delete(key))
    setParams(p, { replace: true })
  }
  return <>
    <T_ExhibitionLayout horizontal title="Работы" className="folio--catalog" resetKey={params.toString()} style={{ '--catalog-track-count': trackCount }}>
      <Intro kicker="Каталог произведений" title="работы" lead="Живопись, графика и объекты художников «Поляны». Выберите, с чего начать.">
        <div className="folio-filters" role="group" aria-label="Фильтры каталога">{activeFields.map(([key, label]) => {
          const value = params.get(key) || ''
          const desktopKind = !mobile && key === 'kind'
          const choices = desktopKind ? desktopKindOptions : options[key]
          // Keep the actual active choice visible after a resize or on old shared URLs.
          const legacyValue = value && !choices.includes(value) && filterCatalogArtworks(ARTWORKS, { [key]: value }).length > 0
          const labelFor = v => desktopKind && v === 'Живопись' ? 'Картины' : v
          return <label key={key} className={'catalog-filter--' + key}>{label}
            <select aria-label={label} value={value} onChange={e => set(key, e.target.value)}><option value="">Все</option>
              {legacyValue && <option value={value}>{labelFor(value)}</option>}
              {choices.map(v => <option key={v} value={v}>{labelFor(v)}</option>)}
            </select></label>
        })}</div>
        <div className="folio-count"><span role="status">Работ: {results.length} из {ARTWORKS.length}</span>
          {hasFilters && <button type="button" onClick={reset}>сбросить</button>}</div>
      </Intro>
      {results.map((w, index) => <M_EditorialArt key={w.slug} artwork={w} index={index} total={results.length}
        onPurchase={setSelected} style={placements[index]} />)}
      {!results.length && <section className="folio-leaf folio-empty"><h2>Работ не найдено</h2>
        <p><span className="catalog-empty__mobile">Попробуйте другой год, вид работы или художника.</span>
          <span className="catalog-empty__desktop">Попробуйте выбрать другой вид работы или художника.</span></p>
        <button className="folio-link" onClick={reset}>Показать все работы ↗</button></section>}
    </T_ExhibitionLayout>
    <O_PurchaseDialog artwork={selected} isOpen={Boolean(selected)} onClose={close} />
  </>
}
