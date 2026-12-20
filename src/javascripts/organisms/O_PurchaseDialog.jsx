import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import A_CTAButton from '../atoms/A_CTAButton.jsx'
import A_EditorialLink from '../atoms/A_EditorialLink.jsx'
import A_WalkingPictogram from '../atoms/A_WalkingPictogram.jsx'
import { SPACE } from '../data/space.js'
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
const QUESTIONS = {
  interior: ['фото в интерьере', 'Можно посмотреть фото работы в интерьере?'],
  delivery: ['доставка', 'Подскажите, пожалуйста, какие есть варианты доставки?'],
  timing: ['сроки', 'Подскажите, пожалуйста, когда можно получить работу?'],
  placement: ['размещение', 'Можно уточнить, как лучше разместить эту работу?'],
  details: ['дополнительные фото', 'Можно посмотреть дополнительные фотографии работы?']
}
const QUESTIONS_BY_PURPOSE = {
  personal: ['interior', 'delivery'],
  gift: ['delivery', 'timing'],
  project: ['interior', 'placement', 'delivery'],
  other: ['details', 'delivery']
}
const INITIAL = { purpose: '', space: '', city: '', name: '', contact: '', question: '', context: {} }

export default function O_PurchaseDialog({ artwork, isOpen, onClose }) {
  const [form, setForm] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [copyStatus, setCopyStatus] = useState('')
  const closeRef = useRef(null)
  const overlayRef = useRef(null)
  const titleId = useId()
  const confirmationId = useId()
  const suggestionsId = useId()
  const dialogRef = useRef(null)
  const formRef = useRef(null)
  const followupRef = useRef(null)
  const followupMotion = useRef(null)
  const followupHeight = useRef(null)
  const successRef = useRef(null)
  const focusQuestion = useRef(false)
  const onCloseRef = useRef(onClose)
  useEffect(() => { onCloseRef.current = onClose }, [onClose])
  useEffect(() => {
    if (!isOpen) return
    setForm(INITIAL)
    setErrors({})
    setSubmitted(false)
    setCopyStatus('')
    focusQuestion.current = false
    const previouslyFocused = document.activeElement
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const app = document.getElementById('root')
    const wasInert = app?.inert
    if (app) app.inert = true
    const frame = requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }))
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
      }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const controls = [...dialogRef.current.querySelectorAll(
        'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), a[href]'
      )].filter((el) => el.tabIndex >= 0 && el.getClientRects().length)
      const first = controls[0], last = controls[controls.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      }
      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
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

  useEffect(() => {
    if (submitted) {
      successRef.current?.focus({ preventScroll: true })
      if (overlayRef.current) overlayRef.current.scrollTop = 0
    } else if (focusQuestion.current) {
      focusQuestion.current = false
      formRef.current?.elements.namedItem('question')?.focus()
    }
  }, [submitted])
  useLayoutEffect(() => {
    const followup = followupRef.current
    const from = followupHeight.current
    followupHeight.current = null
    followupMotion.current?.cancel()
    followupMotion.current = null
    if (!followup) return

    followup.removeAttribute('data-resizing')
    if (from == null || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const target = followup.getBoundingClientRect().height
    if (Math.abs(target - from) < 1) return
    const styles = getComputedStyle(followup)
    const timing = styles.getPropertyValue('--motion-menu').trim()
    const duration = parseFloat(timing) * (timing.endsWith('ms') ? 1 : 1000)
    const easing = styles.getPropertyValue('--motion-roll-up').trim()
    followup.setAttribute('data-resizing', '')
    const animation = followup.animate(
      [{ height: from + 'px' }, { height: target + 'px' }],
      { duration, easing }
    )
    followupMotion.current = animation
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const stopMotion = (event) => {
      if (event.matches) animation.cancel()
    }
    const clean = () => {
      motionPreference.removeEventListener('change', stopMotion)
      if (followupMotion.current !== animation) return
      followupMotion.current = null
      followup.removeAttribute('data-resizing')
    }
    animation.addEventListener('finish', clean, { once: true })
    animation.addEventListener('cancel', clean, { once: true })
    motionPreference.addEventListener('change', stopMotion)
  }, [form.purpose, isOpen, submitted])

  if (!isOpen || !artwork) return null

  const update = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => current[name] ? { ...current, [name]: undefined } : current)
  }
  function selectPurpose(value) {
    // Capture the current interpolated height, not the last finished height.
    // Reversing a choice while the sheet is opening therefore starts in place.
    followupHeight.current = followupRef.current?.getBoundingClientRect().height ?? null
    setForm((current) => ({ ...current, purpose: current.purpose === value ? '' : value }))
  }
  function selectSpace(value) {
    setForm((current) => ({ ...current, space: current.space === value ? '' : value }))
  }
  function updateContext(event) {
    const value = event.target.value
    setForm((current) => ({
      ...current,
      context: { ...current.context, [current.purpose]: value }
    }))
  }
  function insertQuestion(question) {
    setForm((current) => {
      const text = current.question.trimEnd()
      return text.includes(question)
        ? current
        : { ...current, question: text ? text + '\n' + question : question }
    })
    formRef.current?.elements.namedItem('question')?.focus()
  }
  function submit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Укажите ваше имя'
    if (!form.contact.trim()) nextErrors.contact = 'Укажите контакт для ответа'
    setErrors(nextErrors)
    const firstInvalid = Object.keys(nextErrors)[0]
    if (firstInvalid) event.currentTarget.elements.namedItem(firstInvalid)?.focus()
    else {
      setCopyStatus('')
      setSubmitted(true)
    }
  }
  const questions = (QUESTIONS_BY_PURPOSE[form.purpose] || QUESTIONS_BY_PURPOSE.personal)
    .map((key) => QUESTIONS[key])
  const subject = `Запрос о работе «${artwork.title}»`
  const draft = submitted ? [
    'Здравствуйте!',
    '',
    `Меня интересует работа «${artwork.title}»${artwork.artist ? ' (' + artwork.artist + ')' : ''}.`,
    form.purpose && form.purpose !== 'other' ? ('Выбираю: ' + PURPOSES.find(([key]) => key === form.purpose)[1].toLowerCase()) : null,
    form.purpose === 'project' && form.space ? ('Пространство: ' + SPACES.find(([key]) => key === form.space)[1]) : null,
    form.context[form.purpose]?.trim() || null,
    form.question.trim() || null,
    '',
    form.city.trim() ? ('Город: ' + form.city.trim()) : null,
    'Имя: ' + form.name.trim(),
    'Контакт для ответа: ' + form.contact.trim()
  ].filter((line) => line != null).join('\n') : ''
  const emailHref = 'mailto:' + SPACE.collaborationEmail
  const draftHref = emailHref + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(draft)

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft)
      setCopyStatus('Текст скопирован')
    } catch {
      setCopyStatus('Текст выделен, его можно скопировать')
    }
  }
  function editDraft() {
    focusQuestion.current = true
    setSubmitted(false)
  }
  function handleBackdrop(event) {
    if (event.target === event.currentTarget) onClose()
  }

  return createPortal(
    <div
      className="purchase-overlay inquiry-overlay"
      onMouseDown={handleBackdrop}
      ref={overlayRef}
    >
      <div
        className="purchase-dialog inquiry-sheet" ref={dialogRef}
        data-submitted={submitted}
        role="dialog"
        aria-modal="true"
        aria-labelledby={submitted ? confirmationId : titleId}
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
            <h3 ref={successRef} id={confirmationId} tabIndex={-1}
              className="type-v2 type-v2--h3 inquiry-sheet__confirmation">
              запрос подготовлен
            </h3>
            <div className="inquiry-sheet__next">
              <div className="inquiry-sheet__confirmation-work">
                <A_Typography system="v2" variant="artwork-title">{artwork.title}</A_Typography>
                {artwork.artist && <A_Typography system="v2" variant="body-small">{artwork.artist}</A_Typography>}
              </div>
              <A_Typography system="v2" variant="body-small">
                Откройте черновик в почте и отправьте его, когда будете готовы
              </A_Typography>
              <A_EditorialLink className="inquiry-sheet__email" href={draftHref}>
                открыть письмо
              </A_EditorialLink>
              <div className="inquiry-sheet__next-controls">
                <button type="button" className="inquiry-sheet__text-button" onClick={copyDraft}>
                  скопировать текст
                </button>
                <button type="button" className="inquiry-sheet__text-button" onClick={editDraft}>
                  изменить запрос
                </button>
              </div>
              <div className="inquiry-sheet__status">
                <A_Typography system="v2" variant="body-small" role="status">{copyStatus}</A_Typography>
                {copyStatus && <A_Typography system="v2" variant="body-small">
                  Написать на <a href={emailHref}>{SPACE.collaborationEmail}</a>
                </A_Typography>}
              </div>
              {copyStatus.startsWith('Текст выделен') && (
                <textarea className="a-input inquiry-sheet__draft" aria-label="Текст запроса"
                  ref={(field) => {
                    if (field) {
                      field.focus()
                      field.select()
                    }
                  }} value={draft} readOnly rows={5} />
              )}
            </div>
          </section>
        ) : (
          <form className="inquiry-sheet__form" ref={formRef} noValidate onSubmit={submit}>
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
                    onSelect={selectPurpose}
                    group="purpose"
                  >
                    {title}
                  </M_SelectableOption>
                ))}
              </div>
              <A_Typography system="v2" variant="body-small" className="inquiry-sheet__hint">
                Можно не выбирать
              </A_Typography>
            </fieldset>
            <div className="inquiry-sheet__followup" ref={followupRef}>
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
                          onSelect={selectSpace}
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
                    value={form.context.project || ''}
                    onChange={updateContext}
                  />
                </div>
              )}
              {form.purpose === 'gift' && (
                <M_FormField
                  id="context"
                  label="Что важно при выборе подарка? (необязательно)"
                  placeholder="Пожелания или сроки"
                  value={form.context.gift || ''}
                  onChange={updateContext}
                />
              )}
              {form.purpose === 'other' && (
                <M_FormField
                  id="context"
                  label="Комментарий к запросу (необязательно)"
                  placeholder="Ваш комментарий"
                  value={form.context.other || ''}
                  onChange={updateContext}
                />
              )}
              <div className="inquiry-sheet__question">
                <div className="inquiry-sheet__suggestions" role="group" aria-labelledby={suggestionsId}>
                  <A_Typography system="v2" variant="body-small" id={suggestionsId}>
                    Что можно спросить
                  </A_Typography>
                  <div className="inquiry-sheet__suggestion-list">
                    {questions.map(([label, question]) => (
                      <button className="inquiry-sheet__suggestion" type="button"
                        key={label} onClick={() => insertQuestion(question)}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <M_FormField id="question" label="Ваш вопрос (необязательно)" multiline
                  placeholder="Напишите свой вопрос или выберите подсказку"
                  value={form.question} onChange={(e) => update('question', e.target.value)} />
              </div>
            </div>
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
              <A_CTAButton type="submit" className="inquiry-sheet__prepare" pictogram={<A_WalkingPictogram />}>
                подготовить запрос
              </A_CTAButton>
            </div>
          </form>
        )}
      </div>
    </div>, document.body
  )
}
