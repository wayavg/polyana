import React, { useCallback, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import T_ExhibitionLayout from '../templates/T_ExhibitionLayout.jsx'
import A_Typography from '../atoms/A_Typography.jsx'
import A_CTAButton from '../atoms/A_CTAButton.jsx'
import A_WalkingPictogram from '../atoms/A_WalkingPictogram.jsx'
import M_ArtworkCard from '../molecules/M_ArtworkCard.jsx'
import { formatArtworkPrice } from '../molecules/M_PriceDisplay.jsx'
import O_HomeFooter from '../organisms/O_HomeFooter.jsx'
import O_PurchaseDialog from '../organisms/O_PurchaseDialog.jsx'
import { ARTISTS } from '../data/artists.js'
import { PROGRAMME } from '../data/programme.js'
import { paths } from '../router/paths.js'
import { formatArtistDescription } from '../utils/formatRussianText.js'
import '../../stylesheets/work-edition.css'

function Paragraphs({ text }) {
  const parts = Array.isArray(text) ? text : String(text || '').split(/\n+/)
  return parts.filter(Boolean).map((part, i) => <A_Typography key={i} system="v2" variant="body" className="work-edition__body">
    {formatArtistDescription(part)}
  </A_Typography>)
}

function PaperHeading({ children, level = 'h2', className = '', ...props }) {
  return <A_Typography system="v2" variant={level} tone="ink" className={'work-edition__heading ' + className} {...props}>
    {children}
  </A_Typography>
}

function PageLink({ to, children }) {
  return <Link className="work-edition__link" to={to}>{children} <A_WalkingPictogram /></Link>
}

// These are editorial marginalia in the voice of the site, not artist quotations.
// T_ExhibitionLayout runs one shared vertical parallax clock for all ink layers.
const MARGINS = [
  ['сначала посмотреть на работу целиком.', 'подойти ближе, отступить на шаг.'],
  ['у каждого свой почерк.', 'вместе они складываются в общий автограф.']
]
function MarginNote({ spread = 0 }) {
  return <div className="home-notes work-edition__ink" aria-hidden="true">
    <p>{MARGINS[spread].map(line => <span key={line}>{line}</span>)}</p>
  </div>
}

function WorkPlate({ work, alt }) {
  const dialog = useRef(null)
  const open = () => { if (dialog.current && !dialog.current.open) dialog.current.showModal() }
  if (!work.image) return null
  return <figure className="work-edition__plate">
    <button className="work-edition__enlarge" type="button" aria-label={'Увеличить изображение: ' + work.title} onClick={open}>
      <img className="work-edition__original" src={work.image} alt={alt} fetchPriority="high" decoding="async" />
      <span className="work-edition__enlarge-label">рассмотреть работу <span aria-hidden="true">＋</span></span>
    </button>
    <dialog ref={dialog} className="work-zoom" aria-label={'Изображение: ' + work.title}
      onClick={event => { if (event.target === event.currentTarget) dialog.current.close() }}>
      <button type="button" onClick={() => dialog.current.close()}>закрыть ×</button>
      <div className="work-zoom__image"><img src={work.image} alt={alt} loading="lazy" decoding="async" /></div>
    </dialog>
  </figure>
}

function WorkLabel({ work, onPurchase }) {
  const rows = [
    ['год', work.year],
    ['материал', work.medium],
    ['размер', work.dimensions],
    ['стоимость', work.priceLabel || formatArtworkPrice(work.price)]
  ].filter(([, value]) => value != null && value !== '')
  return <div className="work-edition__label">
    <dl>{rows.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl>
    <div className="work-edition__purchase">
      <A_CTAButton onClick={() => onPurchase(work)}>уточнить приобретение</A_CTAButton>
      {work.availability && <p>{work.availability}</p>}
    </div>
  </div>
}

function ExhibitionSpread({ event, copy }) {
  return <section className="work-edition__grid work-edition__exhibition" aria-label={'Выставка: ' + event.title}>
    <div className="work-edition__exhibition-copy">
      <p className="work-edition__rubric">{event.type || 'выставка'}</p>
      <PaperHeading>{event.title}</PaperHeading>
      <Paragraphs text={copy || event.description} />
      {(event.dates || event.curator) && <div className="work-edition__details">
        {event.dates && <p>{event.dates}</p>}
        {event.curator && <p>куратор: {event.curator}</p>}
      </div>}
      <PageLink to={paths.event(event.id)}>к выставке</PageLink>
    </div>
    {event.image && <figure className="work-edition__installation">
      <Link to={paths.event(event.id)} aria-label={'Подробнее о выставке «' + event.title + '»'}>
        <img src={event.image} alt={event.imageAlt || ('Выставка «' + event.title + '»')} loading="lazy" decoding="async" />
      </Link>
    </figure>}
    <MarginNote spread={1} />
  </section>
}

export default function P_ArtworkPage({ artwork, relatedArtworks = [] }) {
  const [selected, setSelected] = useState(null)
  const close = useCallback(() => setSelected(null), [])
  const heading = useId()
  const author = ARTISTS.find(item => item.id === artwork.artistId)
  const event = PROGRAMME.find(item => item.id === artwork.eventId)
  const description = artwork.editorial?.description || artwork.description
  const alt = artwork.editorial?.alt || [artwork.title, artwork.artist].filter(Boolean).join(', ')
  const nearby = relatedArtworks.filter(item => item.image).slice(0, 3)

  return <>
    <T_ExhibitionLayout title={[artwork.title, artwork.artist].filter(Boolean).join(' · ')} className="folio--work-edition"
      showTopline={false} resetKey={artwork.id} footer={<O_HomeFooter />}>
      <article className="work-edition" lang="ru" aria-labelledby={heading}>
        <header className={'work-edition__grid work-edition__front' + (artwork.image ? '' : ' work-edition__front--text')}>
          <div className="work-edition__masthead">
            {artwork.artist && <p className="work-edition__author">{author
              ? <Link to={paths.artist(author.id)}>{author.name}</Link> : artwork.artist}</p>}
            <PaperHeading level="h1" id={heading}>{artwork.title}</PaperHeading>
          </div>
          <WorkPlate work={artwork} alt={alt} />
          <WorkLabel work={artwork} onPurchase={setSelected} />
          <MarginNote />
        </header>

        {description && <section className="work-edition__grid work-edition__reading">
          <PaperHeading>о работе</PaperHeading>
          <div className="work-edition__text"><Paragraphs text={description} /></div>
        </section>}

        {event && <ExhibitionSpread event={event} copy={artwork.editorial?.exhibitionText} />}

        {(author || nearby.length > 0) && <section className="work-edition__grid work-edition__practice">
          {author ? <>
            <header className="work-edition__practice-title">
              <p className="work-edition__rubric">об авторе</p>
              <PaperHeading className="work-edition__proper">{author.name}</PaperHeading>
            </header>
            <div className="work-edition__bio">
              <Paragraphs text={author.description} />
              <PageLink to={paths.artist(author.id)}>к художнику</PageLink>
            </div>
          </> : <PaperHeading className="work-edition__practice-title">другие работы</PaperHeading>}
          {nearby.length > 0 && <div className="work-edition__works" aria-label="Другие работы автора">
            {nearby.map(item => <M_ArtworkCard key={item.id} artwork={item}
              artworkHref={paths.artwork(item.id)} onPurchase={setSelected} />)}
          </div>}
        </section>}
        <nav className="work-edition__grid work-edition__exit" aria-label="Дальше по каталогу">
          <PageLink to={paths.works}>все работы</PageLink>
          <PageLink to={paths.artists}>все художники</PageLink>
        </nav>
      </article>
    </T_ExhibitionLayout>
    <O_PurchaseDialog artwork={selected} isOpen={Boolean(selected)} onClose={close} />
  </>
}
