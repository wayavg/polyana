import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import T_ExhibitionLayout, { SectionName, Signpost } from '../templates/T_ExhibitionLayout.jsx'
import M_EditorialArt from '../molecules/M_EditorialArt.jsx'
import A_CTAButton from '../atoms/A_CTAButton.jsx'
import O_PurchaseDialog from '../organisms/O_PurchaseDialog.jsx'
import { formatArtworkPrice } from '../molecules/M_PriceDisplay.jsx'
import { ARTISTS } from '../data/artists.js'
import { PROGRAMME } from '../data/programme.js'
import { paths } from '../router/paths.js'

export default function P_ArtworkPage({ artwork, relatedArtworks = [] }) {
  const [dialogOpen, setDialog] = useState(false), [zoom, setZoom] = useState(false)
  const close = useCallback(() => setDialog(false), [])
  const zoomRef = useRef(null)
  useEffect(() => {
    const dlg = zoomRef.current
    if (zoom && dlg && !dlg.open) dlg.showModal()
  }, [zoom])
  const author = ARTISTS.find(a => a.id === artwork.artistId)
  const e = PROGRAMME.find(p => p.id === artwork.eventId)
  return <>
    <T_ExhibitionLayout title={artwork.title + ' · ' + artwork.artist} section="Работы">
      <header className="doc-hero work-hero"><div className="doc-hero__type"><SectionName>Произведение{artwork.year && ` / ${artwork.year}`}</SectionName>
        <h1 className="work-name">{artwork.title}</h1>
        <p className="doc-lead">{author ? <Link to={paths.artist(author.id)}>{author.name}</Link> : artwork.artist}</p>
        <dl className="folio-facts">{artwork.medium && <div><dt>Материал</dt><dd>{artwork.medium}</dd></div>}
          {artwork.dimensions && <div><dt>Размер</dt><dd>{artwork.isDemo && '≈ '}{artwork.dimensions}</dd></div>}
          <div><dt>Стоимость</dt><dd>{formatArtworkPrice(artwork.price)}</dd></div></dl>
        <A_CTAButton onClick={()=>setDialog(true)}>Уточнить приобретение</A_CTAButton>
        <p className="folio-small">{artwork.availability || 'Наличие и условия приобретения уточняются.'}</p>
      </div>
      <figure className="doc-hero__image"><button type="button" className="zoom-trigger" onClick={()=>setZoom(true)} aria-label={'Увеличить изображение: '+artwork.title}>
        <img src={artwork.image} alt={artwork.title+' — '+artwork.artist}/></button><figcaption>{artwork.title}{artwork.year && ` · ${artwork.year}`} <button type="button" className="plain-button" onClick={()=>setZoom(true)}>увеличить ↗</button></figcaption></figure></header>
      {artwork.description && <section className="doc-section"><div className="doc-label"><SectionName>01 / экспликация</SectionName><h2>о произведении</h2></div>
        <div className="doc-prose"><p>{artwork.description}</p>{artwork.isDemo && <small>Предварительное описание для учебного каталога.</small>}</div></section>}
      {author && <section className="doc-section"><div className="doc-label"><SectionName>Художник</SectionName><h2 className="proper-name">{author.name}</h2></div>
        <div className="doc-prose"><p>{author.description}</p><Signpost to={paths.artist(author.id)}>Страница художника</Signpost></div></section>}
      {e && <section className="doc-section"><div className="doc-label"><SectionName>Из выставки</SectionName><h2>{e.title}</h2></div>
        <div className="doc-prose"><p>{e.description}</p><p className="folio-small">{e.dates} · куратор {e.curator}</p><Signpost to={paths.event(e.id)}>Посмотреть выставку</Signpost></div></section>}
      {relatedArtworks.length > 0 && <section className="doc-section"><div className="doc-label"><SectionName>Рядом по каталогу</SectionName><h2>другие работы</h2></div>
        <div className="doc-art-grid">{relatedArtworks.map((w,i) => <M_EditorialArt key={w.id} index={i} total={relatedArtworks.length} inRail={false} artwork={w}/>)}</div></section>}
      <nav className="doc-end"><Signpost to={paths.works}>Все работы</Signpost><Signpost to={paths.artists}>Все художники</Signpost></nav>
    </T_ExhibitionLayout>
    <O_PurchaseDialog artwork={artwork} isOpen={dialogOpen} onClose={close}/>
    {zoom && <dialog ref={zoomRef} className="work-zoom" aria-label={'Изображение: '+artwork.title} onClose={()=>setZoom(false)}
      onClick={ev=>{ if(ev.target===ev.currentTarget) zoomRef.current.close() }}>
      <button type="button" onClick={()=>zoomRef.current.close()}>Закрыть ×</button>
      <div className="work-zoom__image"><img src={artwork.image} alt={artwork.title+' — '+artwork.artist}/></div>
    </dialog>}
  </>
}
