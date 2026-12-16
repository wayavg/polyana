// Bind short Russian prepositions, conjunctions and particles to the next word.
// Only presentation whitespace changes; CMS strings stay intact.
export default function formatRussianText(text) {
  return text.replace(
    /(?<![\p{L}\p{N}])(?:а|и|в|во|к|ко|с|со|у|о|об|обо|на|за|по|из|от|до|без|для|при|под|над|не|ни|но|или|через|между|как)[ \t]+(?=[\p{L}\p{N}])/giu,
    match => match.trimEnd() + '\u00a0'
  )
}
