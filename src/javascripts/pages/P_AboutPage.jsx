import React from 'react'
import { Link } from 'react-router'
import T_ExhibitionLayout, { SectionName, Signpost } from '../templates/T_ExhibitionLayout.jsx'
import { paths } from '../router/paths.js'
import { HOME_MEDIA } from '../data/homeMedia.js'
import { SPACE } from '../data/space.js'
const team = [
  ['Илья Шалашов','основатель, художник'], ['Антон Шульгин','сооснователь, художник, куратор'],
  ['Александра Степанова','соосновательница, главный редактор, художница'],
  ['Александра Зайцева','соосновательница, куратор, менеджер проектов'],
  ['Анастасия Степанова','соосновательница, организатор киноклуба, редактор'],
  ['Николай Бакулев','сооснователь, художник, поэт'], ['Владимир Горбунов','художник, сооснователь киноклуба']
]
export default function P_AboutPage() {
  return <T_ExhibitionLayout title="О Поляне">
    <header className="doc-hero"><div className="doc-hero__type"><SectionName>История объединения</SectionName><h1>за Поляной<br/>люди</h1>
      <p className="doc-lead">Мы — независимое объединение художников и кураторов из Санкт-Петербурга. Делаем выставки, показываем кино и встречаемся вокруг искусства.</p></div>
      {HOME_MEDIA.greenPhoto && <figure className="doc-hero__image"><img src={HOME_MEDIA.greenPhoto} alt="Участники объединения «Поляна»" /><figcaption>команда «Поляны»</figcaption></figure>}</header>
    <section className="doc-section"><div className="doc-label"><SectionName>01 / история</SectionName><h2>сначала<br/>было Б-12</h2></div>
      <div className="history-lines"><article><time>2021</time><p>В сентябре по инициативе Ильи Шалашова на Биржевой линии, 12 прошла первая выставка. Так появилось пространство Б-12.</p></article>
        <article><time>2023</time><p>За два года в Б-12 прошло 17 экспозиций. Последняя выставка на этой площадке состоялась осенью 2023 года.</p></article>
        <article><time>2025</time><p>6 марта новый этап открыла <Link to={paths.event('zemlyanichnaya-polyana')}>«Земляничная поляна»</Link> под кураторством Антона Шульгина. Её название осталось с объединением.</p></article></div></section>
    <section className="doc-section"><div className="doc-label"><SectionName>02 / принципы</SectionName><h2>как мы<br/>работаем</h2></div>
      <div className="doc-prose"><p>У каждого художника свой материал и способ работать с образом. Мы строим совместные проекты вокруг этих различий: смотрим работы, обсуждаем их и ищем форму для встречи со зрителем.</p>
        <Signpost to={paths.artists}>Познакомиться с художниками</Signpost></div></section>
    <section className="doc-section"><div className="doc-label"><SectionName>03 / участники</SectionName><h2>команда</h2>
      {HOME_MEDIA.brightPhoto && <img className="team-inset" src={HOME_MEDIA.brightPhoto} alt="Команда на фоне инсталляции"/>}</div>
      <dl className="team-list">{team.map(([name,role]) => <div key={name}><dt>{name}</dt><dd>{role}</dd></div>)}</dl></section>
    <section className="doc-section"><div className="doc-label"><SectionName>04 / встречи</SectionName><h2>пространство</h2></div>
      <div className="doc-prose"><address>{SPACE.city}<br/>{SPACE.address}</address><p>{SPACE.hours}</p>
        <Signpost to={paths.events}>Выставки и проекты</Signpost></div></section>
    <section className="doc-section"><div className="doc-label"><SectionName>05 / контакты</SectionName><h2>для прессы и сотрудничества</h2></div><div className="doc-prose"><p>Предложить проект или запросить материалы для публикации можно у команды объединения.</p><a className="folio-link" href={'mailto:' + SPACE.collaborationEmail}>{SPACE.collaborationEmail} ↗</a><a className="folio-link" href={SPACE.telegramUrl}>Анонсы в Telegram ↗</a></div></section>
    <nav className="doc-end"><Signpost to={paths.home}>На главную</Signpost><Signpost to={paths.works}>Смотреть работы</Signpost></nav>
  </T_ExhibitionLayout>
}
