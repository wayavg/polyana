import React from 'react'
import A_EditorialLink from '../atoms/A_EditorialLink.jsx'
import A_Typography from '../atoms/A_Typography.jsx'
import T_HorizontalLayout from '../templates/T_HorizontalLayout.jsx'
import { paths } from '../router/paths.js'
import formatRussianText from '../utils/formatRussianText.js'

export default function O_HomeAbout({ greenPhoto, brightPhoto }) {
  return (
    <T_HorizontalLayout as="section" className="home-about-screen">
      <div className="home-about__intro">
        <A_Typography system="v2" variant="h2" tone="ink">
          за Поляной люди
        </A_Typography>
        <div className="home-about__copy">
          <A_Typography system="v2" variant="body">
            {formatRussianText('Знакомьтесь, мы — Поляна. Здесь художники и кураторы вместе придумывают и делают проекты.')}
          </A_Typography>
          <A_EditorialLink to={paths.about} className="home-about__link">читать историю</A_EditorialLink>
        </div>
      </div>
      {greenPhoto && <img className="home-about__photo home-about__photo--green" src={greenPhoto} width={328} height={272} loading="lazy" alt="Команда Поляны на фоне зелёной инсталляции" />}
      {brightPhoto && <img className="home-about__photo home-about__photo--bright" src={brightPhoto} width={328} height={387} loading="lazy" alt="Команда Поляны на фоне яркой инсталляции" />}
    </T_HorizontalLayout>
  )
}
