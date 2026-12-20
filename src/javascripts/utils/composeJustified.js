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
const weakFragment = (count) => count === 2 ? 1.8 : count === 3 ? .55 : 0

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
    // A title/initialism such as NON-PLACES should not be broken even
    // at its printed hyphen; the normal boundary before or after works.
    if (/\p{Lu}/u.test(value) && value === value.toUpperCase()) continue
    for (const match of value.matchAll(/[а-яё]+|[a-z]+|[-‐]/giu)) {
      const [word] = match, at = start + match.index
      if (/^[-‐]$/u.test(word)) {
        const before = text[at - 1] || '', after = text[at + 1] || ''
        if (/\p{L}/u.test(before) && /\p{L}/u.test(after) &&
            !(/\p{Lu}/u.test(before) && /\p{Lu}/u.test(after)))
          ends.push({ at: at + 1, split: true })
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
        for (const offset of splits) ends.push({
          at: at + offset, hyphen: true, split: true, wordAt: at,
          left: offset, right: word.length - offset
        })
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
  const measured = new Map()
  const cachedMeasure = line => {
    if (measured.has(line)) return measured.get(line)
    const result = measure(line)
    if (measured.size < 4096) measured.set(line, result)
    return result
  }
  const ends = possibleEnds(text)
  const regular = fitParagraph(text, width, size, cachedMeasure, false, false, ends)
  if (!regular) return null
  const space = cachedMeasure(' ')
  const old = edgeQuality(regular, space, size)
  if (old.largest <= size * .22 && old.widest <= space * 1.65) return regular

  // Refit a conspicuous word gap or edge. Keep the original breaks if the
  // second pass costs more in long hyphen runs or creates a new large dent.
  const tighter = fitParagraph(text, width, size, cachedMeasure, false, true, ends)
  if (!tighter) return regular
  const next = edgeQuality(tighter, space, size)
  return next.score < old.score * .99 && next.largest <= old.largest + size * .08 &&
    next.longest <= Math.max(2, old.longest) && next.chains <= old.chains &&
    next.hyphens <= old.hyphens + 1 && next.widest <= old.widest + size * .025
    ? tighter : regular
}

function edgeQuality(lines, space, size) {
  let squared = 0, jumps = 0, previous = null, largest = 0, under = 0
  let run = 0, longest = 0, chains = 0, hyphens = 0, widest = 0, wideGaps = 0
  for (const line of lines.slice(0, -1)) {
    const gap = line.uncovered + .4
    squared += (gap / size) ** 2
    if (previous != null) jumps += ((gap - previous) / size) ** 2
    previous = gap
    largest = Math.max(largest, gap)
    if (gap > size * .3) under++
    if (line.gaps) {
      const rendered = space + line.wordSpacing + line.track
      widest = Math.max(widest, rendered)
      wideGaps += line.gaps * Math.max(0, rendered / space - 1.35) ** 2
    }
    if (line.hyphen) hyphens++
    run = line.hyphen ? run + 1 : 0
    longest = Math.max(longest, run)
    if (run >= 3) chains++
  }
  return { score: squared + .2 * jumps + .75 * (largest / size) ** 2 + .08 * under + .38 * wideGaps,
    largest, longest, chains, hyphens, widest }
}

function fitParagraph(text, width, size, measure, allowOrphan, edgeFit, ends) {
  // Keep the cheapest path for each run of 0, 1, 2, or 3+ consecutive
  // split lines. A new line can extend two otherwise identical paths
  // differently, so keeping just one candidate per break loses information.
  const best = Array.from({ length: ends.length }, () => [])
  best[0][0] = { score: 0, run: 0 }
  const space = measure(' '), maxTrack = size * .012
  // A small reduction of ordinary word space can fit the next syllable or
  // word without compressing lettering. It must still be a clear word gap.
  const minExtraSpace = -Math.min(size * (edgeFit ? .125 : .10), space * (edgeFit ? .5 : .42))
  if (!(space > 0)) return null
  for (let i = 0; i < ends.length - 1; i++) {
    if (!best[i].length) continue
    for (let j = i + 1; j < ends.length; j++) {
      const start = ends[i], end = ends[j]
      const line = text.slice(start.at, end.at).trimEnd()
      const glyphs = line + (end.hyphen ? HYPHEN : '')
      const natural = measure(glyphs)
      const spare = width - natural - .4 // subpixel font/layout rounding
      const last = j === ends.length - 1
      const gaps = (line.match(/[ \u00a0\u202f]/g) || []).length
      // Do not put the remainder of an already split word on a line of its
      // own at the end of the paragraph (e.g. «фетке.» or «ке.»).
      if (!allowOrphan && last && start.split && !gaps) continue
      if (spare < (last ? 0 : gaps * minExtraSpace)) {
        // Removing the discretionary hyphen at the end of the next word may still fit.
        if (spare < gaps * minExtraSpace - size) break
        continue
      }
      const characters = [...glyphs].length
      const track = last ? 0 : Math.min(maxTrack, Math.max(0,
        (spare - gaps * size * .06) / Math.max(1, characters)))
      const stretch = (spare - track * characters) / Math.max(1, gaps)
      // A few very wide spaces make visible holes even on an otherwise
      // well-filled line. Cap the painted gap, including the glyph's normal
      // advance and tracking. Sparse lines get a stricter ceiling.
      const sparse = gaps <= 3
      const gapLimit = Math.min(size * (sparse ? .42 : .48), space * (sparse ? 1.75 : 1.92))
      const maxExtraSpace = Math.max(0, gapLimit - space - track)
      const wordSpacing = last || !gaps ? 0 : Math.min(stretch, maxExtraSpace)
      const uncovered = Math.max(0, spare - track * characters - wordSpacing * gaps)
      const ragged = !last && uncovered > 1
      const pressure = wordSpacing / space
      const spacingCost = pressure >= 0 ? 1.2 * pressure ** 2 + 1.15 * pressure ** 4 : 7 * pressure ** 2

      // Allow hard breaks at existing hyphens, but prefer intact words and
      // avoid dangling fragments and clusters of hyphens across the column.
      const split = end.hyphen
        ? 1.65 + weakFragment(end.left) + weakFragment(end.right)
        : end.split ? .45 : 0
      const resplit = start.hyphen && end.hyphen && start.wordAt === end.wordAt ? 7 : 0
      const lastLength = last && i && natural < width * .26 ? 2.7 * (1 - natural / (width * .26)) : 0
      // A soft edge a few pixels short is more readable than another
      // forced split or a conspicuous hole. Large dents still cost more.
      const softEdge = Math.max(0, uncovered / size - .12)
      const irregular = softEdge ? 1.3 + (edgeFit ? 14 : 6.8) * softEdge ** 2 : 0
      const cost = last ? lastLength : 1 + spacingCost + irregular + split + resplit
      for (const previous of best[i]) {
        if (!previous) continue
        const run = end.split ? Math.min(3, previous.run + 1) : 0
        const consecutive = (run === 2 ? 3.2 : run === 3 ? (previous.run === 3 ? 12 : 7) : 0) * (edgeFit ? 1.8 : 1)
        const score = previous.score + cost + consecutive
        if (!best[j][run] || score < best[j][run].score)
          best[j][run] = { score, at: i, previous, run, track, wordSpacing, ragged, uncovered, gaps }
      }
    }
  }
  let state = best.at(-1)[0]
  if (!state) return allowOrphan ? null : fitParagraph(text, width, size, measure, true, edgeFit, ends)
  const lines = []
  for (let j = ends.length - 1; j > 0;) {
    const { at, previous, track, wordSpacing, ragged, uncovered, gaps } = state
    lines.push({ text: text.slice(ends[at].at, ends[j].at),
      hyphen: !!ends[j].hyphen, ragged, track, wordSpacing, uncovered, gaps })
    j = at
    state = previous
  }
  return lines.reverse()
}
