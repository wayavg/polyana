import React from 'react'
import A_EditorialLink from '../atoms/A_EditorialLink.jsx'
import A_Typography from '../atoms/A_Typography.jsx'

export default function M_EmptyState({ title, children, to, action }) {
  return <section className="empty-state" aria-labelledby="empty-state-title">
    <div className="empty-state__sign" aria-hidden="true">
      <span>аварийный</span>
      <strong>выход</strong>
    </div>
    <div role="status" className="empty-state__copy">
      <A_Typography id="empty-state-title" as="h1" system="v2" variant="h2" tone="ink" className="empty-state__title">{title}</A_Typography>
      <A_Typography system="v2" variant="body" tone="ink">{children}</A_Typography>
    </div>
    <A_EditorialLink to={to} icon={<span aria-hidden="true">↗</span>}>{action}</A_EditorialLink>
  </section>
}
