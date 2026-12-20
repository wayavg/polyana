import React from 'react'
import A_EditorialLink from '../atoms/A_EditorialLink.jsx'
import A_Typography from '../atoms/A_Typography.jsx'
import { SPACE } from '../data/space.js'
import O_HomeFooter from '../organisms/O_HomeFooter.jsx'
import T_ExhibitionLayout from '../templates/T_ExhibitionLayout.jsx'
import '../../stylesheets/data-page.css'

const GITHUB_PAGES_DATA = 'https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection'

export default function P_DataPage() {
  return (
    <T_ExhibitionLayout title="О данных" className="folio--data" showTopline={false} footer={<O_HomeFooter />}>
      <article className="spatial-grid data-page" aria-labelledby="data-page-title">
        <A_Typography system="v2" variant="h1" tone="ink" id="data-page-title" className="data-page__title">о данных</A_Typography>
        <section className="data-page__section" aria-labelledby="data-page-browsing">
          <A_Typography system="v2" variant="h3" as="h2" tone="ink" id="data-page-browsing" className="data-page__section-title">просмотр сайта</A_Typography>
          <A_Typography system="v2" variant="body" className="data-page__copy">
            Работы, выставки и страницы художников можно смотреть без регистрации. Сайт размещён на GitHub Pages. GitHub сохраняет IP-адреса посетителей в целях безопасности.
          </A_Typography>
          <A_Typography system="v2" variant="body" className="data-page__copy">Сайт не отправляет данные из формы запроса о работе.</A_Typography>
          <A_EditorialLink variant="body-small" className="data-page__link" href={GITHUB_PAGES_DATA}>как GitHub Pages обрабатывает данные</A_EditorialLink>
        </section>
        <section className="data-page__section" aria-labelledby="data-page-contact">
          <A_Typography system="v2" variant="h3" as="h2" tone="ink" id="data-page-contact" className="data-page__section-title">связь с поляной</A_Typography>
          <A_Typography system="v2" variant="body" className="data-page__copy">
            Если вы пишете нам по почте или в Telegram, вы сами выбираете, какую информацию сообщить. По вопросам о данных напишите нам:
          </A_Typography>
          <A_EditorialLink variant="body-small" className="data-page__link" href={'mailto:' + SPACE.collaborationEmail}>{SPACE.collaborationEmail}</A_EditorialLink>
        </section>
      </article>
    </T_ExhibitionLayout>
  )
}
