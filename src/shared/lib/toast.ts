type ToastKind = 'success' | 'error'

interface Toast {
  id: number
  text: string
  kind: ToastKind
}

export const useToast = () => {
  const toasts = useState<Toast[]>('toasts', () => [])

  const push = (text: string, kind: ToastKind = 'success') => {
    const id = Date.now() + Math.random()
    toasts.value = [...toasts.value, { id, text, kind }]
    setTimeout(() => {
      toasts.value = toasts.value.filter(t => t.id !== id)
    }, 2800)
  }

  return { toasts, push }
}
