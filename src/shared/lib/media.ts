/** Экран уже брейкпоинта sm (640px) - телефон. Проверять в момент действия, на сервере всегда false */
export const isPhone = () => import.meta.client && window.matchMedia('(max-width: 639.98px)').matches

/** Vite возвращает абсолютный URL на клиенте, а Nuxt рендерит путь от корня на сервере. */
export const useImageAssetUrl = (src: string) => {
  const { baseURL, cdnURL } = useRuntimeConfig().app
  if (import.meta.client && !cdnURL && baseURL.startsWith('/')) {
    const origin = window.location.origin
    if (src.startsWith(`${origin}/`)) return src.slice(origin.length)
  }
  return src
}
