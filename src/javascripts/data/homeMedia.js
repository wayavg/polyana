// Optional original assets are resolved by Webpack and emitted with content hashes.
// Keeping them optional allows the existing site to build before asset upload.
const media = require.context('../../assets', true, /(?:(?:team-green|team-bright|team-bright-history|home-texture|paradise-exhibition)\.(?:png|webp)|podpod-29-100-outline\.otf|home-exit\.svg)$/)
const find = name => {
  const key = media.keys().find(path => path.endsWith('/' + name))
  return key ? media(key) : undefined
}

export const HOME_MEDIA = {
  greenPhoto: find('team-green.png') || find('team-green.webp'),
  brightPhoto: find('team-bright.png') || find('team-bright.webp'),
  historyPhoto: find('team-bright-history.webp') || find('team-bright.png') || find('team-bright.webp'),
  texture: find('home-texture.webp') || find('home-texture.png'),
  paradisePhoto: find('paradise-exhibition.png') || find('paradise-exhibition.webp'),
  exitGraphic: find('home-exit.svg'),
  handwritten: find('podpod-29-100-outline.otf')
}
