// Optional original assets are resolved by Webpack and emitted with content hashes.
// Keeping them optional allows the existing site to build before asset upload.
const media = require.context('../../assets', true, /(?:(?:team-green|team-bright|home-texture)\.(?:png|webp)|podpod-29-100-outline\.otf)$/)
const find = name => {
  const key = media.keys().find(path => path.endsWith('/' + name))
  return key ? media(key) : undefined
}

export const HOME_MEDIA = {
  greenPhoto: find('team-green.png') || find('team-green.webp'),
  brightPhoto: find('team-bright.png') || find('team-bright.webp'),
  texture: find('home-texture.png') || find('home-texture.webp'),
  handwritten: find('podpod-29-100-outline.otf')
}
