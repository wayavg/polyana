import React from 'react'

// Decorative notes are editorial fragments based on the project's Notion
// brand platform, portfolio, and content prototypes, not quotations.
// Coordinates are fractions of the original 1440 × 800 composition.
const NOTES = {
  'home-hero': [
    [49, 4, 50, 'primary', 'у каждого своя рука. разные подписи остаются разными, даже когда из них складывается общий автограф.'],
    [74, 54, 25, 'secondary', 'свой почерк не стирать.']
  ],
  'home-address-screen': [
    [24, 53, 50, 'secondary', 'слои краски, стыки, следы от креплений. по ним видно, что место жило до выставки.'],
    [24, 74, 25, 'primary', 'место для разговора.']
  ],
  'home-event-screen': [
    [24, 4, 50, 'primary', 'прежняя форма уже исчезла. новая ещё не определилась. задержаться на пороге чуть дольше.']
  ],
  'home-event-screen--encore': [
    [24, 4, 50, 'secondary', 'коммунальная квартира. ремонт как повод заново решить, где кончается общее и начинается своё.']
  ],
  'home-artist-screen--1': [
    [0, 5, 48, 'secondary', 'откуда у формы берётся изгиб? не срисовать природу, а посмотреть, как она устроена.'],
    [0, 22, 48, 'primary', 'сталь сопротивляется, и это сопротивление остаётся в очертании.'],
    [50, 52, 48, 'secondary', 'при ковке не всё решено заранее. оставить место случайному повороту.']
  ],
  'home-artist-screen--2': [
    [24, 25, 50, 'primary', 'линия не осталась на листе. она вышла в комнату, обрела объём и собственную тень.']
  ],
  'home-artist-screen--3': [
    [0, 44, 48, 'secondary', 'знакомый проём, непривычный свет. уже не так ясно, где заканчивается комната.'],
    [49, 52, 32, 'primary', 'дать взгляду время освоиться.']
  ],
  'home-works-screen--ded': [
    [24, 52, 48, 'secondary', 'графит и бумага. оставить вокруг лица незаполненное место.']
  ],
  'home-exit-screen': [
    [24, 4, 50, 'primary', 'пауза между работами. не каждый переход нужно заполнять.']
  ],
  'home-about-screen': [
    [24, 4, 48, 'primary', 'за общим столом разговоры не обязаны быть об одном. так же и работы на общей выставке.'],
    [24, 35, 48, 'secondary', 'на биржевой было место для выставочных опытов. дальше дело продолжилось под другим именем.']
  ],
  'home-works-screen--pair': [
    [24, 53, 48, 'primary', 'линия огибает вазу. с другого ракурса рисунок складывается иначе.'],
    [24, 74, 25, 'secondary', 'сдвинуть точку зрения.']
  ],
  'home-works-screen--distance': [
    [0, 3, 48, 'primary', 'поначалу различимы только линии. образ проступает не сразу.'],
    [0, 27, 48, 'secondary', 'между штрихами остаются паузы. в них и собирается форма.'],
    [0, 54, 48, 'primary', 'приблизиться, чтобы увидеть нажим. отойти, чтобы увидеть лист целиком.'],
    [49, 3, 48, 'secondary', 'краем глаза видна соседняя работа. она не мешает, только меняет ритм.'],
    [49, 27, 48, 'primary', 'пусть край листа останется тихим.']
  ]
}

function HandwrittenNotes({ notes, className = 'home-notes' }) {
  return <div className={className} aria-hidden="true">
    {notes.map(([x, y, width, voice, text], i) => <p key={i}
      data-mobile-edge={x >= 49 || (x === 24 && i % 2 === 0) ? 'right' : 'left'}
      data-note-voice={voice}
      style={{ '--note-desktop-left': x + '%', '--note-desktop-width': width + '%', top: y + '%' }}>
      {text}
    </p>)}
  </div>
}

export default function M_HomeNotes({ screen }) {
  const key = screen.split(' ').reverse().find(name => NOTES[name])
  return key ? <HandwrittenNotes notes={NOTES[key]} /> : null
}

// Bring the same marginalia into the gallery rather than writing a new text layer.
const catalogueNotes = [
  NOTES['home-works-screen--distance'][3],
  NOTES['home-works-screen--distance'][0],
  NOTES['home-works-screen--distance'][1],
  NOTES['home-works-screen--pair'][0],
  NOTES['home-artist-screen--1'][2],
  NOTES['home-works-screen--distance'][2],
  NOTES['home-works-screen--pair'][1],
  NOTES['home-works-screen--distance'][4],
  NOTES['home-works-screen--ded'][0]
]

export function CatalogHandwriting({ note }) {
  const { ordinal, desktop } = note
  const [, , , voice, text] = catalogueNotes[ordinal % catalogueNotes.length]
  const top = [29, 47, 21][ordinal % 3]
  return <HandwrittenNotes notes={[[ordinal % 2 ? 49 : 0, top, 80, voice, text]]}
    className={'home-notes catalog-notes' + (desktop ? '' : ' catalog-notes--mobile-only')} />
}
