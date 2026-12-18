import React, { useEffect, useState } from 'react'
import { Link } from 'react-router'
import A_Typography from '../atoms/A_Typography.jsx'
import T_HorizontalLayout from '../templates/T_HorizontalLayout.jsx'
import { paths } from '../router/paths.js'
import formatRussianText from '../utils/formatRussianText.js'

export default function O_HomeAbout({ greenPhoto, brightPhoto, handwritten }) {
  const [fontReady, setFontReady] = useState(false)
  useEffect(() => {
    if (!handwritten || !document.fonts || typeof FontFace === 'undefined') return
    let cancelled = false
    const face = new FontFace('Polyana Podpod', 'url("' + handwritten + '")')
    face.load().then(loaded => {
      if (!cancelled) {
        document.fonts.add(loaded)
        setFontReady(true)
      }
    }).catch(() => {})
    return () => { cancelled = true; document.fonts.delete(face) }
  }, [handwritten])
  return (
    <T_HorizontalLayout as="section" className="home-about-screen">
      {fontReady && (
        <div className="home-about__notes" aria-hidden="true">
          {['Они существуют рядом, сталкиваются и меняют друг друга. Общее здесь рождается не из сходства, а из самого процесса.', 'Общее здесь рождается не из сходства, а из самого процесса.'].map((note, i) => (
            <p key={i}>{(note + ' ').repeat(4)}</p>
          ))}
        </div>
      )}
      <div className="home-about__intro">
        <A_Typography system="v2" variant="h2" tone="ink">
          за Поляной люди
        </A_Typography>
        <div className="home-about__copy">
          <A_Typography system="v2" variant="body">
            {formatRussianText('Знакомьтесь, мы — Поляна. Здесь художники и кураторы вместе придумывают и делают проекты.')}
          </A_Typography>
          <A_Typography system="v2" variant="button" as={Link} to={paths.about}
            tone="ink" className="home-about__link">читать историю →</A_Typography>
        </div>
      </div>
      {greenPhoto && <img className="home-about__photo home-about__photo--green" src={greenPhoto} alt="Команда Поляны на фоне зелёной инсталляции" />}
      {brightPhoto && <img className="home-about__photo home-about__photo--bright" src={brightPhoto} alt="Команда Поляны на фоне яркой инсталляции" />}
    </T_HorizontalLayout>
  )
}
