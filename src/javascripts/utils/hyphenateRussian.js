// Optional Russian hyphenation points for the current editorial vocabulary.
// Keep source data unchanged; soft hyphens are added only when rendering text.
const patterns = [
  'ис-следу-ет', 'со-стоя-ния', 'пе-ре-хо-да',
  'не-опре-де-лён-но-сти', 'жи-во-пись', 'ин-стал-ля-ции', 'ви-деоарт',
  'аб-стракт-ные', 'ар-хи-тек-тур-ные', 'мо-ти-вы', 'соз-да-ют',
  'про-стран-ство', 'пе-ре-хо-дит', 'со-зер-ца-ния', 'во-вле-че-нию',
  'за-мед-ле-нию', 'изу-ча-ет', 'воз-ни-ка-ют', 'при-род-ные',
  'пе-ре-но-сит', 'прин-ци-пы', 'скульп-ту-ру', 'гра-фи-ку',
  'свой-ства', 'ма-те-риа-ла', 'ста-но-вят-ся', 'ри-су-нок',
  'пре-де-лы', 'пре-вра-щая', 'при-ду-ман-ные', 'сю-же-ты',
  'ме-тал-ла', 'ке-ра-ми-ки', 'об-ре-та-ют', 'фак-ту-ру',
  'при-сут-ствие', 'про-стран-стве'
]

const dictionary = new Map(patterns.map(pattern => [
  pattern.replace(/-/g, ''),
  pattern.replace(/-/g, '\u00ad')
]))

export default function hyphenateRussian(text) {
  return text.replace(/[А-Яа-яЁё]+/g, word => {
    const pattern = dictionary.get(word.toLowerCase())
    if (!pattern) return word
    let index = 0
    return pattern.replace(/[а-яё]/g, () => word[index++])
  })
}
