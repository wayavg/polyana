import React, { useCallback, useId, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import exitPictogram from '../../assets/images/cta-exit.svg'
import T_ExhibitionLayout from '../templates/T_ExhibitionLayout.jsx'
import A_Typography from '../atoms/A_Typography.jsx'
import A_CTAButton from '../atoms/A_CTAButton.jsx'
import A_EditorialLink from '../atoms/A_EditorialLink.jsx'
import M_ArtworkCard from '../molecules/M_ArtworkCard.jsx'
import M_EventCard from '../molecules/M_EventCard.jsx'
import M_EventFooterArtwork from '../molecules/M_EventFooterArtwork.jsx'
import { formatArtworkPrice } from '../molecules/M_PriceDisplay.jsx'
import O_HomeFooter from '../organisms/O_HomeFooter.jsx'
import O_PurchaseDialog from '../organisms/O_PurchaseDialog.jsx'
import { ARTISTS } from '../data/artists.js'
import { ARTWORKS } from '../data/artworks.js'
import { ABOUT_TEAM } from '../data/about.js'
import { PROGRAMME, programmeLabel } from '../data/programme.js'
import { paths } from '../router/paths.js'
import { formatArtistDescription } from '../utils/formatRussianText.js'
import '../../stylesheets/work-edition.css'

function paragraphs(text) {
  return (Array.isArray(text) ? text : String(text || '').split(/\n+/))
    .map(part => part.trim()).filter(Boolean)
}

function Paragraphs({ text }) {
  return paragraphs(text).map((part, i) => <A_Typography key={i} system="v2" variant="body" justified className="work-edition__body">
    {formatArtistDescription(part)}
  </A_Typography>)
}

function PaperHeading({ children, level = 'h2', className = '', ...props }) {
  return <A_Typography system="v2" variant={level} tone="ink" className={'work-edition__heading ' + className} {...props}>
    {children}
  </A_Typography>
}

function PageLink({ to, children }) {
  return <A_EditorialLink className="work-edition__link" to={to}>{children}</A_EditorialLink>
}

// These are editorial marginalia in the voice of the site, not artist quotations.
// T_ExhibitionLayout runs one shared vertical parallax clock for all ink layers.
const MARGINS = [
  ['сначала посмотреть на работу целиком.', 'подойти ближе, отступить на шаг.'],
  ['у каждого свой почерк.', 'вместе они складываются в общий автограф.'],
  ['вблизи замечаешь детали.', 'на расстоянии они складываются в целое.', 'а если задержаться, обнаружится то, что сначала ускользнуло.'],
  ['одна работа ещё перед глазами, а рядом уже другая.', 'соседство меняет то, что замечаешь в каждой.'],
  ['выставка заканчивается, разговор продолжается.', 'можно вернуться к работе через день или через год. и увидеть другое.']
]
function MarginNote({ spread = 0, placement, extra }) {
  const lines = paragraphs(extra)
  return <div className="home-notes work-edition__ink" aria-hidden="true">
    <p>{MARGINS[spread].map(line => <span key={line}>{line}</span>)}</p>
    {lines.length > 0 && <p className="work-edition__ink-extra" data-note-placement={placement}>
      {lines.map(line => <span key={line}>{line}</span>)}
    </p>}
  </div>
}

function footerSuggestion(artwork, related) {
  const visible = new Set([artwork.id, ...related.map(item => item.id)])
  const choices = [
    ARTWORKS.find(item => item.id === 'krasnaya'),
    ARTWORKS.find(item => item.id === 'gorbunov-fabrika-winter'),
    ...ARTWORKS
  ]
  return choices.find(item => item?.image && !visible.has(item.id))
}

// Semantically plain text. The inline runs preserve internal punctuation and
// make the browser's real word widths available without guessing a font.
function WholeWords({ text }) {
  return text.split(/([ \t\r\n]+)/).map((part, index) =>
    part && (index % 2 ? part : <span className="work-edition__word" key={index}>{part}</span>))
}

function fitCopy(copy, lineLimit, floor) {
  copy.style.removeProperty('--ed-fit-size')
  copy.removeAttribute('data-emergency-wrap')
  const style = getComputedStyle(copy)
  const preferred = parseFloat(style.fontSize)
  const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
  // The text stroke paints just beyond the glyph box. Reserve its space too.
  const limit = copy.clientWidth - Math.max(2, Math.ceil(parseFloat(style.webkitTextStrokeWidth) || 0))
  if (limit <= 0) return

  const runs = [...copy.querySelectorAll('.work-edition__word')]
  const widest = () => runs.reduce((max, run) => Math.max(max, run.getBoundingClientRect().width), 0)
  const fits = () => widest() <= limit &&
    Math.round((copy.clientHeight - padding) / parseFloat(getComputedStyle(copy).lineHeight)) <= lineLimit

  if (fits()) return
  const setSize = size => copy.style.setProperty('--ed-fit-size', size + 'px')
  let low = Math.min(floor, preferred)
  let high = Math.min(preferred, Math.max(low, Math.floor(preferred * limit / Math.max(1, widest()))))
  setSize(high)
  if (fits()) return

  setSize(low)
  if (!fits()) {
    // At extreme zoom or for a future, unusually long single token, prefer
    // readable type and no clipping over a forced one-token line.
    if (widest() > limit) copy.setAttribute('data-emergency-wrap', '')
    return
  }

  while (high - low > 1) {
    const size = Math.floor((high + low) / 2)
    setSize(size)
    if (fits()) low = size
    else high = size
  }
  setSize(low)
}

function WorkMasthead({ work, author, heading }) {
  const ref = useRef(null)
  const name = author?.name || work.artist
  const titleLength = [...work.title].length
  const volume = titleLength > 27 ? 'long' : titleLength > 16 ? 'medium' : 'short'

  useLayoutEffect(() => {
    const masthead = ref.current
    const authorLine = masthead.querySelector('.work-edition__author')
    const title = masthead.querySelector('h1')
    let active = true
    let width
    const fit = () => {
      if (!active) return
      width = masthead.getBoundingClientRect().width
      if (authorLine) fitCopy(authorLine, 2, 18)
      fitCopy(title, volume === 'long' ? 4 : 3, 24)
    }
    const observer = new ResizeObserver(() => {
      if (masthead.getBoundingClientRect().width !== width) fit()
    })
    observer.observe(masthead)
    fit()
    document.fonts?.ready.then(fit)
    document.fonts?.addEventListener('loadingdone', fit)
    return () => {
      active = false
      observer.disconnect()
      document.fonts?.removeEventListener('loadingdone', fit)
    }
  }, [name, work.title, volume])

  return <div ref={ref} className="work-edition__masthead" data-title-volume={volume}>
    {name && <p className="work-edition__author">{author
      ? <Link to={paths.artist(author.id)}><WholeWords text={name} /></Link>
      : <WholeWords text={name} />}</p>}
    <PaperHeading level="h1" id={heading}><WholeWords text={work.title} /></PaperHeading>
  </div>
}

function WorkPlate({ work, alt }) {
  const dialog = useRef(null)
  const open = () => { if (dialog.current && !dialog.current.open) dialog.current.showModal() }
  const image = work.detailImage || work.image
  if (!image) return null
  return <figure className="work-edition__plate">
    <button className="work-edition__enlarge" type="button" aria-label={'Увеличить изображение: ' + work.title} onClick={open}>
      <img className="work-edition__original" src={image} alt={alt} fetchPriority="high" decoding="async" />
    </button>
    <dialog ref={dialog} className="work-zoom" aria-label={'Изображение: ' + work.title}
      onClick={event => { if (event.target === event.currentTarget) dialog.current.close() }}>
      <button type="button" className="work-zoom__close" aria-label="Закрыть просмотр" onClick={() => dialog.current.close()}>
        <img src={exitPictogram} alt="" width={82} height={42} />
      </button>
      <div className="work-zoom__image"><img src={image} alt={alt} loading="lazy" decoding="async" /></div>
    </dialog>
  </figure>
}

function WorkLabel({ work, onPurchase }) {
  const rows = [
    ['год', work.year],
    ['материал', work.medium],
    ['размер', work.dimensions],
    ['стоимость', work.catalogOnly ? null : work.priceLabel || formatArtworkPrice(work.price)]
  ].filter(([, value]) => value != null && value !== '')
  return <div className="work-edition__label">
    {rows.length > 0 && <dl>{rows.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl>}
    {!work.catalogOnly && <div className="work-edition__purchase">
      <A_CTAButton onClick={() => onPurchase(work)}>уточнить приобретение</A_CTAButton>
    </div>}
  </div>
}

function ExhibitionSpread({ event, copy, workTitle }) {
  const artist = ARTISTS.find(item => item.id === event.artistId)
  return <section className="work-edition__grid work-edition__exhibition" aria-label={'Выставка: ' + event.title}>
    <div className="work-edition__exhibition-copy">
      <PaperHeading>в составе выставки</PaperHeading>
      <Paragraphs text={copy || ('Работа «' + workTitle + '» вошла в выставку «' + event.title + '».')} />
    </div>
    <div className="work-edition__event">
      <M_EventCard event={event} artist={artist} statusLabel={programmeLabel(event)} />
    </div>
    <MarginNote spread={1} />
  </section>
}

export default function P_ArtworkPage({ artwork, relatedArtworks = [] }) {
  const [selected, setSelected] = useState(null)
  const close = useCallback(() => setSelected(null), [])
  const heading = useId()
  const author = ARTISTS.find(item => item.id === artwork.artistId)
  const teamMember = ABOUT_TEAM.find(person => person.name === artwork.artist || (author && person.artist === author.id))
  const portrait = author?.editorial?.portrait || teamMember?.portrait
  const authorCopy = author?.description || teamMember?.project
  const event = PROGRAMME.find(item => item.id === artwork.eventId)
  const description = paragraphs(artwork.editorial?.description || artwork.description)
  const alt = artwork.editorial?.alt || [artwork.title, artwork.artist].filter(Boolean).join(', ')
  const nearby = relatedArtworks.filter(item => item.image).slice(0, 3)
  const { margins } = artwork.editorial || {}
  const footerWork = footerSuggestion(artwork, nearby)

  return <>
    <T_ExhibitionLayout title={[artwork.title, artwork.artist].filter(Boolean).join(' · ')} className="folio--work-edition"
      showTopline={false} resetKey={artwork.id} parallaxInFooter footer={<O_HomeFooter feature={<>
        <MarginNote spread={4} />
        {footerWork && <M_EventFooterArtwork artworkId={footerWork.id} />}
      </>} />}>
      <article className="work-edition" lang="ru" aria-labelledby={heading}>
        <header className={'work-edition__grid work-edition__front' + (artwork.image ? '' : ' work-edition__front--text')}>
          <div className="work-edition__sidebar">
            <WorkMasthead work={artwork} author={author} heading={heading} />
            <WorkLabel work={artwork} onPurchase={setSelected} />
          </div>
          <WorkPlate work={artwork} alt={alt} />
          <MarginNote placement="opening" extra={margins?.opening} />
        </header>

        {(description.length > 0 || artwork.source) && <section className="work-edition__grid work-edition__reading">
          <PaperHeading>о работе</PaperHeading>
          <div className="work-edition__text">
            <Paragraphs text={description} />
            {artwork.source && <A_EditorialLink className="work-edition__link" href={artwork.source} target="_blank" rel="noopener noreferrer"
              icon={<span aria-hidden="true">↗</span>}>источник: «Поляна» в Telegram</A_EditorialLink>}
          </div>
          <MarginNote spread={2} placement="reading" extra={margins?.reading} />
        </section>}

        {event && <ExhibitionSpread event={event} copy={artwork.editorial?.exhibitionText} workTitle={artwork.title} />}

        {(author || teamMember) && <section className="work-edition__grid work-edition__practice">
          <div className="work-edition__practice-title">
            <PaperHeading className="work-edition__proper">{artwork.artist}</PaperHeading>
            <div className="work-edition__bio">
              <Paragraphs text={authorCopy} />
              {author && <PageLink to={paths.artist(author.id)}>к художнику</PageLink>}
            </div>
          </div>
          {portrait && <figure className="work-edition__portrait">
            <img src={portrait} alt={'Портрет: ' + artwork.artist} loading="lazy" decoding="async" />
          </figure>}
          <MarginNote spread={1} />
        </section>}

        {nearby.length > 0 && <section className="work-edition__grid work-edition__related">
          <PaperHeading>другие работы</PaperHeading>
          <div className="work-edition__works">
            {nearby.map(item => <M_ArtworkCard key={item.id} artwork={item}
              artworkHref={paths.artwork(item.id)} showPrice />)}
          </div>
          <MarginNote spread={3} placement="related" extra={margins?.related} />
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
