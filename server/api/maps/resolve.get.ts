import { parseYandexMapUrl } from '../../../src/shared/lib/yandex-map'
import { resolveYandexMapPoint } from '../../utils/yandex-map'

export default defineEventHandler(async (event) => {
  const { url } = getQuery(event)
  if (typeof url !== 'string' || url.length > 4096 || !parseYandexMapUrl(url)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid Yandex Maps URL' })
  }
  try {
    const point = await resolveYandexMapPoint(url)
    if (point) return point
  } catch { /* Таймаут и ошибки сети возвращаем как понятную ошибку разрешения ссылки. */ }
  throw createError({ statusCode: 422, statusMessage: 'Could not resolve map point' })
})
