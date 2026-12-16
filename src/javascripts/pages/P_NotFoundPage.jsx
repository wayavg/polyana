import React from 'react'
import { Link } from 'react-router'
import T_DefaultLayout from '../templates/T_DefaultLayout.jsx'

export default function P_NotFoundPage() {
  return (
    <T_DefaultLayout title="Страница не найдена">
      <Link to="/">На главную</Link>
    </T_DefaultLayout>
  )
}
