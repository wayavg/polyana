import React, { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import A_CTAButton from '../atoms/A_CTAButton.jsx'
import exitPictogram from '../../assets/images/cta-exit.svg'
import A_Typography from '../atoms/A_Typography.jsx'
import { formatArtworkPrice } from '../molecules/M_PriceDisplay.jsx'
import M_FormField from '../molecules/M_FormField.jsx'
import M_SelectableOption from '../molecules/M_SelectableOption.jsx'

const PURPOSES = [
  ['personal', 'Для себя'],
  ['gift', 'В подарок'],
  ['project', 'Для пространства'],
  ['other', 'Другое']
]
const SPACES = [
  ['restaurant', 'Ресторан / кафе'],
  ['office', 'Офис'],
  ['hotel', 'Отель'],
  ['other', 'Другое']
]
const INITIAL = { purpose: '', space: '', city: '', name: '', contact: '', context: '' }

export default function O_PurchaseDialog({ artwork, isOpen, onClose }) {
  const [form, setForm] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const closeRef = useRef(null)
  const titleId = useId()
  const dialogRef = useRef(null)
  const successRef = useRef(null)
  const onCloseRef = useRef(onClose)
  useEffect(() => { onCloseRef.current = onClose }, [onClose])
  useEffect(() => {
    if (!isOpen) return
    setForm(INITIAL)
    setErrors({})
    setSubmitted(false)
    const previouslyFocused = document.activeElement
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const app = document.getElementById('root')
    const wasInert = app?.inert
    if (app) app.inert = true
    const frame = requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }))
    function onKeyDown(event) {
      if (event.key === 'Escape') { event.preventDefault(); onCloseRef.current() }
      if (event.key === 'Tab' && dialogRef.current) {
        const controls = [...dialogRef.current.querySelectorAll('button:not(:disabled), input:not(:disabled), textarea, select, a[href]')].filter(el => el.getClientRects().length)
        const first=controls[0], last=controls[controls.length-1]
        if(event.shiftKey && document.activeElement===first){event.preventDefault();last?.focus()}
        if(!event.shiftKey && document.activeElement===last){event.preventDefault();first?.focus()}
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      cancelAnimationFrame(frame)
      if (app) app.inert = wasInert
      document.body.style.overflow = oldOverflow
      document.removeEventListener('keydown', onKeyDown)
      if (previouslyFocused?.isConnected) previouslyFocused.focus?.({ preventScroll: true })
    }
  }, [isOpen])

  useEffect(() => { if (submitted) successRef.current?.focus() }, [submitted])
  if (!isOpen || !artwork) return null

  const update = (name, value) => {
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === 'purpose' && value !== current.purpose
        ? { space: '', context: '' }
        : {})
    }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }
  function submit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Укажите ваше имя'
    if (!form.contact.trim()) nextErrors.contact = 'Укажите контакт для ответа'
    setErrors(nextErrors)
    const firstInvalid = Object.keys(nextErrors)[0]
    if (firstInvalid) event.currentTarget.elements.namedItem(firstInvalid)?.focus()
    else setSubmitted(true)
  }
  function handleBackdrop(event) {
    if (event.target === event.currentTarget) onClose()
  }

  return createPortal(
    <div
      className="purchase-overlay inquiry-overlay"
      onMouseDown={handleBackdrop}
    >
      <div
        className="purchase-dialog inquiry-sheet" ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <header className="inquiry-sheet__header">
          <A_Typography system="v2" variant="h3" as="h2" id={titleId} tone="ink">
            запрос о работе
          </A_Typography>
          <button type="button" className="inquiry-sheet__close" onClick={onClose} ref={closeRef}
            aria-label="Закрыть запрос" title="Закрыть запрос">
            <img src={exitPictogram} alt="" width="82" height="42" />
          </button>
        </header>
        {submitted ? (
          <section className="inquiry-sheet__success">
            <h3 ref={successRef} tabIndex={-1} className="type-v2 type-v2--h3 inquiry-sheet__confirmation">
              запрос подготовлен
            </h3>
            <A_Typography system="v2" variant="body">
              Спасибо, {form.name.trim()}. Ваши данные не отправлены.
            </A_Typography>
            <A_Typography system="v2" variant="body-small">
              {artwork.title} · {artwork.artist}
            </A_Typography>
            <A_CTAButton onClick={onClose}>вернуться к работе</A_CTAButton>
          </section>
        ) : (
          <form className="inquiry-sheet__form" noValidate onSubmit={submit}>
            <div className="inquiry-sheet__work">
              {artwork.image && <img className="inquiry-sheet__image" src={artwork.image}
                alt={'«' + artwork.title + '», ' + artwork.artist} />}
              <div className="inquiry-sheet__caption">
                <A_Typography system="v2" variant="artwork-author" as="p">{artwork.artist}</A_Typography>
                <div className="inquiry-sheet__title-row">
                  <A_Typography system="v2" variant="artwork-title" as="span">{artwork.title}</A_Typography>
                  {artwork.year && <A_Typography system="v2" variant="body-small" as="span">{artwork.year}</A_Typography>}
                </div>
                {artwork.medium && <A_Typography system="v2" variant="body-small">{artwork.medium}</A_Typography>}
              </div>
              <dl className="inquiry-sheet__price">
                <dt className="type-v2 type-v2--body-small">{artwork.isDemo && Number.isFinite(artwork.price) ? 'примерная стоимость' : 'стоимость'}</dt>
                <dd className="type-v2 type-v2--accent-caption">{artwork.priceLabel || formatArtworkPrice(artwork.price)}</dd>
              </dl>
            </div>
            <fieldset className="inquiry-sheet__choices">
              <legend className="type-v2 type-v2--body">Для чего вы выбираете работу?</legend>
              <div className="inquiry-sheet__options">
                {PURPOSES.map(([value, title]) => (
                  <M_SelectableOption
                    key={value}
                    value={value}
                    current={form.purpose}
                    onSelect={(selected) => update('purpose', selected)}
                    group="purpose"
                  >
                    {title}
                  </M_SelectableOption>
                ))}
              </div>
              {form.purpose !== 'project' && (
                <A_Typography system="v2" variant="body-small" className="inquiry-sheet__hint">
                  Можно не выбирать.
                </A_Typography>
              )}
            </fieldset>
            {form.purpose === 'project' && (
              <div className="inquiry-sheet__conditional">
                <fieldset className="inquiry-sheet__space">
                  <legend className="type-v2 type-v2--body-small">Какое пространство? (необязательно)</legend>
                  <div className="inquiry-sheet__options">
                    {SPACES.map(([value, title]) => (
                      <M_SelectableOption
                        key={value}
                        value={value}
                        current={form.space}
                        onSelect={(selected) => update('space', selected)}
                        group="space"
                      >
                        {title}
                      </M_SelectableOption>
                    ))}
                  </div>
                </fieldset>
                <M_FormField
                  id="context"
                  label="Пожелания по размещению (необязательно)"
                  placeholder="Площадь, сроки, особенности пространства"
                  value={form.context}
                  onChange={(e) => update('context', e.target.value)}
                />
              </div>
            )}
            {form.purpose === 'gift' && (
              <M_FormField
                id="context"
                label="Что важно при выборе подарка? (необязательно)"
                placeholder="Пожелания или сроки"
                value={form.context}
                onChange={(e) => update('context', e.target.value)}
              />
            )}
            {form.purpose === 'other' && (
              <M_FormField
                id="context"
                label="Комментарий к запросу (необязательно)"
                placeholder="Ваш комментарий"
                value={form.context}
                onChange={(e) => update('context', e.target.value)}
              />
            )}
            <div className="inquiry-sheet__fields">
              <M_FormField
                id="city"
                label="Ваш город (необязательно)"
                placeholder="Например, Санкт-Петербург"
                value={form.city}
                onChange={(e) => update('city', e.target.value)}
              />
              <M_FormField
                id="name"
                label="Как к вам обращаться?"
                required
                placeholder="Ваше имя"
                autoComplete="name"
                value={form.name}
                error={errors.name}
                onChange={(e) => update('name', e.target.value)}
              />
              <M_FormField
                id="contact"
                label="Контакт для ответа"
                required
                placeholder="Email или мессенджер"
                autoComplete="email"
                value={form.contact}
                error={errors.contact}
                onChange={(e) => update('contact', e.target.value)}
              />
            </div>
            <div className="inquiry-sheet__actions">
              <A_CTAButton type="submit">подготовить запрос</A_CTAButton>
              <A_Typography system="v2" variant="body-small" className="inquiry-sheet__hint">
                Данные из этой формы не отправляются.
              </A_Typography>
            </div>
          </form>
        )}
      </div>
    </div>, document.body
  )
}
