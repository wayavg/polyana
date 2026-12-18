import React from 'react'
import T_ExhibitionLayout, { Intro, Signpost } from '../templates/T_ExhibitionLayout.jsx'
import { paths } from '../router/paths.js'
export default function P_NotFoundPage() {
  return <T_ExhibitionLayout horizontal title="Страница не найдена"><Intro title="такой страницы нет" kicker="404" lead="Возможно, ссылка изменилась.">
    <Signpost to={paths.home}>На главную</Signpost><Signpost to={paths.works}>К работам</Signpost></Intro></T_ExhibitionLayout>
}
