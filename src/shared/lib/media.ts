/** Экран уже брейкпоинта sm (640px) - телефон. Проверять в момент действия, на сервере всегда false */
export const isPhone = () => import.meta.client && window.matchMedia('(max-width: 639.98px)').matches

/** Vite возвращает абсолютный URL на клиенте и путь от корня при SSR. */
export const useImageAssetResolver = () => {
  const { baseURL, cdnURL } = useRuntimeConfig().app
  const origin = import.meta.client && !cdnURL && baseURL.startsWith('/')
    ? window.location.origin
    : ''

  return (source: string) => origin && source.startsWith(`${origin}/`) ? source.slice(origin.length) : source
}
