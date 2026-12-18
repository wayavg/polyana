import React, { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router'
import T_ExhibitionLayout, { Intro } from '../templates/T_ExhibitionLayout.jsx'
import M_EditorialArt from '../molecules/M_EditorialArt.jsx'
import O_PurchaseDialog from '../organisms/O_PurchaseDialog.jsx'
import { ARTWORKS } from '../data/artworks.js'

const kinds = work => {
  const medium = (work.medium || '').toLowerCase()
  if (/масло|акрил|холст/.test(medium)) return 'Живопись'
  if (/глин|керамик|глазур/.test(medium)) return 'Керамика'
  if (/сталь|скульптур/.test(medium)) return 'Скульптура'
  if (/график/.test(medium)) return 'Графика'
  if (/коллаж/.test(medium)) return 'Коллаж'
  return 'Не указан'
}
const fields = [
  ['author', 'Художник', w => w.artist],
  ['kind', 'Вид работы', kinds],
  ['year', 'Год', w => w.year]
]
export default function P_ArtworksPage() {
  const [params, setParams] = useSearchParams()
  const [selected, setSelected] = useState(null)
  const close = useCallback(() => setSelected(null), [])
  const values = fields.map(([key]) => params.get(key) || '')
  const results = ARTWORKS.filter(w => fields.every(([, , fn], i) => !values[i] || String(fn(w)) === values[i]))
  const set = (key, value) => { const p = new URLSearchParams(params); if (value) p.set(key, value); else p.delete(key); setParams(p, { replace: true }) }
  return <>
    <T_ExhibitionLayout horizontal title="Работы" resetKey={params.toString()}>
      <Intro kicker="Каталог произведений" title="работы" lead="Живопись, графика и объекты художников «Поляны». Выберите, с чего начать.">
        <div className="folio-filters">{fields.map(([key, label, fn], i) => <label key={key}>{label}
          <select aria-label={label} value={values[i]} onChange={e => set(key, e.target.value)}><option value="">Все</option>
            {[...new Set(ARTWORKS.map(fn).filter(Boolean))].sort((a,b) => String(a).localeCompare(String(b),'ru')).map(v => <option key={v}>{v}</option>)}
          </select></label>)}</div>
        <div className="folio-count"><span role="status">Работ: {results.length} из {ARTWORKS.length}</span>
          {values.some(Boolean) && <button type="button" onClick={() => setParams({}, { replace: true })}>сбросить</button>}</div>
      </Intro>
      {results.map((w, index) => <M_EditorialArt key={w.slug} artwork={w} index={index} total={results.length} onPurchase={setSelected} />)}
      {!results.length && <section className="folio-leaf folio-empty"><h2>Работ не найдено</h2><p>Попробуйте другой год, вид работы или художника.</p><button className="folio-link" onClick={() => setParams({}, { replace: true })}>Показать все работы ↗</button></section>}
    </T_ExhibitionLayout>
    <O_PurchaseDialog artwork={selected} isOpen={Boolean(selected)} onClose={close} />
  </>
}
