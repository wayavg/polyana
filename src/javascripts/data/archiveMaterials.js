// Photographs from the exhibition folders in Polyana’s archive.
// Зёрна: Ilya Shalashov’s portfolio, p. 15 (2025 edition shown at Земляничная поляна).
// Девятый цвет: object captions from the organizer’s Telegram posts 480 and 520.
import asset1 from '../../assets/images/archive-exhibitions/album-expo-0.webp'
import asset2 from '../../assets/images/archive-exhibitions/catharsis-expo-1.webp'
import asset3 from '../../assets/images/archive-exhibitions/catharsis-expo-0.webp'
import asset4 from '../../assets/images/archive-exhibitions/raskopki-expo-1.webp'
import asset5 from '../../assets/images/archive-exhibitions/raskopki-expo-0.webp'
import asset6 from '../../assets/images/archive-exhibitions/redaktura-expo.webp'
import asset7 from '../../assets/images/archive-exhibitions/sdayotsya-komnata-expo-1.webp'
import asset8 from '../../assets/images/archive-exhibitions/sdayotsya-komnata-expo-0.webp'
import asset9 from '../../assets/images/archive-exhibitions/zemlyanichnaya-polyana-expo-1.webp'
import asset10 from '../../assets/images/archive-exhibitions/zerna-2025.webp'

export const ARCHIVE_MATERIALS = {
  "album": {
    photos: [
      { src: asset1, width: 1600, height: 1200, alt: "Работы по мотивам гербария на стенах выставки «Альбом»" }
    ]
  },
  "catharsis": {
    photos: [
      { src: asset2, width: 1146, height: 1600, alt: "Графический лист на выставке CATHARSIS" },
      { src: asset3, width: 1067, height: 1600, alt: "Работа с процарапанными линиями на выставке CATHARSIS" }
    ]
  },
  "raskopki": {
    photos: [
      { src: asset4, width: 1067, height: 1600, alt: "Подвесные звучащие объекты в экспозиции «Раскопок напряжения»" },
      { src: asset5, width: 1067, height: 1600, alt: "Фрагмент экспозиции с травой на переднем плане" }
    ]
  },
  "redaktura": {
    photos: [
      { src: asset6, width: 960, height: 1280, alt: "Картина Владимира Горбунова на выставке «Редактура»" }
    ]
  },
  "sdayotsya-komnata": {
    photos: [
      { src: asset7, width: 1280, height: 720, alt: "Цветные растительные формы на стене выставки Антона Батанова" },
      { src: asset8, width: 1280, height: 720, alt: "Общий вид той же экспозиции" }
    ]
  },
  "zemlyanichnaya-polyana": {
    photos: [
      { src: asset9, width: 1072, height: 1600, alt: "Портрет на тёмном листе в экспозиции «Земляничной поляны»" }
    ],
    works: [
      { id: "zerna-2025", title: "Зёрна", artist: "Илья Шалашов", image: asset10, width: 1600, height: 667, alt: "Пять кованых объектов Ильи Шалашова на постаментах", archiveOnly: true, year: "2025", medium: "кованые объекты", artistId: "ilya-shalashov" }
    ]
  }
}
