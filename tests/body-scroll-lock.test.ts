import assert from 'node:assert/strict'
import test from 'node:test'
import { lockBodyScroll } from '../src/shared/lib/bodyScrollLock.ts'

const mockPage = (stableGutter: boolean) => {
  const keys = ['document', 'window', 'getComputedStyle'] as const
  const original = keys.map(key => Object.getOwnPropertyDescriptor(globalThis, key))
  const style = { overflow: 'auto', paddingRight: '8px' }
  const documentElement = { clientWidth: 980 }
  Object.defineProperties(globalThis, {
    document: { configurable: true, value: { documentElement, body: { style } } },
    window: { configurable: true, value: { innerWidth: 1000 } },
    getComputedStyle: {
      configurable: true,
      value: () => ({ scrollbarGutter: stableGutter ? 'stable' : 'auto', paddingRight: style.paddingRight }),
    },
  })
  const restore = () => {
    keys.forEach((key, index) => {
      const descriptor = original[index]
      if (descriptor) Object.defineProperty(globalThis, key, descriptor)
      else Reflect.deleteProperty(globalThis, key)
    })
  }
  return { style, restore }
}

test('closing one overlay preserves the scroll lock of another overlay', t => {
  const { style, restore } = mockPage(false)
  t.after(restore)
  const closeMenu = lockBodyScroll()
  const closeDialog = lockBodyScroll()
  assert.deepEqual(style, { overflow: 'hidden', paddingRight: 'calc(8px + 20px)' })

  closeMenu()
  closeMenu()
  assert.equal(style.overflow, 'hidden')
  closeDialog()
  assert.deepEqual(style, { overflow: 'auto', paddingRight: '8px' })
})

test('stable scrollbar gutters keep the original body padding', t => {
  const { style, restore } = mockPage(true)
  t.after(restore)
  const unlock = lockBodyScroll()
  assert.deepEqual(style, { overflow: 'hidden', paddingRight: '8px' })
  unlock()
  assert.deepEqual(style, { overflow: 'auto', paddingRight: '8px' })
})
