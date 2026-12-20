/*! @preserve
hyphen 1.14.1 — https://github.com/ytiurin/hyphen
ISC License (ISC)

Copyright (c) 2026, Yevhen Tiurin <yevhentiurin@gmail.com>

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

Hyphenation patterns from hyph-utf8 (unmodified via hyphen's language modules).
Russian: Copyright (C) 1999–2003 Alexander I. Lebedev. LPPL 1.2 or later.
Source: https://github.com/ytiurin/hyphen/blob/1e4217cb0008c80665dd3a3c54ee62336fd1bf76/tex/hyph-ru.tex
License: https://www.latex-project.org/lppl/lppl-1-2.txt
American English: Copyright (C) 1990, 2004, 2005 Gerard D.C. Kuiken.
Copying and distribution of this file, with or without modification,
are permitted in any medium without royalty provided the copyright
notice and this notice are preserved.
Source: https://github.com/ytiurin/hyphen/blob/1e4217cb0008c80665dd3a3c54ee62336fd1bf76/tex/hyph-en-us.tex
*/
// Pick a sequence of legal line endings for the entire paragraph rather
// than stretching the spaces left by each greedy line independently.
import ru from 'hyphen/ru/index.js'
import en from 'hyphen/en-us/index.js'

const cache = new Map()
const HYPHEN = '‐'

function possibleEnds(text) {
  const ends = [{ at: 0 }]
  // Split inside plain words only. URL/email/code fragments, uppercase
  // abbreviations and alphanumeric identifiers remain indivisible.
  for (const token of text.matchAll(/ +|[^ ]+/gu)) {
    const [value] = token, start = token.index
    if (value[0] === ' ') {
      if (!/^[,.;:!?»)}\]—–]/u.test(text.slice(start + value.length)))
        ends.push({ at: start + value.length })
      continue
    }
    if (/(?:https?:|www\.|[@_/#=]|[a-z]\.[a-z]|[\p{L}]\d|\d[\p{L}])/iu.test(value)) continue
    for (const match of value.matchAll(/[а-яё]+|[a-z]+|[-‐]/giu)) {
      const [word] = match, at = start + match.index
      if (/^[-‐]$/u.test(word)) {
        if (/\p{L}/u.test(text[at-1] || '') && /\p{L}/u.test(text[at+1] || ''))
          ends.push({ at: at + 1 })
      } else if (word.length >= 5 && word !== word.toUpperCase()) {
        let splits = cache.get(word)
        if (!splits) {
          let offset = 0
          splits = (/[а-яё]/iu.test(word) ? ru : en).hyphenateSync(word.toLowerCase()).split('\u00ad')
            .slice(0, -1).map(part => (offset += part.length))
            .filter(i => i >= 2 && word.length - i >= 2)
          if (cache.size > 4096) cache.clear()
          cache.set(word, splits)
        }
        for (const offset of splits) ends.push({ at: at + offset, hyphen: true })
      }
    }
  }
  if (ends.at(-1).at !== text.length) ends.push({ at: text.length })
  return ends
}

// With standard string contents only. Markup, links, user-selectable forms
// and web fonts without a usable measurement surface keep native wrapping.
export default function composeJustified(text, width, size, measure) {
  if (!text || text.length > 12000 || !width || width < size * 6) return null
  const ends = possibleEnds(text)
  const best = Array(ends.length).fill(null)
  best[0] = { score: 0 }
  const space = measure(' '), maxTrack = size * 0.012
  if (!(space > 0)) return null
  for (let i = 0; i < ends.length - 1; i++) {
    if (!best[i]) continue
    for (let j = i + 1; j < ends.length; j++) {
      const line = text.slice(ends[i].at, ends[j].at).trimEnd()
      const natural = measure(line + (ends[j].hyphen ? HYPHEN : ''))
      const spare = width - natural - 0.35 // subpixel font/layout rounding
      if (spare < 0) {
        // Removing the discretionary hyphen at the end of the next word may still fit.
        if (spare < -size) break
        continue
      }
      const last = j === ends.length - 1
      const gaps = (line.match(/[ \u00a0]/g) || []).length
      // Some narrow columns need an isolated word (or part of one).
      // Let this one line remain ragged rather than forfeiting the paragraph.
      const track = last ? 0 : Math.min(maxTrack, Math.max(0,
        (spare - gaps * space * 0.22) / Math.max(1, line.length)))
      const stretch = Math.max(0, spare - track * line.length) / (Math.max(1, gaps) * space)
      // Avoid isolated last fragments and consecutive end-of-line hyphens;
      // keeping word spaces even is more important than avoiding every hyphen.
      const ragged = !last && (!gaps ||
        (1 + stretch) * space > Math.max(2.7 * space, size * .67))
      const cost = last ? (i && natural < width * .19 ? 1.8 : 0)
        : .75 + (ragged ? 22 : 0) + 3 * stretch ** 2 + (ends[j].hyphen ? .85 : 0) +
          (ends[j].hyphen && ends[i].hyphen ? .5 : 0)
      const score = best[i].score + cost
      if (!best[j] || score < best[j].score) best[j] = { score, previous: i, track,
        ragged }
    }
  }
  if (!best.at(-1)) return null
  const lines = []
  for (let j = ends.length - 1; j > 0;) {
    const { previous, track } = best[j]
    lines.push({ text: text.slice(ends[previous].at, ends[j].at),
      hyphen: !!ends[j].hyphen, ragged: best[j].ragged, track })
    j = previous
  }
  return lines.reverse()
}
