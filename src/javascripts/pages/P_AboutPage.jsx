import React, { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import T_ExhibitionLayout from '../templates/T_ExhibitionLayout.jsx'
import A_Typography from '../atoms/A_Typography.jsx'
import A_WalkingPictogram from '../atoms/A_WalkingPictogram.jsx'
import M_ArtworkCard from '../molecules/M_ArtworkCard.jsx'
import O_HomeFooter from '../organisms/O_HomeFooter.jsx'
import O_PurchaseDialog from '../organisms/O_PurchaseDialog.jsx'
import { paths } from '../router/paths.js'
import { HOME_MEDIA } from '../data/homeMedia.js'
import { ARTISTS } from '../data/artists.js'
import { ARTWORKS } from '../data/artworks.js'
import { EVENTS } from '../data/events.js'
import { SPACE } from '../data/space.js'
import { ABOUT_TIMELINE, ABOUT_TEAM, ABOUT_FILMS, ABOUT_PROJECTS } from '../data/about.js'
import formatRussianText from '../utils/formatRussianText.js'
import '../../stylesheets/about-editorial.css'

const ANCHORS = ['about-history', 'about-practices', 'about-team']
const practices = ['transition', 'vase-left'].flatMap(id => ARTWORKS.filter(work => work.id === id && work.image))
const nonPlaces = EVENTS.find(event => event.id === 'non-places')

function AboutLink({ to, href, children, ...props }) {
  const content = <>{children} <A_WalkingPictogram /></>
  return to
    ? <Link className="about-link" to={to} {...props}>{content}</Link>
    : <a className="about-link" href={href} {...props}>{content}</a>
}

function Ink({ children, placement = '' }) {
  return <div className="home-notes about-ink-layer" aria-hidden="true">
    <p className={'about-ink ' + placement}>{children.map((line, index) => <span key={index}>{line}</span>)}</p>
  </div>
}

function AboutPhoto({ src, alt, width, height, caption, to, eager = false, className = '' }) {
  const img = <img src={src} alt={alt} width={width} height={height} loading={eager ? 'eager' : 'lazy'} decoding="async" />
  return <figure className={'about-photo ' + className}>
    {to ? <Link to={to}>{img}</Link> : img}
    {caption && <figcaption>{formatRussianText(caption)}</figcaption>}
  </figure>
}

// Preferred Russian break points for the narrow editorial columns, including
// browsers that do not ship a Russian hyphenation dictionary.
const aboutHyphenation = Object.fromEntries([
  'ху-дож-ни-ка', 'ху-дож-ни-ки', 'ху-дож-ни-ков', 'ку-ра-то-ров', 'не-за-ви-си-мое',
  'объ-еди-не-ние', 'вы-став-ка', 'вы-став-ки', 'вы-став-ку', 'вы-ста-воч-ные',
  'ус-тра-и-ва-ем', 'сов-ме-стные', 'про-ек-ты', 'встре-ча-ем-ся', 'ис-кус-ства',
  'сен-тяб-ре', 'ини-ци-а-ти-ве', 'Бир-же-вой', 'по-я-ви-лось', 'про-стран-ство',
  'по-ка-зы-вать', 'про-бо-вать', 'фор-ма-ты', 'со-сто-я-лось', 'экс-по-зи-ций',
  'по-след-няя', 'Зем-ля-нич-ная', 'ку-ра-тор-ством', 'прак-ти-ка-ми',
  'со-бра-лись', 'ку-ра-то-ры', 'ор-га-ни-за-то-ры', 'ки-но-по-ка-зы', 'пер-фор-ман-сы',
  'по-э-ти-че-ские', 'сот-руд-ни-че-ство', 'ин-стал-ля-ции', 'не-опре-де-лён-но-сти',
  'по-ка-зы-ва-ют', 'кол-ла-жах', 'жи-во-пи-си', 'ке-ра-ми-кой', 'ке-ра-ми-ке',
  'про-из-ве-де-ния', 'ис-сле-ду-ет', 'вос-со-зда-ли', 'ор-га-ни-за-ции'
].map(word => [word.replaceAll('-', '').toLowerCase(), word.toLowerCase().replaceAll('-', '\u00ad')]))

function AboutBody({ children, className = '' }) {
  const copy = formatRussianText(children).replace(/\p{L}+/gu, word => {
    const marked = aboutHyphenation[word.toLowerCase()]
    return marked ? word[0] + marked.slice(1) : word
  })
  return <A_Typography system="v2" variant="body" className={['about-body', className].filter(Boolean).join(' ')}>
    {copy}
  </A_Typography>
}

function AboutHeading({ title, id }) {
  return <h2 className="about-spread__title" id={id} tabIndex={ANCHORS.includes(id) ? -1 : undefined}>{title}</h2>
}

export default function P_AboutPage() {
  const { hash } = useLocation()
  const [selectedArtwork, setSelectedArtwork] = useState(null)
  const closePurchase = useCallback(() => setSelectedArtwork(null), [])
  useEffect(() => {
    const id = hash.slice(1)
    if (!ANCHORS.includes(id)) return
    const frame = requestAnimationFrame(() => {
      const heading = document.getElementById(id)
      heading?.focus({ preventScroll: true })
      heading?.scrollIntoView({ block: 'start', behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [hash])

  return <T_ExhibitionLayout title="История Поляны" className="folio--about" showTopline={false} footer={<O_HomeFooter />}>
    <div className="about-editorial" lang="ru">
      <section className="about-front-page" aria-labelledby="about-title">
        <header className="about-grid about-hero">
          <h1 className="about-hero__masthead" id="about-title">История Поляны</h1>
          <AboutBody className="about-hero__lead">У каждого художника свой почерк. Выставка даёт этим почеркам место встретиться.</AboutBody>
          <AboutBody className="about-hero__intro">«Поляна» — независимое объединение художников и кураторов из Санкт-Петербурга. Мы устраиваем выставки, делаем совместные проекты и встречаемся вокруг искусства.</AboutBody>
          {HOME_MEDIA.brightPhoto && <AboutPhoto className="about-hero__photo" src={HOME_MEDIA.brightPhoto} width={328} height={387}
            alt="Группа участников «Поляны» в зале с яркой инсталляцией" eager />}
          <Ink placement="about-ink--hero">{['здесь встретились', 'почерк к почерку', 'касается другого']}</Ink>
        </header>

        <section className="about-grid about-history" aria-labelledby="about-history">
          <AboutHeading id="about-history" title="Как всё началось" />
          <ol className="about-history__timeline">
            {ABOUT_TIMELINE.map(({ year, label, text, continuation, event }) => <li
              className={continuation ? 'about-history__entry about-history__entry--continued' : 'about-history__entry'} key={year}>
              <div className="about-history__story">
                <h3>{label}</h3>
                <AboutBody className="about-history__copy">{text}</AboutBody>
                <time className="about-label" dateTime={year}>{year}</time>
              </div>
              {continuation && <div className="about-history__continuation">
                <AboutBody>{continuation}</AboutBody>
                {event && <AboutLink to={paths.event(event)}>о «Земляничной поляне»</AboutLink>}
              </div>}
            </li>)}
          </ol>
          <Ink placement="about-ink--history">{['оставить след', 'здесь встретились']}</Ink>
        </section>
      </section>

      <section className="about-grid about-spread about-practices" aria-labelledby="about-practices">
        <div className="spatial-grid about-practices__composition">
          <AboutHeading id="about-practices" title="Художественные практики" />
          <div className="about-practices__copy">
            <h3>Свой способ работать</h3>
            <AboutBody>Илья Шалашов работает с металлом и графикой, Полина Уварова — с керамикой и рисунком. Антон Шульгин использует растения и их фрагменты в коллажах и живописи. На общей выставке эти практики соседствуют, но не становятся единым стилем.</AboutBody>
            <AboutLink to={paths.artists}>познакомиться с художниками</AboutLink>
          </div>
          {practices.map(work => <M_ArtworkCard key={work.id} artwork={work} artworkHref={paths.artwork(work.id)}
            onPurchase={setSelectedArtwork}
            className={work.id === 'transition'
              ? 'home-artwork about-practices__artwork--transition'
              : 'home-works__card about-practices__artwork--vase'} />)}
        </div>
        <div className="about-practices__case about-grid">
          <div className="about-practices__case-title"><p className="about-label">Выставка-диалог</p><h3>«Альбом»</h3></div>
          <AboutBody className="about-practices__case-copy">Полина Уварова и Дарья Иукканен обратились к гербарию северной флоры. В керамике они воссоздали гербарные листы, а в металле передали формы засушенных растений. Выставку курировала Александра Зайцева.</AboutBody>
          <div className="about-practices__case-link"><AboutLink to={paths.event('album')}>о выставке «Альбом»</AboutLink></div>
        </div>
        <Ink placement="about-ink--practices">{['посмотри сбоку', 'почерк к почерку']}</Ink>
        {selectedArtwork && <O_PurchaseDialog artwork={selectedArtwork} isOpen onClose={closePurchase} />}
      </section>

      <section className="about-grid about-spread about-formats" aria-labelledby="about-formats">
        <AboutHeading id="about-formats" title="Не только выставки" />
        <div className="about-formats__stat">
          <span className="about-big-number">22</span>
          <p>события за первый год «Поляны»</p>
        </div>
        <div className="about-formats__copy">
          <AboutBody>Помимо выставок, «Поляна» проводила перформансы, концерты, кинопоказы и поэтические вечера. Среди таких встреч — «Третья сторона бумаги», поэтический вечер Альберта Зинатуллина.</AboutBody>
          <AboutBody>Кинопрограмму вели Анастасия Степанова и Владимир Горбунов.</AboutBody>
        </div>
        <div className="about-formats__programme">
          <h3 className="about-label">Из программы киноклуба</h3>
          <ul>{ABOUT_FILMS.map(({ name, date, datetime }) => <li key={datetime}><time dateTime={datetime}>{date}</time><span>{name}</span></li>)}</ul>
          <AboutLink to={paths.events}>смотреть программу</AboutLink>
        </div>
        <Ink placement="about-ink--formats">{['место для разговора', 'касается другого']}</Ink>
      </section>

      <section className="about-grid about-spread about-team" aria-labelledby="about-team">
        <AboutHeading id="about-team" title="Кто делает Поляну" />
        <AboutBody className="about-team__intro">Выставки, тексты и программу делают художники, кураторы и организаторы. В одних проектах они выставляют свои работы, в других — собирают выставку, редактируют тексты или ведут показы.</AboutBody>
        {HOME_MEDIA.greenPhoto && <AboutPhoto className="about-team__photo" src={HOME_MEDIA.greenPhoto} width={328} height={272}
          alt="Участники объединения рядом с зелёной инсталляцией" caption="Из архива команды «Поляны»" />}
        <p className="about-team__more"><AboutLink to={paths.artists}>авторы и их работы</AboutLink></p>
        <ul className="about-team__roster">
          {ABOUT_TEAM.map(({ name, artist, role, project, portrait }) => <li key={name}>
            {portrait && <img className="about-team__portrait" src={portrait} width={164} height={205}
              alt="" loading="lazy" decoding="async" />}
            <div className="about-team__profile">
              <h3>{artist && ARTISTS.some(person => person.id === artist) ? <Link to={paths.artist(artist)}>{name}</Link> : name}</h3>
              <p className="about-label">{formatRussianText(role)}</p>
              <AboutBody>{project}</AboutBody>
            </div>
          </li>)}
        </ul>
        <Ink placement="about-ink--team">{['здесь встретились', 'место для разговора']}</Ink>
      </section>

      <section className="about-grid about-spread about-projects" aria-labelledby="about-projects">
        <AboutHeading id="about-projects" title="Что мы уже сделали" />
        {nonPlaces?.image && <article className="about-projects__feature about-grid">
          <div className="about-projects__feature-copy">
            <p className="about-label">Персональная выставка · 2026</p>
            <h3>NON-PLACES</h3>
            <AboutBody>Анна Гончарова исследует состояние перехода и неопределённости через живопись, инсталляции и видеоарт. Выставку курировала Александра Зайцева.</AboutBody>
            <AboutLink to={paths.event(nonPlaces.id)}>смотреть выставку</AboutLink>
          </div>
          <AboutPhoto src={nonPlaces.image} width={1365} height={2048} alt={nonPlaces.imageAlt} caption="NON-PLACES · вид экспозиции, 2026" to={paths.event(nonPlaces.id)} />
        </article>}
        <div className="about-projects__archive">
          {ABOUT_PROJECTS.map(({ id, title, label, copy }) => <article key={id}>
            <p className="about-label">{formatRussianText(label)}</p>
            <h3><Link to={paths.event(id)}>{title}</Link></h3>
            <AboutBody>{copy}</AboutBody>
          </article>)}
        </div>
        <div className="about-projects__more"><AboutLink to={paths.events + '?status=past'}>смотреть склад</AboutLink></div>
        <Ink placement="about-ink--projects">{['оставить след', 'посмотри сбоку']}</Ink>
      </section>

      <section className="about-grid about-spread about-contact" aria-labelledby="about-contact">
        <AboutHeading id="about-contact" title="Продолжить разговор" />
        <div className="about-contact__press">
          <h3>Для прессы</h3>
          <AboutBody>Напишите команде, если нужны сведения о выставке, материалы для публикации или контакты участника проекта. Если хотите использовать фотографии, уточните у команды, как получить разрешение и указать авторство.</AboutBody>
        </div>
        <div className="about-contact__work">
          <h3>Сотрудничество</h3>
          <AboutBody>Расскажите, что вы хотите сделать вместе с «Поляной», для кого этот проект и в какие сроки вы его задумываете.</AboutBody>
        </div>
        <div className="about-contact__visit">
          <h3>Планируете визит?</h3>
          <AboutBody>Адрес, время и условия посещения смотрите в карточке конкретного события.</AboutBody>
          <AboutLink to={paths.events}>к событиям</AboutLink>
        </div>
        <div className="about-contact__links">
          <AboutLink href={'mailto:' + SPACE.collaborationEmail}>{SPACE.collaborationEmail}</AboutLink>
          <AboutLink href={SPACE.telegramUrl}>анонсы в Telegram</AboutLink>
        </div>
        <Ink placement="about-ink--contact">{['место для разговора', 'почерк к почерку']}</Ink>
      </section>
    </div>
  </T_ExhibitionLayout>
}
