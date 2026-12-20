export const paths = {
  home: '/',
  works: '/works',
  artwork: (slug) => '/works/' + encodeURIComponent(slug),
  artists: '/artists',
  artist: (slug) => '/artists/' + encodeURIComponent(slug),
  events: '/events',
  event: (slug) => '/events/' + encodeURIComponent(slug),
  about: '/about',
  data: '/data'
}

export const SECTION_LINKS = [
  { to: paths.works, title: 'Работы' },
  { to: paths.artists, title: 'Художники' },
  { to: paths.events, title: 'События' },
  { to: paths.about, title: 'О Поляне' }
]
