import anima from '../../assets/images/artists-hero/artist-hero-anima.png'
import circles from '../../assets/images/circles.png'
import tenderAge from '../../assets/images/artists-hero/artist-hero-tender-age.jpg'
import boots from '../../assets/images/artists-hero/artist-hero-boots.png'
import creature from '../../assets/images/artists-hero/artist-hero-creature.png'

// Keep the five approved covers and their existing artwork-grid positions.
// Two are portfolio reproductions, not purchase listings in ARTWORKS.
export const ARTIST_CATALOGUE = [
  { id: 'anima', artistId: 'ilya-shalashov', title: 'АНИМА', image: anima },
  { id: 'circles', artistId: 'anton-shulgin', title: 'Кружочки', image: circles },
  { id: 'tender-age', artistId: 'polina-uvarova', title: 'Нежный возраст', image: tenderAge },
  { id: 'boots', artistId: 'nikolai-bakulev', title: 'Сапоги-скороходы', image: boots,
    portfolioArtwork: { year: '2023', medium: 'чугун, литьё' } },
  { id: 'creature', artistId: 'vladimir-gorbunov', title: 'Существо № 1', image: creature,
    portfolioArtwork: { year: '2019', medium: 'череп косули, радиодетали, изолированный медный провод' } }
]

export function getArtistPortfolioCover(artist, selectedWorkId) {
  const cover = ARTIST_CATALOGUE.find(item => item.artistId === artist.id &&
    (!selectedWorkId || item.id === selectedWorkId))
  if (!cover?.portfolioArtwork) return null
  return { ...cover.portfolioArtwork, id: cover.id, title: cover.title, image: cover.image, artist: artist.name }
}
