import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import A_FilterResetButton from '../atoms/A_FilterResetButton.jsx'
import '../../stylesheets/mobile-catalog-filters.css'

const formatKind = kind => kind === 'Живопись' ? 'Картины' : kind
const firstResult = toolbar => toolbar?.closest('.folio--catalog')?.querySelector('.folio-art, .empty-state')

function CatalogSelect({ label, allLabel, items, value, onChange, open, onOpen, onClose, format = item => item }) {
  // Preserve a selected value from an old link until the visitor resets it.
  const choices = ['', ...(value && !items.includes(value) ? [value, ...items] : items)]
  const title = item => item ? format(item) : allLabel
  const selected = Math.max(0, choices.indexOf(value))
  const [active, setActive] = useState(selected)
  const current = Math.min(active, choices.length - 1)
  const trigger = useRef(null)
  const list = useRef(null)
  const field = useRef(null)
  const search = useRef({ text: '', at: 0 })
  const id = useId()
  const optionId = index => id + '-option-' + index

  const show = () => {
    search.current = { text: '', at: 0 }
    setActive(selected)
    onOpen()
  }
  const dismiss = () => {
    onClose()
    trigger.current?.focus({ preventScroll: true })
  }
  const choose = index => {
    dismiss()
    onChange(choices[index])
  }

  useLayoutEffect(() => {
    if (open) list.current?.focus({ preventScroll: true })
  }, [open])
  useLayoutEffect(() => {
    const box = list.current
    const item = box?.children[current]
    if (!box || !item) return
    const bottom = item.offsetTop + item.offsetHeight
    if (item.offsetTop < box.scrollTop) box.scrollTop = item.offsetTop
    else if (bottom > box.scrollTop + box.clientHeight) box.scrollTop = bottom - box.clientHeight
  }, [open, current])
  useEffect(() => {
    if (!open) return
    const outside = event => {
      if (!field.current?.contains(event.target)) onClose()
    }
    const onPageScroll = () => {
      if (document.activeElement === list.current) dismiss()
      else onClose()
    }
    window.addEventListener('pointerdown', outside, true)
    window.addEventListener('scroll', onPageScroll, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', outside, true)
      window.removeEventListener('scroll', onPageScroll)
    }
  }, [open, onClose])

  const onListKey = event => {
    const key = event.key
    if (key === 'Escape') { event.preventDefault(); event.stopPropagation(); dismiss(); return }
    if (key === 'Enter' || key === ' ') { event.preventDefault(); choose(current); return }
    if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Home' || key === 'End') {
      event.preventDefault()
      setActive(key === 'Home' ? 0 : key === 'End' ? choices.length - 1 :
        Math.max(0, Math.min(choices.length - 1, current + (key === 'ArrowDown' ? 1 : -1))))
      return
    }
    if (key.length !== 1 || event.altKey || event.ctrlKey || event.metaKey) return
    const letter = key.toLocaleLowerCase('ru')
    if (!/^[\p{L}\p{N}]$/u.test(letter)) return
    event.preventDefault()
    const time = performance.now()
    const prior = time - search.current.at < 750 ? search.current.text : ''
    const text = prior === letter ? letter : prior + letter
    const find = prefix => {
      for (let step = 1; step <= choices.length; step++) {
        const index = (current + step) % choices.length
        if (title(choices[index]).toLocaleLowerCase('ru').startsWith(prefix)) return index
      }
      return -1
    }
    const found = find(text), fallback = found < 0 ? find(letter) : found
    search.current = { text: found < 0 ? letter : text, at: time }
    if (fallback >= 0) setActive(fallback)
  }

  return <div ref={field} className="mobile-catalog-filters__field">
    <button type="button" className="mobile-catalog-filters__trigger" ref={trigger}
      aria-label={label} aria-describedby={id + '-value'} aria-haspopup="listbox"
      aria-expanded={open} aria-controls={open ? id : undefined}
      onMouseDown={event => { if (open) event.preventDefault() }}
      onClick={() => open ? dismiss() : show()}
      onKeyDown={event => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
        event.preventDefault()
        show()
      }}>
      <span className="mobile-catalog-filters__label" id={id + '-value'}>{title(value)}</span>
      <svg className="mobile-catalog-filters__chevron" aria-hidden="true" focusable="false"
        width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M3 6l5 5 5-5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </button>
    {open && <div ref={list} id={id} role="listbox" tabIndex={0} aria-label={label}
      aria-activedescendant={optionId(current)} className="mobile-catalog-filters__list"
      onKeyDown={onListKey} onBlur={onClose}>
      {choices.map((item, index) => <div key={item} role="option" id={optionId(index)}
        className="mobile-catalog-filters__option" aria-selected={item === value} data-active={index === current}
        onMouseDown={event => event.preventDefault()}
        onPointerEnter={event => { if (event.pointerType === 'mouse') setActive(index) }}
        onClick={() => choose(index)}>{title(item)}</div>)}
    </div>}
  </div>
}

export default function O_MobileCatalogFilters({ kind, author, kinds, authors, hasFilters, onChange, onReset }) {
  const toolbarRef = useRef(null)
  const returnToResults = useRef(false)
  const [openField, setOpenField] = useState(null)
  const closeField = key => setOpenField(field => field === key ? null : field)

  const rememberScroll = () => {
    const toolbar = toolbarRef.current
    const leading = firstResult(toolbar)
    returnToResults.current = Boolean(leading &&
      leading.getBoundingClientRect().top < toolbar.getBoundingClientRect().bottom - 12)
  }
  const change = (key, previous, next) => {
    if (previous === next) return
    rememberScroll()
    onChange(key, next)
  }
  const reset = (event) => {
    if (!hasFilters) return
    setOpenField(null)
    rememberScroll()
    if (event.detail === 0) toolbarRef.current?.querySelector('.mobile-catalog-filters__trigger')?.focus({ preventScroll: true })
    onReset()
  }

  useLayoutEffect(() => {
    if (!returnToResults.current) return
    returnToResults.current = false
    const toolbar = toolbarRef.current
    const leading = firstResult(toolbar)
    if (!leading) return
    // Do not move the document for a filter chosen near the top. Deep in
    // the catalogue, bring the new first result below the fixed toolbar.
    const dest = window.scrollY + leading.getBoundingClientRect().top - toolbar.getBoundingClientRect().bottom - 16
    window.scrollTo(0, Math.max(0, dest))
  }, [kind, author])

  return <div ref={toolbarRef} className="mobile-catalog-filters" role="region" aria-label="Фильтры каталога работ">
    <CatalogSelect label="Вид работы и материал" open={openField === 'kind'}
      onOpen={() => setOpenField('kind')} onClose={() => closeField('kind')} allLabel="Все виды" items={kinds} value={kind}
      onChange={value => change('kind', kind, value)} format={formatKind} />
    <CatalogSelect label="Художник" open={openField === 'author'}
      onOpen={() => setOpenField('author')} onClose={() => closeField('author')} allLabel="Все художники" items={authors} value={author}
      onChange={value => change('author', author, value)} />
    {hasFilters && <A_FilterResetButton className="mobile-catalog-filters__reset" onClick={reset} />}
  </div>
}
