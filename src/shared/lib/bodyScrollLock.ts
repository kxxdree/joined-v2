let locks = 0
let restore: (() => void) | undefined

export const lockBodyScroll = () => {
  if (!locks) {
    const style = document.body.style
    const { overflow, paddingRight } = style
    const stableGutter = getComputedStyle(document.documentElement).scrollbarGutter?.includes('stable')
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
    if (!stableGutter && scrollbarWidth > 0) {
      style.paddingRight = `calc(${getComputedStyle(document.body).paddingRight} + ${scrollbarWidth}px)`
    }
    style.overflow = 'hidden'
    restore = () => {
      style.overflow = overflow
      style.paddingRight = paddingRight
    }
  }
  locks++

  let released = false
  return () => {
    if (released) return
    released = true
    if (--locks === 0) {
      restore?.()
      restore = undefined
    }
  }
}
