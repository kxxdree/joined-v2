export interface MapPoint { lat: number; lng: number }

export const isMapPoint = (point: MapPoint) => Number.isFinite(point.lat) && Math.abs(point.lat) <= 90
  && Number.isFinite(point.lng) && Math.abs(point.lng) <= 180

/** Разрешаем только адреса Карт и сервиса коротких ссылок Яндекса. */
export const parseYandexMapUrl = (value: string): URL | undefined => {
  try {
    const url = new URL(/^https?:\/\//i.test(value.trim()) ? value.trim() : `https://${value.trim()}`)
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.port) return
    const domain = '(?:ru|com|by|kz|uz|com\\.tr)'
    const isMaps = new RegExp(`^(?:www\\.)?yandex\\.${domain}$`).test(url.hostname)
      && /^\/(?:maps|map-widget)(?:\/|$)/.test(url.pathname)
    const isLegacyMaps = new RegExp(`^maps\\.yandex\\.${domain}$`).test(url.hostname)
    if (!isMaps && !isLegacyMaps && url.hostname !== 'ya.cc') return
    url.protocol = 'https:'
    return url
  } catch {
    return undefined
  }
}

const parsePair = (value: string | null, latitudeFirst = false): MapPoint | undefined => {
  if (!value) return
  const parts = value.split(',').map(part => part.trim())
  if (parts.length !== 2 || parts.some(part => !/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(part))) return
  const [first, second] = parts.map(Number) as [number, number]
  const point = latitudeFirst ? { lat: first, lng: second } : { lat: second, lng: first }
  return isMapPoint(point) ? point : undefined
}

export const pointFromYandexMapUrl = (url: URL): MapPoint | undefined => {
  const params = url.searchParams
  // Метка важнее центра карты: при открытой карточке они часто не совпадают.
  for (const key of ['whatshere[point]', 'pt']) {
    const value = params.get(key)
    if (value !== null) return parsePair(key === 'pt' ? value.split(',').slice(0, 2).join(',') : value)
  }
  const textPoint = parsePair(params.get('text'), true)
  if (textPoint) return textPoint
  // Координаты организации нужно получить из карточки, а не из центра экрана.
  if (/\/org\//.test(url.pathname) || params.has('oid') || params.has('orgpage[id]') || params.get('mode') === 'search' || params.has('text')) return
  return parsePair(params.get('ll'))
}
