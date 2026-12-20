import React from 'react'
import { NavLink } from 'react-router'
import A_Typography from '../atoms/A_Typography.jsx'
import A_WalkingPictogram from '../atoms/A_WalkingPictogram.jsx'
import T_HorizontalLayout from '../templates/T_HorizontalLayout.jsx'
import { SPACE } from '../data/space.js'
import { SECTION_LINKS } from '../router/paths.js'
import formatRussianText from '../utils/formatRussianText.js'

export default function O_HomeFooter({ feature = null }) {
  return (
    <T_HorizontalLayout as="footer" className="home-footer-screen">
      <A_Typography system="v2" variant="h2" as="p" tone="ink" className="home-footer__heading">
        независимое объединение художников
      </A_Typography>
      <div className="home-footer__identity">
        <A_Typography system="v2" variant="footer-brand" tone="ink" className="home-footer__brand">
          поляна
        </A_Typography>
        <div className="home-footer__contacts">
          <address className="home-footer__address">
            <A_Typography system="v2" variant="body">
              {SPACE.city},<br />
              {formatRussianText(SPACE.address)}
            </A_Typography>
          </address>
          <A_Typography system="v2" variant="body">{formatRussianText(SPACE.hours)}</A_Typography>
          {SPACE.phone && (
            <A_Typography system="v2" variant="body" as="a" href={'tel:' + SPACE.phone.replace(/[^+\d]/g, '')}>
              {SPACE.phone}
            </A_Typography>
          )}
        </div>
        <nav className="home-footer__nav" aria-label="Разделы сайта в подвале">
          <ul className="home-footer__nav-list">
            {SECTION_LINKS.map(({ to, title }) => (
              <li key={to}>
                <A_Typography system="v2" variant="body" as={NavLink} to={to} end>
                  {title}
                </A_Typography>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <details className="home-footer__data">
        <A_Typography system="v2" variant="body-small" as="summary">о данных</A_Typography>
        <A_Typography system="v2" variant="body-small">
          Форма запроса не отправляет введённые данные. На сайте нет счётчиков посещений.
          {' '}<a href="https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection">GitHub Pages</a>
          {' '}записывает IP-адреса посетителей в целях безопасности. При переходе в Telegram действуют правила Telegram.
        </A_Typography>
      </details>
      <div className="home-footer__social">
        <A_Typography system="v2" variant="body">анонсы и новости</A_Typography>
        {SPACE.telegramUrl ? (
          <A_Typography system="v2" variant="footer-link" tone="ink" as="a"
            href={SPACE.telegramUrl} target="_blank" rel="noopener noreferrer">
            <span className="imprint-label">telegram</span> <A_WalkingPictogram />
          </A_Typography>
        ) : (
          <A_Typography system="v2" variant="footer-link" tone="ink"><span className="imprint-label">telegram</span> <A_WalkingPictogram /></A_Typography>
        )}
      </div>
      {feature}
    </T_HorizontalLayout>
  )
}
