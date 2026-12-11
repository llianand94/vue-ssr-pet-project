import { ref } from 'vue'

export interface Toast {
  id: number
  text: string
  kind: 'success' | 'error'
}

// one stack of short messages for the whole admin (it is client-only, so module state is safe)
const toasts = ref<Toast[]>([])
let nextId = 1
const MAX = 3

function dismiss(id: number) {
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

function push(text: string, kind: Toast['kind'], ms: number) {
  const id = nextId++
  toasts.value = [...toasts.value, { id, text, kind }].slice(-MAX)
  setTimeout(() => dismiss(id), ms)
}

export function useToast() {
  return {
    success: (text: string) => push(text, 'success', 3500),
    // errors stay longer: they usually need reading
    error: (text: string) => push(text, 'error', 6000),
  }
}

// for ToastHost
export function useToastState() {
  return { toasts, dismiss }
}
