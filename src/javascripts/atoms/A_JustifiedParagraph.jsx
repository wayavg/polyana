import React, { useEffect, useRef, useState } from 'react'
import composeJustified from '../utils/composeJustified.js'
import '../../stylesheets/justified-paragraph.css'

export default function A_JustifiedParagraph({ children, ...props }) {
  // Native readable text is the initial/fallback representation. CMS strings,
  // word boundaries and nonbreaking spaces are never edited.
  const text = children.replaceAll('\u00ad', '')
  const ref = useRef(null)
  const [lines, setLines] = useState(undefined)
  useEffect(() => {
    const node = ref.current
    if (!window.ResizeObserver) return
    const ctx = document.createElement('canvas').getContext('2d')
    if (!ctx) return
    let frame = 0, alive = true, lastKey = ''
    const fit = () => {
      if (!alive) return
      const css = getComputedStyle(node), size = parseFloat(css.fontSize)
      const width = node.getBoundingClientRect().width - parseFloat(css.paddingLeft)
        - parseFloat(css.paddingRight) - parseFloat(css.borderLeftWidth) - parseFloat(css.borderRightWidth)
      const font = css.fontStyle + ' ' + css.fontWeight + ' ' + css.fontSize + ' ' + css.fontFamily
      const key = font + '|' + width.toFixed(2) + '|' + css.textAlign
      if (key === lastKey) return
      lastKey = key
      ctx.font = font
      setLines(css.textAlign === 'justify' ? composeJustified(text, width, size,
        value => ctx.measureText(value).width) : undefined)
    }
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(fit) }
    const fontsChanged = () => { lastKey = ''; schedule() }
    const observer = new ResizeObserver(schedule)
    observer.observe(node)
    document.fonts?.ready.then(() => { if (alive) fontsChanged() })
    document.fonts?.addEventListener('loadingdone', fontsChanged)
    schedule()
    return () => {
      alive = false; observer.disconnect(); cancelAnimationFrame(frame)
      document.fonts?.removeEventListener('loadingdone', fontsChanged)
    }
  }, [text])
  return <p {...props} ref={ref}>{lines ? lines.map((line, i) => {
    const visible = line.text.trimEnd(), separator = line.text.slice(visible.length)
    return <span key={i} className="editorial-line" data-hyphen={line.hyphen || undefined}
      data-natural={line.ragged || undefined} style={{ letterSpacing: line.track + 'px', wordSpacing: line.wordSpacing + 'px' }}>
      {visible}{separator && <span className="editorial-line__space">{separator}</span>}
    </span>
  }) : lines === null ? <span className="editorial-unfit">{children}</span> : children}</p>
}
