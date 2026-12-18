// Bind short Russian prepositions, conjunctions and particles to the next word.
// Only presentation whitespace changes; CMS strings stay intact.
export default function formatRussianText(text) {
  return text.replace(
    /(?<![\p{L}\p{N}])(?:а|и|в|во|к|ко|с|со|у|о|об|обо|на|за|по|из|от|до|без|для|при|под|над|не|ни|но|или|через|между|как)[ \t]+(?=[\p{L}\p{N}])/giu,
    match => match.trimEnd() + '\u00a0'
  )
}

// Editorial breakpoints keep justified artist columns readable in browsers
// without a Russian hyphenation dictionary. The stored copy stays untouched.
const artistHyphenation = Object.fromEntries([
  'ис-сле-ду-ет', 'со-сто-я-ния', 'пе-ре-хо-да', 'не-опре-де-лён-но-сти',
  'жи-во-пись', 'ин-стал-ля-ции', 'ви-део-арт', 'аб-стракт-ные', 'ар-хи-тек-тур-ные',
  'про-стран-ство', 'про-стран-стве', 'пе-ре-хо-дит', 'со-зер-ца-ния',
  'во-вле-че-нию', 'за-мед-ле-нию', 'изу-ча-ет', 'воз-ни-ка-ют', 'при-род-ные',
  'пе-ре-но-сит', 'прин-ци-пы', 'скульп-ту-ру', 'объ-ек-ты', 'гра-фи-ку',
  'свой-ства', 'ма-те-ри-а-ла', 'ста-но-вят-ся', 'ри-су-нок', 'вы-хо-дит',
  'пре-вра-щая', 'при-ду-ман-ные', 'сю-же-ты', 'ме-тал-ла', 'ке-ра-ми-ки',
  'об-ре-та-ют', 'фак-ту-ру', 'при-сут-ствие',
].map(word => [word.replaceAll('-', ''), word.replaceAll('-', '\u00ad')]))

export function formatArtistDescription(text) {
  return formatRussianText(text).replace(/\p{L}+/gu, word => {
    const marked = artistHyphenation[word.toLowerCase()]
    return marked ? word[0] + marked.slice(1) : word
  })
}
