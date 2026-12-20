import React from 'react'
import T_ExhibitionLayout from '../templates/T_ExhibitionLayout.jsx'
import M_EmptyState from '../molecules/M_EmptyState.jsx'
import { paths } from '../router/paths.js'

export default function P_NotFoundPage() {
  return <T_ExhibitionLayout mobileFooter title="Страница не найдена" showTopline={false} className="folio--not-found">
    <M_EmptyState title="Страница не найдена" to={paths.home} action="На главную">
      Возможно, ссылка изменилась.
    </M_EmptyState>
  </T_ExhibitionLayout>
}
