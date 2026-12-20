import test from 'node:test'
import assert from 'node:assert/strict'
import compose from '../src/javascripts/utils/composeJustified.js'

// Proportional approximation for deterministic algorithm/integrity tests.
// Browser acceptance additionally measures rendered glyphs in the real font.
const measure = s => [...s].reduce((n, c) => n + (/[ \u00a0]/u.test(c) ? 4 : 8), 0)
const intro = 'Выставки, тексты и программу делают художники, кураторы и организаторы. '
const copy = 'В небольшой мастерской на Биржевой линии, 12, открылась выставка «Земляничная поляна», которую курировал Антон Шульгин. '
const check = (text, width) => {
  const lines = compose(text, width, 16, measure)
  assert.ok(lines)
  assert.equal(lines.map(l => l.text).join(''), text)
  for (const [i, l] of lines.entries()) {
    assert.ok(l.track >= 0 && l.track <= .192)
    assert.ok(!(l.text.startsWith(' ')))
    assert.ok(!/^[,.;:!?»)}\]]/u.test(l.text))
    const glyphs = l.text.trimEnd() + (l.hyphen ? '‐' : '')
    const spaces = (glyphs.match(/[ \u00a0\u202f]/g) || []).length
    const paintedWidth = measure(glyphs) + [...glyphs].length * l.track + spaces * l.wordSpacing
    assert.ok(paintedWidth <= width)
    if (spaces) {
      const rendered = 4 + l.wordSpacing + l.track
      const ceiling = Math.min(16 * (spaces <= 3 ? .42 : .48), 4 * (spaces <= 3 ? 1.75 : 1.92))
      assert.ok(rendered >= 2 && rendered <= ceiling + .00001)
    }
    if (i === lines.length - 1) assert.deepEqual([l.track, l.wordSpacing], [0, 0])
  }
  return lines
}
test('long editorial copy keeps original punctuation, text and case', () => {
  const text = (intro + copy + 'Свойства материала определяют форму объектов. ').repeat(14).trim()
  for (const width of [168,312,715]) check(text, width)
})
test('Latin and Russian dictionary splits do not insert characters into source text', () => {
  const text = 'Переосмысление художественного пространства — international architectural transformations.'
  const lines = check(text, 148)
  assert.ok(lines.some(l => l.hyphen))
})
test('URLs, abbreviations and alphanumeric names are not split', () => {
  const text = 'Участники обсудили https://art.ru/anna и\u00a0серии B12 и TEO. NON-PLACES. Потом кураторы открыли выставку.'
  const lines = check(text, 204)
  for (const identifier of ['https://art.ru/anna', 'и\u00a0', 'B12','TEO', 'NON-PLACES']) {
    assert.ok(lines.some(l => l.text.includes(identifier)))
  }
})
test('gracefully retain native layout for a too-long unbreakable identifier', () => {
  assert.equal(compose('https://gallery.ru/not/a/linebreak', 112, 16, measure), null)
})

test('a late dictionary split does not leave a final line made of a word ending', () => {
  const text = 'Давайте дружить! Будем безразмерно рады придумать вместе выставку, кинопоказ или\u00a0что-нибудь, чему ещё нет названия. Пишите, даже если идея пока только на\u00a0салфетке.'
  for (const width of [144, 216, 248, 304, 355, 362, 380]) {
    const lines = check(text, width)
    assert.ok(/(?:^|\s)салфетке\./u.test(lines.at(-1).text), JSON.stringify(lines))
  }
})

test('retain readable fallback if a last fragment is unavoidable', () => {
  const text = 'Непротивопоставление.'
  const lines = check(text, 100)
  assert.ok(lines.length > 1)
  assert.ok(lines.slice(0, -1).every(line => line.hyphen))
})

test('a bounded gap can leave a soft interior edge without adding split lines', () => {
  const text = 'Владимир Горбунов сталкивает академический рисунок с детской непосредственностью и пересматривает привычные правила изображения.'
  const width = 173
  const lines = check(text, width)
  const miss = lines.slice(0, -1).map(l => {
    const glyphs = l.text.trimEnd() + (l.hyphen ? '‐' : '')
    const spaces = (glyphs.match(/[ \u00a0\u202f]/g) || []).length
    return width - measure(glyphs) - [...glyphs].length * l.track - spaces * l.wordSpacing
  })
  assert.ok(Math.max(...miss) < 11)
  assert.equal(lines.filter(l => l.hyphen).length, 3)
})
