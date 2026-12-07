import { ref } from 'vue'

export interface ConfirmOptions {
  title: string
  text?: string
  confirmLabel?: string
  // a destructive action: the confirm button is red
  danger?: boolean
}

// one dialog for the whole admin
const current = ref<ConfirmOptions | null>(null)
let settle: ((ok: boolean) => void) | null = null

export function useConfirm() {
  return (options: ConfirmOptions) => {
    settle?.(false) // a dialog is already open: it is answered "no", so its promise does not hang
    return new Promise<boolean>((resolve) => {
      current.value = options
      settle = resolve
    })
  }
}

// for ConfirmDialog
export function useConfirmState() {
  function answer(ok: boolean) {
    const done = settle
    settle = null
    current.value = null
    done?.(ok)
  }
  return { current, answer }
}
