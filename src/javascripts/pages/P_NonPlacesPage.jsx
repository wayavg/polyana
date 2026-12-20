import React, { useState } from 'react'
import T_ExhibitionLayout from '../templates/T_ExhibitionLayout.jsx'
import A_Typography from '../atoms/A_Typography.jsx'
import A_EditorialLink from '../atoms/A_EditorialLink.jsx'
import M_EventCard from '../molecules/M_EventCard.jsx'
import M_ArtworkCard from '../molecules/M_ArtworkCard.jsx'
import O_HomeFooter from '../organisms/O_HomeFooter.jsx'
import O_PurchaseDialog from '../organisms/O_PurchaseDialog.jsx'
import { programmeLabel } from '../data/programme.js'
import { SPACE } from '../data/space.js'
import formatRussianText from '../utils/formatRussianText.js'
import { ARTWORKS } from '../data/artworks.js'
import { paths } from '../router/paths.js'
import hall from '../../assets/images/non-places-hall.webp'
import fragment from '../../assets/images/non-places-fragment.webp'
import passage from '../../assets/images/non-places-passage.webp'
import curator from '../../assets/images/team-portraits/alexandra-zaitseva.webp'
import '../../stylesheets/event-edition.css'

const featured = ['light', 'the-room', 'movement', 'perspective'].map(id => ARTWORKS.find(work => work.id === id)).filter(Boolean)
const stages = [
  ['созерцание', 'В живописи угадываются стены, проёмы и перекрытия, но они не складываются в знакомый интерьер. Взгляд то уходит вглубь, то возвращается к поверхности холста.'],
  ['вовлечение', 'Ткань и детали инсталляции меняют то, как виден зал. Стоит сделать несколько шагов, и знакомые линии и предметы открываются с другой стороны.'],
  ['замедление', 'Видеоарт предлагает задержаться и заметить перемены, которые легко пропустить на ходу. Неопределённость остаётся, но теперь ей можно дать время.']
]
const viewing = ['4–6 февраля', '18:00–21:00', 'часы экспозиции', 'Вход свободный']
const closing = ['7 февраля', '19:00–22:00', 'финисаж', 'Перформанс Анны Гончаровой']
const programme = [
  ['24 января', '19:00', 'вернисаж', 'DJ Yasenovskaya и Saintnuit'],
  ['25 января', '18:00', 'экскурсия', 'С Анной Гончаровой'],
  viewing,
  closing
]
const ink = [
  'знакомый проём, непривычный свет. уже не так ясно, где заканчивается комната.',
  'пустота между знакомыми формами. дать взгляду время освоиться.',
  'прежняя форма уже исчезла. новая ещё не определилась. задержаться на пороге чуть дольше.',
  'следы от креплений, ткань, пустые углы. пространство тоже участвует в выставке.',
  'приблизиться, чтобы увидеть поверхность. отойти, чтобы увидеть её в пространстве.',
  'прошлое остаётся в следах. настоящее не обязательно подводит итог.',
  'один и тот же зал. несколько способов войти в него.',
  'свет проступает за тканью. знакомый зал уже выглядит иначе.'
]

function Head({ children, level = 'h2', as, className = '' }) {
  return <A_Typography system="v2" variant={level} as={as} tone="ink" className={'event-edition__heading ' + className}>{children}</A_Typography>
}
function Copy({ children, className = '', newspaper = false }) {
  return <A_Typography system="v2" variant="body" lang="ru" className={'event-edition__copy ' + className}>{newspaper ? formatRussianText(children) : children}</A_Typography>
}
function Spread({ name, label, index, children }) {
  return <section className={'event-edition__spread spatial-grid event-edition__spread--' + name} aria-labelledby={label}>
    <div className="home-notes event-edition__ink" aria-hidden="true">
      <p data-note-voice={index % 2 ? 'secondary' : 'primary'} data-mobile-edge={index % 2 ? 'left' : 'right'}>{ink[index]}</p>
    </div>
    {children}
  </section>
}
function jumpToSpread(event, target) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0) return
  event.preventDefault()
  const heading = document.getElementById(target)
  if (!heading) return
  const spread = heading.closest('section')
  const rail = heading.closest('.folio-rail')
  heading.focus({ preventScroll: true })
  if (!spread || !rail) return
  if (window.matchMedia('(min-width: 701px)').matches) {
    const offset = spread.getBoundingClientRect().left - rail.getBoundingClientRect().left
    rail.scrollTo({ left: rail.scrollLeft + offset, behavior: 'instant' })
  } else {
    spread.scrollIntoView({ behavior: 'instant', block: 'start' })
  }
}
function Jump({ target, children }) {
  return <A_EditorialLink href={'#' + target} onClick={event => jumpToSpread(event, target)}>{children}</A_EditorialLink>
}
function Title({ id, children }) {
  return <div id={id} className="event-edition__section-title" tabIndex={-1}><Head>{children}</Head></div>
}
function Photo({ src, alt, label, className = '' }) {
  return <figure className={'event-edition__photo ' + className}>
    <img src={src} alt={alt} loading="lazy" decoding="async" />
    {label && <figcaption>{label}</figcaption>}
  </figure>
}

export default function P_NonPlacesPage({ exhibition }) {
  const [selected, setSelected] = useState(null)
  const artistPath = paths.artist(exhibition.artistId)
  const artworkCards = (works, start) => works.map((work, i) =>
    <M_ArtworkCard key={work.id} className={'event-edition__work event-edition__work--' + (i + start)} artwork={work}
      artworkHref={paths.artwork(work.id)} onPurchase={setSelected} />)

  return <>
    <T_ExhibitionLayout title={exhibition.title} horizontal wheelAcrossLayout showTopline={false} className="folio--event-edition">
      <Spread name="hero" label="non-places-title" index={0}>
        <M_EventCard event={exhibition} artist={{ name: 'Анна Гончарова' }}
          className="event-edition__hero-card" statusLabel={programmeLabel(exhibition)} headingAs="h1" headingId="non-places-title"
          linkLabel="NON-PLACES: перейти к разделу «о выставке»" onClick={event => jumpToSpread(event, 'non-places-about')} />
        <header className="event-edition__intro">
          <Head>посещение</Head>
          <Copy>{SPACE.city},<br />{SPACE.address}</Copy>
          <dl className="event-edition__visit">
            {[viewing, closing].map(([date, time, label]) => <div key={label}>
              <dt className="event-edition__small">{label}</dt>
              <dd><Copy>{date}, {time}</Copy></dd>
            </div>)}
          </dl>
          <div className="event-edition__actions">
            <Jump target="non-places-works">смотреть произведения</Jump>
            <Jump target="non-places-programme">к программе</Jump>
          </div>
        </header>
      </Spread>

      <Spread name="about" label="non-places-about" index={2}>
        <div className="event-edition__about-content">
          <div className="event-edition__about-intro">
            <Title id="non-places-about">о выставке</Title>
            <Copy className="event-edition__lead" newspaper>NON-PLACES — выставка о переходе. Прежние формы уже исчезли, а новые ещё не сложились.</Copy>
          </div>
          <div className="event-edition__about-stages">
            {stages.map(([title, description]) => <div key={title} className="event-edition__stage">
              <Head level="h3">{title}</Head><Copy newspaper>{description}</Copy>
            </div>)}
          </div>
        </div>
      </Spread>

      <Spread name="people" label="non-places-people" index={4}>
        <Title id="non-places-people">участники</Title>
        <div className="event-edition__person event-edition__person--artist">
          <p className="event-edition__small">художница</p>
          <Head level="h3">Анна Гончарова</Head>
          <Copy>Автор выставки и представленных произведений. В проекте соединяются живопись, инсталляции и видеоарт.</Copy>
          <A_EditorialLink to={artistPath}>к художнице</A_EditorialLink>
        </div>
        <Photo className="event-edition__portrait" src={curator} alt="Александра Зайцева" />
        <div className="event-edition__person event-edition__person--curator">
          <p className="event-edition__small">куратор</p>
          <Head level="h3">Александра Зайцева</Head>
          <Copy>Куратор выставки и автор оригинального кураторского текста NON-PLACES.</Copy>
        </div>
      </Spread>

      <Spread name="essay" label="non-places-essay" index={5}>
        <Title id="non-places-essay">кураторский взгляд</Title>
        <div className="event-edition__essay-text">
          <Copy newspaper>В центре выставки — опыт порога. Привычные формы уже исчезли, а новые ещё не сложились. От прошлого остаются следы, но они не подсказывают, что будет дальше.</Copy>
          <Copy newspaper>Абстрактные формы и архитектурные мотивы дают этому состоянию очертания. Затем в работу включаются материальные следы: они напоминают о незавершённых действиях, потерях и находках.</Copy>
          <Copy newspaper>Выставка не предлагает выхода из неопределённости. В финале она замедляет взгляд и возвращает внимание к тому, что происходит сейчас.</Copy>
          <A_EditorialLink href="https://t.me/b12b12b12b12b12/603" target="_blank" rel="noopener noreferrer">читать авторский текст</A_EditorialLink>
        </div>
      </Spread>

      <Spread name="works" label="non-places-works" index={1}>
        <Title id="non-places-works">избранные произведения</Title>
        {artworkCards(featured.slice(0, 2), 1)}
      </Spread>
      <Spread name="works-next" label="non-places-works" index={1}>
        {artworkCards(featured.slice(2), 3)}
      </Spread>

      <Spread name="photos" label="non-places-photos" index={3}>
        <Title id="non-places-photos">экспозиция</Title>
        {/* Exhibition photographs: tiktinerr. */}
        <Photo className="event-edition__hall" src={hall} alt="Зал с экраном и свисающими полосами ткани" />
        <Photo className="event-edition__fragment" src={fragment} alt="Работы на стене за полосами ткани" />
      </Spread>

      <Spread name="photos-next" label="non-places-photos" index={7}>
        <Photo className="event-edition__passage" src={passage} alt="Проём со светом в пространстве выставки" />
      </Spread>

      <Spread name="programme" label="non-places-programme" index={6}>
        <Title id="non-places-programme">программа</Title>
        <ul className="event-edition__programme">
          {programme.map(([date, time, title, detail]) => <li key={date}>
            <p>{date}<br /><span className="event-edition__small">{time}</span></p>
            <div><Head level="h3">{title}</Head><p className="event-edition__small">{detail}</p></div>
          </li>)}
        </ul>
        <div className="event-edition__venue">
          <p className="event-edition__small">место проведения</p>
          <Copy>{SPACE.city},<br />{SPACE.address}</Copy>
          <A_EditorialLink to={paths.events}>все выставки</A_EditorialLink>
        </div>
      </Spread>
      <O_HomeFooter />
    </T_ExhibitionLayout>
    <O_PurchaseDialog artwork={selected} isOpen={Boolean(selected)} onClose={() => setSelected(null)} />
  </>
}
