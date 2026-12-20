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
    assert.ok(measure(l.text.trimEnd() + (l.hyphen ? '‐' : '')) <= width)
    if (i === lines.length - 1) assert.equal(l.track, 0)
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
  const text = 'Участники обсудили https://art.ru/anna и\u00a0серии B12 и TEO. Потом кураторы открыли выставку.'
  const lines = check(text, 204)
  for (const identifier of ['https://art.ru/anna', 'и\u00a0', 'B12','TEO']) {
    assert.ok(lines.some(l => l.text.includes(identifier)))
  }
})
test('gracefully retain native layout for a too-long unbreakable identifier', () => {
  assert.equal(compose('https://gallery.ru/not/a/linebreak', 112, 16, measure), null)
})
