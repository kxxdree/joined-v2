import { isMapPoint, parseYandexMapUrl, pointFromYandexMapUrl, type MapPoint } from '../../src/shared/lib/yandex-map.ts'

const findGeoPoint = (value: unknown): MapPoint | undefined => {
  if (!value || typeof value !== 'object') return
  if (Array.isArray(value)) {
    for (const item of value) {
      const point = findGeoPoint(item)
      if (point) return point
    }
    return
  }
  const record = value as Record<string, unknown>
  if (record['@type'] === 'GeoCoordinates' && record.latitude !== undefined && record.longitude !== undefined) {
    const point = { lat: Number(record.latitude), lng: Number(record.longitude) }
    if (record.latitude !== null && record.longitude !== null && record.latitude !== '' && record.longitude !== '' && isMapPoint(point)) return point
  }
  for (const item of Object.values(record)) {
    const point = findGeoPoint(item)
    if (point) return point
  }
}

export const pointFromYandexMapHtml = (html: string, url?: URL): MapPoint | undefined => {
  const organizationId = url?.pathname.match(/\/org\/[^/]+\/(\d+)(?:\/|$)/)?.[1]
    ?? url?.searchParams.get('oid') ?? url?.searchParams.get('orgpage[id]')
  if (organizationId) {
    // В карточке Яндекса координаты заведения лежат на элементе результата.
    // Сверяем ID, чтобы не выбрать соседнюю организацию или станцию метро.
    for (const match of html.matchAll(/<[^>]+\bdata-object=["']search-result["'][^>]*>/gi)) {
      const tag = match[0]
      if (tag.match(/\bdata-id=["'](\d+)["']/i)?.[1] !== organizationId) continue
      const coordinates = tag.match(/\bdata-coordinates=["'](-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)["']/i)
      if (coordinates) {
        const point = { lat: Number(coordinates[2]), lng: Number(coordinates[1]) }
        if (isMapPoint(point)) return point
      }
    }
  }
  for (const match of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const point = findGeoPoint(JSON.parse(match[1]!))
      if (point) return point
    } catch { /* Повреждённые блоки пропускаем. */ }
  }
}

/** Каждый редирект проверяется до запроса, чтобы endpoint не стал открытым прокси. */
export const resolveYandexMapPoint = async (value: string, fetchPage: typeof fetch = fetch): Promise<MapPoint | undefined> => {
  let url = parseYandexMapUrl(value)
  const signal = AbortSignal.timeout(10_000)
  for (let redirects = 0; url && redirects <= 5; redirects++) {
    const point = pointFromYandexMapUrl(url)
    if (point) return point
    const response = await fetchPage(url, { redirect: 'manual', signal, headers: { Accept: 'text/html' } })
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get('location')
      await response.body?.cancel()
      url = location ? parseYandexMapUrl(new URL(location, url).href) : undefined
      continue
    }
    if (!response.ok) {
      await response.body?.cancel()
      return
    }
    return pointFromYandexMapHtml(await response.text(), url)
  }
}
