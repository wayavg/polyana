import React from 'react'
import A_JustifiedParagraph from './A_JustifiedParagraph.jsx'

const TAGS = {
  display: 'h1',
  h1: 'h2',
  h2: 'h3',
  h3: 'h4',
  body: 'p',
  small: 'p',
  caption: 'p',
  eyebrow: 'p'
}

export default function A_Typography({
  as,
  variant = 'body',
  className = '',
  system = 'legacy',
  tone,
  outline,
  justified = false,
  children,
  ...rest
}) {
  const modernTags = { h1: 'h1', h2: 'h2', h3: 'h3', button: 'span', wordmark: 'span', 'footer-brand': 'span', 'footer-link': 'span', 'accent-caption': 'span' }
  const modern = system === 'v2'
  const RawTag = as || (modern ? modernTags[variant] : TAGS[variant]) || 'p'
  const Tag = justified && RawTag === 'p' && typeof children === 'string' ? A_JustifiedParagraph : RawTag
  const classes = modern
    ? ['type-v2', 'type-v2--' + variant, tone && 'type-v2--' + tone, className].filter(Boolean).join(' ')
    : 'type type--' + variant + ' ' + className
  const { style, ...props } = rest
  const outlineStyle = modern && outline !== undefined ? { '--type-outline': `var(--text-outline-${outline})` } : {}
  return (
    <Tag
      className={classes}
      style={{ ...style, ...outlineStyle }}
      {...props}
    >
      {children}
    </Tag>
  )
}
