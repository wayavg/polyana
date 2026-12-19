import React, { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import T_ExhibitionLayout from '../templates/T_ExhibitionLayout.jsx'
import A_Typography from '../atoms/A_Typography.jsx'
import A_WalkingPictogram from '../atoms/A_WalkingPictogram.jsx'
import M_ArtworkCard from '../molecules/M_ArtworkCard.jsx'
import M_EventFooterArtwork from '../molecules/M_EventFooterArtwork.jsx'
import { ExhibitionArchiveRacks } from '../organisms/O_ExhibitionArchive.jsx'
import O_HomeFooter from '../organisms/O_HomeFooter.jsx'
import O_PurchaseDialog from '../organisms/O_PurchaseDialog.jsx'
import { paths } from '../router/paths.js'
import { HOME_MEDIA } from '../data/homeMedia.js'
import { ARTISTS } from '../data/artists.js'
import { ARTWORKS } from '../data/artworks.js'
import { PROGRAMME } from '../data/programme.js'
import { SPACE } from '../data/space.js'
import { ABOUT_TIMELINE, ABOUT_TEAM, ABOUT_PROJECTS } from '../data/about.js'
import formatRussianText from '../utils/formatRussianText.js'
import '../../stylesheets/about-editorial.css'

const ANCHORS = ['about-history', 'about-practices', 'about-team', 'about-projects', 'about-contact']
const practices = ['transition', 'vase-left'].flatMap(id => ARTWORKS.filter(work => work.id === id && work.image))
const completedEvents = PROGRAMME.filter(event => event.state === 'past')
const featuredProjectIds = new Set(ABOUT_PROJECTS.map(project => project.id))

function AboutLink({ to, href, children, ...props }) {
  const content = <>{children} <A_WalkingPictogram /></>
  return to
    ? <Link className="about-link" to={to} {...props}>{content}</Link>
    : <a className="about-link" href={href} {...props}>{content}</a>
}

function Ink({ children, placement = '' }) {
  return <div className="home-notes about-ink-layer" aria-hidden="true">
    <p className={'about-ink ' + placement}>{children.map((line, index) =>
      <span className={index > 1 ? 'about-ink__expanded' : undefined} key={line}>{line}</span>)}</p>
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
  return <A_Typography system="v2" variant="h2" tone="ink" className="about-spread__title" id={id} tabIndex={ANCHORS.includes(id) ? -1 : undefined}>{title}</A_Typography>
}

function TeamStory({ member, feature = false }) {
  const { name, artist, role, project, continuation, portrait } = member
  const author = artist && ARTISTS.some(person => person.id === artist)
    ? <Link to={paths.artist(artist)}>{name}</Link>
    : name
  const byline = <header className="about-team__byline">
    <A_Typography system="v2" variant="h3" tone="ink" className="about-team__name">{author}</A_Typography>
    <p className="about-label">{formatRussianText(role)}</p>
  </header>
  const image = portrait && <img className="about-team__portrait" src={portrait} width={164} height={205}
    alt="" loading="lazy" decoding="async" />
  const bio = <AboutBody className="about-team__story-copy">{project}</AboutBody>

  return <article className={feature ? 'about-team__story about-team__story--feature' : 'about-team__story'}>
    {feature ? <>
      {byline}
      <div className="about-team__feature-copy">
        {bio}
        {continuation && <AboutBody className="about-team__story-copy">{continuation}</AboutBody>}
      </div>
      {image}
    </> : <>{byline}{image}{bio}</>}
  </article>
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

  return <T_ExhibitionLayout title="История Поляны" className="folio--about" showTopline={false} footer={<O_HomeFooter feature={<M_EventFooterArtwork artworkId="gorbunov-fabrika-road" />} />}>
    <div className="about-editorial" lang="ru">
      <section className="about-front-page" aria-labelledby="about-title">
        <header className="about-grid about-hero">
          <A_Typography system="v2" variant="h1" tone="ink" className="about-hero__masthead" id="about-title">История Поляны</A_Typography>
          <AboutBody className="about-hero__lead">«Поляна» — независимое объединение художников и кураторов из Санкт-Петербурга. Мы устраиваем выставки, делаем совместные проекты и встречаемся вокруг искусства.</AboutBody>
          <AboutBody className="about-hero__intro">У каждого художника свой почерк. Выставка даёт этим почеркам место встретиться. Так началась и «Поляна»: с общей выставки в мастерской на Васильевском острове.</AboutBody>
          {HOME_MEDIA.historyPhoto && <AboutPhoto className="about-hero__photo" src={HOME_MEDIA.historyPhoto} width={854} height={1007}
            alt="Группа участников «Поляны» в зале с яркой инсталляцией" eager />}
          <Ink placement="about-ink--hero">{['здесь встретились разные почерки. ни один не стал похож на соседний.', 'сначала мастерская, потом открытая дверь.', 'то, что было разговором за столом, однажды стало выставкой.']}</Ink>
        </header>

        <section className="about-grid about-history" aria-labelledby="about-history">
          <AboutHeading id="about-history" title="Как всё началось" />
          <ol className="about-history__timeline">
            {ABOUT_TIMELINE.map(({ year, label, text, continuation, event }) => <li className="about-history__entry" key={year}>
              <div className="about-history__story">
                <A_Typography system="v2" variant="h3" tone="ink">{label}</A_Typography>
                <AboutBody>{text}</AboutBody>
                {continuation && <AboutBody>{continuation}</AboutBody>}
                <time className="about-label" dateTime={year}>{year}</time>
                {event && <AboutLink to={paths.event(event)}>о «Земляничной поляне»</AboutLink>}
              </div>
            </li>)}
          </ol>
          <Ink placement="about-ink--history">{['от биржевой линии до переулка каховского.', 'у каждого места остаётся свой след.', 'одна дверь закрылась, рядом открылась другая. работы и разговоры переехали вместе.']}</Ink>
        </section>
      </section>

      <section className="about-grid about-spread about-practices" aria-labelledby="about-practices">
        <div className="spatial-grid about-practices__composition">
          <AboutHeading id="about-practices" title="Художественные практики" />
          <div className="about-practices__copy">
            <A_Typography system="v2" variant="h3" tone="ink">Свой способ работать</A_Typography>
            <AboutBody>Илья Шалашов работает с металлом и графикой, Полина Уварова — с керамикой и рисунком. Антон Шульгин использует растения и их фрагменты в коллажах и живописи. На общей выставке эти практики соседствуют, но не становятся единым стилем.</AboutBody>
            <AboutLink to={paths.artists}>познакомиться с художниками</AboutLink>
          </div>
          {practices.map(work => <M_ArtworkCard key={work.id} artwork={work} artworkHref={paths.artwork(work.id)}
            onPurchase={setSelectedArtwork}
            className={work.id === 'transition'
              ? 'home-artwork about-practices__artwork--transition'
              : 'home-works__card about-practices__artwork--vase'} />)}
        </div>
        <Ink placement="about-ink--practices">{['приблизиться, чтобы увидеть материал. отойти, чтобы увидеть работу.', 'сбоку заметно то, чего не видно в упор.', 'металл, краска и керамика по-разному держат след руки.']}</Ink>
        {selectedArtwork && <O_PurchaseDialog artwork={selectedArtwork} isOpen onClose={closePurchase} />}
      </section>

      <section className="about-grid about-spread about-team" aria-labelledby="about-team">
        <AboutHeading id="about-team" title="Кто делает Поляну" />
        <div className="about-team__band about-team__band--front">
          <div className="about-team__lead">
            <AboutBody className="about-team__intro">Выставки, тексты и программу делают художники, кураторы и организаторы. В одних проектах они выставляют свои работы, в других — собирают выставку, редактируют тексты или ведут показы.</AboutBody>
            <p className="about-team__more"><AboutLink to={paths.artists}>авторы и их работы</AboutLink></p>
          </div>
          {ABOUT_TEAM.slice(0, 3).map((member, index) => <TeamStory key={member.name} member={member} feature={index === 0} />)}
        </div>
        <div className="about-team__band about-team__band--staff">
          {ABOUT_TEAM.slice(3).map(member => <TeamStory key={member.name} member={member} />)}
        </div>
        <Ink placement="about-ink--team">{['за одним столом говорят на разных языках.', 'кто-то собирает выставку. кто-то дописывает к ней текст.', 'оставить рядом место для чужой работы, даже если свой почерк совсем другой.']}</Ink>
      </section>

      <section className="about-grid about-spread about-projects" aria-labelledby="about-projects">
        <AboutHeading id="about-projects" title="Что мы уже сделали" />
        <div className="about-projects__archive">
          <ExhibitionArchiveRacks events={completedEvents} visibleEventIds={featuredProjectIds} />
        </div>
        <div className="about-projects__more"><AboutLink to={paths.events + '?status=past'}>смотреть склад</AboutLink></div>
        <Ink placement="about-ink--projects">{['когда выставка заканчивается, её складывают в коробки.', 'на крышке остаётся имя, внутри — следы работы.', 'из этих коробок однажды можно собрать совсем другой рассказ.']}</Ink>
      </section>

      <section className="about-grid about-spread about-contact" aria-labelledby="about-contact">
        <AboutHeading id="about-contact" title="Продолжить разговор" />
        <div className="about-contact__press">
          <A_Typography system="v2" variant="h3" tone="ink">Для прессы</A_Typography>
          <AboutBody>Напишите команде, если нужны сведения о выставке, материалы для публикации или контакты участника проекта. Если хотите использовать фотографии, уточните у команды, как получить разрешение и указать авторство.</AboutBody>
        </div>
        <div className="about-contact__work">
          <A_Typography system="v2" variant="h3" tone="ink">Сотрудничество</A_Typography>
          <AboutBody>Давайте дружить! Будем безразмерно рады придумать вместе выставку, кинопоказ или что-нибудь, чему ещё нет названия. Пишите, даже если идея пока только на салфетке.</AboutBody>
          <AboutLink href={'mailto:' + SPACE.collaborationEmail}>{SPACE.collaborationEmail}</AboutLink>
        </div>
        <div className="about-contact__visit">
          <A_Typography system="v2" variant="h3" tone="ink">Планируете визит?</A_Typography>
          <AboutBody>Адрес, время и условия посещения смотрите в карточке конкретного события.</AboutBody>
          <div className="about-contact__visit-links">
            <AboutLink to={paths.events}>к событиям</AboutLink>
            <AboutLink href={SPACE.telegramUrl}>анонсы в Telegram</AboutLink>
          </div>
        </div>
        <Ink placement="about-ink--contact">{['выставка заканчивается. разговор не обязательно.', 'можно вернуться к работе и посмотреть иначе.', 'оставить дверь приоткрытой для следующей встречи.']}</Ink>
      </section>
    </div>
  </T_ExhibitionLayout>
}
