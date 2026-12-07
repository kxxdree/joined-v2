import heroImage from '@shared/assets/images/venue.jpg'
import { ph } from '@shared/lib'

export interface BusinessMedia {
  src: string
  alt: string
}

export interface BusinessFeature {
  id: 'gallery' | 'schedule' | 'menu' | 'booking' | 'about'
  label: string
  title: string
  description: string
}

export const businessLanding: {
  heroImage: string
  registrationImage: string | null
  registrationTo: string
  exampleVenue: string
} = {
  heroImage,
  registrationImage: null,
  registrationTo: '/business/register',
  exampleVenue: 'red-velvet',
}

export const galleryMedia: BusinessMedia[] = [
  { src: ph('bar,interior', 100, 800, 1000), alt: 'Интерьер бара' },
  { src: ph('cocktail', 101, 800, 1000), alt: 'Коктейли' },
  { src: ph('concert,stage', 102, 800, 1000), alt: 'Концерт' },
]

export const posterMedia: BusinessMedia = { src: '/posters/lineup-1.jpg', alt: 'Пример афиши мероприятия' }
export const menuExamples = [
  { src: '/menu/bar.jpg', label: 'Барная карта', width: 736, height: 1104 },
  { src: '/menu/kitchen.jpg', label: 'Меню кухни', width: 736, height: 1039 },
]
export const venueMedia: BusinessMedia = { src: ph('bar,lounge', 101, 1000, 750), alt: 'Зал бара' }

export const businessFeatures = {
  gallery: {
    id: 'gallery',
    label: 'Галерея',
    title: 'Покажите атмосферу своего места',
    description: 'Интерьер, бар и живая сцена помогают гостям представить свой вечер ещё до визита.',
  },
  schedule: {
    id: 'schedule',
    label: 'Афиша',
    title: 'Дайте повод прийти именно к вам',
    description: 'Анонсируйте концерты и вечеринки. В афише гости увидят, кто играет, когда начинается событие и какие билеты доступны.',
  },
  menu: {
    id: 'menu',
    label: 'Меню',
    title: 'Покажите, что у вас заказывают',
    description: 'Разместите меню бара и кухни, чтобы гости могли заранее посмотреть позиции и цены.',
  },
  booking: {
    id: 'booking',
    label: 'Бронирование',
    title: 'Объясните условия брони заранее',
    description: 'Укажите размер компании, депозит и время удержания стола. На странице гость увидит условия и сможет открыть форму заявки.',
  },
  about: {
    id: 'about',
    label: 'О заведении',
    title: 'Помогите гостям спланировать визит',
    description: 'Адрес, часы, контакты и подсказка о входе собраны в одном месте. Правила посещения открываются в отдельной вкладке.',
  },
} satisfies Record<BusinessFeature['id'], BusinessFeature>

export const sampleEvents = [
  { day: '18', title: 'Джазовый вечер', time: '20:00 · Живая музыка' },
  { day: '20', title: 'Акустический сет', time: '19:30 · Акустика' },
]
