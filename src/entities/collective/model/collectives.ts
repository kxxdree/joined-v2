import band1 from '@shared/assets/images/collectives/band-1.jpg'
import band2 from '@shared/assets/images/collectives/band-2.jpg'
import band3 from '@shared/assets/images/collectives/band-3.jpg'
import band4 from '@shared/assets/images/collectives/band-4.jpg'
import { demoPhotoUrl } from '@shared/lib'
import type { Collective } from './types'

// Демокаталог: вымышленные объединения и участники.
export const collectives: Collective[] = [
  { slug: 'signal', name: 'Сигнал', city: 'moscow', genres: ['electronic'], short: 'Ночные сеты, плотный грув и встречи на танцполе.', description: 'Объединение диджеев, которые исследуют хаус, техно и брейкбит. Собираем длинные b2b-сеты, приглашаем друзей за пульт и каждый раз выбираем новую площадку — от камерного бара до большой сцены.', members: [{ name: 'NIKA' }, { name: 'LOW FREQUENCY' }, { name: 'MOTION' }], photo: band3, gallery: [demoPhotoUrl('dj', 1), demoPhotoUrl('crowd', 2), demoPhotoUrl('dj', 2), demoPhotoUrl('crowd', 4), demoPhotoUrl('crowd', 5), demoPhotoUrl('dj', 3)],
    contacts: {},
  },
  { slug: 'volna', name: 'Волна', city: 'moscow', genres: ['electronic', 'pop'], short: 'Диско, хаус и музыка, под которую хочется остаться до утра.', description: 'Команда селекторов с любовью к диско, фанку и мелодичной электронике. Наши вечера начинаются с неспешных виниловых сетов и постепенно превращаются в общий танец.', members: [{ name: 'LUNA' }, { name: 'SLOW DANCE' }, { name: 'YUKI' }], photo: band1, gallery: [demoPhotoUrl('crowd', 6), demoPhotoUrl('dj', 0), demoPhotoUrl('crowd', 7)],
    contacts: {},
  },
  { slug: 'ritm', name: 'Ритм', city: 'moscow', genres: ['hiphop', 'electronic'], short: 'Ломаные ритмы, хип-хоп и неожиданные музыкальные пересечения.', description: 'Независимое объединение диджеев и битмейкеров. Соединяем хип-хоп, UK garage и басовую музыку в одной программе. Выступаем в барах и клубах, делаем совместные сеты и знакомим слушателей с новыми именами.', members: [{ name: 'BEAT ROOM' }, { name: 'KIRA' }, { name: 'SIDE B' }], photo: band4, gallery: [demoPhotoUrl('hiphop', 2), demoPhotoUrl('dj', 1), demoPhotoUrl('crowd', 3)],
    contacts: {},
  },
  { slug: 'teply-zvuk', name: 'Тёплый звук', city: 'spb', genres: ['jazz', 'electronic'], short: 'Виниловые находки: от джаза и соула до глубокого хауса.', description: 'Петербургское объединение коллекционеров пластинок и диджеев. Любим небольшие пространства, внимательное прослушивание и танцы без спешки. В каждом сете — редкие записи и новые открытия.', members: [{ name: 'SOUL SEARCH' }, { name: 'MIRA' }], photo: band2, gallery: [demoPhotoUrl('dj', 0), demoPhotoUrl('jazz', 1), demoPhotoUrl('crowd', 8)],
    contacts: {},
  },
]

export const getCollective = (slug: string) => collectives.find(collective => collective.slug === slug)
