import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import A_Typography from '../atoms/A_Typography.jsx'

const SAMPLES = [
  ['footer-brand', 'Поляна', '130 / 104 / −7 / 1'],
  ['h1', 'На Поляне много голосов', '80 / 64 / −7 / 1'],
  ['h2', 'Выставки и проекты', '62 / 49,6 / −7 / 1'],
  ['h3', 'Анна Гончарова', '48 / 38,4 / −3 / 0,7'],
  ['wordmark', 'поляна', '30 / 36 / −2,4 / 0,5'],
  ['footer-link', 'Telegram ↗', '28 / 26 / 0 / 0,5'],
  ['button', 'Приобрести работу ↗', '16 / 24 / 0 / 0,5'],
  ['accent-caption', 'ПЕРСОНАЛЬНАЯ ВЫСТАВКА', '16 / 22 / 0 / 0,5'],
  ['body', 'Создаём работы, собираем выставки и встречаемся вокруг искусства.', '20 / 23 / −1,4 / 0'],
  ['body-small', 'ЖИВОПИСЬ · ИНСТАЛЛЯЦИЯ · ВИДЕОАРТ', '16 / 16 / −1,12 / 0']
]

export default function P_TypographyPage() {
  const [inverse, setInverse] = useState(false)
  const [fontStatus, setFontStatus] = useState('')
  const [localFont, setLocalFont] = useState(false)
  const faceRef = useRef(null)
  const requestRef = useRef(0)

  useEffect(() => () => {
    requestRef.current += 1
    if (faceRef.current) document.fonts.delete(faceRef.current)
  }, [])

  async function loadFont(event) {
    const file = event.target.files?.[0]
    if (!file) return
    const request = ++requestRef.current
    try {
      const face = new FontFace('Polyana Local Preview', await file.arrayBuffer(), { weight: '400' })
      await face.load()
      if (request !== requestRef.current) return
      if (faceRef.current) document.fonts.delete(faceRef.current)
      document.fonts.add(face)
      faceRef.current = face
      setLocalFont(true)
      setFontStatus('Локальный шрифт подключён только в этой вкладке.')
    } catch {
      if (request === requestRef.current) setFontStatus('Не удалось прочитать файл шрифта.')
    }
  }

  return (
    <main className="typography-preview" data-inverse={inverse}
      style={localFont ? { '--font-heading-next': "'Polyana Local Preview', Georgia, serif" } : undefined}>
      <nav><Link to="/">← На главную</Link><span>Поляна / Design system</span></nav>
      <header className="typography-preview__header">
        <h1>Типографика</h1>
        <p>Размер / интерлиньяж / трекинг / внешняя обводка, px.</p>
        <p>SchoolBook New не включён в публичную сборку. Без локального файла используется резервный шрифт Georgia.</p>
        <label>Шрифт для локального предпросмотра (OTF, TTF, WOFF2)
          <input type="file" accept=".otf,.ttf,.woff,.woff2" onChange={loadFont} />
        </label>
        <p role="status">{fontStatus || 'Файл не отправляется на сервер и не сохраняется в репозитории.'}</p>
        <button type="button" aria-pressed={inverse} onClick={() => setInverse(!inverse)}>
          {inverse ? 'Светлый фон' : 'Тёмный фон'}
        </button>
      </header>
      {SAMPLES.map(([variant, sample, metrics]) => (
        <section className="typography-preview__sample" key={variant}>
          <div className="typography-preview__meta"><strong>{variant}</strong><span>{metrics}</span></div>
          <A_Typography system="v2" variant={variant} tone={inverse ? 'inverse' : 'ink'} as="div">{sample}</A_Typography>
        </section>
      ))}
      <section className="typography-preview__sample">
        <h2>Обводки</h2>
        <div className="typography-preview__outlines">
          {['none', 'soft', 'medium', 'strong'].map((outline, index) => (
            <div key={outline}>
              <A_Typography system="v2" variant="h3" outline={outline} tone={inverse ? 'inverse' : 'ink'} as="div">Аа</A_Typography>
              <p>{outline} · {[0, 0.5, 0.7, 1][index]} px</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
