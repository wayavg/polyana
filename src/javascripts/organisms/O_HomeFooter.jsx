import React from 'react'
import { NavLink } from 'react-router'
import A_EditorialLink from '../atoms/A_EditorialLink.jsx'
import A_Typography from '../atoms/A_Typography.jsx'
import A_WalkingPictogram from '../atoms/A_WalkingPictogram.jsx'
import T_HorizontalLayout from '../templates/T_HorizontalLayout.jsx'
import { SPACE } from '../data/space.js'
import { paths, SECTION_LINKS } from '../router/paths.js'
import formatRussianText from '../utils/formatRussianText.js'

export default function O_HomeFooter({ feature = null }) {
  return (
    <T_HorizontalLayout as="footer" className="home-footer-screen">
      <A_Typography system="v2" variant="h2" as="p" tone="ink" className="home-footer__heading">
        независимое объединение художников
      </A_Typography>
      <div className="home-footer__cluster">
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
            <A_EditorialLink variant="body" className="home-footer__contact-link"
              href={SPACE.mapsUrl} target="_blank" rel="noopener noreferrer">
              открыть на картах
            </A_EditorialLink>
            {SPACE.phone && (
              <A_EditorialLink variant="body" className="home-footer__contact-link" href={'tel:' + SPACE.phone.replace(/[^+\d]/g, '')}>
                {SPACE.phone}
              </A_EditorialLink>
            )}
          </div>
        </div>
        <nav className="home-footer__nav" aria-label="Разделы сайта в подвале">
          <ul className="home-footer__nav-list">
            {SECTION_LINKS.map(({ to, title }) => (
              <li key={to}>
                <A_EditorialLink variant="body" as={NavLink} to={to} end>
                  {title}
                </A_EditorialLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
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
        <A_Typography system="v2" variant="body-small" as={NavLink} to={paths.data} end className="home-footer__data-link">
          о данных
        </A_Typography>
      </div>
      {feature}
    </T_HorizontalLayout>
  )
}
