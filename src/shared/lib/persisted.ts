/**
 * Глобальное состояние, синхронизированное с cookie (работает и при SSR).
 * Все вызовы с одним ключом получают один и тот же ref.
 */
export const usePersisted = <T>(key: string, init: () => T, maxAgeSeconds = 60 * 60 * 24 * 365) => {
  const stateKey = `persist:${key}`
  const nuxtApp = useNuxtApp() as unknown as Record<string, boolean>
  const watcherRegistrationKey = `__persist_${key}`
  if (nuxtApp[watcherRegistrationKey]) return useState<T>(stateKey)

  nuxtApp[watcherRegistrationKey] = true
  // useCookie и синхронизация живут в одном scope, независимом от страницы и лэйаута.
  return effectScope(true).run(() => {
    const cookie = useCookie<T>(key, { default: init, maxAge: maxAgeSeconds })
    const state = useState<T>(stateKey, () => cookie.value)
    watch(state, (persistedValue) => { cookie.value = persistedValue }, { deep: true })
    return state
  })!
}
